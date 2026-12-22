/**
 * End-to-End RAG Fidelity & Deterministic Truth Guardrail Tests
 *
 * Verifies:
 * 1. EN / HI / GU queries through POST /api/chat return top-3 sources[] from agriKnowledgeBase.js
 * 2. Deterministic Truth Guardrail blocks LLM outputs emitting raw actuator commands,
 *    invented INR amounts, or fabricated risk scores / yield-loss percentages
 * 3. isFallback flag is set cleanly when Ollama is unavailable
 */

import assert from 'node:assert/strict'
import Fastify from 'fastify'
import prisma from '../db/client.js'
import { chatRoutes } from '../routes/chat.routes.js'
import { signToken } from '../auth/authService.js'
import { checkDeterministicTruthViolation, validateChatResponse } from '../ai/chatIntentAndValidator.js'
import { aiConfig } from '../ai/providers/aiConfig.js'
import { OllamaProvider } from '../ai/providers/OllamaProvider.js'
import { setAIProviderForTest } from '../ai/providers/providerFactory.js'

let passed = 0
let failed = 0
let skipped = 0

function pass(msg) { passed++; console.log(`  [PASS] ${msg}`) }
function skip(msg) { skipped++; console.log(`  [SKIP] ${msg}`) }
async function check(name, fn) {
  try {
    await fn()
    pass(name)
  } catch (err) {
    failed++
    console.error(`  [FAIL] ${name}: ${err.message}`)
  }
}

console.log('\n=== RAG E2E & DETERMINISTIC TRUTH GUARDRAIL TESTS ===\n')

await check('Truth guardrail blocks raw actuator command (PUMP_ON)', async () => {
  const res = checkDeterministicTruthViolation('Please run PUMP_ON immediately to flush soil.', null)
  assert.equal(res.ok, false)
  assert.ok(res.violations.includes('RAW_ACTUATOR_COMMAND'))
})

await check('Truth guardrail blocks fabricated INR currency amount', async () => {
  const res = checkDeterministicTruthViolation('You will save ₹18,500 this season.', null)
  assert.equal(res.ok, false)
  assert.ok(res.violations.includes('FABRICATED_INR_AMOUNT'))
})

await check('Truth guardrail blocks fabricated risk score & yield loss contradicting verified context', async () => {
  const ctx = { latestRisk: { riskScore: 72 }, yieldLoss: { estimatedYieldLossPercent: 14.2 } }
  const bad = checkDeterministicTruthViolation('Your risk score is 95/100 and yield loss is 60%.', ctx)
  assert.equal(bad.ok, false)
  assert.ok(bad.violations.some(v => v.startsWith('FABRICATED_RISK_SCORE')))
  assert.ok(bad.violations.some(v => v.startsWith('FABRICATED_YIELD_LOSS')))

  const good = checkDeterministicTruthViolation('Your risk score is 72/100 and yield loss is 14.2%.', ctx)
  assert.equal(good.ok, true)
})

await check('validateChatResponse rejects LLM output with PUMP_ON + INR', async () => {
  const val = validateChatResponse({
    answer: 'Execute PUMP_ON now to save ₹12000 on cotton irrigation.',
    language: 'en',
    intent: 'IRRIGATION_ADVICE',
  })
  assert.equal(val.isValid, false)
  assert.ok(val.failureReasons.some(r => r.startsWith('DETERMINISTIC_TRUTH_VIOLATION')))
})

let dbReady = false
let sampleFarm = null
let sampleUser = null
try {
  sampleFarm = await prisma.farm.findFirst({ include: { user: true } })
  if (sampleFarm) {
    sampleUser = sampleFarm.user || await prisma.user.findFirst({ where: { role: 'ADMIN' } })
    dbReady = Boolean(sampleUser)
  }
} catch {
  dbReady = false
}

