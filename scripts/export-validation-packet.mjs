/**
 * Salinity Shield AI — Agronomist Validation Packet Exporter
 * Generates docs/AGRONOMIST_REVIEW_PACKET.md from live StandardsValidation rows
 * (or falls back to static summary if PostgreSQL is unreachable).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outPath = path.join(root, 'docs/AGRONOMIST_REVIEW_PACKET.md')

async function loadStandards() {
  try {
    const require = createRequire(path.join(root, 'server/package.json'))
    const { PrismaClient } = require('@prisma/client')
    const prisma = new PrismaClient()
    try {
      const rows = await prisma.standardsValidation.findMany({ orderBy: { standardKey: 'asc' } })
      return { source: 'POSTGRESQL_LIVE', rows }
    } finally {
      await prisma.$disconnect()
    }
  } catch {
    return {
      source: 'STATIC_FALLBACK_NO_DB',
      rows: [
        { standardKey: 'bis_c1_c4_wording', parameter: 'BIS IS 11624:2019 C1-C4 water ECiw thresholds', status: 'PENDING', reviewerName: null, notes: 'Verify seasonal caps and wording.' },
        { standardKey: 'bis_shallow_water_table_penalty', parameter: 'Shallow water table <= 1.5 m (+10 penalty)', status: 'PENDING', reviewerName: null, notes: 'Confirm local coastal capillary-rise relevance.' },
        { standardKey: 'bis_fine_texture_penalty', parameter: 'Fine clay texture tightened ECiw/RSC (+5 penalty)', status: 'PENDING', reviewerName: null, notes: 'Confirm clay-loam cutoff.' },
        { standardKey: 'icar_sodic_ph_cutoff', parameter: 'ICAR-CSSRI sodic pH >= 8.5 / ESP >= 15 cutoff', status: 'PENDING', reviewerName: null, notes: 'Confirm gypsum vs leaching guidance.' },
        { standardKey: 'fao_maas_hoffman_constants', parameter: 'FAO-29 crop EC_t and slope % per dS/m', status: 'PENDING', reviewerName: null, notes: 'Confirm Gujarat cultivar tolerances.' },
      ],
    }
  }
}

const { source, rows } = await loadStandards()
const lines = [
  '# Salinity Shield AI — Agronomist Validation Packet',
  '',
  `> **Generated:** \`2026-12-21\`  `,
  `> **Source:** \`${source}\`  `,
  `> **Purpose:** Independent expert review of deterministic agronomic thresholds and formulas before any real-farm advisory deployment.`,
  '',
  '## 1. Review Status Table (`StandardsValidation`)',
  '',
  '| Standard Key | Parameter | Status | Reviewer | Notes |',
  '|---|---|---|---|---|',
  ...rows.map(r =>
    `| \`${r.standardKey}\` | ${String(r.parameter || '').replace(/\|/g, '/')} | \`${r.status}\` | ${r.reviewerName || 'TBD'} | ${String(r.notes || '—').replace(/\|/g, '/')} |`
  ),
  '',
  '## 2. Requested Reviewer Sign-Off Items',
  '1. Confirm `BIS IS 11624:2019` classification cutoffs (`C1 <= 0.25`, `C2 <= 0.75`, `C3 <= 2.25`, `C4 > 2.25 dS/m`) and seasonal escalation rules.',
  '2. Confirm `ICAR-CSSRI` 4-class soil separation (`NORMAL`, `SALINE`, `SODIC`, `SALINE_SODIC`) and gypsum precaution (no gypsum on purely saline soils).',
  '3. Confirm `FAO-29` Maas-Hoffman threshold (`EC_t`) and slope (`s`) values for Gujarat Cotton, Groundnut, Bajra, Wheat, Rice, and Barley.',
  '4. Confirm whether the `+10` shallow water-table (`<= 1.5 m`) and `+5` fine-texture risk-score penalties reflect coastal Gujarat extension guidance.',
  '5. Approve paired lab-sample collection protocol (`docs/templates/lab_samples_template.csv`, minimum 10 ECe/ECa pairs for site calibration).',
  '',
  '## 3. Recording Expert Sign-Off in the Platform',
  'Authenticated `AGRONOMIST` or `ADMIN` users can record review status via:',
  '```http',
  'PUT /api/validation/:id',
  'Content-Type: application/json',
  '',
  '{ "status": "APPROVED", "reviewerName": "Dr. Name", "reviewerOrg": "Organization", "notes": "..." }',
  '```',
  '',
]

fs.writeFileSync(outPath, lines.join('\n'), 'utf8')
console.log(`Wrote ${outPath} (${rows.length} standards rows, source=${source}).`)
