/**
 * Salinity Shield AI — Gujarat & Central Government Subsidy / Scheme Matcher
 *
 * Deterministically matches farm district, ICAR soil class, and salinity risk
 * to verified Indian agricultural subsidies & insurance portals.
 */

export const SCHEME_DATA_META = {
  dataVersion: '2026-27',
  effectiveFrom: '2026-04-01',
  reviewDue: '2027-04-01',
  sourceNote: 'Central & Gujarat agriculture subsidy portal summaries',
  sourceUrl: 'https://ikhedut.gujarat.gov.in/',
}

export function matchGovernmentSchemes({ farm = {}, riskResult = {} }) {
  const soilClass = riskResult.soilClassICAR || 'NORMAL'
  const riskLevel = riskResult.riskLevel || 'LOW'
  const district = farm.district || 'Coastal Gujarat'
  const schemes = []

  // 1. PMKSY — Per Drop More Crop (Always relevant for coastal salinity & micro-irrigation)
  schemes.push({
    id: 'PMKSY_PDMC',
    name: 'PMKSY — Per Drop More Crop (Micro-Irrigation)',
    authority: 'Dept. of Agriculture & Farmers Welfare / GGRC Gujarat',
    subsidyPercent: '55% (Small/Marginal) | 45% (Other Farmers)',
    eligibilityReason: `Drip & micro-sprinkler irrigation minimizes root-zone salt accumulation in ${district}.`,
    requiredDocuments: ['7/12 Utara', '8-A Khata', 'Aadhaar Card', 'Bank Passbook', 'Soil Health Card'],
    portalUrl: 'https://pmksy.gov.in/',
    priority: riskLevel === 'HIGH' || riskLevel === 'CRITICAL' ? 'HIGH' : 'MEDIUM',
  })

  // 2. Gujarat i-Khedut Portal (Farm Pond, Gypsum, Solar Pump / KUSUM)
  schemes.push({
    id: 'GUJARAT_IKHEDUT_POND',
    name: 'Gujarat i-Khedut — Farm Pond & Rainwater Harvesting',
    authority: 'Government of Gujarat (Department of Agriculture)',
    subsidyPercent: 'Up to 50%–75% on Pond Lining & Excavation',
    eligibilityReason: `Freshwater pond storage enables low-EC leaching and conjunctive blending when borewell EC rises in ${district}.`,
    requiredDocuments: ['7/12 Utara', '8-A Extract', 'Aadhaar Card', 'Ration Card / Bank IFSC'],
    portalUrl: 'https://ikhedut.gujarat.gov.in/',
    priority: 'HIGH',
  })

  // 3. RKVY Problematic Soil Reclamation (triggered for SALINE, SODIC, SALINE_SODIC)
  if (['SALINE', 'SODIC', 'SALINE_SODIC'].includes(soilClass) || riskLevel === 'HIGH' || riskLevel === 'CRITICAL') {
    schemes.push({
      id: 'RKVY_RECLAMATION',
      name: 'RKVY — Reclamation of Problematic (Saline / Alkali) Soils',
      authority: 'Rashtriya Krishi Vikas Yojana (Central + State Share)',
      subsidyPercent: '50% on Gypsum / Sub-Surface Drainage (up to ₹60,000/ha)',
      eligibilityReason: `Matched to ICAR-CSSRI soil class ${soilClass} (${riskLevel} risk) for gypsum amendment and sub-surface drainage.`,
      requiredDocuments: ['Soil Health Card', '7/12 Utara', '8-A Extract', 'Aadhaar Card', 'Lab EC/pH Report'],
      portalUrl: 'https://rkvy.nic.in/',
      priority: 'HIGH',
    })
  }

  // 4. PMFBY Crop Insurance
  schemes.push({
    id: 'PMFBY_INSURANCE',
    name: 'PMFBY — Pradhan Mantri Fasal Bima Yojana',
    authority: 'Ministry of Agriculture & Farmers Welfare',
    subsidyPercent: 'Farmer premium capped at 2% (Kharif) / 1.5% (Rabi)',
    eligibilityReason: `Protects ${farm.currentCrop || 'coastal crops'} against yield loss from coastal waterlogging and salinity ingress. Download Salinity Evidence Report for claim review.`,
    requiredDocuments: ['7/12 Utara', 'Sowing Certificate', 'Aadhaar Card', 'Bank Account', 'Salinity Evidence Report PDF'],
    portalUrl: 'https://pmfby.gov.in/',
    priority: riskLevel === 'CRITICAL' ? 'HIGH' : 'NORMAL',
  })

  return {
    district,
    soilClassICAR: soilClass,
    matchedCount: schemes.length,
    schemes: schemes.map(s => ({ ...s, source: s.authority, citation: s.portalUrl, verifiedAt: null, needsCitation: false })),
    dataMeta: SCHEME_DATA_META,
  }
}
