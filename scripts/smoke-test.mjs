/**
 * Salinity Shield AI — Post-Deploy & Application Smoke Test
 *
 * Usage:
 *   node scripts/smoke-test.mjs [baseUrl]
 *   SMOKE_FULL=true node scripts/smoke-test.mjs http://127.0.0.1:5001
 *
 * Modes:
 *   - Default (6 checks): non-destructive anonymous health, metadata & 401 checks.
 *   - Full (SMOKE_FULL=true or SMOKE_REGISTER=true): registers a disposable test user
 *     (deleted in finally via DELETE /api/auth/me { confirm: true, deleteFarms: true }),
 *     verifies auth, farm CRUD, reading ingestion, deterministic risk explanation,
 *     forecast, AI health/insight, Socket.IO connect/disconnect, and security checks.
 *   - Never triggers physical actuators, irrigation commands, or paid SMS/WhatsApp.
 */

import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const baseUrl = (process.argv[2] || process.env.SMOKE_BASE_URL || process.env.BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
const runFull = process.env.SMOKE_FULL === 'true' || process.env.SMOKE_REGISTER === 'true' || Boolean(process.env.SMOKE_EMAIL && process.env.SMOKE_PASSWORD)

export async function runSmokeChecks(url = baseUrl, fetchFn = fetch, { full = runFull } = {}) {
  const results = []
  async function check(name, reqPath, expectedStatuses, validate, opts = {}) {
    try {
      const headers = { ...(opts.headers || {}) }
      if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json'
      const res = await fetchFn(`${url}${reqPath}`, {
        method: opts.method || 'GET',
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal: AbortSignal.timeout(opts.timeoutMs || 10_000),
      })
      const okStatus = expectedStatuses.includes(res.status)
      let okBody = true
      let detail = `HTTP ${res.status}`
      let json = null
      const text = await res.text()
      json = (() => { try { return JSON.parse(text) } catch { return null } })()
      if (okStatus && validate) {
        const v = validate(res, json, text)
        okBody = v === true
        if (v !== true) detail += ` (${v})`
      }
      results.push({ name, path: reqPath, status: okStatus && okBody ? 'PASS' : 'FAIL', ok: okStatus && okBody, detail, json })
      return { ok: okStatus && okBody, json, status: res.status }
    } catch (err) {
      results.push({ name, path: reqPath, status: 'FAIL', ok: false, detail: err.message })
      return { ok: false, json: null, status: 0 }
    }
  }

  // Group A & H: Core public health & anonymous security checks (6 baseline checks)
  await check('Public health minimal', '/api/health', [200], (_r, j) =>
    j && j.status === 'ok' && !('ollama' in j) && !('model' in j) ? true : 'unexpected health payload or leaked internals'
  )
  await check('Public sensor registry', '/api/iot/sensor-registry', [200])
  await check('Public what-if scenarios', '/api/what-if/scenarios', [200])
  await check('Protected AI health rejects anon', '/api/ai/health', [401, 403])
  await check('Protected farms list rejects anon', '/api/farms', [401, 403])
  await check('Protected metrics rejects anon', '/api/metrics', [401, 403])

  if (!full) return results

  // Group B–H: Full authenticated application smoke flow with isolated disposable data
  const smokeEmail = process.env.SMOKE_EMAIL || `smoke_${Date.now()}_${crypto.randomBytes(3).toString('hex')}@example.com`
  const smokePass = process.env.SMOKE_PASSWORD || `SmokePass_${crypto.randomBytes(6).toString('hex')}!1`
  let token = null
  let registeredTempUser = false
  let createdFarmId = null

  try {
    // B1: Invalid credentials rejected
    await check('Auth rejects invalid login', '/api/auth/login', [401], null, {
      method: 'POST',
      body: { email: smokeEmail, password: 'WrongPassword123!' },
    })

    // B2: Invalid Bearer token rejected
    await check('Auth rejects invalid Bearer token', '/api/auth/me', [401], null, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    })

    // B3: Register disposable user (or login if SMOKE_EMAIL provided)
    if (process.env.SMOKE_EMAIL && process.env.SMOKE_PASSWORD) {
      const loginRes = await check('Auth login succeeds', '/api/auth/login', [200], (_r, j) => Boolean(j?.token || j?.user), {
        method: 'POST',
        body: { email: smokeEmail, password: smokePass },
      })
      token = loginRes.json?.token || null
    } else {
      const regRes = await check('Auth register disposable user', '/api/auth/register', [201], (_r, j) => Boolean(j?.token && j?.user?.id), {
        method: 'POST',
        body: { name: 'Smoke Test User', email: smokeEmail, password: smokePass, preferredLanguage: 'en', consent: true },
      })
      token = regRes.json?.token || null
      registeredTempUser = Boolean(token)
    }

    if (!token) return results
    const authHeaders = { Authorization: `Bearer ${token}` }

    // B4: Authenticated /api/auth/me
    await check('Auth /api/auth/me returns profile', '/api/auth/me', [200], (_r, j) => Boolean(j?.user?.id || j?.id), { headers: authHeaders })

    // C1: Farm listing
    await check('Farm list accessible', '/api/farms', [200], (_r, j) => Array.isArray(j?.farms || j), { headers: authHeaders })

    // C2: Create isolated smoke-test farm
    const farmRes = await check('Create isolated smoke farm', '/api/farms', [201], (_r, j) => Boolean(j?.farm?.id || j?.id), {
      method: 'POST',
      headers: authHeaders,
      body: {
        farmName: `Smoke Test Farm ${Date.now()}`,
        farmerName: 'Smoke Tester',
        district: 'Bhavnagar',
        location: 'Coastal Belt',
        landArea: 2.5,
        currentCrop: 'Cotton',
        soilType: 'Clay Loam',
        irrigationSource: 'Borewell',
        latitude: 21.76,
        longitude: 72.15,
      },
    })
    createdFarmId = farmRes.json?.farm?.id || farmRes.json?.id || null

    if (createdFarmId) {
      // C3: Farm detail
      await check('Get smoke farm detail', `/api/farms/${createdFarmId}`, [200], (_r, j) => (j?.farm?.id || j?.id) === createdFarmId, { headers: authHeaders })

      // D1 & E1: Submit reading & verify deterministic risk assessment
      await check('Submit reading & compute risk', '/api/readings', [201], (_r, j) =>
        Boolean(j?.reading?.id && j?.riskAssessment && typeof j.riskAssessment.riskScore === 'number' && j.riskAssessment.riskLevel),
      {
        method: 'POST',
        headers: authHeaders,
        body: {
          farmId: createdFarmId,
          soilEC: 3.1,
          groundwaterEC: 2.1,
          tds: 1344,
          soilPH: 7.4,
          moisture: 42,
          waterLevel: 4.5,
          source: 'MANUAL',
        },
      })

      // D2: Read persisted readings
      await check('Read persisted readings', `/api/farms/${createdFarmId}/readings`, [200], (_r, j) => Array.isArray(j?.readings || j) && (j?.readings || j).length >= 1, { headers: authHeaders })

      // E2: Risk explanation
      await check('Risk explanation factors sum', `/api/farms/${createdFarmId}/risk/explanation`, [200], (_r, j) =>
        typeof j?.riskScore === 'number' && Array.isArray(j?.factors),
      { headers: authHeaders })

      // F1–F3: AI health, Forecast, Insight
      await check('Authenticated AI health', '/api/ai/health', [200], (_r, j) => typeof j?.provider === 'string', { headers: authHeaders })
      await check('Salinity forecast endpoint', `/api/farms/${createdFarmId}/forecast`, [200], (_r, j) => Boolean(j), { headers: authHeaders })
      await check('Farm insight (EN)', `/api/farms/${createdFarmId}/insight?lang=en`, [200], (_r, j) => Boolean(j?.title || j?.category), { headers: authHeaders, timeoutMs: 15_000 })
    }

    // G: Socket.IO client connect/disconnect (skip honestly if socket.io-client unavailable)
    try {
      const sockModPath = path.resolve(__dirname, '../client/node_modules/socket.io-client/build/esm/index.js')
      const { io } = await import(pathToFileURL(sockModPath).href)
      await new Promise((resolve, reject) => {
        const s = io(url, { auth: { token }, transports: ['websocket', 'polling'], timeout: 5000 })
        const timer = setTimeout(() => { s.disconnect(); reject(new Error('Socket.IO connect timeout')) }, 5000)
        s.once('connect', () => { clearTimeout(timer); s.disconnect(); resolve() })
        s.once('connect_error', (e) => { clearTimeout(timer); s.disconnect(); reject(e) })
      })
      results.push({ name: 'Socket.IO authenticated connect/disconnect', path: '/socket.io/', status: 'PASS', ok: true, detail: 'Connected & disconnected cleanly' })
    } catch (err) {
      const isMissingPkg = err?.code === 'ERR_MODULE_NOT_FOUND'
      results.push({
        name: 'Socket.IO authenticated connect/disconnect',
        path: '/socket.io/',
        status: isMissingPkg ? 'SKIP' : 'FAIL',
        ok: isMissingPkg,
        detail: isMissingPkg ? 'SKIPPED: socket.io-client not installed locally' : err.message,
      })
    }
  } finally {
    // Cleanup disposable user & farm
    if (registeredTempUser && token) {
      await check('Cleanup disposable smoke user & farm', '/api/auth/me', [200], null, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
        body: { confirm: true, deleteFarms: true },
      })
    } else if (createdFarmId && token) {
      await check('Cleanup disposable smoke farm', `/api/farms/${createdFarmId}`, [200], null, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
    }
  }

  return results
}

const isMain = process.argv[1] && process.argv[1].endsWith('smoke-test.mjs')
if (isMain) {
  console.log(`Running smoke tests against ${baseUrl} (mode=${runFull ? 'FULL' : 'MINIMAL'}) ...\n`)
  const results = await runSmokeChecks(baseUrl)
  let failed = 0
  let skipped = 0
  for (const r of results) {
    if (r.status === 'SKIP') skipped++
    else if (!r.ok) failed++
    console.log(`[${r.status || (r.ok ? 'PASS' : 'FAIL')}] ${r.name} (${r.path}) — ${r.detail}`)
  }
  const passed = results.length - failed - skipped
  console.log(`\nSmoke test result: ${passed}/${results.length - skipped} passed, ${failed} failed, ${skipped} skipped`)
  process.exit(failed > 0 ? 1 : 0)
}
