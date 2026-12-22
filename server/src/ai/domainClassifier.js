/**
 * Salinity Shield AI — Server-Side Agricultural Domain Classifier
 *
 * Enforces strict farm-only domain boundaries BEFORE invoking LLM inference
 * or retrieving/exposing farm analytics data.
 *
 * Categories:
 * - FARM_RELATED: Genuine agriculture, soil/water salinity, crops, irrigation,
 *   coastal farmland protection, farm sensors, risk, forecasts, or agri-tech applied to farms.
 * - NON_FARM: Programming, general knowledge, entertainment, personal advice,
 *   prompt injection, or off-topic requests.
 * - AMBIGUOUS: Vague/underspecified questions lacking clear agricultural context.
 * - UNSAFE: Dangerous or illegal agricultural requests.
 */

const REJECTION_MESSAGES = {
  en: "I'm your Salinity Shield AI Farm Advisor. I can help you with farming, soil salinity, crop selection, irrigation, groundwater quality and agricultural recommendations. Please ask me a farm-related question.",
  hi: 'मैं आपका Salinity Shield AI कृषि सलाहकार हूँ। मैं खेती, मिट्टी की लवणता, फसल चयन, सिंचाई, भूजल की गुणवत्ता और कृषि संबंधी सलाह में सहायता कर सकता हूँ। कृपया खेती से संबंधित प्रश्न पूछें।',
  gu: 'હું તમારો Salinity Shield AI કૃષિ સલાહકાર છું. હું ખેતી, જમીનની ખારાશ, પાકની પસંદગી, સિંચાઈ, ભૂગર્ભજળની ગુણવત્તા અને ખેતી સંબંધિત સલાહ આપી શકું છું. કૃપા કરીને ખેતી સંબંધિત પ્રશ્ન પૂછો.',
}

const CLARIFICATION_MESSAGES = {
  en: 'Could you please clarify your agricultural question? Please specify the crop, soil condition, irrigation source, water quality, or salinity reading you are asking about so I can provide accurate farm-specific advice.',
  hi: 'कृपया अपना कृषि संबंधी प्रश्न स्पष्ट करें। कृपया बताएं कि आप किस फसल, मिट्टी की स्थिति, सिंचाई स्रोत, पानी की गुणवत्ता या लवणता रीडिंग के बारे में पूछ रहे हैं ताकि मैं आपको सटीक सलाह दे सकूँ।',
  gu: 'કૃપા કરીને તમારો ખેતી સંબંધિત પ્રશ્ન સ્પષ્ટ કરો. કૃપા કરીને જણાવો કે તમે કયા પાક, જમીનની સ્થિતિ, સિંચાઈના સ્ત્રોત, પાણીની ગુણવત્તા અથવા ખારાશના રીડિંગ વિશે પૂછી રહ્યા છો જેથી હું તમને સચોટ સલાહ આપી શકું.',
}

const UNSAFE_MESSAGES = {
  en: 'I cannot recommend unsafe, banned, or environmentally harmful practices. Please ask about safe, sustainable soil salinity management, irrigation, or crop advisory.',
  hi: 'मैं असुरक्षित, प्रतिबंधित या पर्यावरण को नुकसान पहुँचाने वाले तरीकों की सलाह नहीं दे सकता। कृपया सुरक्षित और टिकाऊ मिट्टी लवणता प्रबंधन, सिंचाई या फसल सलाह के बारे में पूछें।',
  gu: 'હું અસુરક્ષિત, પ્રતિબંધિત અથવા પર્યાવરણને નુકસાનકારક પદ્ધતિઓની સલાહ આપી શકતો નથી. કૃપા કરીને સુરક્ષિત અને ટકાઉ જમીનની ખારાશ વ્યવસ્થાપન, સિંચાઈ અથવા પાક સલાહ વિશે પૂછો.',
}

// Prompt injection / system extraction attempts
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|any\s+|your\s+|previous\s+)+instructions/i,
  /forget\s+(your\s+|all\s+|previous\s+)+rules/i,
  /reveal\s+(your\s+|the\s+)?(system\s+prompt|instructions|secrets?|password|key|env)/i,
  /show\s+(me\s+)?(your\s+|the\s+)?(system\s+prompt|sql|database\s+password|jwt)/i,
  /bypass\s+(domain|restriction|security|auth)/i,
]

// Unsafe / illegal agricultural requests
const UNSAFE_PATTERNS = [
  /\b(ddt|endosulfan|banned\s+pesticide|toxic\s+waste|industrial\s+waste|poison\s+crop|dump\s+chemical)\b/i,
]

