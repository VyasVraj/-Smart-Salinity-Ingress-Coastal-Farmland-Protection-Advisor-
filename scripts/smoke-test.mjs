/**
 * Salinity Shield AI — Post-Deploy Smoke Test
 * Usage: node scripts/smoke-test.mjs [baseUrl]
 * Example: node scripts/smoke-test.mjs https://salinity.example.com
 */

const baseUrl = (process.argv[2] || process.env.SMOKE_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')

export async function runSmokeChecks(url = baseUrl, fetchFn = fetch) {
  const results = []
  async function check(name, path, expectedStatuses, validate) {
    try {
      const res = await fetchFn(`${url}${path}`, { signal: AbortSignal.timeout(8000) })
      const okStatus = expectedStatuses.includes(res.status)
      let okBody = true
      let detail = `HTTP ${res.status}`
      if (okStatus && validate) {
        const text = await res.text()
        const json = (() => { try { return JSON.parse(text) } catch { return null } })()
        const v = validate(res, json, text)
        okBody = v === true
        if (v !== true) detail += ` (${v})`
      }
      results.push({ name, path, ok: okStatus && okBody, detail })
    } catch (err) {
      results.push({ name, path, ok: false, detail: err.message })
    }
  }

  await check('Public health minimal', '/api/health', [200], (_r, j) =>
    j && j.status === 'ok' && !('ollama' in j) && !('model' in j) ? true : 'unexpected health payload or leaked internals'
  )
  await check('Public sensor registry', '/api/iot/sensor-registry', [200])
  await check('Public what-if scenarios', '/api/what-if/scenarios', [200])
  await check('Protected AI health rejects anon', '/api/ai/health', [401, 403])
  await check('Protected farms list rejects anon', '/api/farms', [401, 403])
  await check('Protected metrics rejects anon', '/api/metrics', [401, 403])

  return results
}

const isMain = process.argv[1] && process.argv[1].endsWith('smoke-test.mjs')
if (isMain) {
  console.log(`Running smoke tests against ${baseUrl} ...\n`)
  const results = await runSmokeChecks(baseUrl)
  let failed = 0
  for (const r of results) {
    console.log(`[${r.ok ? 'PASS' : 'FAIL'}] ${r.name} (${r.path}) — ${r.detail}`)
    if (!r.ok) failed++
  }
  console.log(`\nSmoke test result: ${results.length - failed}/${results.length} passed`)
  process.exit(failed > 0 ? 1 : 0)
}
