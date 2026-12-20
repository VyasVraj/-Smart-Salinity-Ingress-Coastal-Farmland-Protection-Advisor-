/**
 * Salinity Shield AI — PostgreSQL Backup Script
 *
 * Usage: node server/scripts/backup-db.mjs
 * - Optional AES-256-GCM encryption via BACKUP_ENCRYPTION_KEY (never logged)
 * - Optional post-backup off-site upload hook via BACKUP_UPLOAD_COMMAND
 * - Retains last N backups (BACKUP_RETENTION_COUNT, default 7)
 * - Writes structured log entries to server/backups/backup.log
 */

import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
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

function deriveKey(rawKey) {
  return crypto.createHash('sha256').update(String(rawKey)).digest()
}

function encryptFile(srcPath, destPath, rawKey) {
  const key = deriveKey(rawKey)
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const plaintext = fs.readFileSync(srcPath)
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const tag = cipher.getAuthTag()
  // Header: 'SSENC1' (6 bytes) + IV (12 bytes) + AuthTag (16 bytes)
  const out = Buffer.concat([Buffer.from('SSENC1', 'ascii'), iv, tag, ciphertext])
  fs.writeFileSync(destPath, out)
}

const dbUrl = process.env.DATABASE_URL
if (!dbUrl) {
  logBackup('FAILED', { error: 'DATABASE_URL not set' })
  process.exit(1)
}

const parsed = new URL(dbUrl)
const dbName = parsed.pathname.replace(/^\//, '')
const stamp = new Date().toISOString().replace(/[:.]/g, '-')
const rawDumpFile = path.join(backupDir, `${dbName}_${stamp}.dump`)

const pgDump = findPgBin('pg_dump')
const res = spawnSync(pgDump, [
  '-h', parsed.hostname,
  '-p', parsed.port || '5432',
  '-U', decodeURIComponent(parsed.username || 'postgres'),
  '-Fc',
  '-f', rawDumpFile,
  dbName,
], {
  env: { ...process.env, PGPASSWORD: decodeURIComponent(parsed.password || '') },
  encoding: 'utf8',
})

if (res.status !== 0) {
  logBackup('FAILED', { error: (res.stderr || res.error?.message || 'pg_dump failed').slice(0, 300) })
  process.exit(1)
}

let finalFile = rawDumpFile
const encKey = process.env.BACKUP_ENCRYPTION_KEY
if (encKey) {
  const encFile = `${rawDumpFile}.enc`
  encryptFile(rawDumpFile, encFile, encKey)
  fs.unlinkSync(rawDumpFile)
  finalFile = encFile
}

const sizeBytes = fs.statSync(finalFile).size
logBackup('SUCCESS', { file: path.basename(finalFile), sizeBytes, encrypted: Boolean(encKey) })

// Optional post-backup off-site upload hook
const uploadCmd = process.env.BACKUP_UPLOAD_COMMAND
if (uploadCmd) {
  const hookRes = spawnSync(uploadCmd, [finalFile], { shell: true, encoding: 'utf8' })
  if (hookRes.status === 0) {
    logBackup('UPLOAD_HOOK_OK', { file: path.basename(finalFile) })
  } else {
    logBackup('UPLOAD_HOOK_FAILED', { file: path.basename(finalFile), error: (hookRes.stderr || hookRes.error?.message || 'hook failed').slice(0, 300) })
  }
}

// Retention policy
const dumps = fs.readdirSync(backupDir)
  .filter(f => f.endsWith('.dump') || f.endsWith('.dump.enc'))
  .sort()
  .reverse()
for (const old of dumps.slice(retention)) {
  fs.unlinkSync(path.join(backupDir, old))
}
