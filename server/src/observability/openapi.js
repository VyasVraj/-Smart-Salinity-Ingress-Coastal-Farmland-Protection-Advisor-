import { z } from 'zod'
import {
  readingSchema,
  farmSchema,
  chatSchema,
  registerSchema,
  loginSchema,
  iotDeviceSchema,
  iotTelemetrySchema,
} from '../validation/schemas.js'

const BODY_SCHEMAS = {
  'POST /api/readings': z.toJSONSchema(readingSchema, { target: 'draft-7' }),
  'POST /api/farms': z.toJSONSchema(farmSchema, { target: 'draft-7' }),
  'POST /api/chat': z.toJSONSchema(chatSchema, { target: 'draft-7' }),
  'POST /api/auth/register': z.toJSONSchema(registerSchema, { target: 'draft-7' }),
  'POST /api/auth/login': z.toJSONSchema(loginSchema, { target: 'draft-7' }),
  'POST /api/iot/devices': z.toJSONSchema(iotDeviceSchema, { target: 'draft-7' }),
  'POST /api/iot/telemetry': z.toJSONSchema(iotTelemetrySchema, { target: 'draft-7' }),
}

function inferTag(url) {
  if (url.startsWith('/api/auth')) return 'Auth'
  if (url.startsWith('/api/farms') || url.startsWith('/api/alerts')) return 'Farms & Alerts'
  if (url.startsWith('/api/readings')) return 'Readings'
  if (url.startsWith('/api/chat')) return 'AI Chat'
  if (url.startsWith('/api/iot')) return 'IoT'
  if (url.startsWith('/api/v2')) return 'V2 Scientific & ML'
  if (url.startsWith('/api/demo')) return 'Demo'
  if (url.startsWith('/api/actions') || url.startsWith('/api/actuators') || url.startsWith('/api/knowledge') || url.startsWith('/api/advisories') || url.startsWith('/api/plume-alerts') || url.startsWith('/api/sensor-health')) return 'Automation & Knowledge'
  if (url.startsWith('/api/ai')) return 'AI Health'
  if (url.startsWith('/api/metrics')) return 'Observability'
  return 'System'
}

function inferSecurity(url) {
  if (
    url === '/api/health' ||
    url === '/api/what-if/scenarios' ||
    url === '/api/iot/sensor-registry' ||
    url === '/api/v2/measurement-methodology' ||
    url === '/api/knowledge' ||
    url === '/api/auth/login' ||
    url === '/api/auth/register' ||
    url === '/api/auth/refresh' ||
    url === '/api/iot/lorawan/uplink'
  ) {
    return []
  }
  if (url === '/api/iot/telemetry' || url.includes('/heartbeat')) {
    return [{ deviceKey: [] }]
  }
  if (url === '/api/metrics') {
    return [{ bearerAuth: [] }, { cookieAuth: [] }]
  }
  return [{ cookieAuth: [] }, { bearerAuth: [] }]
}

export async function registerOpenApi(fastify, { enableUi = false, enabled = true } = {}) {
  if (!enabled && !enableUi) return

  const { default: swagger } = await import('@fastify/swagger')
  await fastify.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'Salinity Shield AI API',
        description: 'Smart Salinity Ingress & Coastal Farmland Protection Advisor REST API',
        version: '2.0.0',
      },
      components: {
        securitySchemes: {
          cookieAuth: { type: 'apiKey', in: 'cookie', name: 'ss_token' },
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
          deviceKey: { type: 'apiKey', in: 'header', name: 'x-device-key' },
        },
      },
    },
  })

  if (enableUi) {
    const { default: swaggerUi } = await import('@fastify/swagger-ui')
    await fastify.register(swaggerUi, {
      routePrefix: '/api/docs',
      uiConfig: { docExpansion: 'list', deepLinking: true },
    })
  }

  fastify.addHook('onRoute', (routeOptions) => {
    const url = routeOptions.url || ''
    if (!url.startsWith('/api') || url.startsWith('/api/docs')) return
    const method = Array.isArray(routeOptions.method) ? routeOptions.method[0] : routeOptions.method
    routeOptions.schema = routeOptions.schema || {}
    if (!routeOptions.schema.tags) routeOptions.schema.tags = [inferTag(url)]
    if (!routeOptions.schema.security) routeOptions.schema.security = inferSecurity(url)
    const bodySchema = BODY_SCHEMAS[`${String(method).toUpperCase()} ${url}`]
    if (bodySchema && !routeOptions.schema.body) {
      routeOptions.schema.body = bodySchema
    }
  })
}
