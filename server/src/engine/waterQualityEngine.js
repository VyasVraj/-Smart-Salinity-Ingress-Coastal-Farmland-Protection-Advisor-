/**
 * Salinity Shield AI V2.0 — Irrigation Water Quality Intelligence
 *
 * Computes SAR and RSC strictly when required ionic concentrations (meq/L)
 * are provided. Never invents indices from missing parameters.
 */

import { classifyWaterBIS } from './riskEngine.js'

/**
 * SAR = Na / sqrt((Ca + Mg) / 2), all in meq/L.
 */
export function computeSAR(naMeqL, caMeqL, mgMeqL) {
  if (
    typeof naMeqL !== 'number' || Number.isNaN(naMeqL) ||
    typeof caMeqL !== 'number' || Number.isNaN(caMeqL) ||
    typeof mgMeqL !== 'number' || Number.isNaN(mgMeqL)
  ) {
    return null
  }
  const denom = Math.sqrt((caMeqL + mgMeqL) / 2)
  if (denom <= 0) return null
  return Math.round((naMeqL / denom) * 100) / 100
}

/**
 * RSC = (CO3 + HCO3) - (Ca + Mg), all in meq/L.
 */
export function computeRSC(co3MeqL = 0, hco3MeqL, caMeqL, mgMeqL) {
  if (
    typeof hco3MeqL !== 'number' || Number.isNaN(hco3MeqL) ||
    typeof caMeqL !== 'number' || Number.isNaN(caMeqL) ||
    typeof mgMeqL !== 'number' || Number.isNaN(mgMeqL)
  ) {
    return null
  }
  const co3 = typeof co3MeqL === 'number' && !Number.isNaN(co3MeqL) ? co3MeqL : 0
  return Math.round(((co3 + hco3MeqL) - (caMeqL + mgMeqL)) * 100) / 100
}

export function assessIrrigationWaterQuality({
  groundwaterEC = null,
  sar = null,
  rsc = null,
  naMeqL = null,
  caMeqL = null,
  mgMeqL = null,
  co3MeqL = 0,
  hco3MeqL = null,
  chloride = null,
  currentCrop = null,
} = {}) {
  const missingLabParameters = []
  const computedSar = sar ?? computeSAR(naMeqL, caMeqL, mgMeqL)
  const computedRsc = rsc ?? computeRSC(co3MeqL, hco3MeqL, caMeqL, mgMeqL)

  if (computedSar === null) missingLabParameters.push('Na, Ca, Mg (meq/L) for SAR')
  if (computedRsc === null) missingLabParameters.push('CO3, HCO3, Ca, Mg (meq/L) for RSC')
  if (typeof chloride !== 'number') missingLabParameters.push('Chloride (mg/L)')

  const bisClass = typeof groundwaterEC === 'number' ? classifyWaterBIS(groundwaterEC) : null
  const limitations = []

  if (bisClass === 'C4_VERY_HIGH') limitations.push(`Very high ECiw (${groundwaterEC} dS/m, BIS C4)`)
  else if (bisClass === 'C3_HIGH') limitations.push(`High ECiw (${groundwaterEC} dS/m, BIS C3)`)
  if (computedSar !== null && computedSar > 10) limitations.push(`High sodicity hazard (SAR ${computedSar} > 10)`)
  if (computedRsc !== null && computedRsc > 2.5) limitations.push(`Unsuitable alkali hazard (RSC ${computedRsc} > 2.5 meq/L)`)
  if (typeof chloride === 'number' && chloride > 350) limitations.push(`Severe chloride toxicity (${chloride} mg/L)`)

  const suitability =
    limitations.length >= 2 || bisClass === 'C4_VERY_HIGH' || (computedRsc !== null && computedRsc > 2.5)
      ? 'UNSUITABLE_WITHOUT_MANAGEMENT'
      : limitations.length === 1
      ? 'MARGINAL_WITH_PRECAUTIONS'
      : bisClass
      ? 'SUITABLE'
      : 'INSUFFICIENT_DATA'

  return {
    suitability,
    bisClass,
    sar: computedSar,
    rsc: computedRsc,
    chloride: typeof chloride === 'number' ? chloride : null,
    cropContext: currentCrop || 'Unspecified',
    limitations,
    missingLabParameters,
    isCompleteWaterAnalysis: missingLabParameters.length === 0 && bisClass !== null,
    reference: 'BIS IS 11624:2019 (Irrigation Water Quality Guidelines)',
  }
}
