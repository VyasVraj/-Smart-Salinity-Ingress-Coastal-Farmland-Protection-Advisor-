/**
 * Gujarati AI Farm Advisory, Degeneration Detection, Intent, History Isolation
 * & Persistence Regression Suite.
 *
 * Covers Section 15 (A–H):
 * - Mocked/deterministic checks always run.
 * - Live Ollama 5-turn Gujarati check runs when http://localhost:11434 is reachable,
 *   or prints [SKIP] honestly if offline.
 */

import assert from 'node:assert/strict'
import Fastify from 'fastify'
import prisma from '../db/client.js'
import { chatRoutes } from '../routes/chat.routes.js'
import { signToken } from '../auth/authService.js'
import {
  detectFarmQuestionIntent,
  buildVerifiedFarmContext,
  validateChatResponse,
  isDegenerateText,
  buildDeterministicChatFallback,
} from '../ai/chatIntentAndValidator.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { OllamaProvider } from '../ai/providers/OllamaProvider.js'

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

const EXACT_BROKEN_GU = 'નહીં, મારો હાલનો પાક ચાલુ રાખવામાં આવી રહ્યો નથી. મુખ્યત્વપૂર્ણ રીતે સારું સમસ્યા સૌથી વિસ્તૃત સાથે સામાન્ય સારું પાકની સૌથી વિસ્તૃત સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સારું સા'
const CASE_A_BROKEN_GU = `મારું ખેતરનું જોખમ વધી રહ્યું છે કારણે આપણે ${'આપણને '.repeat(59)}આપણ`

const farmA = {
  id: 'gu-test-farm-a',
  farmName: 'Test Bhavnagar Cotton',
  farmerName: 'Kantibhai',
  district: 'Bhavnagar',
  location: 'Coastal Belt',
  landArea: 4.5,
  currentCrop: 'Cotton',
  soilType: 'Clay Loam',
  soilTexture: 'MODERATE',
  irrigationSource: 'Borewell',
  season: 'RABI',
}
const readingA = {
  timestamp: new Date().toISOString(),
  soilEC: 6.4,
  groundwaterEC: 4.8,
  tds: 3072,
  soilPH: 7.8,
  moisture: 38,
  waterLevel: 2.1,
  source: 'SIMULATOR',
  qualityStatus: 'VALID',
}
const riskA = {
  riskLevel: 'HIGH',
  riskScore: 72,
  trend: 'WORSENING',
  trendChangePercent: 18.5,
  reasoningSummary: 'Elevated soil EC and severe groundwater salinity ingress.',
}

const farmB = {
  id: 'gu-test-farm-b',
  farmName: 'Test Kutch Bajra',
  farmerName: 'Haribhai',
  district: 'Kutch',
  location: 'Rann Fringe',
  landArea: 6.0,
  currentCrop: 'Bajra (Pearl Millet)',
  soilType: 'Sandy',
  soilTexture: 'COARSE',
  irrigationSource: 'Canal + Borewell',
  season: 'KHARIF',
}
const readingB = {
  timestamp: new Date().toISOString(),
  soilEC: 1.9,
  groundwaterEC: 1.1,
  tds: 704,
  soilPH: 7.2,
  moisture: 44,
  waterLevel: 6.5,
  source: 'SENSOR',
  qualityStatus: 'VALID',
}
const riskB = {
  riskLevel: 'LOW',
  riskScore: 22,
  trend: 'STABLE',
  trendChangePercent: 1.2,
  reasoningSummary: 'Soil and water salinity within safe limits.',
}

console.log('\n=== GUJARATI AI FARM ADVISORY REGRESSION SUITE ===\n')

// A. Exact reported broken Gujarati degeneration regression tests
await check('A1: Rejects exact reported broken Gujarati loop + truncation + first-person mirroring', async () => {
  const val = validateChatResponse({ answer: EXACT_BROKEN_GU, language: 'gu', intent: 'CROP_CONTINUATION' })
  assert.equal(val.isValid, false)
  assert.equal(val.isDegenerate, true)
  assert.equal(val.isTruncated, true)
  assert.equal(val.pronounValid, false)
  assert.ok(val.failureReasons.some(r => r.startsWith('CONSECUTIVE_WORD_REPEAT')))
  assert.ok(val.failureReasons.includes('GUJARATI_FIRST_PERSON_MIRRORING'))
})

