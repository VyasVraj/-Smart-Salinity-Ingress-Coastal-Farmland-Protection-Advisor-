/**
 * Salinity Shield AI — Authenticated MQTT Ingestion Adapter
 *
 * Connects to Eclipse Mosquitto / ChirpStack MQTT broker when MQTT_ENABLED=true.
 * Enforces topic-to-deviceId matching, device API key authentication,
 * HMAC-SHA256 command signing + verification, and application-level TTL expiry.
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import prisma from '../db/client.js'
import { config } from '../config/env.js'
import { ingestDeviceTelemetry } from './iotService.js'
import { emitToFarm } from '../realtime/socketRooms.js'
import {
  mqttConnectedGauge,
  mqttMessagesCounter,
  mqttReconnectsCounter,
} from '../observability/metrics.js'

let _mqttClient = null
let _lastError = null
let _reconnectCount = 0
let _lastMessageAt = null
const _pendingAckTimers = new Map()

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

/**
 * Verify an HMAC-SHA256 signed actuator command payload and enforce TTL expiry.
 * Safe for both backend tests and device-side verification logic.
 */
export function verifyCommandPayload(signedPayload, { expectedDeviceId, nowMs = Date.now() } = {}) {
  if (!signedPayload || typeof signedPayload !== 'object') {
    return { valid: false, reason: 'INVALID_PAYLOAD' }
  }
  const { signature, ...body } = signedPayload
  if (typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) {
    return { valid: false, reason: 'MISSING_OR_MALFORMED_SIGNATURE' }
  }
  if (!body.executionId || !body.deviceId || !body.command) {
    return { valid: false, reason: 'MISSING_REQUIRED_FIELDS' }
  }
  if (expectedDeviceId && body.deviceId !== expectedDeviceId) {
    return { valid: false, reason: 'DEVICE_ID_MISMATCH' }
  }
  if (typeof body.issuedAt !== 'string' || typeof body.ttlSeconds !== 'number' || !Number.isFinite(body.ttlSeconds) || body.ttlSeconds <= 0) {
    return { valid: false, reason: 'MISSING_OR_INVALID_EXPIRY' }
  }
  const issuedMs = Date.parse(body.issuedAt)
  if (!Number.isFinite(issuedMs)) {
    return { valid: false, reason: 'INVALID_ISSUED_AT' }
  }
  if (nowMs > issuedMs + body.ttlSeconds * 1000) {
    return { valid: false, reason: 'COMMAND_EXPIRED' }
  }
  if (issuedMs > nowMs + 60_000) {
    return { valid: false, reason: 'FUTURE_ISSUED_AT' }
  }
  const expectedSig = signCommandPayload(body)
  const a = Buffer.from(signature, 'hex')
  const b = Buffer.from(expectedSig, 'hex')
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'INVALID_SIGNATURE' }
  }
  return { valid: true, body }
}

export function getMqttStatus() {
  return {
    enabled: config.mqtt.enabled,
    brokerUrl: config.mqtt.enabled ? config.mqtt.brokerUrl : null,
    connected: Boolean(_mqttClient?.connected),
    protocolVersion: config.mqtt.protocolVersion,
    reconnectCount: _reconnectCount,
    lastMessageAt: _lastMessageAt,
    lastError: _lastError,
    topicPattern: `${config.mqtt.topicPrefix}/+/telemetry`,
    commandTopicPattern: `${config.mqtt.topicPrefix}/+/command`,
    ackTopicPattern: `${config.mqtt.topicPrefix}/+/ack`,
  }
}

export async function getMqttHealth() {
  const subscribedDevices = await prisma.iotDevice.count({ where: { status: 'ACTIVE' } }).catch(() => 0)
  return {
    connected: Boolean(_mqttClient?.connected),
    subscribedDevices,
    lastMessageAt: _lastMessageAt,
    reconnectCount: _reconnectCount,
    brokerUrl: config.mqtt.enabled ? config.mqtt.brokerUrl : null,
  }
}

