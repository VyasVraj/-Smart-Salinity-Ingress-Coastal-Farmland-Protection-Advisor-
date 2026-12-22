import { z } from 'zod'
import prisma from '../db/client.js'
import { authenticate, canAccessFarm, requireRole } from '../auth/authService.js'
import { emitToFarm } from '../realtime/socketRooms.js'
import { evaluateMeasurementMethodology } from '../engine/measurementMethodology.js'
import { assessIrrigationWaterQuality } from '../engine/waterQualityEngine.js'
import { interpolateRegionalSalinity } from '../engine/geospatialEngine.js'
import { loadModelArtifactsFromDb, getInferenceAuditLog } from '../ml/mlPipeline.js'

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

const validationUpdateSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REVISION_REQUESTED']),
  reviewerName: z.string().min(2).max(120).optional(),
  reviewerOrg: z.string().min(2).max(160).optional(),
  notes: z.string().max(1000).optional(),
})

const labSampleRowSchema = z.object({
  sampledAt: z.string().refine(v => !Number.isNaN(Date.parse(v)), 'Invalid sampledAt date'),
  method: z.enum(['ECe', 'EC1_2_5', 'ECa']),
  soilEC: z.number().min(0).max(50).optional(),
  groundwaterEC: z.number().min(0).max(50).optional(),
  tds: z.number().min(0).max(50000).optional(),
  soilPH: z.number().min(3).max(11).optional(),
  sar: z.number().min(0).max(100).optional(),
  rsc: z.number().min(-20).max(50).optional(),
  labName: z.string().max(160).optional(),
  labelRiskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  notes: z.string().max(500).optional(),
})

