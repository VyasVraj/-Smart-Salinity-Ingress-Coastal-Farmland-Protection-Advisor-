/**
 * Full Closed-Loop Automation Matrix, Safety Interlocks, Economics, Schemes, Plume & PDF Tests
 * Run: node src/tests/fullAutomation.test.mjs
 */

process.env.AI_PROVIDER = 'mock'

import {
  evaluateAutonomousActions,
  computeLeachingRequirement,
  computeBlendingFraction,
} from '../engine/actionPolicyEngine.js'
import { calculateEconomicImpact } from '../engine/economicsEngine.js'
import { matchGovernmentSchemes } from '../engine/schemeMatcherEngine.js'
import { verifyForAutonomousActuation, evaluateSensorHealth } from '../iot/iotService.js'
import { haversineKm, checkAndBroadcastPlumeAlerts } from '../pipeline/readingPipeline.js'
import { parseSoilHealthCardText } from '../services/shcScannerService.js'
import { generateAuditPdf } from '../services/auditReportService.js'

let passed = 0
let failed = 0

async function test(name, fn) {
  try {
    await fn()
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

console.log('\n🧪 Full Closed-Loop Automation & Next-Gen Suite\n')

const fullActuators = [
  { id: 'a1', name: 'Borewell Pump', type: 'BOREWELL_PUMP', state: 'ON', manualOverride: false },
  { id: 'a2', name: 'Intake Sluice Valve', type: 'INTAKE_SLUICE_VALVE', state: 'OPEN', manualOverride: false },
  { id: 'a3', name: 'Coastal Edge Solenoid', type: 'ZONE_SOLENOID_VALVE', state: 'OPEN', manualOverride: false },
  { id: 'a4', name: 'SSD Drainage Gate', type: 'SSD_DRAINAGE_GATE', state: 'CLOSED', manualOverride: false },
  { id: 'a5', name: 'SSD Sump Pump', type: 'SSD_SUMP_PUMP', state: 'OFF', manualOverride: false },
  { id: 'a6', name: 'Freshwater Pond Valve', type: 'FRESHWATER_POND_VALVE', state: 'CLOSED', manualOverride: false },
  { id: 'a7', name: 'Leaching Valve', type: 'LEACHING_VALVE', state: 'CLOSED', manualOverride: false },
  { id: 'a8', name: 'Blending Mixer Valve', type: 'BLENDING_MIXER_VALVE', state: 'CLOSED', manualOverride: false },
  { id: 'a9', name: 'Gypsum Bypass Valve', type: 'GYPSUM_BYPASS_VALVE', state: 'CLOSED', manualOverride: false },
  { id: 'a10', name: 'Rainwater Inlet Gate', type: 'RAINWATER_INLET_GATE', state: 'CLOSED', manualOverride: false },
]

await test('Condition 7 (SAFETY_FAULT): Dry-run pump fault cuts pump relay and locks zone valves', () => {
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1', season: 'RABI' },
    reading: { soilEC: 2.5, groundwaterEC: 1.8, flowRateLpm: 0, linePressureBar: 0.1 },
    riskResult: { riskLevel: 'LOW', trend: 'STABLE' },
    actuators: fullActuators,
  })
  assertEqual(proposals[0].defenseStage, 'SAFETY_FAULT')
  assertEqual(proposals[0].command, 'CUT_PUMP_RELAY_DRY_RUN')
  assert(proposals.some(p => p.command === 'LOCK_ZONE_VALVES'))
})

await test('Condition 1 (CONTAIN): High GW EC stops borewell pump before closing intake sluice', () => {
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1', season: 'RABI' },
    reading: { soilEC: 5.5, groundwaterEC: 4.6, waterLevel: 4.0 },
    riskResult: { riskLevel: 'CRITICAL', trend: 'WORSENING' },
    actuators: fullActuators,
  })
  assertEqual(proposals[0].command, 'STOP_BOREWELL_PUMP')
  assertEqual(proposals[1].command, 'CLOSE_INTAKE_SLUICE_VALVE')
})

await test('Condition 2 (CONTAIN): Rapid >20% surge closes coastal edge valves & switches to freshwater pond', () => {
  const now = Date.now()
  const { proposals, metrics } = evaluateAutonomousActions({
    farm: { id: 'f1', pondLevelPercent: 70, pondEC: 0.7 },
    reading: { soilEC: 3.5, groundwaterEC: 3.6, waterLevel: 4.0, timestamp: new Date(now) },
    riskResult: { riskLevel: 'HIGH', trend: 'RAPIDLY_WORSENING' },
    actuators: fullActuators.map(a => a.type === 'BOREWELL_PUMP' ? { ...a, state: 'OFF' } : a),
    recentReadings: [{ groundwaterEC: 2.0, timestamp: new Date(now - 5 * 60000) }],
  })
  assert(metrics.surgePercent > 20, `Expected >20% surge, got ${metrics.surgePercent}`)
  assert(proposals.some(p => p.command === 'CLOSE_COASTAL_EDGE_VALVES'))
  assert(proposals.some(p => p.command === 'SWITCH_INTAKE_TO_FRESHWATER_POND'))
})

