import dotenv from 'dotenv'
dotenv.config()

import { aiConfig, validateAIConfig } from '../ai/providers/aiConfig.js'

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  allowedOrigins: Array.from(new Set([
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    ...(process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  ])),
  nodeEnv: process.env.NODE_ENV || 'development',

  ai: aiConfig,

  auth: {
    jwtSecret: process.env.JWT_SECRET || (
      process.env.NODE_ENV === 'production'
        ? (() => { throw new Error('JWT_SECRET must be set in production') })()
        : 'dev-only-salinity-shield-secret-change-in-prod'
    ),
    requireAuth: !((process.env.NODE_ENV || 'development') === 'development' && process.env.REQUIRE_AUTH === 'false'),
    accessTtlSeconds: parseInt(process.env.JWT_ACCESS_TTL || process.env.AUTH_TOKEN_TTL_SECONDS || '3600', 10),
    refreshTtlSeconds: parseInt(process.env.JWT_REFRESH_TTL || '604800', 10),
    tokenTtlSeconds: parseInt(process.env.JWT_ACCESS_TTL || process.env.AUTH_TOKEN_TTL_SECONDS || '3600', 10),
  },

  mqtt: {
    enabled: process.env.MQTT_ENABLED === 'true',
    brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    username: process.env.MQTT_USERNAME || '',
    password: process.env.MQTT_PASSWORD || '',
    topicPrefix: process.env.MQTT_TOPIC_PREFIX || 'salinity-shield/devices',
    clientId: process.env.MQTT_CLIENT_ID || `salinity-shield-backend-${process.pid}`,
    keepalive: parseInt(process.env.MQTT_KEEPALIVE || '30', 10),
    reconnectPeriod: parseInt(process.env.MQTT_RECONNECT_PERIOD || '5000', 10),
    connectTimeout: parseInt(process.env.MQTT_CONNECT_TIMEOUT || '10000', 10),
    tlsEnabled: process.env.MQTT_TLS_ENABLED === 'true',
    caCertPath: process.env.MQTT_CA_CERT_PATH || '',
    clientCertPath: process.env.MQTT_CLIENT_CERT_PATH || '',
    clientKeyPath: process.env.MQTT_CLIENT_KEY_PATH || '',
    protocolVersion: parseInt(process.env.MQTT_PROTOCOL_VERSION || '5', 10),
  },

  notifications: {
    provider: (process.env.NOTIFICATION_PROVIDER || 'mock').toLowerCase().trim(),
    twilioAccountSid: process.env.TWILIO_ACCOUNT_SID || '',
    twilioAuthToken: process.env.TWILIO_AUTH_TOKEN || '',
    twilioFromNumber: process.env.TWILIO_FROM_NUMBER || '',
  },

  database: {
    url: process.env.DATABASE_URL || '',
  },
}

export function validateStartupConfig() {
  validateAIConfig()
  if (!config.database.url) {
    throw new Error('[Config] DATABASE_URL is required')
  }
  if (!config.auth.requireAuth) {
    console.warn('⚠️  [SECURITY WARNING] Authentication is DISABLED (NODE_ENV=development & REQUIRE_AUTH=false). Never use this in production!')
  }
}

export function logAIDiagnostics() {
  console.log('[AI] --- Configuration Diagnostics ---')
  console.log('[AI] Provider:         ', config.ai.provider)
  console.log('[AI] Ollama Base URL:  ', config.ai.ollama.baseUrl)
  console.log('[AI] Ollama Model:     ', config.ai.ollama.model)
  console.log('[AI] Timeout (ms):     ', config.ai.timeoutMs)
  console.log('[AI] Max Retries:      ', config.ai.maxRetries)
  console.log('[AI] Fallback Enabled: ', config.ai.enableFallback)
  console.log('[AI] ---------------------------------')
}
