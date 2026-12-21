import assert from 'node:assert/strict'
import { nullTideProvider, getWeatherContext } from '../services/weatherService.js'
import { evaluateAutonomousActions } from '../engine/actionPolicyEngine.js'

console.log('\n🌊 Phase 4 TideProvider & Tidal PREEMPT Guard Tests\n')

const nullRes = await nullTideProvider()
assert.equal(nullRes.available, false)
assert.equal(nullRes.highTideSurge, false)
assert.equal(nullRes.source, 'NO_TIDE_SOURCE')
console.log('  ✓ NullTideProvider explicitly returns available=false and highTideSurge=false')

const actuators = [
  { id: 'sluice-1', type: 'INTAKE_SLUICE_VALVE', state: 'OPEN', manualOverride: false },
]
const baseReading = { soilEC: 1.5, groundwaterEC: 1.1, tds: 600, soilPH: 7.2, moisture: 45, waterLevel: 3.0 }
const baseRisk = { riskLevel: 'LOW', riskScore: 15, trend: 'STABLE' }

// Without tide.available === true, tidal PREEMPT must NOT fire even if highTideSurge is mistakenly true
const blocked = evaluateAutonomousActions({
  reading: baseReading,
  riskResult: baseRisk,
  actuators,
  weatherContext: { rainMm12h: 0, maxTempC: 30, highTideSurge: true, tide: { available: false } },
})
assert.equal(
  blocked.proposals.some(p => p.command === 'PRECLOSE_INTAKE_SLUICE_VALVE'),
  false,
  'Tidal PREEMPT must not fire when tide.available is false'
)
console.log('  ✓ Tidal PREEMPT blocked when tide.available is false')

// With tide.available === true AND highTideSurge === true, tidal PREEMPT fires
const allowed = evaluateAutonomousActions({
  reading: baseReading,
  riskResult: baseRisk,
  actuators,
  weatherContext: { rainMm12h: 0, maxTempC: 30, highTideSurge: true, tide: { available: true, highTideSurge: true } },
})
assert.equal(
  allowed.proposals.some(p => p.command === 'PRECLOSE_INTAKE_SLUICE_VALVE'),
  true,
  'Tidal PREEMPT must fire when tide.available is true and highTideSurge is true'
)
console.log('  ✓ Tidal PREEMPT fires when tide.available=true and highTideSurge=true')

const ctx = await getWeatherContext(null, null)
assert.equal(ctx.tide.available, false)
assert.equal(ctx.highTideSurge, false)
console.log('  ✓ getWeatherContext returns tide.available=false offline/without coordinates')

console.log('\n📊 TideProvider Results: 4 passed, 0 failed\n')
