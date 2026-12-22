/**
 * Salinity Shield AI — Multilingual Intent Classification, Verified Farm Context,
 * Degeneration/Relevance Validation & Farm-Grounded Deterministic Fallbacks.
 */

import {
  FAO_CROP_SALT_TOLERANCE,
  calculateCropYieldLoss,
  classifySoilICAR,
  classifyWaterBIS,
} from '../engine/riskEngine.js'

const STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000

const INTENT_RULES = [
  {
    intent: 'CROP_CONTINUATION',
    patterns: [
      /continue.*crop|keep.*crop|stop growing|current crop.*safe|safe.*current crop/i,
      /હાલનો પાક.*ચાલુ|ચાલુ રાખી શકું|વર્તમાન પાક.*ચાલુ|પાક ચાલુ|પાક સુરક્ષિત/i,
      /वर्तमान फसल.*जारी|मौजूदा फसल.*जारी|फसल जारी रख/i,
    ],
  },
  {
    intent: 'CROP_SELECTION',
    patterns: [
      /which crop|next season|suitable crop|grow next|alternative crop/i,
      /કયો પાક|આગામી સીઝન|યોગ્ય પાક|નવો પાક/i,
      /कौन सी फसल|अगले सीजन|उपयुक्त फसल|कौनसा फसल/i,
    ],
  },
  {
    intent: 'IMMEDIATE_ACTION',
    patterns: [
      /what should i do first|first step|immediate action|do today|priority/i,
      /પહેલા.*શું કરવું|પ્રથમ.*શું કરવું|તાત્કાલિક.*શું|પહેલું પગલું/i,
      /पहले क्या कर|तुरंत क्या कर|प्रथम कदम/i,
    ],
  },
  {
    intent: 'GROUNDWATER_QUALITY',
    patterns: [
      /groundwater|borewell|well water|water suitable|use.*water.*irrigat/i,
      /બોરવેલ|ભૂગર્ભજળ|કૂવાનું પાણી|પાણી.*સિંચાઈ.*વાપર/i,
      /बोरवेल|भूजल|कुएं का पानी|सिंचाई के लिए.*पानी/i,
    ],
  },
  {
    intent: 'IRRIGATION_ADVICE',
    patterns: [
      /irrigat|water schedule|drip|sprinkler|how much water|blending/i,
      /સિંચાઈ|પાણી કેટલું|ટપક/i,
      /सिंचाई|कितना पानी|टपक/i,
    ],
  },
  {
    intent: 'SOIL_RECLAMATION',
    patterns: [
      /reclaim|reclamation|leaching|gypsum|flush salt|recover.*land|drainage/i,
      /જમીન સુધાર|જીપ્સમ|લીચિંગ|નિતાર|જમીન.*પુનઃપ્રાપ્ત/i,
      /भूमि सुधार|जिप्सम|लीचिंग|निक्षालन|जल निकासी/i,
    ],
  },
  {
    intent: 'SOIL_SALINITY',
    patterns: [
      /reduce soil salinity|soil salinity|soil ec|becoming saline|salinity in soil/i,
      /જમીનમાં ક્ષાર|માટી.*ક્ષાર|ક્ષાર.*ઘટાડ|માટી ec/i,
      /मिट्टी.*लवणता|लवणता कम|मिट्टी ec|खारापन/i,
    ],
  },
  {
    intent: 'RISK_EXPLANATION',
    patterns: [
      /why.*high risk|why.*risk|risk score mean|explain.*risk|risk increasing/i,
      /જોખમ.*કેમ|જોખમ.*વધારે|જોખમ સ્કોર|જોખમ.*વધી/i,
      /जोखिम.*क्यों|जोखिम स्कोर|जोखिम बढ़/i,
    ],
  },
  {
    intent: 'YIELD_PROTECTION',
    patterns: [
      /yield loss|crop damage|protect.*crop|reduce.*damage|save.*crop/i,
      /નુકસાનથી બચાવ|પાક.*બચાવ|ઉત્પાદન નુકસાન|પાકને નુકસાન/i,
      /नुकसान से बचा|फसल.*बचा|उपज हानि|फसल नुकसान/i,
    ],
  },
]

