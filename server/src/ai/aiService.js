/**
 * Salinity Shield AI — Unified Provider-Independent AI Service
 *
 * Replaces the legacy IBM-specific graniteService.js.
 * Features:
 * - Provider abstraction (Ollama / Mock / future vLLM)
 * - Structured JSON generation with Zod validation + bounded repair retry
 * - Conversational chat generation (multi-turn support)
 * - Localized deterministic fallbacks (English, Hindi, Gujarati)
 * - Common response contract: { success, provider, model, data, isDemo, isFallback, error, latencyMs }
 */

import { z } from 'zod'
import { getAIProvider } from './providers/providerFactory.js'
import { aiConfig } from './providers/aiConfig.js'

/**
 * Convert legacy `<|system|>...<|user|>...<|assistant|>` prompt strings
 * into standard OpenAI/Ollama `{ role, content }` message arrays.
 */
export function promptToMessages(prompt) {
  if (Array.isArray(prompt)) return prompt
  const sysMatch = prompt.match(/<\|system\|>([\s\S]*?)<\|user\|>/)
  const userMatch = prompt.match(/<\|user\|>([\s\S]*?)(?:<\|assistant\|>|$)/)
  if (sysMatch && userMatch) {
    return [
      { role: 'system', content: sysMatch[1].trim() },
      { role: 'user', content: userMatch[1].trim() },
    ]
  }
  return [{ role: 'user', content: String(prompt) }]
}

// ── Agent Output Zod Schemas ─────────────────────────────────────────────────
export const AGENT_OUTPUT_SCHEMAS = {
  MonitoringAgent: z.object({
    conditionSummary: z.string().min(5),
    keyFindings: z.array(z.string()).min(1),
    trendInterpretation: z.string().min(3),
    requiresIntervention: z.boolean(),
    interventionUrgency: z.enum(['IMMEDIATE', 'SOON', 'MONITOR']),
    confidenceNote: z.string().optional(),
  }),
  CropAdvisoryAgent: z.object({
    currentCropAssessment: z.string().min(5),
    stressRisk: z.string().min(2),
    recommendations: z.array(z.object({
      crop: z.string().min(1),
      suitability: z.string().min(1),
      reason: z.string().min(1),
      considerations: z.string().optional(),
      confidence: z.string().optional(),
    })).min(1),
    immediateActions: z.array(z.string()).min(1),
    disclaimer: z.string().optional(),
  }),
  IrrigationAgent: z.object({
    waterQualityAssessment: z.string().min(5),
    irrigationGuidance: z.array(z.string()).min(1),
    monitoringPriorities: z.array(z.string()).min(1),
    practicestoAvoid: z.array(z.string()).min(1),
    drainageConsiderations: z.string().min(3),
    whenToSeekExpert: z.string().min(3),
  }),
  LandReclamationAgent: z.object({
    immediateActions: z.array(z.string()).min(1),
    shortTermActions: z.array(z.string()).min(1),
    longTermMonitoring: z.array(z.string()).min(1),
    precautions: z.array(z.string()).min(1),
    whenExpertIsNeeded: z.string().min(3),
    disclaimer: z.string().optional(),
  }),
  FarmerAlertAgent: z.object({
    alertTitle: z.string().min(2),
    greeting: z.string().min(2),
    situationExplained: z.string().min(5),
    riskInPlainLanguage: z.string().min(5),
    topThreeActions: z.array(z.string()).min(1),
    encouragingClose: z.string().min(2),
    language: z.string().optional(),
  }),
  CoastalFarmlandHealthAgent: z.object({
    overallHealth: z.enum(['GOOD', 'WATCH', 'AT_RISK', 'CRITICAL']),
    healthScore: z.number().min(0).max(100),
    salinityStatus: z.string().min(5),
    mainRisk: z.string().min(3),
    trendSummary: z.string().optional(),
    keyFindings: z.array(z.string()).optional(),
    topActions: z.array(z.string()).min(1),
    urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    monitoringRecommendation: z.string().optional(),
    confidenceNote: z.string().optional(),
    disclaimer: z.string().optional(),
  }),
  AutonomousActionAgent: z.object({
    planSummary: z.string(),
    urgency: z.enum(['IMMEDIATE', 'HIGH', 'NORMAL']),
    sequencedSteps: z.array(z.string()),
    farmerExplanation: z.string(),
    safetyCheckPassed: z.boolean(),
  }),
}

/**
 * Generate validated structured JSON from the active AI provider.
 * Includes bounded repair attempt if schema validation fails.
 */
