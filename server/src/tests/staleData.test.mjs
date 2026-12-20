/**
 * Phase 3.5 Stale Reference Data Check
 * Fails if MSP_DATA_META.reviewDue or SCHEME_DATA_META.reviewDue is in the past.
 */
import assert from 'node:assert/strict'
import { MSP_DATA_META } from '../engine/economicsEngine.js'
import { SCHEME_DATA_META } from '../engine/schemeMatcherEngine.js'

console.log('\n📅 Phase 3.5 Reference Data Currency Check\n')

const now = Date.now()
for (const [name, meta] of [['MSP_DATA_META', MSP_DATA_META], ['SCHEME_DATA_META', SCHEME_DATA_META]]) {
  assert.ok(meta.dataVersion, `${name}.dataVersion must be set`)
  assert.ok(meta.effectiveFrom, `${name}.effectiveFrom must be set`)
  assert.ok(meta.reviewDue, `${name}.reviewDue must be set`)
  const dueMs = new Date(meta.reviewDue).getTime()
  assert.ok(Number.isFinite(dueMs), `${name}.reviewDue must be a valid date`)
  assert.ok(dueMs > now, `${name} reviewDue (${meta.reviewDue}) is in the past — update MSP/scheme rates!`)
  console.log(`  ✓ ${name} v${meta.dataVersion} valid until ${meta.reviewDue}`)
}

console.log('\n✅ Reference data currency check passed!\n')
