/**
 * Closed-Loop Automation, Interlocks, Anti-False-Trigger & AutonomousActionAgent Tests
 * Run: node src/tests/automation.test.mjs
 */

process.env.AI_PROVIDER = 'mock'

import { evaluateAutonomousActions } from '../engine/actionPolicyEngine.js'
import { verifyForAutonomousActuation } from '../iot/iotService.js'
import { runAutonomousActionAgent } from '../ai/agents/autonomousActionAgent.js'

let passed = 0
let failed = 0

async function test(name, fn) {
  try {
    await fn()
    console.log(`  ✓ ${name}`)
    passed++
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`)
    failed++
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed')
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg || ''}: expected ${expected}, got ${actual}`)
}

console.log('\n🧪 Closed-Loop Automation & Safety Tests\n')

const baseActuators = [
  { id: 'act-pump', name: 'Borewell Pump', type: 'BOREWELL_PUMP', state: 'ON', manualOverride: false, deviceId: 'esp32-01' },
  { id: 'act-intake', name: 'Intake Sluice Valve', type: 'INTAKE_SLUICE_VALVE', state: 'OPEN', manualOverride: false, deviceId: 'esp32-01' },
  { id: 'act-drain', name: 'Drainage Gate', type: 'DRAINAGE_GATE', state: 'CLOSED', manualOverride: false, deviceId: 'esp32-01' },
  { id: 'act-leach', name: 'Leaching Valve', type: 'LEACHING_VALVE', state: 'CLOSED', manualOverride: false, deviceId: 'esp32-01' },
]

await test('Policy Engine sequences STOP_BOREWELL_PUMP before CLOSE_INTAKE_SLUICE_VALVE', () => {
  const { proposals, blocked } = evaluateAutonomousActions({
    farm: { id: 'f1', autonomyMode: 'FULL_AUTO' },
    reading: { soilEC: 6.2, groundwaterEC: 4.8 },
    riskResult: { riskScore: 78, riskLevel: 'CRITICAL', trend: 'WORSENING' },
    actuators: baseActuators,
    recentReadings: [{ soilEC: 6.0, groundwaterEC: 4.5 }],
  })
  assertEqual(blocked.length, 0)
  assert(proposals.length >= 2, 'Expected at least 2 proposals')
  assertEqual(proposals[0].command, 'STOP_BOREWELL_PUMP')
  assertEqual(proposals[1].command, 'CLOSE_INTAKE_SLUICE_VALVE')
})

await test('Policy Engine blocks pump override AND interlocks intake valve while pump stays ON', () => {
  const overridden = baseActuators.map(a => a.id === 'act-pump' ? { ...a, manualOverride: true } : a)
  const { blocked } = evaluateAutonomousActions({
    farm: { id: 'f1', autonomyMode: 'FULL_AUTO' },
    reading: { soilEC: 6.2, groundwaterEC: 4.8 },
    riskResult: { riskScore: 78, riskLevel: 'CRITICAL', trend: 'WORSENING' },
    actuators: overridden,
    recentReadings: [],
  })
  assertEqual(blocked.length, 2)
  assertEqual(blocked[0].approvalStatus, 'BLOCKED_INTERLOCK')
  assertEqual(blocked[0].command, 'STOP_BOREWELL_PUMP')
  assertEqual(blocked[1].approvalStatus, 'BLOCKED_INTERLOCK')
  assertEqual(blocked[1].command, 'CLOSE_INTAKE_SLUICE_VALVE')
})

await test('Policy Engine proposes OPEN_DRAINAGE_GATE when waterlogged and OPEN_FRESHWATER_LEACHING_VALVE when drained', () => {
  const { proposals: drainProposals } = evaluateAutonomousActions({
    farm: { id: 'f1', autonomyMode: 'FULL_AUTO', irrigationSource: 'Canal' },
    reading: { soilEC: 8.6, groundwaterEC: 2.1, waterLevel: 1.2, soilPH: 7.4 },
    riskResult: { riskScore: 76, riskLevel: 'CRITICAL', trend: 'STABLE', soilClassICAR: 'SALINE' },
    actuators: baseActuators,
    recentReadings: [],
  })
  assert(drainProposals.some(p => p.command === 'OPEN_DRAINAGE_GATE'), 'Should propose OPEN_DRAINAGE_GATE')

  const { proposals: leachProposals } = evaluateAutonomousActions({
    farm: { id: 'f1', autonomyMode: 'FULL_AUTO', irrigationSource: 'Canal' },
    reading: { soilEC: 8.6, groundwaterEC: 2.1, waterLevel: 3.5, soilPH: 7.4 },
    riskResult: { riskScore: 76, riskLevel: 'CRITICAL', trend: 'STABLE', soilClassICAR: 'SALINE' },
    actuators: baseActuators,
    recentReadings: [],
  })
  assert(leachProposals.some(p => p.command === 'OPEN_FRESHWATER_LEACHING_VALVE'), 'Should propose OPEN_FRESHWATER_LEACHING_VALVE')
})

