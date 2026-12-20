/**
 * Salinity Shield AI — Authentication Routes
 *
 * POST /api/auth/register
 * POST /api/auth/login
 * POST /api/auth/logout
 * GET  /api/auth/me
 */

import crypto from 'node:crypto'
import { z } from 'zod'
import prisma from '../db/client.js'
import { registerSchema, loginSchema } from '../validation/schemas.js'
import {
  hashPassword,
  verifyPassword,
  needsPasswordRehash,
  signToken,
  signRefreshToken,
  verifyTokenWithDb,
  hashRefreshJti,
  createRefreshTokenSession,
  extractRefreshTokenFromRequest,
  authenticate,
} from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'
import { config } from '../config/env.js'

async function setSessionCookies(reply, user, req = null, { familyId = null } = {}) {
  const jti = crypto.randomUUID()
  const basePayload = { sub: user.id, email: user.email, role: user.role, tv: user.tokenVersion ?? 0 }
  const accessToken = await signToken(basePayload)
  const refreshToken = await signRefreshToken({ ...basePayload, jti })
  const refreshRecord = await createRefreshTokenSession({
    userId: user.id,
    familyId,
    jti,
    userAgent: req?.headers?.['user-agent'] || null,
    ip: req?.ip || null,
  })
  const sec = config.nodeEnv === 'production' ? '; Secure' : ''
  reply.header('Set-Cookie', [
    `ss_token=${encodeURIComponent(accessToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.accessTtlSeconds}${sec}`,
    `ss_refresh=${encodeURIComponent(refreshToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.refreshTtlSeconds}${sec}`,
  ])
  return { accessToken, refreshToken, refreshRecord }
}

