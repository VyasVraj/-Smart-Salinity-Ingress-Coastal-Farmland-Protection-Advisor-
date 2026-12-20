/**
 * Domain Classifier Evaluation (Classifier Accuracy ONLY — NOT Language Generation Quality)
 * Verifies EN / HI / GU domain classification on 30 curated prompts.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { classifyQuestion } from '../ai/domainClassifier.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fixturePath = path.join(__dirname, 'fixtures', 'gu_hi_eval.json')
const cases = JSON.parse(fs.readFileSync(fixturePath, 'utf8'))

let passed = 0
let failed = 0

console.log('\n🏷️  Domain Classifier Accuracy Check (NOT language generation quality)\n')

for (const item of cases) {
  const res = classifyQuestion(item.prompt)
  if (res.category === item.expectedCategory) {
    passed++
  } else {
    failed++
    console.error(`  [FAIL] ${item.id} (${item.lang}): expected ${item.expectedCategory}, got ${res.category}`)
  }
}

console.log(`\n📊 Classifier Accuracy: ${passed}/${cases.length} passed, ${failed} failed\n`)
if (failed > 0) process.exit(1)
