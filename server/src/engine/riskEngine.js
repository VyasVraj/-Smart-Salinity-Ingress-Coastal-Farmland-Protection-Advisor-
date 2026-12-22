/**
 * Salinity Shield AI — Deterministic Risk Engine
 *
 * All risk calculations are deterministic and transparent.
 * AI/LLM is NOT used here — all calculations are pure arithmetic.
 */

// ---- Thresholds (dS/m) ----
export const THRESHOLDS = {
  soilEC: {
    LOW: 2.0,       // < 2.0 — safe
    MEDIUM: 4.0,    // 2.0 – 4.0 — moderate
    HIGH: 8.0,      // 4.0 – 8.0 — high
    // > 8.0 — critical
  },
  groundwaterEC: {
    LOW: 1.5,
    MEDIUM: 3.0,
    HIGH: 6.0,
  },
  tds: {
    LOW: 1000,      // ppm
    MEDIUM: 2000,
    HIGH: 4000,
  },
  soilPH: {
    MIN_OPTIMAL: 5.5,
    MAX_OPTIMAL: 7.5,
  },
}

const TREND_WINDOWS = {
  WORSENING_THRESHOLD: 0.05,        // 5% increase → worsening
  RAPID_WORSENING_THRESHOLD: 0.20,  // 20% increase → rapidly worsening
  IMPROVING_THRESHOLD: -0.05,       // 5% decrease → improving
}

export const STANDARD_VERSION = 'BIS-IS-11624-2019+ICAR-CSSRI'
export const ICAR_SODIC_PH_CUTOFF = 8.5

/**
 * FAO Maas-Hoffman crop salinity thresholds & yield loss slopes for coastal Gujarat
 * { ect: threshold ECe (dS/m), slope: % yield loss per dS/m above ect }
 */
