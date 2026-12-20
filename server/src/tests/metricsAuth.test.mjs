/**
 * Phase 6 Metrics Authorization & Prometheus Output Tests
 */
import assert from 'node:assert/strict'
import { authorizeMetricsRequest, metricsRegistry, readingsIngestedCounter } from '../observability/metrics.js'
import { signToken } from '../auth/authService.js'

console.log('\n📈 Phase 6 Metrics Auth & Prometheus Tests\n')

// 1. Anonymous request rejected
const anon = await authorizeMetricsRequest({ headers: {} })
assert.equal(anon.ok, false, 'Anonymous /api/metrics must be rejected')
console.log('  ✓ Anonymous /api/metrics request rejected')

// 2. Invalid Bearer token rejected
process.env.METRICS_TOKEN = 'secret-metrics-tok'
const badTok = await authorizeMetricsRequest({ headers: { authorization: 'Bearer wrong' } })
assert.equal(badTok.ok, false)

// 3. Valid METRICS_TOKEN accepted
const goodTok = await authorizeMetricsRequest({ headers: { authorization: 'Bearer secret-metrics-tok' } })
assert.equal(goodTok.ok, true)
assert.equal(goodTok.mode, 'bearer_token')
console.log('  ✓ Valid METRICS_TOKEN Bearer accepted')

// 4. FARMER JWT rejected
const farmerJwt = await signToken({ sub: 'u1', role: 'FARMER', tv: 0 })
const farmerRes = await authorizeMetricsRequest({ headers: { authorization: `Bearer ${farmerJwt}` } })
assert.equal(farmerRes.ok, false, 'FARMER role must not access /api/metrics')
console.log('  ✓ Non-ADMIN user rejected from /api/metrics')

// 5. Prometheus registry produces metrics text
readingsIngestedCounter.inc({ source: 'SENSOR', quality: 'VALID' })
const promText = await metricsRegistry.metrics()
assert.ok(promText.includes('salinity_readings_ingested_total'), 'Prometheus output must include salinity_readings_ingested_total')
console.log('  ✓ Prometheus registry emits salinity_readings_ingested_total')

delete process.env.METRICS_TOKEN
console.log('✅ Phase 6 metrics auth tests passed!\n')
