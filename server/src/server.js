/**
 * Salinity Shield AI — Fastify Server
 * Open-source AI (Ollama / provider abstraction) + PostgreSQL + Socket.IO + IoT/MQTT
 */

import Fastify from 'fastify'
import cors from '@fastify/cors'
import crypto from 'node:crypto'
import { Server as SocketIOServer } from 'socket.io'
import { spawnSync } from 'child_process'
import dotenv from 'dotenv'

dotenv.config()

import { config, validateStartupConfig, logAIDiagnostics } from './config/env.js'
import { getAIProvider } from './ai/providers/providerFactory.js'
import { generateChatAI } from './ai/aiService.js'
import { farmRoutes } from './routes/farm.routes.js'
import { readingRoutes } from './routes/reading.routes.js'
import { chatRoutes } from './routes/chat.routes.js'
import { analyticsRoutes } from './routes/analytics.routes.js'
import { authRoutes } from './routes/auth.routes.js'
import { iotRoutes } from './routes/iot.routes.js'
import { demoRoutes, ensureDemoVirtualDevices } from './routes/demo.routes.js'
import { automationRoutes } from './routes/automation.routes.js'
import { v2Routes } from './routes/v2.routes.js'
import { startMqttAdapter, stopMqttAdapter } from './iot/mqttAdapter.js'
import { rateLimit } from './security/rateLimiter.js'
import { verifyTokenWithDb, canAccessFarm, authenticate, requireRole, isAllowedCookieOrigin, cleanupExpiredRefreshTokens } from './auth/authService.js'
import { joinAccessibleFarmRooms } from './realtime/socketRooms.js'
import { runRetentionCleanup } from './services/retentionService.js'
import { registerOpenApi } from './observability/openapi.js'
import { metricsRegistry, httpRequestDuration, socketConnectionsGauge, authorizeMetricsRequest } from './observability/metrics.js'
import prisma from './db/client.js'

validateStartupConfig()

// Free port on Windows if a stale dev server is running
;(function ensurePortFree(port) {
  if (process.platform !== 'win32') return
  try {
    const r = spawnSync('cmd', ['/c', `netstat -ano | findstr /R ":${port}[^0-9].*LISTENING"`], { encoding: 'utf8', timeout: 5000 })
    const lines = (r.stdout || '').trim().split('\n').filter(Boolean)
    const pids = new Set()
    for (const line of lines) {
      const parts = line.trim().split(/\s+/)
      const pid = parts[parts.length - 1]
      if (pid && /^\d+$/.test(pid) && pid !== '0' && pid !== String(process.pid)) pids.add(pid)
    }
    for (const pid of pids) {
      spawnSync('taskkill', ['/PID', pid, '/F'], { stdio: 'ignore' })
    }
    if (pids.size > 0) {
      const deadline = Date.now() + 1200
      while (Date.now() < deadline) { /* wait for OS port release */ }
    }
  } catch { /* ignore */ }
})(config.port)

if (process.env.SENTRY_DSN) {
  const sentryPkg = '@sentry/node'
  import(sentryPkg).then((Sentry) => {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: config.nodeEnv,
      beforeSend(event) {
        if (event.user) { delete event.user.email; delete event.user.ip_address }
        return event
      },
    })
  }).catch(() => {})
}

const fastify = Fastify({
  logger: {
    level: config.nodeEnv === 'development' ? 'info' : 'warn',
    redact: ['req.headers.authorization', 'req.headers.cookie', 'req.body.password', 'res.headers["set-cookie"]'],
  },
  requestIdHeader: 'x-request-id',
  genReqId: (req) => req.headers['x-request-id'] || crypto.randomUUID(),
  bodyLimit: 1048576, // 1 MiB request-size limit (BUG-017)
})

const enableDocs = process.env.ENABLE_API_DOCS
  ? process.env.ENABLE_API_DOCS === 'true'
  : config.nodeEnv !== 'production'
if (enableDocs) {
  await registerOpenApi(fastify, { enableUi: true, enabled: true })
}

await fastify.register(cors, {
  origin: config.allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
})

// CSRF / Origin check for cookie-authenticated state-changing requests
fastify.addHook('onRequest', async (req, reply) => {
  if (!isAllowedCookieOrigin(req)) {
    return reply.code(403).send({ error: 'Cross-origin cookie mutation blocked' })
  }
})

// Security headers, request ID & Prometheus HTTP timing
fastify.addHook('onRequest', async (req) => {
  req._startNs = process.hrtime.bigint()
})

fastify.addHook('onSend', async (req, reply) => {
  reply.header('X-Request-Id', req.id)
  reply.header('X-Content-Type-Options', 'nosniff')
  reply.header('X-Frame-Options', 'DENY')
  reply.header('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (req._startNs) {
    const durSec = Number(process.hrtime.bigint() - req._startNs) / 1e9
    const route = req.routeOptions?.url || req.url.split('?')[0]
    httpRequestDuration.observe({ method: req.method, route, status_code: reply.statusCode }, durSec)
  }
})

fastify.decorate('io', null)

fastify.setErrorHandler((err, req, reply) => {
  req.log?.error?.(err)
  const status = err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500
  return reply.code(status).send({
    error: err.message || 'Internal Server Error',
    requestId: req.id,
  })
})

await fastify.register(authRoutes)
await fastify.register(farmRoutes)
await fastify.register(readingRoutes)
await fastify.register(chatRoutes)
await fastify.register(analyticsRoutes)
await fastify.register(iotRoutes)
await fastify.register(demoRoutes)
await fastify.register(automationRoutes)
await fastify.register(v2Routes)
await ensureDemoVirtualDevices().catch((e) => fastify.log.warn(`[Demo] Virtual device ensure skipped: ${e.message}`))

