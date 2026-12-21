import assert from 'node:assert/strict'
import 'dotenv/config'
import prisma from '../db/client.js'
import { orchestrate, waitForOrchestratorIdle } from '../ai/orchestrator.js'
import { handleLorawanUplink } from '../iot/lorawanAdapter.js'
import { ingestDeviceTelemetry, registerIotDevice } from '../iot/iotService.js'

console.log('\n🛡️  Phase 0 AutonomousActionAgent & Fail-Safe Regression Tests\n')

let passed = 0
function ok(label) {
  passed++
  console.log(`  ✓ ${label}`)
}

// 1. Forced Phase 0 failure via mocked prismaClient throwing on actuator.findMany
const emitted = []
const fakeIo = {
  to(room) {
    return {
      emit(event, payload) {
        emitted.push({ room, event, payload })
      },
    }
  },
}
const createdAgentRuns = []
const createdAuditLogs = []
const createdExecutions = []

const failingPrisma = {
  actuator: {
    async findMany() {
      throw new Error('simulated actuator lookup failure')
    },
  },
  agentRun: {
    async create({ data }) {
      createdAgentRuns.push(data)
      return { id: 'mock-run-1', ...data }
    },
  },
  auditLog: {
    async create({ data }) {
      createdAuditLogs.push(data)
      return { id: 'mock-audit-1', ...data }
    },
  },
  actionExecution: {
    async create({ data }) {
      createdExecutions.push(data)
      return { id: 'mock-exec-1', ...data }
    },
  },
}

const mockResult = await orchestrate({
  farm: { id: 'farm-test-1', farmName: 'Test Farm', autonomyMode: 'FULL_AUTO', fullAutoEnabled: true },
  reading: { id: 'reading-test-1', soilEC: 2.0, groundwaterEC: 1.5, tds: 900 },
  riskResult: { riskLevel: 'LOW', riskScore: 20, trend: 'STABLE', triggerAgents: false },
  history: [],
  io: fakeIo,
  language: 'en',
  prismaClient: failingPrisma,
})

assert.equal(mockResult.phase0Failed, true)
assert.equal(mockResult.effectiveAutonomyMode, 'APPROVE_TO_ACT', 'FULL_AUTO must downgrade to APPROVE_TO_ACT on Phase 0 failure')
assert.equal(createdAgentRuns.length, 1)
assert.equal(createdAgentRuns[0].status, 'FAILED')
assert.equal(createdAgentRuns[0].agentName, 'AutonomousActionAgent')
assert.equal(createdAuditLogs.length, 1)
assert.equal(createdAuditLogs[0].action, 'AUTONOMOUS_AGENT_FAILED')
assert.equal(createdExecutions.length, 0, 'No ActionExecution may be created on Phase 0 failure')
const matchesRoom = (target, roomName) =>
  Array.isArray(target) ? target.includes(roomName) : target === roomName
assert.equal(emitted.some(e => e.event === 'agent:failed' && matchesRoom(e.room, 'farm:farm-test-1')), true)
assert.equal(emitted.some(e => matchesRoom(e.room, 'farm:other-farm')), false)
ok('Forced Phase 0 failure logs FAILED AgentRun, AUTONOMOUS_AGENT_FAILED AuditLog, room-scoped agent:failed, no ActionExecution, and downgrades FULL_AUTO -> APPROVE_TO_ACT')

// 2. Real DB LoRaWAN & HTTP device telemetry path with empty history (the exact BUG-A01 trigger)
const farm = await prisma.farm.findFirst()
assert.ok(farm, 'Seeded farm required')
const savedSecret = process.env.LORAWAN_WEBHOOK_SECRET
process.env.LORAWAN_WEBHOOK_SECRET = 'phase0-test-secret'
const devId = `TEST-P0-${Date.now()}`

try {
  const { apiKey } = await registerIotDevice({
    deviceId: devId,
    farmId: farm.id,
    name: 'Phase 0 Regression Device',
    protocol: 'LORAWAN',
  })

  // LoRaWAN uplink path
  const loraRes = await handleLorawanUplink({
    webhookSecret: 'phase0-test-secret',
    body: {
      deviceInfo: { devEui: devId },
      fCnt: 1,
      object: { soilEC: 1.8, groundwaterEC: 1.2, tds: 750, soilPH: 7.2, moisture: 45, waterLevel: 3.2 },
    },
  })
  assert.equal(loraRes.ok, true)
  await waitForOrchestratorIdle(10000)
  ok('LoRaWAN-path ingestion completes Phase 0 without error (waitForOrchestratorIdle)')

  // HTTP device telemetry path
  const httpRes = await ingestDeviceTelemetry({
    deviceId: devId,
    apiKey,
    payload: {
      deviceId: devId,
      farmId: farm.id,
      messageId: `p0-http-${Date.now()}`,
      soilEC: 1.9,
      groundwaterEC: 1.3,
      tds: 800,
      soilPH: 7.2,
      moisture: 44,
      waterLevel: 3.1,
    },
  })
  assert.equal(httpRes.ok, true)
  await waitForOrchestratorIdle(10000)
  ok('HTTP device telemetry path completes Phase 0 without error')

  // Verify no Phase 0 FAILED AgentRun rows were created for this test device's readings
  const readingIds = [loraRes.reading?.id, httpRes.reading?.id].filter(Boolean)
  const failedRuns = await prisma.agentRun.findMany({
    where: { readingId: { in: readingIds }, agentName: 'AutonomousActionAgent', status: 'FAILED' },
  })
  assert.equal(failedRuns.length, 0, 'No AutonomousActionAgent FAILED rows should exist for clean device ingestion')
  ok('Zero FAILED AutonomousActionAgent runs for clean LoRaWAN & HTTP ingestion')
} finally {
  await waitForOrchestratorIdle(10000).catch(() => {})
  await prisma.agentRun.deleteMany({ where: { reading: { deviceId: devId } } }).catch(() => {})
  await prisma.salinityReading.deleteMany({ where: { deviceId: devId } }).catch(() => {})
  await prisma.iotDevice.deleteMany({ where: { deviceId: devId } }).catch(() => {})
  if (savedSecret === undefined) delete process.env.LORAWAN_WEBHOOK_SECRET
  else process.env.LORAWAN_WEBHOOK_SECRET = savedSecret
  await prisma.$disconnect()
}

console.log(`\n📊 Phase 0 Failure Results: ${passed} passed, 0 failed\n`)
