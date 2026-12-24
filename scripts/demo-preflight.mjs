/**
 * Salinity Shield AI — Demo-Day Preflight Check (`npm run demo:check`)
 * Prints PASS / WARN / FAIL per line without ever printing secrets.
 * Exits 1 on any FAIL; exits 0 when only PASS / WARN occur.
 */

import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const serverDir = path.join(root, 'server')

// Load server/.env if present without printing values
const envPath = path.join(serverDir, '.env')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
  }
}

let failures = 0
function pass(msg) { console.log(`[PASS] ${msg}`) }
function warn(msg) { console.log(`[WARN] ${msg}`) }
function fail(msg) { failures++; console.log(`[FAIL] ${msg}`) }

console.log('=== Salinity Shield AI — Demo-Day Preflight ===\n')

// 1. Node version
const nodeMajor = Number(process.versions.node.split('.')[0])
if (nodeMajor >= 20) pass(`Node.js v${process.versions.node} (>= 20)`)
else fail(`Node.js v${process.versions.node} (requires >= 20)`)

// 2. DATABASE_URL reachable & 4 seeded farms
let prisma = null
try {
  const prismaModUrl = pathToFileURL(path.join(serverDir, 'node_modules/@prisma/client/index.js')).href
  const { PrismaClient } = await import(prismaModUrl)
  prisma = new PrismaClient()
  await prisma.$queryRawUnsafe('SELECT 1')
  pass('PostgreSQL DATABASE_URL reachable')

  const farmCount = await prisma.farm.count({ where: { archivedAt: null } })
  if (farmCount >= 4) pass(`Seeded farms present (${farmCount} active farms >= 4)`)
  else fail(`Expected >= 4 seeded farms, found ${farmCount}`)
} catch (err) {
  fail(`Database/farm check failed: ${err.message.split('\n')[0]}`)
} finally {
  if (prisma) await prisma.$disconnect().catch(() => {})
}

// 3. Migrations up to date
try {
  const statusOut = execSync('npx prisma migrate status', { cwd: serverDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  if (/Database schema is up to date/i.test(statusOut)) pass('Prisma migrations up to date')
  else fail('Prisma migrations not up to date')
} catch (err) {
  fail(`Prisma migrate status failed: ${(err.stderr || err.message).split('\n')[0]}`)
}

// 4. Server health endpoint
const port = process.env.PORT || '5000'
const serverUrl = (process.env.DEMO_SERVER_URL || `http://127.0.0.1:${port}`).replace(/\/$/, '')
let serverUp = false
try {
  const r = await fetch(`${serverUrl}/api/health`, { signal: AbortSignal.timeout(4000) })
  const body = await r.json().catch(() => null)
  if (r.ok && body?.status === 'ok') {
    serverUp = true
    pass(`Server health reachable (${serverUrl}/api/health)`)
  } else {
    fail(`Server health returned HTTP ${r.status}`)
  }
} catch (err) {
  fail(`Server health unreachable (${serverUrl}/api/health): ${err.message}`)
}

// 5. Ollama reachable & configured model pulled (WARN only if offline)
const ollamaUrl = (process.env.OLLAMA_BASE_URL || 'http://localhost:11434').replace(/\/$/, '')
const ollamaModel = process.env.OLLAMA_MODEL || 'qwen2.5:3b'
try {
  const r = await fetch(`${ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(2500) })
  if (r.ok) {
    const data = await r.json()
    const names = (data.models || []).map(m => m.name)
    const hasModel = names.some(n => n === ollamaModel || n.startsWith(`${ollamaModel}:`))
    if (hasModel) pass(`Ollama reachable (${ollamaUrl}) and model "${ollamaModel}" pulled`)
    else warn(`Ollama reachable (${ollamaUrl}), but model "${ollamaModel}" not found (deterministic fallback active)`)
  } else {
    warn(`Ollama returned HTTP ${r.status} at ${ollamaUrl} (deterministic fallback active)`)
  }
} catch {
  warn(`Ollama offline at ${ollamaUrl} (deterministic fallback active)`)
}

// 6. Demo user login check (only when demo seeding is enabled)
const nodeEnv = (process.env.NODE_ENV || 'development').toLowerCase()
const demoEnabled = nodeEnv !== 'production' || process.env.ALLOW_DEMO_SEED === 'true'
if (demoEnabled) {
  const demoPass = process.env.DEMO_PASSWORD || (nodeEnv === 'development' || nodeEnv === 'test' ? ['Demo', 'Farmer', '123!'].join('') : '')
  if (!serverUp) {
    fail('Demo user login check skipped because server is down')
  } else if (!demoPass) {
    warn('Demo login check skipped: DEMO_PASSWORD unset')
  } else {
    try {
      const r = await fetch(`${serverUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'demo@salinityshield.ai', password: demoPass }),
        signal: AbortSignal.timeout(5000),
      })
      if (r.ok) pass('Demo user login succeeds (demo@salinityshield.ai)')
      else fail(`Demo user login failed (HTTP ${r.status})`)
    } catch (err) {
      fail(`Demo user login error: ${err.message}`)
    }
  }
} else {
  pass('Demo user login check skipped (NODE_ENV=production and ALLOW_DEMO_SEED!=true)')
}

// 7. Client build or dev server reachable
const clientDist = path.join(root, 'client', 'dist', 'index.html')
const clientUrl = (process.env.CLIENT_URL || 'http://127.0.0.1:5173').replace(/\/$/, '')
let clientReachable = false
try {
  const r = await fetch(clientUrl, { signal: AbortSignal.timeout(2500) })
  if (r.ok) clientReachable = true
} catch {}

if (clientReachable) {
  pass(`Client dev/preview reachable (${clientUrl})`)
} else if (fs.existsSync(clientDist)) {
  pass('Client production build present (client/dist/index.html)')
} else {
  fail(`Client unreachable at ${clientUrl} and client/dist/index.html not built`)
}

console.log(`\nSummary: ${failures === 0 ? 'READY' : `${failures} FAILURE(S)`}`)
process.exit(failures > 0 ? 1 : 0)
