/**
 * Salinity Shield AI — Ollama Open-Source AI Provider
 *
 * Communicates with local or self-hosted Ollama HTTP API (/api/chat, /api/generate, /api/tags).
 * Implements AbortController timeouts, bounded retries, JSON extraction, and error normalization.
 */

import { AIProvider } from './AIProvider.js'
import { aiConfig } from './aiConfig.js'
import { getModelInfo } from './modelRegistry.js'

function classifyOllamaError(err, baseUrl = aiConfig.ollama.baseUrl, model = aiConfig.ollama.model, timeoutMs = aiConfig.timeoutMs) {
  const msg = err?.message || String(err)
  if (err?.name === 'AbortError' || msg.includes('timed out')) {
    return { type: 'TIMEOUT', message: `Ollama request timed out after ${timeoutMs}ms` }
  }
  if (msg.includes('ECONNREFUSED') || msg.includes('fetch failed') || msg.includes('ENOTFOUND')) {
    return { type: 'UNREACHABLE', message: `Cannot reach Ollama at ${baseUrl}. Start Ollama with: ollama serve` }
  }
  if (msg.includes('(404)') || msg.includes('not found')) {
    return { type: 'MODEL_NOT_FOUND', message: `Model "${model}" not found in Ollama. Run: ollama pull ${model}` }
  }
  return { type: 'PROVIDER_ERROR', message: msg.slice(0, 300) }
}

export class OllamaProvider extends AIProvider {
  constructor(config = aiConfig) {
    super('ollama')
    this.baseUrl = config.ollama.baseUrl
    this.model = config.ollama.model
    this.timeoutMs = config.timeoutMs
    this.maxRetries = config.maxRetries
  }

  getMetadata() {
    return {
      provider: 'ollama',
      model: this.model,
      baseUrl: this.baseUrl,
      modelInfo: getModelInfo(this.model),
    }
  }

  async healthCheck() {
    const start = Date.now()
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`, { signal: controller.signal })
      clearTimeout(timer)
      if (!res.ok) {
        return {
          ok: false,
          provider: 'ollama',
          model: this.model,
          details: `Ollama HTTP ${res.status}`,
          latencyMs: Date.now() - start,
        }
      }
      const data = await res.json()
      const models = (data.models || []).map(m => m.name)
      const modelAvailable = models.some(name => name === this.model || name.startsWith(`${this.model}:`))
      return {
        ok: modelAvailable,
        provider: 'ollama',
        model: this.model,
        installedModels: models,
        details: modelAvailable
          ? `Ollama online with model ${this.model}`
          : `Ollama online, but model "${this.model}" is not pulled yet. Run: ollama pull ${this.model}`,
        latencyMs: Date.now() - start,
      }
    } catch (err) {
      clearTimeout(timer)
      const classified = classifyOllamaError(err, this.baseUrl, this.model, 5000)
      return {
        ok: false,
        provider: 'ollama',
        model: this.model,
        details: classified.message,
        latencyMs: Date.now() - start,
      }
    }
  }

  async _fetchWithRetry(path, body, timeoutOverrideMs) {
    const timeout = timeoutOverrideMs || this.timeoutMs
    let lastErr = null
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeout)
      try {
        const res = await fetch(`${this.baseUrl}${path}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: controller.signal,
        })
        clearTimeout(timer)
        if (!res.ok) {
          const text = await res.text()
          const err = new Error(`Ollama error (${res.status}): ${text.slice(0, 300)}`)
          if (res.status === 404) throw err // do not retry missing model
          lastErr = err
          continue
        }
        return await res.json()
      } catch (err) {
        clearTimeout(timer)
        lastErr = err
        if (err.message?.includes('(404)')) break
      }
    }
    throw lastErr
  }

  async generateText(prompt, options = {}) {
    const start = Date.now()
    const modelToUse = options.model || this.model
    try {
      const data = await this._fetchWithRetry('/api/generate', {
        model: modelToUse,
        prompt,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.35,
          top_p: options.top_p ?? 0.9,
          repeat_penalty: options.repeat_penalty ?? 1.2,
          repeat_last_n: options.repeat_last_n ?? 128,
          num_predict: options.max_new_tokens ?? 600,
        },
      }, options.timeoutMs)

      const text = (data.response || '').trim()
      if (!text) {
        return { success: false, text: '', provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start, error: 'Empty response from Ollama', errorType: 'EMPTY' }
      }
      return { success: true, text, provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start }
    } catch (err) {
      const classified = classifyOllamaError(err, this.baseUrl, modelToUse, options.timeoutMs || this.timeoutMs)
      return { success: false, text: '', provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start, error: classified.message, errorType: classified.type }
    }
  }

  async generateChat(messages, options = {}) {
    const start = Date.now()
    const modelToUse = options.model || this.model
    try {
      const data = await this._fetchWithRetry('/api/chat', {
        model: modelToUse,
        messages,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.35,
          top_p: options.top_p ?? 0.9,
          repeat_penalty: options.repeat_penalty ?? 1.2,
          repeat_last_n: options.repeat_last_n ?? 128,
          num_predict: options.max_new_tokens ?? 600,
        },
      }, options.timeoutMs)

      const text = (data.message?.content || '').trim()
      if (!text) {
        return { success: false, text: '', provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start, done: data.done ?? true, doneReason: data.done_reason || null, error: 'Empty chat response from Ollama', errorType: 'EMPTY' }
      }
      return { success: true, text, provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start, done: data.done ?? true, doneReason: data.done_reason || null }
    } catch (err) {
      const classified = classifyOllamaError(err, this.baseUrl, modelToUse, options.timeoutMs || this.timeoutMs)
      return { success: false, text: '', provider: 'ollama', model: modelToUse, latencyMs: Date.now() - start, error: classified.message, errorType: classified.type }
    }
  }

  async generateStructured(messages, options = {}) {
    const start = Date.now()
    try {
      const data = await this._fetchWithRetry('/api/chat', {
        model: this.model,
        messages,
        format: 'json',
        stream: false,
        options: {
          temperature: options.temperature ?? 0.3,
          num_predict: options.max_new_tokens ?? 850,
        },
      }, options.timeoutMs)

      const raw = (data.message?.content || '').trim()
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return { success: false, data: null, raw, provider: 'ollama', model: this.model, latencyMs: Date.now() - start, error: 'Response did not contain JSON', errorType: 'PARSE' }
      }
      const parsed = JSON.parse(jsonMatch[0])
      return { success: true, data: parsed, raw, provider: 'ollama', model: this.model, latencyMs: Date.now() - start }
    } catch (err) {
      const classified = classifyOllamaError(err, this.baseUrl, this.model, options.timeoutMs || this.timeoutMs)
      return { success: false, data: null, raw: '', provider: 'ollama', model: this.model, latencyMs: Date.now() - start, error: classified.message, errorType: classified.type }
    }
  }
}