export async function generateStructuredAI(agentName, promptOrMessages, options = {}) {
  const provider = getAIProvider()
  const meta = provider.getMetadata()
  const messages = promptToMessages(promptOrMessages)
  const schema = AGENT_OUTPUT_SCHEMAS[agentName]

  const res = await provider.generateStructured(messages, options.params || {})
  if (res.success && res.data) {
    if (!schema) {
      return {
        success: true,
        provider: res.provider,
        model: res.model,
        data: res.data,
        raw: res.raw,
        isDemo: false,
        isFallback: false,
        error: null,
        latencyMs: res.latencyMs,
      }
    }
    const parsed = schema.safeParse(res.data)
    if (parsed.success) {
      return {
        success: true,
        provider: res.provider,
        model: res.model,
        data: parsed.data,
        raw: res.raw,
        isDemo: false,
        isFallback: false,
        error: null,
        latencyMs: res.latencyMs,
      }
    }

    // One bounded repair attempt
    const repairMessages = [
      ...messages,
      { role: 'assistant', content: res.raw },
      {
        role: 'user',
        content: `Your JSON failed validation (${parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')}). Return ONLY corrected valid JSON matching the exact required keys and types.`,
      },
    ]
    const repair = await provider.generateStructured(repairMessages, options.params || {})
    if (repair.success && repair.data) {
      const reparsed = schema.safeParse(repair.data)
      if (reparsed.success) {
        return {
          success: true,
          provider: repair.provider,
          model: repair.model,
          data: reparsed.data,
          raw: repair.raw,
          isDemo: false,
          isFallback: false,
          error: null,
          latencyMs: res.latencyMs + repair.latencyMs,
        }
      }
    }

    return {
      success: false,
      provider: res.provider,
      model: res.model,
      data: null,
      raw: res.raw,
      isDemo: false,
      isFallback: true,
      error: `Schema validation failed for ${agentName}`,
      errorType: 'VALIDATION',
      latencyMs: res.latencyMs,
    }
  }

  return {
    success: false,
    provider: meta.provider,
    model: meta.model,
    data: null,
    raw: res.raw || '',
    isDemo: meta.provider === 'mock',
    isFallback: true,
    error: res.error || 'AI generation failed',
    errorType: res.errorType || 'PROVIDER_ERROR',
    latencyMs: res.latencyMs || 0,
  }
}

/**
 * Generate conversational prose via the active AI provider.
 * Supports multi-turn message arrays or (systemPrompt, userMessage).
 */
export async function generateChatAI(systemOrMessages, userMessage, options = {}) {
  const provider = getAIProvider()
  const meta = provider.getMetadata()
  const messages = Array.isArray(systemOrMessages)
    ? systemOrMessages
    : [
        { role: 'system', content: systemOrMessages },
        { role: 'user', content: userMessage },
      ]

  const res = await provider.generateChat(messages, options.params || {})
  return {
    success: res.success,
    provider: res.provider || meta.provider,
    model: res.model || meta.model,
    text: res.text || '',
    isDemo: meta.provider === 'mock',
    isFallback: !res.success,
    done: res.done ?? true,
    doneReason: res.doneReason || null,
    error: res.error || null,
    errorType: res.errorType || null,
    latencyMs: res.latencyMs || 0,
  }
}

/**
 * Deterministic localized fallback outputs when AI provider is unavailable.
 */
