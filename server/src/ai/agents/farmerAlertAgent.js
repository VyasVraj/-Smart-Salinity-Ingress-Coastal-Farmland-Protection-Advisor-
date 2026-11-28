/**
 * Farmer Alert & Advisory Agent
 * Produces multilingual farmer-friendly advisories (en | hi | gu)
 */

import { generateStructuredAI, generateFallback } from '../aiService.js'
import { buildFarmerAlertPrompt } from '../prompts/farmerAlertPrompt.js'

/**
 * @param {object} ctx
 * @param {string} language - 'en' | 'hi' | 'gu'
 */
export async function runFarmerAlertAgent(ctx, language = ctx?.language || 'en') {
  const lang = ['en', 'hi', 'gu'].includes(language) ? language : 'en'
  const ctxWithLang = { ...ctx, language: lang }
  const prompt = buildFarmerAlertPrompt(ctxWithLang)
  // BUG-002 fix: 900 tokens prevents Hindi/Gujarati Unicode JSON truncation
  const result = await generateStructuredAI('FarmerAlertAgent', prompt, { params: { max_new_tokens: 900 } })

  const output = result.success && result.data
    ? { ...result.data, language: lang }
    : generateFallback('FarmerAlertAgent', ctxWithLang, lang)

  return {
    type: 'ALERT',
    output,
    isDemo: result.isDemo || !result.success,
    isFallback: !result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    language: lang,
  }
}