export function detectFarmQuestionIntent(question = '') {
  const q = String(question || '').trim()
  for (const rule of INTENT_RULES) {
    if (rule.patterns.some(p => p.test(q))) {
      return { intent: rule.intent, confidence: 'HIGH' }
    }
  }
  return { intent: 'GENERAL_FARM_QUERY', confidence: 'MEDIUM' }
}

export function detectTextLanguage(text = '') {
  const s = String(text || '')
  const gu = (s.match(/[\u0A80-\u0AFF]/g) || []).length
  const hi = (s.match(/[\u0900-\u097F]/g) || []).length
  const en = (s.match(/[A-Za-z]/g) || []).length
  if (gu >= 6 && gu >= hi) return 'gu'
  if (hi >= 6 && hi > gu) return 'hi'
  if (en >= 6 && gu < 3 && hi < 3) return 'en'
  return 'unknown'
}

export function buildVerifiedFarmContext({ farm, latestReading, latestRisk, recentAdvisories, forecastSummary }) {
  const hasReading = Boolean(latestReading && typeof latestReading.soilEC === 'number' && typeof latestReading.groundwaterEC === 'number')
  const tsMs = latestReading?.timestamp ? new Date(latestReading.timestamp).getTime() : NaN
  const ageHours = Number.isFinite(tsMs) ? Math.max(0, Math.round((Date.now() - tsMs) / 3600_000)) : null
  const isStale = Boolean(latestReading && (latestReading.qualityStatus === 'STALE' || (ageHours !== null && ageHours > 24)))
  const soilClassICAR = hasReading ? classifySoilICAR(latestReading.soilEC, latestReading.soilPH ?? 7.0) : null
  const waterClassBIS = hasReading ? classifyWaterBIS(latestReading.groundwaterEC) : null
  const cropSpec = farm?.currentCrop ? (FAO_CROP_SALT_TOLERANCE[farm.currentCrop] || null) : null
  const yieldLoss = hasReading && farm?.currentCrop ? calculateCropYieldLoss(latestReading.soilEC, farm.currentCrop) : null

  const missingFields = []
  if (!hasReading) missingFields.push('latest soil/groundwater reading')
  else {
    if (latestReading.moisture === null || latestReading.moisture === undefined) missingFields.push('soil moisture')
    if (latestReading.waterLevel === null || latestReading.waterLevel === undefined) missingFields.push('water table depth')
  }
  if (!latestRisk) missingFields.push('risk assessment')

  const sourceLabel = !latestReading
    ? 'No reading recorded'
    : latestReading.source === 'SIMULATOR'
      ? 'SIMULATOR (synthetic demo data)'
      : latestReading.source === 'SENSOR'
        ? 'REAL IOT SENSOR'
        : 'MANUAL ENTRY'

  const advisorySummary = (recentAdvisories || [])
    .filter(a => a.type !== 'CHAT')
    .slice(0, 3)
    .map(a => {
      try {
        const parsed = JSON.parse(a.content)
        return `[${a.type}] ${parsed.conditionSummary || parsed.salinityStatus || parsed.alertTitle || JSON.stringify(parsed).slice(0, 150)}`
      } catch {
        return `[${a.type}] ${String(a.content).slice(0, 150)}`
      }
    })
    .join('\n')

  return {
    farm,
    latestReading,
    latestRisk,
    hasReading,
    isStale,
    ageHours,
    sourceLabel,
    soilClassICAR,
    waterClassBIS,
    cropSpec,
    yieldLoss,
    missingFields,
    forecastSummary,
    advisorySummary,
  }
}

