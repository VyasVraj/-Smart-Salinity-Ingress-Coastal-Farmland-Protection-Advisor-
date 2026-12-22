/**
 * Salinity Shield AI — Reading Processing Pipeline
 *
 * - Preserves raw measurement values and provenance metadata
 * - Enforces data-quality gating (INVALID readings stored for audit, excluded from risk/AI)
 * - Keeps SIMULATOR data isolated from genuine SENSOR trend calculations
 */

import prisma from '../db/client.js'
import { calculateRisk } from '../engine/riskEngine.js'
import { orchestrate, trackOrchestration, waitForOrchestratorIdle } from '../ai/orchestrator.js'
export { waitForOrchestratorIdle }
import { evaluateSensorHealth } from '../iot/iotService.js'
import { emitToFarm } from '../realtime/socketRooms.js'
import { readingsIngestedCounter } from '../observability/metrics.js'

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = d => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export async function checkAndBroadcastPlumeAlerts(farm, reading, riskResult, io, prismaClient = prisma) {
  const isPlumeTrigger =
    reading.groundwaterEC >= 4.0 ||
    (riskResult.trend === 'RAPIDLY_WORSENING' && (riskResult.trendChangePercent || 0) > 20)
  if (!isPlumeTrigger || typeof farm.latitude !== 'number' || typeof farm.longitude !== 'number') return []

  const otherFarms = await prismaClient.farm.findMany({
    where: { id: { not: farm.id }, archivedAt: null },
  })
  const created = []
  for (const target of otherFarms) {
    if (typeof target.latitude !== 'number' || typeof target.longitude !== 'number') continue
    const distKm = Math.round(haversineKm(farm.latitude, farm.longitude, target.latitude, target.longitude) * 100) / 100
    if (distKm <= 5.0) {
      const etaMinutes = Math.max(30, Math.min(60, Math.round(30 + distKm * 6)))
      const alert = await prismaClient.regionalPlumeAlert.create({
        data: {
          sourceFarmId: farm.id,
          targetFarmId: target.id,
          distanceKm: distKm,
          sourceECiw: reading.groundwaterEC,
          etaMinutes,
          status: 'ACTIVE',
        },
      })
      created.push(alert)
      const plumePayload = {
        alert,
        sourceFarmName: farm.farmName,
        targetFarmId: target.id,
        targetFarmName: target.farmName,
      }
      emitToFarm(io, target.id, 'plume:warning', plumePayload)
      emitToFarm(io, farm.id, 'plume:warning', plumePayload)
    }
  }
  return created
}

const HISTORY_WINDOW = 10

