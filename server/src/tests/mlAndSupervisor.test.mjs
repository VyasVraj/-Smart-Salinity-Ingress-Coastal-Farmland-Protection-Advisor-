/**
 * ML Pipeline, Supervisor Contradiction Detection & Agricultural Knowledge Base Tests
 * Run: node src/tests/mlAndSupervisor.test.mjs
 */

import {
  buildMlDataset,
  buildFutureRiskLabels,
  preprocessDataset,
  trainBaselineModels,
  assertModelDeployable,
  predictWithModel,
  evaluateRegression,
  evaluateClassification,
  rollbackModelArtifact,
  getInferenceAuditLog,
} from '../ml/mlPipeline.js'
import { detectAgentContradictions } from '../ai/orchestrator.js'
import { AGRI_KNOWLEDGE_BASE, queryKnowledgeBase } from '../knowledge/agriKnowledgeBase.js'

let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    console.log(`  ✓ ${name}`)
    passed++
  } catch (err) {
    console.error(`  ✗ ${name}: ${err.message}`)
    failed++
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed')
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) throw new Error(`${msg || ''}: expected ${expected}, got ${actual}`)
}

console.log('\n🧪 ML Pipeline, Supervisor & Knowledge Base Tests\n')

const syntheticReadings = Array.from({ length: 20 }, (_, i) => ({
  id: `r-${i}`,
  timestamp: new Date(Date.now() - (20 - i) * 86400000).toISOString(),
  soilEC: Math.round((1.5 + i * 0.35) * 100) / 100,
  groundwaterEC: Math.round((1.0 + i * 0.25) * 100) / 100,
  tds: Math.round(640 * (1.0 + i * 0.25)),
  soilPH: 7.2,
  moisture: 42,
  waterLevel: 5.0,
  source: 'SIMULATOR',
  qualityStatus: 'VALID',
}))

test('ML Dataset builder excludes INVALID rows & sorts chronologically', () => {
  const ds = buildMlDataset(
    [...syntheticReadings.slice().reverse(), { timestamp: new Date().toISOString(), soilEC: 99, qualityStatus: 'INVALID' }],
    { id: 'f1', soilType: 'Loam', currentCrop: 'Wheat' }
  )
  assertEqual(ds.length, 20)
  assert(new Date(ds[0].timestamp) < new Date(ds[19].timestamp), 'Must be chronologically ordered')
})

test('ML Preprocessing removes duplicates & creates leakage-free chronological 70/15/15 split', () => {
  const ds = buildMlDataset(syntheticReadings, { id: 'f1' })
  const withDup = [ds[0], ...ds]
  const prep = preprocessDataset(withDup)
  assertEqual(prep.report.duplicateCount, 1)
  assertEqual(prep.report.cleanRows, 20)
  assert(prep.splits.train.length === 14)
  assert(prep.splits.validation.length === 3)
  assert(prep.splits.test.length === 3)
  const maxTrainTs = new Date(prep.splits.train[prep.splits.train.length - 1].timestamp).getTime()
  const minTestTs = new Date(prep.splits.test[0].timestamp).getTime()
  assert(maxTrainTs < minTestTs, 'Train timestamps must strictly precede test timestamps')
})

test('ML Baseline training, evaluation (MAE/RMSE/R2, F1/ConfusionMatrix) & rollback work cleanly', () => {
  const ds = buildMlDataset(syntheticReadings, { id: 'f1' })
  const { splits } = preprocessDataset(ds)
  const res1 = trainBaselineModels(splits.train, { modelVersion: '1.0.0' })
  const res2 = trainBaselineModels(splits.train, { modelVersion: '1.1.0' })
  assertEqual(res1.trained, true)
  assertEqual(res1.artifact.activationStatus, 'CANDIDATE_NOT_DEPLOYED')

  const preds = splits.test.map(r => predictWithModel(res1.artifact, r))
  const regMetrics = evaluateRegression(splits.test.map(r => r.soilEC), preds.map(p => p.predictedSoilEC))
  assert(typeof regMetrics.mae === 'number' && typeof regMetrics.rmse === 'number' && typeof regMetrics.r2 === 'number')

  const clsMetrics = evaluateClassification(['LOW', 'HIGH', 'CRITICAL'], ['LOW', 'HIGH', 'HIGH'])
  assertEqual(clsMetrics.accuracy, 0.667)
  assert(clsMetrics.confusionMatrix.CRITICAL.HIGH === 1)

  const rolled = rollbackModelArtifact(res1.artifact.modelId)
  assertEqual(rolled.activationStatus, 'ACTIVE_BASELINE_SHADOW')
  assertEqual(res2.artifact.activationStatus, 'ROLLED_BACK')
  assert(getInferenceAuditLog().length >= 3)
})

