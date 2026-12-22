/**
 * Salinity Shield AI — IoT Device, Calibration & Telemetry Ingestion Service
 *
 * Supports HTTP, MQTT, and LoRaWAN/ChirpStack adapters through one unified pipeline.
 * - Per-device SHA-256 hashed API keys + key rotation + revocation
 * - Common telemetry contract (v1.0 nested measurements + flat legacy compatibility)
 * - Data quality classification: VALID | SUSPECT | INVALID | UNCALIBRATED | STALE | DUPLICATE
 * - Raw payload preservation (never silently mutates measured values)
 */

import crypto from 'node:crypto'
import prisma from '../db/client.js'
import { processReading } from '../pipeline/readingPipeline.js'
import { emitToFarm } from '../realtime/socketRooms.js'
import { SENSOR_REGISTRY } from './sensorRegistry.js'

const OFFLINE_THRESHOLD_MS = parseInt(process.env.DEVICE_OFFLINE_THRESHOLD_MS || String(15 * 60_000), 10)
const STALE_READING_MS = parseInt(process.env.STALE_READING_THRESHOLD_MS || String(24 * 3600_000), 10)

export function hashDeviceKey(rawKey) {
  return crypto.createHash('sha256').update(String(rawKey)).digest('hex')
}

export function computeDeviceOnlineStatus(device) {
  if (!device) return 'UNKNOWN'
  if (device.status === 'REVOKED' || device.status === 'DISABLED' || device.status === 'PENDING') {
    return device.status
  }
  const lastPing = device.lastHeartbeatAt || device.lastSeenAt
  if (!lastPing) return 'PENDING'
  return (Date.now() - new Date(lastPing).getTime()) > OFFLINE_THRESHOLD_MS ? 'OFFLINE' : 'ACTIVE'
}

export async function registerIotDevice({
  deviceId,
  farmId,
  name,
  deviceType = 'ESP32_LORAWAN',
  protocol = 'HTTP',
  sensorType = 'SOIL_GW_EC_TDS',
  supportedSensors = ['soilEC', 'groundwaterEC', 'tds', 'soilPH', 'moisture', 'waterLevel'],
  firmwareVersion,
  calibrationMeta,
}) {
  const farm = await prisma.farm.findUnique({ where: { id: farmId } })
  if (!farm) throw new Error(`Farm not found: ${farmId}`)

  const rawApiKey = `ss_dev_${crypto.randomBytes(24).toString('hex')}`
  const device = await prisma.iotDevice.create({
    data: {
      deviceId,
      farmId,
      name,
      deviceType,
      protocol,
      sensorType,
      supportedSensors: JSON.stringify(supportedSensors),
      firmwareVersion: firmwareVersion || null,
      calibrationMeta: calibrationMeta || null,
      apiKeyHash: hashDeviceKey(rawApiKey),
      status: 'PENDING',
    },
  })

  return { device, apiKey: rawApiKey }
}

export async function rotateDeviceKey(deviceId) {
  const rawApiKey = `ss_dev_${crypto.randomBytes(24).toString('hex')}`
  const device = await prisma.iotDevice.update({
    where: { deviceId },
    data: { apiKeyHash: hashDeviceKey(rawApiKey) },
    select: { id: true, deviceId: true, farmId: true, status: true },
  })
  return { device, apiKey: rawApiKey }
}

/**
 * Normalize either v1.0 { measurements: { soilEC: { value, unit } } } or flat { soilEC: 4.2 }
 */
export function normalizeTelemetryPayload(payload = {}) {
  const m = payload.measurements && typeof payload.measurements === 'object' ? payload.measurements : null
  const pick = (key) => {
    if (m && m[key] !== undefined) {
      return typeof m[key] === 'object' && m[key] !== null ? m[key].value : m[key]
    }
    return payload[key]
  }

  return {
    deviceId: payload.deviceId,
    farmId: payload.farmId,
    messageId: payload.messageId || null,
    sequenceNumber: typeof payload.sequenceNumber === 'number' ? payload.sequenceNumber : null,
    timestamp: payload.timestamp || null,
    soilEC: pick('soilEC'),
    groundwaterEC: pick('groundwaterEC'),
    tds: pick('tds'),
    soilPH: pick('soilPH') ?? 7.0,
    moisture: pick('moisture') ?? 40.0,
    waterLevel: pick('waterLevel') ?? 5.0,
    isTdsDerived: Boolean(payload.isTdsDerived),
    batteryLevel: typeof payload.batteryLevel === 'number' ? payload.batteryLevel : undefined,
    signalRssi: typeof payload.signalRssi === 'number' ? payload.signalRssi : undefined,
  }
}

