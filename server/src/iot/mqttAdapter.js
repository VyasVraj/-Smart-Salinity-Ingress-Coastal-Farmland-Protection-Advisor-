/**
 * Salinity Shield AI — Authenticated MQTT Ingestion Adapter
 *
 * Connects to Eclipse Mosquitto / ChirpStack MQTT broker when MQTT_ENABLED=true.
 * Enforces topic-to-deviceId matching and device API key authentication.
 */

import crypto from 'node:crypto'
import prisma from '../db/client.js'
import { config } from '../config/env.js'
import { ingestDeviceTelemetry } from './iotService.js'
import { emitToFarm } from '../realtime/socketRooms.js'

let _mqttClient = null
let _lastError = null

function getMqttCommandSecret() {
  if (process.env.MQTT_COMMAND_SECRET) return process.env.MQTT_COMMAND_SECRET
  if (process.env.NODE_ENV === 'production') {
    const err = new Error('MQTT_COMMAND_SECRET must be set in production for HMAC command signing.')
    console.error('[MQTT] Configuration error:', err.message)
    throw err
  }
  return config.auth.jwtSecret
}

function signCommandPayload(payload) {
  const canonical = JSON.stringify(payload)
  return crypto.createHmac('sha256', getMqttCommandSecret()).update(canonical).digest('hex')
}

export function getMqttStatus() {
  return {
    enabled: config.mqtt.enabled,
    brokerUrl: config.mqtt.enabled ? config.mqtt.brokerUrl : null,
    connected: Boolean(_mqttClient?.connected),
    lastError: _lastError,
    topicPattern: `${config.mqtt.topicPrefix}/+/telemetry`,
    commandTopicPattern: `${config.mqtt.topicPrefix}/+/command`,
    ackTopicPattern: `${config.mqtt.topicPrefix}/+/ack`,
  }
}

/**
 * Publish an HMAC-SHA256 signed actuator command to an edge device over MQTT.
 */
export async function publishActuatorCommand(deviceId, { executionId, command, ttlSeconds = 120 }) {
  const topic = `${config.mqtt.topicPrefix}/${deviceId}/command`
  const body = {
    executionId,
    deviceId,
    command,
    ttlSeconds,
    issuedAt: new Date().toISOString(),
  }
  const signedPayload = {
    ...body,
    signature: signCommandPayload(body),
  }

  if (!_mqttClient?.connected) {
    return { published: false, topic, payload: signedPayload, reason: 'MQTT client not connected' }
  }

  await new Promise((resolve, reject) => {
    _mqttClient.publish(topic, JSON.stringify(signedPayload), { qos: 1 }, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
  return { published: true, topic, payload: signedPayload }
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
  const ackTopicFilter = `${config.mqtt.topicPrefix}/+/ack`

  client.on('connect', () => {
    _lastError = null
    console.log(`[MQTT] Connected to ${config.mqtt.brokerUrl}, subscribing to ${topicFilter} and ${ackTopicFilter}`)
    client.subscribe([topicFilter, ackTopicFilter], { qos: 1 })
  })

  client.on('message', async (topic, messageBuf, packet) => {
    if (packet?.retain) return // ignore stale retained telemetry
    const parts = topic.split('/')
    const msgKind = parts[parts.length - 1]
    const topicDeviceId = parts[parts.length - 2]

    if (msgKind === 'ack') {
      try {
        const ack = JSON.parse(messageBuf.toString('utf8'))
        const now = new Date()
        if (ack.executionId) {
          const execution = await prisma.actionExecution.update({
            where: { id: ack.executionId },
            data: {
              confirmedAt: now,
              ...(ack.status === 'FAILED' ? { approvalStatus: 'FAILED' } : {}),
            },
          })
          const updatedActuator = await prisma.actuator.update({
            where: { id: execution.actuatorId },
            data: {
              ...(ack.state ? { state: ack.state } : {}),
              lastAckAt: now,
            },
          })
          emitToFarm(io, updatedActuator.farmId, 'actuator:updated', updatedActuator)
        }
      } catch (err) {
        console.warn(`[MQTT] Malformed ack on ${topic}: ${err.message}`)
      }
      return
    }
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
