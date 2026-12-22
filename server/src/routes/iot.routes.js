/**
 * Salinity Shield AI — IoT Device, Calibration & Telemetry Routes
 */

import prisma from '../db/client.js'
import { iotDeviceSchema } from '../validation/schemas.js'
import {
  registerIotDevice,
  rotateDeviceKey,
  ingestDeviceTelemetry,
  recordDeviceHeartbeat,
  recordCalibration,
  computeDeviceOnlineStatus,
} from '../iot/iotService.js'
import { SENSOR_REGISTRY, DEVICE_TYPES, SUPPORTED_PROTOCOLS, TELEMETRY_CONTRACT_VERSION } from '../iot/sensorRegistry.js'
import { getMqttStatus, getMqttHealth, publishDeviceConfig } from '../iot/mqttAdapter.js'
import { handleLorawanUplink } from '../iot/lorawanAdapter.js'
import { authenticate, canAccessFarm, requireRole } from '../auth/authService.js'
import { rateLimit } from '../security/rateLimiter.js'

export async function iotRoutes(fastify) {
  const telemetryLimiter = rateLimit({ windowMs: 60_000, max: 120, keyPrefix: 'iot' })

  fastify.get('/api/iot/status', { preHandler: authenticate({ strict: true }) }, async () => ({
    mqtt: getMqttStatus(),
    httpIngestionEndpoint: '/api/iot/telemetry',
    lorawanWebhookEndpoint: '/api/iot/lorawan/uplink',
    telemetryContractVersion: TELEMETRY_CONTRACT_VERSION,
  }))

  fastify.get('/api/iot/mqtt-health', { preHandler: authenticate() }, async () => {
    return getMqttHealth()
  })

  fastify.get('/api/iot/sensor-registry', async () => ({
    telemetryContractVersion: TELEMETRY_CONTRACT_VERSION,
    protocols: SUPPORTED_PROTOCOLS,
    deviceTypes: DEVICE_TYPES,
    sensors: SENSOR_REGISTRY,
  }))

  // List all authorized IoT devices across farms (for IoT Devices UI)
  fastify.get('/api/iot/devices', { preHandler: authenticate() }, async (req) => {
    const where = req.user?.role === 'FARMER' ? { farm: { userId: req.user.sub } } : {}
    const devices = await prisma.iotDevice.findMany({
      where,
      include: {
        farm: { select: { id: true, farmName: true, district: true } },
        calibrations: { orderBy: { calibratedAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    })
    return devices.map(d => ({
      id: d.id,
      deviceId: d.deviceId,
      farmId: d.farmId,
      farm: d.farm,
      name: d.name,
      deviceType: d.deviceType,
      protocol: d.protocol,
      sensorType: d.sensorType,
      supportedSensors: d.supportedSensors ? JSON.parse(d.supportedSensors) : [],
      firmwareVersion: d.firmwareVersion,
      status: d.status,
      computedStatus: computeDeviceOnlineStatus(d),
      batteryLevel: d.batteryLevel,
      signalRssi: d.signalRssi,
      failureCount: d.failureCount,
      lastHeartbeatAt: d.lastHeartbeatAt,
      lastSeenAt: d.lastSeenAt,
      latestCalibration: d.calibrations?.[0] || null,
      createdAt: d.createdAt,
    }))
  })

  fastify.get('/api/farms/:id/devices', { preHandler: authenticate() }, async (req, reply) => {
    const farm = await prisma.farm.findUnique({ where: { id: req.params.id } })
    if (!farm) return reply.code(404).send({ error: 'Farm not found' })
    if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const devices = await prisma.iotDevice.findMany({
      where: { farmId: req.params.id },
      include: { calibrations: { orderBy: { calibratedAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    })
    return devices.map(d => ({
      id: d.id,
      deviceId: d.deviceId,
      farmId: d.farmId,
      name: d.name,
      deviceType: d.deviceType,
      protocol: d.protocol,
      sensorType: d.sensorType,
      firmwareVersion: d.firmwareVersion,
      status: d.status,
      computedStatus: computeDeviceOnlineStatus(d),
      batteryLevel: d.batteryLevel,
      signalRssi: d.signalRssi,
      lastHeartbeatAt: d.lastHeartbeatAt,
      lastSeenAt: d.lastSeenAt,
      latestCalibration: d.calibrations?.[0] || null,
      createdAt: d.createdAt,
    }))
  })

  fastify.post('/api/iot/devices', { preHandler: authenticate() }, async (req, reply) => {
    const parsed = iotDeviceSchema.safeParse(req.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Validation failed', details: parsed.error.issues })
    }
    try {
      const farm = await prisma.farm.findUnique({ where: { id: parsed.data.farmId } })
      if (!farm) return reply.code(404).send({ error: 'Farm not found' })
      if (!canAccessFarm(farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

      const { device, apiKey } = await registerIotDevice({
        ...parsed.data,
        deviceType: req.body?.deviceType,
        protocol: req.body?.protocol,
        supportedSensors: req.body?.supportedSensors,
        firmwareVersion: req.body?.firmwareVersion,
      })

      return reply.code(201).send({
        device: {
          id: device.id,
          deviceId: device.deviceId,
          farmId: device.farmId,
          name: device.name,
          deviceType: device.deviceType,
          protocol: device.protocol,
          sensorType: device.sensorType,
          status: device.status,
        },
        apiKey,
        configBundle: {
          telemetryEndpoint: '/api/iot/telemetry',
          heartbeatEndpoint: `/api/iot/devices/${device.deviceId}/heartbeat`,
          mqttTopic: `salinity-shield/devices/${device.deviceId}/telemetry`,
          headerName: 'x-device-key',
        },
        note: 'Store this device API key securely; it will not be shown again.',
      })
    } catch (err) {
      if (err.code === 'P2002') return reply.code(409).send({ error: 'Device ID already registered' })
      return reply.code(err.message.includes('not found') ? 404 : 500).send({ error: err.message })
    }
  })

  fastify.post('/api/iot/devices/:deviceId/rotate-key', { preHandler: authenticate() }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    const rotated = await rotateDeviceKey(req.params.deviceId)
    return { ...rotated, note: 'Previous device API key is now invalid.' }
  })

  fastify.put('/api/iot/devices/:deviceId/revoke', { preHandler: authenticate() }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    return prisma.iotDevice.update({
      where: { deviceId: req.params.deviceId },
      data: { status: 'REVOKED' },
      select: { id: true, deviceId: true, status: true },
    })
  })

  // ADMIN-only: reset persisted LoRaWAN frame counter (e.g. after hardware rejoin/OTAA reset)
  fastify.put('/api/iot/devices/:deviceId/reset-frame-counter', { preHandler: [authenticate(), requireRole('ADMIN')] }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })

    const updated = await prisma.iotDevice.update({
      where: { id: existing.id },
      data: { lastFrameCounter: null },
      select: { id: true, deviceId: true, farmId: true, lastFrameCounter: true },
    })

    await prisma.auditLog.create({
      data: {
        userId: req.user?.sub || null,
        farmId: existing.farmId,
        action: 'LORAWAN_FRAME_COUNTER_RESET',
        detail: {
          deviceId: existing.deviceId,
          previousFrameCounter: existing.lastFrameCounter,
        },
      },
    })

    return { ok: true, device: updated }
  })

  fastify.put('/api/iot/devices/:deviceId/status', { preHandler: authenticate() }, async (req, reply) => {
    const status = req.body?.status
    if (!['ACTIVE', 'DISABLED', 'OFFLINE', 'PENDING', 'PENDING_APPROVAL'].includes(status)) {
      return reply.code(400).send({ error: 'Invalid status' })
    }
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const updated = await prisma.iotDevice.update({
      where: { deviceId: req.params.deviceId },
      data: { status },
      select: { id: true, deviceId: true, status: true, apiKeyHash: true },
    })
    let provisionedKey = null
    if (status === 'ACTIVE' && !updated.apiKeyHash) {
      const rot = await rotateDeviceKey(req.params.deviceId)
      provisionedKey = rot.apiKey
    }
    return {
      id: updated.id,
      deviceId: updated.deviceId,
      status: updated.status,
      ...(provisionedKey ? { apiKey: provisionedKey } : {}),
    }
  })

  fastify.get('/api/iot/devices/:deviceId/config', { preHandler: authenticate() }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })
    return {
      deviceId: existing.deviceId,
      samplingIntervalSeconds: existing.samplingIntervalSeconds,
      ecThresholdHigh: existing.ecThresholdHigh,
      ecThresholdCritical: existing.ecThresholdCritical,
      batteryLowThreshold: existing.batteryLowThreshold,
      maxPumpOnSeconds: existing.maxPumpOnSeconds,
    }
  })

  fastify.put('/api/iot/devices/:deviceId/config', { preHandler: [authenticate(), requireRole('ADMIN')] }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    const b = req.body || {}
    const nextConfig = {
      ...(Number.isInteger(b.samplingIntervalSeconds) && b.samplingIntervalSeconds >= 5 ? { samplingIntervalSeconds: b.samplingIntervalSeconds } : {}),
      ...(typeof b.ecThresholdHigh === 'number' && b.ecThresholdHigh > 0 ? { ecThresholdHigh: b.ecThresholdHigh } : {}),
      ...(typeof b.ecThresholdCritical === 'number' && b.ecThresholdCritical > 0 ? { ecThresholdCritical: b.ecThresholdCritical } : {}),
      ...(typeof b.batteryLowThreshold === 'number' && b.batteryLowThreshold >= 0 ? { batteryLowThreshold: b.batteryLowThreshold } : {}),
      ...(Number.isInteger(b.maxPumpOnSeconds) && b.maxPumpOnSeconds > 0 && b.maxPumpOnSeconds <= 1800 ? { maxPumpOnSeconds: b.maxPumpOnSeconds } : {}),
    }
    const updated = await prisma.iotDevice.update({
      where: { deviceId: req.params.deviceId },
      data: nextConfig,
      select: {
        deviceId: true,
        samplingIntervalSeconds: true,
        ecThresholdHigh: true,
        ecThresholdCritical: true,
        batteryLowThreshold: true,
        maxPumpOnSeconds: true,
      },
    })
    const mqttPush = await publishDeviceConfig(req.params.deviceId, updated)
    return { config: updated, mqttPush }
  })

  fastify.get('/api/iot/devices/:deviceId/calibrations', { preHandler: authenticate() }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    return prisma.deviceCalibration.findMany({
      where: { deviceId: req.params.deviceId },
      orderBy: { calibratedAt: 'desc' },
      take: 20,
    })
  })

  fastify.post('/api/iot/devices/:deviceId/calibrations', { preHandler: authenticate() }, async (req, reply) => {
    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: req.params.deviceId }, include: { farm: true } })
    if (!existing) return reply.code(404).send({ error: 'Device not found' })
    if (!canAccessFarm(existing.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const { sensorField, method, referenceStandard, result, nextReviewAt, operatorName, notes } = req.body || {}
    if (!sensorField || !method || !referenceStandard || !['PASS', 'ADJUSTED', 'FAIL'].includes(result) || !operatorName) {
      return reply.code(400).send({ error: 'sensorField, method, referenceStandard, result (PASS|ADJUSTED|FAIL), and operatorName are required' })
    }

    const cal = await recordCalibration(req.params.deviceId, { sensorField, method, referenceStandard, result, nextReviewAt, operatorName, notes })
    return reply.code(201).send(cal)
  })

  fastify.post('/api/iot/devices/:deviceId/heartbeat', { preHandler: telemetryLimiter }, async (req, reply) => {
    const apiKey = req.headers['x-device-key'] || req.body?.apiKey
    const res = await recordDeviceHeartbeat({
      deviceId: req.params.deviceId,
      apiKey,
      batteryLevel: req.body?.batteryLevel,
      signalRssi: req.body?.signalRssi,
    })
    if (!res.ok) return reply.code(res.status).send({ error: res.error })
    return res
  })

  fastify.post('/api/iot/telemetry', { preHandler: telemetryLimiter }, async (req, reply) => {
    const apiKey = req.headers['x-device-key'] || req.body?.apiKey
    const deviceId = req.body?.deviceId
    if (!deviceId) return reply.code(400).send({ error: 'deviceId is required' })

    const res = await ingestDeviceTelemetry({
      deviceId,
      apiKey,
      payload: req.body,
      io: fastify.io,
    })
    if (!res.ok && res.status !== 422) {
      return reply.code(res.status).send({ error: res.error, details: res.details })
    }
    return reply.code(res.status).send(res)
  })

  fastify.post('/api/iot/lorawan/uplink', { preHandler: telemetryLimiter }, async (req, reply) => {
    const secret = req.headers['x-lorawan-secret'] || (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    const res = await handleLorawanUplink({ body: req.body, webhookSecret: secret, io: fastify.io })
    if (!res.ok && res.status !== 422 && res.status !== 200) {
      return reply.code(res.status).send({ error: res.error, details: res.details })
    }
    return reply.code(res.status).send(res)
  })
}
