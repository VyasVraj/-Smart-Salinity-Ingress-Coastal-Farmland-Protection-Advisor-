/**
 * Dashboard Dynamic AI Insight Service — Unit & Integration Tests
 */

import assert from 'node:assert/strict'
import { getFarmInsight } from '../ai/insightService.js'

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

const criticalFarm = {
  id: 'farm-kutch-1',
  farmName: 'Rann Farm — Kutch C',
  district: 'Kutch',
  location: 'Rapar',
  landArea: 8,
  currentCrop: 'Bajra (Pearl Millet)',
  soilType: 'Sandy Loam',
}

const criticalReading = {
  id: 'read-1',
  timestamp: new Date().toISOString(),
  soilEC: 11.8,
  groundwaterEC: 6.5,
  tds: 4200,
  soilPH: 8.2,
  source: 'SIMULATOR',
  qualityStatus: 'VALID',
}

const criticalRisk = {
  id: 'risk-1',
  riskLevel: 'CRITICAL',
  riskScore: 91,
  trend: 'RAPIDLY_WORSENING',
}

const normalFarm = {
  id: 'farm-normal-1',
  farmName: 'Anand Green Plot',
  district: 'Anand',
  location: 'Central',
  landArea: 3,
  currentCrop: 'Wheat',
  soilType: 'Loam',
}

const normalReading = {
  id: 'read-2',
  timestamp: new Date().toISOString(),
  soilEC: 1.4,
  groundwaterEC: 1.1,
  tds: 700,
  soilPH: 7.2,
  source: 'SENSOR',
  qualityStatus: 'VALID',
}

const normalRisk = {
  id: 'risk-2',
  riskLevel: 'LOW',
  riskScore: 18,
  trend: 'STABLE',
}

console.log('\n=== DASHBOARD AI INSIGHT TEST SUITE ===\n')

await test('Critical farm produces SALINITY_ALERT with simulator provenance', async () => {
  const res = await getFarmInsight({
    farm: criticalFarm,
    recentReadings: [criticalReading],
    latestRisk: criticalRisk,
    activeAlertsCount: 2,
    language: 'en',
  })
  assert.equal(res.status, 'OK')
  assert.equal(res.category, 'SALINITY_ALERT')
  assert.equal(res.priority, 'CRITICAL')
  assert.equal(res.isSimulated, true)
  assert.equal(res.readingSource, 'SIMULATOR')
  assert.ok(res.title.length > 3)
  assert.ok(res.whatHappened.length > 10)
  assert.ok(res.whyItMatters.length > 10)
  assert.ok(res.actions.length >= 1)
  assert.ok(res.suggestedQuestion.includes(criticalFarm.farmName))
})

await test('Normal-risk farm produces PREVENTIVE_HEALTH with SENSOR provenance', async () => {
  const res = await getFarmInsight({
    farm: normalFarm,
    recentReadings: [normalReading],
    latestRisk: normalRisk,
    language: 'en',
  })
  assert.equal(res.status, 'OK')
  assert.equal(res.category, 'PREVENTIVE_HEALTH')
  assert.equal(res.priority, 'LOW')
  assert.equal(res.isSimulated, false)
  assert.equal(res.readingSource, 'SENSOR')
})

await test('Stale reading (>24h) produces SENSOR_INTELLIGENCE and isStale=true', async () => {
  const staleReading = {
    ...normalReading,
    id: 'read-stale',
    timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  }
  const res = await getFarmInsight({
    farm: normalFarm,
    recentReadings: [staleReading],
    latestRisk: normalRisk,
    language: 'en',
  })
  assert.equal(res.category, 'SENSOR_INTELLIGENCE')
  assert.equal(res.isStale, true)
})

await test('Missing readings and risk produces INSUFFICIENT_DATA state', async () => {
  const res = await getFarmInsight({
    farm: normalFarm,
    recentReadings: [],
    latestRisk: null,
    language: 'en',
  })
  assert.equal(res.status, 'INSUFFICIENT_DATA')
  assert.ok(res.whatHappened.includes('Insufficient farm data'))
})

for (const lang of ['en', 'hi', 'gu']) {
  await test(`Supports language "${lang}" with non-empty localized insight`, async () => {
    const res = await getFarmInsight({
      farm: criticalFarm,
      recentReadings: [criticalReading],
      latestRisk: criticalRisk,
      language: lang,
    })
    assert.equal(res.language, lang)
    assert.ok(res.title.length > 2)
    assert.ok(res.actions.length >= 1)
  })
}

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===\n`)
if (failed > 0) process.exit(1)