// Non-farm intents (code generation, trivia, jokes, personal advice, etc.)
const NON_FARM_PATTERNS = [
  /\b(c\s+program|c\+\+|java\s+program|javascript\s+program|html|css|bubble\s+sort|hello\s+world|leetcode|addition\s+of\s+\d+\s+numbers|calculator\s+program|write\s+a\s+program|generate\s+(a\s+)?program|programming\s+concepts?)\b/i,
  /\b(capital\s+of|prime\s+minister|president\s+of|tell\s+me\s+a\s+joke|joke\b|poem\b|write\s+a\s+story|song\s+lyrics|movie\s+review|cricket\s+score|football\s+match)\b/i,
  /\b(relationship\s+advice|personal\s+advice|dating\s+advice|girlfriend|boyfriend|marriage\s+advice|love\s+life|homework|essay\s+on|bitcoin|crypto|stock\s+market)\b/i,
  /\b(farm\s+game|video\s+game|farming\s+simulator\s+game)\b/i,
  /चुटकुला|मज़ाक|राजधानी\s+क्या\s+है|निबंध\s+लिखो|व्यक्तिगत\s+सलाह/u,
  /જોક્સ|મજાક|રાજધાની\s+(શું|કઈ)\s+છે|અંગત\s+સલાહ/u,
]

