/**
 * Salinity Shield AI — Dynamic Dashboard Farm Intelligence Service
 *
 * Generates a concise, prioritized, data-driven agricultural insight for a farm:
 * 1. What happened on the farm?
 * 2. Why does it matter?
 * 3. What should the farmer do next?
 *
 * Uses deterministic analytics as the source of truth, caches LLM explanations
 * per (farmId, readingId, riskId, language), and falls back transparently to
 * localized deterministic analytics when Ollama is offline.
 */

import { generateChatAI } from './aiService.js'

const CACHE_TTL_MS = 5 * 60 * 1000
const STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000
const insightCache = new Map()

const LANG_NAMES = {
  en: 'English',
  hi: 'Hindi (हिंदी)',
  gu: 'Gujarati (ગુજરાતી)',
}

function selectCategory({ latestReading, latestRisk, isStale }) {
  if (!latestReading && !latestRisk) return 'INSUFFICIENT_DATA'
  if (isStale || (latestReading?.qualityStatus && latestReading.qualityStatus !== 'VALID')) {
    return 'SENSOR_INTELLIGENCE'
  }
  const level = latestRisk?.riskLevel || 'UNKNOWN'
  const soilEC = latestReading?.soilEC
  const gwEC = latestReading?.groundwaterEC
  const tds = latestReading?.tds

  if (level === 'CRITICAL' || (soilEC != null && soilEC >= 8) || latestRisk?.trend === 'RAPIDLY_WORSENING') {
    return 'SALINITY_ALERT'
  }
  if ((gwEC != null && gwEC >= 3.0) || (tds != null && tds >= 2000)) {
    return 'IRRIGATION_INSIGHT'
  }
  if ((soilEC != null && soilEC >= 4.0) || level === 'HIGH') {
    return 'CROP_HEALTH'
  }
  if (level === 'MEDIUM') {
    return 'FARM_RISK'
  }
  return 'PREVENTIVE_HEALTH'
}

function formatNum(v, unit = '') {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return null
  return unit ? `${Number(v).toFixed(2).replace(/\.00$/, '')} ${unit}` : `${v}`
}

function buildSuggestedQuestion(category, farm, lang) {
  const name = farm.farmName
  if (lang === 'hi') {
    if (category === 'IRRIGATION_INSIGHT') return `${name} के भूजल और सिंचाई की रणनीति के बारे में सलाह दें।`
    if (category === 'CROP_HEALTH') return `${name} की मिट्टी की लवणता में वर्तमान फसल (${farm.currentCrop || 'फसल'}) के लिए क्या करें?`
    return `${name} का जोखिम क्यों बढ़ रहा है और मुझे सबसे पहले क्या करना चाहिए?`
  }
  if (lang === 'gu') {
    if (category === 'IRRIGATION_INSIGHT') return `${name} ના ભૂગર્ભજળ અને સિંચાઈની વ્યૂહરચના વિશે સલાહ આપો.`
    if (category === 'CROP_HEALTH') return `${name} ની જમીનની ખારાશમાં હાલના પાક (${farm.currentCrop || 'પાક'}) માટે શું કરવું?`
    return `${name} નું જોખમ કેમ વધી રહ્યું છે અને મારે સૌથી પહેલાં શું કરવું જોઈએ?`
  }
  if (category === 'IRRIGATION_INSIGHT') return `What irrigation strategy should I use for ${name} given the groundwater salinity?`
  if (category === 'CROP_HEALTH') return `Can I continue growing ${farm.currentCrop || 'my current crop'} at ${name} with this soil EC?`
  return `Why is ${name} at ${category === 'PREVENTIVE_HEALTH' ? 'its current' : 'high'} salinity risk and what should I do first?`
}

