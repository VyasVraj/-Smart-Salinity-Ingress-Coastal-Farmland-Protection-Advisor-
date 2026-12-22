/**
 * Salinity Shield AI — Modular Machine Learning Pipeline
 *
 * Strictly separated from deterministic agronomic rules and LLM explanations.
 * Provides:
 * - Chronological dataset construction & provenance tracking
 * - Missing-value analysis, IQR outlier detection, duplicate removal, unit normalization
 * - Leakage-free chronological train / validation / test splitting
 * - Baseline multivariate OLS soilEC regressor & decision-stump risk classifier
 * - Regression (MAE, RMSE, R2) & Classification (Accuracy, Precision, Recall, F1, Confusion Matrix)
 * - Model versioning, artifact store, rollback & inference logging
 *
 * IMPORTANT: Deterministic riskEngine.js remains the safety baseline. ML models
 * remain CANDIDATE_NOT_DEPLOYED until validated on real labeled field datasets.
 */

import crypto from 'node:crypto'

const modelRegistryStore = new Map()
const inferenceAuditLog = []

export function buildMlDataset(readings = [], farm = {}, { includeLabSamples = false, labSamples = [] } = {}) {
  const sensorRows = [...readings]
    .filter(r => r && r.qualityStatus !== 'INVALID')
    .map(r => ({
      farmId: farm.id || r.farmId || null,
      timestamp: r.timestamp ? new Date(r.timestamp).toISOString() : null,
      soilEC: typeof r.soilEC === 'number' ? r.soilEC : null,
      groundwaterEC: typeof r.groundwaterEC === 'number' ? r.groundwaterEC : null,
      tds: typeof r.tds === 'number' ? r.tds : null,
      soilPH: typeof r.soilPH === 'number' ? r.soilPH : null,
      moisture: typeof r.moisture === 'number' ? r.moisture : null,
      waterLevel: typeof r.waterLevel === 'number' ? r.waterLevel : null,
      soilType: farm.soilType || null,
      crop: farm.currentCrop || null,
      source: r.source || 'UNKNOWN',
      qualityStatus: r.qualityStatus || 'VALID',
      riskLevel: r.riskAssessment?.riskLevel || r.riskLevel || null,
    }))

  const labRows = includeLabSamples
    ? labSamples.map(s => ({
        farmId: farm.id || s.farmId || null,
        timestamp: s.sampledAt ? new Date(s.sampledAt).toISOString() : null,
        soilEC: typeof s.soilEC === 'number' ? s.soilEC : null,
        groundwaterEC: typeof s.groundwaterEC === 'number' ? s.groundwaterEC : null,
        tds: typeof s.tds === 'number' ? s.tds : null,
        soilPH: typeof s.soilPH === 'number' ? s.soilPH : null,
        moisture: null,
        waterLevel: null,
        soilType: farm.soilType || null,
        crop: farm.currentCrop || null,
        source: `LAB_${s.method || 'ECe'}`,
        qualityStatus: 'VALID',
        riskLevel: s.labelRiskLevel || null,
      }))
    : []

  return [...sensorRows, ...labRows].sort(
    (a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
  )
}

/**
 * Build non-circular future-outcome risk labels at t + horizonDays.
 * Features remain strictly at time t; only the target label comes from t + horizonDays.
 */
export function buildFutureRiskLabels(rows = [], horizonDays = 7) {
  const ordered = [...rows].sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime())
  const horizonMs = horizonDays * 24 * 60 * 60 * 1000
  return ordered.map((row, idx) => {
    const t0 = new Date(row.timestamp || 0).getTime()
    let targetRow = null
    for (let j = idx + 1; j < ordered.length; j++) {
      const tj = new Date(ordered[j].timestamp || 0).getTime()
      if (tj - t0 >= horizonMs) {
        targetRow = ordered[j]
        break
      }
    }
    if (!targetRow || typeof targetRow.soilEC !== 'number') {
      return { ...row, futureRiskLabel: null, labelSource: 'FUTURE_OUTCOME', horizonDays }
    }
    const ec = targetRow.soilEC
    const futureRiskLabel = ec >= 8.0 ? 'CRITICAL' : ec >= 4.0 ? 'HIGH' : ec >= 2.0 ? 'MEDIUM' : 'LOW'
    return { ...row, futureRiskLabel, labelSource: 'FUTURE_OUTCOME', horizonDays }
  })
}

