import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectStats } from './count-stats.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const docPath = path.join(root, 'COMPLETE_PROJECT_DOCUMENTATION.md')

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

if (failures > 0) {
  console.error(`\nFAILED: ${failures} doc-count mismatch(es) found across ${checked} checks.`)
  process.exit(1)
}

console.log(`OK: All ${checked} doc-count checks match scripts/count-stats.mjs.`)
