/**
 * Salinity Shield AI — Abstract AI Provider Interface
 *
 * All AI inference providers (Ollama, Mock, or future self-hosted vLLM/TGI)
 * must implement this interface so agents, chat, and analytics remain
 * completely independent of the underlying runtime.
 */

export class AIProvider {
  constructor(name = 'base') {
    this.name = name
  }

  /** @returns {Promise<{ok: boolean, provider: string, model: string, details?: string, latencyMs?: number}>} */
  async healthCheck() {
    throw new Error(`${this.name}: healthCheck() not implemented`)
  }

  /** @returns {{ provider: string, model: string, baseUrl?: string }} */
  getMetadata() {
    throw new Error(`${this.name}: getMetadata() not implemented`)
  }

  /**
   * Free-form text generation
   * @param {string} prompt
   * @param {object} options
   * @returns {Promise<{success: boolean, text: string, provider: string, model: string, latencyMs: number, error?: string, errorType?: string}>}
   */
  async generateText(prompt, options = {}) {
    throw new Error(`${this.name}: generateText() not implemented`)
  }

  /**
   * Multi-turn chat generation
   * @param {Array<{role: 'system'|'user'|'assistant', content: string}>} messages
   * @param {object} options
   * @returns {Promise<{success: boolean, text: string, provider: string, model: string, latencyMs: number, error?: string, errorType?: string}>}
   */
  async generateChat(messages, options = {}) {
    throw new Error(`${this.name}: generateChat() not implemented`)
  }

  /**
   * Structured JSON generation
   * @param {Array<{role: string, content: string}>} messages
   * @param {object} options
   * @returns {Promise<{success: boolean, data: object|null, raw: string, provider: string, model: string, latencyMs: number, error?: string, errorType?: string}>}
   */
  async generateStructured(messages, options = {}) {
    throw new Error(`${this.name}: generateStructured() not implemented`)
  }
}
