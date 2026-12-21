import assert from 'node:assert/strict'
import 'dotenv/config'
import prisma from '../db/client.js'
import {
  verifyLorawanWebhookSecret,
  handleLorawanUplink,
  _resetLorawanWarnFlagForTests,
} from '../iot/lorawanAdapter.js'
import { persistModelArtifact, loadModelArtifactsFromDb } from '../ml/mlPipeline.js'
import { waitForOrchestratorIdle } from '../ai/orchestrator.js'

console.log('\n🔒 Phase 2 Persistence Hardening Tests (LoRaWAN + ML Artifacts)\n')

const savedEnv = {
  NODE_ENV: process.env.NODE_ENV,
  LORAWAN_WEBHOOK_SECRET: process.env.LORAWAN_WEBHOOK_SECRET,
  LORAWAN_ALLOW_UNAUTHENTICATED: process.env.LORAWAN_ALLOW_UNAUTHENTICATED,
}

let passed = 0
function ok(label) {
  passed++
  console.log(`  ✓ ${label}`)
}

try {
  // 1. Webhook secret policy
  process.env.NODE_ENV = 'development'
  delete process.env.LORAWAN_WEBHOOK_SECRET
  delete process.env.LORAWAN_ALLOW_UNAUTHENTICATED
  _resetLorawanWarnFlagForTests()
  assert.equal(verifyLorawanWebhookSecret('anything'), false, 'unset secret without opt-in must reject')
  ok('Webhook rejects when LORAWAN_WEBHOOK_SECRET unset and no opt-in')

  process.env.LORAWAN_ALLOW_UNAUTHENTICATED = 'true'
  _resetLorawanWarnFlagForTests()
  assert.equal(verifyLorawanWebhookSecret(''), true, 'explicit non-prod opt-in allows unauthenticated')
  ok('Webhook allows unauthenticated in dev ONLY with LORAWAN_ALLOW_UNAUTHENTICATED=true')

  process.env.NODE_ENV = 'production'
  _resetLorawanWarnFlagForTests()
  assert.equal(verifyLorawanWebhookSecret(''), false, 'production must never allow unauthenticated')
  ok('Webhook rejects in production even if LORAWAN_ALLOW_UNAUTHENTICATED=true')

  process.env.LORAWAN_WEBHOOK_SECRET = 'top-secret-value'
  assert.equal(verifyLorawanWebhookSecret('wrong'), false)
  assert.equal(verifyLorawanWebhookSecret('top-secret-value'), true)
  ok('Webhook verifies timing-safe matching secret')

  // 2. DB-backed LoRaWAN frame counter replay protection
  process.env.NODE_ENV = 'test'
  process.env.LORAWAN_WEBHOOK_SECRET = 'test-lora-secret'
  const farm = await prisma.farm.findFirst()
  assert.ok(farm, 'Seeded farm required for persistence test')

  const testDevEui = `TEST-LORA-${Date.now()}`
  const device = await prisma.iotDevice.create({
    data: {
      deviceId: testDevEui,
      farmId: farm.id,
      name: 'Phase 2 Replay Test Node',
      protocol: 'LORAWAN',
      apiKeyHash: 'test-hash-not-used',
      status: 'ACTIVE',
      lastFrameCounter: null,
    },
  })

  try {
    const first = await handleLorawanUplink({
      webhookSecret: 'test-lora-secret',
      body: {
        deviceInfo: { devEui: testDevEui },
        fCnt: 10,
        object: { soilEC: 2.1, groundwaterEC: 1.4, tds: 900, soilPH: 7.2, moisture: 42, waterLevel: 3.1 },
      },
    })
    assert.notEqual(first.duplicate, true)

    const afterFirst = await prisma.iotDevice.findUnique({ where: { id: device.id } })
    assert.equal(afterFirst.lastFrameCounter, 10)
    ok('LoRaWAN uplink persists lastFrameCounter=10 in PostgreSQL')

    const dup = await handleLorawanUplink({
      webhookSecret: 'test-lora-secret',
      body: {
        deviceInfo: { devEui: testDevEui },
        fCnt: 10,
        object: { soilEC: 2.2, groundwaterEC: 1.4, tds: 900 },
      },
    })
    assert.equal(dup.duplicate, true)

    const replay = await handleLorawanUplink({
      webhookSecret: 'test-lora-secret',
      body: {
        deviceInfo: { devEui: testDevEui },
        fCnt: 9,
        object: { soilEC: 2.2, groundwaterEC: 1.4, tds: 900 },
      },
    })
    assert.equal(replay.duplicate, true)
    ok('LoRaWAN rejects duplicate (fCnt=10) and lower (fCnt=9) counters via atomic DB update')

    // Simulate restart: counter is still 10 in DB, so 11 succeeds
    const next = await handleLorawanUplink({
      webhookSecret: 'test-lora-secret',
      body: {
        deviceInfo: { devEui: testDevEui },
        fCnt: 11,
        object: { soilEC: 2.3, groundwaterEC: 1.5, tds: 950, soilPH: 7.1, moisture: 40, waterLevel: 3.0 },
      },
    })
    assert.notEqual(next.duplicate, true)
    const afterNext = await prisma.iotDevice.findUnique({ where: { id: device.id } })
    assert.equal(afterNext.lastFrameCounter, 11)
    ok('LoRaWAN accepts higher counter (fCnt=11) and updates DB atomically')
  } finally {
    await waitForOrchestratorIdle(10000).catch(() => {})
    await prisma.agentRun.deleteMany({ where: { reading: { deviceId: testDevEui } } }).catch(() => {})
    await prisma.salinityReading.deleteMany({ where: { deviceId: testDevEui } }).catch(() => {})
    await prisma.iotDevice.delete({ where: { id: device.id } }).catch(() => {})
  }

  // 3. ML artifact persistence
  const testModelId = `test-ml-artifact-${Date.now()}`
  try {
    await persistModelArtifact(prisma, {
      modelId: testModelId,
      modelVersion: '0.1.0-test',
      algorithm: 'OLS_NEXT_STEP_REGRESSOR',
      activationStatus: 'CANDIDATE_NOT_DEPLOYED',
      labelSource: 'FUTURE_OUTCOME',
      circular: false,
      trainedAt: new Date().toISOString(),
    }, { mae: 0.42 })

    const loaded = await loadModelArtifactsFromDb(prisma)
    const found = loaded.find(m => m.modelId === testModelId)
    assert.ok(found, 'Persisted ML artifact must be returned by loadModelArtifactsFromDb')
    assert.equal(found.persisted, true)
    assert.equal(found.metrics?.mae, 0.42)
    ok('ML model artifact persists and reloads from PostgreSQL MlModelArtifact')
  } finally {
    await prisma.mlModelArtifact.deleteMany({ where: { modelId: testModelId } }).catch(() => {})
  }

  console.log(`\n📊 Persistence Hardening Results: ${passed} passed, 0 failed\n`)
} finally {
  process.env.NODE_ENV = savedEnv.NODE_ENV
  if (savedEnv.LORAWAN_WEBHOOK_SECRET === undefined) delete process.env.LORAWAN_WEBHOOK_SECRET
  else process.env.LORAWAN_WEBHOOK_SECRET = savedEnv.LORAWAN_WEBHOOK_SECRET
  if (savedEnv.LORAWAN_ALLOW_UNAUTHENTICATED === undefined) delete process.env.LORAWAN_ALLOW_UNAUTHENTICATED
  else process.env.LORAWAN_ALLOW_UNAUTHENTICATED = savedEnv.LORAWAN_ALLOW_UNAUTHENTICATED
  await prisma.$disconnect()
}
