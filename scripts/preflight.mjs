import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

const requiredFiles = [
  'package.json',
  'server/package.json',
  'server/.env.example',
  'server/prisma/schema.prisma',
  'client/package.json',
  'firmware/esp32_salinity_node/esp32_salinity_node.ino',
  'COMPLETE_PROJECT_DOCUMENTATION.md',
  'docker-compose.prod.yml',
  'Caddyfile',
]

const optionalTools = ['docker', 'ollama', 'k6', 'mosquitto', 'arduino-cli']

function checkTool(cmd) {
  try {
    execFileSync(cmd, ['--version'], { stdio: 'ignore', timeout: 3000 })
    return true
  } catch {
    return false
  }
}

console.log('=== Salinity Shield AI — Preflight Check ===\n')

const nodeMajor = Number(process.versions.node.split('.')[0])
let failed = false
if (nodeMajor >= 20) {
  console.log(`[PASS] Node.js v${process.versions.node} (>= 20)`)
} else {
  console.log(`[FAIL] Node.js v${process.versions.node} (requires >= 20)`)
  failed = true
}

for (const rel of requiredFiles) {
  const ok = fs.existsSync(path.join(root, rel))
  console.log(`[${ok ? 'PASS' : 'FAIL'}] File: ${rel}`)
  if (!ok) failed = true
}

console.log('\nOptional local tooling (not required for core unit tests):')
for (const tool of optionalTools) {
  console.log(`  [${checkTool(tool) ? 'INSTALLED' : 'NOT INSTALLED'}] ${tool}`)
}

const KNOWN_PLACEHOLDERS = [
  'change-this-to-a-long-random-secret-in-production',
  'change-me',
  'CHANGE_ME_JWT_SECRET_64_HEX_CHARS',
  'dev-secret',
  'your-secret',
]

function evaluateJwtSecret(secret, nodeEnv) {
  const isProd = nodeEnv === 'production'
  const val = String(secret || '').trim()
  if (!val) {
    return { status: isProd ? 'FAIL' : 'WARN', detail: 'JWT_SECRET is missing (length=0)' }
  }
  const lower = val.toLowerCase()
  const isPlaceholder = KNOWN_PLACEHOLDERS.some(p => lower.includes(p.toLowerCase()))
  if (val.length < 32 || isPlaceholder) {
    return {
      status: isProd ? 'FAIL' : 'WARN',
      detail: `JWT_SECRET length=${val.length} (${isPlaceholder ? 'placeholder/default detected' : 'shorter than 32 chars'})`,
    }
  }
  return { status: 'PASS', detail: `JWT_SECRET length=${val.length}` }
}

const effectiveNodeEnv = process.env.NODE_ENV || 'development'
let jwtToCheck = process.env.JWT_SECRET
if (fs.existsSync(path.join(root, 'server/.env'))) {
  const envSrc = fs.readFileSync(path.join(root, 'server/.env'), 'utf8')
  const hasDb = /^DATABASE_URL=.+/m.test(envSrc)
  console.log(`\n[${hasDb ? 'PASS' : 'WARN'}] server/.env DATABASE_URL set`)
  if (jwtToCheck === undefined) {
    const m = envSrc.match(/^JWT_SECRET=(.*)$/m)
    jwtToCheck = m ? m[1].trim() : ''
  }
} else {
  console.log('\n[WARN] server/.env not present (copy from server/.env.example to run server)')
}

const jwtEval = evaluateJwtSecret(jwtToCheck, effectiveNodeEnv)
console.log(`[${jwtEval.status}] ${jwtEval.detail} (NODE_ENV=${effectiveNodeEnv})`)
if (jwtEval.status === 'FAIL') failed = true

function isPlaceholderVal(val) {
  const lower = String(val || '').trim().toLowerCase()
  return KNOWN_PLACEHOLDERS.some(p => lower.includes(p.toLowerCase())) || lower.includes('your-secret-here')
}

if (effectiveNodeEnv === 'production') {
  const mqttCmdSecret = process.env.MQTT_COMMAND_SECRET || ''
  if (!mqttCmdSecret || isPlaceholderVal(mqttCmdSecret)) {
    console.log('[FAIL] MQTT_COMMAND_SECRET is missing or placeholder in production')
    failed = true
  } else {
    console.log(`[PASS] MQTT_COMMAND_SECRET configured (length=${mqttCmdSecret.length})`)
  }

  if (process.env.MQTT_ENABLED === 'true' && process.env.MQTT_TLS_ENABLED !== 'true') {
    console.log('[FAIL] MQTT_TLS_ENABLED=true is required when MQTT_ENABLED=true in production')
    failed = true
  }

  if ((process.env.AI_PROVIDER || 'ollama') === 'ollama' && !process.env.OLLAMA_BASE_URL) {
    console.log('[FAIL] OLLAMA_BASE_URL must be set in production when AI_PROVIDER=ollama')
    failed = true
  }

  if (!process.env.REDIS_URL && process.env.ALLOW_IN_MEMORY_RATE_LIMIT !== 'true') {
    console.log('[FAIL] REDIS_URL must be set in production for multi-instance rate limiting')
    failed = true
  } else if (process.env.REDIS_URL) {
    console.log('[PASS] REDIS_URL configured for distributed rate limiting')
  }
}

if ((process.env.NOTIFICATION_PROVIDER || 'mock').toLowerCase() === 'twilio') {
  for (const key of ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_FROM_NUMBER']) {
    const val = process.env[key] || ''
    if (!val || isPlaceholderVal(val)) {
      console.log(`[FAIL] ${key} is missing or placeholder while NOTIFICATION_PROVIDER=twilio`)
      failed = true
    } else {
      console.log(`[PASS] ${key} configured`)
    }
  }
}

try {
  execFileSync(process.execPath, [path.join(root, 'scripts/check-doc-counts.mjs')], { stdio: 'pipe' })
  console.log('[PASS] scripts/check-doc-counts.mjs')
} catch (err) {
  console.log('[FAIL] scripts/check-doc-counts.mjs')
  if (err.stdout) process.stdout.write(err.stdout)
  if (err.stderr) process.stderr.write(err.stderr)
  failed = true
}

console.log(`\nPreflight result: ${failed ? 'FAILED' : 'OK'}`)
process.exit(failed ? 1 : 0)
