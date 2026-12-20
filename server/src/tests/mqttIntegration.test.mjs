/**
 * Phase 3.2 — Real MQTT Integration Test (Mosquitto)
 * Skips gracefully (prints SKIPPED, not PASS) if broker is unreachable.
 * Run: node src/tests/mqttIntegration.test.mjs
 */

import mqtt from 'mqtt'
import prisma from '../db/client.js'
import { config } from '../config/env.js'
import { registerIotDevice, ingestDeviceTelemetry } from '../iot/iotService.js'
import { publishActuatorCommand } from '../iot/mqttAdapter.js'

const brokerUrl = process.env.MQTT_BROKER_URL || config.mqtt.brokerUrl || 'mqtt://localhost:1883'

async function main() {
  let client
  try {
    client = mqtt.connect(brokerUrl, { connectTimeout: 2500, reconnectPeriod: 0 })
    await new Promise((resolve, reject) => {
      client.once('connect', resolve)
      client.once('error', reject)
    })
  } catch (err) {
    console.log(`SKIPPED: MQTT broker unreachable at ${brokerUrl} (${err.message})`)
    try { client?.end(true) } catch {}
    await prisma.$disconnect().catch(() => {})
    process.exit(0)
  }

  console.log(`\n🔌 Running real MQTT integration test against ${brokerUrl}\n`)
  try {
    const farm = await prisma.farm.findFirst()
    if (!farm) {
      console.log('SKIPPED: No farm in database for MQTT integration test.')
      client.end(true)
      await prisma.$disconnect()
      process.exit(0)
    }

    const devId = `MQTT-TEST-${Date.now()}`
    const { apiKey } = await registerIotDevice({
      deviceId: devId,
      farmId: farm.id,
      name: 'CI MQTT Test Node',
      protocol: 'MQTT',
    })

    // 1. Valid v1.0 telemetry ingestion
    const topic = `${config.mqtt.topicPrefix}/${devId}/telemetry`
    await new Promise((resolve, reject) => {
      client.publish(
        topic,
        JSON.stringify({
          deviceId: devId,
          apiKey,
          measurements: {
            soilEC: { value: 3.1, unit: 'dS/m' },
            groundwaterEC: { value: 2.1, unit: 'dS/m' },
            tds: { value: 1344, unit: 'ppm' },
            soilPH: { value: 7.2, unit: 'pH' },
            moisture: { value: 42, unit: '%' },
            waterLevel: { value: 5.0, unit: 'm' },
          },
        }),
        { qos: 1 },
        (err) => (err ? reject(err) : resolve())
      )
    })

    // Also verify topic-to-deviceId mismatch rejection directly
    const mismatch = await ingestDeviceTelemetry({
      deviceId: 'OTHER-DEVICE',
      apiKey,
      payload: { deviceId: devId, soilEC: 2.0, groundwaterEC: 1.0, tds: 640 },
    })
    if (mismatch.ok) throw new Error('Expected mismatched deviceId topic/payload to be rejected')

    // 2. Verify HMAC-signed /command publish payload
    const cmdRes = await publishActuatorCommand(devId, {
      executionId: `exec-${Date.now()}`,
      command: 'STOP_BOREWELL_PUMP',
      ttlSeconds: 120,
    })
    if (!cmdRes.payload?.signature || cmdRes.payload.signature.length !== 64) {
      throw new Error('Expected 64-char HMAC-SHA256 signature on /command')
    }

    console.log('✓ MQTT integration checks passed.')
  } finally {
    client.end(true)
    await prisma.$disconnect()
  }
}

main().catch((err) => {
  console.error('MQTT integration test failed:', err)
  process.exit(1)
})