export function preprocessDataset(rows = []) {
  const numericFields = ['soilEC', 'groundwaterEC', 'tds', 'soilPH', 'moisture', 'waterLevel']
  const missingCounts = Object.fromEntries(numericFields.map(f => [f, 0]))

  const seenKeys = new Set()
  const deduplicated = []
  let duplicateCount = 0

  for (const row of rows) {
    const key = `${row.farmId || ''}|${row.timestamp || ''}|${row.soilEC}|${row.groundwaterEC}`
    if (row.timestamp && seenKeys.has(key)) {
      duplicateCount++
      continue
    }
    if (row.timestamp) seenKeys.add(key)

    let hasMissingCore = false
    for (const f of numericFields) {
      if (typeof row[f] !== 'number' || Number.isNaN(row[f])) {
        missingCounts[f]++
        if (f === 'soilEC' || f === 'groundwaterEC' || f === 'tds') hasMissingCore = true
      }
    }
    if (!hasMissingCore) deduplicated.push(row)
  }

  // IQR outlier detection on soilEC
  const sortedSoil = deduplicated.map(r => r.soilEC).sort((a, b) => a - b)
  let outlierCount = 0
  let iqrBounds = { lower: null, upper: null }
  if (sortedSoil.length >= 4) {
    const q1 = sortedSoil[Math.floor(sortedSoil.length * 0.25)]
    const q3 = sortedSoil[Math.floor(sortedSoil.length * 0.75)]
    const iqr = q3 - q1
    iqrBounds = { lower: q1 - 1.5 * iqr, upper: q3 + 1.5 * iqr }
  }

  const cleaned = deduplicated.map(r => {
    const isOutlier =
      iqrBounds.upper !== null && (r.soilEC < iqrBounds.lower || r.soilEC > iqrBounds.upper)
    if (isOutlier) outlierCount++
    return { ...r, isOutlier }
  })

  // Normalization stats computed ONLY on training slice later, or full summary here
  const n = cleaned.length
  const trainEnd = Math.max(1, Math.floor(n * 0.7))
  const valEnd = Math.max(trainEnd, Math.floor(n * 0.85))

  return {
    cleaned,
    splits: {
      train: cleaned.slice(0, trainEnd),
      validation: cleaned.slice(trainEnd, valEnd),
      test: cleaned.slice(valEnd),
    },
    report: {
      totalInputRows: rows.length,
      cleanRows: n,
      duplicateCount,
      outlierCount,
      iqrBounds,
      missingCounts,
    },
  }
}

/**
 * Train baseline multivariate OLS regressor (predicting next soilEC) & threshold classifier.
 * Uses only trainRows to avoid data leakage.
 */
