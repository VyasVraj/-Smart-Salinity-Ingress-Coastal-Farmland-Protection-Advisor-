/**
 * Open-Source AI Provider End-to-End Test
 * Run: node server/src/tests/aiProviderTest.mjs
 */

import { getAIProvider } from '../ai/providers/providerFactory.js'
import { generateChatAI } from '../ai/aiService.js'

console.log('\n=== Open-Source AI Provider End-to-End Test ===')
const provider = getAIProvider()
const meta = provider.getMetadata()
console.log('Provider:', meta.provider)
console.log('Model:   ', meta.model)
console.log('Base URL:', meta.baseUrl || 'N/A')

const health = await provider.healthCheck()
console.log('Health:  ', health)

if (!health.ok) {
  console.warn('⚠ AI Provider not currently reachable or model not pulled:', health.details)
  process.exit(2)
}

const chatRes = await generateChatAI(
  'You are a helpful agricultural assistant. Answer in one concise sentence.',
  'What is soil salinity and why does it matter for coastal farmers?',
  { params: { max_new_tokens: 80, temperature: 0.3 } }
)

if (!chatRes.success) {
  console.error('✗ Chat generation failed:', chatRes.error)
  process.exit(1)
}

console.log('✓ Real AI response received in', chatRes.latencyMs, 'ms')
console.log('Response:', chatRes.text)
process.exit(0)
