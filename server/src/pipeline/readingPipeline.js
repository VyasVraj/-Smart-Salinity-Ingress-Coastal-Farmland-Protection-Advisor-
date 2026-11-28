/**
 * Salinity Shield AI — Reading Processing Pipeline
 *
 * - Preserves raw measurement values and provenance metadata
 * - Enforces data-quality gating (INVALID readings stored for audit, excluded from risk/AI)
 * - Keeps SIMULATOR data isolated from genuine SENSOR trend calculations
 */

import prisma from '../db/client.js'
import { calculateRisk } from '../engine/riskEngine.js'
import { orchestrate } from '../ai/orchestrator.js'

const HISTORY_WINDOW = 10

export async function processReading(data, io) {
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

  const reading = await prisma.salinityReading.create({
    data: {
      farmId: data.farmId,
      deviceId: data.deviceId || null,
      soilEC: data.soilEC,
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
    },
  })

  emitEvent(io, 'reading:received', {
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

  const riskResult = calculateRisk(reading, history)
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

  emitEvent(io, 'risk:assessed', {
    farmId: farm.id,
    farmName: farm.farmName,
    riskLevel: riskResult.riskLevel,
    riskScore: riskResult.riskScore,
    trend: riskResult.trend,
    trendChangePercent: riskResult.trendChangePercent,
    reasoningSummary: riskResult.reasoningSummary,
  })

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
    }
  })

  return { reading, riskAssessment, duplicate: false }
}

function emitEvent(io, event, data) {
  if (!io) return
  io.emit(event, data)
}