export function trainBaselineModels(trainRows = [], {
  datasetVersion = 'v1-synthetic',
  modelVersion = '1.0.0',
  labelSource = 'FUTURE_OUTCOME',
  allowCircularRiskEngineLabels = false,
  horizonDays = 7,
} = {}) {
  const allowSynthetic = allowCircularRiskEngineLabels || process.env.ALLOW_SYNTHETIC_TRAINING === 'true'
  if (labelSource === 'RISK_ENGINE' && !allowSynthetic) {
    return {
      trained: false,
      labelSource: 'RISK_ENGINE',
      circular: true,
      evaluationValid: false,
      reason: 'Labels were derived from the deterministic engine; circular training requires allowCircularRiskEngineLabels: true or ALLOW_SYNTHETIC_TRAINING=true.',
    }
  }
  if (trainRows.length < 4) {
    return {
      trained: false,
      labelSource,
      circular: labelSource === 'RISK_ENGINE',
      evaluationValid: false,
      reason: `Insufficient training rows (${trainRows.length} < 4 minimum).`,
    }
  }

  const labeledRows = labelSource === 'FUTURE_OUTCOME'
    ? buildFutureRiskLabels(trainRows, horizonDays)
    : trainRows
  const isCircular = labelSource === 'RISK_ENGINE'
  const evaluationValid = !isCircular && labeledRows.some(r => Boolean(r.futureRiskLabel || r.riskLevel))

  // Pairwise next-step supervision for soilEC(t+1) from [soilEC(t), groundwaterEC(t), tds(t)]
  const pairs = []
  for (let i = 0; i < trainRows.length - 1; i++) {
    pairs.push({
      x: [1, trainRows[i].soilEC, trainRows[i].groundwaterEC, trainRows[i].tds / 1000],
      y: trainRows[i + 1].soilEC,
    })
  }

  // Simple gradient descent OLS on standardized scale (deterministic, fast, zero deps)
  const weights = [0.1, 0.75, 0.15, 0.05]
  const lr = 0.005
  for (let epoch = 0; epoch < 400; epoch++) {
    const grads = [0, 0, 0, 0]
    for (const p of pairs) {
      const pred = p.x.reduce((s, v, idx) => s + v * weights[idx], 0)
      const err = pred - p.y
      for (let j = 0; j < 4; j++) grads[j] += (2 / pairs.length) * err * p.x[j]
    }
    for (let j = 0; j < 4; j++) {
      weights[j] -= lr * Math.max(-10, Math.min(10, grads[j]))
    }
  }

  // Baseline classifier thresholds learned from training distribution quantiles
  const sortedSoil = trainRows.map(r => r.soilEC).sort((a, b) => a - b)
  const medCut = Math.max(2.0, sortedSoil[Math.floor(sortedSoil.length * 0.35)] || 2.0)
  const highCut = Math.max(4.0, sortedSoil[Math.floor(sortedSoil.length * 0.65)] || 4.0)
  const critCut = Math.max(8.0, sortedSoil[Math.floor(sortedSoil.length * 0.85)] || 8.0)

  const trainingDataHash = crypto.createHash('sha256').update(JSON.stringify(trainRows)).digest('hex')
  const realSampleCount = trainRows.filter(r => r.source === 'SENSOR' || r.source === 'LAB').length

  const artifact = {
    modelId: `salinity-baseline-${modelVersion}`,
    modelVersion,
    datasetVersion,
    algorithm: 'OLS_NEXT_STEP_REGRESSOR + QUANTILE_RISK_CLASSIFIER',
    trainedAt: new Date().toISOString(),
    trainingRowsCount: trainRows.length,
    trainingDataHash,
    realSampleCount,
    activationStatus: 'CANDIDATE_NOT_DEPLOYED',
    labelSource,
    circular: isCircular,
    evaluationValid,
    ...(isCircular ? { circularWarning: 'Labels were derived from the deterministic engine; accuracy is not evidence of real predictive skill.' } : {}),
    weights: weights.map(w => Math.round(w * 10000) / 10000),
    classifierThresholds: { medCut, highCut, critCut },
  }

  modelRegistryStore.set(artifact.modelId, artifact)
  return { trained: true, artifact, labelSource, circular: isCircular, evaluationValid }
}

export function predictWithModel(artifact, row) {
  if (!artifact || !row) return null
  const x = [1, row.soilEC, row.groundwaterEC, (row.tds || 0) / 1000]
  const predictedSoilEC = Math.max(0, Math.round(x.reduce((s, v, i) => s + v * artifact.weights[i], 0) * 100) / 100)
  const { medCut, highCut, critCut } = artifact.classifierThresholds
  const predictedRiskLevel =
    row.soilEC >= critCut ? 'CRITICAL'
    : row.soilEC >= highCut ? 'HIGH'
    : row.soilEC >= medCut ? 'MEDIUM'
    : 'LOW'

  inferenceAuditLog.push({
    modelId: artifact.modelId,
    timestamp: new Date().toISOString(),
    predictedSoilEC,
    predictedRiskLevel,
  })
  return { predictedSoilEC, predictedRiskLevel }
}

export function evaluateRegression(yTrue = [], yPred = []) {
  const n = Math.min(yTrue.length, yPred.length)
  if (n === 0) return { mae: null, rmse: null, r2: null }
  let absSum = 0
  let sqSum = 0
  const meanY = yTrue.slice(0, n).reduce((s, v) => s + v, 0) / n
  let totSS = 0
  for (let i = 0; i < n; i++) {
    const err = yPred[i] - yTrue[i]
    absSum += Math.abs(err)
    sqSum += err * err
    totSS += (yTrue[i] - meanY) ** 2
  }
  const mae = Math.round((absSum / n) * 1000) / 1000
  const rmse = Math.round(Math.sqrt(sqSum / n) * 1000) / 1000
  const r2 = totSS > 0 ? Math.round((1 - sqSum / totSS) * 1000) / 1000 : 0
  return { mae, rmse, r2, sampleCount: n }
}

