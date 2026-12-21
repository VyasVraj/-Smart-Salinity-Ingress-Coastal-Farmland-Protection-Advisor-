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

if (fs.existsSync(path.join(root, 'server/.env'))) {
  const envSrc = fs.readFileSync(path.join(root, 'server/.env'), 'utf8')
  const hasDb = /^DATABASE_URL=.+/m.test(envSrc)
  const hasJwt = /^JWT_SECRET=.+/m.test(envSrc)
  console.log(`\n[${hasDb ? 'PASS' : 'WARN'}] server/.env DATABASE_URL set`)
  console.log(`[${hasJwt ? 'PASS' : 'WARN'}] server/.env JWT_SECRET set`)
} else {
  console.log('\n[WARN] server/.env not present (copy from server/.env.example to run server)')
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
