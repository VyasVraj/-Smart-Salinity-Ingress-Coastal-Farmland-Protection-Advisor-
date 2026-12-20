/**
 * Salinity Shield AI — Authentication & Authorization Service
 *
 * - Asynchronous scrypt password hashing (scrypt$N$r$p$salt$hash, N=131072 default) + legacy rehash
 * - jose HS256 JWT with issuer/audience/tv checks
 * - Refresh-token rotation with family reuse detection
 * - CSRF Origin/Referer check for cookie-authenticated mutations
 * - Role-Based Access Control (FARMER | AGRONOMIST | ADMIN) & farm ownership checks
 */

import crypto from 'node:crypto'
import { promisify } from 'node:util'
import { SignJWT, jwtVerify } from 'jose'
import { config } from '../config/env.js'
import prisma from '../db/client.js'

const scryptAsync = promisify(crypto.scrypt)
const LEGACY_SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 }
const JWT_ISSUER = 'salinity-shield-ai'
const JWT_AUDIENCE = 'salinity-shield-client'

function getScryptParams() {
  const N = Math.max(1024, parseInt(process.env.SCRYPT_N || '131072', 10) || 131072)
  const r = 8
  const p = 1
  const maxmem = Math.max(128 * 1024 * 1024, 256 * N * r)
  return { N, r, p, maxmem }
}

function getJwtSecretKey() {
  return new TextEncoder().encode(config.auth.jwtSecret)
}

export async function hashPassword(password) {
  const { N, r, p, maxmem } = getScryptParams()
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = await scryptAsync(password, salt, 64, { N, r, p, maxmem })
  return `scrypt$${N}$${r}$${p}$${salt}$${Buffer.from(derived).toString('hex')}`
}

export function needsPasswordRehash(storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false
  if (storedHash.startsWith('scrypt:')) return true
  if (!storedHash.startsWith('scrypt$')) return false
  const parts = storedHash.split('$')
  if (parts.length !== 6) return true
  const currentN = getScryptParams().N
  return Number(parts[1]) !== currentN
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false

  // New format: scrypt$N$r$p$salt$hash
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$')
    if (parts.length !== 6) return false
    const N = Number(parts[1])
    const r = Number(parts[2])
    const p = Number(parts[3])
    const salt = parts[4]
    const hashHex = parts[5]
    if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !hashHex) return false
    const maxmem = Math.max(128 * 1024 * 1024, 256 * N * r)
    const derived = Buffer.from(await scryptAsync(password, salt, 64, { N, r, p, maxmem }))
    const expected = Buffer.from(hashHex, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  }

  // Legacy format: scrypt:salt:hash (N=16384, r=8, p=1)
  if (storedHash.startsWith('scrypt:')) {
    const parts = storedHash.split(':')
    if (parts.length !== 3) return false
    const [, salt, hashHex] = parts
    const derived = Buffer.from(await scryptAsync(password, salt, 64, LEGACY_SCRYPT_PARAMS))
    const expected = Buffer.from(hashHex, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  }

  return false
}

export async function signToken(payload, ttlSeconds = config.auth.accessTtlSeconds) {
  const now = Math.floor(Date.now() / 1000)
  return await new SignJWT({
    ...payload,
    tv: payload.tv ?? 0,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt(now)
    .setExpirationTime(now + ttlSeconds)
    .sign(getJwtSecretKey())
}

export async function signRefreshToken(payload) {
  const jti = payload.jti || crypto.randomUUID()
  return await signToken({ ...payload, tokenType: 'refresh', jti }, config.auth.refreshTtlSeconds)
}

export async function verifyToken(token, expectedTokenVersion = null) {
  if (!token || typeof token !== 'string') return null
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })
    if (expectedTokenVersion !== null && (payload.tv ?? 0) !== expectedTokenVersion) return null
    return payload
  } catch {
    return null
  }
}

