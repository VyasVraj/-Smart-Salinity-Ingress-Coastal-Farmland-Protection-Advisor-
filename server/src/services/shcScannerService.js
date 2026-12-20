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
        if (!Number.isNaN(val)) return val
      }
    }
    return null
  }

  const soilEC = extract([/(?:soil\s*ec|ec\s*\(?ds\/m\)?|electrical\s*conductivity)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const soilPH = extract([/(?:soil\s*ph|ph)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const sar = extract([/\bsar\b\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const rsc = extract([/\brsc\b\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const nitrogen = extract([/(?:nitrogen|\bn\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const phosphorus = extract([/(?:phosphorus|\bp\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])
  const potassium = extract([/(?:potassium|\bk\b)\s*[:=\-]?\s*(\d+(?:\.\d+)?)/i])

  const fields = { soilEC, soilPH, sar, rsc, nitrogen, phosphorus, potassium }
  const foundCount = Object.values(fields).filter(v => v !== null).length
  const confidence = Math.round((foundCount / 7) * 100) / 100

  return { extracted: fields, confidence, foundCount }
}

export async function scanSoilHealthCard({
  farmId,
  imageBase64 = null,
  rawTextOverride = null,
  prismaClient = prismaDefault,
}) {
  let rawOcrText = rawTextOverride ? String(rawTextOverride) : ''

  if (!rawOcrText && imageBase64) {
    const cleanB64 = String(imageBase64).replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(cleanB64, 'base64')
    const worker = await createWorker('eng')
    try {
      const { data } = await worker.recognize(buffer)
      rawOcrText = data?.text || ''
    } finally {
      await worker.terminate()
    }
  }

  const { extracted, confidence, foundCount } = parseSoilHealthCardText(rawOcrText)

  const scan = await prismaClient.soilHealthCardScan.create({
    data: {
      farmId,
      rawOcrText: rawOcrText.slice(0, 4000),
      extractedJson: extracted,
      confidence,
      appliedToFarm: false,
    },
  })

  return { scan, extracted, confidence, foundCount }
}
