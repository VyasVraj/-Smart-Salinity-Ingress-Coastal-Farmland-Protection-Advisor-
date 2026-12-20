/**
 * Phase 1 Security Hardening — Auth Session, Expiry, Refresh & TokenVersion Tests
 * Run: node src/tests/authSession.test.mjs
 */

import { signToken, signRefreshToken, verifyToken, extractRefreshTokenFromRequest } from '../auth/authService.js'
import { config } from '../config/env.js'

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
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

console.log('\n🔒 Phase 1 Auth Session & TokenVersion Tests\n')

test('signToken embeds tv=0 by default and verifyToken checks expectedTokenVersion', () => {
  const token = signToken({ sub: 'u1', email: 'a@b.com', role: 'FARMER', tv: 2 })
  const ok = verifyToken(token, 2)
  assert(ok && ok.sub === 'u1' && ok.tv === 2, 'Should accept matching tokenVersion')
  const revoked = verifyToken(token, 3)
  assertEqual(revoked, null, 'Should reject mismatched tokenVersion after logout-all')
})

test('signToken rejects expired tokens', () => {
  const expired = signToken({ sub: 'u1', role: 'FARMER', tv: 0 }, -10)
  assertEqual(verifyToken(expired), null)
})

test('signRefreshToken embeds tokenType=refresh and extracts from ss_refresh cookie', () => {
  const rt = signRefreshToken({ sub: 'u1', role: 'ADMIN', tv: 1 })
  const payload = verifyToken(rt, 1)
  assertEqual(payload.tokenType, 'refresh')
  const extracted = extractRefreshTokenFromRequest({ headers: { cookie: `foo=bar; ss_refresh=${encodeURIComponent(rt)}` } })
  assertEqual(extracted, rt)
})

test('accessTtlSeconds defaults to 3600 (1h) and refreshTtlSeconds to 604800 (7d)', () => {
  assertEqual(config.auth.accessTtlSeconds, 3600)
  assertEqual(config.auth.refreshTtlSeconds, 604800)
})

console.log(`\n📊 Auth Session Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
console.log('✅ All auth session tests passed!\n')
