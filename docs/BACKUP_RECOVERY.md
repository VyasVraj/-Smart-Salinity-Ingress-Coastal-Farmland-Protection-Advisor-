# Backup, Encryption & Recovery Guide

## 1. Local & Encrypted Backups (`server/scripts/backup-db.mjs`)
- Run manually: `cd server && node scripts/backup-db.mjs`
- Optional AES-256-GCM encryption: set `BACKUP_ENCRYPTION_KEY=<strong-passphrase>` in `server/.env`. Output is written as `<db>_<timestamp>.dump.enc` with an `SSENC1` + 12-byte IV + 16-byte GCM auth-tag header.
- **Key Handling:** Never commit `BACKUP_ENCRYPTION_KEY` to Git or store it in `server/backups/`. Keep the key in a separate secrets manager or offline vault; losing the key makes `.dump.enc` unrecoverable.

## 2. Off-Site Upload Hook (`BACKUP_UPLOAD_COMMAND`)
- Set `BACKUP_UPLOAD_COMMAND` (e.g. `rclone copy` or `aws s3 cp ...`) to automatically upload each new backup file.
- Hook success/failure is logged to `server/backups/backup.log`.
- **Important:** Off-site durability is only as real as the configured `BACKUP_UPLOAD_COMMAND` and destination credentials.

## 3. Safe Restore Verification (`server/scripts/restore-db.mjs`)
- `restore-db.mjs` refuses to overwrite the primary `DATABASE_URL` database and transparently decrypts `.dump.enc` when `BACKUP_ENCRYPTION_KEY` is set:
  ```bash
  cd server
  createdb salinity_shield_restore_test
  node scripts/restore-db.mjs --file backups/<file>.dump.enc --target-db salinity_shield_restore_test
  ```
