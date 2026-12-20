/**
 * Soil Health Card (SHC) OCR Evaluation Script
 * Usage: node server/scripts/eval-shc-ocr.mjs --images <dir> --truth <ground_truth.json>
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createWorker } from 'tesseract.js'
import { parseSoilHealthCardText } from '../src/services/shcScannerService.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
function getArg(flag) {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}

const imagesDir = getArg('--images')
const truthPath = getArg('--truth')
if (!imagesDir || !truthPath || !fs.existsSync(imagesDir) || !fs.existsSync(truthPath)) {
  console.log('NOT RUN - provide valid --images <dir> and --truth <ground_truth.json> with real SHC cards.')
  process.exit(0)
}

const truth = JSON.parse(fs.readFileSync(truthPath, 'utf8'))
const fields = ['soilEC', 'soilPH', 'sar', 'rsc', 'nitrogen', 'phosphorus', 'potassium']
const fieldCorrect = Object.fromEntries(fields.map(f => [f, 0]))
const fieldTotal = Object.fromEntries(fields.map(f => [f, 0]))
let exactMatches = 0
const failures = []

const langs = process.env.TESSERACT_LANGS || 'eng+hin+guj'
let worker
try { worker = await createWorker(langs) } catch { worker = await createWorker('eng') }

try {
  for (const item of truth) {
    const imgFile = path.join(imagesDir, item.file)
    if (!fs.existsSync(imgFile)) {
      failures.push({ file: item.file, error: 'Image missing' })
      continue
    }
    const { data } = await worker.recognize(imgFile)
    const { extracted } = parseSoilHealthCardText(data?.text || '')
    let allOk = true
    for (const f of fields) {
      if (item.expected[f] === undefined || item.expected[f] === null) continue
      fieldTotal[f]++
      if (Math.abs((extracted[f] ?? -9999) - item.expected[f]) <= 0.05) {
        fieldCorrect[f]++
      } else {
        allOk = false
        failures.push({ file: item.file, field: f, expected: item.expected[f], got: extracted[f] })
      }
    }
    if (allOk) exactMatches++
  }
} finally {
  await worker.terminate()
}

const perFieldAccuracy = Object.fromEntries(
  fields.map(f => [f, fieldTotal[f] > 0 ? Math.round((fieldCorrect[f] / fieldTotal[f]) * 1000) / 1000 : null])
)
const dateStr = new Date().toISOString().slice(0, 10)
const outDir = path.resolve(__dirname, '../../docs/results')
fs.mkdirSync(outDir, { recursive: true })
const outFile = path.join(outDir, `shc-ocr-${dateStr}.json`)
const report = {
  evaluatedAt: new Date().toISOString(),
  totalCards: truth.length,
  exactMatchRate: truth.length > 0 ? Math.round((exactMatches / truth.length) * 1000) / 1000 : null,
  perFieldAccuracy,
  failures,
}
fs.writeFileSync(outFile, JSON.stringify(report, null, 2))
console.log(`Saved SHC OCR evaluation to ${outFile}`)