await test('Condition 4 (EVACUATE): Waterlogged saline soil opens SSD gate, starts sump pump & computes saltRemovedKg', () => {
  const { proposals, metrics } = evaluateAutonomousActions({
    farm: { id: 'f1' },
    reading: { soilEC: 6.5, groundwaterEC: 2.0, waterLevel: 1.1, sumpEC: 5.0, drainedVolumeLiters: 1000 },
    riskResult: { riskLevel: 'HIGH', trend: 'STABLE' },
    actuators: fullActuators,
  })
  assert(proposals.some(p => p.command === 'OPEN_SSD_DRAINAGE_GATE' && p.defenseStage === 'EVACUATE'))
  assert(proposals.some(p => p.command === 'START_SSD_SUMP_PUMP'))
  assertEqual(metrics.saltRemovedKg, 3.2)
})

await test('Condition 3 (RECOVER): Pure saline soil computes Leaching Requirement & opens leaching valve', () => {
  const lr = computeLeachingRequirement(6.0, 0.8)
  assert(lr >= 0.05 && lr <= 0.5, `LR out of bounds: ${lr}`)
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1', pondLevelPercent: 60, pondEC: 0.8 },
    reading: { soilEC: 6.0, groundwaterEC: 1.8, soilPH: 7.4, waterLevel: 4.5 },
    riskResult: { riskLevel: 'HIGH', trend: 'STABLE' },
    actuators: fullActuators,
  })
  assert(proposals.some(p => p.command === 'OPEN_FRESHWATER_LEACHING_VALVE' && p.defenseStage === 'RECOVER'))
})

await test('Condition 5 (RECOVER): Sodic pH >= 8.5 / RSC > 2.5 engages Gypsum Bypass Valve', () => {
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1' },
    reading: { soilEC: 3.2, groundwaterEC: 1.5, soilPH: 8.8, rsc: 3.1, waterLevel: 4.0 },
    riskResult: { riskLevel: 'MEDIUM', trend: 'STABLE' },
    actuators: fullActuators,
  })
  assert(proposals.some(p => p.command === 'ENGAGE_GYPSUM_BYPASS_VALVE'))
})

await test('Condition 6 (RECOVER): Conjunctive Blending computes exact freshFraction', () => {
  const frac = computeBlendingFraction(3.0, 0.8, 1.5)
  assert(frac > 0.6 && frac < 0.75, `Expected ~0.68 freshFraction, got ${frac}`)
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1', pondLevelPercent: 20, pondEC: 0.8 },
    reading: { soilEC: 3.0, groundwaterEC: 3.0, moisture: 22, waterLevel: 4.0 },
    riskResult: { riskLevel: 'MEDIUM', trend: 'STABLE' },
    actuators: fullActuators,
  })
  assert(proposals.some(p => p.command === 'SET_BLENDING_MIXER_VALVE' && p.meta.blendRatioFresh === frac))
})

await test('Pre-Emption (PREEMPT): Heavy rain opens rainwater inlet gate', () => {
  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1' },
    reading: { soilEC: 2.0, groundwaterEC: 1.2, waterLevel: 5.0 },
    riskResult: { riskLevel: 'LOW', trend: 'STABLE' },
    actuators: fullActuators,
    weatherContext: { rainMm12h: 28, maxTempC: 31, highTideSurge: false },
  })
  assert(proposals.some(p => p.command === 'OPEN_RAINWATER_INLET_GATE' && p.defenseStage === 'PREEMPT'))
})

await test('Interlocks: manualOverride blocks pump and interlocks sluice valve', () => {
  const locked = fullActuators.map(a => a.type === 'BOREWELL_PUMP' ? { ...a, manualOverride: true } : a)
  const { blocked } = evaluateAutonomousActions({
    farm: { id: 'f1' },
    reading: { soilEC: 6.0, groundwaterEC: 5.0, waterLevel: 4.0 },
    riskResult: { riskLevel: 'CRITICAL', trend: 'WORSENING' },
    actuators: locked,
  })
  assert(blocked.some(b => b.command === 'STOP_BOREWELL_PUMP' && b.approvalStatus === 'BLOCKED_INTERLOCK'))
  assert(blocked.some(b => b.command === 'CLOSE_INTAKE_SLUICE_VALVE' && b.approvalStatus === 'BLOCKED_INTERLOCK'))
})