const RELEVANCE_KEYWORDS = {
  CROP_CONTINUATION: {
    en: [/crop|continue|cotton|groundnut|wheat|bajra|rice|monitoring|season|salinity/i],
    hi: [/फसल|जारी|बचा|निगरानी|कपास|मूंगफली|गेहूं|बाजरा/i],
    gu: [/પાક|ચાલુ|બચાવ|દેખરેખ|સાવચેતી|કપાસ|મગફળી|ઘઉં|બાજરી/i],
  },
  CROP_SELECTION: {
    en: [/crop|season|tolerant|bajra|cotton|barley|wheat|grow|suitable/i],
    hi: [/फसल|सीजन|उपयुक्त|कपास|बाजरा|जौ|सहनशील/i],
    gu: [/પાક|સીઝન|યોગ્ય|કપાસ|બાજરી|જવ|સહનશીલ/i],
  },
  IMMEDIATE_ACTION: {
    en: [/first|step|immediately|priority|today|check|stop|leach|irrigat/i],
    hi: [/पहले|तुरंत|कदम|जांच|सिंचाई|रोक|लीचिंग/i],
    gu: [/પહેલા|પ્રથમ|તાત્કાલિક|પગલું|તપાસ|સિંચાઈ|બંધ|લીચિંગ/i],
  },
  GROUNDWATER_QUALITY: {
    en: [/water|borewell|groundwater|ec|irrigat|blend|c1|c2|c3|c4/i],
    hi: [/पानी|भूजल|बोरवेल|ec|सिंचाई|मिला/i],
    gu: [/પાણી|બોરવેલ|ભૂગર્ભજળ|ec|સિંચાઈ|મિશ્ર/i],
  },
  IRRIGATION_ADVICE: {
    en: [/irrigat|water|drip|blend|leach|moisture/i],
    hi: [/सिंचाई|पानी|टपक|नमी/i],
    gu: [/સિંચાઈ|પાણી|ટપક|ભેજ/i],
  },
  SOIL_SALINITY: {
    en: [/soil|salinity|ec|leach|drain|salt/i],
    hi: [/मिट्टी|लवण|क्षार|ec|लीचिंग|निकासी/i],
    gu: [/જમીન|માટી|ક્ષાર|ec|લીચિંગ|નિતાર/i],
  },
  SOIL_RECLAMATION: {
    en: [/reclaim|gypsum|leach|drain|flush|sodic|saline/i],
    hi: [/सुधार|जिप्सम|लीचिंग|निकासी|क्षार/i],
    gu: [/સુધાર|જીપ્સમ|લીચિંગ|નિતાર|ક્ષાર/i],
  },
  RISK_EXPLANATION: {
    en: [/risk|score|ec|soil|water|trend|high|critical|low|medium/i],
    hi: [/जोखिम|स्कोर|ec|मिट्टी|पानी|कारण/i],
    gu: [/જોખમ|સ્કોર|ec|માટી|જમીન|પાણી|કારણ/i],
  },
  YIELD_PROTECTION: {
    en: [/yield|loss|protect|damage|crop|irrigat|stress/i],
    hi: [/उपज|नुकसान|बचा|फसल|तनाव/i],
    gu: [/ઉત્પાદન|નુકસાન|બચાવ|પાક|તાણ/i],
  },
}

/**
 * Deterministic Truth Principle Guardrail:
 * Blocks LLM responses that emit raw actuator commands, invented INR amounts,
 * or risk scores / yield-loss percentages that contradict or fabricate verified engine outputs.
 */
export function checkDeterministicTruthViolation(text, verifiedContext = null) {
  const violations = []
  const s = String(text || '')

  if (/\b(PUMP_ON|PUMP_OFF|VALVE_OPEN|VALVE_CLOSE|FLUSH_START|SOLENOID_ON|SOLENOID_OFF|ACTUATOR_TRIGGER)\b/.test(s)) {
    violations.push('RAW_ACTUATOR_COMMAND')
  }
  if (/(?:₹|\bINR\b|\bRs\.?)\s*\d[\d,]*(?:\.\d+)?/i.test(s)) {
    violations.push('FABRICATED_INR_AMOUNT')
  }

  if (verifiedContext !== null && verifiedContext !== undefined) {
    const scoreMatch = s.match(/(?:risk\s*score|જોખમ\s*સ્કોર|जोखिम\s*स्कोर)\s*(?:is|છે|है|:|=)?\s*(\d{1,3})\s*(?:\/\s*100|%)/i)
    if (scoreMatch) {
      const claimed = Number(scoreMatch[1])
      const actual = verifiedContext.latestRisk?.riskScore
      if (actual == null || Math.abs(claimed - Number(actual)) > 1) {
        violations.push(`FABRICATED_RISK_SCORE(${claimed})`)
      }
    }
    const yieldMatch = s.match(/(?:yield\s*loss|ઉત્પાદન\s*નુકસાન|उपज\s*नुकसान)\s*(?:is|છે|है|:|=|~)?\s*(\d{1,3}(?:\.\d+)?)\s*%/i)
    if (yieldMatch) {
      const claimed = Number(yieldMatch[1])
      const actual = verifiedContext.yieldLoss?.estimatedYieldLossPercent
      if (actual == null || Math.abs(claimed - Number(actual)) > 0.5) {
        violations.push(`FABRICATED_YIELD_LOSS(${claimed}%)`)
      }
    }
  }

  return { ok: violations.length === 0, violations }
}