await check('A2: Rejects Case A (59x આપણને + trailing આપણ + મારું ખેતરનું જોખમ)', async () => {
  const val = validateChatResponse({ answer: CASE_A_BROKEN_GU, language: 'gu', intent: 'IMMEDIATE_ACTION' })
  assert.equal(val.isValid, false)
  assert.equal(val.isDegenerate, true)
  assert.equal(val.isTruncated, true)
  assert.equal(val.pronounValid, false)
  assert.ok(val.failureReasons.includes('GUJARATI_FIRST_PERSON_MIRRORING'))
  assert.ok(val.failureReasons.includes('TRUNCATED_OUTPUT'))
})

await check('A3: Rejects repeated 3-word Gujarati phrase (>= 3 times)', async () => {
  const repeated3 = `${'સૌથી પહેલાં સારું કામ કરો. '.repeat(3)}તમારા ખેતરમાં સિંચાઈ તપાસો.`
  const val = validateChatResponse({ answer: repeated3, language: 'gu', intent: 'IMMEDIATE_ACTION' })
  assert.equal(val.isValid, false)
  assert.equal(val.isDegenerate, true)
  assert.ok(val.failureReasons.includes('REPEATED_PHRASE_LOOP'))
})

await check('A4: Rejects Ollama doneReason="length" cutoff without sentence ending', async () => {
  const cutText = 'તમારા ખેતરમાં જમીનની ક્ષારતા 6.4 dS/m છે અને તાત્કાલિક સિંચાઈ બંધ કરીને જમીન'
  const val = validateChatResponse({ answer: cutText, language: 'gu', intent: 'IMMEDIATE_ACTION', doneReason: 'length' })
  assert.equal(val.isValid, false)
  assert.equal(val.isTruncated, true)
  assert.ok(val.failureReasons.includes('LENGTH_TRUNCATED'))
})

await check('A5: isDegenerateText filters corrupted legacy assistant history rows', async () => {
  assert.equal(isDegenerateText(EXACT_BROKEN_GU, 'gu'), true)
  assert.equal(isDegenerateText(CASE_A_BROKEN_GU, 'gu'), true)
  const ctx = buildVerifiedFarmContext({ farm: farmA, latestReading: readingA, latestRisk: riskA })
  const cleanFb = buildDeterministicChatFallback({ lang: 'gu', intent: 'CROP_CONTINUATION', ctx })
  assert.equal(isDegenerateText(cleanFb, 'gu'), false)
})

// B. All 8 Gujarati questions: intent + grounded fallback validation
const guQuestions = [
  ['શું હું મારો હાલનો પાક ચાલુ રાખી શકું?', 'CROP_CONTINUATION'],
  ['પહેલા મારે શું કરવું જોઈએ?', 'IMMEDIATE_ACTION'],
  ['મારી જમીનમાં ક્ષારનું પ્રમાણ કેવી રીતે ઘટાડું?', 'SOIL_SALINITY'],
  ['શું હું મારા બોરવેલનું પાણી સિંચાઈ માટે વાપરી શકું?', 'GROUNDWATER_QUALITY'],
  ['આગામી સીઝનમાં મારે કયો પાક ઉગાડવો જોઈએ?', 'CROP_SELECTION'],
  ['મારા ખેતરમાં ક્ષારનું જોખમ વધારે કેમ છે?', 'RISK_EXPLANATION'],
  ['મારા પાકને નુકસાનથી બચાવવા માટે શું કરવું જોઈએ?', 'YIELD_PROTECTION'],
  ['મારે ફરીથી જમીન અને પાણીનું ટેસ્ટિંગ ક્યારે કરાવવું જોઈએ?', 'GENERAL_FARM_QUERY'],
]
for (const [q, expectedIntent] of guQuestions) {
  await check(`B: Gujarati intent & fallback valid for "${q}" -> ${expectedIntent}`, async () => {
    const { intent } = detectFarmQuestionIntent(q)
    assert.equal(intent, expectedIntent)
    const ctx = buildVerifiedFarmContext({ farm: farmA, latestReading: readingA, latestRisk: riskA })
    const fb = buildDeterministicChatFallback({ lang: 'gu', intent, ctx })
    const val = validateChatResponse({ answer: fb, language: 'gu', intent })
    assert.equal(val.isValid, true, `Fallback failed validation: ${val.failureReasons.join(', ')}`)
    assert.ok(fb.includes('6.4 dS/m') && fb.includes('4.8 dS/m'))
  })
}

// C. Hindi & English fallback validation
await check('C: Hindi & English crop-continuation fallbacks pass validator cleanly', async () => {
  const ctx = buildVerifiedFarmContext({ farm: farmA, latestReading: readingA, latestRisk: riskA })
  const hiFb = buildDeterministicChatFallback({ lang: 'hi', intent: 'CROP_CONTINUATION', ctx })
  const enFb = buildDeterministicChatFallback({ lang: 'en', intent: 'CROP_CONTINUATION', ctx })
  assert.equal(validateChatResponse({ answer: hiFb, language: 'hi', intent: 'CROP_CONTINUATION' }).isValid, true)
  assert.equal(validateChatResponse({ answer: enFb, language: 'en', intent: 'CROP_CONTINUATION' }).isValid, true)
})