await test('Anti-False-Trigger & Predictive Sensor Health detect expired calibration, flatline & low battery', () => {
  const expiredCal = { result: 'PASS', nextReviewAt: new Date(Date.now() - 86400000).toISOString() }
  const ver = verifyForAutonomousActuation(
    { id: 'r2', qualityStatus: 'VALID', groundwaterEC: 4.5, tds: 2880, soilEC: 5.5 },
    [{ id: 'r1', groundwaterEC: 4.2, soilEC: 5.2 }],
    expiredCal
  )
  assertEqual(ver.passed, false)
  assert(ver.flags.includes('CALIBRATION_EXPIRED'))

  const healthIssues = evaluateSensorHealth(
    { deviceId: 'esp-1', batteryLevel: 12, signalRssi: -112 },
    { id: 'r2', groundwaterEC: 4.5, tds: 2880, soilEC: 5.5 },
    [],
    expiredCal
  )
  assert(healthIssues.some(i => i.issueType === 'BATTERY_LOW'))
  assert(healthIssues.some(i => i.issueType === 'RSSI_WEAK'))
  assert(healthIssues.some(i => i.issueType === 'CALIBRATION_DUE'))
})

await test('Regional Plume Haversine 5km broadcasts alert to nearby farm', async () => {
  const dist = haversineKm(21.4627, 72.1525, 21.4802, 72.1686)
  assert(dist > 1 && dist < 5, `Expected 1..5 km, got ${dist}`)

  const createdAlerts = []
  const mockPrisma = {
    farm: {
      findMany: async () => [
        { id: 'f2', farmName: 'Neighbor Farm', latitude: 21.4802, longitude: 72.1686 },
        { id: 'f3', farmName: 'Far Farm', latitude: 22.8329, longitude: 69.3534 },
      ],
    },
    regionalPlumeAlert: {
      create: async ({ data }) => {
        const rec = { id: 'p1', ...data }
        createdAlerts.push(rec)
        return rec
      },
    },
  }
  const res = await checkAndBroadcastPlumeAlerts(
    { id: 'f1', farmName: 'Source Farm', latitude: 21.4627, longitude: 72.1525 },
    { groundwaterEC: 4.8 },
    { trend: 'WORSENING', trendChangePercent: 25 },
    null,
    mockPrisma
  )
  assertEqual(res.length, 1)
  assertEqual(createdAlerts[0].targetFarmId, 'f2')
})

await test('Seeded Bhavnagar A-D Haversine distance <= 5 km and Farms B & C > 5 km from both', async () => {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const seedPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../prisma/seed.js')
  const seedSrc = fs.readFileSync(seedPath, 'utf8')
  const farmCoords = []
  const farmRegex = /farmName:\s*'([^']+)'[\s\S]*?latitude:\s*([\d.-]+),\s*\r?\n\s*longitude:\s*([\d.-]+)/g
  let m
  while ((m = farmRegex.exec(seedSrc)) !== null) {
    farmCoords.push({ farmName: m[1], lat: Number(m[2]), lon: Number(m[3]) })
  }
  const farmA = farmCoords.find(f => /Bhavnagar A/.test(f.farmName))
  const farmB = farmCoords.find(f => /Jamnagar B/.test(f.farmName))
  const farmC = farmCoords.find(f => /Kutch C/.test(f.farmName))
  const farmD = farmCoords.find(f => /Bhavnagar Inland Neighbor/.test(f.farmName))
  assert(farmA && farmB && farmC && farmD, 'All 4 seeded farms must have coordinates in seed.js')

  const distAD = haversineKm(farmA.lat, farmA.lon, farmD.lat, farmD.lon)
  assert(distAD <= 5.0 && distAD >= 1.0, `Expected A-D distance <= 5 km (>= 1 km), got ${distAD}`)
  assert(haversineKm(farmB.lat, farmB.lon, farmA.lat, farmA.lon) > 5.0, 'Farm B must be > 5 km from Farm A')
  assert(haversineKm(farmB.lat, farmB.lon, farmD.lat, farmD.lon) > 5.0, 'Farm B must be > 5 km from Farm D')
  assert(haversineKm(farmC.lat, farmC.lon, farmA.lat, farmA.lon) > 5.0, 'Farm C must be > 5 km from Farm A')
  assert(haversineKm(farmC.lat, farmC.lon, farmD.lat, farmD.lon) > 5.0, 'Farm C must be > 5 km from Farm D')
})

