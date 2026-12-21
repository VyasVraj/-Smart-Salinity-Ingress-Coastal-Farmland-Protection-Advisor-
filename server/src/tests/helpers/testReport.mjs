/**
 * Minimal plain-Node test reporter helper (no test framework dependency).
 * Ensures skipped assertions are NEVER counted or printed as [PASS].
 */

export function createTestReport() {
  let passed = 0
  let failed = 0
  let skipped = 0

  return {
    pass(name) {
      passed++
      console.log(`  [PASS] ${name}`)
    },
    fail(name, err) {
      failed++
      console.error(`  [FAIL] ${name}: ${err?.message || err}`)
    },
    skip(name, reason = 'condition not met') {
      skipped++
      console.log(`  [SKIP] ${name} (${reason})`)
    },
    getCounts() {
      return { passed, failed, skipped }
    },
    summary() {
      console.log(`\n=== SUMMARY: passed ${passed}, failed ${failed}, skipped ${skipped} ===\n`)
      if (failed > 0) process.exitCode = 1
      return { passed, failed, skipped }
    },
  }
}