export async function processReading(data, io, { requestId = null } = {}) {
  const farm = await prisma.farm.findUnique({
    where: { id: data.farmId },
    include: { user: { select: { preferredLanguage: true } } },
  })
  if (!farm) throw new Error(`Farm not found: ${data.farmId}`)

  const readingTimestamp = data.timestamp ? new Date(data.timestamp) : new Date()
  const qualityStatus = data.qualityStatus || 'VALID'

  // Duplicate guard for offline-buffered IoT retries (same farm + deviceId + exact timestamp OR messageId)
  if (data.deviceId && (data.timestamp || data.messageId)) {
    const existing = await prisma.salinityReading.findFirst({
      where: {
        farmId: data.farmId,
        deviceId: data.deviceId,
        ...(data.messageId
          ? { OR: [{ messageId: data.messageId }, { timestamp: readingTimestamp }] }
          : { timestamp: readingTimestamp }),
      },
      include: { riskAssessment: true },
    })
    if (existing) {
      return {
        reading: existing,
        riskAssessment: existing.riskAssessment,
        duplicate: true,
      }
    }
  }

  const isCalibratedSensor = (data.source === 'SENSOR') && typeof farm.ecaToEceSlope === 'number' && typeof farm.ecaToEceIntercept === 'number' && qualityStatus !== 'INVALID'
  const effectiveSoilEC = isCalibratedSensor
    ? Math.max(0, Math.round((farm.ecaToEceSlope * data.soilEC + farm.ecaToEceIntercept) * 100) / 100)
    : data.soilEC

  const reading = await prisma.salinityReading.create({
    data: {
      farmId: data.farmId,
      deviceId: data.deviceId || null,
      soilEC: effectiveSoilEC,
      groundwaterEC: data.groundwaterEC,
      tds: data.tds,
      soilPH: data.soilPH,
      moisture: data.moisture,
      waterLevel: data.waterLevel,
      source: data.source || 'MANUAL',
      timestamp: readingTimestamp,
      qualityStatus,
      validationFlags: data.validationFlags ? JSON.stringify(data.validationFlags) : null,
      calibrationRef: data.calibrationRef || null,
      sequenceNumber: data.sequenceNumber ?? null,
      messageId: data.messageId || null,
      isTdsDerived: Boolean(data.isTdsDerived),
      rawPayload: data.rawPayload || null,
      zoneId: data.zoneId || null,
      flowRateLpm: data.flowRateLpm ?? null,
      pumpCurrentAmps: data.pumpCurrentAmps ?? null,
      linePressureBar: data.linePressureBar ?? null,
      nitrogen: data.nitrogen ?? null,
      phosphorus: data.phosphorus ?? null,
      potassium: data.potassium ?? null,
      sar: data.sar ?? null,
      rsc: data.rsc ?? null,
      chloride: data.chloride ?? null,
      sumpWaterLevelM: data.sumpWaterLevelM ?? null,
      sumpEC: data.sumpEC ?? null,
      drainedVolumeLiters: data.drainedVolumeLiters ?? null,
    },
  })

  readingsIngestedCounter.inc({ source: reading.source || 'MANUAL', quality: reading.qualityStatus || 'VALID' })

  emitToFarm(io, farm.id, 'reading:received', {
    requestId,
    readingId: reading.id,
    farmId: farm.id,
    farmName: farm.farmName,
    soilEC: reading.soilEC,
    groundwaterEC: reading.groundwaterEC,
    source: reading.source,
    qualityStatus: reading.qualityStatus,
    deviceId: reading.deviceId,
    timestamp: reading.timestamp,
  })

  // Phase 9: Do not allow INVALID readings to silently influence risk calculations
  if (qualityStatus === 'INVALID') {
    console.warn(`[Pipeline] Reading ${reading.id} marked INVALID — preserved in DB, skipped risk & AI.`)
    return { reading, riskAssessment: null, duplicate: false }
  }

  // Genuine-data isolation: when processing SENSOR/MANUAL readings, exclude SIMULATOR readings from trend history
  const sourceFilter = reading.source === 'SIMULATOR'
    ? {}
    : { source: { not: 'SIMULATOR' } }

  const recentDesc = await prisma.salinityReading.findMany({
    where: {
      farmId: data.farmId,
      id: { not: reading.id },
      qualityStatus: { not: 'INVALID' },
      ...sourceFilter,
    },
    orderBy: { timestamp: 'desc' },
    take: HISTORY_WINDOW,
  })
  const history = recentDesc.reverse()

  const riskResult = calculateRisk(reading, history, {
    soilTexture: farm.soilTexture,
    season: farm.season,
    currentCrop: farm.currentCrop,
    sar: reading.sar,
    rsc: reading.rsc,
    chloride: reading.chloride,
  })
  console.log(`[Pipeline] Risk for ${farm.farmName}: ${riskResult.riskLevel} (${riskResult.riskScore}) | Trend: ${riskResult.trend} | Confidence: ${riskResult.dataConfidence}`)

  const riskAssessment = await prisma.riskAssessment.create({
    data: {
      farmId: farm.id,
      readingId: reading.id,
      riskLevel: riskResult.riskLevel,
      riskScore: riskResult.riskScore,
      trend: riskResult.trend,
      trendChangePercent: riskResult.trendChangePercent,
      severity: riskResult.severity,
      reasoningSummary: riskResult.reasoningSummary,
    },
  })

  emitToFarm(io, farm.id, 'risk:assessed', {
    requestId,
    farmId: farm.id,
    farmName: farm.farmName,
    riskLevel: riskResult.riskLevel,
    riskScore: riskResult.riskScore,
    trend: riskResult.trend,
    trendChangePercent: riskResult.trendChangePercent,
    reasoningSummary: riskResult.reasoningSummary,
  })

  if (typeof reading.sumpEC === 'number' && typeof reading.drainedVolumeLiters === 'number' && reading.drainedVolumeLiters > 0) {
    const saltRemovedKg = Math.round((reading.sumpEC * 0.64 * reading.drainedVolumeLiters / 1000) * 100) / 100
    await prisma.drainageSaltLog.create({
      data: {
        farmId: farm.id,
        sumpEC: reading.sumpEC,
        drainedVolumeLiters: reading.drainedVolumeLiters,
        saltRemovedKg,
      },
    }).catch(() => {})
  }

  // Regional Saline Plume Early Warning (5 km Haversine) + Predictive Sensor Health
  checkAndBroadcastPlumeAlerts(farm, reading, riskResult, io).catch(() => {})
  if (reading.deviceId) {
    Promise.resolve().then(async () => {
      const dev = await prisma.iotDevice.findUnique({ where: { deviceId: reading.deviceId } })
      const cal = await prisma.deviceCalibration.findFirst({ where: { deviceId: reading.deviceId }, orderBy: { calibratedAt: 'desc' } })
      const issues = evaluateSensorHealth(dev, { ...reading, batteryLevel: data.batteryLevel, signalRssi: data.signalRssi }, history, cal)
      const activeIssueTypes = new Set(issues.map(i => i.issueType))
      for (const issue of issues) {
        const existing = await prisma.sensorMaintenanceAlert.findFirst({
          where: { farmId: farm.id, deviceId: issue.deviceId, issueType: issue.issueType, resolved: false },
        })
        if (!existing) {
          const createdAlert = await prisma.sensorMaintenanceAlert.create({
            data: { farmId: farm.id, ...issue },
          })
          emitToFarm(io, farm.id, 'sensor_health:alert', { farmId: farm.id, alert: createdAlert })
        }
      }
      // Auto-resolve cleared sensor health alerts once condition clears
      const openAlerts = await prisma.sensorMaintenanceAlert.findMany({
        where: { farmId: farm.id, deviceId: reading.deviceId, resolved: false },
      })
      for (const open of openAlerts) {
        if (!activeIssueTypes.has(open.issueType)) {
          const resolved = await prisma.sensorMaintenanceAlert.update({
            where: { id: open.id },
            data: { resolved: true, resolvedAt: new Date() },
          })
          emitToFarm(io, farm.id, 'sensor_health:resolved', { farmId: farm.id, alert: resolved })
        }
      }
    }).catch(() => {})
  }

  trackOrchestration(
    new Promise((resolve) => {
      setImmediate(async () => {
        try {
          await orchestrate({
            farm,
            reading,
            riskResult,
            riskAssessmentId: riskAssessment.id,
            history,
            io,
            language: data.language || farm.user?.preferredLanguage || 'en',
          })
        } catch (err) {
          console.error('[Pipeline] Orchestration error:', err.message)
        } finally {
          resolve()
        }
      })
    })
  )

  return { reading, riskAssessment, duplicate: false }
}

function emitEvent(io, event, data) {
  if (!io) return
  if (data?.farmId) emitToFarm(io, data.farmId, event, data)
}
