/**
 * Salinity Shield AI V2.0 — Measurement Methodology, Water Quality (SAR/RSC),
 * ML V2 (Ensemble/Anomaly/Drift), Geospatial IDW & Emergency Stop Tests
 * Run: node src/tests/v2Engines.test.mjs
 */

import { evaluateMeasurementMethodology, normalizeEcTo25C } from '../engine/measurementMethodology.js'
import { computeSAR, computeRSC, assessIrrigationWaterQuality } from '../engine/waterQualityEngine.js'
import { interpolateRegionalSalinity } from '../engine/geospatialEngine.js'
import { evaluateAutonomousActions } from '../engine/actionPolicyEngine.js'
import {
  buildMlDataset,
  preprocessDataset,
  trainBaggedStumpEnsemble,
  predictWithEnsemble,
  detectSensorAnomalies,
  evaluateModelDrift,
} from '../ml/mlPipeline.js'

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

console.log('\n🧪 V2.0 Scientific, Water Quality, Geospatial & ML Tests\n')

test('Measurement methodology distinguishes ECa vs ECe and compensates 25°C', () => {
  const eca = evaluateMeasurementMethodology({ soilEC: 4.8, soilEcMethod: 'ECa', tempC: 35 })
  assertEqual(eca.confidence, 'LOW_PROVISIONAL')
  assert(eca.temperatureCompensated === true && eca.ec25 < 4.8)
  assert(eca.warnings.some(w => w.includes('not directly interchangeable')))

  const ece = evaluateMeasurementMethodology({ soilEC: 4.0, soilEcMethod: 'ECe', calibration: { result: 'PASS' } })
  assertEqual(ece.confidence, 'HIGH')
  assertEqual(normalizeEcTo25C(4.0, 25).ec25, 4.0)
})

test('Water quality computes SAR and RSC only when ions are present (never invents)', () => {
  assertEqual(computeSAR(12, 4, null), null)
  assertEqual(computeRSC(0, 8, null, 2), null)
  const sar = computeSAR(10, 2, 2) // 10 / sqrt(2) = 7.07
  assert(sar > 7.0 && sar < 7.15, `Expected ~7.07, got ${sar}`)
  const rsc = computeRSC(0.5, 6.0, 2.0, 1.5) // 6.5 - 3.5 = 3.0
  assertEqual(rsc, 3.0)

  const assess = assessIrrigationWaterQuality({ groundwaterEC: 3.2, sar, rsc, currentCrop: 'Wheat' })
  assertEqual(assess.suitability, 'UNSUITABLE_WITHOUT_MANAGEMENT')
  assert(assess.missingLabParameters.includes('Chloride (mg/L)'))
})

test('Geospatial IDW interpolates regional EC and marks estimate + uncertainty', () => {
  const farms = [
    { id: 'f1', farmName: 'Farm A', latitude: 21.7645, longitude: 72.1519, readings: [{ soilEC: 6.0, groundwaterEC: 4.0, timestamp: new Date().toISOString() }] },
    { id: 'f2', farmName: 'Farm B', latitude: 21.7820, longitude: 72.1680, readings: [{ soilEC: 2.0, groundwaterEC: 1.5, timestamp: new Date().toISOString() }] },
  ]
  const idw = interpolateRegionalSalinity(21.7730, 72.1600, farms)
  assertEqual(idw.ok, true)
  assertEqual(idw.isEstimated, true)
  assertEqual(idw.interpolationMethod, 'IDW_HAVERSINE')
  assert(idw.estimatedSoilEC > 2.0 && idw.estimatedSoilEC < 6.0)
  assert(idw.uncertaintyNote.includes('does not prove'))
})

test('ML V2 Bagged Stump Ensemble, Anomaly Detector & Drift Monitor work cleanly', () => {
  const rows = Array.from({ length: 14 }, (_, i) => ({
    timestamp: new Date(Date.now() - (14 - i) * 86400000).toISOString(),
    soilEC: 2.0 + i * 0.2,
    groundwaterEC: 1.5 + i * 0.1,
    tds: 1000,
    soilPH: 7.2,
    moisture: 40,
    waterLevel: 5,
  }))
  const { splits } = preprocessDataset(buildMlDataset(rows, { id: 'f1' }))
  const res = trainBaggedStumpEnsemble(splits.train)
  assertEqual(res.trained, true)
  assertEqual(res.artifact.activationStatus, 'EXPERIMENTAL')
  const pred = predictWithEnsemble(res.artifact, splits.test[0])
  assert(typeof pred === 'number' && pred > 0)

  const anom = detectSensorAnomalies([...rows, { id: 'spike', soilEC: 28.0 }])
  assert(anom.anomalies.some(a => a.readingId === 'spike'))

  const drift = evaluateModelDrift([0.9, 1.1, 1.0], 0.4)
  assertEqual(drift.driftDetected, true)
  assertEqual(drift.status, 'RETRAINING_RECOMMENDED')
})