await test('Anti-False-Trigger rejects INVALID quality reading', () => {
  const res = verifyForAutonomousActuation(
    { id: 'r2', qualityStatus: 'INVALID', groundwaterEC: 5.0, tds: 3200, soilEC: 6.0 },
    [{ id: 'r1', groundwaterEC: 4.8, soilEC: 5.8 }],
    null
  )
  assertEqual(res.passed, false)
  assertEqual(res.downgradeToApprove, true)
})

await test('Anti-False-Trigger rejects TDS/EC ratio outside [500, 800]', () => {
  const res = verifyForAutonomousActuation(
    { id: 'r2', qualityStatus: 'VALID', groundwaterEC: 2.0, tds: 3000, soilEC: 5.0 },
    [{ id: 'r1', groundwaterEC: 2.1, soilEC: 4.9 }],
    null
  )
  assertEqual(res.passed, false)
  assert(res.flags.includes('SENSOR_TDS_EC_MISMATCH'))
})

await test('Anti-False-Trigger detects 6-reading flatline', () => {
  const flat = Array.from({ length: 5 }, (_, i) => ({ id: `r${i}`, soilEC: 5.0, groundwaterEC: 4.5 }))
  const res = verifyForAutonomousActuation(
    { id: 'r6', qualityStatus: 'VALID', groundwaterEC: 4.5, tds: 2880, soilEC: 5.0 },
    flat,
    null
  )
  assertEqual(res.passed, false)
  assert(res.flags.includes('SENSOR_FLATLINE_SUSPECT'))
})

await test('Anti-False-Trigger enforces 2-of-2 confirmation for sudden spike', () => {
  const res = verifyForAutonomousActuation(
    { id: 'r2', qualityStatus: 'VALID', groundwaterEC: 5.2, tds: 3328, soilEC: 6.5 },
    [{ id: 'r1', groundwaterEC: 1.5, soilEC: 1.8 }],
    null
  )
  assertEqual(res.passed, false)
  assert(res.flags.includes('SINGLE_SPIKE_UNCONFIRMED'))
})

await test('Anti-False-Trigger passes valid 2-of-2 confirmed reading', () => {
  const res = verifyForAutonomousActuation(
    { id: 'r3', qualityStatus: 'VALID', groundwaterEC: 5.2, tds: 3328, soilEC: 6.5 },
    [{ id: 'r1', groundwaterEC: 4.4, soilEC: 5.8 }, { id: 'r2', groundwaterEC: 4.8, soilEC: 6.1 }],
    null
  )
  assertEqual(res.passed, true)
  assertEqual(res.downgradeToApprove, false)
})

function createMockPrisma() {
  const state = { executions: [], actuatorUpdates: [] }
  return {
    state,
    agentRun: { create: async ({ data }) => ({ id: 'run-1', ...data }) },
    actionExecution: {
      create: async ({ data }) => {
        const rec = { id: `exec-${state.executions.length + 1}`, ...data }
        state.executions.push(rec)
        return rec
      },
    },
    actuator: {
      update: async ({ where, data }) => {
        const upd = { id: where.id, name: 'Borewell Pump', type: 'BOREWELL_PUMP', ...data }
        state.actuatorUpdates.push(upd)
        return upd
      },
    },
  }
}

await test('AutonomousActionAgent in ADVISORY_ONLY creates no ActionExecution', async () => {
  const mockPrisma = createMockPrisma()
  const events = []
  const io = { emit: (ev, payload) => events.push({ ev, payload }) }
  const res = await runAutonomousActionAgent({
    farm: { id: 'f1', farmName: 'Test Farm', district: 'Kutch', autonomyMode: 'ADVISORY_ONLY' },
    reading: { id: 'r1', soilEC: 6.5, groundwaterEC: 5.2 },
    riskResult: { riskScore: 80, riskLevel: 'CRITICAL' },
    policyProposals: [{ priority: 1, command: 'STOP_BOREWELL_PUMP', actuator: baseActuators[0], nextState: 'OFF', reason: 'High GW EC' }],
    verificationResult: { passed: true, downgradeToApprove: false, flags: [] },
    io,
    prismaClient: mockPrisma,
  })
  assertEqual(res.effectiveMode, 'ADVISORY_ONLY')
  assertEqual(mockPrisma.state.executions.length, 0)
  assertEqual(events.length, 0)
})

