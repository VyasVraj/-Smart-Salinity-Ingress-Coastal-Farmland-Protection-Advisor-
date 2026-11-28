/**
 * Land Reclamation Agent
 */

import { generateStructuredAI, generateFallback } from '../aiService.js'
import { buildReclamationPrompt } from '../prompts/reclamationPrompt.js'

/**
 * @param {object} ctx
 */
export async function runLandReclamationAgent(ctx) {
  const prompt = buildReclamationPrompt(ctx)
  const result = await generateStructuredAI('LandReclamationAgent', prompt, { params: { max_new_tokens: 650 } })

  const output = result.success && result.data
    ? result.data
    : generateFallback('LandReclamationAgent', ctx, 'en')

  return {
    type: 'RECLAMATION',
    output,
    isDemo: result.isDemo || !result.success,
    isFallback: !result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    language: 'en',
  }
}
