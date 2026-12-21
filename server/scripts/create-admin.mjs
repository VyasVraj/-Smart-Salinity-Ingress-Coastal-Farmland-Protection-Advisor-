/**
 * Salinity Shield AI — Safe Admin Bootstrap CLI
 *
 * Usage:
 *   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='strong-password-here' ADMIN_NAME='Admin User' \
 *     node server/scripts/create-admin.mjs
 *
 * Never embeds hardcoded passwords. Enforces minimum 12-char password length.
 */

import 'dotenv/config'
import prisma from '../src/db/client.js'
import { hashPassword } from '../src/auth/authService.js'

export function validateAdminInput({ email, password, name }) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Valid ADMIN_EMAIL is required.'
  }
  if (!password || String(password).length < 12) {
    return 'ADMIN_PASSWORD must be at least 12 characters long.'
  }
  if (!name || String(name).trim().length < 2) {
    return 'ADMIN_NAME must be at least 2 characters long.'
  }
  return null
}

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD || ''
  const name = (process.env.ADMIN_NAME || 'System Administrator').trim()

  const err = validateAdminInput({ email, password, name })
  if (err) {
    console.error(`Error: ${err}`)
    process.exit(1)
  }

  const passwordHash = await hashPassword(password)
  const existing = await prisma.user.findUnique({ where: { email } })

  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN', passwordHash, name },
    })
    console.log(`Updated existing user ${email} to role ADMIN.`)
  } else {
    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: 'ADMIN',
        consentAt: new Date(),
        consentVersion: 'v1',
      },
    })
    console.log(`Created ADMIN user ${email}.`)
  }
}

const isMain = process.argv[1] && process.argv[1].endsWith('create-admin.mjs')
if (isMain) {
  main()
    .catch((err) => {
      console.error('Failed to create/update admin:', err.message)
      process.exit(1)
    })
    .finally(() => prisma.$disconnect())
}
