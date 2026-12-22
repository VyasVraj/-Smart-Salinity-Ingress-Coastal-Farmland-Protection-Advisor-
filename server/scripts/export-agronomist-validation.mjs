/**
 * Agronomist StandardsValidation Export & Apply CLI
 *
 * Usage:
 *   node scripts/export-agronomist-validation.mjs [--csv] [--apply <reviewed.json>]
 */

import fs from 'node:fs/promises'
import prisma from '../src/db/client.js'

const args = process.argv.slice(2)
const useCsv = args.includes('--csv')
const applyIdx = args.indexOf('--apply')
const applyPath = applyIdx !== -1 ? args[applyIdx + 1] : null

async function main() {
  if (applyPath) {
    const raw = await fs.readFile(applyPath, 'utf8')
    const parsed = JSON.parse(raw)
    const items = Array.isArray(parsed) ? parsed : (parsed.items || [])
    let updated = 0
    for (const item of items) {
      if (!item?.id || !['PENDING', 'APPROVED', 'REJECTED'].includes(item.status)) continue
      await prisma.standardsValidation.update({
        where: { id: item.id },
        data: {
          status: item.status,
          reviewerName: item.reviewerName || null,
          reviewerOrg: item.reviewerOrg || null,
          notes: item.notes || null,
          reviewedAt: item.status === 'PENDING' ? null : new Date(),
        },
      })
      updated++
    }
    console.log(`Applied ${updated} StandardsValidation review updates from ${applyPath}`)
    return
  }

  const items = await prisma.standardsValidation.findMany({ orderBy: { createdAt: 'asc' } })
  if (useCsv) {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    console.log(['id', 'standardKey', 'parameter', 'status', 'reviewerName', 'reviewerOrg', 'notes', 'reviewedAt'].join(','))
    for (const it of items) {
      console.log([
        esc(it.id),
        esc(it.standardKey),
        esc(it.parameter),
        esc(it.status),
        esc(it.reviewerName),
        esc(it.reviewerOrg),
        esc(it.notes),
        esc(it.reviewedAt ? it.reviewedAt.toISOString() : ''),
      ].join(','))
    }
    return
  }

  console.log(JSON.stringify({ exportedAt: new Date().toISOString(), total: items.length, items }, null, 2))
}

try {
  await main()
} finally {
  await prisma.$disconnect()
}
