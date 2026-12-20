/**
 * Phase 5 Multilingual Evaluation Script (EN / HI / GU)
 * Verifies domain classification on 30 curated prompts and optionally tests
 * live Ollama responses when Ollama is reachable.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { classifyQuestion } from '../ai/domainClassifier.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { aiConfig } from '../ai/providers/aiConfig.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fixturePath = path.join(__dirname, 'fixtures', 'gu_hi_eval.json')
const cases = JSON.parse(fs.readFileSync(fixturePath, 'utf8'))

let passed = 0
let failed = 0

console.log('\n🌐 Multilingual Domain & Language Evaluation (30 prompts)\n')

for (const item of cases) {
  const res = classifyQuestion(item.prompt)
  if (res.category === item.expectedCategory) {
    passed++
  } else {
    failed++
    console.error(`  [FAIL] ${item.id} (${item.lang}): expected ${item.expectedCategory}, got ${res.category}`)
  }
}

console.log(`  Domain classification: ${passed}/${cases.length} passed`)

// Optional live Ollama check (only if reachable)
let ollamaUp = false
try {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1500)
  const r = await fetch(`${aiConfig.ollama.baseUrl}/api/tags`, { signal: controller.signal })
  clearTimeout(timer)
  ollamaUp = r.ok
} catch {
  ollamaUp = false
}

if (!ollamaUp) {
  console.log(`  [SKIPPED] Live Ollama check: Ollama unreachable at ${aiConfig.ollama.baseUrl}`)
} else {
  const sampleFarm = {
    farmName: 'Coastal Farm — Bhavnagar A',
    district: 'Bhavnagar',
    location: 'Ghogha Coast',
    farmerName: 'Test Farmer',
    currentCrop: 'Cotton',
    soilType: 'Clay Loam',
    irrigationSource: 'Borewell',
    landArea: 4.5,
  }
  const sampleReading = {
    timestamp: new Date().toISOString(),
    source: 'SENSOR',
    qualityStatus: 'VALID',
    soilEC: 6.2,
    groundwaterEC: 4.1,
    tds: 2624,
    soilPH: 7.9,
    moisture: 36,
    waterLevel: 2.4,
  }
  const sampleRisk = {
    riskLevel: 'HIGH',
    riskScore: 68,
    trend: 'WORSENING',
    trendChangePercent: 14.2,
    reasoningSummary: 'Elevated soil EC and groundwater EC.',
  }

  for (const sampleId of ['en-01', 'hi-01', 'gu-01']) {
    const item = cases.find(c => c.id === sampleId)
    const reply = await runChatAdvisor({
      farm: sampleFarm,
      latestReading: sampleReading,
      latestRisk: sampleRisk,
      question: item.prompt,
      language: item.lang,
    })
    if (reply?.answer && !reply.isFallback && Array.isArray(reply.sources)) {
      passed++
      console.log(`  [PASS] Live Ollama ${item.lang} reply (${reply.sources.length} cited sources)`)
    } else if (reply?.isFallback) {
      console.log(`  [SKIPPED] Live Ollama ${item.lang} fell back (${reply.error || 'model unavailable'})`)
    } else {
      failed++
      console.error(`  [FAIL] Live Ollama ${item.lang} returned invalid response`)
    }
  }
}

console.log(`\n📊 LangEval Summary: ${passed} passed, ${failed} failed\n`)
if (failed > 0) process.exit(1)
