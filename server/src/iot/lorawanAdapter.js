/**
 * Salinity Shield AI — LoRaWAN / ChirpStack v4 Webhook Adapter
 *
 * Translates authenticated ChirpStack uplink JSON into the common
 * ingestDeviceTelemetry() pipeline without duplicating risk/DB logic.
 * Replay protection is persisted atomically in PostgreSQL (IotDevice.lastFrameCounter).
 */

import crypto from 'node:crypto'
import prisma from '../db/client.js'
import { ingestDeviceTelemetry } from './iotService.js'

let _warnedUnauthenticated = false

export function verifyLorawanWebhookSecret(providedSecret) {
  const expected = process.env.LORAWAN_WEBHOOK_SECRET || ''
  if (!expected) {
    const allowUnauth = process.env.NODE_ENV !== 'production' && process.env.LORAWAN_ALLOW_UNAUTHENTICATED === 'true'
    if (allowUnauth) {
      if (!_warnedUnauthenticated) {
        _warnedUnauthenticated = true
        console.warn('[LoRaWAN] WARNING: LORAWAN_WEBHOOK_SECRET is unset; allowing unauthenticated webhook because LORAWAN_ALLOW_UNAUTHENTICATED=true (non-production only).')
      }
      return true
    }
    if (!_warnedUnauthenticated) {
      _warnedUnauthenticated = true
      console.warn('[LoRaWAN] Rejecting webhook: LORAWAN_WEBHOOK_SECRET is not configured.')
    }
    return false
  }
  if (!providedSecret) return false
  const a = Buffer.from(String(providedSecret))
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function _resetLorawanWarnFlagForTests() {
  _warnedUnauthenticated = false
}

export async function handleLorawanUplink({ body, webhookSecret, io }) {
  if (!verifyLorawanWebhookSecret(webhookSecret)) {
    return { ok: false, status: 401, error: 'Invalid or unconfigured LoRaWAN webhook secret' }
  }

  const devEui = body?.deviceInfo?.devEui || body?.devEUI || body?.deviceId
  if (!devEui) {
    return { ok: false, status: 400, error: 'Missing deviceInfo.devEui or deviceId' }
  }

  const device = await prisma.iotDevice.findUnique({ where: { deviceId: devEui } })
  if (!device) {
    return { ok: false, status: 404, error: `Unregistered LoRaWAN device: ${devEui}` }
  }

  const fCnt = typeof body?.fCnt === 'number' && Number.isInteger(body.fCnt) && body.fCnt >= 0 ? body.fCnt : null
  if (fCnt !== null) {
    // Atomic DB-backed replay protection: succeeds only if lastFrameCounter is NULL or < fCnt
    const updated = await prisma.iotDevice.updateMany({
      where: {
        id: device.id,
        OR: [
          { lastFrameCounter: null },
          { lastFrameCounter: { lt: fCnt } },
        ],
      },
      data: { lastFrameCounter: fCnt },
    })
    if (updated.count === 0) {
      return { ok: false, status: 200, duplicate: true, error: 'Replay/duplicate LoRaWAN frame counter' }
    }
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