export function validateTelemetryPayload(rawPayload, latestCalibration = null) {
  const d = normalizeTelemetryPayload(rawPayload)
  const flags = []
  let qualityStatus = 'VALID'

  // Required numeric fields
  for (const field of ['soilEC', 'groundwaterEC', 'tds']) {
    if (typeof d[field] !== 'number' || Number.isNaN(d[field]) || !Number.isFinite(d[field])) {
      flags.push(`INVALID_${field.toUpperCase()}_TYPE`)
      qualityStatus = 'INVALID'
    }
  }

  // Bounds check against SENSOR_REGISTRY
  for (const [field, spec] of Object.entries(SENSOR_REGISTRY)) {
    const val = d[field]
    if (typeof val !== 'number' || Number.isNaN(val)) continue
    if (val < spec.min || val > spec.max) {
      flags.push(`OUT_OF_RANGE_${field.toUpperCase()}`)
      qualityStatus = 'INVALID'
    } else if ((spec.outlierHigh && val > spec.outlierHigh) || (spec.outlierLow && val < spec.outlierLow)) {
      flags.push(`OUTLIER_${field.toUpperCase()}`)
      if (qualityStatus === 'VALID') qualityStatus = 'SUSPECT'
    }
  }

  // Timestamp checks
  let parsedTs = new Date()
  if (d.timestamp) {
    parsedTs = new Date(d.timestamp)
    if (Number.isNaN(parsedTs.getTime())) {
      flags.push('INVALID_TIMESTAMP')
      return { valid: false, qualityStatus: 'INVALID', flags, data: d, parsedTs: null }
    }
    if (parsedTs.getTime() > Date.now() + 3600_000) {
      flags.push('FUTURE_TIMESTAMP')
      return { valid: false, qualityStatus: 'INVALID', flags, data: d, parsedTs }
    }
    if (Date.now() - parsedTs.getTime() > STALE_READING_MS) {
      flags.push('STALE_TIMESTAMP')
      if (qualityStatus === 'VALID') qualityStatus = 'STALE'
    }
  }

  // Calibration status check
  if (!latestCalibration || latestCalibration.result === 'FAIL' ||
      (latestCalibration.nextReviewAt && new Date(latestCalibration.nextReviewAt).getTime() < Date.now())) {
    flags.push('UNCALIBRATED_SENSOR')
    if (qualityStatus === 'VALID') qualityStatus = 'UNCALIBRATED'
  }

  if (d.isTdsDerived) {
    flags.push('TDS_DERIVED_FROM_EC')
  }

  return {
    valid: qualityStatus !== 'INVALID',
    qualityStatus,
    flags,
    data: d,
    parsedTs,
    calibrationRef: latestCalibration?.id || null,
  }
}

export async function recordDeviceHeartbeat({ deviceId, apiKey, batteryLevel, signalRssi }) {
  const device = await prisma.iotDevice.findUnique({ where: { deviceId } })
  if (!device) return { ok: false, status: 404, error: `Unknown device: ${deviceId}` }
  if (device.status === 'REVOKED' || device.status === 'DISABLED') {
    return { ok: false, status: 403, error: `Device is ${device.status}` }
  }
  if (!apiKey || hashDeviceKey(apiKey) !== device.apiKeyHash) {
    return { ok: false, status: 401, error: 'Invalid device API key' }
  }

  const now = new Date()
  const updated = await prisma.iotDevice.update({
    where: { id: device.id },
    data: {
      status: 'ACTIVE',
      lastHeartbeatAt: now,
      lastSeenAt: now,
      batteryLevel: typeof batteryLevel === 'number' ? batteryLevel : device.batteryLevel,
      signalRssi: typeof signalRssi === 'number' ? signalRssi : device.signalRssi,
    },
    select: { id: true, deviceId: true, status: true, lastHeartbeatAt: true, batteryLevel: true, signalRssi: true },
  })
  return { ok: true, status: 200, device: updated }
}