/**
 * Validates LLM chat response for degeneration, truncation, script fidelity,
 * Gujarati perspective (avoiding first-person `મારો`/`આપણને` mirroring), intent relevance,
 * and Deterministic Truth Principle compliance.
 */
export function validateChatResponse({ answer, language = 'en', intent = 'GENERAL_FARM_QUERY', doneReason = null, verifiedContext = null }) {
  const failureReasons = []
  const text = String(answer || '').trim()

  if (!text || text.length < 25) {
    failureReasons.push('EMPTY_OR_TOO_SHORT')
    return {
      isValid: false,
      isDegenerate: true,
      isRelevant: false,
      isTruncated: false,
      languageValid: false,
      pronounValid: true,
      failureReasons,
    }
  }

  // 1. Consecutive word repetition (>= 4 identical tokens in a row)
  const tokens = text.split(/\s+/).filter(Boolean)
  const cleanTokens = tokens.map(t => t.replace(/[.,!?;:()|।]/g, '')).filter(Boolean)
  let maxRun = 1
  let curRun = 1
  for (let i = 1; i < cleanTokens.length; i++) {
    if (cleanTokens[i] && cleanTokens[i] === cleanTokens[i - 1]) {
      curRun++
      if (curRun > maxRun) maxRun = curRun
    } else {
      curRun = 1
    }
  }
  const hasConsecutiveLoop = maxRun >= 4
  if (hasConsecutiveLoop) failureReasons.push(`CONSECUTIVE_WORD_REPEAT(${maxRun})`)

  // 2. Repeated 2-word phrase (>= 4 times) or 3-word phrase (>= 3 times)
  let hasPhraseRepeat = false
  if (cleanTokens.length >= 9) {
    const bigramCounts = new Map()
    for (let i = 0; i < cleanTokens.length - 1; i++) {
      const bg = `${cleanTokens[i]} ${cleanTokens[i + 1]}`
      if (bg.length < 5) continue
      const c = (bigramCounts.get(bg) || 0) + 1
      bigramCounts.set(bg, c)
      if (c >= 4) {
        hasPhraseRepeat = true
        break
      }
    }
    if (!hasPhraseRepeat) {
      const trigramCounts = new Map()
      for (let i = 0; i < cleanTokens.length - 2; i++) {
        const tg = `${cleanTokens[i]} ${cleanTokens[i + 1]} ${cleanTokens[i + 2]}`
        if (tg.length < 8) continue
        const c = (trigramCounts.get(tg) || 0) + 1
        trigramCounts.set(tg, c)
        if (c >= 3) {
          hasPhraseRepeat = true
          break
        }
      }
    }
  }
  if (hasPhraseRepeat) failureReasons.push('REPEATED_PHRASE_LOOP')

  // 3. Low lexical diversity on long responses
  let lowDiversity = false
  if (cleanTokens.length >= 20) {
    const uniq = new Set(cleanTokens.map(t => t.toLowerCase()))
    const ratio = uniq.size / cleanTokens.length
    if (ratio < 0.30) {
      lowDiversity = true
      failureReasons.push(`LOW_LEXICAL_DIVERSITY(${ratio.toFixed(2)})`)
    }
  }

  // 4. Truncation check: trailing 1-2 char fragmented Indic syllable, mid-word truncation of previous token, dangling punctuation, or Ollama length cutoff
  const lastTok = tokens[tokens.length - 1] || ''
  const prevTok = tokens.length >= 2 ? tokens[tokens.length - 2] : ''
  const danglingIndicFragment = (language === 'gu' && /^[\u0A80-\u0AFF]{1,2}$/.test(lastTok) && !['છે', 'કે', 'જો', 'તો', 'માં', 'થી', 'ને', 'ના', 'ની', 'નું'].includes(lastTok)) ||
    (language === 'hi' && /^[\u0900-\u097F]{1,2}$/.test(lastTok) && !['है', 'हैं', 'का', 'के', 'की', 'को', 'में', 'से', 'पर', 'न', 'या'].includes(lastTok))
  const midWordTruncation = lastTok.length >= 1 && lastTok.length <= 4 && prevTok.length > lastTok.length && prevTok.startsWith(lastTok) && !/[।.!?]$/.test(lastTok)
  const danglingPunct = /[,:;(\[-]$/.test(text)
  const lengthCutoff = doneReason === 'length' && !/[।.!?]$/.test(text)
  const isTruncated = danglingIndicFragment || midWordTruncation || danglingPunct || lengthCutoff
  if (danglingIndicFragment || midWordTruncation || danglingPunct) failureReasons.push('TRUNCATED_OUTPUT')
  if (lengthCutoff) failureReasons.push('LENGTH_TRUNCATED')

  // 5. Language & script fidelity
  const guChars = (text.match(/[\u0A80-\u0AFF]/g) || []).length
  const hiChars = (text.match(/[\u0900-\u097F]/g) || []).length
  const latinChars = (text.match(/[A-Za-z]/g) || []).length
  const totalAlpha = guChars + hiChars + latinChars

  let languageValid = true
  if (language === 'gu') {
    const guRatio = totalAlpha > 0 ? guChars / totalAlpha : 0
    if (guChars < 15 || guRatio < 0.35) {
      languageValid = false
      failureReasons.push(`INVALID_GUJARATI_SCRIPT(ratio=${guRatio.toFixed(2)})`)
    }
  } else if (language === 'hi') {
    const hiRatio = totalAlpha > 0 ? hiChars / totalAlpha : 0
    if (hiChars < 15 || hiRatio < 0.35) {
      languageValid = false
      failureReasons.push(`INVALID_HINDI_SCRIPT(ratio=${hiRatio.toFixed(2)})`)
    }
  } else {
    if (guChars > 10 || hiChars > 10) {
      languageValid = false
      failureReasons.push('UNEXPECTED_NON_ENGLISH_SCRIPT')
    }
  }

  // 6. Gujarati first-person mirroring / collective pronoun abuse check
  let pronounValid = true
  if (language === 'gu') {
    const hasFirstPersonMirror = /(?:^|[\s.,!?;:()])(મારો\s+હાલનો\s+પાક|મારી\s+જમીન|મારું\s+ખેતર(?:\s*નું\s*જોખમ)?|મારે\s+પ્રથમ|મારા\s+બોરવેલ)/.test(text)
    const aapnneCount = (text.match(/(?:^|[\s.,!?;:()])આપણને(?=[\s.,!?;:()]|$)/g) || []).length
    const hasCollectiveLoop = aapnneCount >= 2 || /(?:^|[\s.,!?;:()])આપણે\s+આપણને/.test(text)
    if (hasFirstPersonMirror || hasCollectiveLoop) {
      pronounValid = false
      failureReasons.push('GUJARATI_FIRST_PERSON_MIRRORING')
    }
  }

  // 7. Semantic intent relevance check
  let isRelevant = true
  const relPatterns = RELEVANCE_KEYWORDS[intent]?.[language]
  if (relPatterns && !relPatterns.some(p => p.test(text))) {
    isRelevant = false
    failureReasons.push(`OFF_TOPIC_FOR_INTENT(${intent})`)
  }

  // 8. Deterministic Truth Principle guardrail
  const truthCheck = checkDeterministicTruthViolation(text, verifiedContext)
  if (!truthCheck.ok) {
    failureReasons.push(`DETERMINISTIC_TRUTH_VIOLATION:${truthCheck.violations.join('|')}`)
  }

  const isDegenerate = hasConsecutiveLoop || hasPhraseRepeat || lowDiversity || failureReasons.includes('EMPTY_OR_TOO_SHORT')
  return {
    isValid: failureReasons.length === 0,
    isDegenerate,
    isRelevant,
    isTruncated,
    languageValid,
    pronounValid,
    failureReasons,
  }
}

/**
 * Lightweight degeneration/corruption check for historical assistant messages
 * so previously saved broken DB rows never re-poison new LLM prompts.
 */
export function isDegenerateText(text, language = 'en') {
  const v = validateChatResponse({ answer: text, language, intent: 'GENERAL_FARM_QUERY' })
  return v.isDegenerate || v.isTruncated || !v.languageValid || !v.pronounValid
}

/**
 * Farm-grounded deterministic localized fallback (used when Ollama is offline,
 * fails, or produces degenerate/off-topic output). Never invents numbers.
 */
export function buildDeterministicChatFallback({ lang = 'en', intent = 'GENERAL_FARM_QUERY', ctx }) {
  const { farm, latestReading, latestRisk, hasReading, isStale, soilClassICAR, waterClassBIS, cropSpec, yieldLoss } = ctx
  const crop = farm.currentCrop || (lang === 'gu' ? 'તમારો પાક' : lang === 'hi' ? 'आपकी फसल' : 'your crop')
  const soilEC = hasReading ? `${latestReading.soilEC} dS/m` : (lang === 'gu' ? 'ઉપલબ્ધ નથી' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Unavailable')
  const gwEC = hasReading ? `${latestReading.groundwaterEC} dS/m` : (lang === 'gu' ? 'ઉપલબ્ધ નથી' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Unavailable')
  const score = latestRisk ? `${latestRisk.riskScore}/100 (${latestRisk.riskLevel})` : (lang === 'gu' ? 'ઉપલબ્ધ નથી' : lang === 'hi' ? 'उपलब्ध नहीं' : 'Unavailable')
  const staleNoteGu = isStale ? ' (ચેતવણી: છેલ્લું રીડિંગ 24 કલાકથી વધુ જૂનું છે — નવું પરીક્ષણ કરો.)' : ''
  const staleNoteHi = isStale ? ' (चेतावनी: नवीनतम रीडिंग 24 घंटे से अधिक पुरानी है — नया परीक्षण कराएं।)' : ''
  const staleNoteEn = isStale ? ' (Warning: latest reading is >24h stale — take a fresh sample.)' : ''

  if (lang === 'gu') {
    const situation = `તમારા ખેતર **${farm.farmName}** (${farm.district}) ની નોંધાયેલ વિગતો: પાક **${crop}**, માટી EC **${soilEC}** (${soilClassICAR || 'અજ્ઞાત'}), ભૂગર્ભજળ EC **${gwEC}** (${waterClassBIS || 'અજ્ઞાત'}), જોખમ સ્તર **${score}**.${staleNoteGu}`
    let direct = ''
    let actions = ''

    if (!hasReading) {
      direct = `હાલ તમારા ખેતર માટે માટી અને પાણીના તાજા રીડિંગ ઉપલબ્ધ નથી, તેથી ચોક્કસ નિર્ણય માટે પ્રથમ નવું પરીક્ષણ જરૂરી છે.`
      actions = `1. માટી EC, બોરવેલ પાણી EC અને pH નું તાજું માપ નોંધો.\n2. ડેટા ઉમેર્યા પછી ફરી સલાહ લો.`
    } else if (intent === 'CROP_CONTINUATION') {
      const thText = cropSpec ? `${crop} ની સહનશીલતા મર્યાદા ${cropSpec.threshold} dS/m છે` : ''
      const lossText = yieldLoss?.estimatedYieldLossPercent ? ` અંદાજિત ઉપજ નુકસાન ${yieldLoss.estimatedYieldLossPercent}% છે.` : ''
      if (latestRisk?.riskLevel === 'CRITICAL' || latestRisk?.riskLevel === 'HIGH') {
        direct = `તમે તમારા હાલના **${crop}** પાકને સાવચેતી અને તાત્કાલિક ક્ષાર નિયંત્રણ સાથે ચાલુ રાખી શકો છો; તાત્કાલિક પાક ઉખેડવાની જરૂર નથી, પરંતુ રક્ષણ જરૂરી છે.${lossText}`
        actions = `1. ઊંચા EC વાળા બોરવેલ પાણીનો સીધો ઉપયોગ ઘટાડો અને મીઠા પાણી સાથે મિશ્રણ કરો.\n2. માટી EC (${soilEC}) ઘટાડવા હળવું લીચિંગ અને યોગ્ય નિતાર રાખો.${thText ? `\n3. ${thText} — કૃષિ નિષ્ણાતની સલાહ લો.` : ''}`
      } else {
        direct = `હા, હાલની પરિસ્થિતિમાં તમે તમારો **${crop}** પાક નિયમિત દેખરેખ સાથે ચાલુ રાખી શકો છો.${lossText}`
        actions = `1. માટી EC (${soilEC}) અને સિંચાઈ પાણી EC (${gwEC}) ની નિયમિત તપાસ કરો.\n2. પાકના મૂળ વિસ્તારમાં વધુ ભેજ કે ક્ષાર જમા ન થાય તેનું ધ્યાન રાખો.`
      }
    } else if (intent === 'GROUNDWATER_QUALITY' || intent === 'IRRIGATION_ADVICE') {
      direct = latestReading.groundwaterEC >= 2.25
        ? `તમારા બોરવેલનું પાણી (${gwEC}, ${waterClassBIS}) ઊંચી ક્ષારતા ધરાવે છે; સીધી સિંચાઈ જોખમી છે — મીઠા/નહેરના પાણી સાથે મિશ્રણ જરૂરી છે.`
        : `તમારા બોરવેલનું પાણી (${gwEC}, ${waterClassBIS}) સાવચેતીપૂર્વક સિંચાઈ માટે વાપરી શકાય છે.`
      actions = `1. ટપક સિંચાઈ અથવા હળવી સિંચાઈ અપનાવો.\n2. બોરવેલ પાણી (${gwEC}) ને શક્ય હોય તો તળાવ/નહેરના પાણી સાથે મિશ્ર કરો.`
    } else if (intent === 'SOIL_SALINITY' || intent === 'SOIL_RECLAMATION') {
      direct = `તમારી જમીનમાં ક્ષાર (${soilEC}, ${soilClassICAR}) ઘટાડવા માટે યોગ્ય નિતાર અને સ્વચ્છ પાણીથી લીચિંગ જરૂરી છે.`
      actions = `1. જો નિતાર વ્યવસ્થા હોય તો હળવું લીચિંગ કરો.\n2. માટી pH (${latestReading.soilPH ?? 'અજ્ઞાત'}) મુજબ કૃષિ નિષ્ણાતની સલાહથી જ જીપ્સમ વાપરો.`
    } else if (intent === 'CROP_SELECTION') {
      direct = `તમારી જમીન (${soilEC}) અને પાણી (${gwEC}) મુજબ આગામી સીઝન માટે બાજરી (Pearl Millet), કપાસ અથવા ક્ષાર-સહનશીલ જાતો યોગ્ય વિકલ્પ બની શકે છે.`
      actions = `1. આગામી વાવણી પહેલા માટી અને પાણીનું લેબ પરીક્ષણ કરાવો.\n2. સ્થાનિક કૃષિ વિજ્ઞાન કેન્દ્ર (KVK) પાસેથી ક્ષાર-સહનશીલ જાત પસંદ કરો.`
    } else if (intent === 'IMMEDIATE_ACTION' || intent === 'YIELD_PROTECTION') {
      direct = `તમારે પ્રથમ સિંચાઈના પાણીની ગુણવત્તા (${gwEC}) નિયંત્રિત કરવી અને પાકના મૂળ વિસ્તારમાં ક્ષારનું દબાણ ઘટાડવું જોઈએ.`
      actions = `1. ઊંચા EC વાળા બોરવેલ પંપિંગને નિયંત્રિત કરો.\n2. પાકની સ્થિતિ અને માટીના ભેજની તપાસ કરો.\n3. નવા રીડિંગ સાથે જોખમ ટ્રેન્ડ પર નજર રાખો.`
    } else {
      direct = `તમારા ખેતરનું વર્તમાન જોખમ **${score}** છે; માટી EC **${soilEC}** અને પાણી EC **${gwEC}** ના આધારે દેખરેખ જરૂરી છે.`
      actions = `1. સિંચાઈ પાણી અને માટી EC ની નિયમિત તપાસ કરો.\n2. કોઈપણ મોટા ફેરફાર પહેલા કૃષિ નિષ્ણાતની સલાહ લો.`
    }

    return `${direct}\n\n**તમારા ખેતરની સ્થિતિ:**\n${situation}\n\n**હવે તમારે શું કરવું જોઈએ:**\n${actions}`
  }

  if (lang === 'hi') {
    const situation = `आपके खेत **${farm.farmName}** (${farm.district}) का विवरण: फसल **${crop}**, मिट्टी EC **${soilEC}** (${soilClassICAR || 'अज्ञात'}), भूजल EC **${gwEC}** (${waterClassBIS || 'अज्ञात'}), जोखिम स्तर **${score}**.${staleNoteHi}`
    const direct = !hasReading
      ? `आपके खेत के लिए ताजा मिट्टी और पानी की रीडिंग उपलब्ध नहीं है; सटीक निर्णय से पहले नया परीक्षण करें।`
      : intent === 'CROP_CONTINUATION'
        ? (latestRisk?.riskLevel === 'CRITICAL' || latestRisk?.riskLevel === 'HIGH'
            ? `आप अपनी वर्तमान **${crop}** फसल को सावधानी और लवणता नियंत्रण उपायों के साथ जारी रख सकते हैं; तुरंत उखाड़ने के बजाय फसल सुरक्षा पर ध्यान दें।`
            : `हाँ, वर्तमान स्थिति में आप अपनी **${crop}** फसल नियमित निगरानी के साथ जारी रख सकते हैं।`)
        : intent === 'GROUNDWATER_QUALITY' || intent === 'IRRIGATION_ADVICE'
          ? `भूजल EC **${gwEC}** (${waterClassBIS}) है; ${latestReading.groundwaterEC >= 2.25 ? 'सीधी सिंचाई से बचें और मीठे पानी के साथ मिश्रण करें।' : 'नियंत्रित सिंचाई के साथ उपयोग करें।'}`
          : `आपके खेत का जोखिम स्तर **${score}** है; मिट्टी EC (${soilEC}) और भूजल EC (${gwEC}) के अनुसार सिंचाई व जल निकासी प्रबंधित करें।`
    return `${direct}\n\n**आपके खेत की स्थिति:**\n${situation}\n\n**अगले कदम:**\n1. मिट्टी और बोरवेल पानी के EC की नियमित जांच करें।\n2. उच्च लवणता में मीठे पानी से मिश्रण और उचित जल निकासी सुनिश्चित करें।`
  }

  // English
  const situation = `Farm **${farm.farmName}** (${farm.district}): Crop **${crop}**, Soil EC **${soilEC}** (${soilClassICAR || 'Unknown'}), Groundwater EC **${gwEC}** (${waterClassBIS || 'Unknown'}), Risk **${score}**.${staleNoteEn}`
  const direct = !hasReading
    ? `Fresh soil and groundwater readings are unavailable for **${farm.farmName}**; record updated measurements before making a crop or irrigation decision.`
    : intent === 'CROP_CONTINUATION'
      ? (latestRisk?.riskLevel === 'CRITICAL' || latestRisk?.riskLevel === 'HIGH'
          ? `You can continue growing your current **${crop}** crop with active salinity-mitigation precautions rather than abandoning it immediately.${yieldLoss ? ` Estimated FAO yield impact: ${yieldLoss.estimatedYieldLossPercent}%.` : ''}`
          : `Yes, current readings support continuing your **${crop}** crop with routine salinity monitoring.`)
      : intent === 'GROUNDWATER_QUALITY' || intent === 'IRRIGATION_ADVICE'
        ? `Groundwater EC is **${gwEC}** (${waterClassBIS}); ${latestReading.groundwaterEC >= 2.25 ? 'avoid direct undiluted irrigation and blend with freshwater.' : 'usable with controlled irrigation scheduling.'}`
        : `Your farm's deterministic risk is **${score}** based on Soil EC **${soilEC}** and Groundwater EC **${gwEC}**.`
  return `${direct}\n\n**Your Farm Situation:**\n${situation}\n\n**Recommended Next Steps:**\n1. Monitor Soil EC and Groundwater EC regularly and verify drainage.\n2. Avoid heavy high-EC borewell pumping; consult a local agronomist for field amendments.`
}
