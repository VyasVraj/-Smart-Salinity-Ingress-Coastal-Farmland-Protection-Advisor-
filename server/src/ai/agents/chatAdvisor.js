/**
 * Chat Advisory Agent — handles contextual multi-turn AI chat via provider abstraction
 *
 * Features:
 * - Strict farm-only domain classification (rejects non-farm / prompt-injection queries)
 * - Question intent detection (10 farm intents across EN / HI / GU)
 * - Verified farm-context grounding & Gujarati perspective/grammar rules
 * - Permanent degeneration, truncation, script & semantic relevance validation
 * - Language-isolated conversation history (never mixes EN/HI/GU assistant turns)
 * - Farm-grounded deterministic fallbacks + optional Gujarati stronger-model routing
 */

import crypto from 'node:crypto'
import { generateChatAI } from '../aiService.js'
import { getAIProvider } from '../providers/providerFactory.js'
import { aiConfig } from '../providers/aiConfig.js'
import { classifyQuestion, getDomainResponseMessage } from '../domainClassifier.js'
import { searchKnowledge } from '../../knowledge/agriKnowledgeBase.js'
import {
  detectFarmQuestionIntent,
  detectTextLanguage,
  buildVerifiedFarmContext,
  validateChatResponse,
  isDegenerateText,
  buildDeterministicChatFallback,
} from '../chatIntentAndValidator.js'

const LANG_LABELS = {
  en: 'English',
  hi: 'Hindi (हिंदी)',
  gu: 'Gujarati (ગુજરાતી)',
}

let _cachedModels = { fetchedAt: 0, models: [] }
async function getInstalledOllamaModels() {
  if (aiConfig.provider !== 'ollama') return []
  if (Date.now() - _cachedModels.fetchedAt < 60_000) return _cachedModels.models
  try {
    const provider = getAIProvider()
    if (typeof provider.healthCheck === 'function') {
      const h = await provider.healthCheck()
      if (Array.isArray(h?.installedModels)) {
        _cachedModels = { fetchedAt: Date.now(), models: h.installedModels }
        return _cachedModels.models
      }
    }
  } catch {}
  return []
}

async function resolveChatModelForLanguage(lang) {
  if (aiConfig.provider !== 'ollama') return { model: undefined, indicFallbackOnly: false }
  if (lang === 'gu' || lang === 'hi') {
    const preferred = process.env.OLLAMA_INDIC_MODEL || process.env.OLLAMA_GUJARATI_MODEL || 'qwen2.5:7b'
    if (aiConfig.ollama.model === preferred || aiConfig.ollama.model.startsWith(`${preferred}:`)) {
      return { model: preferred, indicFallbackOnly: false }
    }
    const installed = await getInstalledOllamaModels()
    if (installed.some(m => m === preferred || m.startsWith(`${preferred}:`))) {
      return { model: preferred, indicFallbackOnly: false }
    }
    if (installed.length > 0) {
      console.warn(`[ChatAdvisor] Preferred ${lang} model "${preferred}" is not available in Ollama; using enhanced deterministic fallback.`)
      return { model: undefined, indicFallbackOnly: true }
    }
  }
  return { model: undefined, indicFallbackOnly: false }
}

function getPerspectiveRules(lang) {
  if (lang === 'gu') {
    return [
      'GUJARATI GRAMMAR & PERSPECTIVE RULES (STRICT):',
      '- Address the farmer respectfully as "તમે" ("તમારો પાક", "તમારી જમીન", "તમારું ખેતર", "તમારે").',
      '- NEVER mirror the farmer\'s first-person "મારો / મારી / મારું / મારે" as if the assistant owns the farm.',
      '- Use short, clear, natural Gujarati sentences. Avoid repeating any word or phrase.',
      '- Keep standard agricultural terms/units (EC, dS/m, pH, TDS) readable.',
    ].join('\n')
  }
  if (lang === 'hi') {
    return [
      'HINDI PERSPECTIVE RULES:',
      '- Address the farmer respectfully as "आप" ("आपकी फसल", "आपकी मिट्टी", "आपका खेत", "आपको").',
      '- Never mirror "मेरी फसल / मेरा खेत" as if the assistant owns the farm.',
      '- Use short, clear Hindi sentences without repetition.',
    ].join('\n')
  }
  return 'Use clear, concise, practical farmer-facing English addressed directly to the farmer ("you / your crop / your farm").'
}

