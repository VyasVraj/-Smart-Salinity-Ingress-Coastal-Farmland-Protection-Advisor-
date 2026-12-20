/**
 * Farm & Alert routes
 * Fixes: BUG-008 (DELETE /api/farms/:id), BUG-009 (P2025 -> 404),
 *        BUG-012 (GET /api/alerts), BUG-016 (latest readings in chronological order)
 */

import prisma from '../db/client.js'
import { farmSchema } from '../validation/schemas.js'
import { processReading } from '../pipeline/readingPipeline.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { syncUserFarmRoom } from '../realtime/socketRooms.js'

export async function farmRoutes(fastify) {
  // GET /api/farms - list active (non-archived) farms scoped by role/ownership
  fastify.get('/api/farms', { preHandler: authenticate() }, async (req) => {
    const includeArchived = req.query?.includeArchived === 'true'
    const where = {
      ...(includeArchived ? {} : { archivedAt: null }),
      ...(req.user?.role === 'FARMER' ? { userId: req.user.sub } : {}),
    }
    const farms = await prisma.farm.findMany({
      where,
      include: {
        readings: { orderBy: { timestamp: 'desc' }, take: 1 },
        riskAssessments: { orderBy: { createdAt: 'desc' }, take: 1 },
        alerts: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: { createdAt: 'asc' },
    })
    return farms
  })

  // GET /api/alerts - all alerts (ACTIVE + RESOLVED) for Alert Center (BUG-012 fix)
  fastify.get('/api/alerts', { preHandler: authenticate() }, async (req) => {
    const { farmId, status } = req.query || {}
    const where = {}
    if (farmId && farmId !== 'all') where.farmId = farmId
    if (status && status !== 'all') where.status = status
    if (req.user?.role === 'FARMER') {
      where.farm = { userId: req.user.sub }
    }

    const alerts = await prisma.alert.findMany({
      where,
      include: { farm: { select: { id: true, farmName: true, district: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    return alerts.map(a => ({
      ...a,
      farmName: a.farm?.farmName || 'Unknown Farm',
    }))
  })

  // GET /api/farms/:id - single farm detail
  fastify.get('/api/farms/:id', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({
      where: { id: req.params.id },
      include: {
        readings: { orderBy: { timestamp: 'desc' }, take: 50 },
        riskAssessments: { orderBy: { createdAt: 'desc' }, take: 10 },
        alerts: { orderBy: { createdAt: 'desc' }, take: 20 },
        advisories: { orderBy: { createdAt: 'desc' }, take: 20 },
        agentRuns: { orderBy: { createdAt: 'desc' }, take: 30 },
      },
    })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    return farm
  })

  // POST /api/farms - create farm (+ optional initial reading)
  fastify.post('/api/farms', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = farmSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }

    const existing = await prisma.farm.findFirst({
      where: {
        farmName: { equals: parsed.data.farmName, mode: 'insensitive' },
        district: { equals: parsed.data.district, mode: 'insensitive' },
      },
    })
    if (existing) {
      return reply.code(409).send({
        error: 'A farm with this name already exists in this district.',
        existingId: existing.id,
      })
    }

    const farmData = {
      ...parsed.data,
      userId: parsed.data.userId || req.user?.sub || undefined,
    }
    const farm = await prisma.farm.create({ data: farmData })

    const ir = req.body.initialReading
    if (ir && typeof ir.soilEC === 'number' && typeof ir.groundwaterEC === 'number' && typeof ir.tds === 'number') {
      try {
        await processReading({
          farmId: farm.id,
          soilEC: ir.soilEC,
          groundwaterEC: ir.groundwaterEC,
          tds: ir.tds,
          soilPH: typeof ir.soilPH === 'number' ? ir.soilPH : 7.0,
          moisture: typeof ir.moisture === 'number' ? ir.moisture : 40,
          waterLevel: typeof ir.waterLevel === 'number' ? ir.waterLevel : 5,
          source: 'MANUAL',
        }, fastify.io)
      } catch (pipelineErr) {
        fastify.log.warn(`[Farm] Initial reading pipeline error for ${farm.id}: ${pipelineErr.message}`)
      }
    }

    const fullFarm = await prisma.farm.findUnique({
      where: { id: farm.id },
      include: {
        readings: { orderBy: { timestamp: 'desc' }, take: 1 },
        riskAssessments: { orderBy: { createdAt: 'desc' }, take: 1 },
        alerts: { where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 5 },
      },
    })
    if (farm.userId) syncUserFarmRoom(fastify.io, farm.userId, farm.id, 'join')
    return reply.code(201).send(fullFarm)
  })

  // PUT /api/farms/:id - update farm (BUG-009 fix: P2025 -> 404)
  fastify.put('/api/farms/:id', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = farmSchema.partial().safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }
    try {
      const existing = await prisma.farm.findUnique({ where: { id: req.params.id } })
      if (!existing) return reply.code(404).send({ error: 'Farm not found' })
      if (!canAccessFarm(existing, req.user)) return reply.code(403).send({ error: 'Forbidden' })

      const farm = await prisma.farm.update({
        where: { id: req.params.id },
        data: parsed.data,
      })
      if (existing.userId && farm.userId && existing.userId !== farm.userId) {
        syncUserFarmRoom(fastify.io, existing.userId, farm.id, 'leave')
      }
      if (farm.userId) syncUserFarmRoom(fastify.io, farm.userId, farm.id, 'join')
      return farm
    } catch (err) {
      if (err.code === 'P2025') return reply.code(404).send({ error: 'Farm not found' })
      throw err
    }
  })

  // DELETE /api/farms/:id - archive farm with historical readings, or hard-delete if empty/ADMIN ?hard=true
  fastify.delete('/api/farms/:id', { preHandler: authenticate() }, async (req, reply) => {
    try {
      const existing = await prisma.farm.findUnique({
        where: { id: req.params.id },
        include: { _count: { select: { readings: true } } },
      })
      if (!existing) return reply.code(404).send({ error: 'Farm not found' })
      if (!canAccessFarm(existing, req.user)) return reply.code(403).send({ error: 'Forbidden' })

      const forceHard = req.query?.hard === 'true' && req.user?.role === 'ADMIN'
      if (existing._count.readings > 0 && !forceHard) {
        await prisma.farm.update({
          where: { id: req.params.id },
          data: { archivedAt: new Date() },
        })
        if (existing.userId) syncUserFarmRoom(fastify.io, existing.userId, existing.id, 'leave')
        return { archived: true, deleted: true, id: req.params.id }
      }

      await prisma.farm.delete({ where: { id: req.params.id } })
      if (existing.userId) syncUserFarmRoom(fastify.io, existing.userId, existing.id, 'leave')
      return { deleted: true, archived: false, id: req.params.id }
    } catch (err) {
      if (err.code === 'P2025') return reply.code(404).send({ error: 'Farm not found' })
      throw err
    }
  })

  // GET /api/farms/:id/readings - latest N readings in chronological order (BUG-016 fix)
  fastify.get('/api/farms/:id/readings', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const limit = Math.min(500, Math.max(1, parseInt(req.query.limit || '100', 10)))
    const latestDesc = await prisma.salinityReading.findMany({
      where: { farmId: req.params.id },
      orderBy: { timestamp: 'desc' },
      take: limit,
    })
    return latestDesc.reverse()
  })

  // GET /api/farms/:id/health-summary - latest HEALTH_SUMMARY advisory
  fastify.get('/api/farms/:id/health-summary', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const advisory = await prisma.advisory.findFirst({
      where: { farmId: req.params.id, type: 'HEALTH_SUMMARY' },
      orderBy: { createdAt: 'desc' },
    })
    if (!advisory) return reply.code(404).send({ error: 'No health summary yet' })

    let parsed = null
    try { parsed = JSON.parse(advisory.content) } catch {}
    return { ...advisory, content: parsed ?? advisory.content }
  })

  // GET /api/farms/:id/advisories - advisories for farm
  fastify.get('/api/farms/:id/advisories', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const advisories = await prisma.advisory.findMany({
      where: { farmId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: parseInt(req.query.limit || '20', 10),
    })
    return advisories
  })

  // GET /api/farms/:id/alerts - alerts for farm
  fastify.get('/api/farms/:id/alerts', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const alerts = await prisma.alert.findMany({
      where: { farmId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })
    return alerts
  })

  // PUT /api/alerts/:id/resolve - resolve an alert (P2025 -> 404)
  fastify.put('/api/alerts/:id/resolve', { preHandler: authenticate() }, async (req, reply) => {
    try {
      const existing = await prisma.alert.findUnique({ where: { id: req.params.id }, include: { farm: true } })
      if (!existing) return reply.code(404).send({ error: 'Alert not found' })
      if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

      const alert = await prisma.alert.update({
        where: { id: req.params.id },
        data: { status: 'RESOLVED', resolvedAt: new Date() },
      })
      return alert
    } catch (err) {
      if (err.code === 'P2025') return reply.code(404).send({ error: 'Alert not found' })
      throw err
    }
  })

  // GET /api/farms/:id/agent-runs - agent run history
  fastify.get('/api/farms/:id/agent-runs', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const runs = await prisma.agentRun.findMany({
      where: { farmId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return runs
  })
}