export async function publishDeviceConfig(deviceId, deviceConfig) {
  const topic = `${config.mqtt.topicPrefix}/${deviceId}/config`
  if (!_mqttClient?.connected) {
    return { published: false, topic, reason: 'MQTT client not connected' }
  }
  const payload = JSON.stringify({ deviceId, ...deviceConfig, updatedAt: new Date().toISOString() })
  try {
    await new Promise((resolve, reject) => {
      _mqttClient.publish(topic, payload, { qos: 1 }, (err) => (err ? reject(err) : resolve()))
    })
    return { published: true, topic }
  } catch (err) {
    return { published: false, topic, reason: err.message }
  }
}

export function clearPendingAckTimer(executionId) {
  const t = _pendingAckTimers.get(executionId)
  if (t) {
    clearTimeout(t)
    _pendingAckTimers.delete(executionId)
  }
}

function scheduleAckVerification(deviceId, { executionId, command, ttlSeconds, io, attempt = 0, ackTimeoutMs = 30_000, retryDelayMs = 10_000, maxRetries = 3 }) {
  if (!executionId) return
  clearPendingAckTimer(executionId)
  const delay = attempt === 0 ? ackTimeoutMs : retryDelayMs
  const timer = setTimeout(async () => {
    _pendingAckTimers.delete(executionId)
    try {
      const exec = await prisma.actionExecution.findUnique({ where: { id: executionId } })
      if (!exec || exec.confirmedAt) return
      if (attempt < maxRetries) {
        await publishActuatorCommand(deviceId, { executionId, command, ttlSeconds, _attempt: attempt + 1, ackTimeoutMs, retryDelayMs, maxRetries }, io)
      } else {
        await prisma.actionExecution.update({
          where: { id: executionId },
          data: { approvalStatus: 'FAILED' },
        }).catch(() => {})
        await prisma.auditLog.create({
          data: {
            farmId: exec.farmId,
            action: 'ACTUATOR_COMMAND_FAILED',
            detail: { executionId, deviceId, command, retries: maxRetries },
          },
        }).catch(() => {})
        emitToFarm(io, exec.farmId, 'actuator:command_failed', {
          executionId,
          deviceId,
          command,
          retries: maxRetries,
          timestamp: new Date().toISOString(),
        })
      }
    } catch {
      // Non-fatal in background timer
    }
  }, delay)
  if (typeof timer.unref === 'function') timer.unref()
  _pendingAckTimers.set(executionId, timer)
}

/**
 * Publish an HMAC-SHA256 signed actuator command to an edge device over MQTT (QoS 1).
 * When MQTT 5 is negotiated, also attaches properties.messageExpiryInterval = ttlSeconds.
 */
export async function publishActuatorCommand(deviceId, { executionId, command, ttlSeconds = 120, _attempt = 0, ackTimeoutMs = 30_000, retryDelayMs = 10_000, maxRetries = 3 }, io = null) {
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
    mqttMessagesCounter.inc({ direction: 'out', kind: 'command', status: 'disconnected' })
    return { published: false, topic, payload: signedPayload, reason: 'MQTT client not connected' }
  }

  const publishOpts = {
    qos: 1,
    ...(config.mqtt.protocolVersion === 5 ? { properties: { messageExpiryInterval: ttlSeconds } } : {}),
  }

  try {
    await new Promise((resolve, reject) => {
      _mqttClient.publish(topic, JSON.stringify(signedPayload), publishOpts, (err) => {
        if (err) reject(err)
        else resolve()
      })
    })
    mqttMessagesCounter.inc({ direction: 'out', kind: 'command', status: 'ok' })
    if (executionId) {
      await prisma.actionExecution.update({
        where: { id: executionId },
        data: { approvalStatus: 'SENT', sentAt: new Date() },
      }).catch(() => {})
      scheduleAckVerification(deviceId, { executionId, command, ttlSeconds, io, attempt: _attempt, ackTimeoutMs, retryDelayMs, maxRetries })
    }
    return { published: true, topic, payload: signedPayload }
  } catch (err) {
    mqttMessagesCounter.inc({ direction: 'out', kind: 'command', status: 'error' })
    return { published: false, topic, payload: signedPayload, reason: err.message }
  }
}

