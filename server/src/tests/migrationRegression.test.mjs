import assert from 'node:assert/strict'
import { validateAIConfig } from '../ai/providers/aiConfig.js'
import { MockAIProvider } from '../ai/providers/MockAIProvider.js'
import { setAIProviderForTest, getAIProvider } from '../ai/providers/providerFactory.js'
import { generateFallback, promptToMessages } from '../ai/aiService.js'
import { runMonitoringAgent } from '../ai/agents/monitoringAgent.js'
import { runCropAdvisoryAgent } from '../ai/agents/cropAdvisoryAgent.js'
import { runIrrigationAgent } from '../ai/agents/irrigationAgent.js'
import { runLandReclamationAgent } from '../ai/agents/landReclamationAgent.js'
import { runFarmerAlertAgent } from '../ai/agents/farmerAlertAgent.js'
import { runCoastalFarmlandHealthAgent } from '../ai/agents/coastalFarmlandHealthAgent.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { hashPassword, verifyPassword, signToken, verifyToken } from '../auth/authService.js'
import { validateTelemetryPayload, hashDeviceKey } from '../iot/iotService.js'
import { computeForecast } from '../engine/forecastEngine.js'
import { explainRisk } from '../engine/riskExplainer.js'
import { calculateRisk } from '../engine/riskEngine.js'

let passed = 0
let failed = 0

async function test(name, fn) {
  try {
    await fn()
    console.log(`  [PASS] ${name}`)
    passed++
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`)
    failed++
  }
}

console.log('\n=== SALINITY SHIELD AI — MIGRATION REGRESSION SUITE ===\n')

// Use MockAIProvider for isolated deterministic unit tests
setAIProviderForTest(new MockAIProvider())

await test('AI Config validation passes', () => {
  const cfg = validateAIConfig()
  assert.ok(['ollama', 'mock'].includes(cfg.provider))
})

await test('promptToMessages parses <|system|> and <|user|> blocks', () => {
  const msgs = promptToMessages('<|system|>Sys<|user|>Usr<|assistant|>')
  assert.equal(msgs.length, 2)
  assert.equal(msgs[0].role, 'system')
  assert.equal(msgs[1].content, 'Usr')
})

const ctx = {
  farm: { farmName: 'Jamnagar B', farmerName: 'Rameshbhai', district: 'Jamnagar', location: 'Coastal', landArea: 5, currentCrop: 'Cotton', soilType: 'Clay', irrigationSource: 'Borewell' },
  reading: { soilEC: 6.2, groundwaterEC: 4.5, tds: 2900, soilPH: 8.1, moisture: 35, waterLevel: 8, source: 'MANUAL', timestamp: new Date() },
  riskResult: { riskLevel: 'HIGH', riskScore: 68, trend: 'WORSENING', trendChangePercent: 15, reasoningSummary: 'Elevated salinity' },
  history: [],
  latestReading: { soilEC: 6.2, groundwaterEC: 4.5, tds: 2900, soilPH: 8.1, moisture: 35, waterLevel: 8, source: 'MANUAL', timestamp: new Date() },
  riskAssessment: { riskLevel: 'HIGH', riskScore: 68, trend: 'WORSENING', trendChangePercent: 15, reasoningSummary: 'Elevated salinity' },
  recentAdvisories: [],
  activeAlerts: [],
}

await test('All 6 agents execute via provider abstraction and return structured fallback', async () => {
  const a1 = await runMonitoringAgent(ctx)
  const a2 = await runCropAdvisoryAgent(ctx)
  const a3 = await runIrrigationAgent(ctx)
  const a4 = await runLandReclamationAgent(ctx)
  const a5 = await runFarmerAlertAgent(ctx, 'en')
  const a6 = await runCoastalFarmlandHealthAgent(ctx)
  assert.equal(a1.type, 'MONITORING')
  assert.equal(a2.type, 'CROP')
  assert.equal(a3.type, 'IRRIGATION')
  assert.equal(a4.type, 'RECLAMATION')
  assert.equal(a5.type, 'ALERT')
  assert.equal(a6.type, 'HEALTH_SUMMARY')
  assert.ok(a6.output.overallHealth)
})

await test('BUG-002: FarmerAlertAgent produces localized Hindi & Gujarati fallbacks (not English)', async () => {
  const hi = await runFarmerAlertAgent(ctx, 'hi')
  const gu = await runFarmerAlertAgent(ctx, 'gu')
  assert.equal(hi.language, 'hi')
  assert.equal(gu.language, 'gu')
  assert.ok(/[\u0900-\u097F]/.test(hi.output.alertTitle), 'Hindi fallback should use Devanagari script')
  assert.ok(/[\u0A80-\u0AFF]/.test(gu.output.alertTitle), 'Gujarati fallback should use Gujarati script')
})

await test('ChatAdvisor works with MockAIProvider & multi-turn history', async () => {
  const res = await runChatAdvisor({
    question: 'What should I do first?',
    farm: ctx.farm,
    latestReading: ctx.latestReading,
    latestRisk: ctx.riskAssessment,
    recentAdvisories: [],
    history: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello!' }],
    language: 'en',
  })
  assert.ok(res.answer.includes('[MOCK_AI]'))
})

await test('Auth: async scrypt password hashing and JWT sign/verify', async () => {
  const hash = await hashPassword('StrongPass123!')
  assert.ok(await verifyPassword('StrongPass123!', hash))
  assert.equal(await verifyPassword('WrongPass', hash), false)
  const token = await signToken({ sub: 'user-1', role: 'FARMER' }, 60)
  const payload = await verifyToken(token)
  assert.equal(payload.sub, 'user-1')
  assert.equal(await verifyToken(token + 'tamper'), null)
})

await test('IoT: device key hashing & telemetry validation', () => {
  assert.notEqual(hashDeviceKey('key1'), 'key1')
  const ok = validateTelemetryPayload({ deviceId: 'esp32_01', soilEC: 3.2, groundwaterEC: 2.1, tds: 1400 })
  assert.equal(ok.valid, true)
  const future = validateTelemetryPayload({
    deviceId: 'esp32_01',
    soilEC: 3.2,
    groundwaterEC: 2.1,
    tds: 1400,
    timestamp: new Date(Date.now() + 7200_000).toISOString(),
  })
  assert.equal(future.valid, false)
})

await test('BUG-014: ForecastEngine caps readingsPerDay on rapid <1 day simulator bursts', () => {
  const now = Date.now()
  const burst = Array.from({ length: 6 }, (_, i) => ({
    soilEC: 2 + i * 0.5,
    groundwaterEC: 1.5 + i * 0.4,
    tds: 1000 + i * 200,
    timestamp: new Date(now + i * 3000),
  }))
  const fc = computeForecast(burst)
  assert.equal(fc.sufficient, true)
  assert.ok(fc.projections[0].soilEC < 50, '7d projection should not explode from 3s bursts')
})

await test('BUG-015: RiskExplainer factor contributions sum exactly to riskScore', () => {
  const risk = calculateRisk(ctx.reading, [])
  const exp = explainRisk(ctx.reading, [], risk)
  const sum = exp.factors.reduce((acc, f) => acc + f.contribution, 0)
  assert.equal(sum, risk.riskScore)
})

// Reset provider
setAIProviderForTest(null)
getAIProvider(true)

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===\n`)
if (failed > 0) process.exit(1)
