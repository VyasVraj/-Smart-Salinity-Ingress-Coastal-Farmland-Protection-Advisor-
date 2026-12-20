/**
 * Salinity Shield AI — Safe Demo Environment & Virtual Simulator Device Routes
 *
 * Strictly scoped to designated demo farms and virtual SIMULATOR devices.
 * Never deletes real/non-demo farms, SENSOR/MANUAL readings, physical devices, or users.
 */

import crypto from 'node:crypto'
import prisma from '../db/client.js'
import { authenticate, canAccessFarm, requireRole } from '../auth/authService.js'
import { calculateRisk } from '../engine/riskEngine.js'

export const DEMO_FARMS_SPEC = [
  {
    farmName: 'Coastal Farm — Bhavnagar A',
    farmerName: 'Ramesh Patel',
    district: 'Bhavnagar',
    location: 'Mahuva Taluka, Bhavnagar',
    landArea: 4.5,
    currentCrop: 'Cotton',
    soilType: 'Black Cotton Soil (Vertisol)',
    irrigationSource: 'Canal + Borewell',
    latitude: 21.4627,
    longitude: 72.1525,
    pattern: 'stable',
    virtualDeviceId: 'SIM-BHAVNAGAR-01',
    virtualDeviceName: 'Virtual Node — Bhavnagar A',
  },
  {
    farmName: 'Delta Farm — Jamnagar B',
    farmerName: 'Suresh Jadeja',
    district: 'Jamnagar',
    location: 'Kalawad Taluka, Jamnagar',
    landArea: 6.2,
    currentCrop: 'Groundnut',
    soilType: 'Sandy Loam',
    irrigationSource: 'Borewell',
    latitude: 22.4707,
    longitude: 70.0577,
    pattern: 'worsening',
    virtualDeviceId: 'SIM-JAMNAGAR-01',
    virtualDeviceName: 'Virtual Node — Jamnagar B',
  },
  {
    farmName: 'Rann Farm — Kutch C',
    farmerName: 'Bharat Sodha',
    district: 'Kutch',
    location: 'Mandvi Taluka, Kutch',
    landArea: 8.0,
    currentCrop: 'Bajra (Pearl Millet)',
    soilType: 'Sandy Desert Soil',
    irrigationSource: 'Borewell (Deep)',
    latitude: 22.8329,
    longitude: 69.3534,
    pattern: 'critical',
    virtualDeviceId: 'SIM-KUTCH-01',
    virtualDeviceName: 'Virtual Node — Kutch C',
  },
]

function generateDemoReadings(farmId, deviceId, pattern) {
  const readings = []
  const now = new Date()
  const daysBack = 30

  for (let i = daysBack; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)

    let soilEC, groundwaterEC, tds, soilPH, moisture, waterLevel
    const progress = (daysBack - i) / daysBack

    if (pattern === 'stable') {
      soilEC = 1.2 + Math.sin(i * 0.4) * 0.15 + 0.15
      groundwaterEC = 0.8 + Math.cos(i * 0.3) * 0.1 + 0.1
      tds = 520 + (i % 5) * 30
      soilPH = 6.8 + (i % 3 - 1) * 0.1
      moisture = 46 + (i % 4) * 2
      waterLevel = 8.2 + (i % 3) * 0.2
    } else if (pattern === 'worsening') {
      soilEC = 2.0 + progress * 4.2
      groundwaterEC = 1.5 + progress * 3.2
      tds = 1000 + progress * 2400
      soilPH = 7.2 + progress * 0.7
      moisture = 40 - progress * 9
      waterLevel = 6.0 - progress * 1.4
    } else {
      soilEC = 4.0 + progress * 7.8
      groundwaterEC = 3.0 + progress * 6.8
      tds = 2000 + progress * 5800
      soilPH = 7.5 + progress * 0.9
      moisture = 35 - progress * 14
      waterLevel = 4.0 - progress * 0.9
    }

    readings.push({
      farmId,
      deviceId,
      soilEC: Math.max(0.1, Math.round(soilEC * 100) / 100),
      groundwaterEC: Math.max(0.1, Math.round(groundwaterEC * 100) / 100),
      tds: Math.max(50, Math.round(tds)),
      soilPH: Math.max(3, Math.min(11, Math.round(soilPH * 10) / 10)),
      moisture: Math.max(5, Math.min(95, Math.round(moisture * 10) / 10)),
      waterLevel: Math.max(0.1, Math.round(waterLevel * 10) / 10),
      source: 'SIMULATOR',
      qualityStatus: 'VALID',
      timestamp: date,
    })
  }
  return readings
}

