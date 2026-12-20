/**
 * Salinity Shield AI — Centralized AI Configuration
 *
 * Validates AI provider settings at startup without hardcoding secrets.
 */

import dotenv from 'dotenv'
dotenv.config()

export const aiConfig = {
  provider: (process.env.AI_PROVIDER || 'ollama').toLowerCase().trim(),
  fallbackProvider: (process.env.AI_FALLBACK_PROVIDER || 'none').toLowerCase().trim(),
  ollama: {
    baseUrl: (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/+$/, ''),
    model: (process.env.OLLAMA_MODEL || 'qwen2.5:3b').trim(),
  },
  timeoutMs: Math.max(5000, parseInt(process.env.AI_REQUEST_TIMEOUT_MS || '60000', 10)),
  maxRetries: Math.max(0, Math.min(5, parseInt(process.env.AI_MAX_RETRIES || '2', 10))),
  enableFallback: process.env.AI_ENABLE_FALLBACK !== 'false',
  maxConcurrent: Math.max(1, Math.min(6, parseInt(process.env.AI_MAX_CONCURRENT || '2', 10))),
}

const VALID_PROVIDERS = ['ollama', 'mock']
const VALID_FALLBACK_PROVIDERS = ['none', 'ollama', 'mock']

export function validateAIConfig() {
  const errors = []
  if (!VALID_PROVIDERS.includes(aiConfig.provider)) {
    errors.push(`Invalid AI_PROVIDER "${aiConfig.provider}". Must be one of: ${VALID_PROVIDERS.join(', ')}`)
  }
  if (!VALID_FALLBACK_PROVIDERS.includes(aiConfig.fallbackProvider)) {
    errors.push(`Invalid AI_FALLBACK_PROVIDER "${aiConfig.fallbackProvider}". Must be one of: ${VALID_FALLBACK_PROVIDERS.join(', ')}`)
  }
  if (aiConfig.provider === 'ollama') {
    if (!aiConfig.ollama.baseUrl.startsWith('http://') && !aiConfig.ollama.baseUrl.startsWith('https://')) {
      errors.push(`Invalid OLLAMA_BASE_URL "${aiConfig.ollama.baseUrl}". Must start with http:// or https://`)
    }
    if (!aiConfig.ollama.model) {
      errors.push('OLLAMA_MODEL must not be empty when AI_PROVIDER=ollama')
    }
  }
  if (Number.isNaN(aiConfig.timeoutMs)) {
    errors.push('AI_REQUEST_TIMEOUT_MS must be a valid integer')
  }
  if (errors.length > 0) {
    throw new Error(`[AI Config] Invalid configuration:\n  - ${errors.join('\n  - ')}`)
  }
  return aiConfig
}