export async function startMqttAdapter(io, overrides = {}) {
  const enabled = overrides.enabled ?? config.mqtt.enabled
  if (!enabled) {
    console.log('[MQTT] Disabled (set MQTT_ENABLED=true to connect Mosquitto/ChirpStack)')
    return null
  }

  // Prevent duplicate simultaneous connections / leaked listeners
  if (_mqttClient) {
    await stopMqttAdapter()
  }

  let mqttMod
  try {
    mqttMod = await import('mqtt')
  } catch (err) {
    _lastError = err.message
    console.warn('[MQTT] "mqtt" package unavailable:', err.message)
    return null
  }

  const tlsEnabled = overrides.tlsEnabled ?? config.mqtt.tlsEnabled
  let brokerUrl = overrides.brokerUrl || config.mqtt.brokerUrl
  if (tlsEnabled && brokerUrl.startsWith('mqtt://')) {
    brokerUrl = `mqtts://${brokerUrl.slice('mqtt://'.length)}`
  }
  const caCertPath = overrides.caCertPath ?? config.mqtt.caCertPath
  const clientCertPath = overrides.clientCertPath ?? config.mqtt.clientCertPath
  const clientKeyPath = overrides.clientKeyPath ?? config.mqtt.clientKeyPath
  const tlsOpts = {}
  if (tlsEnabled || brokerUrl.startsWith('mqtts://')) {
    if (caCertPath && fs.existsSync(caCertPath)) tlsOpts.ca = fs.readFileSync(caCertPath)
    if (clientCertPath && fs.existsSync(clientCertPath)) tlsOpts.cert = fs.readFileSync(clientCertPath)
    if (clientKeyPath && fs.existsSync(clientKeyPath)) tlsOpts.key = fs.readFileSync(clientKeyPath)
  }

  const topicPrefix = overrides.topicPrefix || config.mqtt.topicPrefix
  const connectFn = mqttMod.default?.connect || mqttMod.connect
  const client = connectFn(brokerUrl, {
    clientId: overrides.clientId || config.mqtt.clientId,
    username: (overrides.username ?? config.mqtt.username) || undefined,
    password: (overrides.password ?? config.mqtt.password) || undefined,
    keepalive: overrides.keepalive ?? config.mqtt.keepalive,
    reconnectPeriod: overrides.reconnectPeriod ?? config.mqtt.reconnectPeriod,
    connectTimeout: overrides.connectTimeout ?? config.mqtt.connectTimeout,
    protocolVersion: overrides.protocolVersion ?? config.mqtt.protocolVersion,
    clean: true,
    rejectUnauthorized: process.env.NODE_ENV === 'production',
    ...tlsOpts,
  })

  const topicFilter = `${topicPrefix}/+/telemetry`
  const ackTopicFilter = `${topicPrefix}/+/ack`

  client.on('connect', async () => {
    _lastError = null
    mqttConnectedGauge.set(1)
    const wasReconnect = _reconnectCount > 0
    if (client.options) client.options.reconnectPeriod = overrides.reconnectPeriod ?? config.mqtt.reconnectPeriod
    console.log(`[MQTT] Connected to ${brokerUrl} (v${overrides.protocolVersion ?? config.mqtt.protocolVersion}), subscribing to ${topicFilter} and ${ackTopicFilter}`)
    client.subscribe([topicFilter, ackTopicFilter], { qos: 1 }, (err) => {
      if (err) {
        _lastError = err.message
        console.error('[MQTT] Subscribe error:', err.message)
      }
    })
    if (wasReconnect) {
      const activeDevices = await prisma.iotDevice.findMany({ where: { status: 'ACTIVE' }, select: { deviceId: true, farmId: true } }).catch(() => [])
      for (const d of activeDevices) {
        emitToFarm(io, d.farmId, 'device:status', { deviceId: d.deviceId, farmId: d.farmId, status: 'RECONNECTED' })
      }
    }
  })

  client.on('reconnect', () => {
    _reconnectCount++
    mqttReconnectsCounter.inc()
    if (client.options) {
      const base = overrides.reconnectPeriod ?? config.mqtt.reconnectPeriod
      client.options.reconnectPeriod = Math.min(60_000, base * Math.pow(2, Math.min(_reconnectCount - 1, 4)))
    }
  })

  client.on('close', () => {
    mqttConnectedGauge.set(0)
  })

  client.on('message', async (topic, messageBuf, packet) => {
    _lastMessageAt = new Date().toISOString()
    if (packet?.retain) {
      mqttMessagesCounter.inc({ direction: 'in', kind: 'retained', status: 'ignored' })
      return // ignore stale retained telemetry
    }
    const parts = topic.split('/')
    const msgKind = parts[parts.length - 1]
    const topicDeviceId = parts[parts.length - 2]

    if (msgKind === 'ack') {
      try {
        const ack = JSON.parse(messageBuf.toString('utf8'))
        if (ack.deviceId && ack.deviceId !== topicDeviceId) {
          mqttMessagesCounter.inc({ direction: 'in', kind: 'ack', status: 'rejected' })
          console.warn(`[MQTT] Ack deviceId mismatch: topic=${topicDeviceId}, payload=${ack.deviceId}`)
          return
        }
        const now = new Date()
        if (ack.executionId) {
          clearPendingAckTimer(ack.executionId)
          const execution = await prisma.actionExecution.findUnique({ where: { id: ack.executionId } })
          if (!execution) {
            mqttMessagesCounter.inc({ direction: 'in', kind: 'ack', status: 'rejected' })
            console.warn(`[MQTT] Unknown executionId in ack on ${topic}: ${ack.executionId}`)
            return
          }
          await prisma.actionExecution.update({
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
          mqttMessagesCounter.inc({ direction: 'in', kind: 'ack', status: 'ok' })
        }
      } catch (err) {
        mqttMessagesCounter.inc({ direction: 'in', kind: 'ack', status: 'error' })
        console.warn(`[MQTT] Malformed ack on ${topic}: ${err.message}`)
      }
      return
    }
    try {
      const payload = JSON.parse(messageBuf.toString('utf8'))
      // Device-to-topic authorization: reject if payload.deviceId differs from topic
      if (payload.deviceId && payload.deviceId !== topicDeviceId) {
        mqttMessagesCounter.inc({ direction: 'in', kind: 'telemetry', status: 'rejected' })
        console.warn(`[MQTT] Topic/payload deviceId mismatch: topic=${topicDeviceId}, payload=${payload.deviceId}`)
        return
      }
      const res = await ingestDeviceTelemetry({
        deviceId: topicDeviceId,
        apiKey: payload.apiKey,
        protocol: 'MQTT',
        payload: { ...payload, deviceId: topicDeviceId },
        io,
      })
      if (!res.ok) {
        mqttMessagesCounter.inc({ direction: 'in', kind: 'telemetry', status: 'rejected' })
        console.warn(`[MQTT] Rejected telemetry from ${topicDeviceId}: ${res.error || `${res.qualityStatus} (${(res.validationFlags || []).join(', ')})`}`)
      } else {
        mqttMessagesCounter.inc({ direction: 'in', kind: 'telemetry', status: res.duplicate ? 'duplicate' : 'ok' })
      }
    } catch (err) {
      mqttMessagesCounter.inc({ direction: 'in', kind: 'telemetry', status: 'error' })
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
    const c = _mqttClient
    _mqttClient = null
    mqttConnectedGauge.set(0)
    await new Promise((resolve) => c.end(false, resolve))
  }
}
