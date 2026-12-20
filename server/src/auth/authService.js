/**
 * Salinity Shield AI — Authentication & Authorization Service
 *
 * - Asynchronous scrypt password hashing (non-blocking event loop)
 * - HMAC-SHA256 JWT with issuer/audience checks & timingSafeEqual
 * - HttpOnly cookie + Bearer header support
 * - Role-Based Access Control (FARMER | AGRONOMIST | ADMIN) & farm ownership checks
 */

import crypto from 'node:crypto'
import { promisify } from 'node:util'
import { config } from '../config/env.js'
import prisma from '../db/client.js'

const scryptAsync = promisify(crypto.scrypt)
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 }
const JWT_ISSUER = 'salinity-shield-ai'
const JWT_AUDIENCE = 'salinity-shield-client'

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = await scryptAsync(password, salt, 64, SCRYPT_PARAMS)
  return `scrypt:${salt}:${Buffer.from(derived).toString('hex')}`
}

export async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false
  const parts = storedHash.split(':')
  if (parts.length !== 3) return false
  const [, salt, hashHex] = parts
  const derived = Buffer.from(await scryptAsync(password, salt, 64, SCRYPT_PARAMS))
  const expected = Buffer.from(hashHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url')
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8')
}

export function signToken(payload, ttlSeconds = config.auth.accessTtlSeconds) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const now = Math.floor(Date.now() / 1000)
  const body = base64UrlEncode(JSON.stringify({
    ...payload,
    tv: payload.tv ?? 0,
    iss: JWT_ISSUER,
    aud: JWT_AUDIENCE,
    iat: now,
    exp: now + ttlSeconds,
  }))
  const signature = crypto
    .createHmac('sha256', config.auth.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url')
  return `${header}.${body}.${signature}`
}

export function signRefreshToken(payload) {
  return signToken({ ...payload, tokenType: 'refresh' }, config.auth.refreshTtlSeconds)
}

export function verifyToken(token, expectedTokenVersion = null) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [header, body, sig] = parts
  const expectedSig = crypto
    .createHmac('sha256', config.auth.jwtSecret)
    .update(`${header}.${body}`)
    .digest('base64url')

  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const payload = JSON.parse(base64UrlDecode(body))
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    if (payload.iss && payload.iss !== JWT_ISSUER) return null
    if (payload.aud && payload.aud !== JWT_AUDIENCE) return null
    if (expectedTokenVersion !== null && (payload.tv ?? 0) !== expectedTokenVersion) return null
    return payload
  } catch {
    return null
  }
}

export async function verifyTokenWithDb(token) {
  const payload = verifyToken(token)
  if (!payload) return null
  if (!payload.sub) return null
  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { tokenVersion: true },
    })
    if (!dbUser) return null
    if ((payload.tv ?? 0) !== dbUser.tokenVersion) return null
    return payload
  } catch {
    return payload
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
