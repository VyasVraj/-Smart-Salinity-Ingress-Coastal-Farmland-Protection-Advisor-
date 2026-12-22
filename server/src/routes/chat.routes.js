/**
 * AI chat advisory routes with multi-turn persistence & rate limiting
 */

import prisma from '../db/client.js'
import { chatSchema } from '../validation/schemas.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { classifyQuestion, getDomainResponseMessage } from '../ai/domainClassifier.js'
import { detectTextLanguage, isDegenerateText } from '../ai/chatIntentAndValidator.js'
import { computeForecast } from '../engine/forecastEngine.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'

export async function chatRoutes(fastify) {
  const chatLimiter = rateLimit({ windowMs: 60_000, max: 20, keyPrefix: 'chat' })
  // Track per-(farm, user) clear timestamps so in-flight requests started before Clear never persist stale rows
  const lastClearedAt = new Map()
  const convKey = (farmId, userId) => `${farmId}:${userId || 'anon'}`

  // GET /api/chat/:farmId/history - retrieve user/farm-scoped conversation history
  fastify.get('/api/chat/:farmId/history', { preHandler: authenticate() }, async (req, reply) => {
    const { farmId } = req.params
    const farm = await prisma.farm.findUnique({ where: { id: farmId } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const userId = req.user?.sub || null
    const messages = await prisma.chatMessage.findMany({
      where: { farmId, userId },
      orderBy: { createdAt: 'asc' },
      take: 30,
    })
    return { farmId, messages }
  })

  // DELETE /api/chat/:farmId/history - clear user/farm-scoped conversation history
  fastify.delete('/api/chat/:farmId/history', { preHandler: authenticate() }, async (req, reply) => {
    const { farmId } = req.params
    const farm = await prisma.farm.findUnique({ where: { id: farmId } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const userId = req.user?.sub || null
    lastClearedAt.set(convKey(farmId, userId), Date.now())
    const deleted = await prisma.chatMessage.deleteMany({ where: { farmId, userId } })
    return { cleared: true, count: deleted.count }
  })

  // POST /api/chat - contextual multi-turn AI chat
  fastify.post('/api/chat', { preHandler: [authenticate(), chatLimiter] }, async (req, reply) => {
    const parsed = chatSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }

    const { farmId, question, language } = parsed.data
    const userId = req.user?.sub || null

    const farm = await prisma.farm.findUnique({ where: { id: farmId } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    // Strict server-side domain check BEFORE querying farm analytics or calling LLM
    const classification = classifyQuestion(question)
    if (classification.category !== 'FARM_RELATED') {
      const guardAnswer = getDomainResponseMessage(classification.category, language)
      await prisma.chatMessage.createMany({
        data: [
          { farmId, userId, role: 'user', content: question, language },
          {
            farmId,
            userId,
            role: 'assistant',
            content: guardAnswer,
            language,
            provider: 'domain-guard',
            model: 'policy-v1',
            isFallback: false,
          },
        ],
      })

      return {
        answer: guardAnswer,
        isDemo: false,
        isFallback: false,
        provider: 'domain-guard',
        model: 'policy-v1',
        classification: classification.category,
        latencyMs: 0,
        farm: { id: farm.id, farmName: farm.farmName, district: farm.district },
      }
    }

    const [recentReadings, latestRisk, recentAdvisories, priorMessages] = await Promise.all([
      prisma.salinityReading.findMany({ where: { farmId }, orderBy: { timestamp: 'desc' }, take: 10 }),
      prisma.riskAssessment.findFirst({ where: { farmId }, orderBy: { createdAt: 'desc' } }),
      prisma.advisory.findMany({ where: { farmId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.chatMessage.findMany({
        where: { farmId, userId, language },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ])

    const latestReading = recentReadings[0] || null
    let forecastSummary = null
    if (recentReadings.length >= 5) {
      try {
        const fc = computeForecast([...recentReadings].reverse())
        if (fc?.sufficient && fc?.projections?.[0]) {
          const p7 = fc.projections[0]
          forecastSummary = `7-day linear model estimate: Soil EC ${p7.soilEC ?? 'N/A'} dS/m, GW EC ${p7.groundwaterEC ?? 'N/A'} dS/m, Risk ${p7.riskLevel || 'N/A'} (Confidence: ${fc.confidenceLabel})`
        }
      } catch {
        // Non-fatal if forecast cannot be computed
      }
    }

    const history = priorMessages
      .reverse()
      .filter(m => {
        if (m.language && m.language !== language) return false
        const detected = detectTextLanguage(m.content)
        if (detected !== 'unknown' && detected !== language) return false
        if (m.role === 'assistant' && isDegenerateText(m.content, language)) return false
        return true
      })
      .map(m => ({ role: m.role, content: m.content, language: m.language }))
    const startedAt = Date.now()
    const key = convKey(farmId, userId)

    let clientAborted = false
    const onAborted = () => { clientAborted = true }
    req.raw.on('aborted', onAborted)
    reply.raw.on('close', () => {
      if (!reply.raw.writableEnded) clientAborted = true
    })

    const result = await runChatAdvisor({
      question,
      farm,
      latestReading,
      latestRisk,
      recentAdvisories,
      forecastSummary,
      history,
      language,
    })

    // Do not persist stale messages if the client aborted or cleared the conversation while in-flight
    const clearedAt = lastClearedAt.get(key) || 0
    if (clientAborted || req.raw.aborted || clearedAt >= startedAt) {
      return reply.code(499).send({ error: 'Conversation cleared while request was pending' })
    }

    // Persist multi-turn conversation messages
    await prisma.chatMessage.createMany({
      data: [
        { farmId, userId, role: 'user', content: question, language },
        {
          farmId,
          userId,
          role: 'assistant',
          content: result.answer,
          language,
          provider: result.provider,
          model: result.model,
          isFallback: result.isFallback || false,
        },
      ],
    })

    // Log audit event if Deterministic Truth guardrail blocked an invalid LLM output
    if (result.validation?.failureReasons?.some(r => r.startsWith('DETERMINISTIC_TRUTH_VIOLATION'))) {
      await prisma.auditLog.create({
        data: {
          userId,
          farmId,
          action: 'AI_DETERMINISTIC_TRUTH_BLOCKED',
          detail: { language, intent: result.intent, reasons: result.validation.failureReasons },
        },
      }).catch(() => {})
    }

    // Also store in Advisory for audit/timeline visibility
    await prisma.advisory.create({
      data: {
        farmId,
        type: 'CHAT',
        language,
        content: JSON.stringify({
          question,
          answer: result.answer,
          isDemo: result.isDemo,
          isFallback: result.isFallback,
          provider: result.provider,
          model: result.model,
          classification: result.classification,
        }),
      },
    })

    return {
      answer: result.answer,
      isDemo: result.isDemo,
      isFallback: result.isFallback || false,
      fallbackReason: result.fallbackReason || null,
      language,
      intent: result.intent || null,
      sources: result.sources || [],
      provider: result.provider,
      model: result.model,
      classification: result.classification,
      latencyMs: result.latencyMs,
      farm: { id: farm.id, farmName: farm.farmName, district: farm.district },
    }
  })
}
