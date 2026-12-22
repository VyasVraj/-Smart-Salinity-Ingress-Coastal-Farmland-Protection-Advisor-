/**
 * Reading routes — core data ingestion endpoint
 */

import prisma from '../db/client.js'
import { processReading } from '../pipeline/readingPipeline.js'
import { readingSchema } from '../validation/schemas.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'

/**
 * @param {import('fastify').FastifyInstance} fastify
 */
export async function readingRoutes(fastify) {
  const readingLimiter = rateLimit({ windowMs: 60_000, max: 60, keyPrefix: 'readings' })

  // POST /api/readings - submit a new salinity reading
  fastify.post('/api/readings', { preHandler: [authenticate(), readingLimiter] }, async (req, reply) => {
    const parsed = readingSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Validation failed',
        details: parsed.error.issues,
      })
    }

    const farm = await prisma.farm.findUnique({ where: { id: parsed.data.farmId } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    try {
      const payload = { ...parsed.data }
      // Only allow simulator-injected quality/battery/signal metadata when source is SIMULATOR
      if (payload.source !== 'SIMULATOR') {
        delete payload.qualityStatus
        delete payload.validationFlags
      } else if (payload.deviceId) {
        const vDev = await prisma.iotDevice.findUnique({ where: { deviceId: payload.deviceId } })
        if (vDev && vDev.farmId === payload.farmId && vDev.protocol === 'SIMULATOR') {
          const updated = await prisma.iotDevice.update({
            where: { deviceId: payload.deviceId },
            data: {
              status: 'ACTIVE',
              lastSeenAt: new Date(),
              lastHeartbeatAt: new Date(),
              ...(typeof payload.batteryLevel === 'number' ? { batteryLevel: payload.batteryLevel } : {}),
              ...(typeof payload.signalRssi === 'number' ? { signalRssi: payload.signalRssi } : {}),
            },
          })
          if (fastify.io) {
            fastify.io.to(`farm:${payload.farmId}`).emit('device:status', {
              deviceId: updated.deviceId,
              farmId: updated.farmId,
              status: updated.status,
              batteryLevel: updated.batteryLevel,
              signalRssi: updated.signalRssi,
              protocol: updated.protocol,
            })
          }
        }
      }

      const result = await processReading(payload, fastify.io, { requestId: req.id })
      return reply.code(201).send({
        requestId: req.id,
        reading: result.reading,
        riskAssessment: result.riskAssessment,
        message: result.reading?.qualityStatus === 'INVALID'
          ? 'Reading stored as INVALID and excluded from risk calculation'
          : 'Reading accepted and pipeline triggered',
      })
    } catch (err) {
      fastify.log.error(err)
      return reply.code(err.message.includes('not found') ? 404 : 500).send({
        error: err.message,
        requestId: req.id,
      })
    }
  })
}