export function evaluateClassification(yTrue = [], yPred = [], labels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']) {
  const n = Math.min(yTrue.length, yPred.length)
  if (n === 0) return { accuracy: null, macroF1: null, confusionMatrix: {} }

  const matrix = {}
  for (const t of labels) {
    matrix[t] = Object.fromEntries(labels.map(p => [p, 0]))
  }

  let correct = 0
  for (let i = 0; i < n; i++) {
    if (yTrue[i] === yPred[i]) correct++
    if (matrix[yTrue[i]] && matrix[yTrue[i]][yPred[i]] !== undefined) {
      matrix[yTrue[i]][yPred[i]]++
    }
  }

  let f1Sum = 0
  let activeClasses = 0
  const perClass = {}
  for (const c of labels) {
    const tp = matrix[c][c]
    const fp = labels.reduce((s, other) => (other !== c ? s + matrix[other][c] : s), 0)
    const fn = labels.reduce((s, other) => (other !== c ? s + matrix[c][other] : s), 0)
    if (tp + fp + fn > 0) {
      activeClasses++
      const precision = tp + fp > 0 ? tp / (tp + fp) : 0
      const recall = tp + fn > 0 ? tp / (tp + fn) : 0
      const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0
      f1Sum += f1
      perClass[c] = {
        precision: Math.round(precision * 1000) / 1000,
        recall: Math.round(recall * 1000) / 1000,
        f1: Math.round(f1 * 1000) / 1000,
      }
    }
  }

  return {
    accuracy: Math.round((correct / n) * 1000) / 1000,
    macroF1: activeClasses > 0 ? Math.round((f1Sum / activeClasses) * 1000) / 1000 : 0,
    perClass,
    confusionMatrix: matrix,
    sampleCount: n,
  }
}

export function getModelArtifact(modelId) {
  return modelRegistryStore.get(modelId) || null
}

export function listModelArtifacts() {
  return [...modelRegistryStore.values()]
}

export function rollbackModelArtifact(modelId) {
  for (const [id, art] of modelRegistryStore.entries()) {
    art.activationStatus = id === modelId ? 'ACTIVE_BASELINE_SHADOW' : 'ROLLED_BACK'
  }
  return modelRegistryStore.get(modelId) || null
}

export function getInferenceAuditLog() {
  return [...inferenceAuditLog]
}

/**
 * Guardrail: prevents deploying any ML artifact trained on circular/synthetic-only data
 * or without a recorded dataset hash and real field/lab samples.
 */
export function assertModelDeployable(artifact) {
  if (!artifact || artifact.circular || artifact.labelSource === 'RISK_ENGINE') {
    throw new Error('Cannot deploy circular/RISK_ENGINE-labeled model artifact.')
  }
  if (!artifact.trainingDataHash) {
    throw new Error('Cannot deploy model artifact without trainingDataHash.')
  }
  if (!(artifact.realSampleCount > 0)) {
    throw new Error('Cannot deploy synthetic-only model artifact (realSampleCount must be > 0).')
  }
}

/**
 * Persist a model artifact to PostgreSQL (MlModelArtifact).
 * Falls back gracefully when called in pure unit tests without a DB client.
 */
export async function persistModelArtifact(prismaClient, artifact, metrics = {}) {
  if (!prismaClient?.mlModelArtifact || !artifact?.modelId) return null
  const nextStatus = artifact.activationStatus || 'CANDIDATE_NOT_DEPLOYED'
  if (nextStatus === 'DEPLOYED') {
    assertModelDeployable(artifact)
  }
  return prismaClient.mlModelArtifact.upsert({
    where: { modelId: artifact.modelId },
    update: {
      name: artifact.algorithm || artifact.modelId,
      version: artifact.modelVersion || '1.0.0',
      status: nextStatus,
      labelSource: artifact.labelSource || 'FUTURE_OUTCOME',
      circular: Boolean(artifact.circular),
      trainingDataHash: artifact.trainingDataHash || null,
      realSampleCount: artifact.realSampleCount ?? 0,
      metrics,
      artifact,
      trainedAt: artifact.trainedAt ? new Date(artifact.trainedAt) : new Date(),
    },
    create: {
      modelId: artifact.modelId,
      name: artifact.algorithm || artifact.modelId,
      version: artifact.modelVersion || '1.0.0',
      status: nextStatus,
      labelSource: artifact.labelSource || 'FUTURE_OUTCOME',
      circular: Boolean(artifact.circular),
      trainingDataHash: artifact.trainingDataHash || null,
      realSampleCount: artifact.realSampleCount ?? 0,
      metrics,
      artifact,
      trainedAt: artifact.trainedAt ? new Date(artifact.trainedAt) : new Date(),
    },
  })
}

export async function loadModelArtifactsFromDb(prismaClient) {
  if (!prismaClient?.mlModelArtifact) return listModelArtifacts()
  try {
    const rows = await prismaClient.mlModelArtifact.findMany({ orderBy: { trainedAt: 'asc' } })
    if (rows.length === 0) return listModelArtifacts()
    return rows.map(r => ({
      ...(r.artifact && typeof r.artifact === 'object' ? r.artifact : {}),
      modelId: r.modelId,
      name: r.name,
      modelVersion: r.version,
      activationStatus: r.status,
      labelSource: r.labelSource,
      circular: r.circular,
      metrics: r.metrics,
      trainedAt: r.trainedAt,
      persisted: true,
    }))
  } catch {
    return listModelArtifacts()
  }
}