await test('Economics Engine, Scheme Matcher, SHC Parser & PDF Audit Digest', async () => {
  const econ = calculateEconomicImpact({
    farm: { landArea: 5, currentCrop: 'Cotton' },
    riskResult: { riskLevel: 'CRITICAL', estimatedYieldLossPercent: 30, soilClassICAR: 'SALINE_SODIC' },
    actionsExecuted: [{ approvalStatus: 'AUTO_EXECUTED' }],
  })
  assert(econ.potentialLossINR > 0 && econ.estimatedSavingsINR > 0)

  const schemes = matchGovernmentSchemes({
    farm: { district: 'Bhavnagar', currentCrop: 'Cotton' },
    riskResult: { riskLevel: 'CRITICAL', soilClassICAR: 'SALINE_SODIC' },
  })
  assertEqual(schemes.matchedCount, 4)

  const shc = parseSoilHealthCardText('Soil EC: 5.4 dS/m\npH: 8.6\nSAR: 12.4\nRSC: 2.8\nN: 180 P: 22 K: 240')
  assertEqual(shc.extracted.soilEC, 5.4)
  assertEqual(shc.extracted.soilPH, 8.6)
  assertEqual(shc.foundCount, 7)

  const pdf = await generateAuditPdf({
    farm: { id: 'f1', farmName: 'Test Farm', farmerName: 'Ramesh', district: 'Kutch', currentCrop: 'Bajra', landArea: 4, season: 'RABI', soilTexture: 'COARSE', autonomyMode: 'FULL_AUTO', latitude: 22.8, longitude: 69.3 },
    readings: [{ id: 'r1', timestamp: new Date(), soilEC: 6.2, groundwaterEC: 4.5, tds: 2800, soilPH: 7.8 }],
    riskAssessments: [{ riskLevel: 'HIGH', riskScore: 68, trend: 'WORSENING', reasoningSummary: 'Elevated EC' }],
    executions: [{ id: 'e1', defenseStage: 'CONTAIN', command: 'STOP_BOREWELL_PUMP', approvalStatus: 'AUTO_EXECUTED', createdAt: new Date() }],
    drainageLogs: [{ saltRemovedKg: 3.2, drainedVolumeLiters: 1000 }],
    economics: econ,
  })
  assert(pdf.buffer.subarray(0, 5).toString() === '%PDF-', 'Should emit valid PDF header')
  assertEqual(pdf.sha256Digest.length, 64)
})

await test('2026-27 MSP Economics uses updated GoI rates (Cotton 8267, Groundnut 7517, Wheat 2585)', () => {
  const cottonEcon = calculateEconomicImpact({
    farm: { landArea: 1, currentCrop: 'Cotton' },
    riskResult: { riskLevel: 'HIGH', estimatedYieldLossPercent: 25 },
  })
  assertEqual(cottonEcon.mspPerQuintalINR, 8267)
  assertEqual(cottonEcon.grossHarvestValueINR, 24 * 8267)

  const groundnutEcon = calculateEconomicImpact({
    farm: { landArea: 1, currentCrop: 'Groundnut' },
    riskResult: { riskLevel: 'LOW', estimatedYieldLossPercent: 0 },
  })
  assertEqual(groundnutEcon.mspPerQuintalINR, 7517)
})

await test('Custom AutomationRule triggers allowlisted command after consecutiveRequired and respects manualOverride', () => {
  const customRules = [
    {
      id: 'rule-1',
      name: 'Early Pump Cut',
      enabled: true,
      metric: 'groundwaterEC',
      operator: 'GTE',
      threshold: 2.1,
      consecutiveRequired: 2,
      actionCommand: 'STOP_BOREWELL_PUMP',
    },
  ]

  const { proposals } = evaluateAutonomousActions({
    farm: { id: 'f1', season: 'RABI' },
    reading: { id: 'r2', soilEC: 2.2, groundwaterEC: 2.2, waterLevel: 5.0 },
    riskResult: { riskLevel: 'MEDIUM', trend: 'STABLE' },
    actuators: fullActuators,
    recentReadings: [{ id: 'r1', soilEC: 2.1, groundwaterEC: 2.15 }],
    customRules,
  })
  assert(proposals.some(p => p.command === 'STOP_BOREWELL_PUMP'), 'Custom rule should trigger STOP_BOREWELL_PUMP')

  const overridden = fullActuators.map(a => a.type === 'BOREWELL_PUMP' ? { ...a, manualOverride: true } : a)
  const { blocked } = evaluateAutonomousActions({
    farm: { id: 'f1', season: 'RABI' },
    reading: { id: 'r2', soilEC: 2.2, groundwaterEC: 2.2, waterLevel: 5.0 },
    riskResult: { riskLevel: 'MEDIUM', trend: 'STABLE' },
    actuators: overridden,
    recentReadings: [{ id: 'r1', soilEC: 2.1, groundwaterEC: 2.15 }],
    customRules,
  })
  assert(blocked.some(b => b.command === 'STOP_BOREWELL_PUMP' && b.approvalStatus === 'BLOCKED_INTERLOCK'), 'Custom rule must respect manualOverride')
})

console.log(`\n📊 Full Automation Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
console.log('✅ All full automation & next-gen tests passed!\n')
