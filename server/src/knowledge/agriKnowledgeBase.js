/**
 * Salinity Shield AI — Structured Agricultural Knowledge Base
 *
 * Authoritative agronomic references for coastal Gujarat salinity management.
 * Every record carries provenance, applicability, verification status, and
 * whether agricultural expert review is required before field chemical/leaching action.
 */

export const AGRI_KNOWLEDGE_BASE = [
  {
    id: 'KB-BIS-11624-2019',
    subject: 'Irrigation Water Quality Guidelines (ECiw, SAR, RSC, Soil Texture)',
    scientificContent:
      'Classifies irrigation water into C1 (<=0.25), C2 (0.25-0.75), C3 (0.75-2.25), and C4 (>2.25 dS/m). Waters with ECiw >= 4.0 dS/m are restricted to Rabi season with salt-tolerant crops; shallow water tables (<=1.5 m) and fine-textured clay soils (>30% clay) tighten safe ECiw and RSC limits.',
    sourceOrganization: 'Bureau of Indian Standards (BIS)',
    referenceUrl: 'https://law.resource.org/pub/in/bis/S06/is.11624.1986.pdf',
    publicationDate: '2019 (Reaffirmed)',
    applicableRegion: 'Coastal Gujarat (Bhavnagar, Jamnagar, Kutch) & Arid/Semi-Arid India',
    cropOrSoilApplicability: 'All irrigated soils (FINE / MODERATE / COARSE textures)',
    verificationStatus: 'VERIFIED_STANDARD',
    lastReviewedDate: '2026-12-20',
    expertReviewRequired: false,
  },
  {
    id: 'KB-ICAR-CSSRI-SALINE',
    subject: 'Reclamation of Pure Saline Soils (ECe >= 4.0 dS/m, pH < 8.5, ESP < 15)',
    scientificContent:
      'Pure saline soils contain excess neutral soluble salts without sodicity. Reclamation requires freshwater leaching (computed via Leaching Requirement LR) paired with open or sub-surface drainage (SSD). Gypsum is NOT required for pure saline soils and should not be applied without sodicity confirmation.',
    sourceOrganization: 'ICAR-Central Soil Salinity Research Institute (CSSRI), Karnal',
    referenceUrl: 'https://cssri.res.in/',
    publicationDate: '2023',
    applicableRegion: 'Coastal & Inland Salt-Affected Soils of Gujarat',
    cropOrSoilApplicability: 'SALINE soils',
    verificationStatus: 'VERIFIED_STANDARD',
    lastReviewedDate: '2026-12-20',
    expertReviewRequired: true,
  },
  {
    id: 'KB-ICAR-CSSRI-SODIC',
    subject: 'Reclamation of Sodic & Saline-Sodic Soils (pH >= 8.5 or ESP >= 15 or RSC > 2.5)',
    scientificContent:
      'Sodic and saline-sodic soils suffer clay dispersion and poor infiltration due to exchangeable sodium. Reclamation requires calcium amendment (agricultural-grade gypsum based on laboratory Gypsum Requirement test), organic matter (FYM), and drainage—followed by leaching for saline-sodic soils.',
    sourceOrganization: 'ICAR-Central Soil Salinity Research Institute (CSSRI), Karnal',
    referenceUrl: 'https://cssri.res.in/',
    publicationDate: '2023',
    applicableRegion: 'Coastal Gujarat (Saurashtra & Kutch)',
    cropOrSoilApplicability: 'SODIC and SALINE_SODIC soils',
    verificationStatus: 'VERIFIED_STANDARD',
    lastReviewedDate: '2026-12-20',
    expertReviewRequired: true,
  },
  {
    id: 'KB-FAO-29-MAAS-HOFFMAN',
    subject: 'Crop Salt Tolerance Thresholds (ECt) & Yield-Loss Slopes',
    scientificContent:
      'Relative crop yield remains 100% up to crop-specific threshold ECt (e.g., Groundnut 3.2, Rice 3.0, Bajra 4.5, Wheat 6.0, Cotton 7.7, Barley 8.0 dS/m) and declines linearly by slope s (% per dS/m) above ECt. Seedling and germination stages are more sensitive than mature vegetative stages.',
    sourceOrganization: 'Food and Agriculture Organization (FAO) — Irrigation & Drainage Paper 29',
    referenceUrl: 'https://www.fao.org/3/t0234e/t0234e00.htm',
    publicationDate: '1985 / Rev. 2002',
    applicableRegion: 'Global / Coastal Gujarat Crop Portfolio',
    cropOrSoilApplicability: 'Groundnut, Rice, Wheat, Cotton, Bajra, Mustard, Barley, Date Palm',
    verificationStatus: 'VERIFIED_STANDARD',
    lastReviewedDate: '2026-12-20',
    expertReviewRequired: false,
  },
  {
    id: 'KB-ECA-ECE-CONVERSION',
    subject: 'Sensor Apparent EC (ECa) vs Laboratory Saturated Paste Extract (ECe)',
    scientificContent:
      'In-situ dielectric/RS485 soil sensors measure apparent bulk electrical conductivity (ECa), which depends on soil moisture, temperature, and clay content. Laboratory saturated paste extract (ECe) is the agronomic reference; ECa and ECe are not directly interchangeable without site-specific soil-texture calibration.',
    sourceOrganization: 'USDA-ARS Salinity Laboratory / ICAR-CSSRI',
    referenceUrl: 'https://www.ars.usda.gov/',
    publicationDate: '2020',
    applicableRegion: 'All Sensor-Monitored Farms',
    cropOrSoilApplicability: 'In-situ soil EC probes',
    verificationStatus: 'VERIFIED_METHODOLOGY',
    lastReviewedDate: '2026-12-20',
    expertReviewRequired: true,
  },
]

export function queryKnowledgeBase({ soilClass, crop, expertOnly } = {}) {
  return AGRI_KNOWLEDGE_BASE.filter(item => {
    if (expertOnly && !item.expertReviewRequired) return false
    if (soilClass && !item.cropOrSoilApplicability.toUpperCase().includes(String(soilClass).toUpperCase()) && !item.cropOrSoilApplicability.includes('All')) {
      return false
    }
    if (crop && !item.cropOrSoilApplicability.toLowerCase().includes(String(crop).toLowerCase()) && !item.cropOrSoilApplicability.includes('All')) {
      return false
    }
    return true
  })
}
