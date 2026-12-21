/**
 * Salinity Shield AI — Random Secret Generator (stdout only)
 * Never writes files and never modifies any .env file.
 */
import crypto from 'node:crypto'

const keys = [
  'JWT_SECRET',
  'MQTT_COMMAND_SECRET',
  'LORAWAN_WEBHOOK_SECRET',
  'METRICS_TOKEN',
  'BACKUP_ENCRYPTION_KEY',
]

console.log('# Copy these generated values into your untracked .env file (never commit):')
for (const key of keys) {
  console.log(`${key}=${crypto.randomBytes(32).toString('hex')}`)
}
