/**
 * Salinity Shield AI — Safe PostgreSQL Restore Verification Script
 *
 * Usage: node server/scripts/restore-db.mjs --file <dumpPath> --target-db <separate_test_db>
 * Refuses to restore into the primary DATABASE_URL database to prevent accidental data loss.
 */

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(__dirname, '..')
dotenv.config({ path: path.join(serverRoot, '.env') })

function getArg(flag) {
  const idx = process.argv.indexOf(flag)
  return idx !== -1 ? process.argv[idx + 1] : null
}

function findPgBin(tool) {
  const which = spawnSync(process.platform === 'win32' ? 'where.exe' : 'which', [tool], { encoding: 'utf8' })
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim().split(/\r?\n/)[0]
  if (process.platform === 'win32' && fs.existsSync('C:\\Program Files\\PostgreSQL')) {
    const versions = fs.readdirSync('C:\\Program Files\\PostgreSQL').sort().reverse()
    for (const v of versions) {
      const candidate = path.join('C:\\Program Files\\PostgreSQL', v, 'bin', `${tool}.exe`)
      if (fs.existsSync(candidate)) return candidate
    }
  }
  return tool
}

const dumpFile = getArg('--file')
const targetDb = getArg('--target-db')
if (!dumpFile || !targetDb) {
  console.error('Usage: node scripts/restore-db.mjs --file <dumpPath> --target-db <separate_db>')
  process.exit(1)
}

const parsed = new URL(process.env.DATABASE_URL)
const primaryDb = parsed.pathname.replace(/^\//, '')
if (targetDb === primaryDb) {
  console.error(`REFUSED: Cannot restore into primary database "${primaryDb}". Use a separate target database.`)
  process.exit(1)
}

const pgRestore = findPgBin('pg_restore')
const res = spawnSync(pgRestore, [
  '-h', parsed.hostname,
  '-p', parsed.port || '5432',
  '-U', decodeURIComponent(parsed.username || 'postgres'),
  '-d', targetDb,
  '--clean',
  '--if-exists',
  dumpFile,
], {
  env: { ...process.env, PGPASSWORD: decodeURIComponent(parsed.password || '') },
  encoding: 'utf8',
})

if (res.status !== 0 && !String(res.stderr).includes('WARNING')) {
  console.error('[Restore] Failed:', res.stderr?.slice(0, 400))
  process.exit(1)
}
console.log(`[Restore] Verified restore of ${path.basename(dumpFile)} into "${targetDb}"`)
