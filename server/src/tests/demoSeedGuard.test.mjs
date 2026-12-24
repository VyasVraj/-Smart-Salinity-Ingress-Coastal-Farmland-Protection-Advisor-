/**
 * Regression test for F02 (DEMO-A02):
 * Ensures demo@salinityshield.ai is NEVER seeded in NODE_ENV=production unless
 * ALLOW_DEMO_SEED=true and DEMO_PASSWORD are explicitly set, while the 4 farms
 * and StandardsValidation rows still seed cleanly in all environments.
 */

import 'dotenv/config'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'
import { verifyPassword } from '../auth/authService.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(__dirname, '../..')

let passed = 0
let failed = 0
async function check(name, fn) {
  try {
    await fn()
    passed++
    console.log(`  [PASS] ${name}`)
  } catch (err) {
    failed++
    console.error(`  [FAIL] ${name}: ${err.message}`)
  }
}

console.log('\n=== DEMO SEED PRODUCTION GUARD TESTS (DEMO-A02) ===\n')

const baseDbUrl = process.env.DATABASE_URL
const pgUrl = baseDbUrl.replace(/\/[^/?]+(\?.*)?$/, '/postgres$1')
const tempDbName = `salinity_shield_demo_guard_${Date.now()}`
const tempDbUrl = baseDbUrl.replace(/\/[^/?]+(\?.*)?$/, `/${tempDbName}$1`)

const adminPrisma = new PrismaClient({ datasources: { db: { url: pgUrl } } })
await adminPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${tempDbName}"`)
await adminPrisma.$executeRawUnsafe(`CREATE DATABASE "${tempDbName}"`)

const tempPrisma = new PrismaClient({ datasources: { db: { url: tempDbUrl } } })

try {
  execSync('npx prisma migrate deploy', {
    cwd: serverRoot,
    env: { ...process.env, DATABASE_URL: tempDbUrl },
    stdio: 'pipe',
  })

  await check('NODE_ENV=production without ALLOW_DEMO_SEED skips demo@salinityshield.ai but seeds 4 farms + StandardsValidation', async () => {
    const prodEnv = {
      ...process.env,
      DATABASE_URL: tempDbUrl,
      NODE_ENV: 'production',
      JWT_SECRET: crypto.randomBytes(32).toString('hex'),
      MQTT_COMMAND_SECRET: crypto.randomBytes(32).toString('hex'),
    }
    delete prodEnv.ALLOW_DEMO_SEED
    delete prodEnv.DEMO_PASSWORD

    execSync('node prisma/seed.js', { cwd: serverRoot, env: prodEnv, stdio: 'pipe' })

    const demoUser = await tempPrisma.user.findUnique({ where: { email: 'demo@salinityshield.ai' } })
    assert.equal(demoUser, null, 'demo@salinityshield.ai must not be created in production by default')

    const farmCount = await tempPrisma.farm.count()
    assert.equal(farmCount, 4, '4 demo farms must still seed cleanly')

    const stdCount = await tempPrisma.standardsValidation.count()
    assert.ok(stdCount >= 7, 'StandardsValidation rows must still seed cleanly')
  })

  await check('NODE_ENV=production with ALLOW_DEMO_SEED=true and no DEMO_PASSWORD fails fast', async () => {
    const badEnv = {
      ...process.env,
      DATABASE_URL: tempDbUrl,
      NODE_ENV: 'production',
      JWT_SECRET: crypto.randomBytes(32).toString('hex'),
      MQTT_COMMAND_SECRET: crypto.randomBytes(32).toString('hex'),
      ALLOW_DEMO_SEED: 'true',
      ALLOW_SEED_RESET: 'true',
    }
    delete badEnv.DEMO_PASSWORD

    let threw = false
    try {
      execSync('node prisma/seed.js', { cwd: serverRoot, env: badEnv, stdio: 'pipe' })
    } catch {
      threw = true
    }
    assert.equal(threw, true, 'ALLOW_DEMO_SEED=true without DEMO_PASSWORD must fail')
  })

  await check('NODE_ENV=production with ALLOW_DEMO_SEED=true and DEMO_PASSWORD creates demo user & password verifies', async () => {
    const customPass = `OptIn_${crypto.randomBytes(6).toString('hex')}!1`
    const optInEnv = {
      ...process.env,
      DATABASE_URL: tempDbUrl,
      NODE_ENV: 'production',
      JWT_SECRET: crypto.randomBytes(32).toString('hex'),
      MQTT_COMMAND_SECRET: crypto.randomBytes(32).toString('hex'),
      ALLOW_DEMO_SEED: 'true',
      ALLOW_SEED_RESET: 'true',
      DEMO_PASSWORD: customPass,
    }

    execSync('node prisma/seed.js', { cwd: serverRoot, env: optInEnv, stdio: 'pipe' })

    const demoUser = await tempPrisma.user.findUnique({ where: { email: 'demo@salinityshield.ai' } })
    assert.ok(demoUser && demoUser.passwordHash, 'demo@salinityshield.ai must be created when opted in')
    assert.equal(await verifyPassword(customPass, demoUser.passwordHash), true)
    assert.equal(await verifyPassword('WrongPassword!', demoUser.passwordHash), false)
  })
} finally {
  await tempPrisma.$disconnect().catch(() => {})
  await adminPrisma.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${tempDbName}"`).catch(() => {})
  await adminPrisma.$disconnect().catch(() => {})
}

console.log(`\n=== SUMMARY: passed ${passed}, failed ${failed}, skipped 0 ===\n`)
if (failed > 0) process.exit(1)
