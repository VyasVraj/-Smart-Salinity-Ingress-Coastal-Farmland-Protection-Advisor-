/**
 * Salinity Shield AI — Authentication Routes
 *
 * POST /api/auth/register
 * POST /api/auth/login
 * POST /api/auth/logout
 * GET  /api/auth/me
 */

import prisma from '../db/client.js'
import { registerSchema, loginSchema } from '../validation/schemas.js'
import {
  hashPassword,
  verifyPassword,
  signToken,
  signRefreshToken,
  verifyTokenWithDb,
  extractRefreshTokenFromRequest,
  authenticate,
} from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'
import { config } from '../config/env.js'

function setSessionCookies(reply, user) {
  const basePayload = { sub: user.id, email: user.email, role: user.role, tv: user.tokenVersion ?? 0 }
  const accessToken = signToken(basePayload)
  const refreshToken = signRefreshToken(basePayload)
  const sec = config.nodeEnv === 'production' ? '; Secure' : ''
  reply.header('Set-Cookie', [
    `ss_token=${encodeURIComponent(accessToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.accessTtlSeconds}${sec}`,
    `ss_refresh=${encodeURIComponent(refreshToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.refreshTtlSeconds}${sec}`,
  ])
  return { accessToken, refreshToken }
}

function clearSessionCookies(reply) {
  reply.header('Set-Cookie', [
    'ss_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
    'ss_refresh=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
  ])
}

export async function authRoutes(fastify) {
  const authLimiter = rateLimit({ windowMs: 15 * 60_000, max: 20, keyPrefix: 'auth' })

  fastify.post('/api/auth/register', { preHandler: authLimiter }, async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }

    const email = parsed.data.email.toLowerCase().trim()
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return reply.code(409).send({ error: 'An account with this email already exists' })
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash: await hashPassword(parsed.data.password),
        role: 'FARMER',
        preferredLanguage: parsed.data.preferredLanguage,
      },
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true, tokenVersion: true, createdAt: true },
    })

    const { accessToken } = setSessionCookies(reply, user)
    return reply.code(201).send({ user, token: accessToken })
  })

  fastify.post('/api/auth/login', { preHandler: authLimiter }, async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }

    const email = parsed.data.email.toLowerCase().trim()
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user || !user.passwordHash || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      req.log?.warn?.({ email, ip: req.ip }, '[Auth] Failed login attempt')
      return reply.code(401).send({ error: 'Invalid email or password' })
    }

    const { accessToken } = setSessionCookies(reply, user)
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, preferredLanguage: user.preferredLanguage },
      token: accessToken,
    }
  })

  fastify.post('/api/auth/refresh', { preHandler: authLimiter }, async (req, reply) => {
    const refreshToken = extractRefreshTokenFromRequest(req)
    const payload = refreshToken ? await verifyTokenWithDb(refreshToken) : null
    if (!payload || payload.tokenType !== 'refresh') {
      return reply.code(401).send({ error: 'Invalid or expired refresh token' })
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true, tokenVersion: true },
    })
    if (!user || (payload.tv ?? 0) !== user.tokenVersion) {
      return reply.code(401).send({ error: 'Session revoked' })
    }
    const { accessToken } = setSessionCookies(reply, user)
    return { ok: true, token: accessToken, user }
  })

  fastify.post('/api/auth/logout', async (_req, reply) => {
    clearSessionCookies(reply)
    return { ok: true }
  })

  fastify.post('/api/auth/logout-all', { preHandler: [authLimiter, authenticate({ strict: true })] }, async (req, reply) => {
    await prisma.user.update({
      where: { id: req.user.sub },
      data: { tokenVersion: { increment: 1 } },
    })
    clearSessionCookies(reply)
    return { ok: true, revoked: true }
  })

  fastify.get('/api/auth/me', { preHandler: authenticate({ strict: true }) }, async (req, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: {
        id: true, name: true, email: true, role: true, preferredLanguage: true,
        phone: true, notifyChannel: true, notifyMinSeverity: true,
      },
    })
    if (!user) return reply.code(404).send({ error: 'User not found' })
    return { user }
  })

  const notificationPrefsSchema = z.object({
    phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/, 'Phone must be E.164 format (e.g. +919876543210)').nullable().optional().or(z.literal('')),
    notifyChannel: z.enum(['NONE', 'SMS', 'WHATSAPP']),
    notifyMinSeverity: z.enum(['MEDIUM', 'HIGH', 'CRITICAL']).default('HIGH'),
    preferredLanguage: z.enum(['en', 'hi', 'gu']).optional(),
  }).refine(
    (d) => d.notifyChannel === 'NONE' || (typeof d.phone === 'string' && d.phone.trim().length > 0),
    { message: 'E.164 phone number is required when SMS or WHATSAPP notifications are enabled', path: ['phone'] }
  )

  fastify.put('/api/auth/me/notifications', { preHandler: authenticate({ strict: true }) }, async (req, reply) => {
    const parsed = notificationPrefsSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }
    const cleanPhone = parsed.data.phone ? parsed.data.phone.trim() : null
    const data = {
      phone: cleanPhone,
      notifyChannel: parsed.data.notifyChannel,
      notifyMinSeverity: parsed.data.notifyMinSeverity,
      ...(parsed.data.preferredLanguage ? { preferredLanguage: parsed.data.preferredLanguage } : {}),
    }
    const user = await prisma.user.update({
      where: { id: req.user.sub },
      data,
      select: {
        id: true, name: true, email: true, role: true, preferredLanguage: true,
        phone: true, notifyChannel: true, notifyMinSeverity: true,
      },
    })
    return { user }
  })

  fastify.get('/api/notifications', { preHandler: authenticate({ strict: true }) }, async (req) => {
    const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.sub }
    const logs = await prisma.notificationLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return { logs }
  })
}
