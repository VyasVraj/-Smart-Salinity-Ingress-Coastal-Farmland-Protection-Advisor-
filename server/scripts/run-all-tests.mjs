/**
 * Plain-Node test suite runner for `npm run test:all`.
 * Runs every suite sequentially, preserves real stdout/stderr, and prints a
 * final summary table with exact passed / failed / skipped assertion counts.
 */

import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(__dirname, '..')

export const SUITES = [
  'riskEngine.test.js',
  'migrationRegression.test.mjs',
  'insightService.test.mjs',
  'chatAdvisorDomain.test.mjs',
  'gujaratiChatRegression.test.mjs',
  'ragE2E.test.mjs',
  'automation.test.mjs',
  'fullAutomation.test.mjs',
  'mlAndSupervisor.test.mjs',
  'v2Engines.test.mjs',
  'authSession.test.mjs',
  'demoSeedGuard.test.mjs',
  'notifications.test.mjs',
  'staleData.test.mjs',
  'privacyRetention.test.mjs',
  'privacyHttp.test.mjs',
  'metricsAuth.test.mjs',
  'persistenceHardening.test.mjs',
  'iotPlugAndPlay.test.mjs',
  'tideProvider.test.mjs',
  'phase0Failure.test.mjs',
  'e2e/pipelineSmoke.e2e.mjs',
  'e2e/socketIsolation.e2e.mjs',
]

function countAssertions(output) {
  const passLines = (output.match(/^\s*(?:\[PASS\]|✓)/gm) || []).length
  const failLines = (output.match(/^\s*(?:\[FAIL\]|✗)/gm) || []).length
  const skipLines = (output.match(/^\s*\[SKIP\]/gm) || []).length
  return { passLines, failLines, skipLines }
}

const rows = []
let totalPass = 0
let totalFail = 0
let totalSkip = 0
let anySuiteFailed = false

for (const suite of SUITES) {
  const res = spawnSync(process.execPath, [path.join('src/tests', suite)], {
    cwd: serverRoot,
    encoding: 'utf8',
    env: process.env,
  })
  const combined = (res.stdout || '') + (res.stderr || '')
  process.stdout.write(res.stdout || '')
  if (res.stderr) process.stderr.write(res.stderr)

  const { passLines, failLines, skipLines } = countAssertions(combined)
  const failed = res.status !== 0
  if (failed) anySuiteFailed = true

  totalPass += passLines
  totalFail += failLines
  totalSkip += skipLines
  rows.push({ suite, status: failed ? 'FAIL' : 'PASS', passed: passLines, failed: failLines, skipped: skipLines })
}

console.log('\n====================================================================')
console.log(`FINAL TEST SUMMARY (${rows.length} suites run)`)
console.log('--------------------------------------------------------------------')
console.log(`${'Suite'.padEnd(36)} ${'Status'.padEnd(6)} ${'Pass'.padStart(5)} ${'Fail'.padStart(5)} ${'Skip'.padStart(5)}`)
console.log('--------------------------------------------------------------------')
for (const r of rows) {
  console.log(`${r.suite.padEnd(36)} ${r.status.padEnd(6)} ${String(r.passed).padStart(5)} ${String(r.failed).padStart(5)} ${String(r.skipped).padStart(5)}`)
}
console.log('--------------------------------------------------------------------')
console.log(`${'TOTAL'.padEnd(36)} ${(anySuiteFailed ? 'FAIL' : 'PASS').padEnd(6)} ${String(totalPass).padStart(5)} ${String(totalFail).padStart(5)} ${String(totalSkip).padStart(5)}`)
console.log('====================================================================\n')

process.exit(anySuiteFailed ? 1 : 0)
