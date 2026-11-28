/**
 * Salinity-Resistant Crop Advisory Agent
 */

import { generateStructuredAI, generateFallback } from '../aiService.js'
import { buildCropAdvisoryPrompt } from '../prompts/cropAdvisoryPrompt.js'

/**
 * @param {object} ctx
 */
export async function runCropAdvisoryAgent(ctx) {
  const prompt = buildCropAdvisoryPrompt(ctx)
  const result = await generateStructuredAI('CropAdvisoryAgent', prompt, { params: { max_new_tokens: 750 } })

  const output = result.success && result.data
    ? result.data
    : generateFallback('CropAdvisoryAgent', ctx, 'en')

  return {
    type: 'CROP',
    output,
    isDemo: result.isDemo || !result.success,
    isFallback: !result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    language: 'en',
  }
}
