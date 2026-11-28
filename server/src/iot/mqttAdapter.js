/**
 * Salinity Shield AI — Authenticated MQTT Ingestion Adapter
 *
 * Connects to Eclipse Mosquitto / ChirpStack MQTT broker when MQTT_ENABLED=true.
 * Enforces topic-to-deviceId matching and device API key authentication.
 */

import { config } from '../config/env.js'
import { ingestDeviceTelemetry } from './iotService.js'

let _mqttClient = null
let _lastError = null

export function getMqttStatus() {
  return {
    enabled: config.mqtt.enabled,
    brokerUrl: config.mqtt.enabled ? config.mqtt.brokerUrl : null,
    connected: Boolean(_mqttClient?.connected),
    lastError: _lastError,
    topicPattern: `${config.mqtt.topicPrefix}/+/telemetry`,
  }
}

export async function startMqttAdapter(io) {
  if (!config.mqtt.enabled) {
    console.log('[MQTT] Disabled (set MQTT_ENABLED=true to connect Mosquitto/ChirpStack)')
    return null
  }

  let mqttMod
  try {
    mqttMod = await import('mqtt')
  } catch (err) {
    _lastError = err.message
    console.warn('[MQTT] "mqtt" package unavailable:', err.message)
    return null
  }

  const connectFn = mqttMod.default?.connect || mqttMod.connect
  const client = connectFn(config.mqtt.brokerUrl, {
    username: config.mqtt.username || undefined,
    password: config.mqtt.password || undefined,
    reconnectPeriod: 5000,
    clean: true,
    rejectUnauthorized: process.env.NODE_ENV === 'production',
  })

  const topicFilter = `${config.mqtt.topicPrefix}/+/telemetry`

  client.on('connect', () => {
    _lastError = null
    console.log(`[MQTT] Connected to ${config.mqtt.brokerUrl}, subscribing to ${topicFilter}`)
    client.subscribe(topicFilter, { qos: 1 })
  })

  client.on('message', async (topic, messageBuf, packet) => {
    if (packet?.retain) return // ignore stale retained telemetry
    const parts = topic.split('/')
    const topicDeviceId = parts[parts.length - 2]
    try {
      const payload = JSON.parse(messageBuf.toString('utf8'))
      // Device-to-topic authorization: reject if payload.deviceId differs from topic
      if (payload.deviceId && payload.deviceId !== topicDeviceId) {
        console.warn(`[MQTT] Topic/payload deviceId mismatch: topic=${topicDeviceId}, payload=${payload.deviceId}`)
        return
      }
      const res = await ingestDeviceTelemetry({
        deviceId: topicDeviceId,
        apiKey: payload.apiKey,
        payload: { ...payload, deviceId: topicDeviceId },
        io,
      })
      if (!res.ok) {
        console.warn(`[MQTT] Rejected telemetry from ${topicDeviceId}: ${res.error}`)
      }
    } catch (err) {
      console.warn(`[MQTT] Malformed payload on ${topic}: ${err.message}`)
    }
  })

  client.on('error', (err) => {
    _lastError = err.message
    console.error('[MQTT] Broker error:', err.message)
  })

  _mqttClient = client
  return client
}

export async function stopMqttAdapter() {
  if (_mqttClient) {
    await new Promise((resolve) => _mqttClient.end(false, resolve))
    _mqttClient = null
  }
}