export async function ensureDemoVirtualDevices() {
  for (const spec of DEMO_FARMS_SPEC) {
    const farm = await prisma.farm.findFirst({
      where: { farmName: spec.farmName, district: spec.district, archivedAt: null },
    })
    if (!farm) continue

    const existing = await prisma.iotDevice.findUnique({ where: { deviceId: spec.virtualDeviceId } })
    if (!existing) {
      const apiKeyHash = crypto.createHash('sha256').update(`sim-virtual-${spec.virtualDeviceId}`).digest('hex')
      await prisma.iotDevice.create({
        data: {
          deviceId: spec.virtualDeviceId,
          farmId: farm.id,
          name: spec.virtualDeviceName,
          deviceType: 'VIRTUAL_SIMULATOR',
          protocol: 'SIMULATOR',
          sensorType: 'SOIL_GW_EC_TDS',
          supportedSensors: JSON.stringify(['soilEC', 'groundwaterEC', 'tds', 'soilPH', 'moisture', 'waterLevel']),
          firmwareVersion: 'SIM-1.0.0',
          status: 'ACTIVE',
          batteryLevel: 92,
          signalRssi: -68,
          lastHeartbeatAt: new Date(),
          lastSeenAt: new Date(),
          apiKeyHash,
          calibrations: {
            create: {
              sensorField: 'soilEC',
              method: 'Virtual Demo Reference',
              referenceStandard: '1.413 / 12.88 mS/cm KCl (Simulated)',
              result: 'PASS',
              operatorName: 'Demo Seeder',
              notes: 'Virtual simulator device for hardware-free demonstrations.',
            },
          },
        },
      })
    }
  }
}