// D. Farm isolation across Farm A vs Farm B (with MockAIProvider forced)
await check('D: Farm A vs Farm B isolation produces distinct farm-specific metrics', async () => {
  const ctxA = buildVerifiedFarmContext({ farm: farmA, latestReading: readingA, latestRisk: riskA })
  const ctxB = buildVerifiedFarmContext({ farm: farmB, latestReading: readingB, latestRisk: riskB })
  const fbA = buildDeterministicChatFallback({ lang: 'gu', intent: 'CROP_CONTINUATION', ctx: ctxA })
  const fbB = buildDeterministicChatFallback({ lang: 'gu', intent: 'CROP_CONTINUATION', ctx: ctxB })
  assert.ok(fbA.includes('Cotton') && fbA.includes('6.4 dS/m') && !fbA.includes('Bajra'))
  assert.ok(fbB.includes('Bajra') && fbB.includes('1.9 dS/m') && !fbB.includes('6.4 dS/m'))
})

// E. Missing reading honesty check (never invents 0 or fake EC)
await check('E: Missing reading fallback states data is unavailable instead of inventing 0', async () => {
  const ctxEmpty = buildVerifiedFarmContext({ farm: farmA, latestReading: null, latestRisk: null })
  const fbEmpty = buildDeterministicChatFallback({ lang: 'gu', intent: 'CROP_CONTINUATION', ctx: ctxEmpty })
  assert.ok(fbEmpty.includes('ઉપલબ્ધ નથી'))
  assert.equal(validateChatResponse({ answer: fbEmpty, language: 'gu', intent: 'CROP_CONTINUATION' }).isValid, true)
})

// G. OllamaProvider request payload verification (intercept fetch)
await check('G: OllamaProvider sends repeat_penalty, repeat_last_n, top_p, temperature, num_predict', async () => {
  const origFetch = globalThis.fetch
  let capturedBody = null
  globalThis.fetch = async (_url, init) => {
    capturedBody = JSON.parse(init.body)
    return {
      ok: true,
      json: async () => ({ message: { content: 'તમે તમારો કપાસનો પાક નિયમિત દેખરેખ સાથે ચાલુ રાખી શકો છો.' } }),
    }
  }
  try {
    const provider = new OllamaProvider({ ollama: { baseUrl: 'http://127.0.0.1:11434', model: 'qwen2.5:3b' }, timeoutMs: 5000, maxRetries: 0 })
    const res = await provider.generateChat([{ role: 'user', content: 'test' }], {
      model: 'qwen2.5:7b',
      temperature: 0.35,
      top_p: 0.9,
      repeat_penalty: 1.2,
      repeat_last_n: 128,
      max_new_tokens: 650,
    })
    assert.equal(res.success, true)
    assert.equal(res.done, true)
    assert.equal(res.doneReason, null)
    assert.equal(capturedBody.model, 'qwen2.5:7b')
    assert.equal(capturedBody.options.repeat_penalty, 1.2)
    assert.equal(capturedBody.options.repeat_last_n, 128)
    assert.equal(capturedBody.options.top_p, 0.9)
    assert.equal(capturedBody.options.temperature, 0.35)
    assert.equal(capturedBody.options.num_predict, 650)
  } finally {
    globalThis.fetch = origFetch
  }
})