export const FAO_CROP_SALT_TOLERANCE = {
  groundnut:     { crop: 'Groundnut',     ect: 3.2, slope: 29.0, source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
  rice:          { crop: 'Rice',          ect: 3.0, slope: 12.0, source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
  wheat:         { crop: 'Wheat',         ect: 6.0, slope: 7.1,  source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
  cotton:        { crop: 'Cotton',        ect: 7.7, slope: 5.2,  source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
  'pearl millet':{ crop: 'Pearl Millet',  ect: 4.5, slope: 10.0, source: 'Provisional / Unverified', citation: null, verifiedAt: null, needsCitation: true },
  bajra:         { crop: 'Bajra',         ect: 4.5, slope: 10.0, source: 'Provisional / Unverified', citation: null, verifiedAt: null, needsCitation: true },
  mustard:       { crop: 'Mustard',       ect: 5.0, slope: 10.0, source: 'FAO-29 / ICAR', citation: null, verifiedAt: null, needsCitation: true },
  barley:        { crop: 'Barley',        ect: 8.0, slope: 5.0,  source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
  'date palm':   { crop: 'Date Palm',     ect: 4.0, slope: 3.6,  source: 'FAO-29', citation: 'FAO Irrigation & Drainage Paper 29 (Maas & Hoffman)', verifiedAt: null, needsCitation: false },
}

/**
 * ICAR-CSSRI 4-Class Soil Classification
 * @param {number} soilEC
 * @param {number} [soilPH]
 * @param {number} [esp]
 * @returns {'NORMAL'|'SALINE'|'SODIC'|'SALINE_SODIC'}
 */
export function classifySoilICAR(soilEC, soilPH = 7.0, esp) {
  const highEC = soilEC >= 4.0
  const highPH = (soilPH ?? 7.0) >= ICAR_SODIC_PH_CUTOFF
  const highESP = typeof esp === 'number' && !Number.isNaN(esp) ? esp >= 15 : false
  const sodic = highPH || highESP

  if (!highEC && !sodic) return 'NORMAL'
  if (highEC && !sodic) return 'SALINE'
  if (!highEC && sodic) return 'SODIC'
  return 'SALINE_SODIC'
}

/**
 * BIS IS 11624:2019 Irrigation Water (ECiw) Classification
 * @param {number} groundwaterEC
 * @returns {'C1_LOW'|'C2_MEDIUM'|'C3_HIGH'|'C4_VERY_HIGH'}
 */
export function classifyWaterBIS(groundwaterEC) {
  if (groundwaterEC <= 0.25) return 'C1_LOW'
  if (groundwaterEC <= 0.75) return 'C2_MEDIUM'
  if (groundwaterEC <= 2.25) return 'C3_HIGH'
  return 'C4_VERY_HIGH'
}

/**
 * FAO Maas-Hoffman Crop-Specific Yield Loss (%)
 * @param {number} soilEC
 * @param {string} [cropName]
 * @returns {number|null}
 */
export function calculateCropYieldLoss(soilEC, cropName) {
  if (typeof soilEC !== 'number' || Number.isNaN(soilEC) || !cropName) return null
  const normalized = String(cropName).toLowerCase()
  const key = Object.keys(FAO_CROP_SALT_TOLERANCE).find(k => normalized.includes(k))
  if (!key) return null
  const { ect, slope } = FAO_CROP_SALT_TOLERANCE[key]
  if (soilEC <= ect) return 0
  return Math.min(100, Math.round((soilEC - ect) * slope * 10) / 10)
}

/**
 * Calculate individual EC risk score (0-100)
 * @param {number} value
 * @param {'soilEC'|'groundwaterEC'|'tds'} type
 * @returns {number}
 */
export function calcECScore(value, type) {
  const t = THRESHOLDS[type]
  if (value <= t.LOW) return Math.round((value / t.LOW) * 25)
  if (value <= t.MEDIUM) return Math.round(25 + ((value - t.LOW) / (t.MEDIUM - t.LOW)) * 25)
  if (value <= t.HIGH) return Math.round(50 + ((value - t.MEDIUM) / (t.HIGH - t.MEDIUM)) * 25)
  return Math.min(100, Math.round(75 + ((value - t.HIGH) / t.HIGH) * 25))
}

/**
 * Determine risk level from score
 * @param {number} score
 * @returns {'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'}
 */
export function scoreToLevel(score) {
  if (score < 25) return 'LOW'
  if (score < 50) return 'MEDIUM'
  if (score < 75) return 'HIGH'
  return 'CRITICAL'
}

/**
 * Calculate trend from historical readings
 * @param {Array<{soilEC: number, groundwaterEC: number}>} history - ordered oldest first
 * @param {{soilEC: number, groundwaterEC: number}} current
 * @returns {{ trend: string, changePercent: number }}
 */
export function calcTrend(history, current) {
  if (!history || history.length < 2) {
    return { trend: 'STABLE', changePercent: 0 }
  }

  // Use the oldest reading in window as baseline
  const baseline = history[0]
  const baselineAvgEC = (baseline.soilEC + baseline.groundwaterEC) / 2
  const currentAvgEC = (current.soilEC + current.groundwaterEC) / 2

  if (baselineAvgEC === 0) return { trend: 'STABLE', changePercent: 0 }

  const changePercent = (currentAvgEC - baselineAvgEC) / baselineAvgEC

  let trend
  if (changePercent >= TREND_WINDOWS.RAPID_WORSENING_THRESHOLD) {
    trend = 'RAPIDLY_WORSENING'
  } else if (changePercent >= TREND_WINDOWS.WORSENING_THRESHOLD) {
    trend = 'WORSENING'
  } else if (changePercent <= TREND_WINDOWS.IMPROVING_THRESHOLD) {
    trend = 'IMPROVING'
  } else {
    trend = 'STABLE'
  }

  return { trend, changePercent: Math.round(changePercent * 1000) / 10 }
}

/**
 * Build a human-readable reasoning summary
 * @param {number} riskScore
 * @param {string} riskLevel
 * @param {string} trend
 * @param {object} reading
 * @returns {string}
 */
function buildReasoning(riskScore, riskLevel, trend, reading) {
  const parts = []

  if (reading.soilEC > THRESHOLDS.soilEC.HIGH) {
    parts.push(`Soil EC (${reading.soilEC} dS/m) is critically elevated.`)
  } else if (reading.soilEC > THRESHOLDS.soilEC.MEDIUM) {
    parts.push(`Soil EC (${reading.soilEC} dS/m) is above safe levels.`)
  }

  if (reading.groundwaterEC >= 4.0 || reading.groundwaterEC > THRESHOLDS.groundwaterEC.HIGH) {
    parts.push(`Groundwater EC (${reading.groundwaterEC} dS/m) indicates severe salinity ingress (BIS C4_VERY_HIGH).`)
  } else if (reading.groundwaterEC > 2.25) {
    parts.push(`Groundwater EC (${reading.groundwaterEC} dS/m) indicates very high salinity hazard (BIS C4_VERY_HIGH).`)
  } else if (reading.groundwaterEC > 0.75) {
    parts.push(`Groundwater EC (${reading.groundwaterEC} dS/m) shows high salinity hazard (BIS C3_HIGH).`)
  }

  if (reading.tds > THRESHOLDS.tds.HIGH) {
    parts.push(`TDS (${reading.tds} ppm) is very high, indicating poor water quality.`)
  }

  if (reading.soilPH < THRESHOLDS.soilPH.MIN_OPTIMAL || reading.soilPH > THRESHOLDS.soilPH.MAX_OPTIMAL) {
    parts.push(`Soil pH (${reading.soilPH}) is outside optimal range (5.5–7.5).`)
  }

  if (trend === 'RAPIDLY_WORSENING') {
    parts.push('Salinity is increasing rapidly — immediate action is required.')
  } else if (trend === 'WORSENING') {
    parts.push('Salinity has been consistently increasing over recent readings.')
  } else if (trend === 'IMPROVING') {
    parts.push('Conditions are improving compared to recent readings.')
  }

  if (parts.length === 0) {
    parts.push(`Salinity parameters are within acceptable ranges. Risk score: ${riskScore}.`)
  }

  return parts.join(' ')
}

/**
 * Main risk calculation — fully deterministic
 * @param {object} reading - current salinity reading
 * @param {Array} history - recent historical readings (latest last)
 * @returns {{ riskLevel, riskScore, trend, trendChangePercent, severity, triggerAgents, reasoningSummary }}
 */
export function calculateRisk(reading, history = [], farmContext = {}) {
  const hasMissing =
    typeof reading?.soilEC !== 'number' || Number.isNaN(reading.soilEC) ||
    typeof reading?.groundwaterEC !== 'number' || Number.isNaN(reading.groundwaterEC) ||
    typeof reading?.tds !== 'number' || Number.isNaN(reading.tds)

  if (hasMissing) {
    return {
      riskLevel: 'INSUFFICIENT_DATA',
      riskScore: 0,
      trend: 'STABLE',
      trendChangePercent: 0,
      severity: 'LOW',
      triggerAgents: false,
      dataConfidence: 'INSUFFICIENT_DATA',
      standardVersion: STANDARD_VERSION,
      soilClassICAR: null,
      waterClassBIS: null,
      bisFlags: [],
      estimatedYieldLossPercent: null,
      reasoningSummary: 'Insufficient sensor measurements (soilEC, groundwaterEC, or tds missing) to compute a deterministic risk score.',
    }
  }

  const soilScore = calcECScore(reading.soilEC, 'soilEC')
  const gwScore = calcECScore(reading.groundwaterEC, 'groundwaterEC')
  const tdsScore = calcECScore(reading.tds, 'tds')

  // Weighted composite (soil EC is most important indicator)
  let riskScore = Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)
  const bisFlags = []

  // BIS IS 11624:2019 Note (b) Shallow Water Table Penalty (<= 1.5 m)
  if (typeof reading.waterLevel === 'number' && !Number.isNaN(reading.waterLevel) && reading.waterLevel <= 1.5) {
    bisFlags.push('BIS_SHALLOW_WATER_TABLE_PENALTY')
    riskScore = Math.min(100, riskScore + 10)
  }

  // BIS IS 11624:2019 Fine-Textured Clay Soil Limit (>30% clay tolerates lower ECiw & RSC)
  if (
    String(farmContext?.soilTexture || '').toUpperCase() === 'FINE' &&
    (reading.groundwaterEC > 2.25 || (typeof farmContext?.rsc === 'number' && farmContext.rsc > 2.5))
  ) {
    bisFlags.push('BIS_FINE_TEXTURE_TIGHTENED_LIMIT')
    riskScore = Math.min(100, riskScore + 5)
  }

  let riskLevel = scoreToLevel(riskScore)

  // BIS IS 11624:2019 Note (a) Seasonal Cap (ECiw >= 4.0 dS/m)
  if (reading.groundwaterEC >= 4.0) {
    bisFlags.push('BIS_RABI_ONLY_RESTRICTION')
    const season = String(farmContext?.season || '').toUpperCase()
    if (season === 'SUMMER' || season === 'KHARIF') {
      const tiers = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
      const idx = tiers.indexOf(riskLevel)
      const escalated = tiers[Math.min(tiers.length - 1, Math.max(2, idx + 1))]
      riskLevel = escalated
    }
  }

  // Optional water chemistry checks (SAR, RSC, Chloride)
  if (typeof farmContext?.sar === 'number' && farmContext.sar > 10) {
    bisFlags.push('HIGH_SAR')
  }
  if (typeof farmContext?.rsc === 'number') {
    if (farmContext.rsc > 2.5) bisFlags.push('UNSUITABLE_ALKALI_RSC')
    else if (farmContext.rsc >= 1.25) bisFlags.push('MARGINAL_RSC')
  }
  if (typeof farmContext?.chloride === 'number') {
    if (farmContext.chloride > 350) bisFlags.push('SEVERE_CHLORIDE_TOXICITY')
    else if (farmContext.chloride > 75) bisFlags.push('CHLORIDE_TOXICITY')
  }

  const soilClassICAR = classifySoilICAR(reading.soilEC, reading.soilPH, farmContext?.esp)
  const waterClassBIS = classifyWaterBIS(reading.groundwaterEC)
  const estimatedYieldLossPercent = calculateCropYieldLoss(reading.soilEC, farmContext?.currentCrop)

  const { trend, changePercent } = calcTrend(history, reading)

  const severity = riskLevel

  // Trigger agents for anything above LOW, or any worsening
  const triggerAgents = riskLevel !== 'LOW' || trend === 'WORSENING' || trend === 'RAPIDLY_WORSENING'

  const qStatus = reading.qualityStatus || 'VALID'
  const dataConfidence = (qStatus === 'UNCALIBRATED' || qStatus === 'STALE' || qStatus === 'SUSPECT')
    ? 'LOW_DATA_CONFIDENCE'
    : 'HIGH'

  let reasoningSummary = buildReasoning(riskScore, riskLevel, trend, reading)
  if (bisFlags.length > 0) {
    reasoningSummary += ` [BIS IS 11624: ${bisFlags.join(', ')}]`
  }
  if (dataConfidence === 'LOW_DATA_CONFIDENCE') {
    reasoningSummary += ` [Data Quality Notice: ${qStatus}]`
  }
  if (reading.isTdsDerived) {
    reasoningSummary += ` [Note: TDS derived from EC — ${STANDARD_VERSION}]`
  }

  const isSiteCalibrated = Number(farmContext?.ecaToEceSamples) >= 10 && Boolean(farmContext?.ecaToEceCalibratedAt)
  const measurementConfidence = isSiteCalibrated ? 'SITE_CALIBRATED' : 'UNCALIBRATED'
  const eceBasis = isSiteCalibrated
    ? `Site-calibrated ECa->ECe (${farmContext.ecaToEceSamples} samples)`
    : 'Direct sensor ECa (uncalibrated to lab ECe)'

  return {
    riskLevel,
    riskScore,
    trend,
    trendChangePercent: changePercent,
    severity,
    triggerAgents,
    dataConfidence,
    measurementConfidence,
    eceBasis,
    isIndicativeOnly: !isSiteCalibrated,
    standardVersion: STANDARD_VERSION,
    soilClassICAR,
    waterClassBIS,
    bisFlags,
    estimatedYieldLossPercent,
    reasoningSummary,
  }
}

/**
 * Determine which agents to activate based on risk level and trend
 * @param {string} riskLevel
 * @param {string} trend
 * @returns {string[]} agent names
 */
export function selectAgents(riskLevel, trend) {
  const agents = ['MonitoringAgent']

  if (riskLevel === 'MEDIUM') {
    agents.push('CropAdvisoryAgent')
  }

  if (riskLevel === 'HIGH') {
    agents.push('CropAdvisoryAgent', 'IrrigationAgent', 'LandReclamationAgent', 'FarmerAlertAgent')
  }

  if (riskLevel === 'CRITICAL') {
    agents.push('CropAdvisoryAgent', 'IrrigationAgent', 'LandReclamationAgent', 'FarmerAlertAgent')
  }

  if ((trend === 'WORSENING' || trend === 'RAPIDLY_WORSENING') && riskLevel === 'MEDIUM') {
    if (!agents.includes('FarmerAlertAgent')) agents.push('FarmerAlertAgent')
  }

  return [...new Set(agents)]
}
