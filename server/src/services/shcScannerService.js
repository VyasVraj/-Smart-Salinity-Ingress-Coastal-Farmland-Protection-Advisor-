import { createWorker } from 'tesseract.js'
import prismaDefault from '../db/client.js'

/**
 * Deterministic regex extractor for Indian Soil Health Card (SHC) lab reports.
 */
export function parseSoilHealthCardText(rawText = '') {
  const text = String(rawText)
  const extract = (patterns) => {
    for (const re of patterns) {
      const m = text.match(re)
      if (m && m[1]) {
        const val = parseFloat(m[1])
        if (!Number.isNaN(val)) return { value: val, confidence: 0.9 }
      }
    }
    return { value: null, confidence: 0 }
  }

  const rSoilEC = extract([/(?:soil\s*ec|ec\s*\(?ds\/m\)?|electrical\s*conductivity)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rSoilPH = extract([/(?:soil\s*ph|ph)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rSar = extract([/\bsar\b\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rRsc = extract([/\brsc\b\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rN = extract([/(?:nitrogen|\bn\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rP = extract([/(?:phosphorus|\bp\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rK = extract([/(?:potassium|\bk\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])

  const fields = {
    soilEC: rSoilEC.value,
    soilPH: rSoilPH.value,
    sar: rSar.value,
    rsc: rRsc.value,
    nitrogen: rN.value,
    phosphorus: rP.value,
    potassium: rK.value,
  }
  const fieldConfidences = {
    soilEC: rSoilEC.confidence,
    soilPH: rSoilPH.confidence,
    sar: rSar.confidence,
    rsc: rRsc.confidence,
    nitrogen: rN.confidence,
    phosphorus: rP.confidence,
    potassium: rK.confidence,
  }
  const foundCount = Object.values(fields).filter(v => v !== null).length
  const confidence = Math.round((foundCount / 7) * 100) / 100

  return { extracted: fields, fieldConfidences, confidence, foundCount }
}

export async function scanSoilHealthCard({
  farmId,
  imageBase64 = null,
  rawTextOverride = null,
  prismaClient = prismaDefault,
}) {
  let rawOcrText = rawTextOverride ? String(rawTextOverride) : ''
  let ocrLanguageUsed = 'text_override'
  let languageWarning = null

  if (!rawOcrText && imageBase64) {
    const cleanB64 = String(imageBase64).replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(cleanB64, 'base64')
    const configuredLangs = process.env.TESSERACT_LANGS || 'eng+hin+guj'
    let worker
    try {
      worker = await createWorker(configuredLangs)
      ocrLanguageUsed = configuredLangs
    } catch (langErr) {
      languageWarning = `Tesseract languages "${configuredLangs}" unavailable (${langErr.message}); fell back to "eng".`
      worker = await createWorker('eng')
      ocrLanguageUsed = 'eng'
    }
    try {
      const { data } = await worker.recognize(buffer)
      rawOcrText = data?.text || ''
    } finally {
      await worker.terminate()
    }
  }

  const { extracted, fieldConfidences, confidence, foundCount } = parseSoilHealthCardText(rawOcrText)

  const scan = await prismaClient.soilHealthCardScan.create({
    data: {
      farmId,
      rawOcrText: rawOcrText.slice(0, 4000),
      extractedJson: extracted,
      confidence,
      appliedToFarm: false,
    },
  })

  return { scan, extracted, fieldConfidences, confidence, foundCount, ocrLanguageUsed, languageWarning }
}