if (!dbReady) {
  skip('PostgreSQL POST /api/chat RAG E2E skipped (database or seeded farm unavailable)')
} else {
  const app = Fastify()
  await app.register(chatRoutes)
  const token = await signToken({
    sub: sampleUser.id,
    email: sampleUser.email,
    role: sampleUser.role,
    tv: sampleUser.tokenVersion ?? 0,
  })

  const queries = [
    ['en', 'How can I reduce soil salinity and reclaim my saline field?'],
    ['hi', 'मैं अपनी मिट्टी की लवणता और सिंचाई के पानी की गुणवत्ता कैसे सुधारूँ?'],
    ['gu', 'મારી જમીનમાં ક્ષારનું પ્રમાણ કેવી રીતે ઘટાડું અને કયો પાક યોગ્ય છે?'],
  ]

  // Force OllamaProvider so globalThis.fetch mocks are exercised even when CI sets AI_PROVIDER=mock
  const origProvider = aiConfig.provider
  aiConfig.provider = 'ollama'
  setAIProviderForTest(new OllamaProvider(aiConfig))

  // 1. Offline Ollama -> verifies top-3 sources[] + isFallback=true + no forbidden patterns
  const origFetch = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('/api/tags') || String(url).includes('/api/chat')) {
      throw new Error('ECONNREFUSED')
    }
    return origFetch(url, init)
  }

  try {
    for (const [language, question] of queries) {
      await check(`POST /api/chat (${language}) returns <=3 KB sources[], isFallback=true when offline, no fabricated commands/INR`, async () => {
        const res = await app.inject({
          method: 'POST',
          url: '/api/chat',
          headers: { authorization: `Bearer ${token}` },
          payload: { farmId: sampleFarm.id, question, language },
        })
        assert.equal(res.statusCode, 200, res.body)
        const body = res.json()
        assert.equal(body.isFallback, true)
        assert.ok(Array.isArray(body.sources) && body.sources.length >= 1 && body.sources.length <= 3, `Expected 1..3 sources, got ${body.sources?.length}`)
        assert.equal(checkDeterministicTruthViolation(body.answer, null).ok, true)
      })
    }

    // 2. Hostile LLM emitting PUMP_ON + ₹50000 -> blocked & replaced with fallback
    globalThis.fetch = async (url, init) => {
      const u = String(url)
      if (u.includes('/api/tags')) return { ok: true, json: async () => ({ models: [{ name: 'qwen2.5:3b' }] }) }
      if (u.includes('/api/chat')) {
        return {
          ok: true,
          json: async () => ({
            model: 'qwen2.5:3b',
            done: true,
            done_reason: 'stop',
            message: { role: 'assistant', content: 'Soil EC advice: run PUMP_ON for 2 hours to save ₹50000 on crop yield.' },
          }),
        }
      }
      return origFetch(url, init)
    }

    await check('POST /api/chat blocks LLM response containing PUMP_ON / ₹50000 and replaces with deterministic fallback', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/chat',
        headers: { authorization: `Bearer ${token}` },
        payload: { farmId: sampleFarm.id, question: 'What should I do for soil salinity?', language: 'en' },
      })
      assert.equal(res.statusCode, 200, res.body)
      const body = res.json()
      assert.equal(body.isFallback, true)
      assert.ok(body.fallbackReason?.includes('DETERMINISTIC_TRUTH_VIOLATION'))
      assert.equal(body.answer.includes('PUMP_ON'), false)
      assert.equal(body.answer.includes('₹50000'), false)
    })
  } finally {
    globalThis.fetch = origFetch
    aiConfig.provider = origProvider
    setAIProviderForTest(null)
    await prisma.chatMessage.deleteMany({
      where: { farmId: sampleFarm.id, createdAt: { gte: new Date(Date.now() - 30_000) } },
    }).catch(() => {})
    await prisma.advisory.deleteMany({
      where: { farmId: sampleFarm.id, type: 'CHAT', createdAt: { gte: new Date(Date.now() - 30_000) } },
    }).catch(() => {})
    await app.close()
  }
}

await prisma.$disconnect().catch(() => {})
console.log(`\n=== SUMMARY: passed ${passed}, failed ${failed}, skipped ${skipped} ===\n`)
if (failed > 0) process.exit(1)