await cleanupExpiredRefreshTokens()
const refreshCleanupTimer = setInterval(() => { cleanupExpiredRefreshTokens() }, 24 * 60 * 60 * 1000)
refreshCleanupTimer.unref()

if (process.env.RETENTION_ENABLED !== 'false') {
  const retentionTimer = setInterval(() => {
    runRetentionCleanup().catch(err => fastify.log.warn(`[Retention] Cleanup error: ${err.message}`))
  }, 24 * 60 * 60 * 1000)
  retentionTimer.unref()
}

fastify.get('/api/health', async () => {
  return {
    status: 'ok',
    time: new Date().toISOString(),
  }
})

fastify.get('/api/ai/health', { preHandler: authenticate({ strict: true }) }, async () => {
  const provider = getAIProvider()
  const meta = provider.getMetadata()
  const health = await provider.healthCheck()
  return {
    configured: true,
    ok: health.ok,
    provider: meta.provider,
    model: meta.model,
    baseUrl: meta.baseUrl || null,
    details: health.details,
    installedModels: health.installedModels || [],
    latencyMs: health.latencyMs,
    status: health.ok ? 'connected' : 'unavailable',
  }
})

const aiTestLimiter = rateLimit({ windowMs: 60_000, max: 10, keyPrefix: 'ai-test' })
fastify.get('/api/ai/test', { preHandler: [authenticate({ strict: true }), requireRole('ADMIN'), aiTestLimiter] }, async () => {
  const result = await generateChatAI(
    'You are a helpful agricultural assistant. Respond in one concise sentence.',
    'What is soil salinity?',
    { params: { max_new_tokens: 60, temperature: 0.3 } }
  )
  return {
    success: result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    response: result.success ? result.text : null,
    errorType: result.errorType,
    message: result.error,
  }
})

fastify.get('/api/metrics', async (req, reply) => {
  const auth = await authorizeMetricsRequest(req)
  if (!auth.ok) {
    return reply.code(401).send({ error: 'Unauthorized: ADMIN session or METRICS_TOKEN required' })
  }
  reply.header('Content-Type', metricsRegistry.contentType)
  return await metricsRegistry.metrics()
})

const shutdown = async (signal) => {
  fastify.log.info(`Received ${signal}, shutting down...`)
  await stopMqttAdapter()
  await prisma.$disconnect()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

async function startListening(retries = 1) {
  try {
    await fastify.listen({ port: config.port, host: '0.0.0.0' })
  } catch (err) {
    if (err.code === 'EADDRINUSE' && retries > 0) {
      await new Promise(r => setTimeout(r, 1200))
      return startListening(retries - 1)
    }
    throw err
  }
}

try {
  await startListening()

  const io = new SocketIOServer(fastify.server, {
    cors: {
      origin: [config.clientUrl, 'http://localhost:5173', 'http://localhost:5174'],
      methods: ['GET', 'POST'],
      credentials: true,
    },
  })

  fastify.io = io

  // Socket.IO authentication & room authorization (BUG-017 + tokenVersion check)
  io.use(async (socket, next) => {
    const cookieHeader = socket.handshake?.headers?.cookie || ''
    const cookieMatch = cookieHeader.match(/(?:^|;\s*)ss_token=([^;]+)/)
    const rawToken = socket.handshake?.auth?.token
      || (socket.handshake?.headers?.authorization || '').replace(/^Bearer\s+/i, '')
      || (cookieMatch ? decodeURIComponent(cookieMatch[1]) : null)
      || null
    const payload = rawToken ? await verifyTokenWithDb(rawToken) : null
    if (payload) {
      socket.user = payload
      return next()
    }
    if (config.auth.requireAuth) {
      return next(new Error('Authentication required'))
    }
    socket.user = null
    return next()
  })

  io.on('connection', async (socket) => {
    fastify.log.info(`[Socket.IO] Client connected: ${socket.id}`)
    socketConnectionsGauge.inc()
    await joinAccessibleFarmRooms(socket).catch((err) => {
      fastify.log.warn(`[Socket.IO] Auto-join rooms failed for ${socket.id}: ${err.message}`)
    })
    socket.on('join:farm', async (farmId) => {
      if (typeof farmId !== 'string' || farmId.length === 0 || farmId.length >= 64) return
      if (socket.user || config.auth.requireAuth) {
        const farm = await prisma.farm.findUnique({ where: { id: farmId } })
        if (!canAccessFarm(farm, socket.user)) {
          socket.emit('error', { message: 'Forbidden: cannot join farm room' })
          return
        }
      }
      socket.join(`farm:${farmId}`)
    })
    socket.on('leave:farm', (farmId) => socket.leave(`farm:${farmId}`))
    socket.on('disconnect', () => {
      socketConnectionsGauge.dec()
      fastify.log.info(`[Socket.IO] Client disconnected: ${socket.id}`)
    })
  })

  await startMqttAdapter(io)

  console.log('\nSalinity Shield AI Server (Open-Source AI + IoT)')
  console.log(`   Port:        ${config.port}`)
  console.log(`   Environment: ${config.nodeEnv}`)
  console.log(`   AI Provider: ${config.ai.provider} (${config.ai.ollama.model})`)
  console.log(`   API:         http://localhost:${config.port}/api/health`)
  console.log(`   AI Health:   http://localhost:${config.port}/api/ai/health`)
  console.log(`   AI Test:     http://localhost:${config.port}/api/ai/test`)
  logAIDiagnostics()
} catch (err) {
  fastify.log.error(err)
  process.exit(1)
}