function parseCsvRows(csvText) {
  const lines = String(csvText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim())
  return lines.slice(1).map((line, idx) => {
    const cols = line.split(',').map(c => c.trim())
    const obj = {}
    headers.forEach((h, i) => {
      const val = cols[i]
      if (val !== undefined && val !== '') {
        obj[h] = ['soilEC', 'groundwaterEC', 'tds', 'soilPH', 'sar', 'rsc'].includes(h) ? Number(val) : val
      }
    })
    return { rowNumber: idx + 2, data: obj }
  })
}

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
    const models = await loadModelArtifactsFromDb(prisma)
    const latest = models[models.length - 1] || null
    const sampleCount = await prisma.salinityReading.count({ where: { qualityStatus: { not: 'INVALID' } } })
    const labelSource = latest?.labelSource || 'FUTURE_OUTCOME'
    const circular = latest?.circular ?? false
    const evaluationValid = latest?.evaluationValid ?? false
    return {
      deterministicBaselineActive: true,
      status: 'CANDIDATE_NOT_DEPLOYED',
      labelSource,
      circular,
      sampleCount,
      evaluationValid,
      ...(circular ? { circularWarning: 'Labels were derived from the deterministic engine; accuracy is not evidence of real predictive skill.' } : {}),
      models,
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

  // GET /api/validation
  fastify.get('/api/validation', { preHandler: authenticate() }, async () => {
    const items = await prisma.standardsValidation.findMany({ orderBy: { createdAt: 'asc' } })
    return { items }
  })

  // GET /api/validation/export?format=csv|json
  fastify.get('/api/validation/export', { preHandler: authenticate() }, async (req, reply) => {
    const format = String(req.query?.format || 'json').toLowerCase()
    const items = await prisma.standardsValidation.findMany({ orderBy: { createdAt: 'asc' } })
    if (format === 'csv') {
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
      const header = ['id', 'standardKey', 'parameter', 'status', 'reviewerName', 'reviewerOrg', 'notes', 'reviewedAt'].join(',')
      const rows = items.map(it => [
        esc(it.id),
        esc(it.standardKey),
        esc(it.parameter),
        esc(it.status),
        esc(it.reviewerName),
        esc(it.reviewerOrg),
        esc(it.notes),
        esc(it.reviewedAt ? it.reviewedAt.toISOString() : ''),
      ].join(','))
      reply.header('Content-Type', 'text/csv; charset=utf-8')
      reply.header('Content-Disposition', 'attachment; filename="agronomist-validation-packet.csv"')
      return reply.send([header, ...rows].join('\n'))
    }
    return {
      exportedAt: new Date().toISOString(),
      total: items.length,
      pending: items.filter(i => i.status === 'PENDING').length,
      items,
    }
  })

  // PUT /api/validation/:id (AGRONOMIST or ADMIN)
  fastify.put('/api/validation/:id', { preHandler: [authenticate(), requireRole('AGRONOMIST', 'ADMIN')] }, async (req, reply) => {
    const parsed = validationUpdateSchema.safeParse(req.body || {})
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid validation payload', details: parsed.error.flatten() })
    }
    const existing = await prisma.standardsValidation.findUnique({ where: { id: req.params.id } })
    if (!existing) return reply.code(404).send({ error: 'Validation record not found' })

    const updated = await prisma.standardsValidation.update({
      where: { id: existing.id },
      data: {
        status: parsed.data.status,
        reviewerName: parsed.data.reviewerName || req.user?.email || null,
        reviewerOrg: parsed.data.reviewerOrg || null,
        notes: parsed.data.notes || null,
        reviewedAt: new Date(),
      },
    })
    return updated
  })

  // GET /api/farms/:id/lab-samples
  fastify.get('/api/farms/:id/lab-samples', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const samples = await prisma.labSample.findMany({
      where: { farmId: farm.id },
      orderBy: { sampledAt: 'desc' },
    })
    return { samples }
  })

  // POST /api/farms/:id/lab-samples/import (CSV max 1 MiB)
  fastify.post('/api/farms/:id/lab-samples/import', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const csvText = typeof req.body === 'string' ? req.body : req.body?.csv
    if (!csvText || typeof csvText !== 'string') {
      return reply.code(400).send({ error: 'CSV payload required in { csv: "..." }' })
    }
    if (Buffer.byteLength(csvText, 'utf8') > 1048576) {
      return reply.code(413).send({ error: 'CSV exceeds 1 MiB limit' })
    }

    const parsedRows = parseCsvRows(csvText)
    const acceptedRecords = []
    const errors = []

    for (const row of parsedRows) {
      const check = labSampleRowSchema.safeParse(row.data)
      if (!check.success) {
        errors.push({ rowNumber: row.rowNumber, issues: check.error.flatten().fieldErrors })
      } else {
        acceptedRecords.push({
          farmId: farm.id,
          ...check.data,
          sampledAt: new Date(check.data.sampledAt),
        })
      }
    }

    if (acceptedRecords.length > 0) {
      await prisma.labSample.createMany({ data: acceptedRecords })
    }

    let autoCalibration = null
    if (acceptedRecords.some(r => r.method === 'LAB_EC_E')) {
      const [allLab, sensorReadings] = await Promise.all([
        prisma.labSample.findMany({ where: { farmId: farm.id, method: 'LAB_EC_E' }, orderBy: { sampledAt: 'asc' } }),
        prisma.salinityReading.findMany({ where: { farmId: farm.id, source: 'SENSOR', qualityStatus: { not: 'INVALID' } }, orderBy: { timestamp: 'asc' } }),
      ])
      const cal = fitEcaToEceCalibration(allLab, sensorReadings, 24)
      if (cal.ok) {
        const updatedFarm = await prisma.farm.update({
          where: { id: farm.id },
          data: {
            ecaToEceSlope: cal.slope,
            ecaToEceIntercept: cal.intercept,
            ecaToEceSamples: cal.pairsUsed,
            ecaToEceR2: cal.r2,
            ecaToEceCalibratedAt: new Date(),
          },
        })
        autoCalibration = {
          calibrated: true,
          pairsUsed: cal.pairsUsed,
          slope: cal.slope,
          intercept: cal.intercept,
          r2: cal.r2,
          calibratedAt: updatedFarm.ecaToEceCalibratedAt,
        }
        emitToFarm(fastify.io, farm.id, 'farm:calibration_updated', { farmId: farm.id, ...autoCalibration })
      }
    }

    return {
      accepted: acceptedRecords.length,
      rejected: errors.length,
      errors,
      autoCalibration,
    }
  })

  // POST /api/farms/:id/eca-calibration - Pair LabSample ECe with nearest SENSOR reading (+/- windowHours)
  fastify.post('/api/farms/:id/eca-calibration', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const windowHours = Math.max(1, Math.min(168, Number(req.body?.windowHours ?? req.query?.windowHours ?? 24) || 24))
    const [labSamples, sensorReadings] = await Promise.all([
      prisma.labSample.findMany({ where: { farmId: farm.id, soilEC: { not: null } }, orderBy: { sampledAt: 'asc' } }),
      prisma.salinityReading.findMany({
        where: { farmId: farm.id, source: 'SENSOR', qualityStatus: { not: 'INVALID' } },
        orderBy: { timestamp: 'asc' },
      }),
    ])

    const cal = fitEcaToEceCalibration(labSamples, sensorReadings, windowHours)
    if (!cal.ok) {
      return reply.code(400).send({ error: cal.error, pairsUsed: cal.pairsUsed })
    }

    const updated = await prisma.farm.update({
      where: { id: farm.id },
      data: {
        ecaToEceSlope: cal.slope,
        ecaToEceIntercept: cal.intercept,
        ecaToEceSamples: cal.pairsUsed,
        ecaToEceR2: cal.r2,
        ecaToEceCalibratedAt: new Date(),
      },
    })

    const calPayload = {
      farmId: updated.id,
      pairsUsed: cal.pairsUsed,
      slope: cal.slope,
      intercept: cal.intercept,
      r2: cal.r2,
      residualError: cal.residualError,
      calibratedAt: updated.ecaToEceCalibratedAt,
      windowHours,
    }
    emitToFarm(fastify.io, farm.id, 'farm:calibration_updated', calPayload)
    return calPayload
  })
}

