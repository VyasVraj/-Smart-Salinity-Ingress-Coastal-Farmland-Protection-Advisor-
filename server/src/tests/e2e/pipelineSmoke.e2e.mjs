/**
 * Phase 3.4 — Backend Pipeline Smoke E2E Test
 * Run: node src/tests/e2e/pipelineSmoke.e2e.mjs
 */

import { calculateRisk } from '../../engine/riskEngine.js'
import { explainRisk } from '../../engine/riskExplainer.js'
import { evaluateAutonomousActions } from '../../engine/actionPolicyEngine.js'
import { verifyForAutonomousActuation } from '../../iot/iotService.js'

const reading = { id: 'e2e-r2', soilEC: 6.8, groundwaterEC: 4.9, tds: 3136, soilPH: 7.4, moisture: 35, waterLevel: 1.3 }
const history = [{ id: 'e2e-r1', soilEC: 6.0, groundwaterEC: 4.5, tds: 2880 }]
const risk = calculateRisk(reading, history, { soilTexture: 'FINE', season: 'SUMMER', currentCrop: 'Groundnut' })
const explanation = explainRisk(reading, history, risk)
const verification = verifyForAutonomousActuation(reading, history, null)
const policy = evaluateAutonomousActions({
  farm: { id: 'e2e-f1', season: 'SUMMER' },
  reading,
  riskResult: risk,
  actuators: [
    { id: 'p1', name: 'Pump', type: 'BOREWELL_PUMP', state: 'ON', manualOverride: false },
    { id: 'v1', name: 'Sluice', type: 'INTAKE_SLUICE_VALVE', state: 'OPEN', manualOverride: false },
  ],
  recentReadings: history,
})

if (!['HIGH', 'CRITICAL'].includes(risk.riskLevel)) throw new Error(`Expected HIGH/CRITICAL, got ${risk.riskLevel}`)
if (!explanation.scoreBreakdown?.bisPenaltyTotal) throw new Error('Expected bisPenaltyTotal in explanation')
if (!verification.passed) throw new Error(`Expected verification pass, got ${verification.flags}`)
if (policy.proposals[0]?.command !== 'STOP_BOREWELL_PUMP') throw new Error('Expected STOP_BOREWELL_PUMP first')

console.log('✓ Pipeline Smoke E2E passed (risk -> explain -> verify -> policy).')