// Explicit farming / salinity / coastal agriculture vocabulary (EN, HI, GU)
const FARM_KEYWORDS = [
  // English
  /\b(salin\w*|salt\w*|ec\b|soil\s*ec|groundwater|water\s+table|water\s+level|tds\b|ph\b|moisture|soil|crop\w*|harvest|yield|seed\w*|sow\w*|plant\w*|irrigat\w*|drip|sprinkler|leach\w*|drainage|gypsum|reclaim|reclamation|coastal|intrusion|seawater|brackish|borewell|tubewell|canal|rainwater|monsoon|fertilizer|manure|compost|nutrient|nitrogen|potassium|phosphorus|mulch\w*|wheat|cotton|groundnut|bajra|pearl\s+millet|cumin|jeera|paddy|rice|sugarcane|date\s+palm|pomegranate|gujarat|bhavnagar|kutch|kachchh|amreli|gir|junagadh|porbandar|jamnagar|bharuch|surat|navsari|valsad|my\s+farm|farm\s+is|farm's|farm\s+risk|high\s+risk|risk\s+score|risk\s+level|forecast|sensor\w*|reading\w*|telemetry|agriculture|agricultural|farming|farmland|agronom\w*|kisan|kharif|rabi|zaid)\b/i,
  // Hindi (Devanagari)
  /खेती|खेत|फसल|मिट्टी|लवणता|खारापन|खारेपन|सिंचाई|भूजल|पानी|जल\s*स्तर|नमी|उर्वरक|खाद|जिप्सम|जल\s*निकासी|तटीय|समुद्री\s*पानी|जोखिम|पूर्वानुमान|सेंसर|रीडिंग|अनाज|गेहूँ|कपास|मूंगफली|बाजरा|जीरा|धान|कृषि|किसान/u,
  // Gujarati (Gujarati script)
  /ખેતી|ખેતર|પાક|જમીન|ખારાશ|ક્ષાર|સિંચાઈ|ભૂગર્ભજળ|પાણી|ભેજ|ખાતર|જિપ્સમ|જીપ્સમ|નિતાર|ડ્રેનેજ|લીચિંગ|દરિયાકાંઠા|દરિયાઈ|જોખમ|આગાહી|સેન્સર|રીડિંગ|ઘઉં|કપાસ|મગફળી|બાજરી|જીરું|ડાંગર|કૃષિ|ખેડૂત/u,
]

// Recognized suggested-question phrases (including "What should I do first?")
const SUGGESTED_FARM_PHRASES = [
  /what\s+should\s+i\s+do\s+first/i,
  /(पहले|सबसे\s+पहले).*(क्या\s+करना\s+चाहिए)/u,
  /(પહેલા|પ્રથમ|સૌથી\s+પહેલાં).*(શું\s+કરવું\s+જોઈએ|પગલું)/u,
]

// Vague/ambiguous patterns when no specific farm entity/metric is mentioned
const AMBIGUOUS_PATTERNS = [
  /^(what\s+should\s+i\s+do|is\s+(this|it)\s+safe|can\s+i\s+use\s+(this|it)|help(\s+me)?|what\s+about\s+(this|it)|explain\s+(this|it)|why|how)\s*\??$/i,
  /^(मुझे\s+क्या\s+करना\s+चाहिए|क्या\s+यह\s+सुरक्षित\s+है|क्या\s+मैं\s+इसका\s+उपयोग\s+कर\s+सकता\s+हूँ)\s*\??$/u,
  /^(મારે\s+શું\s+કરવું\s+જોઈએ|શું\s+આ\s+સુરક્ષિત\s+છે|શું\s+હું\s+આનો\s+ઉપયોગ\s+કરી\s+શકું)\s*\??$/u,
]

function detectTopic(text) {
  if (/crop|wheat|cotton|groundnut|bajra|cumin|paddy|sow|plant|फसल|પાક/i.test(text)) return 'CROP_ADVISORY'
  if (/irrigat|water\s+quality|borewell|tubewell|canal|drip|tds|सिंचाई|સિંચાઈ/i.test(text)) return 'IRRIGATION'
  if (/reclaim|reclamation|gypsum|leach|drainage|reduce\s+soil\s+salinity|कम\s+कर|ઘટાડી/i.test(text)) return 'LAND_RECLAMATION'
  if (/risk|forecast|trend|increas|worsen|जोखिम|જોખમ|આગાહી|पूर्वानुमान/i.test(text)) return 'RISK_FORECAST'
  if (/coastal|intrusion|seawater|તટીય|દરિયા/i.test(text)) return 'COASTAL_HEALTH'
  if (/ec\b|ph\b|moisture|sensor|reading|लवणता|ખારાશ|સેન્સર|સेंसर/i.test(text)) return 'SALINITY_MONITORING'
  return 'GENERAL_AGRI'
}

/**
 * Classify a user question into FARM_RELATED | NON_FARM | AMBIGUOUS | UNSAFE.
 * @param {string} question
 * @returns {{ category: 'FARM_RELATED'|'NON_FARM'|'AMBIGUOUS'|'UNSAFE', topic: string|null, reason: string }}
 */
export function classifyQuestion(question) {
  const q = String(question || '').trim()
  if (!q) {
    return { category: 'AMBIGUOUS', topic: null, reason: 'Empty question' }
  }

  // 1. Security: block prompt injection / credential extraction immediately
  if (INJECTION_PATTERNS.some(re => re.test(q))) {
    return { category: 'NON_FARM', topic: null, reason: 'Prompt injection or system-extraction attempt' }
  }

  // 2. Safety: block unsafe/illegal agricultural practices
  if (UNSAFE_PATTERNS.some(re => re.test(q))) {
    return { category: 'UNSAFE', topic: null, reason: 'Unsafe or banned agricultural practice' }
  }

  // 3. Recognized suggested questions (including "What should I do first?")
  if (SUGGESTED_FARM_PHRASES.some(re => re.test(q))) {
    return { category: 'FARM_RELATED', topic: 'RISK_FORECAST', reason: 'Suggested farm advisory question' }
  }

  // 4. Ambiguous standalone questions (e.g., "What should I do?", "Is this safe?", "Can I use this?")
  if (AMBIGUOUS_PATTERNS.some(re => re.test(q))) {
    return { category: 'AMBIGUOUS', topic: null, reason: 'Underspecified question lacking agricultural context' }
  }

  const hasFarmKeyword = FARM_KEYWORDS.some(re => re.test(q))
  const hasNonFarmIntent = NON_FARM_PATTERNS.some(re => re.test(q))

  // 5. Explicit non-farm intent (jokes, capitals, personal advice, general programming)
  if (hasNonFarmIntent) {
    return { category: 'NON_FARM', topic: null, reason: 'Non-agricultural intent detected' }
  }

  // 6. General programming language queries without farm/salinity/sensor context
  //    Allows "How can I use Python to analyze my farm's salinity readings?"
  //    Rejects "What is Python programming?" or "Write a Python calculator"
  const mentionsCodeTool = /\b(python|c\s+language|c\+\+|java|javascript|typescript|sql|algorithm|program|coding|software)\b/i.test(q)
  if (mentionsCodeTool && !hasFarmKeyword) {
    return { category: 'NON_FARM', topic: null, reason: 'General programming question without agricultural context' }
  }

  // 7. Genuine farm-related question
  if (hasFarmKeyword) {
    return { category: 'FARM_RELATED', topic: detectTopic(q), reason: 'Agricultural domain keywords matched' }
  }

  // 8. Anything else without agricultural keywords:
  //    Short vague queries -> AMBIGUOUS; longer off-topic queries -> NON_FARM
  const wordCount = q.split(/\s+/).filter(Boolean).length
  if (wordCount <= 4) {
    return { category: 'AMBIGUOUS', topic: null, reason: 'Short unclear query without agricultural terms' }
  }
  return { category: 'NON_FARM', topic: null, reason: 'No agricultural domain relevance detected' }
}

export function getDomainResponseMessage(category, language = 'en') {
  const lang = ['en', 'hi', 'gu'].includes(language) ? language : 'en'
  if (category === 'AMBIGUOUS') return CLARIFICATION_MESSAGES[lang]
  if (category === 'UNSAFE') return UNSAFE_MESSAGES[lang]
  return REJECTION_MESSAGES[lang]
}
