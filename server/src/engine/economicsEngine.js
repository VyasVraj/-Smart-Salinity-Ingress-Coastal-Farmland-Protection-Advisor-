/**
 * Salinity Shield AI — Deterministic Live INR (₹) Economic Impact & ROI Engine
 *
 * Uses Gujarat MSP / Mandi reference prices and FAO Maas-Hoffman yield loss
 * to compute potential loss, automated containment savings, and reclamation ROI.
 */

export const MSP_DATA_META = {
  dataVersion: '2026-27',
  effectiveFrom: '2026-04-01',
  reviewDue: '2027-04-01',
  sourceNote: 'GoI MSP 2026-27 / Gujarat Mandi reference',
  sourceUrl: 'https://cacp.dacnet.nic.in/',
}

export const GUJARAT_CROP_ECONOMICS = {
  groundnut:      { crop: 'Groundnut',     mspPerQuintalINR: 7517, avgYieldQuintalPerHa: 22, source: 'GoI MSP 2026-27', citation: 'CACP Kharif 2026-27 MSP', verifiedAt: null, needsCitation: false },
  cotton:         { crop: 'Cotton',        mspPerQuintalINR: 8267, avgYieldQuintalPerHa: 24, source: 'GoI MSP 2026-27', citation: 'CACP Kharif 2026-27 MSP', verifiedAt: null, needsCitation: false },
  wheat:          { crop: 'Wheat',         mspPerQuintalINR: 2585, avgYieldQuintalPerHa: 38, source: 'GoI MSP 2026-27', citation: 'CACP Rabi 2026-27 MSP', verifiedAt: null, needsCitation: false },
  'pearl millet': { crop: 'Pearl Millet',  mspPerQuintalINR: 2900, avgYieldQuintalPerHa: 24, source: 'Provisional / Reference', citation: null, verifiedAt: null, needsCitation: true },
  bajra:          { crop: 'Bajra',         mspPerQuintalINR: 2900, avgYieldQuintalPerHa: 24, source: 'Provisional / Reference', citation: null, verifiedAt: null, needsCitation: true },
  mustard:        { crop: 'Mustard',       mspPerQuintalINR: 6200, avgYieldQuintalPerHa: 18, source: 'GoI MSP Reference', citation: null, verifiedAt: null, needsCitation: true },
  rice:           { crop: 'Rice',          mspPerQuintalINR: 2441, avgYieldQuintalPerHa: 40, source: 'GoI MSP 2026-27', citation: 'CACP Kharif 2026-27 MSP', verifiedAt: null, needsCitation: false },
  barley:         { crop: 'Barley',        mspPerQuintalINR: 2150, avgYieldQuintalPerHa: 32, source: 'GoI MSP Reference', citation: null, verifiedAt: null, needsCitation: true },
  'date palm':    { crop: 'Date Palm',     mspPerQuintalINR: 8500, avgYieldQuintalPerHa: 65, source: 'Gujarat Mandi Reference', citation: null, verifiedAt: null, needsCitation: true },
}

function getCropEcon(cropName) {
  const norm = String(cropName || '').toLowerCase()
  const key = Object.keys(GUJARAT_CROP_ECONOMICS).find(k => norm.includes(k))
  return key ? GUJARAT_CROP_ECONOMICS[key] : { crop: cropName || 'Mixed Crop', mspPerQuintalINR: 3500, avgYieldQuintalPerHa: 25 }
}

/**
 * Calculate live INR economic impact & ROI.
 */
export function calculateEconomicImpact({
  farm = {},
  riskResult = {},
  whatIfResult = null,
  actionsExecuted = [],
}) {
  const landArea = Number(farm.landArea) > 0 ? Number(farm.landArea) : 2.0
  const econ = getCropEcon(farm.currentCrop)
  const grossHarvestValueINR = Math.round(landArea * econ.avgYieldQuintalPerHa * econ.mspPerQuintalINR)

  const yieldLossPct = typeof riskResult.estimatedYieldLossPercent === 'number'
    ? riskResult.estimatedYieldLossPercent
    : riskResult.riskLevel === 'CRITICAL' ? 45
    : riskResult.riskLevel === 'HIGH' ? 25
    : riskResult.riskLevel === 'MEDIUM' ? 10
    : 0

  const potentialLossINR = Math.round((grossHarvestValueINR * yieldLossPct) / 100)

  // Estimate savings from closed-loop containment / leaching executions
  const executedCount = Array.isArray(actionsExecuted)
    ? actionsExecuted.filter(a => ['AUTO_EXECUTED', 'FARMER_APPROVED'].includes(a.approvalStatus)).length
    : 0
  const containmentRecoveryFactor = executedCount > 0 ? Math.min(0.75, 0.35 + executedCount * 0.12) : 0.45
  const estimatedSavingsINR = Math.round(potentialLossINR * containmentRecoveryFactor)

  // Reclamation cost estimate (gypsum if sodic + leaching water/electricity)
  const isSodic = riskResult.soilClassICAR === 'SODIC' || riskResult.soilClassICAR === 'SALINE_SODIC'
  const gypsumCostPerHa = isSodic ? 8500 : 0
  const leachingPumpCostPerHa = 2400
  const reclamationCostINR = Math.round(landArea * (gypsumCostPerHa + leachingPumpCostPerHa))

  const expectedHarvestRecoveryINR = whatIfResult?.estimatedRecoveryINR
    ? Math.round(whatIfResult.estimatedRecoveryINR)
    : Math.max(estimatedSavingsINR, Math.round(potentialLossINR * 0.65))

  const netBenefitINR = expectedHarvestRecoveryINR - reclamationCostINR
  const roiPercent = reclamationCostINR > 0
    ? Math.round((netBenefitINR / reclamationCostINR) * 100)
    : 0

  const isSiteCalibrated = Number(farm?.ecaToEceSamples) >= 10 && Boolean(farm?.ecaToEceCalibratedAt)
  const measurementConfidence = isSiteCalibrated ? 'SITE_CALIBRATED' : 'UNCALIBRATED'

  return {
    crop: econ.crop,
    landAreaHa: landArea,
    mspPerQuintalINR: econ.mspPerQuintalINR,
    avgYieldQuintalPerHa: econ.avgYieldQuintalPerHa,
    grossHarvestValueINR,
    yieldLossPercent: yieldLossPct,
    potentialLossINR,
    estimatedSavingsINR,
    reclamationCostINR,
    expectedHarvestRecoveryINR,
    netBenefitINR,
    roiPercent,
    executedInterventionsCount: executedCount,
    measurementConfidence,
    isIndicativeOnly: !isSiteCalibrated,
    eceBasis: isSiteCalibrated ? `Site-calibrated (${farm.ecaToEceSamples} samples)` : 'Uncalibrated sensor EC — indicative only',
    dataMeta: MSP_DATA_META,
  }
}
