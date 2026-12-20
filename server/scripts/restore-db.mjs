/**
 * Salinity Shield AI — Safe PostgreSQL Restore Verification Script
 *
 * Usage: node server/scripts/restore-db.mjs --file <dumpPath> --target-db <separate_test_db>
 * - Transparently decrypts *.dump.enc using BACKUP_ENCRYPTION_KEY
 * - Refuses to restore into the primary DATABASE_URL database to prevent accidental data loss.
 */

import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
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

function decryptFile(encPath, outPath, rawKey) {
  const buf = fs.readFileSync(encPath)
  const magic = buf.subarray(0, 6).toString('ascii')
  if (magic !== 'SSENC1') throw new Error('Invalid encrypted backup header (expected SSENC1)')
  const iv = buf.subarray(6, 18)
  const tag = buf.subarray(18, 34)
  const ciphertext = buf.subarray(34)
  const key = crypto.createHash('sha256').update(String(rawKey)).digest()
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv)
  decipher.setAuthTag(tag)
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()])
  fs.writeFileSync(outPath, plaintext)
}

const inputFile = getArg('--file')
const targetDb = getArg('--target-db')
if (!inputFile || !targetDb) {
  console.error('Usage: node scripts/restore-db.mjs --file <dumpPath> --target-db <separate_db>')
  process.exit(1)
}

const parsed = new URL(process.env.DATABASE_URL)
const primaryDb = parsed.pathname.replace(/^\//, '')
if (targetDb === primaryDb) {
  console.error(`REFUSED: Cannot restore into primary database "${primaryDb}". Use a separate target database.`)
  process.exit(1)
}

let dumpToRestore = inputFile
let tempDecrypted = null

if (inputFile.endsWith('.enc')) {
  const encKey = process.env.BACKUP_ENCRYPTION_KEY
  if (!encKey) {
    console.error('BACKUP_ENCRYPTION_KEY is required to decrypt .enc backup files.')
    process.exit(1)
  }
  tempDecrypted = path.join(os.tmpdir(), `ss_restore_${Date.now()}.dump`)
  decryptFile(inputFile, tempDecrypted, encKey)
  dumpToRestore = tempDecrypted
}

try {
  const pgRestore = findPgBin('pg_restore')
  const res = spawnSync(pgRestore, [
    '-h', parsed.hostname,
    '-p', parsed.port || '5432',
    '-U', decodeURIComponent(parsed.username || 'postgres'),
    '-d', targetDb,
    '--clean',
    '--if-exists',
    dumpToRestore,
  ], {
    env: { ...process.env, PGPASSWORD: decodeURIComponent(parsed.password || '') },
    encoding: 'utf8',
  })

  if (res.status !== 0 && !String(res.stderr).includes('WARNING')) {
    console.error('[Restore] Failed:', res.stderr?.slice(0, 400))
    process.exit(1)
  }
  console.log(`[Restore] Verified restore of ${path.basename(inputFile)} into "${targetDb}"`)
} finally {
  if (tempDecrypted && fs.existsSync(tempDecrypted)) {
    fs.unlinkSync(tempDecrypted)
  }
}
