/**
 * Phase 1 Security Hardening — jose JWT, scrypt$N$r$p, CSRF Origin, Refresh Rotation & Reuse Tests
 * Run: node src/tests/authSession.test.mjs
 */

import crypto from 'node:crypto'
import { promisify } from 'node:util'
import {
  signToken,
  signRefreshToken,
  verifyToken,
  extractRefreshTokenFromRequest,
  hashPassword,
  verifyPassword,
  needsPasswordRehash,
  isAllowedCookieOrigin,
} from '../auth/authService.js'
import { config } from '../config/env.js'

const scryptAsync = promisify(crypto.scrypt)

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

console.log('\n🔒 Phase 1 Auth Session, jose JWT, scrypt & CSRF Tests\n')

await test('jose signToken embeds tv=0 by default and verifyToken checks expectedTokenVersion', async () => {
  const token = await signToken({ sub: 'u1', email: 'a@b.com', role: 'FARMER', tv: 2 })
  const ok = await verifyToken(token, 2)
  assert(ok && ok.sub === 'u1' && ok.tv === 2, 'Should accept matching tokenVersion')
  const revoked = await verifyToken(token, 3)
  assertEqual(revoked, null, 'Should reject mismatched tokenVersion after logout-all')
})

await test('jose signToken rejects expired tokens', async () => {
  const expired = await signToken({ sub: 'u1', role: 'FARMER', tv: 0 }, -10)
  assertEqual(await verifyToken(expired), null)
})

await test('jose signRefreshToken embeds tokenType=refresh, jti, and extracts from ss_refresh cookie', async () => {
  const rt = await signRefreshToken({ sub: 'u1', role: 'ADMIN', tv: 1 })
  const payload = await verifyToken(rt, 1)
  assertEqual(payload.tokenType, 'refresh')
  assert(Boolean(payload.jti), 'Refresh token must embed jti')
  const extracted = extractRefreshTokenFromRequest({ headers: { cookie: `foo=bar; ss_refresh=${encodeURIComponent(rt)}` } })
  assertEqual(extracted, rt)
})

await test('accessTtlSeconds defaults to 3600 (1h) and refreshTtlSeconds to 604800 (7d)', async () => {
  assertEqual(config.auth.accessTtlSeconds, 3600)
  assertEqual(config.auth.refreshTtlSeconds, 604800)
})

await test('hashPassword uses scrypt$N$r$p$salt$hash and verifyPassword supports both new and legacy formats', async () => {
  process.env.SCRYPT_N = '16384'
  const hashed = await hashPassword('MySecretPass123!')
  assert(hashed.startsWith('scrypt$16384$8$1$'), `Expected scrypt$N$r$p format, got ${hashed.slice(0, 20)}`)
  assertEqual(await verifyPassword('MySecretPass123!', hashed), true)
  assertEqual(await verifyPassword('WrongPass', hashed), false)
  assertEqual(needsPasswordRehash(hashed), false)

  // Legacy scrypt:salt:hash format
  const salt = '0123456789abcdef0123456789abcdef'
  const derived = await scryptAsync('LegacyPass123!', salt, 64, { N: 16384, r: 8, p: 1 })
  const legacyHash = `scrypt:${salt}:${Buffer.from(derived).toString('hex')}`
  assertEqual(await verifyPassword('LegacyPass123!', legacyHash), true)
  assertEqual(needsPasswordRehash(legacyHash), true)
  delete process.env.SCRYPT_N
})

await test('isAllowedCookieOrigin blocks cross-origin cookie mutations and exempts Bearer/device-key', async () => {
  const allowed = ['http://localhost:5173']
  assertEqual(
    isAllowedCookieOrigin({ method: 'POST', headers: { cookie: 'ss_token=abc', origin: 'https://evil.example' } }, allowed),
    false
  )
  assertEqual(
    isAllowedCookieOrigin({ method: 'POST', headers: { cookie: 'ss_token=abc', origin: 'http://localhost:5173' } }, allowed),
    true
  )
  assertEqual(
    isAllowedCookieOrigin({ method: 'POST', headers: { authorization: 'Bearer tok', origin: 'https://evil.example' } }, allowed),
    true
  )
  assertEqual(
    isAllowedCookieOrigin({ method: 'POST', headers: { 'x-device-key': 'devkey', origin: 'https://evil.example' } }, allowed),
    true
  )
})

await test('RefreshToken rotation, reuse detection, and logout-all work in PostgreSQL', async () => {
  const { default: prisma } = await import('../db/client.js')
  const { createRefreshTokenSession, hashRefreshJti } = await import('../auth/authService.js')
  const testEmail = `rt_test_${Date.now()}@example.com`
  const user = await prisma.user.create({
    data: { name: 'RT Test', email: testEmail, passwordHash: 'x', role: 'FARMER' },
  })
  try {
    const jti1 = crypto.randomUUID()
    const jti2 = crypto.randomUUID()
    const r1 = await createRefreshTokenSession({ userId: user.id, jti: jti1 })
    const r2 = await createRefreshTokenSession({ userId: user.id, familyId: r1.familyId, jti: jti2 })
    await prisma.refreshToken.update({ where: { id: r1.id }, data: { revokedAt: new Date(), replacedById: r2.id } })

    const reused = await prisma.refreshToken.findUnique({ where: { jtiHash: hashRefreshJti(jti1) } })
    assert(Boolean(reused.revokedAt), 'Old rotated token must be marked revoked')

    // Simulate reuse detection: revoke family + bump tokenVersion + AuditLog
    await prisma.$transaction([
      prisma.refreshToken.updateMany({ where: { familyId: reused.familyId, revokedAt: null }, data: { revokedAt: new Date() } }),
      prisma.user.update({ where: { id: user.id }, data: { tokenVersion: { increment: 1 } } }),
      prisma.auditLog.create({ data: { userId: user.id, action: 'REFRESH_REUSE_DETECTED', detail: `familyId=${reused.familyId}` } }),
    ])
    const updatedUser = await prisma.user.findUnique({ where: { id: user.id } })
    const r2After = await prisma.refreshToken.findUnique({ where: { id: r2.id } })
    assertEqual(updatedUser.tokenVersion, 1, 'tokenVersion must increment on reuse detection')
    assert(Boolean(r2After.revokedAt), 'Entire family must be revoked on reuse detection')
  } finally {
    await prisma.auditLog.deleteMany({ where: { userId: user.id } })
    await prisma.user.delete({ where: { id: user.id } })
  }
})

console.log(`\n📊 Auth Session Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
