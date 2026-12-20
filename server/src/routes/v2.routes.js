import { z } from 'zod'
import prisma from '../db/client.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { evaluateMeasurementMethodology } from '../engine/measurementMethodology.js'
import { assessIrrigationWaterQuality } from '../engine/waterQualityEngine.js'
import { interpolateRegionalSalinity } from '../engine/geospatialEngine.js'
import { listModelArtifacts, getInferenceAuditLog } from '../ml/mlPipeline.js'

const waterAssessSchema = z.object({
  groundwaterEC: z.number().optional(),
  sar: z.number().optional(),
  rsc: z.number().optional(),
  naMeqL: z.number().optional(),
  caMeqL: z.number().optional(),
  mgMeqL: z.number().optional(),
  co3MeqL: z.number().optional(),
  hco3MeqL: z.number().optional(),
  chloride: z.number().optional(),
  currentCrop: z.string().optional(),
})

const fieldTrialSchema = z.object({
  title: z.string().min(2).max(160),
  crop: z.string().min(2).max(80),
  initialSoilEC: z.number().optional(),
  targetSoilEC: z.number().optional(),
  notes: z.string().max(1000).optional(),
})

export async function v2Routes(fastify) {
  // POST /api/v2/water-quality/assess
  fastify.post('/api/v2/water-quality/assess', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = waterAssessSchema.safeParse(req.body || {})
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid water quality payload', details: parsed.error.flatten() })
    }
    return assessIrrigationWaterQuality(parsed.data)
  })

  // GET /api/v2/measurement-methodology
  fastify.get('/api/v2/measurement-methodology', async (req) => {
    const soilEC = req.query?.soilEC ? parseFloat(req.query.soilEC) : null
    const tempC = req.query?.tempC ? parseFloat(req.query.tempC) : null
    return evaluateMeasurementMethodology({
      soilEC: Number.isNaN(soilEC) ? null : soilEC,
      soilEcMethod: req.query?.method || 'UNSPECIFIED',
      tempC: Number.isNaN(tempC) ? null : tempC,
    })
  })

  // GET /api/v2/regional/interpolate?lat=...&lng=...
  fastify.get('/api/v2/regional/interpolate', { preHandler: authenticate() }, async (req, reply) => {
    const lat = parseFloat(req.query?.lat)
    const lng = parseFloat(req.query?.lng)
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return reply.code(400).send({ error: 'Valid lat and lng query parameters are required' })
    }
    const farms = await prisma.farm.findMany({
      where: { archivedAt: null },
      include: {
        readings: { where: { qualityStatus: { not: 'INVALID' } }, orderBy: { timestamp: 'desc' }, take: 1 },
      },
    })
    return interpolateRegionalSalinity(lat, lng, farms)
  })

  // GET /api/v2/ml/status
  fastify.get('/api/v2/ml/status', { preHandler: authenticate() }, async () => {
    return {
      deterministicBaselineActive: true,
      models: listModelArtifacts(),
      recentInferencesCount: getInferenceAuditLog().length,
    }
  })

  // GET /api/farms/:id/trials
  fastify.get('/api/farms/:id/trials', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const trials = await prisma.fieldTrial.findMany({
      where: { farmId: farm.id },
      orderBy: { createdAt: 'desc' },
    })
    return { trials, readyForCollection: trials.length === 0 }
  })

  // POST /api/farms/:id/trials
  fastify.post('/api/farms/:id/trials', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = fieldTrialSchema.safeParse(req.body || {})
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid field trial payload', details: parsed.error.flatten() })
    }
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const trial = await prisma.fieldTrial.create({
      data: {
        farmId: farm.id,
        ...parsed.data,
      },
    })
    return reply.code(201).send(trial)
  })
}
