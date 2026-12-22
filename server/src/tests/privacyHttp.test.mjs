/**
 * Section B + C3 — Privacy HTTP Endpoints & Legacy PDF Route Tests
 * Uses fastify.inject against real PostgreSQL with isolated test users/farms.
 */
import 'dotenv/config'
import assert from 'node:assert/strict'
import Fastify from 'fastify'
import prisma from '../db/client.js'
import { authRoutes } from '../routes/auth.routes.js'
import { automationRoutes } from '../routes/automation.routes.js'
import { waitForOrchestratorIdle } from '../ai/orchestrator.js'
import { createTestReport } from './helpers/testReport.mjs'

console.log('\n🔒 Privacy HTTP Endpoints & PDF Deprecation Tests\n')
const report = createTestReport()

async function runTest(name, fn) {
  try {
    await fn()
    report.pass(name)
  } catch (err) {
    report.fail(name, err)
  }
}

const app = Fastify({ logger: false })
await app.register(authRoutes)
await app.register(automationRoutes)
await app.ready()

const ts = Date.now()
const emailNoConsent = `priv_noconsent_${ts}@example.com`
const emailA = `priv_usera_${ts}@example.com`
const emailB = `priv_userb_${ts}@example.com`
const password = 'TestPassword123!'

let userA = null
let userB = null
let farmA = null
let farmB = null
let accessTokenA = null
let refreshCookieA = null
let accessTokenB = null

function extractCookie(setCookieHeader, name) {
  const list = Array.isArray(setCookieHeader) ? setCookieHeader : (setCookieHeader ? [setCookieHeader] : [])
  const found = list.find(c => c.startsWith(`${name}=`))
  return found ? found.split(';')[0] : null
}