await test('AutonomousActionAgent in APPROVE_TO_ACT creates PENDING_APPROVAL and emits action:approval_required', async () => {
  const mockPrisma = createMockPrisma()
  const events = []
  const io = { emit: (ev, payload) => events.push({ ev, payload }) }
  const res = await runAutonomousActionAgent({
    farm: { id: 'f1', farmName: 'Test Farm', district: 'Kutch', autonomyMode: 'APPROVE_TO_ACT' },
    reading: { id: 'r1', soilEC: 6.5, groundwaterEC: 5.2 },
    riskResult: { riskScore: 80, riskLevel: 'CRITICAL' },
    policyProposals: [{ priority: 1, command: 'STOP_BOREWELL_PUMP', actuator: baseActuators[0], nextState: 'OFF', reason: 'High GW EC' }],
    verificationResult: { passed: true, downgradeToApprove: false, flags: [] },
    io,
    prismaClient: mockPrisma,
  })
  assertEqual(res.effectiveMode, 'APPROVE_TO_ACT')
  assertEqual(mockPrisma.state.executions[0].approvalStatus, 'PENDING_APPROVAL')
  assert(events.some(e => e.ev === 'action:approval_required'))
})

await test('AutonomousActionAgent in FULL_AUTO downgrades to PENDING_APPROVAL when verification fails', async () => {
  const mockPrisma = createMockPrisma()
  const events = []
  const io = { emit: (ev, payload) => events.push({ ev, payload }) }
  const res = await runAutonomousActionAgent({
    farm: { id: 'f1', farmName: 'Test Farm', district: 'Kutch', autonomyMode: 'FULL_AUTO', fullAutoEnabled: true },
    reading: { id: 'r1', soilEC: 6.5, groundwaterEC: 5.2 },
    riskResult: { riskScore: 80, riskLevel: 'CRITICAL' },
    policyProposals: [{ priority: 1, command: 'STOP_BOREWELL_PUMP', actuator: baseActuators[0], nextState: 'OFF', reason: 'High GW EC' }],
    verificationResult: { passed: false, downgradeToApprove: true, flags: ['SINGLE_SPIKE_UNCONFIRMED'] },
    io,
    prismaClient: mockPrisma,
  })
  assertEqual(res.effectiveMode, 'APPROVE_TO_ACT')
  assertEqual(mockPrisma.state.executions[0].approvalStatus, 'PENDING_APPROVAL')
  assertEqual(mockPrisma.state.actuatorUpdates.length, 0)
})

await test('AutonomousActionAgent downgrades FULL_AUTO to APPROVE_TO_ACT when fullAutoEnabled is false', async () => {
  const mockPrisma = createMockPrisma()
  const events = []
  const io = { emit: (ev, payload) => events.push({ ev, payload }) }
  const res = await runAutonomousActionAgent({
    farm: { id: 'f1', farmName: 'Test Farm', district: 'Kutch', autonomyMode: 'FULL_AUTO', fullAutoEnabled: false },
    reading: { id: 'r1', soilEC: 6.5, groundwaterEC: 5.2 },
    riskResult: { riskScore: 80, riskLevel: 'CRITICAL' },
    policyProposals: [{ priority: 1, command: 'STOP_BOREWELL_PUMP', actuator: baseActuators[0], nextState: 'OFF', reason: 'High GW EC' }],
    verificationResult: { passed: true, downgradeToApprove: false, flags: [] },
    io,
    prismaClient: mockPrisma,
  })
  assertEqual(res.effectiveMode, 'APPROVE_TO_ACT')
  assertEqual(mockPrisma.state.executions[0].approvalStatus, 'PENDING_APPROVAL')
  assertEqual(mockPrisma.state.executions[0].commandPayload.downgradeReason, 'FULL_AUTO_NOT_ENABLED')
})

await test('AutonomousActionAgent in FULL_AUTO executes and updates actuator when verified and opted-in', async () => {
  const mockPrisma = createMockPrisma()
  const events = []
  const io = { emit: (ev, payload) => events.push({ ev, payload }) }
  const res = await runAutonomousActionAgent({
    farm: { id: 'f1', farmName: 'Test Farm', district: 'Kutch', autonomyMode: 'FULL_AUTO', fullAutoEnabled: true },
    reading: { id: 'r1', soilEC: 6.5, groundwaterEC: 5.2 },
    riskResult: { riskScore: 80, riskLevel: 'CRITICAL' },
    policyProposals: [{ priority: 1, command: 'STOP_BOREWELL_PUMP', actuator: baseActuators[0], nextState: 'OFF', reason: 'High GW EC' }],
    verificationResult: { passed: true, downgradeToApprove: false, flags: [] },
    io,
    prismaClient: mockPrisma,
  })
  assertEqual(res.effectiveMode, 'FULL_AUTO')
  assertEqual(mockPrisma.state.executions[0].approvalStatus, 'AUTO_EXECUTED')
  assertEqual(mockPrisma.state.actuatorUpdates[0].state, 'OFF')
  assert(events.some(e => e.ev === 'actuator:command'))
  assert(events.some(e => e.ev === 'action:executed'))
})

console.log(`\n📊 Automation Results: ${passed} passed, ${failed} failed`)
if (failed > 0) {
  process.exit(1)
} else {
  console.log('✅ All automation tests passed!\n')
}
