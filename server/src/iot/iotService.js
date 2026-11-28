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

export async function ingestDeviceTelemetry({ deviceId, apiKey, skipApiKeyCheck = false, payload, io }) {
  const device = await prisma.iotDevice.findUnique({
    where: { deviceId },
    include: { calibrations: { orderBy: { calibratedAt: 'desc' }, take: 1 } },
  })
  if (!device) return { ok: false, status: 404, error: `Unknown device: ${deviceId}` }
  if (device.status === 'REVOKED' || device.status === 'DISABLED') {
    return { ok: false, status: 403, error: `Device is ${device.status}` }
  }

  if (!skipApiKeyCheck && (!apiKey || hashDeviceKey(apiKey) !== device.apiKeyHash)) {
    await prisma.iotDevice.update({ where: { id: device.id }, data: { failureCount: { increment: 1 } } }).catch(() => {})
    return { ok: false, status: 401, error: 'Invalid device API key' }
  }

  if (payload?.farmId && payload.farmId !== device.farmId) {
    return { ok: false, status: 403, error: 'Device is not authorized for the specified farmId' }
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

  if (io) {
    io.emit('device:status', {
      deviceId: device.deviceId,
      farmId: device.farmId,
      status: 'ACTIVE',
      lastSeenAt: now,
      batteryLevel: d.batteryLevel ?? device.batteryLevel,
      signalRssi: d.signalRssi ?? device.signalRssi,
    })
  }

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