export function fitEcaToEceCalibration(labSamples = [], sensorReadings = [], windowHours = 24) {
  const maxMs = windowHours * 60 * 60 * 1000
  const pairs = []

  for (const lab of labSamples) {
    if (typeof lab.soilEC !== 'number' || Number.isNaN(lab.soilEC) || !lab.sampledAt) continue
    const labTs = new Date(lab.sampledAt).getTime()
    let bestSensor = null
    let bestDiff = Infinity
    for (const s of sensorReadings) {
      if (typeof s.soilEC !== 'number' || Number.isNaN(s.soilEC) || !s.timestamp) continue
      const diff = Math.abs(new Date(s.timestamp).getTime() - labTs)
      if (diff <= maxMs && diff < bestDiff) {
        bestDiff = diff
        bestSensor = s
      }
    }
    if (bestSensor) {
      pairs.push({ eca: bestSensor.soilEC, ece: lab.soilEC })
    }
  }

  if (pairs.length < 10) {
    return {
      ok: false,
      pairsUsed: pairs.length,
      error: `At least 10 paired sensor/lab ECe samples within +/-${windowHours}h are required for site calibration (found ${pairs.length}).`,
    }
  }

  const n = pairs.length
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0
  for (const p of pairs) {
    sumX += p.eca
    sumY += p.ece
    sumXY += p.eca * p.ece
    sumX2 += p.eca * p.eca
  }
  const denom = n * sumX2 - sumX * sumX
  const slope = denom === 0 ? 1 : (n * sumXY - sumX * sumY) / denom
  const intercept = (sumY - slope * sumX) / n

  const meanY = sumY / n
  let ssTot = 0, ssRes = 0
  for (const p of pairs) {
    const pred = slope * p.eca + intercept
    ssTot += (p.ece - meanY) ** 2
    ssRes += (p.ece - pred) ** 2
  }
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot)
  const residualError = Math.sqrt(ssRes / Math.max(1, n - 2))

  return {
    ok: true,
    pairsUsed: n,
    slope: Math.round(slope * 10000) / 10000,
    intercept: Math.round(intercept * 10000) / 10000,
    r2: Math.round(r2 * 10000) / 10000,
    residualError: Math.round(residualError * 10000) / 10000,
  }
}