test('Supervisor Contradiction Detector flags CROP_VS_IRRIGATION and CROP_VS_RECLAMATION conflicts', () => {
  const conflicts = detectAgentContradictions(
    {
      CROP: { stressRisk: 'LOW', currentCropAssessment: 'Continue current crop' },
      IRRIGATION: { waterQualityAssessment: 'Groundwater EC exceeds safe limits' },
      RECLAMATION: { whenExpertIsNeeded: 'Immediate laboratory testing required above 8 dS/m' },
    },
    { soilEC: 8.5, groundwaterEC: 4.2 },
    { riskLevel: 'CRITICAL' }
  )
  assertEqual(conflicts.length, 2)
  assert(conflicts.some(c => c.code === 'CROP_VS_IRRIGATION_CONFLICT'))
  assert(conflicts.some(c => c.code === 'CROP_VS_RECLAMATION_CONFLICT'))
})

test('Agricultural Knowledge Base records include provenance & expertReviewRequired filtering', () => {
  assert(AGRI_KNOWLEDGE_BASE.length >= 5)
  for (const item of AGRI_KNOWLEDGE_BASE) {
    assert(item.subject && item.sourceOrganization && item.referenceUrl && item.verificationStatus)
  }
  const expertItems = queryKnowledgeBase({ expertOnly: true })
  assert(expertItems.length >= 2 && expertItems.every(i => i.expertReviewRequired === true))
})

test('ML Honesty: circular RISK_ENGINE labels blocked by default, flagged evaluationValid=false, and future labels have no leakage', () => {
  const base = Date.parse('2026-12-01T00:00:00Z')
  const rows = Array.from({ length: 12 }, (_, i) => ({
    timestamp: new Date(base + i * 86400000).toISOString(),
    soilEC: 1.5 + i * 0.7,
    groundwaterEC: 1.0 + i * 0.3,
    tds: 700 + i * 200,
    soilPH: 7.2,
    moisture: 40,
    waterLevel: 4,
    riskLevel: 'HIGH',
  }))

  const blocked = trainBaselineModels(rows, { labelSource: 'RISK_ENGINE' })
  assertEqual(blocked.trained, false)
  assertEqual(blocked.circular, true)
  assertEqual(blocked.evaluationValid, false)

  const allowed = trainBaselineModels(rows, { labelSource: 'RISK_ENGINE', allowCircularRiskEngineLabels: true })
  assertEqual(allowed.trained, true)
  assertEqual(allowed.circular, true)
  assertEqual(allowed.evaluationValid, false)
  assert(allowed.artifact.circularWarning.includes('not evidence of real predictive skill'))

  const futureLabeled = buildFutureRiskLabels(rows, 7)
  assertEqual(futureLabeled[0].soilEC, rows[0].soilEC)
  assertEqual(futureLabeled[0].futureRiskLabel, 'HIGH')
  assertEqual(futureLabeled[11].futureRiskLabel, null)

  const def = trainBaselineModels(rows)
  assertEqual(def.trained, true)
  assertEqual(def.labelSource, 'FUTURE_OUTCOME')
  assertEqual(def.circular, false)
})

test('ML Deployment Guardrail: blocks circular & synthetic-only artifacts; allows real SENSOR/LAB artifact with hash', () => {
  const base = Date.parse('2026-12-01T00:00:00Z')
  const syntheticOnly = Array.from({ length: 6 }, (_, i) => ({
    timestamp: new Date(base + i * 86400000).toISOString(),
    soilEC: 2 + i * 0.4,
    groundwaterEC: 1 + i * 0.2,
    tds: 900 + i * 100,
    source: 'SIMULATOR',
  }))
  const synRes = trainBaselineModels(syntheticOnly)
  assertEqual(synRes.artifact.realSampleCount, 0)
  assert(typeof synRes.artifact.trainingDataHash === 'string' && synRes.artifact.trainingDataHash.length === 64)
  let threw = false
  try { assertModelDeployable(synRes.artifact) } catch { threw = true }
  assert(threw, 'Synthetic-only artifact must not be deployable')

  const realRows = syntheticOnly.map(r => ({ ...r, source: 'SENSOR' }))
  const realRes = trainBaselineModels(realRows)
  assertEqual(realRes.artifact.realSampleCount, 6)
  assertModelDeployable(realRes.artifact)
})

console.log(`\n📊 ML & Supervisor Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
console.log('✅ All ML, supervisor & knowledge base tests passed!\n')
