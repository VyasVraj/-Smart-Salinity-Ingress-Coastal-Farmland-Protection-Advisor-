/**
 * Salinity Shield AI — PostgreSQL Backup Script
 *
 * Usage: node server/scripts/backup-db.mjs
 * - Never logs database passwords
 * - Retains last N backups (BACKUP_RETENTION_COUNT, default 7)
 * - Writes structured log entries to server/backups/backup.log
 */

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverRoot = path.resolve(__dirname, '..')
dotenv.config({ path: path.join(serverRoot, '.env') })

const backupDir = process.env.BACKUP_DIR || path.join(serverRoot, 'backups')
const retention = Math.max(1, parseInt(process.env.BACKUP_RETENTION_COUNT || '7', 10))
fs.mkdirSync(backupDir, { recursive: true })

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

function logBackup(status, details) {
  const entry = JSON.stringify({ timestamp: new Date().toISOString(), status, ...details })
  fs.appendFileSync(path.join(backupDir, 'backup.log'), entry + '\n', 'utf8')
  console.log(`[Backup] ${status}:`, details)
}

const dbUrl = process.env.DATABASE_URL
if (!dbUrl) {
  logBackup('FAILED', { error: 'DATABASE_URL not set' })
  process.exit(1)
}

const parsed = new URL(dbUrl)
const dbName = parsed.pathname.replace(/^\//, '')
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const outFile = path.join(backupDir, `${dbName}_${stamp}.dump`)

const pgDump = findPgBin('pg_dump')
const res = spawnSync(pgDump, [
  '-h', parsed.hostname,
  '-p', parsed.port || '5432',
  '-U', decodeURIComponent(parsed.username || 'postgres'),
  '-Fc',
  '-f', outFile,
  dbName,
], {
  env: { ...process.env, PGPASSWORD: decodeURIComponent(parsed.password || '') },
  encoding: 'utf8',
})

if (res.status !== 0) {
  logBackup('FAILED', { error: (res.stderr || res.error?.message || 'pg_dump failed').slice(0, 300) })
  process.exit(1)
}

const sizeBytes = fs.statSync(outFile).size
logBackup('SUCCESS', { file: path.basename(outFile), sizeBytes })

// Retention policy
const dumps = fs.readdirSync(backupDir)
  .filter(f => f.endsWith('.dump'))
  .sort()
  .reverse()
for (const old of dumps.slice(retention)) {
  fs.unlinkSync(path.join(backupDir, old))
}
