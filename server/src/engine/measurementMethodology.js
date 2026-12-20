/**
 * Salinity Shield AI V2.0 — Measurement Methodology & Unit Normalization
 *
 * Strictly distinguishes ECe, EC1, EC2_5, ECa, GW_EC, IW_EC, and TDS.
 * Never silently converts ECa or EC1 to ECe with a universal constant.
 */

export const EC_METHODS = {
  ECe: {
    code: 'ECe',
    label: 'Saturated Soil-Paste Extract (ECe)',
    confidence: 'HIGH',
    interchangeableWithECe: true,
    note: 'Agronomic reference standard (ICAR-CSSRI / USDA / FAO-29).',
  },
  EC1: {
    code: 'EC1',
    label: '1:1 Soil-Water Suspension (EC1)',
    confidence: 'MODERATE',
    interchangeableWithECe: false,
    note: 'Requires soil-texture-specific regression to relate to ECe; do not treat as equal to ECe.',
  },
  EC2_5: {
    code: 'EC2_5',
    label: '1:2.5 Soil-Water Suspension (EC2.5)',
    confidence: 'MODERATE',
    interchangeableWithECe: false,
    note: 'Common Indian Soil Health Card lab method; depends on saturation percentage.',
  },
  ECa: {
    code: 'ECa',
    label: 'In-Situ Apparent Bulk Soil EC (ECa)',
    confidence: 'LOW_PROVISIONAL',
    interchangeableWithECe: false,
    note: 'Field probe measurement affected by moisture, temperature, and clay; requires site-specific calibration.',
  },
  UNSPECIFIED: {
    code: 'UNSPECIFIED',
    label: 'Unspecified Soil EC Method',
    confidence: 'LOW_PROVISIONAL',
    interchangeableWithECe: false,
    note: 'Measurement method not recorded; thresholds treated as provisional.',
  },
}

/**
 * Standard 25°C temperature compensation (2% per °C).
 * Returns { ec25, compensated: boolean }.
 */
export function normalizeEcTo25C(ecRaw, tempC) {
  if (typeof ecRaw !== 'number' || Number.isNaN(ecRaw)) return { ec25: null, compensated: false }
  if (typeof tempC !== 'number' || Number.isNaN(tempC)) return { ec25: ecRaw, compensated: false }
  const factor = 1 + 0.02 * (tempC - 25)
  if (factor <= 0.1) return { ec25: ecRaw, compensated: false }
  return {
    ec25: Math.round((ecRaw / factor) * 1000) / 1000,
    compensated: true,
    tempC,
  }
}

export function evaluateMeasurementMethodology({ soilEC, soilEcMethod = 'UNSPECIFIED', tempC = null, calibration = null }) {
  const methodInfo = EC_METHODS[soilEcMethod] || EC_METHODS.UNSPECIFIED
  const norm = normalizeEcTo25C(soilEC, tempC)
  const warnings = []

  if (!methodInfo.interchangeableWithECe) {
    warnings.push(`${methodInfo.code} is not directly interchangeable with laboratory ECe without site-specific calibration.`)
  }
  if (!calibration || calibration.result === 'FAIL') {
    warnings.push('No passing sensor calibration record linked; uncertainty is elevated.')
  }

  return {
    method: methodInfo.code,
    methodLabel: methodInfo.label,
    confidence: methodInfo.confidence,
    rawSoilEC: soilEC ?? null,
    ec25: norm.ec25,
    temperatureCompensated: norm.compensated,
    warnings,
    scientificNote: methodInfo.note,
  }
}