export async function demoRoutes(fastify) {
  // POST /api/demo/reset — Safely resets ONLY designated demo farms' SIMULATOR data (ADMIN only)
  fastify.post('/api/demo/reset', { preHandler: [authenticate(), requireRole('ADMIN')] }, async (req, reply) => {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_RESET !== 'true') {
      return reply.code(403).send({ error: 'Demo reset is disabled in production mode.' })
    }
    if (req.body?.confirm !== true) {
      return reply.code(400).send({ error: 'Confirmation required: send { "confirm": true } to reset demo dataset.' })
    }

    const resetFarms = []
    for (const spec of DEMO_FARMS_SPEC) {
      let farm = await prisma.farm.findFirst({
        where: { farmName: spec.farmName, district: spec.district },
      })
      if (!farm) {
        farm = await prisma.farm.create({
          data: {
            farmName: spec.farmName,
            farmerName: spec.farmerName,
            district: spec.district,
            location: spec.location,
            landArea: spec.landArea,
            currentCrop: spec.currentCrop,
            soilType: spec.soilType,
            irrigationSource: spec.irrigationSource,
            latitude: spec.latitude,
            longitude: spec.longitude,
            userId: req.user?.sub || undefined,
          },
        })
      } else if (farm.archivedAt) {
        farm = await prisma.farm.update({
          where: { id: farm.id },
          data: { archivedAt: null },
        })
      }

      // Delete ONLY SIMULATOR readings on this demo farm (preserve any SENSOR / MANUAL readings)
      const simReadings = await prisma.salinityReading.findMany({
        where: { farmId: farm.id, source: 'SIMULATOR' },
        select: { id: true },
      })
      const simIds = simReadings.map(r => r.id)
      if (simIds.length > 0) {
        await prisma.riskAssessment.deleteMany({ where: { farmId: farm.id, readingId: { in: simIds } } })
        await prisma.salinityReading.deleteMany({ where: { id: { in: simIds } } })
      }
      await prisma.alert.deleteMany({ where: { farmId: farm.id } })

      await ensureDemoVirtualDevices()

      const newReadings = generateDemoReadings(farm.id, spec.virtualDeviceId, spec.pattern)
      await prisma.salinityReading.createMany({ data: newReadings })

      const latest = await prisma.salinityReading.findFirst({
        where: { farmId: farm.id, source: 'SIMULATOR' },
        orderBy: { timestamp: 'desc' },
      })
      const history = await prisma.salinityReading.findMany({
        where: { farmId: farm.id, source: 'SIMULATOR' },
        orderBy: { timestamp: 'asc' },
        take: 10,
      })

      if (latest) {
        const risk = calculateRisk(latest, history)
        await prisma.riskAssessment.create({
          data: {
            farmId: farm.id,
            readingId: latest.id,
            riskScore: risk.riskScore,
            riskLevel: risk.riskLevel,
            trend: risk.trend,
            trendChangePercent: risk.trendChangePercent,
            severity: risk.severity,
            reasoningSummary: risk.reasoningSummary,
          },
        })

        if (risk.riskLevel === 'HIGH' || risk.riskLevel === 'CRITICAL') {
          await prisma.alert.create({
            data: {
              farmId: farm.id,
              severity: risk.riskLevel,
              title: `[DEMO] ${risk.riskLevel} Salinity Risk — ${farm.farmName}`,
              message: `Simulated Soil EC at ${latest.soilEC} dS/m, Groundwater EC at ${latest.groundwaterEC} dS/m. ${risk.reasoningSummary}`,
              status: 'ACTIVE',
            },
          })
        }
      }

      resetFarms.push(farm.farmName)
    }

    return {
      reset: true,
      scope: 'DEMO_SIMULATOR_ONLY',
      farmsReset: resetFarms,
      preservedRealData: true,
    }
  })

  // POST /api/demo/virtual-device-status — Toggle virtual SIMULATOR device online/offline
  fastify.post('/api/demo/virtual-device-status', { preHandler: authenticate() }, async (req, reply) => {
    const { deviceId, status, batteryLevel, signalRssi } = req.body || {}
    if (!deviceId || !['ACTIVE', 'OFFLINE'].includes(status)) {
      return reply.code(400).send({ error: 'deviceId and status (ACTIVE | OFFLINE) are required' })
    }

    const device = await prisma.iotDevice.findUnique({
      where: { deviceId },
      include: { farm: true },
    })
    if (!device) return reply.code(404).send({ error: 'Device not found' })
    if (device.protocol !== 'SIMULATOR') {
      return reply.code(403).send({ error: 'Only virtual SIMULATOR devices can be controlled from demo endpoints.' })
    }
    if (!canAccessFarm(device.farm, req.user)) return reply.code(403).send({ error: 'Forbidden' })

    const updated = await prisma.iotDevice.update({
      where: { deviceId },
      data: {
        status,
        ...(status === 'ACTIVE' ? { lastHeartbeatAt: new Date(), lastSeenAt: new Date() } : {}),
        ...(typeof batteryLevel === 'number' ? { batteryLevel } : {}),
        ...(typeof signalRssi === 'number' ? { signalRssi } : {}),
      },
    })

    if (fastify.io) {
      fastify.io.to(`farm:${updated.farmId}`).emit('device:status', {
        deviceId: updated.deviceId,
        farmId: updated.farmId,
        status: updated.status,
        batteryLevel: updated.batteryLevel,
        signalRssi: updated.signalRssi,
        protocol: updated.protocol,
      })
    }

    return { deviceId: updated.deviceId, status: updated.status, batteryLevel: updated.batteryLevel, signalRssi: updated.signalRssi }
  })
}
