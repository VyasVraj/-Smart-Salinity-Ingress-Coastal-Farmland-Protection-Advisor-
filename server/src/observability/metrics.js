import client from '@prometheus-io/client'
import { extractTokenFromRequest, verifyTokenWithDb } from '../auth/authService.js'

export const metricsRegistry = new client.Registry()
client.collectDefaultMetrics({ register: metricsRegistry, prefix: 'salinity_' })

export const httpRequestDuration = new client.Histogram({
  name: 'salinity_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [metricsRegistry],
})

export const readingsIngestedCounter = new client.Counter({
  name: 'salinity_readings_ingested_total',
  help: 'Total salinity readings ingested by source and quality status',
  labelNames: ['source', 'quality'],
  registers: [metricsRegistry],
})

export const agentRunDuration = new client.Histogram({
  name: 'salinity_agent_run_duration_seconds',
  help: 'AI agent execution duration in seconds',
  labelNames: ['agentName', 'status'],
  buckets: [0.05, 0.2, 0.5, 1, 2, 5, 15, 30],
  registers: [metricsRegistry],
})

export const aiFallbackCounter = new client.Counter({
  name: 'salinity_ai_fallback_total',
  help: 'Total AI fallback responses by provider',
  labelNames: ['provider'],
  registers: [metricsRegistry],
})

export const socketConnectionsGauge = new client.Gauge({
  name: 'salinity_socket_connections',
  help: 'Active Socket.IO client connections',
  registers: [metricsRegistry],
})

export const notificationDispatchCounter = new client.Counter({
  name: 'salinity_notifications_total',
  help: 'Notification dispatches by status and channel',
  labelNames: ['status', 'channel'],
  registers: [metricsRegistry],
})

export const mqttConnectedGauge = new client.Gauge({
  name: 'salinity_mqtt_connected',
  help: 'MQTT broker connection state (1 = connected, 0 = disconnected)',
  registers: [metricsRegistry],
})

export const mqttMessagesCounter = new client.Counter({
  name: 'salinity_mqtt_messages_total',
  help: 'MQTT messages processed by direction, kind, and outcome',
  labelNames: ['direction', 'kind', 'status'],
  registers: [metricsRegistry],
})

export const mqttReconnectsCounter = new client.Counter({
  name: 'salinity_mqtt_reconnects_total',
  help: 'MQTT broker reconnection attempts',
  registers: [metricsRegistry],
})

export async function authorizeMetricsRequest(req) {
  const configuredToken = process.env.METRICS_TOKEN
  const authHeader = req.headers?.authorization || ''
  if (configuredToken && authHeader === `Bearer ${configuredToken}`) {
    return { ok: true, mode: 'bearer_token' }
  }
  const token = extractTokenFromRequest(req)
  const payload = token ? await verifyTokenWithDb(token) : null
  if (payload && payload.role === 'ADMIN') {
    return { ok: true, mode: 'admin_session' }
  }
  return { ok: false }
}