export async function recordCalibration(deviceId, payload) {
  const device = await prisma.iotDevice.findUnique({ where: { deviceId } })
  if (!device) return null
  return prisma.deviceCalibration.create({
    data: {
      deviceId,
      sensorField: payload.sensorField,
      method: payload.method,
      referenceStandard: payload.referenceStandard,
      result: payload.result,
      nextReviewAt: payload.nextReviewAt ? new Date(payload.nextReviewAt) : null,
      operatorName: payload.operatorName,
      notes: payload.notes || null,
    },
  })
}

export async function ingestDeviceTelemetry({ deviceId, apiKey, skipApiKeyCheck = false, protocol = 'HTTP', payload, io }) {
  const device = await prisma.iotDevice.findUnique({
    where: { deviceId },
    include: { calibrations: { orderBy: { calibratedAt: 'desc' }, take: 1 } },
  })
  if (!device) {
    // Auto-discovery on first telemetry: create PENDING_APPROVAL record without API key
    const targetFarm = payload?.farmId
      ? await prisma.farm.findUnique({ where: { id: payload.farmId } })
      : await prisma.farm.findFirst({ orderBy: { createdAt: 'asc' } })
    if (!targetFarm) return { ok: false, status: 404, error: `Unknown device: ${deviceId}` }

    const discovered = await prisma.iotDevice.create({
      data: {
        deviceId,
        farmId: targetFarm.id,
        name: payload?.name || `Auto-Discovered (${deviceId})`,
        protocol: String(protocol || 'MQTT').toUpperCase(),
        apiKeyHash: null,
        status: 'PENDING_APPROVAL',
      },
    })
    await prisma.auditLog.create({
      data: {
        farmId: targetFarm.id,
        action: 'DEVICE_AUTO_DISCOVERED',
        detail: { deviceId, protocol: discovered.protocol },
      },
    }).catch(() => {})
    emitToFarm(io, targetFarm.id, 'device:discovered', {
      deviceId,
      farmId: targetFarm.id,
      protocol: discovered.protocol,
      status: 'PENDING_APPROVAL',
      timestamp: new Date().toISOString(),
    })
    return {
      ok: false,
      status: 202,
      discovered: true,
      deviceStatus: 'PENDING_APPROVAL',
      error: `Device ${deviceId} auto-discovered as PENDING_APPROVAL; admin must approve and provision key.`,
    }
  }

  if (device.status === 'REVOKED' || device.status === 'DISABLED' || device.status === 'PENDING_APPROVAL') {
    return { ok: false, status: 403, deviceStatus: device.status, error: `Device is ${device.status}` }
  }

  if (!skipApiKeyCheck && (!apiKey || !device.apiKeyHash || hashDeviceKey(apiKey) !== device.apiKeyHash)) {
    await prisma.iotDevice.update({ where: { id: device.id }, data: { failureCount: { increment: 1 } } }).catch(() => {})
    return { ok: false, status: 401, error: 'Invalid device API key' }
  }

  if (payload?.farmId && payload.farmId !== device.farmId) {
    return { ok: false, status: 403, error: 'Device is not authorized for the specified farmId' }
  }

  // Batched offline ring-buffer sync support
  const batchItems = Array.isArray(payload) ? payload : (Array.isArray(payload?.readings) ? payload.readings : null)
  if (batchItems) {
    let processed = 0
    let duplicates = 0
    let failed = 0
    const results = []
    for (const item of batchItems.slice(0, 50)) {
      const single = await ingestDeviceTelemetry({
        deviceId,
        apiKey,
        skipApiKeyCheck: true,
        protocol,
        payload: { ...item, deviceId, farmId: device.farmId },
        io,
      })
      results.push(single)
      if (single.ok) {
        if (single.duplicate) duplicates++
        else processed++
      } else {
        failed++
      }
    }
    return { ok: true, status: 202, batch: true, total: batchItems.length, processed, duplicates, failed, results }
  }

  const latestCal = device.calibrations?.[0] || null
  const check = validateTelemetryPayload({ ...payload, deviceId }, latestCal)

  if (!check.parsedTs) {
    await prisma.iotDevice.update({ where: { id: device.id }, data: { failureCount: { increment: 1 } } }).catch(() => {})
    return { ok: false, status: 400, error: 'Invalid telemetry timestamp', details: check.flags }
  }

  const d = check.data
  const now = new Date()
  await prisma.iotDevice.update({
    where: { id: device.id },
    data: {
      status: 'ACTIVE',
      lastSeenAt: now,
      lastHeartbeatAt: now,
      batteryLevel: d.batteryLevel ?? device.batteryLevel,
      signalRssi: d.signalRssi ?? device.signalRssi,
    },
  })

  // Preserve raw reading even if INVALID/SUSPECT, but pipeline skips risk calculation for INVALID
  const result = await processReading({
    farmId: device.farmId,
    deviceId: device.deviceId,
    soilEC: typeof d.soilEC === 'number' ? d.soilEC : 0,
    groundwaterEC: typeof d.groundwaterEC === 'number' ? d.groundwaterEC : 0,
    tds: typeof d.tds === 'number' ? d.tds : 0,
    soilPH: typeof d.soilPH === 'number' ? d.soilPH : 7.0,
    moisture: typeof d.moisture === 'number' ? d.moisture : 40.0,
    waterLevel: typeof d.waterLevel === 'number' ? d.waterLevel : 5.0,
    source: 'SENSOR',
    timestamp: check.parsedTs.toISOString(),
    qualityStatus: check.qualityStatus,
    validationFlags: check.flags,
    calibrationRef: check.calibrationRef,
    sequenceNumber: d.sequenceNumber,
    messageId: d.messageId,
    isTdsDerived: d.isTdsDerived,
    rawPayload: JSON.stringify(payload).slice(0, 4000),
  }, io)

  emitToFarm(io, device.farmId, 'device:status', {
    deviceId: device.deviceId,
    farmId: device.farmId,
    status: 'ACTIVE',
    lastSeenAt: now,
    batteryLevel: d.batteryLevel ?? device.batteryLevel,
    signalRssi: d.signalRssi ?? device.signalRssi,
  })

  return {
    ok: check.valid,
    status: result.duplicate ? 200 : check.valid ? 201 : 422,
    duplicate: result.duplicate,
    qualityStatus: result.duplicate ? 'DUPLICATE' : check.qualityStatus,
    validationFlags: check.flags,
    reading: result.reading,
    riskAssessment: result.riskAssessment,
  }
}