function clearSessionCookies(reply) {
  const sec = config.nodeEnv === 'production' ? '; Secure' : ''
  reply.header('Set-Cookie', [
    `ss_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${sec}`,
    `ss_refresh=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${sec}`,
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
        consentAt: new Date(),
        consentVersion: parsed.data.consentVersion || '2026-12-20-draft',
      },
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true, tokenVersion: true, consentAt: true, consentVersion: true, createdAt: true },
    })

    const { accessToken } = await setSessionCookies(reply, user, req)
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

    // Transparently upgrade legacy scrypt hashes to current work factor
    if (needsPasswordRehash(user.passwordHash)) {
      const upgradedHash = await hashPassword(parsed.data.password)
      await prisma.user.update({ where: { id: user.id }, data: { passwordHash: upgradedHash } })
    }

    const { accessToken } = await setSessionCookies(reply, user, req)
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, preferredLanguage: user.preferredLanguage },
      token: accessToken,
    }
  })

  fastify.post('/api/auth/refresh', { preHandler: authLimiter }, async (req, reply) => {
    const refreshToken = extractRefreshTokenFromRequest(req)
    const payload = refreshToken ? await verifyTokenWithDb(refreshToken) : null
    if (!payload || payload.tokenType !== 'refresh' || !payload.jti) {
      return reply.code(401).send({ error: 'Invalid or expired refresh token' })
    }

    const jtiHash = hashRefreshJti(payload.jti)
    const stored = await prisma.refreshToken.findUnique({ where: { jtiHash } })
    if (!stored || stored.userId !== payload.sub) {
      return reply.code(401).send({ error: 'Invalid refresh token session' })
    }

    // Reuse detection: if a revoked token is presented again, revoke entire family + bump tokenVersion
    if (stored.revokedAt) {
      await prisma.$transaction([
        prisma.refreshToken.updateMany({
          where: { familyId: stored.familyId, revokedAt: null },
          data: { revokedAt: new Date() },
        }),
        prisma.user.update({
          where: { id: stored.userId },
          data: { tokenVersion: { increment: 1 } },
        }),
        prisma.auditLog.create({
          data: {
            userId: stored.userId,
            action: 'REFRESH_REUSE_DETECTED',
            detail: `familyId=${stored.familyId} ip=${req.ip || 'unknown'}`,
          },
        }),
      ])
      clearSessionCookies(reply)
      return reply.code(401).send({ error: 'Refresh token reuse detected; session family revoked' })
    }

    if (stored.expiresAt < new Date()) {
      return reply.code(401).send({ error: 'Refresh token expired' })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true, tokenVersion: true },
    })
    if (!user || (payload.tv ?? 0) !== user.tokenVersion) {
      return reply.code(401).send({ error: 'Session revoked' })
    }

    const { accessToken, refreshRecord } = await setSessionCookies(reply, user, req, { familyId: stored.familyId })
    await prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date(), replacedById: refreshRecord.id },
    })
    return { ok: true, token: accessToken, user }
  })

  fastify.post('/api/auth/logout', async (req, reply) => {
    const refreshToken = extractRefreshTokenFromRequest(req)
    const payload = refreshToken ? await verifyTokenWithDb(refreshToken) : null
    if (payload?.jti) {
      const stored = await prisma.refreshToken.findUnique({ where: { jtiHash: hashRefreshJti(payload.jti) } })
      if (stored?.familyId) {
        await prisma.refreshToken.updateMany({
          where: { familyId: stored.familyId, revokedAt: null },
          data: { revokedAt: new Date() },
        })
      }
    }
    clearSessionCookies(reply)
    return { ok: true }
  })

  fastify.post('/api/auth/logout-all', { preHandler: [authLimiter, authenticate({ strict: true })] }, async (req, reply) => {
    await prisma.$transaction([
      prisma.refreshToken.updateMany({
        where: { userId: req.user.sub, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: req.user.sub },
        data: { tokenVersion: { increment: 1 } },
      }),
    ])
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

  // Phase 5.3: Account Data Export (JSON)
  fastify.get('/api/auth/me/export', { preHandler: authenticate({ strict: true }) }, async (req, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: {
        id: true, name: true, email: true, role: true, preferredLanguage: true,
        phone: true, notifyChannel: true, notifyMinSeverity: true,
        consentAt: true, consentVersion: true, createdAt: true, updatedAt: true,
      },
    })
    if (!user) return reply.code(404).send({ error: 'User not found' })

    const farms = await prisma.farm.findMany({
      where: { userId: user.id },
      include: {
        readings: { orderBy: { timestamp: 'desc' } },
        alerts: { orderBy: { createdAt: 'desc' } },
      },
    })
    const [chatMessages, notificationLogs] = await Promise.all([
      prisma.chatMessage.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'asc' } }),
      prisma.notificationLog.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } }),
    ])

    return {
      exportedAt: new Date().toISOString(),
      profile: user,
      farms,
      chatMessages,
      notificationLogs,
    }
  })

  // Phase 5.3: Account Deletion / Anonymization
  const deleteAccountSchema = z.object({
    confirm: z.literal(true),
    deleteFarms: z.boolean().default(false),
  })

  fastify.delete('/api/auth/me', { preHandler: authenticate({ strict: true }) }, async (req, reply) => {
    const parsed = deleteAccountSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Confirmation { confirm: true, deleteFarms: boolean } required' })
    }
    const userId = req.user.sub
    const deleteFarms = parsed.data.deleteFarms

    await prisma.$transaction(async (tx) => {
      await tx.chatMessage.deleteMany({ where: { userId } })
      await tx.notificationLog.deleteMany({ where: { userId } })
      await tx.refreshToken.deleteMany({ where: { userId } })
      if (deleteFarms) {
        await tx.farm.deleteMany({ where: { userId } })
      } else {
        await tx.farm.updateMany({
          where: { userId },
          data: { archivedAt: new Date(), farmerName: 'Anonymized Farmer', userId: null },
        })
      }
      await tx.user.update({
        where: { id: userId },
        data: {
          name: 'Deleted User',
          email: `deleted_${userId}@deleted.local`,
          passwordHash: null,
          phone: null,
          notifyChannel: 'NONE',
          deletedAt: new Date(),
          tokenVersion: { increment: 1 },
        },
      })
      await tx.auditLog.create({
        data: {
          userId,
          action: 'ACCOUNT_DELETED',
          detail: `deleteFarms=${deleteFarms}`,
        },
      })
    })

    clearSessionCookies(reply)
    return { deleted: true, deleteFarms }
  })
}
