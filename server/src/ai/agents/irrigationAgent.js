/**
 * Irrigation Advisory Agent
 */

import { generateStructuredAI, generateFallback } from '../aiService.js'
import { buildIrrigationPrompt } from '../prompts/irrigationPrompt.js'

/**
 * @param {object} ctx
 */
export async function runIrrigationAgent(ctx) {
  const prompt = buildIrrigationPrompt(ctx)
  const result = await generateStructuredAI('IrrigationAgent', prompt, { params: { max_new_tokens: 600 } })

  const output = result.success && result.data
    ? result.data
    : generateFallback('IrrigationAgent', ctx, 'en')

  return {
    type: 'IRRIGATION',
    output,
    isDemo: result.isDemo || !result.success,
    isFallback: !result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    language: 'en',
  }
}
