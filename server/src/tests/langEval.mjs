/**
 * Phase 7.3 AI Language Generation-Quality Evaluation (EN / HI / GU)
 * Evaluates live Ollama generation quality (structured JSON, target script, non-English check,
 * required fields, fallback rate) across server/src/tests/fixtures/gu_hi_eval.json.
 * Exits 0 cleanly with "SKIPPED (provider offline)" when Ollama is unreachable.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { aiConfig } from '../ai/providers/aiConfig.js'
import { runChatAdvisor } from '../ai/agents/chatAdvisor.js'
import { runFarmerAlertAgent } from '../ai/agents/farmerAlertAgent.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fixturePath = path.join(__dirname, 'fixtures', 'gu_hi_eval.json')
const cases = JSON.parse(fs.readFileSync(fixturePath, 'utf8'))

function hasDevanagari(text) { return /[\u0900-\u097F]/.test(text) }
function hasGujarati(text) { return /[\u0A80-\u0AFF]/.test(text) }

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
  console.log(`SKIPPED (provider offline at ${aiConfig.ollama.baseUrl})`)
  process.exit(0)
}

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

const results = []
let fallbackCount = 0
let scriptPass = 0

for (const item of cases) {
  const reply = await runChatAdvisor({
    farm: sampleFarm,
    latestReading: sampleReading,
    latestRisk: sampleRisk,
    question: item.prompt,
    language: item.lang,
  })
  if (reply.isFallback) fallbackCount++
  const text = reply.answer || ''
  const scriptOk = item.lang === 'hi'
    ? hasDevanagari(text)
    : item.lang === 'gu'
      ? hasGujarati(text)
      : text.length > 10
  if (scriptOk) scriptPass++
  results.push({ id: item.id, lang: item.lang, isFallback: reply.isFallback, scriptOk, len: text.length })
}

// Structured agent JSON check for en/hi/gu
const structuredChecks = []
for (const lang of ['en', 'hi', 'gu']) {
  const res = await runFarmerAlertAgent({ farm: sampleFarm, reading: sampleReading, riskResult: sampleRisk }, lang)
  const out = res?.output || {}
  const validFields = Boolean(
    typeof out.alertTitle === 'string' && out.alertTitle.trim() &&
    typeof out.situationExplained === 'string' && out.situationExplained.trim() &&
    Array.isArray(out.topThreeActions) && out.topThreeActions.length > 0
  )
  structuredChecks.push({ lang, isFallback: res.isFallback, validFields })
}

const dateStr = new Date().toISOString().slice(0, 10)
const outDir = path.join(__dirname, 'results')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, `langEval-${dateStr}.json`)
const summary = {
  evaluatedAt: new Date().toISOString(),
  model: aiConfig.ollama.model,
  totalPrompts: cases.length,
  scriptPassCount: scriptPass,
  fallbackRate: Math.round((fallbackCount / cases.length) * 1000) / 1000,
  structuredChecks,
  results,
}
fs.writeFileSync(outFile, JSON.stringify(summary, null, 2))
console.log(`Saved generation-quality eval to ${outFile}`)