export function generateFallback(agentName, ctx, language = 'en') {
  const { riskResult, farm } = ctx
  const reading = ctx.reading || ctx.latestReading || {}
  const risk = riskResult || ctx.riskAssessment || {}
  const riskLevel = risk.riskLevel || 'UNKNOWN'
  const trend = risk.trend || 'STABLE'

  if (agentName === 'FarmerAlertAgent') {
    if (language === 'hi') {
      return {
        alertTitle: `[फ़ॉलबैक] ${riskLevel} लवणता चेतावनी`,
        greeting: `प्रिय ${farm?.farmerName || 'किसान भाई'},`,
        situationExplained: `आपके खेत ${farm?.farmName || ''} में मिट्टी की लवणता (EC ${reading.soilEC ?? 'N/A'} dS/m) और ${trend} स्थिति के कारण जोखिम स्तर ${riskLevel} है।`,
        riskInPlainLanguage: riskLevel === 'LOW'
          ? 'अभी आपका खेत सुरक्षित स्थिति में है। नियमित निगरानी जारी रखें।'
          : `आपके खेत पर तुरंत ध्यान देने की आवश्यकता है। लवणता का स्तर ${riskLevel === 'CRITICAL' ? 'अत्यंत गंभीर' : 'उच्च'} है।`,
        topThreeActions: [
          'सिंचाई से पहले बोरवेल/नहर के पानी की EC जांच करें',
          'फसलों में नमक के तनाव (पत्तों का पीला पड़ना/जलना) की जांच करें',
          'उचित जल निकासी और नमक-सहिष्णु फसलों के लिए कृषि विशेषज्ञ से सलाह लें',
        ],
        encouragingClose: 'सही समय पर निगरानी और कदम उठाने से आपकी फसल और मिट्टी सुरक्षित रह सकती है।',
        language: 'hi',
      }
    }
    if (language === 'gu') {
      return {
        alertTitle: `[ફોલબેક] ${riskLevel} ક્ષારતા ચેતવણી`,
        greeting: `પ્રિય ${farm?.farmerName || 'ખેડૂત મિત્ર'},`,
        situationExplained: `તમારા ખેતર ${farm?.farmName || ''} માં માટીની ક્ષારતા (EC ${reading.soilEC ?? 'N/A'} dS/m) અને ${trend} વલણને કારણે જોખમ સ્તર ${riskLevel} છે.`,
        riskInPlainLanguage: riskLevel === 'LOW'
          ? 'હાલમાં તમારું ખેતર સુરક્ષિત સ્થિતિમાં છે. નિયમિત દેખરેખ ચાલુ રાખો.'
          : `તમારા ખેતર પર તાત્કાલિક ધ્યાન આપવાની જરૂર છે. ક્ષારતાનું સ્તર ${riskLevel === 'CRITICAL' ? 'અત્યંત ગંભીર' : 'વધારે'} છે.`,
        topThreeActions: [
          'સિંચાઈ પહેલાં બોરવેલ અથવા નહેરના પાણીની EC તપાસો',
          'પાકમાં ક્ષારના તાણના લક્ષણો (પાંદડા પીળા પડવા) તપાસો',
          'યોગ્ય નિતાર વ્યવસ્થા અને ક્ષાર-સહિષ્ણુ પાક માટે કૃષિ નિષ્ણાતની સલાહ લો',
        ],
        encouragingClose: 'સમયસર દેખરેખ અને યોગ્ય પગલાંથી તમારો પાક અને જમીન સુરક્ષિત રહી શકે છે.',
        language: 'gu',
      }
    }
    return {
      alertTitle: `[FALLBACK] ${riskLevel} Salinity Alert`,
      greeting: `Dear ${farm?.farmerName || 'Farmer'},`,
      situationExplained: `Your farm ${farm?.farmName || ''} has a ${riskLevel} salinity risk (Soil EC: ${reading.soilEC ?? 'N/A'} dS/m) with a ${trend} trend.`,
      riskInPlainLanguage: riskLevel === 'LOW'
        ? 'Your farm is currently within safe limits. Continue routine monitoring.'
        : `Your farm needs attention. Salinity risk is ${riskLevel}.`,
      topThreeActions: [
        'Check your irrigation water EC before watering',
        'Inspect crops for salt stress symptoms',
        'Review crop and drainage guidance with a local agronomist',
      ],
      encouragingClose: 'Timely monitoring helps protect your soil and harvest.',
      language: 'en',
    }
  }

  const fallbacks = {
    MonitoringAgent: {
      conditionSummary: `[FALLBACK] Farm ${farm?.farmName} shows ${riskLevel} risk with ${trend} trend. Soil EC is ${reading.soilEC} dS/m.`,
      keyFindings: [
        `Soil EC: ${reading.soilEC} dS/m`,
        `Groundwater EC: ${reading.groundwaterEC} dS/m`,
        `TDS: ${reading.tds} ppm`,
      ],
      trendInterpretation: `[FALLBACK] The ${trend} trend indicates ${risk.trendChangePercent ?? 0}% change in salinity levels.`,
      requiresIntervention: riskLevel !== 'LOW',
      interventionUrgency: riskLevel === 'CRITICAL' ? 'IMMEDIATE' : riskLevel === 'HIGH' ? 'SOON' : 'MONITOR',
      confidenceNote: `[FALLBACK] Deterministic summary (AI provider ${aiConfig.provider} unavailable).`,
    },
    CropAdvisoryAgent: {
      currentCropAssessment: `[FALLBACK] ${farm?.currentCrop} may face ${riskLevel === 'LOW' ? 'minimal' : 'significant'} salinity stress at Soil EC ${reading.soilEC} dS/m.`,
      stressRisk: riskLevel === 'CRITICAL' ? 'SEVERE' : riskLevel,
      recommendations: [
        { crop: 'Barley (Gujarat variety)', suitability: 'HIGH', reason: 'Tolerates soil EC up to 8 dS/m', considerations: 'Requires good drainage', confidence: '[FALLBACK]' },
        { crop: 'Cotton (Desi)', suitability: 'MODERATE', reason: 'Moderate salinity tolerance', considerations: 'Monitor closely above 4 dS/m', confidence: '[FALLBACK]' },
        { crop: 'Date Palm', suitability: 'HIGH', reason: 'Excellent salinity tolerance', considerations: 'Perennial crop (3-5 years)', confidence: '[FALLBACK]' },
      ],
      immediateActions: ['Test irrigation water quality', 'Consult local agricultural officer before changing crops'],
      disclaimer: '[FALLBACK] Deterministic guidance — verify with local agricultural experts.',
    },
    IrrigationAgent: {
      waterQualityAssessment: `[FALLBACK] Groundwater EC of ${reading.groundwaterEC} dS/m ${reading.groundwaterEC > 3 ? 'exceeds' : 'is within'} typical irrigation limits.`,
      irrigationGuidance: [
        'Monitor irrigation water EC before each cycle',
        'Prefer drip or micro-irrigation to minimize root-zone salt concentration',
        'Avoid irrigating during peak afternoon evaporation',
      ],
      monitoringPriorities: ['Weekly soil EC checks', 'Monthly groundwater TDS/EC checks'],
      practicestoAvoid: ['Flood irrigation with high-EC borewell water', 'Poorly drained waterlogging'],
      drainageConsiderations: '[FALLBACK] Maintain open or sub-surface field drainage to prevent salt accumulation.',
      whenToSeekExpert: 'When groundwater EC exceeds 4 dS/m or soil EC exceeds 6 dS/m.',
    },
    LandReclamationAgent: {
      immediateActions: ['Stop irrigating with high-salinity water (> 4 dS/m)', 'Clear field drainage channels'],
      shortTermActions: ['Conduct laboratory soil test before applying gypsum', 'Use organic mulch to reduce evaporation'],
      longTermMonitoring: ['Quarterly laboratory soil EC/ESP testing', 'Monthly groundwater level & EC tracking'],
      precautions: ['Do not apply chemical amendments without soil test confirmation'],
      whenExpertIsNeeded: 'When soil EC exceeds 8 dS/m or reclamation shows no improvement after 3 months.',
      disclaimer: '[FALLBACK] AI and fallback guidance support decision-making and do not replace laboratory soil testing.',
    },
  }

  if (agentName === 'AutonomousActionAgent') {
    const proposals = ctx.policyProposals || []
    const steps = proposals.map((p, idx) => `${idx + 1}. ${p.command} (${p.actuator?.name || 'Actuator'}) — ${p.reason}`)
    const urgency = riskLevel === 'CRITICAL' ? 'IMMEDIATE' : riskLevel === 'HIGH' ? 'HIGH' : 'NORMAL'
    if (language === 'hi') {
      return {
        planSummary: `[फ़ॉलबैक] ${farm?.farmName || 'खेत'} के लिए ${proposals.length} स्वचालित नियंत्रण चरण तैयार हैं।`,
        urgency,
        sequencedSteps: steps.length > 0 ? steps : ['कोई स्वचालित हार्डवेयर कमांड आवश्यक नहीं है।'],
        farmerExplanation: `मिट्टी की EC ${reading.soilEC ?? 'N/A'} dS/m और भूजल EC ${reading.groundwaterEC ?? 'N/A'} dS/m के आधार पर निर्धारित सुरक्षा नियमों से यह कार्ययोजना बनाई गई है।`,
        safetyCheckPassed: true,
      }
    }
    if (language === 'gu') {
      return {
        planSummary: `[ફોલબેક] ${farm?.farmName || 'ખેતર'} માટે ${proposals.length} સ્વચાલિત નિયંત્રણ પગલાં તૈયાર છે.`,
        urgency,
        sequencedSteps: steps.length > 0 ? steps : ['કોઈ સ્વચાલિત હાર્ડવેર કમાન્ડ જરૂરી નથી.'],
        farmerExplanation: `માટીની EC ${reading.soilEC ?? 'N/A'} dS/m અને ભૂગર્ભજળ EC ${reading.groundwaterEC ?? 'N/A'} dS/m ના આધારે નિર્ધારિત સુરક્ષા નિયમો મુજબ આ કાર્યયોજના તૈયાર કરવામાં આવી છે.`,
        safetyCheckPassed: true,
      }
    }
    return {
      planSummary: `[FALLBACK] Prepared ${proposals.length} deterministic actuation step(s) for ${farm?.farmName || 'farm'}.`,
      urgency,
      sequencedSteps: steps.length > 0 ? steps : ['No hardware actuation commands required at current salinity levels.'],
      farmerExplanation: `Action plan derived deterministically from BIS/ICAR salinity thresholds (Soil EC ${reading.soilEC ?? 'N/A'} dS/m, GW EC ${reading.groundwaterEC ?? 'N/A'} dS/m).`,
      safetyCheckPassed: true,
    }
  }

  return fallbacks[agentName] || { message: '[FALLBACK] AI provider unavailable.', isFallback: true }
}
