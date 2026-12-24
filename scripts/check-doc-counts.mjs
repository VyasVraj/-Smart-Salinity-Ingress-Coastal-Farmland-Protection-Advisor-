import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { collectStats } from './count-stats.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const docPath = process.env.DOC_CHECK_PATH
  ? path.resolve(process.env.DOC_CHECK_PATH)
  : path.join(root, 'COMPLETE_PROJECT_DOCUMENTATION.md')

const stats = collectStats()
const doc = fs.readFileSync(docPath, 'utf8')

const checks = [
  {
    label: 'Fastify REST routes',
    expected: stats.fastifyRoutes,
    patterns: [
      /`(\d+)`\s+Fastify\s+(?:REST\s+)?routes/gi,
      /Total Fastify REST Routes:\*\*\s*`(\d+)`/gi,
      /\|\s*Fastify REST Routes\s*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Prisma models',
    expected: stats.prismaModels,
    patterns: [
      /`(\d+)`\s+Prisma\s+models/gi,
      /All\s+`(\d+)`\s+Prisma\s+Models/gi,
      /\|\s*Prisma Models[^|]*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Prisma migrations',
    expected: stats.prismaMigrations,
    patterns: [
      /`(\d+)`\s+(?:tracked\s+)?migrations/gi,
      /Tracked Prisma Migrations\s*\(`(\d+)`\s+Total\)/gi,
      /\|\s*Tracked Prisma Migrations[^|]*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'AI agent modules',
    expected: stats.agentFiles,
    patterns: [
      /`(\d+)`\s+AI\s+agent\s+modules/gi,
      /AI Agents\s*\(`(\d+)`\s+Modules/gi,
      /\|\s*AI Agent Modules[^|]*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Socket.IO events',
    expected: stats.socketEventCount,
    patterns: [
      /`(\d+)`\s+Socket\.IO\s+events/gi,
      /Total Unique Socket\.IO Events\s*\(`(\d+)`\)/gi,
      /\|\s*Unique Socket\.IO Events\s*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Client pages',
    expected: stats.clientPages,
    patterns: [
      /`(\d+)`\s+lazy-loaded\s+(?:React\s+)?pages/gi,
      /\*\*(\d+)\s+Lazy-Loaded Pages/gi,
      /\|\s*Frontend Pages[^|]*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Client routes',
    expected: stats.clientRoutes,
    patterns: [
      /(?:React Router|frontend)\s+(?:routes|Routes)[^|\n]*`(\d+)`/gi,
      /\|\s*Frontend React Router Routes[^|]*\|\s*`(\d+)`\s*\|/gi,
      /`(\d+)`\s+(?:React Router|frontend|client)\s+routes\b/gi,
    ],
  },
  {
    label: 'Server test files',
    expected: stats.serverTestFiles,
    patterns: [
      /`(\d+)`\s+server\s+test\s+files/gi,
      /\|\s*Server Test Files[^|]*\|\s*`(\d+)`\s*\|/gi,
    ],
  },
  {
    label: 'Server test suites in test:all',
    expected: stats.serverTestSuitesInAll,
    patterns: [
      /\|\s*Server Test Suites[^|]*\|\s*`(\d+)`\s*\|/gi,
      /`(\d+)`\s+suites\s+in\s+`npm run test:all`/gi,
    ],
  },
]

let failures = 0
let checked = 0

for (const check of checks) {
  let matchedAny = false
  for (const re of check.patterns) {
    re.lastIndex = 0
    for (const m of doc.matchAll(re)) {
      matchedAny = true
      checked++
      const found = Number(m[1])
      if (found !== check.expected) {
        console.error(`MISMATCH [${check.label}]: doc has ${found}, actual is ${check.expected} (snippet: "${m[0]}")`)
        failures++
      }
    }
  }
  if (!matchedAny) {
    console.warn(`WARN [${check.label}]: no matching count pattern found in COMPLETE_PROJECT_DOCUMENTATION.md`)
  }
}

// E2: Verify docs/openapi.json operation count matches Fastify route count
const openapiPath = path.join(root, 'docs/openapi.json')
if (fs.existsSync(openapiPath)) {
  const spec = JSON.parse(fs.readFileSync(openapiPath, 'utf8'))
  let openapiOps = 0
  for (const methods of Object.values(spec.paths || {})) {
    openapiOps += Object.keys(methods || {}).length
  }
  checked++
  if (openapiOps !== stats.fastifyRoutes) {
    console.error(`MISMATCH [OpenAPI operations]: docs/openapi.json has ${openapiOps}, Fastify routes = ${stats.fastifyRoutes}`)
    failures++
  }
} else {
  console.error('MISSING [OpenAPI snapshot]: docs/openapi.json not found')
  failures++
}

// F2: Fail if two headings with identical text exist at the same level in COMPLETE_PROJECT_DOCUMENTATION.md
const seenHeadings = new Set()
const headingLines = doc.split(/\r?\n/)
let inFence = false
for (let i = 0; i < headingLines.length; i++) {
  const line = headingLines[i]
  if (/^```/.test(line.trim())) {
    inFence = !inFence
    continue
  }
  if (inFence) continue
  const hm = line.match(/^(#{1,6})\s+(.+?)\s*$/)
  if (hm) {
    const key = `${hm[1].length}:${hm[2].toLowerCase()}`
    checked++
    if (seenHeadings.has(key)) {
      console.error(`DUPLICATE HEADING [level ${hm[1].length}]: "${hm[2]}" at line ${i + 1}`)
      failures++
    } else {
      seenHeadings.add(key)
    }
  }
}

// E1a: Forbid legacy heading "COMPLETE PROJECT STATUS AUDIT" in master doc
checked++
if (/^#\s+COMPLETE PROJECT STATUS AUDIT\s*$/m.test(doc)) {
  console.error('FORBIDDEN HEADING: Found "# COMPLETE PROJECT STATUS AUDIT" (must use "# CURRENT PROJECT STATUS AUDIT")')
  failures++
}

// E1b: Any "<N> suites" mention in master doc must match real runner count
for (const m of doc.matchAll(/\b(\d+)\s+suites\b/gi)) {
  checked++
  const found = Number(m[1])
  if (found !== stats.serverTestSuitesInAll) {
    console.error(`MISMATCH [suite mention]: doc has "${m[0]}", actual test:all suites = ${stats.serverTestSuitesInAll}`)
    failures++
  }
}

// E1c & D12(c): Forbid known stale phrases outside <!-- HISTORICAL:START/END --> blocks
const docWithoutHistorical = doc.replace(/<!--\s*HISTORICAL:START\s*-->[\s\S]*?<!--\s*HISTORICAL:END\s*-->/g, '')
for (const phrase of [
  '82 operations',
  'pre-Phase-2',
  '1 route behind',
  'PMFBY Audit PDF',
  'NOT RUN',
  'SKIPPED',
  'not installed',
  'Ollama offline',
  '14/14',
  '74 paths',
  '83 operations',
  'db push',
  'c8f5599',
]) {
  checked++
  if (docWithoutHistorical.includes(phrase)) {
    console.error(`STALE PHRASE: found "${phrase}" in master document (outside HISTORICAL block)`)
    failures++
  }
}

// D12(a): API table row count must equal docs/openapi.json operation count
const apiTableMatch = doc.match(/<!--\s*API_TABLE:START\s*-->([\s\S]*?)<!--\s*API_TABLE:END\s*-->/)
const openapi = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'openapi.json'), 'utf8'))
let openapiOpCount = 0
for (const methods of Object.values(openapi.paths || {})) {
  for (const m of Object.keys(methods || {})) {
    if (['get', 'post', 'put', 'patch', 'delete'].includes(m.toLowerCase())) openapiOpCount++
  }
}
checked++
if (!apiTableMatch) {
  console.error('MISSING API_TABLE markers in master document')
  failures++
} else {
  const apiRows = apiTableMatch[1]
    .split(/\r?\n/)
    .filter(l => /^\| `(GET|POST|PUT|PATCH|DELETE)` \|/.test(l))
  if (apiRows.length !== openapiOpCount) {
    console.error(`MISMATCH [API_TABLE]: ${apiRows.length} rows vs ${openapiOpCount} OpenAPI operations`)
    failures++
  }
}

// D12(b): Every docs/results/... path mentioned in master doc must exist on disk
const resultPathMatches = [...doc.matchAll(/docs\/results\/[A-Za-z0-9._\-\/]+/g)]
  .map(m => m[0].replace(/[.,;:)`'"]+$/, ''))
  .filter(p => !p.includes('<sha>') && !p.endsWith('/'))
for (const relResult of [...new Set(resultPathMatches)]) {
  checked++
  if (!fs.existsSync(path.join(root, relResult))) {
    console.error(`MISSING EVIDENCE FILE: "${relResult}" mentioned in master document does not exist`)
    failures++
  }
}

// D12(d): Header commit SHA exists in git history & warn if server/ or client/ changed after it
const shaMatch = doc.match(/Verified at commit:\s*`([0-9a-f]{7,40})`/i)
checked++
if (!shaMatch) {
  console.error('MISSING HEADER SHA: "Verified at commit: `<sha>`" not found in master document')
  failures++
} else {
  const hdrSha = shaMatch[1]
  try {
    execSync(`git cat-file -t ${hdrSha}`, { cwd: root, stdio: 'ignore' })
    const changedAfter = execSync(`git diff --name-only ${hdrSha} HEAD -- server/ client/`, { cwd: root, encoding: 'utf8' }).trim()
    if (changedAfter) {
      console.warn(`WARN [commit provenance]: server/ or client/ changed after Verified commit ${hdrSha}:\n${changedAfter}`)
    }
  } catch {
    console.error(`INVALID HEADER SHA: commit "${hdrSha}" does not exist in git history`)
    failures++
  }
}

// E1e: Every Prisma model in schema.prisma must appear in the ER diagram
const erMatch = doc.match(/```mermaid\s+erDiagram([\s\S]*?)```/)
if (erMatch) {
  const erBody = erMatch[1]
  for (const modelName of stats.modelNames) {
    checked++
    if (!erBody.includes(modelName)) {
      console.error(`MISSING ER MODEL: "${modelName}" not found in erDiagram`)
      failures++
    }
  }
}

// E1f: Every direct dependency in server/package.json and client/package.json must appear in Part 16
const part16Match = doc.match(/# PART 16[\s\S]*?(?=\n---\n)/)
if (part16Match) {
  const p16 = part16Match[0]
  for (const manifestRel of ['server/package.json', 'client/package.json']) {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestRel), 'utf8'))
    const allDeps = [
      ...Object.keys(manifest.dependencies || {}),
      ...Object.keys(manifest.devDependencies || {}),
    ]
    for (const dep of allDeps) {
      checked++
      if (!p16.includes(dep)) {
        console.error(`MISSING DEPENDENCY in Part 16 (${manifestRel}): "${dep}"`)
        failures++
      }
    }
  }
}

// D12(d-end) / E1d: Build time ("built in X.XXs") must agree between Part 14 and # CURRENT PROJECT STATUS AUDIT
const auditStart = doc.indexOf('# CURRENT PROJECT STATUS AUDIT')
if (auditStart !== -1) {
  const beforeAudit = doc.slice(0, auditStart)
  const inAudit = doc.slice(auditStart)
  const m1 = beforeAudit.match(/built in `?(\d+\.\d+s)`?/i)
  const m2 = inAudit.match(/built in `?(\d+\.\d+s)`?/i)
  if (m1 && m2) {
    checked++
    if (m1[1] !== m2[1]) {
      console.error(`MISMATCH [build time]: Part 14 has "${m1[1]}" vs current audit "${m2[1]}"`)
      failures++
    }
  }
}

{
// D12(e): Public & webhook/refresh routes must never list cookieAuth in docs/openapi.json or API_TABLE
const publicNoCookieRoutes = [
  '/api/health',
  '/api/what-if/scenarios',
  '/api/iot/sensor-registry',
  '/api/v2/measurement-methodology',
  '/api/knowledge',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/iot/lorawan/uplink',
]
const openapiSpecPath = path.join(root, 'docs', 'openapi.json')
if (fs.existsSync(openapiSpecPath)) {
  const openapiSpec = JSON.parse(fs.readFileSync(openapiSpecPath, 'utf8'))
  for (const route of publicNoCookieRoutes) {
    const pathItem = openapiSpec.paths?.[route]
    if (!pathItem) continue
    for (const [method, op] of Object.entries(pathItem)) {
      if (!op || typeof op !== 'object') continue
      checked++
      const sec = Array.isArray(op.security) ? op.security : []
      const hasCookie = sec.some((s) => s && Object.prototype.hasOwnProperty.call(s, 'cookieAuth'))
      if (hasCookie) {
        console.error(`OPENAPI AUTH MISMATCH: ${method.toUpperCase()} ${route} lists cookieAuth in docs/openapi.json`)
        failures++
      }
    }
  }
}
const apiTableMatch = doc.match(/<!-- API_TABLE:START -->([\s\S]*?)<!-- API_TABLE:END -->/)
if (apiTableMatch) {
  const apiLines = apiTableMatch[1].split(/\r?\n/)
  for (const route of publicNoCookieRoutes) {
    const matchingLines = apiLines.filter((l) => l.includes(`\`${route}\``))
    for (const line of matchingLines) {
      checked++
      if (/\bcookieAuth\b/i.test(line)) {
        console.error(`DOC API TABLE AUTH MISMATCH: ${route} lists cookieAuth in API_TABLE`)
        failures++
      }
    }
  }
}

// D12(f): No markdown heading splits a markdown table (a heading between two table rows)
const docLines = doc.split(/\r?\n/)
checked++
for (let i = 0; i < docLines.length; i++) {
  if (/^#{1,6}\s+/.test(docLines[i])) {
    let prevNonEmpty = i - 1
    while (prevNonEmpty >= 0 && docLines[prevNonEmpty].trim() === '') prevNonEmpty--
    let nextNonEmpty = i + 1
    while (nextNonEmpty < docLines.length && docLines[nextNonEmpty].trim() === '') nextNonEmpty++
    if (
      prevNonEmpty >= 0 &&
      nextNonEmpty < docLines.length &&
      docLines[prevNonEmpty].trim().startsWith('|') &&
      docLines[nextNonEmpty].trim().startsWith('|') &&
      !docLines[nextNonEmpty + 1]?.trim().startsWith('|---')
    ) {
      console.error(`SPLIT TABLE DETECTED: Heading "${docLines[i].trim()}" at line ${i + 1} splits a markdown table`)
      failures++
    }
  }
}

// D12(g): Playwright test count in doc matches docs/results/final-f68de97/05-playwright-e2e.txt
const pwEvidencePath = path.join(root, 'docs', 'results', 'final-f68de97', '05-playwright-e2e.txt')
if (fs.existsSync(pwEvidencePath)) {
  const pwText = fs.readFileSync(pwEvidencePath, 'utf8')
  const pwPassedMatch = pwText.match(/(\d+)\s+passed/)
  checked++
  if (pwPassedMatch) {
    const pwCount = pwPassedMatch[1]
    const expectedTag = `${pwCount}/${pwCount}`
    if (!doc.includes(expectedTag)) {
      console.error(`PLAYWRIGHT COUNT MISMATCH: Expected "${expectedTag}" from 05-playwright-e2e.txt in master doc`)
      failures++
    }
    if (/4\/4\s*\(5\.8s\)|4\/4 in 5\.8s/i.test(doc)) {
      console.error('STALE PLAYWRIGHT STAMP: Found "4/4 in 5.8s" in master doc')
      failures++
    }
  }
}

// D12(h): Seeded demonstration farm coordinates in Part 1.1 must match server/prisma/seed.js
{
  const seedPath = path.join(root, 'server', 'prisma', 'seed.js')
  const seedSrc = fs.readFileSync(seedPath, 'utf8')
  const seedCoords = {}
  const seedRegex = /farmName:\s*'([^']+)'[\s\S]*?latitude:\s*([\d.-]+),\s*\r?\n\s*longitude:\s*([\d.-]+)/g
  let sm
  while ((sm = seedRegex.exec(seedSrc)) !== null) {
    seedCoords[sm[1]] = `${sm[2]}, ${sm[3]}`
  }
  const part11Match = doc.match(/## 1\.1 Identity & Domain([\s\S]*?)## 1\.2/)
  if (part11Match) {
    const part11 = part11Match[1]
    for (const [farmName, coordStr] of Object.entries(seedCoords)) {
      checked++
      const line = part11.split(/\r?\n/).find(l => l.includes(farmName))
      if (!line || !line.includes(coordStr)) {
        console.error(`SEED COORD MISMATCH in Part 1.1 for "${farmName}": expected "${coordStr}" from seed.js`)
        failures++
      }
    }
  }
}
}

if (failures > 0) {
  console.error(`\nFAILED: ${failures} doc-count mismatch(es) found across ${checked} checks.`)
  process.exit(1)
}

console.log(`OK: All ${checked} doc-count checks match scripts/count-stats.mjs.`)
