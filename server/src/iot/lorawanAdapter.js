/**
 * Salinity Shield AI — LoRaWAN / ChirpStack v4 Webhook Adapter
 *
 * Translates authenticated ChirpStack uplink JSON into the common
 * ingestDeviceTelemetry() pipeline without duplicating risk/DB logic.
 */

import crypto from 'node:crypto'
import prisma from '../db/client.js'
import { ingestDeviceTelemetry } from './iotService.js'

const lastFrameCounters = new Map()

export function verifyLorawanWebhookSecret(providedSecret) {
  const expected = process.env.LORAWAN_WEBHOOK_SECRET || ''
  if (!expected) return process.env.NODE_ENV !== 'production'
  if (!providedSecret) return false
  const a = Buffer.from(String(providedSecret))
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function handleLorawanUplink({ body, webhookSecret, io }) {
  if (!verifyLorawanWebhookSecret(webhookSecret)) {
    return { ok: false, status: 401, error: 'Invalid LoRaWAN webhook secret' }
  }

  const devEui = body?.deviceInfo?.devEui || body?.devEUI || body?.deviceId
  if (!devEui) {
    return { ok: false, status: 400, error: 'Missing deviceInfo.devEui or deviceId' }
  }

  const fCnt = typeof body?.fCnt === 'number' ? body.fCnt : null
  if (fCnt !== null) {
    const prev = lastFrameCounters.get(devEui)
    if (prev !== undefined && fCnt <= prev) {
      return { ok: false, status: 200, duplicate: true, error: 'Replay/duplicate LoRaWAN frame counter' }
    }
    lastFrameCounters.set(devEui, fCnt)
  }

  const device = await prisma.iotDevice.findUnique({ where: { deviceId: devEui } })
  if (!device) {
    return { ok: false, status: 404, error: `Unregistered LoRaWAN device: ${devEui}` }
  }

  const obj = body?.object || body?.measurements || body
  const rx = Array.isArray(body?.rxInfo) && body.rxInfo[0] ? body.rxInfo[0] : {}

  return ingestDeviceTelemetry({
    deviceId: device.deviceId,
    skipApiKeyCheck: true, // Authenticated via ChirpStack webhook secret + registered devEui
    payload: {
      deviceId: device.deviceId,
      farmId: device.farmId,
      messageId: body?.deduplicationId || (fCnt !== null ? `fcnt-${fCnt}` : undefined),
      sequenceNumber: fCnt ?? undefined,
      timestamp: body?.time || new Date().toISOString(),
      measurements: obj?.soilEC && typeof obj.soilEC === 'object' ? obj : undefined,
      soilEC: typeof obj?.soilEC === 'number' ? obj.soilEC : undefined,
      groundwaterEC: typeof obj?.groundwaterEC === 'number' ? obj.groundwaterEC : undefined,
      tds: typeof obj?.tds === 'number' ? obj.tds : undefined,
      soilPH: typeof obj?.soilPH === 'number' ? obj.soilPH : undefined,
      moisture: typeof obj?.moisture === 'number' ? obj.moisture : undefined,
      waterLevel: typeof obj?.waterLevel === 'number' ? obj.waterLevel : undefined,
      signalRssi: typeof rx?.rssi === 'number' ? rx.rssi : undefined,
      batteryLevel: typeof body?.batteryLevel === 'number' ? body.batteryLevel : undefined,
    },
    io,
  })
}