export async function verifyTokenWithDb(token) {
  const payload = await verifyToken(token)
  if (!payload || !payload.sub) return null
  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { tokenVersion: true, deletedAt: true },
    })
    if (!dbUser || dbUser.deletedAt) return null
    if ((payload.tv ?? 0) !== dbUser.tokenVersion) return null
    return payload
  } catch {
    return payload
  }
}

export function hashRefreshJti(jti) {
  return crypto.createHash('sha256').update(String(jti)).digest('hex')
}

export async function createRefreshTokenSession({ userId, familyId = null, jti, userAgent = null, ip = null }) {
  const fam = familyId || crypto.randomUUID()
  const expiresAt = new Date(Date.now() + config.auth.refreshTtlSeconds * 1000)
  return await prisma.refreshToken.create({
    data: {
      userId,
      familyId: fam,
      jtiHash: hashRefreshJti(jti),
      expiresAt,
      userAgent: userAgent ? String(userAgent).slice(0, 255) : null,
      ip: ip ? String(ip).slice(0, 64) : null,
    },
  })
}

export async function cleanupExpiredRefreshTokens() {
  try {
    const result = await prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    })
    return result.count
  } catch {
    return 0
  }
}

export function extractTokenFromRequest(req) {
  const auth = req.headers?.authorization || ''
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim()
  const cookieHeader = req.headers?.cookie || ''
  const match = cookieHeader.match(/(?:^|;\s*)ss_token=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

export function extractRefreshTokenFromRequest(req) {
  const cookieHeader = req.headers?.cookie || ''
  const match = cookieHeader.match(/(?:^|;\s*)ss_refresh=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

/**
 * CSRF / Origin check for cookie-authenticated state-changing requests.
 * Bearer-authenticated or device-key requests are exempt.
 */
export function isAllowedCookieOrigin(req, allowedOrigins = config.allowedOrigins) {
  const method = String(req.method || 'GET').toUpperCase()
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return true

  const authHeader = req.headers?.authorization || ''
  if (authHeader.startsWith('Bearer ')) return true
  if (req.headers?.['x-device-key']) return true

  const cookieHeader = req.headers?.cookie || ''
  if (!cookieHeader.includes('ss_token=') && !cookieHeader.includes('ss_refresh=')) return true

  const originHeader = req.headers?.origin
  const refererHeader = req.headers?.referer
  const candidate = originHeader || refererHeader
  if (!candidate) return true

  try {
    const parsed = new URL(candidate)
    const normalized = `${parsed.protocol}//${parsed.host}`
    return allowedOrigins.includes(normalized)
  } catch {
    return false
  }
}

export function authenticate(options = {}) {
  return async (req, reply) => {
    const token = extractTokenFromRequest(req)
    const payload = token ? await verifyTokenWithDb(token) : null
    if (payload) {
      req.user = payload
      return
    }
    if (options.strict || config.auth.requireAuth) {
      req.log?.warn?.({ path: req.url, ip: req.ip }, '[Auth] Unauthorized access blocked (401)')
      return reply.code(401).send({ error: 'Authentication required' })
    }
    req.user = null
  }
}

export function requireRole(...roles) {
  return async (req, reply) => {
    if (!req.user) {
      return reply.code(401).send({ error: 'Authentication required' })
    }
    if (!roles.includes(req.user.role)) {
      req.log?.warn?.({ path: req.url, userId: req.user.sub, role: req.user.role }, '[RBAC] Forbidden role access (403)')
      return reply.code(403).send({ error: 'Insufficient permissions' })
    }
  }
}

/**
 * Centralized farm ownership & RBAC check.
 * - ADMIN and AGRONOMIST can access all farms.
 * - FARMER can access farms they own (farm.userId === user.sub), or unowned demo farms when REQUIRE_AUTH=false.
 */
export function canAccessFarm(farm, user) {
  if (!farm) return false
  if (!user) return !config.auth.requireAuth
  if (user.role === 'ADMIN' || user.role === 'AGRONOMIST') return true
  if (!farm.userId && !config.auth.requireAuth) return true
  return farm.userId === user.sub
}