test('Emergency Stop immediately halts all active pumps and valves', () => {
  const actuators = [
    { id: 'a1', name: 'Borewell Pump', type: 'BOREWELL_PUMP', state: 'ON' },
    { id: 'a2', name: 'Intake Valve', type: 'INTAKE_SLUICE_VALVE', state: 'OPEN' },
  ]
  const { proposals, metrics } = evaluateAutonomousActions({
    farm: { id: 'f1' },
    reading: { soilEC: 2.0, groundwaterEC: 1.0 },
    riskResult: { riskLevel: 'LOW' },
    actuators,
    emergencyStop: true,
  })
  assertEqual(metrics.emergencyStop, true)
  assertEqual(proposals.length, 2)
  assert(proposals.every(p => p.priority === -1 && p.defenseStage === 'SAFETY_FAULT'))
})

test('ML buildMlDataset supports optional includeLabSamples without changing default behavior', () => {
  const sensor = [{ timestamp: '2026-12-10T00:00:00Z', soilEC: 2.0, groundwaterEC: 1.0, tds: 640 }]
  const lab = [{ sampledAt: '2026-12-12T00:00:00Z', method: 'ECe', soilEC: 4.5, groundwaterEC: 2.5, tds: 1600, labelRiskLevel: 'HIGH' }]
  assertEqual(buildMlDataset(sensor, { id: 'f1' }).length, 1)
  const combined = buildMlDataset(sensor, { id: 'f1' }, { includeLabSamples: true, labSamples: lab })
  assertEqual(combined.length, 2)
  assertEqual(combined[1].source, 'LAB_ECe')
})

test('Phase 3 ECa-to-ECe calibration enforces 10-pair minimum and fits OLS', async () => {
  const { fitEcaToEceCalibration } = await import('../routes/v2.routes.js')
  const { calculateRisk } = await import('../engine/riskEngine.js')
  const baseTs = Date.parse('2026-12-01T00:00:00Z')
  const fewLabs = Array.from({ length: 5 }, (_, i) => ({ sampledAt: new Date(baseTs + i * 86400000).toISOString(), soilEC: 2 + i * 0.5 }))
  const sensors = Array.from({ length: 12 }, (_, i) => ({ timestamp: new Date(baseTs + i * 86400000).toISOString(), soilEC: 1 + i * 0.4 }))
  const failRes = fitEcaToEceCalibration(fewLabs, sensors, 24)
  assertEqual(failRes.ok, false)
  assertEqual(failRes.pairsUsed, 5)

  const tenLabs = Array.from({ length: 12 }, (_, i) => ({ sampledAt: new Date(baseTs + i * 86400000).toISOString(), soilEC: 0.5 + 1.5 * (1 + i * 0.4) }))
  const okRes = fitEcaToEceCalibration(tenLabs, sensors, 24)
  assertEqual(okRes.ok, true)
  assertEqual(okRes.pairsUsed, 12)
  assert(okRes.r2 > 0.99, `Expected R2 > 0.99, got ${okRes.r2}`)

  const uncal = calculateRisk({ soilEC: 3.0, groundwaterEC: 2.0, tds: 1200 }, [], {})
  assertEqual(uncal.measurementConfidence, 'UNCALIBRATED')
  assertEqual(uncal.isIndicativeOnly, true)
  const calRisk = calculateRisk({ soilEC: 3.0, groundwaterEC: 2.0, tds: 1200 }, [], { ecaToEceSamples: 12, ecaToEceCalibratedAt: new Date().toISOString() })
  assertEqual(calRisk.measurementConfidence, 'SITE_CALIBRATED')
  assertEqual(calRisk.isIndicativeOnly, false)
})

test('Phase 3 Forecast horizon gating, 95% prediction intervals & seasonalityModeled=false', async () => {
  const { computeForecast } = await import('../engine/forecastEngine.js')
  const baseTs = Date.parse('2026-12-01T00:00:00Z')
  // 7-day span (7 readings over 6 days): 7d allowed, 30d & 90d gated
  const shortReadings = Array.from({ length: 7 }, (_, i) => ({
    timestamp: new Date(baseTs + i * 86400000).toISOString(),
    soilEC: 2.0 + i * 0.3,
    groundwaterEC: 1.5 + i * 0.2,
    tds: 1000 + i * 100,
  }))
  const f = computeForecast(shortReadings)
  assertEqual(f.sufficient, true)
  assertEqual(f.seasonalityModeled, false)
  const p7 = f.projections.find(p => p.days === 7)
  const p30 = f.projections.find(p => p.days === 30)
  const p90 = f.projections.find(p => p.days === 90)
  assertEqual(p7.gated, false)
  assert(p7.predictionInterval95?.soilEC?.upper >= p7.soilEC, '95% PI upper >= point estimate')
  assertEqual(p30.gated, true)
  assertEqual(p90.gated, true)
})

console.log(`\n📊 V2.0 Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
console.log('✅ All V2.0 scientific, geospatial & ML tests passed!\n')
