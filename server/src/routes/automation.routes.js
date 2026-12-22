import { z } from 'zod'
import prisma from '../db/client.js'
import { authenticate, canAccessFarm } from '../auth/authService.js'
import { publishActuatorCommand } from '../iot/mqttAdapter.js'
import { calculateRisk, FAO_CROP_SALT_TOLERANCE } from '../engine/riskEngine.js'
import { explainRisk } from '../engine/riskExplainer.js'
import { computeForecast } from '../engine/forecastEngine.js'
import { ALLOWED_COMMANDS } from '../engine/actionPolicyEngine.js'
import { calculateEconomicImpact } from '../engine/economicsEngine.js'
import { matchGovernmentSchemes } from '../engine/schemeMatcherEngine.js'
import { scanSoilHealthCard } from '../services/shcScannerService.js'
import { generateAuditPdf } from '../services/auditReportService.js'
import { queryKnowledgeBase } from '../knowledge/agriKnowledgeBase.js'
import { emitToFarm } from '../realtime/socketRooms.js'

const autonomyModeSchema = z.object({
  autonomyMode: z.enum(['ADVISORY_ONLY', 'APPROVE_TO_ACT', 'FULL_AUTO']),
  confirmFullAuto: z.boolean().optional(),
  acknowledgement: z.string().optional(),
})

const overrideSchema = z.object({
  manualOverride: z.boolean().optional(),
  state: z.enum(['ON', 'OFF', 'OPEN', 'CLOSED']).optional(),
})

const shcScanSchema = z.object({
  imageBase64: z.string().optional(),
  rawText: z.string().optional(),
  applyToFarm: z.boolean().optional(),
})

const automationRuleSchema = z.object({
  name: z.string().min(2).max(120),
  metric: z.enum(['soilEC', 'groundwaterEC', 'tds', 'waterLevel']),
  operator: z.enum(['GT', 'GTE', 'LT', 'LTE']),
  threshold: z.number().finite(),
  consecutiveRequired: z.number().int().min(1).max(5).default(2),
  actionCommand: z.string().refine(c => ALLOWED_COMMANDS.includes(c), {
    message: 'actionCommand must be in ALLOWED_COMMANDS allowlist',
  }),
})

function inferNextState(exec) {
  const payloadState = exec?.commandPayload?.nextState
  if (payloadState) return payloadState
  const cmd = String(exec?.command || '')
  if (cmd.includes('OFF') || cmd.includes('STOP') || cmd.includes('CUT')) return 'OFF'
  if (cmd.includes('CLOSE') || cmd.includes('LOCK') || cmd.includes('PAUSE')) return 'CLOSED'
  if (cmd.includes('OPEN') || cmd.includes('SWITCH') || cmd.includes('ENGAGE') || cmd.includes('SET_') || cmd.includes('TRIGGER')) return 'OPEN'
  return 'ON'
}

async function loadFarmRiskContext(farm) {
  const readings = await prisma.salinityReading.findMany({
    where: { farmId: farm.id, qualityStatus: { not: 'INVALID' } },
    orderBy: { timestamp: 'desc' },
    take: 10,
  })
  const latest = readings[0] || null
  const riskResult = latest
    ? calculateRisk(latest, readings.slice(1).reverse(), {
        soilTexture: farm.soilTexture,
        season: farm.season,
        currentCrop: farm.currentCrop,
        sar: latest.sar,
        rsc: latest.rsc,
        chloride: latest.chloride,
      })
    : { riskLevel: 'LOW', riskScore: 0, soilClassICAR: 'NORMAL', estimatedYieldLossPercent: 0 }
  return { readings, latest, riskResult }
}

