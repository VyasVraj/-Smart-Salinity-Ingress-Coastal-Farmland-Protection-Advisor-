/**
 * AI chat advisory routes with multi-turn persistence & rate limiting
 */

import prisma from '../db/client.js'
import { chatSchema } from '../validation/schemas.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'

export async function chatRoutes(fastify) {
  const chatLimiter = rateLimit({ windowMs: 60_000, max: 20, keyPrefix: 'chat' })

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

    const [farm, latestReading, latestRisk, recentAdvisories, priorMessages] = await Promise.all([
      prisma.farm.findUnique({ where: { id: farmId } }),
      prisma.salinityReading.findFirst({ where: { farmId }, orderBy: { timestamp: 'desc' } }),
      prisma.riskAssessment.findFirst({ where: { farmId }, orderBy: { createdAt: 'desc' } }),
      prisma.advisory.findMany({ where: { farmId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.chatMessage.findMany({
        where: { farmId, userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ])

    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const history = priorMessages.reverse().map(m => ({ role: m.role, content: m.content }))

    const result = await runChatAdvisor({
      question,
      farm,
      latestReading,
      latestRisk,
      recentAdvisories,
      history,
      language,
    })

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
        }),
      },
    })

    return {
      answer: result.answer,
      isDemo: result.isDemo,
      isFallback: result.isFallback || false,
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
      farm: { id: farm.id, farmName: farm.farmName, district: farm.district },
    }
  })
}