// G2. Real PostgreSQL persistence test: invalid LLM output must NEVER be saved to ChatMessage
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
  skip('G2: PostgreSQL ChatMessage persistence test skipped (database or seeded farm unavailable)')
} else {
  await check('G2: PostgreSQL POST /api/chat rejects broken LLM text, persists validated fallback once, preserves user message', async () => {
    const app = Fastify()
    await app.register(chatRoutes)
    const token = await signToken({
      sub: sampleUser.id,
      email: sampleUser.email,
      role: sampleUser.role,
      tv: sampleUser.tokenVersion ?? 0,
    })

    const uniqueMarker = `gu-persist-${Date.now()}`
    const testQuestion = `શું હું મારો હાલનો પાક ચાલુ રાખી શકું? (${uniqueMarker})`
    const origFetch = globalThis.fetch
    globalThis.fetch = async (url, init) => {
      const u = String(url)
      if (u.includes('/api/tags')) {
        return { ok: true, json: async () => ({ models: [{ name: 'qwen2.5:7b' }] }) }
      }
      if (u.includes('/api/chat')) {
        return {
          ok: true,
          json: async () => ({
            model: 'qwen2.5:7b',
            done: true,
            done_reason: 'stop',
            message: { role: 'assistant', content: EXACT_BROKEN_GU },
          }),
        }
      }
      return origFetch(url, init)
    }

    try {
      const res = await app.inject({
        method: 'POST',
        url: '/api/chat',
        headers: { authorization: `Bearer ${token}` },
        payload: { farmId: sampleFarm.id, question: testQuestion, language: 'gu' },
      })
      assert.equal(res.statusCode, 200, res.body)
      const body = res.json()
      assert.equal(body.isFallback, true)
      assert.ok(body.fallbackReason && body.fallbackReason.length > 0)
      assert.equal(body.answer.includes('સારું સારું'), false)

      const val = validateChatResponse({ answer: body.answer, language: 'gu', intent: 'CROP_CONTINUATION' })
      assert.equal(val.isValid, true)

      const savedRows = await prisma.chatMessage.findMany({
        where: { farmId: sampleFarm.id, language: 'gu' },
        orderBy: { createdAt: 'desc' },
        take: 4,
      })
      const userRow = savedRows.find(r => r.role === 'user' && r.content === testQuestion)
      assert.ok(userRow, 'User question must be persisted')
      const badRows = savedRows.filter(r => r.role === 'assistant' && r.content.includes('સારું સારું'))
      assert.equal(badRows.length, 0, 'Corrupted LLM output must NEVER be persisted')
      const fallbackRows = savedRows.filter(r => r.role === 'assistant' && r.content === body.answer)
      assert.equal(fallbackRows.length, 1, 'Validated fallback must be persisted once')
    } finally {
      globalThis.fetch = origFetch
      await prisma.chatMessage.deleteMany({
        where: {
          farmId: sampleFarm.id,
          OR: [
            { content: testQuestion },
            { role: 'assistant', isFallback: true, createdAt: { gte: new Date(Date.now() - 30_000) } },
          ],
        },
      }).catch(() => {})
      await prisma.advisory.deleteMany({
        where: { farmId: sampleFarm.id, type: 'CHAT', content: { contains: uniqueMarker } },
      }).catch(() => {})
      await app.close()
    }
  })
}

// H. Live Ollama 5-turn Gujarati conversation (skips honestly if Ollama offline or AI_PROVIDER=mock)
if (process.env.AI_PROVIDER === 'mock') {
  skip('Live Ollama 5-turn Gujarati test skipped because AI_PROVIDER=mock')
} else {
  const provider = new OllamaProvider()
  const health = await provider.healthCheck()
  if (!health.ok) {
    skip(`Live Ollama 5-turn Gujarati test skipped (${health.details})`)
  } else {
    const turns = [
      ['શું હું મારો હાલનો પાક ચાલુ રાખી શકું?', 'CROP_CONTINUATION'],
      ['પહેલા મારે શું કરવું જોઈએ?', 'IMMEDIATE_ACTION'],
      ['મારી જમીનમાં ક્ષારનું પ્રમાણ કેવી રીતે ઘટાડું?', 'SOIL_SALINITY'],
      ['શું હું મારા બોરવેલનું પાણી સિંચાઈ માટે વાપરી શકું?', 'GROUNDWATER_QUALITY'],
      ['આગામી સીઝનમાં મારે કયો પાક ઉગાડવો જોઈએ?', 'CROP_SELECTION'],
    ]
    const history = [
      { role: 'user', content: 'Can I continue my cotton crop?', language: 'en' },
      { role: 'assistant', content: 'English history that must be filtered out.', language: 'en' },
    ]
    for (let i = 0; i < turns.length; i++) {
      const [q, expectedIntent] = turns[i]
      await check(`H${i + 1}: Live Ollama Gujarati turn (${expectedIntent})`, async () => {
        const res = await runChatAdvisor({
          question: q,
          farm: farmA,
          latestReading: readingA,
          latestRisk: riskA,
          recentAdvisories: [],
          history,
          language: 'gu',
        })
        assert.equal(res.intent, expectedIntent)
        const val = validateChatResponse({ answer: res.answer, language: 'gu', intent: expectedIntent })
        assert.equal(val.isValid, true, `Live reply invalid: ${val.failureReasons.join(', ')}`)
        assert.equal(val.isDegenerate, false)
        history.push({ role: 'user', content: q, language: 'gu' })
        history.push({ role: 'assistant', content: res.answer, language: 'gu' })
      })
    }
  }
}

await prisma.$disconnect().catch(() => {})
console.log(`\n=== SUMMARY: passed ${passed}, failed ${failed}, skipped ${skipped} ===\n`)
if (failed > 0) process.exit(1)