try {
  // B2a: register WITHOUT consent -> 400 and no User row
  await runTest('B2a: POST /api/auth/register without consent returns 400 and creates no user', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { name: 'No Consent', email: emailNoConsent, password },
    })
    assert.equal(res.statusCode, 400)
    const row = await prisma.user.findUnique({ where: { email: emailNoConsent } })
    assert.equal(row, null)
  })

  // B2b: register WITH consent=true -> 201, consentAt & consentVersion set
  await runTest('B2b: POST /api/auth/register with consent=true returns 201 and sets consentAt/consentVersion', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { name: 'Privacy User A', email: emailA, password, consent: true },
    })
    assert.equal(res.statusCode, 201)
    const body = res.json()
    userA = body.user
    accessTokenA = body.token
    refreshCookieA = extractCookie(res.headers['set-cookie'], 'ss_refresh')
    assert.ok(userA?.id && accessTokenA && refreshCookieA)
    assert.ok(userA.consentAt, 'consentAt must be set')
    assert.ok(userA.consentVersion, 'consentVersion must be set')

    // Create second user B
    const resB = await app.inject({
      method: 'POST',
      url: '/api/auth/register',
      payload: { name: 'Privacy User B', email: emailB, password, consent: true },
    })
    assert.equal(resB.statusCode, 201)
    userB = resB.json().user
    accessTokenB = resB.json().token

    // Seed isolated farms + dependent data for A and B
    farmA = await prisma.farm.create({
      data: {
        userId: userA.id, farmName: 'Priv Farm A', farmerName: 'Farmer A',
        district: 'Bhavnagar', location: 'Coast A', landArea: 2, currentCrop: 'Cotton',
        soilType: 'Clay', irrigationSource: 'Borewell', latitude: 21.7, longitude: 72.1,
      },
    })
    farmB = await prisma.farm.create({
      data: {
        userId: userB.id, farmName: 'Priv Farm B', farmerName: 'Farmer B',
        district: 'Jamnagar', location: 'Coast B', landArea: 3, currentCrop: 'Groundnut',
        soilType: 'Loam', irrigationSource: 'Canal', latitude: 22.4, longitude: 70.0,
      },
    })
    await prisma.salinityReading.create({
      data: { farmId: farmA.id, soilEC: 2.2, groundwaterEC: 1.4, tds: 900, soilPH: 7.2, moisture: 40, waterLevel: 3.1, source: 'MANUAL' },
    })
    await prisma.alert.create({
      data: { farmId: farmA.id, severity: 'HIGH', title: 'Test Alert A', message: 'Alert body' },
    })
    await prisma.chatMessage.create({
      data: { farmId: farmA.id, userId: userA.id, role: 'user', content: 'Hello farm A' },
    })
    await prisma.notificationLog.create({
      data: { userId: userA.id, farmId: farmA.id, channel: 'SMS', recipient: '+919876543210', severity: 'HIGH', message: 'Test SMS', status: 'MOCKED', provider: 'mock' },
    })
    await prisma.user.update({ where: { id: userA.id }, data: { phone: '+919876543210', notifyChannel: 'SMS' } })
  })

  // B2c: unauthenticated export -> 401
  await runTest('B2c: GET /api/auth/me/export unauthenticated returns 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/auth/me/export' })
    assert.equal(res.statusCode, 401)
  })

  // B2d: authenticated export -> own data only, no secret hashes
  await runTest('B2d: GET /api/auth/me/export returns only caller data without password/token/apiKey hashes', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/auth/me/export',
      headers: { authorization: `Bearer ${accessTokenA}` },
    })
    assert.equal(res.statusCode, 200)
    const raw = res.body
    assert.ok(!raw.includes('passwordHash'), 'Must not leak passwordHash')
    assert.ok(!raw.includes('jtiHash'), 'Must not leak refresh token jtiHash')
    assert.ok(!raw.includes('apiKeyHash'), 'Must not leak apiKeyHash')
    assert.ok(!raw.includes(farmB.id), 'Must not include User B farm id')
    const data = res.json()
    assert.equal(data.profile.id, userA.id)
    assert.equal(data.farms.length, 1)
    assert.equal(data.farms[0].id, farmA.id)
    assert.equal(data.farms[0].readings.length, 1)
    assert.equal(data.farms[0].alerts.length, 1)
    assert.equal(data.chatMessages.length, 1)
    assert.equal(data.notificationLogs.length, 1)
  })

  // C3: Evidence PDF & deprecated legacy audit-report.pdf
  await runTest('C3: Evidence PDF & deprecated legacy alias return 200 PDF + X-Audit-SHA256 + Deprecation + 403 cross-user', async () => {
    const primary = await app.inject({
      method: 'GET',
      url: `/api/farms/${farmA.id}/evidence-report.pdf`,
      headers: { authorization: `Bearer ${accessTokenA}` },
    })
    assert.equal(primary.statusCode, 200)
    assert.match(String(primary.headers['content-type']), /application\/pdf/)
    assert.ok(primary.headers['x-audit-sha256'], 'Primary must include X-Audit-SHA256')
    assert.equal(primary.headers.deprecation, undefined, 'Primary must not set Deprecation')

    const legacy = await app.inject({
      method: 'GET',
      url: `/api/farms/${farmA.id}/audit-report.pdf`,
      headers: { authorization: `Bearer ${accessTokenA}` },
    })
    assert.equal(legacy.statusCode, 200)
    assert.match(String(legacy.headers['content-type']), /application\/pdf/)
    assert.ok(legacy.headers['x-audit-sha256'], 'Legacy must include X-Audit-SHA256')
    assert.equal(String(legacy.headers.deprecation), 'true', 'Legacy must include Deprecation: true')
    assert.match(String(legacy.headers.link), new RegExp(`/api/farms/${farmA.id}/evidence-report\\.pdf`))

    // Cross-user access must return 403 on both
    const crossPrimary = await app.inject({
      method: 'GET',
      url: `/api/farms/${farmA.id}/evidence-report.pdf`,
      headers: { authorization: `Bearer ${accessTokenB}` },
    })
    const crossLegacy = await app.inject({
      method: 'GET',
      url: `/api/farms/${farmA.id}/audit-report.pdf`,
      headers: { authorization: `Bearer ${accessTokenB}` },
    })
    assert.equal(crossPrimary.statusCode, 403)
    assert.equal(crossLegacy.statusCode, 403)
  })

  // B2e: DELETE without confirm: true -> 400
  await runTest('B2e: DELETE /api/auth/me without confirm=true returns 400 and deletes nothing', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${accessTokenA}` },
      payload: { deleteFarms: false },
    })
    assert.equal(res.statusCode, 400)
    const stillThere = await prisma.user.findUnique({ where: { id: userA.id } })
    assert.equal(stillThere.deletedAt, null)
  })

  // B2f: DELETE User A with deleteFarms=false -> archives/anonymizes farms & revokes tokens
  await runTest('B2f: DELETE /api/auth/me deleteFarms=false deletes chats/notifs/refreshTokens, anonymizes farm, revokes tokens', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${accessTokenA}` },
      payload: { confirm: true, deleteFarms: false },
    })
    assert.equal(res.statusCode, 200)
    assert.equal(await prisma.chatMessage.count({ where: { userId: userA.id } }), 0)
    assert.equal(await prisma.notificationLog.count({ where: { userId: userA.id } }), 0)
    assert.equal(await prisma.refreshToken.count({ where: { userId: userA.id } }), 0)

    const delUser = await prisma.user.findUnique({ where: { id: userA.id } })
    assert.equal(delUser.phone, null)
    assert.ok(delUser.deletedAt)

    const anonFarm = await prisma.farm.findUnique({ where: { id: farmA.id } })
    assert.ok(anonFarm.archivedAt)
    assert.equal(anonFarm.farmerName, 'Anonymized Farmer')
    assert.equal(anonFarm.userId, null)

    const audit = await prisma.auditLog.findFirst({ where: { userId: userA.id, action: 'ACCOUNT_DELETED' } })
    assert.ok(audit)

    // Old access token and refresh cookie must fail with 401
    const meRes = await app.inject({
      method: 'GET',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${accessTokenA}` },
    })
    assert.equal(meRes.statusCode, 401)
    const refRes = await app.inject({
      method: 'POST',
      url: '/api/auth/refresh',
      headers: { cookie: refreshCookieA },
    })
    assert.equal(refRes.statusCode, 401)
  })

  // B2g & B2h: User B export does not see User A; DELETE User B with deleteFarms=true cascades cleanly
  await runTest('B2g/B2h: DELETE /api/auth/me deleteFarms=true cascades User B farms with zero orphans', async () => {
    const expB = await app.inject({
      method: 'GET',
      url: '/api/auth/me/export',
      headers: { authorization: `Bearer ${accessTokenB}` },
    })
    assert.equal(expB.statusCode, 200)
    assert.ok(!expB.body.includes(farmA.id))

    const delB = await app.inject({
      method: 'DELETE',
      url: '/api/auth/me',
      headers: { authorization: `Bearer ${accessTokenB}` },
      payload: { confirm: true, deleteFarms: true },
    })
    assert.equal(delB.statusCode, 200)
    assert.equal(await prisma.farm.count({ where: { id: farmB.id } }), 0)
    assert.equal(await prisma.salinityReading.count({ where: { farmId: farmB.id } }), 0)
  })
} finally {
  await waitForOrchestratorIdle(10000).catch(() => {})
  if (farmA?.id) await prisma.farm.deleteMany({ where: { id: farmA.id } }).catch(() => {})
  if (farmB?.id) await prisma.farm.deleteMany({ where: { id: farmB.id } }).catch(() => {})
  if (userA?.id) {
    await prisma.auditLog.deleteMany({ where: { userId: userA.id } }).catch(() => {})
    await prisma.user.deleteMany({ where: { id: userA.id } }).catch(() => {})
  }
  if (userB?.id) {
    await prisma.auditLog.deleteMany({ where: { userId: userB.id } }).catch(() => {})
    await prisma.user.deleteMany({ where: { id: userB.id } }).catch(() => {})
  }
  await app.close()
  await prisma.$disconnect()
}

report.summary()
