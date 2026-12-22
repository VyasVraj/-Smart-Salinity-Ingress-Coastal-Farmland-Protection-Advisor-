/**
 * Phase 2 Hardware-Readiness Plug-and-Play Tests
 * Covers:
 * - Task 2.1: Auto-discovery on first telemetry -> PENDING_APPROVAL -> Approve & Provision Key
 * - Task 2.2: GET /api/iot/mqtt-health
 * - Task 2.6: Offline ring-buffer batch sync + deduplication
 * - Task 2.7: GET/PUT /api/iot/devices/:deviceId/config (ADMIN RBAC)
 */

import 'dotenv/config'
import assert from 'node:assert/strict'
import Fastify from 'fastify'
import prisma from '../db/client.js'
import { iotRoutes } from '../routes/iot.routes.js'
import { waitForOrchestratorIdle } from '../pipeline/readingPipeline.js'
import { signToken, hashPassword } from '../auth/authService.js'

let passed = 0
let failed = 0
function pass(msg) { passed++; console.log(`  [PASS] ${msg}`) }
async function check(name, fn) {
  try {
    await fn()
    pass(name)
  } catch (err) {
    failed++
    console.error(`  [FAIL] ${name}: ${err.message}`)
  }
}

console.log('\n=== IOT HARDWARE PLUG-AND-PLAY TESTS ===\n')

const app = Fastify()
await app.register(iotRoutes)

const farm = await prisma.farm.findFirst({ include: { user: true } })
const farmer = farm?.user || await prisma.user.findFirst({ where: { role: 'FARMER' } })
const admin = await prisma.user.create({
  data: {
    name: 'IoT Config Admin',
    email: `iot-admin-${Date.now()}@test.local`,
    passwordHash: await hashPassword('AdminPass123!'),
    role: 'ADMIN',
    consentAt: new Date(),
  },
})

const testDeviceId = `esp32-plugplay-${Date.now()}`
let provisionedKey = null

try {
  const farmerTok = await signToken({ sub: farmer.id, email: farmer.email, role: farmer.role, tv: farmer.tokenVersion ?? 0 })
  const adminTok = await signToken({ sub: admin.id, email: admin.email, role: admin.role, tv: admin.tokenVersion ?? 0 })

  await check('Task 2.1: Unknown device first telemetry auto-discovers PENDING_APPROVAL + AuditLog', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/iot/telemetry',
      payload: {
        deviceId: testDeviceId,
        farmId: farm.id,
        soilEC: 4.2,
        groundwaterEC: 2.1,
        tds: 1344,
      },
    })
    assert.equal(res.statusCode, 202, res.body)
    const dev = await prisma.iotDevice.findUnique({ where: { deviceId: testDeviceId } })
    assert.ok(dev)
    assert.equal(dev.status, 'PENDING_APPROVAL')
    assert.equal(dev.apiKeyHash, null)
    const audit = await prisma.auditLog.findFirst({ where: { farmId: farm.id, action: 'DEVICE_AUTO_DISCOVERED' }, orderBy: { createdAt: 'desc' } })
    assert.ok(audit)
  })

  await check('Task 2.1: Approving PENDING_APPROVAL device to ACTIVE provisions API key', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: `/api/iot/devices/${testDeviceId}/status`,
      headers: { authorization: `Bearer ${adminTok}` },
      payload: { status: 'ACTIVE' },
    })
    assert.equal(res.statusCode, 200, res.body)
    const body = res.json()
    assert.equal(body.status, 'ACTIVE')
    assert.ok(body.apiKey && body.apiKey.startsWith('ss_dev_'))
    provisionedKey = body.apiKey
  })

  await check('Task 2.2: GET /api/iot/mqtt-health returns structured broker health', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/iot/mqtt-health',
      headers: { authorization: `Bearer ${farmerTok}` },
    })
    assert.equal(res.statusCode, 200, res.body)
    const body = res.json()
    assert.equal(typeof body.connected, 'boolean')
    assert.equal(typeof body.subscribedDevices, 'number')
    assert.equal(typeof body.reconnectCount, 'number')
  })

  await check('Task 2.6: Offline ring-buffer batch sync processes 12 readings & deduplicates', async () => {
    const baseMs = Date.now() - 12 * 60_000
    const readings = Array.from({ length: 12 }, (_, i) => ({
      timestamp: new Date(baseMs + i * 60_000).toISOString(),
      soilEC: 1.2 + i * 0.01,
      groundwaterEC: 0.8,
      tds: 500,
      soilPH: 7.3,
      moisture: 42,
      waterLevel: 4.5,
    }))
    const res1 = await app.inject({
      method: 'POST',
      url: '/api/iot/telemetry',
      headers: { 'x-device-key': provisionedKey },
      payload: { deviceId: testDeviceId, readings },
    })
    assert.equal(res1.statusCode, 202, res1.body)
    const b1 = res1.json()
    assert.equal(b1.batch, true)
    assert.equal(b1.processed, 12)
    assert.equal(b1.duplicates, 0)

    const res2 = await app.inject({
      method: 'POST',
      url: '/api/iot/telemetry',
      headers: { 'x-device-key': provisionedKey },
      payload: { deviceId: testDeviceId, readings },
    })
    assert.equal(res2.statusCode, 202, res2.body)
    const b2 = res2.json()
    assert.equal(b2.duplicates, 12)
    assert.equal(b2.processed, 0)
  })

  await check('Task 2.7: Remote config GET/PUT enforces ADMIN RBAC and persists config', async () => {
    const r403 = await app.inject({
      method: 'PUT',
      url: `/api/iot/devices/${testDeviceId}/config`,
      headers: { authorization: `Bearer ${farmerTok}` },
      payload: { samplingIntervalSeconds: 120 },
    })
    assert.equal(r403.statusCode, 403)

    const r200 = await app.inject({
      method: 'PUT',
      url: `/api/iot/devices/${testDeviceId}/config`,
      headers: { authorization: `Bearer ${adminTok}` },
      payload: { samplingIntervalSeconds: 120, ecThresholdHigh: 4.5, maxPumpOnSeconds: 1500 },
    })
    assert.equal(r200.statusCode, 200, r200.body)
    assert.equal(r200.json().config.samplingIntervalSeconds, 120)
    assert.equal(r200.json().config.ecThresholdHigh, 4.5)

    const rGet = await app.inject({
      method: 'GET',
      url: `/api/iot/devices/${testDeviceId}/config`,
      headers: { authorization: `Bearer ${farmerTok}` },
    })
    assert.equal(rGet.statusCode, 200)
    assert.equal(rGet.json().samplingIntervalSeconds, 120)
  })
} finally {
  await waitForOrchestratorIdle(30000)
  await prisma.salinityReading.deleteMany({ where: { deviceId: testDeviceId } }).catch(() => {})
  await prisma.iotDevice.deleteMany({ where: { deviceId: testDeviceId } }).catch(() => {})
  await prisma.auditLog.deleteMany({ where: { detail: { path: ['deviceId'], equals: testDeviceId } } }).catch(() => {})
  await prisma.user.delete({ where: { id: admin.id } }).catch(() => {})
  await app.close()
  await prisma.$disconnect()
}

console.log(`\n=== SUMMARY: passed ${passed}, failed ${failed}, skipped 0 ===\n`)
process.exit(failed > 0 ? 1 : 0)
if (failed > 0) process.exit(1)
