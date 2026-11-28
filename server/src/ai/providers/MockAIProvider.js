/**
 * Salinity Shield AI — Mock AI Provider (for isolated unit/CI tests ONLY)
 */

import { AIProvider } from './AIProvider.js'

export class MockAIProvider extends AIProvider {
  constructor(options = {}) {
    super('mock')
    this.model = options.model || 'mock-deterministic-v1'
    this.shouldFail = options.shouldFail || false
  }

  getMetadata() {
    return { provider: 'mock', model: this.model }
  }

  async healthCheck() {
    return {
      ok: !this.shouldFail,
      provider: 'mock',
      model: this.model,
      details: this.shouldFail ? 'Mock failure mode' : 'Mock provider ready (test mode)',
      latencyMs: 1,
    }
  }

  async generateText(prompt) {
    if (this.shouldFail) {
      return { success: false, text: '', provider: 'mock', model: this.model, latencyMs: 1, error: 'Mock error', errorType: 'PROVIDER_ERROR' }
    }
    return {
      success: true,
      text: `[MOCK_AI] Response for prompt (${prompt.slice(0, 40)}...)`,
      provider: 'mock',
      model: this.model,
      latencyMs: 1,
    }
  }

  async generateChat(messages) {
    if (this.shouldFail) {
      return { success: false, text: '', provider: 'mock', model: this.model, latencyMs: 1, error: 'Mock error', errorType: 'PROVIDER_ERROR' }
    }
    const last = messages[messages.length - 1]?.content || ''
    return {
      success: true,
      text: `[MOCK_AI] Contextual chat reply to: ${last.slice(0, 80)}`,
      provider: 'mock',
      model: this.model,
      latencyMs: 1,
    }
  }

  async generateStructured() {
    if (this.shouldFail) {
      return { success: false, data: null, raw: '', provider: 'mock', model: this.model, latencyMs: 1, error: 'Mock error', errorType: 'PROVIDER_ERROR' }
    }
    return {
      success: false,
      data: null,
      raw: '',
      provider: 'mock',
      model: this.model,
      latencyMs: 1,
      error: 'Mock structured provider delegates to deterministic fallback',
      errorType: 'MOCK',
    }
  }
}