export async function runChatAdvisor({
  question,
  farm,
  latestReading,
  latestRisk,
  recentAdvisories,
  forecastSummary = null,
  history = [],
  language = 'en',
}) {
  const requestId = crypto.randomBytes(4).toString('hex')
  const lang = LANG_LABELS[language] ? language : 'en'

  // 1. Strict farm-domain classification
  const classification = classifyQuestion(question)
  if (classification.category !== 'FARM_RELATED') {
    return {
      answer: getDomainResponseMessage(classification.category, lang),
      isDemo: false,
      isFallback: false,
      provider: 'domain-guard',
      model: 'policy-v1',
      classification: classification.category,
      intent: 'OUT_OF_DOMAIN',
      latencyMs: 0,
    }
  }

  if (!farm) {
    return {
      answer: 'Please select a farm to get personalized advice.',
      isDemo: false,
      isFallback: false,
      provider: 'none',
      model: 'none',
      classification: classification.category,
      intent: 'NO_FARM',
    }
  }

  const { intent } = detectFarmQuestionIntent(question)
  const ctx = buildVerifiedFarmContext({ farm, latestReading, latestRisk, recentAdvisories, forecastSummary })
  const langLabel = LANG_LABELS[lang]
  const topKnowledge = searchKnowledge(question, lang, 3)
  const sources = topKnowledge.map(s => ({ id: s.id, title: s.title, standard: s.standard }))
  const knowledgeBlock = topKnowledge
    .map(s => `- [${s.id}] ${s.title} (${s.standard}): ${s.scientificContent}`)
    .join('\n')

  const systemPrompt = `You are Salinity Shield AI, a specialized agricultural and coastal soil salinity advisor for Gujarat farmers.

Domain & Safety Rules:
1. Answer the EXACT question intent (${intent}) in the first 1-2 sentences, then explain your farm situation and practical next steps.
2. Base ALL farm facts ONLY on the verified FARM CONTEXT below. Never invent or alter EC readings, risk scores, yield loss, or crop names.
3. If data is Unavailable or STALE, explicitly state that limitation. Never treat unavailable data as 0.
4. Distinguish immediate crop protection (for an existing standing crop) from next-season crop selection and long-term reclamation.
5. Never recommend gypsum for pure saline soil without sodic/pH assessment, and never advise uprooting an existing crop solely because risk is high.
6. Respond ENTIRELY in ${langLabel} using proper script.
${getPerspectiveRules(lang)}

REFERENCE KNOWLEDGE SOURCES:
${knowledgeBlock}

FARM CONTEXT (Authorized Farm Only):
- Farm: ${farm.farmName} (${farm.district}, ${farm.location})
- Crop: ${farm.currentCrop || 'Unavailable'} | Soil: ${farm.soilType || 'Unavailable'} (${farm.soilTexture || 'MODERATE'}) | Irrigation: ${farm.irrigationSource || 'Unavailable'} | Area: ${farm.landArea} ha
${ctx.cropSpec ? `- FAO Crop Tolerance (${farm.currentCrop}): Threshold ECt = ${ctx.cropSpec.threshold} dS/m, Slope = ${ctx.cropSpec.slope}%/dS/m` : ''}
${ctx.yieldLoss ? `- Deterministic Yield Impact: ${ctx.yieldLoss.estimatedYieldLossPercent}% est. loss` : ''}
${ctx.hasReading
  ? `LATEST READING (${new Date(latestReading.timestamp).toISOString()}) [Source: ${ctx.sourceLabel}] [Quality: ${latestReading.qualityStatus || 'VALID'}]${ctx.isStale ? ` [STALE: ${ctx.ageHours}h old]` : ''}:
- Soil EC: ${latestReading.soilEC} dS/m (${ctx.soilClassICAR}) | Groundwater EC: ${latestReading.groundwaterEC} dS/m (${ctx.waterClassBIS}) | TDS: ${latestReading.tds} ppm | Soil pH: ${latestReading.soilPH} | Moisture: ${latestReading.moisture ?? 'Unavailable'}% | Water Level: ${latestReading.waterLevel ?? 'Unavailable'} m`
  : 'LATEST READING: Unavailable (no readings recorded yet).'}
${latestRisk
  ? `DETERMINISTIC RISK ENGINE: Level ${latestRisk.riskLevel} (${latestRisk.riskScore}/100), Trend ${latestRisk.trend} (${latestRisk.trendChangePercent}%). Summary: ${latestRisk.reasoningSummary}`
  : 'RISK ASSESSMENT: Unavailable.'}
${forecastSummary ? `SALINITY FORECAST: ${forecastSummary}` : ''}
${ctx.advisorySummary ? `RECENT ADVISORIES:\n${ctx.advisorySummary}` : ''}`

  // Language-isolated history: exclude incompatible-language & corrupted legacy assistant turns
  const sanitizedHistory = (history || [])
    .filter(m => {
      if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string' || !m.content.trim()) return false
      if (m.language && m.language !== lang) return false
      const detected = detectTextLanguage(m.content)
      if (detected !== 'unknown' && detected !== lang) return false
      if (m.role === 'assistant' && isDegenerateText(m.content, lang)) return false
      return true
    })
    .slice(-6)
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, 800) }))

  const { model: targetModel, indicFallbackOnly } = await resolveChatModelForLanguage(lang)
  if (indicFallbackOnly) {
    const fallbackAnswer = buildDeterministicChatFallback({ lang, intent, ctx })
    return {
      answer: fallbackAnswer,
      isDemo: true,
      isFallback: true,
      fallbackReason: `INDIC_7B_UNAVAILABLE(${lang})`,
      provider: 'ollama',
      model: aiConfig.ollama.model,
      classification: classification.category,
      topic: classification.topic,
      intent,
      validation: { isValid: false, failureReasons: [`INDIC_7B_UNAVAILABLE(${lang})`] },
      latencyMs: 0,
      sources,
    }
  }

  const numPredict = lang === 'gu' || lang === 'hi' ? 650 : 500
  const messages = [
    { role: 'system', content: systemPrompt },
    ...sanitizedHistory,
    { role: 'user', content: `${question}\n\n(Answer intent ${intent} concisely in ${langLabel} addressing the farmer as "you/તમે/आप".)` },
  ]

  let result = await generateChatAI(messages, null, {
    params: {
      model: targetModel,
      max_new_tokens: numPredict,
      temperature: 0.35,
      top_p: 0.9,
      repeat_penalty: 1.2,
      repeat_last_n: 128,
    },
  })

  let validation = result.success
    ? validateChatResponse({ answer: result.text, language: lang, intent, doneReason: result.doneReason, verifiedContext: ctx })
    : { isValid: false, failureReasons: [result.errorType || 'PROVIDER_UNAVAILABLE'] }

  // Bounded 1x regeneration if LLM succeeded but produced degenerate/off-topic/invalid output
  let regenerated = false
  if (result.success && !validation.isValid) {
    regenerated = true
    const retryMessages = [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `${question}\n\nIMPORTANT: Your previous draft failed quality checks (${validation.failureReasons.join(', ')}). Write a clean, non-repetitive, directly relevant answer in ${langLabel} addressing the farmer as "you/તમે/आप".`,
      },
    ]
    const retry = await generateChatAI(retryMessages, null, {
      params: {
        model: targetModel,
        max_new_tokens: numPredict,
        temperature: 0.25,
        top_p: 0.85,
        repeat_penalty: 1.28,
        repeat_last_n: 128,
      },
    })
    if (retry.success) {
      const retryVal = validateChatResponse({ answer: retry.text, language: lang, intent, doneReason: retry.doneReason, verifiedContext: ctx })
      if (retryVal.isValid) {
        result = retry
        validation = retryVal
      }
    }
  }

  console.info('[ChatAdvisor]', JSON.stringify({
    requestId,
    farmId: farm.id,
    language: lang,
    intent,
    model: result.model || targetModel || aiConfig.ollama.model,
    hasReading: ctx.hasReading,
    latencyMs: result.latencyMs || 0,
    regenerated,
    isValid: validation.isValid,
    failureReasons: validation.failureReasons,
    fallbackUsed: !validation.isValid,
  }))

  if (result.success && validation.isValid) {
    return {
      answer: result.text,
      isDemo: result.isDemo,
      isFallback: false,
      fallbackReason: null,
      provider: result.provider,
      model: result.model,
      classification: classification.category,
      topic: classification.topic,
      intent,
      validation,
      latencyMs: result.latencyMs,
      sources,
    }
  }

  const fallbackReason = result.success
    ? validation.failureReasons.join(', ')
    : (result.errorType || result.error || 'PROVIDER_UNAVAILABLE')
  const fallbackAnswer = buildDeterministicChatFallback({ lang, intent, ctx })
  return {
    answer: fallbackAnswer,
    isDemo: true,
    isFallback: true,
    fallbackReason,
    provider: result.provider,
    model: result.model,
    classification: classification.category,
    topic: classification.topic,
    intent,
    validation,
    latencyMs: result.latencyMs,
    error: result.success ? `Rejected invalid LLM output: ${fallbackReason}` : result.error,
    sources,
  }
}
