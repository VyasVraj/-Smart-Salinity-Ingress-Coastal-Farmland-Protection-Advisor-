/**
 * Apply Agronomist-Reviewed Decisions via PUT /api/validation/:id
 *
 * Usage:
 *   node server/scripts/apply-agronomist-reviews.mjs --file reviewed.json [--url http://localhost:5000] [--email ... --password ...]
 *   (Or set AGRONOMIST_TOKEN=<jwt> and API_BASE_URL=http://localhost:5000)
 */

import fs from 'node:fs/promises'

function getArg(flag) {
  const idx = process.argv.indexOf(flag)
  return idx !== -1 ? process.argv[idx + 1] : null
}

const filePath = getArg('--file') || process.argv.find(a => !a.startsWith('--') && a.endsWith('.json') && !a.endsWith('apply-agronomist-reviews.mjs'))
const baseUrl = (getArg('--url') || process.env.API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '')
const email = getArg('--email') || process.env.AGRONOMIST_EMAIL
const password = getArg('--password') || process.env.AGRONOMIST_PASSWORD
let token = getArg('--token') || process.env.AGRONOMIST_TOKEN || ''

function validateReviewedRow(row, index) {
  const errors = []
  if (!row || typeof row !== 'object') return [`Row ${index}: must be an object`]
  if (!row.id || typeof row.id !== 'string') errors.push(`Row ${index}: missing "id"`)
  if (!['APPROVED', 'REJECTED'].includes(row.status)) {
    errors.push(`Row ${index} (${row.id || '?'}): "status" must be APPROVED or REJECTED (got ${row.status})`)
  }
  const reviewer = row.reviewedBy || row.reviewerName
  if (!reviewer || typeof reviewer !== 'string' || !reviewer.trim()) {
    errors.push(`Row ${index} (${row.id || '?'}): missing "reviewedBy" (or "reviewerName")`)
  }
  if (!row.reviewedAt || Number.isNaN(Date.parse(row.reviewedAt))) {
    errors.push(`Row ${index} (${row.id || '?'}): missing or invalid ISO "reviewedAt"`)
  }
  return errors
}

async function main() {
  if (!filePath) {
    console.error('Usage: node server/scripts/apply-agronomist-reviews.mjs --file <reviewed.json> [--url http://localhost:5000] [--email ... --password ...]')
    process.exit(1)
  }

  const raw = await fs.readFile(filePath, 'utf8')
  const parsed = JSON.parse(raw)
  const rows = Array.isArray(parsed) ? parsed : parsed.items
  if (!Array.isArray(rows) || rows.length === 0) {
    console.error('Reviewed JSON must contain a non-empty array or { items: [...] }.')
    process.exit(1)
  }

  const validationErrors = rows.flatMap((row, idx) => validateReviewedRow(row, idx))
  if (validationErrors.length > 0) {
    console.error('Validation failed:\n' + validationErrors.map(e => `  - ${e}`).join('\n'))
    process.exit(1)
  }

  if (!token && email && password) {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!loginRes.ok) {
      console.error(`Login failed (${loginRes.status}): ${await loginRes.text()}`)
      process.exit(1)
    }
    const loginData = await loginRes.json()
    token = loginData.token || loginData.accessToken || ''
  }

  if (!token) {
    console.error('Missing auth: provide --token / AGRONOMIST_TOKEN or --email + --password.')
    process.exit(1)
  }

  let succeeded = 0
  let failed = 0
  for (const row of rows) {
    const reviewerName = String(row.reviewedBy || row.reviewerName).trim()
    const notes = row.correctedValue
      ? `Corrected value: ${row.correctedValue}${row.notes ? ` | ${row.notes}` : ''}`
      : (row.notes || '')

    const res = await fetch(`${baseUrl}/api/validation/${encodeURIComponent(row.id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status: row.status,
        reviewerName,
        reviewerOrg: row.reviewerOrg || null,
        notes: notes || null,
      }),
    })

    if (!res.ok) {
      failed++
      console.error(`  [FAIL] ${row.id} (${row.standardKey || ''}) -> HTTP ${res.status}: ${await res.text()}`)
    } else {
      succeeded++
      const updated = await res.json()
      console.log(`  [OK]   ${updated.id} (${updated.standardKey}) -> ${updated.status} by ${updated.reviewerName}`)
    }
  }

  console.log(`\nSummary: ${succeeded} succeeded, ${failed} failed (total ${rows.length}).`)
  if (failed > 0) process.exit(1)
}

main().catch((err) => {
  console.error('Fatal error:', err.message)
  process.exit(1)
})