const RISK_LABELS = {
  en: { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH', CRITICAL: 'CRITICAL', UNKNOWN: 'UNKNOWN' },
  hi: { LOW: 'कम', MEDIUM: 'मध्यम', HIGH: 'उच्च', CRITICAL: 'गंभीर', UNKNOWN: 'अज्ञात' },
  gu: { LOW: 'ઓછું', MEDIUM: 'મધ્યમ', HIGH: 'ઊંચું', CRITICAL: 'ગંભીર', UNKNOWN: 'અજ્ઞાત' },
}

const QUALITY_LABELS = {
  en: { VALID: 'VALID', SUSPECT: 'SUSPECT', INVALID: 'INVALID', STALE: 'STALE' },
  hi: { VALID: 'मान्य', SUSPECT: 'संदिग्ध', INVALID: 'अमान्य', STALE: 'पुराना' },
  gu: { VALID: 'માન્ય', SUSPECT: 'શંકાસ્પદ', INVALID: 'અમાન્ય', STALE: 'જૂનો' },
}

function buildDeterministicInsight({ category, lang, farm, latestReading, latestRisk, ecDeltaPct, isStale }) {
  const soilStr = formatNum(latestReading?.soilEC, 'dS/m') || (lang === 'hi' ? 'उपलब्ध नहीं' : lang === 'gu' ? 'ઉપલબ્ધ નથી' : 'Unavailable')
  const gwStr = formatNum(latestReading?.groundwaterEC, 'dS/m') || (lang === 'hi' ? 'उपलब्ध नहीं' : lang === 'gu' ? 'ઉપલબ્ધ નથી' : 'Unavailable')
  const scoreStr = latestRisk?.riskScore != null ? `${latestRisk.riskScore}/100` : (lang === 'hi' ? 'उपलब्ध नहीं' : lang === 'gu' ? 'ઉપલબ્ધ નથી' : 'Unavailable')
  const rawLevel = latestRisk?.riskLevel || 'UNKNOWN'
  const levelStr = (RISK_LABELS[lang] || RISK_LABELS.en)[rawLevel] || rawLevel
  const rawQuality = latestReading?.qualityStatus || 'STALE'
  const qualityStr = (QUALITY_LABELS[lang] || QUALITY_LABELS.en)[rawQuality] || rawQuality
  const cropStr = farm.currentCrop || (lang === 'hi' ? 'वर्तमान फसल' : lang === 'gu' ? 'વર્તમાન પાક' : 'current crop')
  const changeStr = ecDeltaPct != null ? `${ecDeltaPct > 0 ? '+' : ''}${ecDeltaPct.toFixed(1)}%` : null

  if (category === 'INSUFFICIENT_DATA') {
    const msg = {
      en: 'Insufficient farm data to generate a reliable insight.',
      hi: 'विश्वसनीय अंतर्दृष्टि उत्पन्न करने के लिए पर्याप्त खेत डेटा उपलब्ध नहीं है।',
      gu: 'વિશ્વસનીય માહિતી તૈયાર કરવા માટે પૂરતો ખેતર ડેટા ઉપલબ્ધ નથી.',
    }[lang]
    return {
      title: lang === 'hi' ? 'डेटा प्रतीक्षारत' : lang === 'gu' ? 'ડેટા પ્રતીક્ષારત' : 'Awaiting Farm Data',
      whatHappened: msg,
      whyItMatters: lang === 'hi'
        ? 'मिट्टी और भूजल EC रीडिंग दर्ज होने पर जोखिम और सलाह तैयार होगी।'
        : lang === 'gu'
          ? 'માટી અને ભૂગર્ભજળ EC રીડિંગ મળ્યા પછી જોખમ અને સલાહ તૈયાર થશે.'
          : 'Salinity risk analysis requires at least one soil or groundwater EC reading.',
      actions: [
        lang === 'hi' ? 'मैनुअल रीडिंग दर्ज करें या IoT सेंसर कनेक्ट करें।' : lang === 'gu' ? 'મેન્યુઅલ રીડિંગ દાખલ કરો અથવા IoT સેન્સર જોડો.' : 'Submit a manual reading or connect an IoT sensor node.',
      ],
    }
  }

  if (lang === 'hi') {
    if (category === 'SENSOR_INTELLIGENCE') {
      return {
        title: isStale ? 'सेंसर डेटा पुराना है (>24 घंटे)' : 'सेंसर डेटा गुणवत्ता जांच आवश्यक',
        whatHappened: `${farm.farmName} की अंतिम रीडिंग (${soilStr} मिट्टी EC) पुरानी या अमान्य स्थिति (${qualityStr}) में है।`,
        whyItMatters: 'पुराने डेटा के आधार पर सिंचाई या फसल निर्णय लेने से लवणता तनाव बढ़ सकता है।',
        actions: [
          'खेत के सेंसर की बैटरी और कनेक्शन जांचें।',
          'ताज़ा मिट्टी और भूजल EC रीडिंग दर्ज करें।',
        ],
      }
    }
    if (category === 'PREVENTIVE_HEALTH') {
      return {
        title: 'खेत की लवणता नियंत्रण में है',
        whatHappened: `${farm.farmName} में जोखिम स्तर ${levelStr} (${scoreStr}) है और मिट्टी EC ${soilStr} है।`,
        whyItMatters: `कम लवणता स्तर ${cropStr} के स्वस्थ विकास और बेहतर उपज के लिए अनुकूल है।`,
        actions: [
          'नियमित अंतराल पर मिट्टी और भूजल EC की निगरानी जारी रखें।',
          'जल निकासी चैनलों को साफ रखें और मल्चिंग का उपयोग करें।',
        ],
      }
    }
    return {
      title: category === 'IRRIGATION_INSIGHT' ? 'भूजल लवणता चेतावनी' : 'गंभीर लवणता जोखिम चेतावनी',
      whatHappened: `${farm.farmName} में मिट्टी EC ${soilStr}${changeStr ? ` (${changeStr})` : ''}, भूजल EC ${gwStr} और जोखिम स्कोर ${scoreStr} (${levelStr}) दर्ज किया गया है।`,
      whyItMatters: `उच्च लवणता ${cropStr} की जड़ों में पानी के अवशोषण को रोकती है और उपज को नुकसान पहुँचा सकती है।`,
      actions: [
        'तुरंत खारे भूजल से सिंचाई कम करें और मीठे पानी से लीचिंग करें।',
        'मिट्टी परीक्षण के बाद जिप्सम या जैविक खाद के उपयोग पर विचार करें।',
        'खेत में जल निकासी व्यवस्था की जांच करें।',
      ],
    }
  }

  if (lang === 'gu') {
    if (category === 'SENSOR_INTELLIGENCE') {
      return {
        title: isStale ? 'સેન્સર ડેટા જૂનો છે (>24 કલાક)' : 'સેન્સર ડેટા ગુણવત્તા તપાસ જરૂરી',
        whatHappened: `${farm.farmName} નું છેલ્લું રીડિંગ (${soilStr} માટી EC) જૂનું અથવા શંકાસ્પદ (${qualityStr}) છે.`,
        whyItMatters: 'જૂના ડેટા પર આધારિત સિંચાઈ અથવા પાક નિર્ણયથી ખારાશનું જોખમ વધી શકે છે.',
        actions: [
          'સેન્સરની બેટરી અને નેટવર્ક કનેક્શન તપાસો.',
          'તાજું માટી અને ભૂગર્ભજળ EC રીડિંગ દાખલ કરો.',
        ],
      }
    }
    if (category === 'PREVENTIVE_HEALTH') {
      return {
        title: 'ખેતરની ખારાશ નિયંત્રણમાં છે',
        whatHappened: `${farm.farmName} માં જોખમ સ્તર ${levelStr} (${scoreStr}) અને માટી EC ${soilStr} છે.`,
        whyItMatters: `ઓછી ખારાશ ${cropStr} ના સ્વસ્થ વિકાસ અને સારી ઉપજ માટે અનુકૂળ છે.`,
        actions: [
          'નિયમિતપણે માટી અને ભૂગર્ભજળ EC નું નિરીક્ષણ ચાલુ રાખો.',
          'યોગ્ય નિતાર અને મલ્ચિંગ દ્વારા જમીનનો ભેજ જાળવો.',
        ],
      }
    }
    return {
      title: category === 'IRRIGATION_INSIGHT' ? 'ભૂગર્ભજળ ખારાશ ચેતવણી' : 'ગંભીર ખારાશ જોખમ ચેતવણી',
      whatHappened: `${farm.farmName} માં માટી EC ${soilStr}${changeStr ? ` (${changeStr})` : ''}, ભૂગર્ભજળ EC ${gwStr} અને જોખમ સ્કોર ${scoreStr} (${levelStr}) છે.`,
      whyItMatters: `વધુ પડતી ખારાશ ${cropStr} ના મૂળને નુકસાન પહોંચાડે છે અને પાણી શોષવાની ક્ષમતા ઘટાડે છે.`,
      actions: [
        'ખારા ભૂગર્ભજળથી સિંચાઈ ઘટાડો અને મીઠા પાણીથી લીચિંગ કરો.',
        'માટી પરીક્ષણ મુજબ જિપ્સમ અથવા સેન્દ્રિય ખાતરનો ઉપયોગ કરો.',
        'ખેતરમાં વધારાના પાણીના નિતારની વ્યવસ્થા તપાસો.',
      ],
    }
  }

  // English
  if (category === 'SENSOR_INTELLIGENCE') {
    return {
      title: isStale ? 'Stale Sensor Reading (>24h Old)' : 'Sensor Data Quality Attention',
      whatHappened: `The latest reading for ${farm.farmName} (Soil EC ${soilStr}) is flagged ${latestReading?.qualityStatus || 'STALE'}.`,
      whyItMatters: 'Outdated or suspect measurements can mask sudden coastal saltwater intrusion.',
      actions: [
        'Inspect the field sensor node power and connectivity.',
        'Record a fresh soil and groundwater EC measurement.',
      ],
    }
  }
  if (category === 'PREVENTIVE_HEALTH') {
    return {
      title: 'Salinity Within Safe Operating Range',
      whatHappened: `${farm.farmName} shows ${levelStr} risk (${scoreStr}) with Soil EC at ${soilStr} and Groundwater EC at ${gwStr}.`,
      whyItMatters: `Maintaining low root-zone salinity supports healthy ${cropStr} growth and prevents yield loss.`,
      actions: [
        'Continue scheduled EC monitoring before and after irrigation.',
        'Maintain surface drainage channels and organic mulching.',
      ],
    }
  }
  return {
    title: category === 'IRRIGATION_INSIGHT' ? 'High Irrigation Water Salinity' : 'Critical Soil Salinity Risk',
    whatHappened: `${farm.farmName} recorded Soil EC of ${soilStr}${changeStr ? ` (${changeStr})` : ''} and Groundwater EC of ${gwStr}, pushing risk to ${scoreStr} (${levelStr}).`,
    whyItMatters: `Elevated salt concentration restricts water uptake in ${cropStr} and accelerates coastal soil degradation.`,
    actions: [
      'Avoid saline borewell irrigation; apply fresh/rainwater leaching if available.',
      'Check field drainage and apply gypsum or organic compost after soil testing.',
      'Consult the AI Farm Advisor for salt-tolerant crop or stage adjustments.',
    ],
  }
}

/**
 * Compute or retrieve cached Farm Intelligence Insight.
 */
export async function getFarmInsight({ farm, recentReadings = [], latestRisk = null, activeAlertsCount = 0, language = 'en' }) {
  const lang = LANG_NAMES[language] ? language : 'en'
  const latestReading = recentReadings[0] || null
  const prevReading = recentReadings[1] || null

  const ecDeltaPct = latestReading && prevReading && prevReading.soilEC > 0
    ? ((latestReading.soilEC - prevReading.soilEC) / prevReading.soilEC) * 100
    : null

  const ts = latestReading?.timestamp ? new Date(latestReading.timestamp).getTime() : null
  const isStale = ts != null && (Date.now() - ts > STALE_THRESHOLD_MS)
  const category = selectCategory({ latestReading, latestRisk, isStale })
  const priority = latestRisk?.riskLevel || (isStale ? 'MEDIUM' : 'LOW')
  const readingSource = latestReading?.source || 'NONE'
  const lastUpdated = latestReading?.timestamp || latestRisk?.createdAt || null

  if (category === 'INSUFFICIENT_DATA') {
    const det = buildDeterministicInsight({ category, lang, farm, latestReading, latestRisk, ecDeltaPct, isStale })
    return {
      status: 'INSUFFICIENT_DATA',
      category,
      priority: 'LOW',
      language: lang,
      aiAvailable: false,
      provider: 'analytics',
      readingSource: 'NONE',
      isSimulated: false,
      isStale: false,
      lastUpdated: null,
      farm: { id: farm.id, farmName: farm.farmName, district: farm.district, currentCrop: farm.currentCrop },
      ...det,
      suggestedQuestion: buildSuggestedQuestion(category, farm, lang),
    }
  }

  const cacheKey = `${farm.id}:${latestReading?.id || 'none'}:${latestRisk?.id || 'none'}:${activeAlertsCount}:${lang}`
  const cached = insightCache.get(cacheKey)
  if (cached && (Date.now() - cached.cachedAt < CACHE_TTL_MS)) {
    return cached.payload
  }

  const systemPrompt = `You are Salinity Shield AI, an agricultural intelligence analyst for Gujarat coastal farms.
Return ONLY valid JSON with keys: "title" (max 7 words), "whatHappened" (1-2 sentences), "whyItMatters" (1 sentence), "actions" (array of 2-3 concise practical actions).
Rules:
- Respond ENTIRELY in ${LANG_NAMES[lang]} using proper script.
- Use ONLY the verified numbers below; NEVER invent readings or change the risk score.
- Mention if the data source is SIMULATOR.`

  const userPrompt = `Category: ${category}
Farm: ${farm.farmName} (${farm.district}, ${farm.location}), Crop: ${farm.currentCrop || 'Unavailable'}, Soil: ${farm.soilType || 'Unavailable'}, Area: ${farm.landArea} ha
Source: ${readingSource}${isStale ? ' (STALE >24h)' : ''} | Quality: ${latestReading?.qualityStatus || 'VALID'}
Soil EC: ${formatNum(latestReading?.soilEC, 'dS/m') || 'Unavailable'}${ecDeltaPct != null ? ` (${ecDeltaPct > 0 ? '+' : ''}${ecDeltaPct.toFixed(1)}% vs prior)` : ''}
Groundwater EC: ${formatNum(latestReading?.groundwaterEC, 'dS/m') || 'Unavailable'} | TDS: ${formatNum(latestReading?.tds, 'ppm') || 'Unavailable'} | pH: ${formatNum(latestReading?.soilPH) || 'Unavailable'}
Deterministic Risk: ${latestRisk?.riskLevel || 'Unavailable'} (${latestRisk?.riskScore ?? 'Unavailable'}/100) | Trend: ${latestRisk?.trend || 'Unavailable'}
Active Alerts: ${activeAlertsCount}`

  let parsedAI = null
  let aiRes = { success: false, provider: 'ollama', model: null }

  try {
    aiRes = await generateChatAI(
      [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
      null,
      { params: { max_new_tokens: 320, temperature: 0.3 } }
    )
    if (aiRes.success && aiRes.text) {
      const match = aiRes.text.match(/\{[\s\S]*\}/)
      if (match) {
        const obj = JSON.parse(match[0])
        if (obj.title && obj.whatHappened && obj.whyItMatters && Array.isArray(obj.actions) && obj.actions.length > 0) {
          parsedAI = {
            title: String(obj.title).trim(),
            whatHappened: String(obj.whatHappened).trim(),
            whyItMatters: String(obj.whyItMatters).trim(),
            actions: obj.actions.slice(0, 3).map(a => String(a).trim()).filter(Boolean),
          }
        }
      }
    }
  } catch {
    // Fall through to deterministic insight
  }

  const fallbackInsight = buildDeterministicInsight({ category, lang, farm, latestReading, latestRisk, ecDeltaPct, isStale })
  const insightBody = parsedAI || fallbackInsight

  const payload = {
    status: 'OK',
    category,
    priority,
    language: lang,
    aiAvailable: Boolean(parsedAI),
    provider: parsedAI ? aiRes.provider : 'analytics',
    model: parsedAI ? aiRes.model : null,
    readingSource,
    isSimulated: readingSource === 'SIMULATOR',
    isStale,
    lastUpdated,
    metrics: {
      soilEC: latestReading?.soilEC ?? null,
      groundwaterEC: latestReading?.groundwaterEC ?? null,
      riskScore: latestRisk?.riskScore ?? null,
      riskLevel: latestRisk?.riskLevel ?? null,
      trend: latestRisk?.trend ?? null,
    },
    farm: { id: farm.id, farmName: farm.farmName, district: farm.district, currentCrop: farm.currentCrop },
    ...insightBody,
    suggestedQuestion: buildSuggestedQuestion(category, farm, lang),
  }

  // Only cache successful AI insights or short-lived deterministic fallback
  insightCache.set(cacheKey, { cachedAt: Date.now(), payload })
  return payload
}
