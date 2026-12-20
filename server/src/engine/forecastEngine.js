/**
 * Salinity Shield AI — Deterministic Forecast Engine
 *
 * All forecasting uses linear regression on historical data.
 * AI/LLM is NOT used here — pure arithmetic only.
 * All outputs are clearly labeled as model estimates.
 */

import { THRESHOLDS, calculateRisk } from './riskEngine.js'

const MIN_READINGS_FOR_FORECAST = 5

/**
 * Simple linear regression on (x, y) pairs or numeric value arrays
 * Returns { slope, intercept, r2 }
 */
function linearRegression(points) {
  const n = points.length
  if (n < 2) {
    const y0 = typeof points[0] === 'number' ? points[0] : (points[0]?.y ?? 0)
    return { slope: 0, intercept: y0, r2: 0 }
  }

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0
  for (let i = 0; i < n; i++) {
    const x = typeof points[i] === 'number' ? i : points[i].x
    const y = typeof points[i] === 'number' ? points[i] : points[i].y
    sumX += x
    sumY += y
    sumXY += x * y
    sumX2 += x * x
  }

  const denom = n * sumX2 - sumX * sumX
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom
  const intercept = (sumY - slope * sumX) / n

  // R² coefficient of determination
  const yMean = sumY / n
  const ssTot = points.reduce((acc, pt) => {
    const y = typeof pt === 'number' ? pt : pt.y
    return acc + (y - yMean) ** 2
  }, 0)
  const ssRes = points.reduce((acc, pt, i) => {
    const x = typeof pt === 'number' ? i : pt.x
    const y = typeof pt === 'number' ? pt : pt.y
    return acc + (y - (slope * x + intercept)) ** 2
  }, 0)
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot)
  const rse = n > 2 ? Math.sqrt(ssRes / (n - 2)) : 0
  const meanX = sumX / n
  const sxx = points.reduce((acc, pt, i) => {
    const x = typeof pt === 'number' ? i : pt.x
    return acc + (x - meanX) ** 2
  }, 0)

  return { slope, intercept, r2, rse, n, meanX, sxx }
}

/**
 * Exponentially Weighted Moving Average (EWMA) short-term surge detector
 * @param {number[]} values
 * @param {number} [alpha=0.35]
 */
function detectEwmaSurge(values, alpha = 0.35) {
  if (!values || values.length < 3) return false
  let ewma = values[0]
  for (let i = 1; i < values.length - 1; i++) {
    ewma = alpha * values[i] + (1 - alpha) * ewma
  }
  const latest = values[values.length - 1]
  return ewma > 0 && (latest - ewma) / ewma >= 0.20
}

/**
 * Determine risk level from score
 */
function scoreToLevel(score) {
  if (score < 25) return 'LOW'
  if (score < 50) return 'MEDIUM'
  if (score < 75) return 'HIGH'
  return 'CRITICAL'
}

/**
 * Compute composite EC score for forecast risk level
 */
function calcECScore(value, type) {
  const t = THRESHOLDS[type]
  if (value <= t.LOW) return Math.round((value / t.LOW) * 25)
  if (value <= t.MEDIUM) return Math.round(25 + ((value - t.LOW) / (t.MEDIUM - t.LOW)) * 25)
  if (value <= t.HIGH) return Math.round(50 + ((value - t.MEDIUM) / (t.HIGH - t.MEDIUM)) * 25)
  return Math.min(100, Math.round(75 + ((value - t.HIGH) / t.HIGH) * 25))
}

/**
 * Calculate days until a value crosses a critical threshold given a slope (per reading).
 * If already critical or slope is non-positive, return null.
 */
function daysUntilCritical(currentValue, slope, threshold, readingsPerDay) {
  if (slope <= 0) return null
  if (currentValue >= threshold) return 0
  const readingsNeeded = (threshold - currentValue) / slope
  return Math.round(readingsNeeded / readingsPerDay)
}

/**
 * Main forecast function
 * @param {Array} readings - ordered oldest to newest, each has { soilEC, groundwaterEC, tds, timestamp }
 * @returns {object} forecast result
 */