/**
 * Anti-False-Trigger Verification Gate before any FULL_AUTO actuation.
 * Returns { passed: boolean, downgradeToApprove: boolean, flags: string[] }.
 */
export function verifyForAutonomousActuation(reading, recentReadings = [], calibration = null) {
  const flags = []
  if (!reading) {
    return { passed: false, downgradeToApprove: true, flags: ['MISSING_READING'] }
  }

  // 1. Calibration / Quality Gate
  const qStatus = reading.qualityStatus || 'VALID'
  if (['INVALID', 'UNCALIBRATED', 'STALE', 'SUSPECT'].includes(qStatus)) {
    flags.push(`QUALITY_${qStatus}`)
  }
  if (calibration) {
    if (calibration.result === 'FAIL') flags.push('CALIBRATION_FAILED')
    if (calibration.nextReviewAt && new Date(calibration.nextReviewAt).getTime() < Date.now()) {
      flags.push('CALIBRATION_EXPIRED')
    }
  }

  // 2. TDS / EC Ratio Consistency ([500, 800] ppm per dS/m)
  const refEC = reading.groundwaterEC > 0.5 ? reading.groundwaterEC : reading.soilEC
  if (refEC > 0.5 && reading.tds > 0) {
    const ratio = reading.tds / refEC
    if (ratio < 500 || ratio > 800) {
      flags.push('SENSOR_TDS_EC_MISMATCH')
    }
  }

  // 3. Flatline Detection (last 6 consecutive readings identical soilEC & groundwaterEC)
  const combined = [...recentReadings.filter(r => r.id !== reading.id), reading]
  const lastSix = combined.slice(-6)
  if (lastSix.length >= 6) {
    const firstSoil = lastSix[0].soilEC
    const firstGw = lastSix[0].groundwaterEC
    const allIdentical = lastSix.every(r => r.soilEC === firstSoil && r.groundwaterEC === firstGw)
    if (allIdentical) {
      flags.push('SENSOR_FLATLINE_SUSPECT')
    }
  }

  // 4. 2-of-2 Confirmation (prevent single-spike false actuation)
  const prior = recentReadings.filter(r => r.id !== reading.id).slice(-1)[0]
  const isCurrentHigh = reading.groundwaterEC >= 2.25 || reading.soilEC >= 4.0
  const isPriorHigh = prior && (prior.groundwaterEC >= 2.25 || prior.soilEC >= 4.0)
  if (isCurrentHigh && !isPriorHigh) {
    flags.push('SINGLE_SPIKE_UNCONFIRMED')
  }

  const passed = flags.length === 0
  return {
    passed,
    downgradeToApprove: !passed,
    flags,
  }
}

