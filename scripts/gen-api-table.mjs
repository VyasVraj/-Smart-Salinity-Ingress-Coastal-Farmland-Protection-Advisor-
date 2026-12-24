import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const openapiPath = path.join(root, 'docs', 'openapi.json')
const docPath = path.join(root, 'COMPLETE_PROJECT_DOCUMENTATION.md')

const spec = JSON.parse(fs.readFileSync(openapiPath, 'utf8'))
const rows = []

const SPECIAL_AUTH = {
  'GET /api/ai/test': 'cookieAuth / bearerAuth (`ADMIN`)',
  'POST /api/demo/reset': 'cookieAuth / bearerAuth (`ADMIN`)',
  'PUT /api/validation/{id}': 'cookieAuth / bearerAuth (`AGRONOMIST` / `ADMIN`)',
  'GET /api/validation/export': 'cookieAuth / bearerAuth (`AGRONOMIST` / `ADMIN`)',
  'GET /api/metrics': '`METRICS_TOKEN` / bearerAuth (`ADMIN`)',
  'PUT /api/iot/devices/{deviceId}/reset-frame-counter': 'cookieAuth / bearerAuth (`ADMIN`)',
  'PUT /api/iot/devices/{deviceId}/config': 'cookieAuth / bearerAuth (`ADMIN`)',
  'POST /api/auth/refresh': 'Refresh cookie',
  'POST /api/iot/lorawan/uplink': 'Webhook secret (`x-lorawan-secret`)',
}

for (const [routePath, methods] of Object.entries(spec.paths || {})) {
  for (const [method, op] of Object.entries(methods || {})) {
    const m = method.toUpperCase()
    if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(m)) continue
    const tag = (op.tags && op.tags[0]) || 'System'
    const secList = (op.security || []).flatMap(s => Object.keys(s))
    const key = `${m} ${routePath}`
    const authScheme = SPECIAL_AUTH[key] || (secList.length > 0 ? secList.join(' / ') : 'Public')
    const depNote = op.deprecated ? ' *(deprecated)*' : ''
    rows.push({ method: m, path: routePath, tag, authScheme, depNote })
  }
}

rows.sort((a, b) => a.tag.localeCompare(b.tag) || a.path.localeCompare(b.path) || a.method.localeCompare(b.method))

const tableLines = [
  '| Method | Path | Tag | Auth Scheme |',
  '|---|---|---|---|',
  ...rows.map(r => `| \`${r.method}\` | \`${r.path}\`${r.depNote} | ${r.tag} | ${r.authScheme} |`),
]

if (process.argv.includes('--stdout')) {
  console.log(tableLines.join('\n'))
  process.exit(0)
}

const doc = fs.readFileSync(docPath, 'utf8')
const startMarker = '<!-- API_TABLE:START -->'
const endMarker = '<!-- API_TABLE:END -->'
const startIdx = doc.indexOf(startMarker)
const endIdx = doc.indexOf(endMarker)

if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
  console.error('Missing <!-- API_TABLE:START --> / <!-- API_TABLE:END --> markers in COMPLETE_PROJECT_DOCUMENTATION.md')
  process.exit(1)
}

const updated =
  doc.slice(0, startIdx + startMarker.length) +
  '\n' +
  tableLines.join('\n') +
  '\n' +
  doc.slice(endIdx)

fs.writeFileSync(docPath, updated, 'utf8')
console.log(`Updated API table with ${rows.length} rows (${Object.keys(spec.paths || {}).length} paths) in COMPLETE_PROJECT_DOCUMENTATION.md`)