export function computeForecast(readings) {
  if (!readings || readings.length < MIN_READINGS_FOR_FORECAST) {
    return {
      sufficient: false,
      message: 'Insufficient historical data to estimate forecast. At least 5 readings required.',
      readings: readings?.length ?? 0,
    }
  }

  const ordered = [...readings].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))

  const first = new Date(ordered[0].timestamp)
  const last  = new Date(ordered[ordered.length - 1].timestamp)
  const rawDaySpan = (last - first) / (1000 * 60 * 60 * 24)

  // Use actual timestamp deltas (in days) when span >= 1 day; fall back to bounded index for sub-day bursts
  const useTimestampAxis = rawDaySpan >= 1
  const soilPoints = ordered.map((r, i) => ({
    x: useTimestampAxis ? (new Date(r.timestamp) - first) / (1000 * 60 * 60 * 24) : i,
    y: r.soilEC,
  }))
  const gwPoints = ordered.map((r, i) => ({
    x: useTimestampAxis ? (new Date(r.timestamp) - first) / (1000 * 60 * 60 * 24) : i,
    y: r.groundwaterEC,
  }))
  const tdsPoints = ordered.map((r, i) => ({
    x: useTimestampAxis ? (new Date(r.timestamp) - first) / (1000 * 60 * 60 * 24) : i,
    y: r.tds,
  }))

  const soilReg = linearRegression(soilPoints)
  const gwReg   = linearRegression(gwPoints)
  const tdsReg  = linearRegression(tdsPoints)

  // EWMA (alpha = 0.35) short-term surge detector
  const surgeDetected =
    detectEwmaSurge(ordered.map(r => r.soilEC), 0.35) ||
    detectEwmaSurge(ordered.map(r => r.groundwaterEC), 0.35)

  const latest = ordered[ordered.length - 1]
  const lastX = useTimestampAxis ? rawDaySpan : (ordered.length - 1)
  // For timestamp axis, slope is already per-day; for sub-day burst, cap at 1 step/day
  const stepsPerDay = 1

  // Project forward: 7, 30, 90 days with horizon gating & 95% prediction intervals
  const horizons = [7, 30, 90]
  const tCrit = 1.96
  function calcPI(reg, xTarget, yPred) {
    const se = reg.rse * Math.sqrt(1 + 1 / Math.max(1, reg.n) + (reg.sxx > 0 ? ((xTarget - reg.meanX) ** 2) / reg.sxx : 0))
    const margin = Math.round(tCrit * se * 100) / 100
    return {
      lower: Math.max(0, Math.round((yPred - margin) * 100) / 100),
      upper: Math.round((yPred + margin) * 100) / 100,
    }
  }

  const projections = horizons.map(days => {
    if (days === 30 && (rawDaySpan < 14 || soilReg.r2 < 0.5)) {
      return {
        days,
        gated: true,
        value: null,
        soilEC: null,
        groundwaterEC: null,
        tds: null,
        riskScore: null,
        riskLevel: null,
        reason: 'Not enough data to forecast this far (requires >= 14 days span and R² >= 0.5).',
      }
    }
    if (days === 90 && (rawDaySpan < 60 || soilReg.r2 < 0.6)) {
      return {
        days,
        gated: true,
        value: null,
        soilEC: null,
        groundwaterEC: null,
        tds: null,
        riskScore: null,
        riskLevel: null,
        reason: 'Not enough data to forecast this far (requires >= 60 days span and R² >= 0.6).',
      }
    }

    const deltaX = days * stepsPerDay
    const xTarget = lastX + deltaX
    const projSoilEC = Math.max(0, soilReg.slope * xTarget + soilReg.intercept)
    const projGwEC   = Math.max(0, gwReg.slope   * xTarget + gwReg.intercept)
    const projTds    = Math.max(0, tdsReg.slope   * xTarget + tdsReg.intercept)

    const soilScore = calcECScore(projSoilEC, 'soilEC')
    const gwScore   = calcECScore(projGwEC,   'groundwaterEC')
    const tdsScore  = calcECScore(projTds,    'tds')
    const riskScore = Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)

    return {
      days,
      gated: false,
      soilEC:       Math.round(projSoilEC * 100) / 100,
      groundwaterEC: Math.round(projGwEC  * 100) / 100,
      tds:          Math.round(projTds),
      riskScore:    Math.min(100, riskScore),
      riskLevel:    scoreToLevel(Math.min(100, riskScore)),
      predictionInterval95: {
        soilEC: calcPI(soilReg, xTarget, projSoilEC),
        groundwaterEC: calcPI(gwReg, xTarget, projGwEC),
      },
    }
  })

  // Current composite risk score
  const curSoilScore = calcECScore(latest.soilEC, 'soilEC')
  const curGwScore   = calcECScore(latest.groundwaterEC, 'groundwaterEC')
  const curTdsScore  = calcECScore(latest.tds, 'tds')
  const currentRiskScore = Math.round(curSoilScore * 0.45 + curGwScore * 0.35 + curTdsScore * 0.20)
  const currentRiskLevel = scoreToLevel(currentRiskScore)

  // Time-to-critical: which threshold will be crossed first?
  const criticalThresholds = {
    soilEC: THRESHOLDS.soilEC.HIGH,           // entering CRITICAL zone
    groundwaterEC: THRESHOLDS.groundwaterEC.HIGH,
  }

  let timeToCriticalDays = null
  const alreadyCritical = currentRiskLevel === 'CRITICAL'

  if (!alreadyCritical) {
    const soilDays = daysUntilCritical(latest.soilEC, soilReg.slope * stepsPerDay, criticalThresholds.soilEC, 1)
    const gwDays   = daysUntilCritical(latest.groundwaterEC, gwReg.slope * stepsPerDay, criticalThresholds.groundwaterEC, 1)

    const candidates = [soilDays, gwDays].filter(d => d !== null && d > 0)
    if (candidates.length > 0) {
      timeToCriticalDays = Math.min(...candidates)
    }
  }

  // Build chart data: last N readings + forecast points
  const chartHistory = ordered.slice(-20).map((r, i) => ({
    date: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    soilEC: r.soilEC,
    groundwaterEC: r.groundwaterEC,
    type: 'historical',
  }))

  // Add 30-day forecast points (weekly) with 95% PI bands
  const forecastPoints = []
  for (let w = 7; w <= 30; w += 7) {
    const xTarget = lastX + w * stepsPerDay
    const ySoil = Math.max(0, soilReg.slope * xTarget + soilReg.intercept)
    const yGw   = Math.max(0, gwReg.slope * xTarget + gwReg.intercept)
    const piSoil = calcPI(soilReg, xTarget, ySoil)
    forecastPoints.push({
      date: `+${w}d`,
      soilEC:        Math.round(ySoil * 100) / 100,
      soilECLower:   piSoil.lower,
      soilECUpper:   piSoil.upper,
      groundwaterEC: Math.round(yGw * 100) / 100,
      type: 'forecast',
    })
  }

  // Confidence based on R² of soil EC regression (primary indicator)
  const confidence = Math.round((soilReg.r2 * 0.6 + gwReg.r2 * 0.4) * 100)
  const confidenceLabel = confidence >= 70 ? 'HIGH' : confidence >= 40 ? 'MEDIUM' : 'LOW'

  return {
    sufficient: true,
    currentRiskScore,
    currentRiskLevel,
    alreadyCritical,
    surgeDetected,
    projections,           // [7d, 30d, 90d]
    timeToCriticalDays,    // null if already critical, declining, or insufficient slope
    chartHistory,
    forecastPoints,
    seasonalityModeled: false,
    residualStandardError: {
      soilEC: Math.round(soilReg.rse * 1000) / 1000,
      groundwaterEC: Math.round(gwReg.rse * 1000) / 1000,
    },
    trend: {
      soilECSlope:        Math.round(soilReg.slope * 1000) / 1000,
      groundwaterECSlope: Math.round(gwReg.slope   * 1000) / 1000,
      r2Soil:             Math.round(soilReg.r2     * 100),
      r2Groundwater:      Math.round(gwReg.r2       * 100),
      daySpan:            Math.round(rawDaySpan * 10) / 10,
    },
    confidence,
    confidenceLabel,
    readingsUsed: ordered.length,
    disclaimer: 'Linear trend only; monsoon leaching and tidal effects are not modeled.',
  }
}