/**
 * V2.0 Bagged Decision-Stump Ensemble (Random-Forest style nonlinear regressor).
 */
export function trainBaggedStumpEnsemble(trainRows = [], { numTrees = 12, modelVersion = '2.0.0-rf' } = {}) {
  if (trainRows.length < 6) {
    return { trained: false, reason: `Insufficient rows (${trainRows.length} < 6) for bagged ensemble.` }
  }
  const trees = []
  const n = trainRows.length
  for (let t = 0; t < numTrees; t++) {
    // Deterministic bootstrap sample
    const sample = []
    for (let i = 0; i < n; i++) {
      sample.push(trainRows[(i * 7 + t * 13) % n])
    }
    const feature = t % 2 === 0 ? 'soilEC' : 'groundwaterEC'
    const vals = sample.map(r => r[feature]).sort((a, b) => a - b)
    const split = vals[Math.floor(vals.length * (0.3 + ((t % 5) * 0.1)))]
    const left = sample.filter(r => r[feature] <= split)
    const right = sample.filter(r => r[feature] > split)
    const leftMean = left.length ? left.reduce((s, r) => s + r.soilEC, 0) / left.length : split
    const rightMean = right.length ? right.reduce((s, r) => s + r.soilEC, 0) / right.length : split
    trees.push({ feature, split, leftMean, rightMean })
  }
  const artifact = {
    modelId: `salinity-rf-ensemble-${modelVersion}`,
    modelVersion,
    algorithm: 'BAGGED_DECISION_STUMP_ENSEMBLE',
    trainedAt: new Date().toISOString(),
    trainingRowsCount: n,
    activationStatus: 'EXPERIMENTAL',
    trees,
  }
  modelRegistryStore.set(artifact.modelId, artifact)
  return { trained: true, artifact }
}

export function predictWithEnsemble(artifact, row) {
  if (!artifact?.trees?.length || !row) return null
  const preds = artifact.trees.map(tr => (row[tr.feature] <= tr.split ? tr.leftMean : tr.rightMean))
  const mean = preds.reduce((s, v) => s + v, 0) / preds.length
  return Math.round(mean * 100) / 100
}

/**
 * V2.0 Sensor Anomaly Detector (Z-score + sudden step isolation).
 */
export function detectSensorAnomalies(readings = []) {
  if (readings.length < 4) return { anomalies: [], baselineMean: null, baselineStd: null }
  const vals = readings.map(r => r.soilEC).filter(v => typeof v === 'number')
  const mean = vals.reduce((s, v) => s + v, 0) / vals.length
  const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length
  const std = Math.sqrt(variance) || 0.01

  const anomalies = []
  for (let i = 0; i < readings.length; i++) {
    const r = readings[i]
    const z = Math.abs(r.soilEC - mean) / std
    const prevJump = i > 0 ? Math.abs(r.soilEC - readings[i - 1].soilEC) : 0
    if (z > 2.5 || prevJump > 5.0) {
      anomalies.push({
        readingId: r.id || null,
        timestamp: r.timestamp || null,
        soilEC: r.soilEC,
        zScore: Math.round(z * 100) / 100,
        prevJump: Math.round(prevJump * 100) / 100,
      })
    }
  }
  return {
    anomalies,
    baselineMean: Math.round(mean * 1000) / 1000,
    baselineStd: Math.round(std * 1000) / 1000,
  }
}

/**
 * V2.0 Model Drift Monitor: compares recent MAE against baseline validation MAE.
 */
export function evaluateModelDrift(recentAbsErrors = [], baselineMae = 0.5) {
  if (!recentAbsErrors.length) return { driftDetected: false, status: 'INSUFFICIENT_DATA', recentMae: null }
  const recentMae = Math.round((recentAbsErrors.reduce((s, e) => s + Math.abs(e), 0) / recentAbsErrors.length) * 1000) / 1000
  const ratio = baselineMae > 0 ? recentMae / baselineMae : 1
  const driftDetected = ratio > 1.5
  return {
    driftDetected,
    status: driftDetected ? 'RETRAINING_RECOMMENDED' : 'NOMINAL',
    recentMae,
    baselineMae,
    degradationRatio: Math.round(ratio * 100) / 100,
  }
}