export async function automationRoutes(fastify) {
  // 1. GET /api/farms/:id/actuators
  fastify.get('/api/farms/:id/actuators', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const [zones, actuators, executions, drainageSaltLogs] = await Promise.all([
      prisma.fieldZone.findMany({ where: { farmId: farm.id }, orderBy: { name: 'asc' } }),
      prisma.actuator.findMany({ where: { farmId: farm.id }, orderBy: { name: 'asc' } }),
      prisma.actionExecution.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 25 }),
      prisma.drainageSaltLog.findMany({ where: { farmId: farm.id }, orderBy: { recordedAt: 'desc' }, take: 15 }),
    ])

    return {
      farm: {
        id: farm.id,
        farmName: farm.farmName,
        autonomyMode: farm.autonomyMode,
        soilTexture: farm.soilTexture,
        season: farm.season,
        pondCapacityLiters: farm.pondCapacityLiters,
        pondLevelPercent: farm.pondLevelPercent,
        pondEC: farm.pondEC,
      },
      zones,
      actuators,
      executions,
      drainageSaltLogs,
    }
  })

  // 2. PUT /api/farms/:id/autonomy-mode
  fastify.put('/api/farms/:id/autonomy-mode', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = autonomyModeSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid autonomyMode', details: parsed.error.flatten() })
    }

    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const targetMode = parsed.data.autonomyMode
    const updateData = { autonomyMode: targetMode }

    if (targetMode === 'FULL_AUTO') {
      const isOwnerOrAdmin = !req.user || req.user.role === 'ADMIN' || farm.userId === req.user.sub
      if (!isOwnerOrAdmin) {
        return reply.code(403).send({ error: 'Only ADMIN or farm owner may enable FULL_AUTO' })
      }
      if (
        parsed.data.confirmFullAuto !== true ||
        parsed.data.acknowledgement !== 'I understand actuators will run without approval'
      ) {
        return reply.code(400).send({
          error: 'Enabling FULL_AUTO requires confirmFullAuto=true and exact acknowledgement string.',
        })
      }
      updateData.fullAutoEnabled = true
      updateData.fullAutoEnabledAt = new Date()
      updateData.fullAutoEnabledBy = req.user?.email || 'local-admin'
    } else {
      updateData.fullAutoEnabled = false
    }

    const updated = await prisma.farm.update({
      where: { id: farm.id },
      data: updateData,
    })

    await prisma.auditLog.create({
      data: {
        userId: req.user?.sub || null,
        farmId: updated.id,
        action: 'AUTONOMY_MODE_CHANGED',
        detail: {
          previousMode: farm.autonomyMode,
          newMode: updated.autonomyMode,
          fullAutoEnabled: updated.fullAutoEnabled,
        },
      },
    })

    emitToFarm(fastify.io, updated.id, 'farm:autonomy_updated', {
      farmId: updated.id,
      autonomyMode: updated.autonomyMode,
      fullAutoEnabled: updated.fullAutoEnabled,
    })

    return { id: updated.id, autonomyMode: updated.autonomyMode, fullAutoEnabled: updated.fullAutoEnabled }
  })

  // 3. PUT /api/actuators/:id/override
  fastify.put('/api/actuators/:id/override', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = overrideSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid override payload', details: parsed.error.flatten() })
    }

    const actuator = await prisma.actuator.findUnique({
      where: { id: req.params.id },
      include: { farm: true },
    })
    if (!actuator) return reply.code(404).send({ error: 'Actuator not found' })
    if (!canAccessFarm(actuator.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const updateData = {}
    if (typeof parsed.data.manualOverride === 'boolean') updateData.manualOverride = parsed.data.manualOverride
    if (parsed.data.state) updateData.state = parsed.data.state

    const updated = await prisma.actuator.update({
      where: { id: actuator.id },
      data: updateData,
    })

    emitToFarm(fastify.io, updated.farmId, 'actuator:updated', updated)
    return updated
  })

  // 4. POST /api/actions/:executionId/approve & reject
  fastify.post('/api/actions/:executionId/approve', { preHandler: authenticate() }, async (req, reply) => {
    const exec = await prisma.actionExecution.findUnique({
      where: { id: req.params.executionId },
      include: { farm: true, actuator: true },
    })
    if (!exec) return reply.code(404).send({ error: 'Action execution not found' })
    if (!canAccessFarm(exec.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    if (exec.approvalStatus !== 'PENDING_APPROVAL') {
      return reply.code(400).send({ error: `Action is already ${exec.approvalStatus}` })
    }

    const nextState = inferNextState(exec)
    if (exec.actuator?.deviceId) {
      try {
        publishActuatorCommand(exec.actuator.deviceId, { executionId: exec.id, command: exec.command, ttlSeconds: 120 })
      } catch {
        // Non-fatal when MQTT offline
      }
    }

    const [updatedExec, updatedActuator] = await Promise.all([
      prisma.actionExecution.update({
        where: { id: exec.id },
        data: {
          approvalStatus: 'FARMER_APPROVED',
          sentAt: new Date(),
          confirmedAt: exec.actuator?.deviceId ? null : new Date(),
        },
      }),
      prisma.actuator.update({
        where: { id: exec.actuatorId },
        data: { state: nextState },
      }),
    ])

    emitToFarm(fastify.io, exec.farmId, 'actuator:command', {
      farmId: exec.farmId,
      actuatorId: updatedActuator.id,
      actuatorName: updatedActuator.name,
      actuatorType: updatedActuator.type,
      command: exec.command,
      state: updatedActuator.state,
      executionId: updatedExec.id,
    })
    emitToFarm(fastify.io, exec.farmId, 'action:executed', { farmId: exec.farmId, execution: updatedExec, actuator: updatedActuator })

    return { execution: updatedExec, actuator: updatedActuator }
  })

  fastify.post('/api/actions/:executionId/reject', { preHandler: authenticate() }, async (req, reply) => {
    const exec = await prisma.actionExecution.findUnique({
      where: { id: req.params.executionId },
      include: { farm: true },
    })
    if (!exec) return reply.code(404).send({ error: 'Action execution not found' })
    if (!canAccessFarm(exec.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    if (exec.approvalStatus !== 'PENDING_APPROVAL') {
      return reply.code(400).send({ error: `Action is already ${exec.approvalStatus}` })
    }

    const updated = await prisma.actionExecution.update({
      where: { id: exec.id },
      data: { approvalStatus: 'REJECTED' },
    })
    emitToFarm(fastify.io, exec.farmId, 'action:rejected', { farmId: exec.farmId, execution: updated })
    return { execution: updated }
  })

  // 5. GET /api/farms/:id/economics
  fastify.get('/api/farms/:id/economics', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const [{ riskResult }, actionsExecuted] = await Promise.all([
      loadFarmRiskContext(farm),
      prisma.actionExecution.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    ])

    return calculateEconomicImpact({ farm, riskResult, actionsExecuted })
  })

  // 6. GET /api/farms/:id/schemes
  fastify.get('/api/farms/:id/schemes', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const { riskResult } = await loadFarmRiskContext(farm)
    return matchGovernmentSchemes({ farm, riskResult })
  })

  // 7. GET /api/farms/:id/plume-alerts
  fastify.get('/api/farms/:id/plume-alerts', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const alerts = await prisma.regionalPlumeAlert.findMany({
      where: { targetFarmId: farm.id, status: 'ACTIVE' },
      include: { sourceFarm: { select: { id: true, farmName: true, district: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
    return { alerts }
  })

  // 8. GET /api/farms/:id/sensor-health
  fastify.get('/api/farms/:id/sensor-health', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const alerts = await prisma.sensorMaintenanceAlert.findMany({
      where: { farmId: farm.id, resolved: false },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return { alerts }
  })

  // 9. POST /api/farms/:id/scan-shc
  fastify.post('/api/farms/:id/scan-shc', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = shcScanSchema.safeParse(req.body || {})
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid SHC payload', details: parsed.error.flatten() })
    }
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const { scan, extracted, confidence, foundCount } = await scanSoilHealthCard({
      farmId: farm.id,
      imageBase64: parsed.data.imageBase64,
      rawTextOverride: parsed.data.rawText,
    })

    return { scan, extracted, confidence, foundCount }
  })

  // 10. GET /api/farms/:id/evidence-report.pdf (primary) + deprecated legacy alias /audit-report.pdf
  const handleEvidencePdf = async (req, reply, { isLegacy = false } = {}) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const [
      { readings, riskResult },
      riskAssessments,
      executions,
      drainageLogs,
      alerts,
      activeAlertCount,
      advisories,
      fieldZones,
      actuators,
      iotDevices,
      maintenanceAlerts,
      plumeAlerts,
      shcScans,
      fieldTrialsCount,
    ] = await Promise.all([
      loadFarmRiskContext(farm),
      prisma.riskAssessment.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.actionExecution.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 30 }),
      prisma.drainageSaltLog.findMany({ where: { farmId: farm.id }, orderBy: { recordedAt: 'desc' }, take: 30 }),
      prisma.alert.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.alert.count({ where: { farmId: farm.id, status: 'ACTIVE' } }),
      prisma.advisory.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 3 }),
      prisma.fieldZone.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'asc' } }),
      prisma.actuator.findMany({ where: { farmId: farm.id }, orderBy: { name: 'asc' } }),
      prisma.iotDevice.findMany({
        where: { farmId: farm.id },
        include: { calibrations: { orderBy: { calibratedAt: 'desc' }, take: 1 } },
      }),
      prisma.sensorMaintenanceAlert.findMany({ where: { farmId: farm.id, resolved: false }, orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.regionalPlumeAlert.findMany({ where: { targetFarmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.soilHealthCardScan.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.fieldTrial.count({ where: { farmId: farm.id } }),
    ])

    const latestReading = readings[0] || null
    const historyOldestFirst = [...readings].reverse().slice(0, -1)
    const riskExplanation = latestReading && riskResult ? explainRisk(latestReading, historyOldestFirst, riskResult) : null
    const forecast = computeForecast([...readings].reverse())
    const economics = calculateEconomicImpact({ farm, riskResult, actionsExecuted: executions })
    const schemes = matchGovernmentSchemes({ farm, riskResult: riskResult || {} })

    const { buffer, sha256Digest } = await generateAuditPdf({
      farm,
      readings,
      riskAssessments,
      executions,
      drainageLogs,
      economics,
      riskResult,
      riskExplanation,
      forecast,
      schemes,
      alerts,
      alertCounts: { active: activeAlertCount },
      advisories,
      fieldZones,
      actuators,
      iotDevices,
      maintenanceAlerts,
      plumeAlerts,
      shcScans,
      fieldTrialsCount,
    })

    if (isLegacy) {
      reply
        .header('Deprecation', 'true')
        .header('Link', `</api/farms/${farm.id}/evidence-report.pdf>; rel="successor-version"`)
    }

    const safeName = String(farm.farmName || farm.id).replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || farm.id
    const dateStamp = new Date().toISOString().slice(0, 10)
    reply
      .header('Content-Type', 'application/pdf')
      .header('Content-Disposition', `attachment; filename="Salinity_Evidence_${safeName}_${dateStamp}.pdf"`)
      .header('X-Audit-SHA256', sha256Digest)
      .send(buffer)
  }

  fastify.get('/api/farms/:id/evidence-report.pdf', { preHandler: authenticate() }, (req, reply) => handleEvidencePdf(req, reply, { isLegacy: false }))
  fastify.get(
    '/api/farms/:id/audit-report.pdf',
    { preHandler: authenticate(), schema: { deprecated: true } },
    (req, reply) => handleEvidencePdf(req, reply, { isLegacy: true })
  )

  // 11. PUT /api/plume-alerts/:id/acknowledge
  fastify.put('/api/plume-alerts/:id/acknowledge', { preHandler: authenticate() }, async (req, reply) => {
    const alert = await prisma.regionalPlumeAlert.findUnique({
      where: { id: req.params.id },
      include: { targetFarm: true },
    })
    if (!alert) return reply.code(404).send({ error: 'Plume alert not found' })
    if (!canAccessFarm(alert.targetFarm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const updated = await prisma.regionalPlumeAlert.update({
      where: { id: alert.id },
      data: { status: 'ACKNOWLEDGED' },
    })
    emitToFarm(fastify.io, updated.targetFarmId, 'plume:acknowledged', updated)
    return updated
  })

  // 12. PUT /api/sensor-health/:id/resolve
  fastify.put('/api/sensor-health/:id/resolve', { preHandler: authenticate() }, async (req, reply) => {
    const alert = await prisma.sensorMaintenanceAlert.findUnique({
      where: { id: req.params.id },
      include: { farm: true },
    })
    if (!alert) return reply.code(404).send({ error: 'Sensor maintenance alert not found' })
    if (!canAccessFarm(alert.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const updated = await prisma.sensorMaintenanceAlert.update({
      where: { id: alert.id },
      data: { resolved: true },
    })
    emitToFarm(fastify.io, updated.farmId, 'sensor_health:resolved', updated)
    return updated
  })

  // 13. GET /api/farms/:id/rules
  fastify.get('/api/farms/:id/rules', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const rules = await prisma.automationRule.findMany({
      where: { farmId: farm.id },
      orderBy: { createdAt: 'desc' },
    })
    return { rules }
  })

  // 14. POST /api/farms/:id/rules
  fastify.post('/api/farms/:id/rules', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = automationRuleSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid automation rule', details: parsed.error.flatten() })
    }
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const rule = await prisma.automationRule.create({
      data: {
        farmId: farm.id,
        ...parsed.data,
      },
    })
    return reply.code(201).send(rule)
  })

  // 15. DELETE /api/farms/:id/rules/:ruleId
  fastify.delete('/api/farms/:id/rules/:ruleId', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const rule = await prisma.automationRule.findUnique({ where: { id: req.params.ruleId } })
    if (!rule || rule.farmId !== farm.id) return reply.code(404).send({ error: 'Automation rule not found' })

    await prisma.automationRule.delete({ where: { id: rule.id } })
    return { deleted: true, id: rule.id }
  })

  // 16. GET /api/knowledge
  fastify.get('/api/knowledge', async (req) => {
    const items = queryKnowledgeBase({
      soilClass: req.query?.soilClass,
      crop: req.query?.crop,
      expertOnly: req.query?.expertOnly === 'true',
    })
    return {
      count: items.length,
      items,
      cropThresholds: Object.values(FAO_CROP_SALT_TOLERANCE),
    }
  })

  // 17. PUT /api/advisories/:id/review (Expert Review Workflow)
  const reviewSchema = z.object({
    status: z.enum(['APPROVED', 'REJECTED', 'NEEDS_REVISION']),
    comments: z.string().max(1000).optional(),
  })

  fastify.put('/api/advisories/:id/review', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = reviewSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Invalid review payload', details: parsed.error.flatten() })
    }
    const advisory = await prisma.advisory.findUnique({
      where: { id: req.params.id },
      include: { farm: true },
    })
    if (!advisory) return reply.code(404).send({ error: 'Advisory not found' })
    if (!canAccessFarm(advisory.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    if (req.user?.role === 'FARMER') {
      return reply.code(403).send({ error: 'Only AGRONOMIST or ADMIN can submit expert reviews' })
    }

    let contentObj = {}
    try { contentObj = JSON.parse(advisory.content) } catch { contentObj = { raw: advisory.content } }
    contentObj.expertReview = {
      status: parsed.data.status,
      comments: parsed.data.comments || '',
      reviewedBy: req.user?.email || 'agronomist',
      reviewedAt: new Date().toISOString(),
    }

    const updated = await prisma.advisory.update({
      where: { id: advisory.id },
      data: { content: JSON.stringify(contentObj) },
    })
    return { advisory: updated, expertReview: contentObj.expertReview }
  })
}
