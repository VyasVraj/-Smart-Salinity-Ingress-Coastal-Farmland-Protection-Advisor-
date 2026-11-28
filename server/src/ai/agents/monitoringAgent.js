/**
 * Soil & Groundwater Salinity Monitoring Agent
 */

import { generateStructuredAI, generateFallback } from '../aiService.js'
import { buildMonitoringPrompt } from '../prompts/monitoringPrompt.js'

/**
 * @param {object} ctx - { farm, reading, riskResult, history }
 * @returns {Promise<{type: string, output: object, isDemo: boolean, isFallback: boolean, provider: string, model: string, latencyMs: number, language: string}>}
 */
export async function runMonitoringAgent(ctx) {
  const prompt = buildMonitoringPrompt(ctx)
  const result = await generateStructuredAI('MonitoringAgent', prompt, { params: { max_new_tokens: 550 } })

  const output = result.success && result.data
    ? result.data
    : generateFallback('MonitoringAgent', ctx, 'en')

  return {
    type: 'MONITORING',
    output,
    isDemo: result.isDemo || !result.success,
    isFallback: !result.success,
    provider: result.provider,
    model: result.model,
    latencyMs: result.latencyMs,
    language: 'en',
  }
}
