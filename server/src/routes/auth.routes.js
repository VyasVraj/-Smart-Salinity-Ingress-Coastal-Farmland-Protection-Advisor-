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
import { hashPassword, verifyPassword, signToken, authenticate } from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'
import { config } from '../config/env.js'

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
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true, createdAt: true },
    })

    const token = signToken({ sub: user.id, email: user.email, role: user.role })
    reply.header('Set-Cookie', `ss_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.tokenTtlSeconds}${config.nodeEnv === 'production' ? '; Secure' : ''}`)
    return reply.code(201).send({ user, token })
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

    const token = signToken({ sub: user.id, email: user.email, role: user.role })
    reply.header('Set-Cookie', `ss_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${config.auth.tokenTtlSeconds}${config.nodeEnv === 'production' ? '; Secure' : ''}`)
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role, preferredLanguage: user.preferredLanguage },
      token,
    }
  })

  fastify.post('/api/auth/logout', async (_req, reply) => {
    reply.header('Set-Cookie', 'ss_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
    return { ok: true }
  })

  fastify.get('/api/auth/me', { preHandler: authenticate({ strict: true }) }, async (req, reply) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { id: true, name: true, email: true, role: true, preferredLanguage: true },
    })
    if (!user) return reply.code(404).send({ error: 'User not found' })
    return { user }
  })
}