/**
 * Predictive Sensor Maintenance & Calibration Health Evaluator
 * Checks battery < 20%, RSSI < -105 dBm, TDS/EC drift, flatline, and calibration due within 7 days.
 */
export function evaluateSensorHealth(device, reading, recentReadings = [], calibration = null) {
  const issues = []
  const devId = device?.deviceId || reading?.deviceId || 'unknown-node'

  const battery = device?.batteryLevel ?? reading?.batteryLevel
  if (typeof battery === 'number' && battery < 20) {
    issues.push({
      deviceId: devId,
      issueType: 'BATTERY_LOW',
      severity: battery < 10 ? 'CRITICAL' : 'HIGH',
      checklist: [
        `Replace or recharge LiFePO4 battery pack (current: ${battery}%)`,
        'Check solar panel MPPT charge controller terminals for salt corrosion',
      ],
    })
  }

  const rssi = device?.signalRssi ?? reading?.signalRssi
  if (typeof rssi === 'number' && rssi < -105) {
    issues.push({
      deviceId: devId,
      issueType: 'RSSI_WEAK',
      severity: 'MEDIUM',
      checklist: [
        `Inspect LoRa/Wi-Fi antenna alignment (RSSI: ${rssi} dBm)`,
        'Elevate mast above crop canopy and check coaxial connector seal',
      ],
    })
  }

  if (reading) {
    const refEC = reading.groundwaterEC > 0.5 ? reading.groundwaterEC : reading.soilEC
    if (refEC > 0.5 && reading.tds > 0) {
      const ratio = reading.tds / refEC
      if (ratio < 500 || ratio > 800) {
        issues.push({
          deviceId: devId,
          issueType: 'TDS_EC_DRIFT',
          severity: 'HIGH',
          checklist: [
            `TDS/EC ratio (${Math.round(ratio)}) drifted outside 500–800 ppm/(dS/m)`,
            'Clean platinum/graphite EC electrodes with distilled water & mild vinegar',
            'Re-calibrate against 1.413 dS/m (1413 µS/cm) KCl standard solution',
          ],
        })
      }
    }

    const combined = [...recentReadings.filter(r => r.id !== reading.id), reading].slice(-6)
    if (combined.length >= 6) {
      const firstSoil = combined[0].soilEC
      const firstGw = combined[0].groundwaterEC
      if (combined.every(r => r.soilEC === firstSoil && r.groundwaterEC === firstGw)) {
        issues.push({
          deviceId: devId,
          issueType: 'FLATLINE',
          severity: 'HIGH',
          checklist: [
            '6 consecutive identical readings detected — check RS485/Modbus probe wiring',
            'Verify probe is submerged in moist root zone / piezometer well',
          ],
        })
      }
    }
  }

  if (calibration?.nextReviewAt) {
    const daysLeft = (new Date(calibration.nextReviewAt).getTime() - Date.now()) / 86400000
    if (daysLeft <= 7) {
      issues.push({
        deviceId: devId,
        issueType: 'CALIBRATION_DUE',
        severity: daysLeft < 0 ? 'HIGH' : 'MEDIUM',
        checklist: [
          daysLeft < 0
            ? `Calibration expired ${Math.abs(Math.round(daysLeft))} day(s) ago`
            : `Calibration due within ${Math.max(0, Math.round(daysLeft))} day(s)`,
          'Perform 2-point pH (4.0 / 7.0) and EC (1.413 / 12.88 dS/m) calibration',
        ],
      })
    }
  }

  return issues
}
