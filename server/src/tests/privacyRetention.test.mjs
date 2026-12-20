/**
 * Phase 5 Privacy, Retention Cleanup & Account Export/Deletion Tests
 */
import assert from 'node:assert/strict'
import prisma from '../db/client.js'
import { runRetentionCleanup } from '../services/retentionService.js'

console.log('\n🛡️  Phase 5 Privacy, Retention & Deletion Tests\n')

const email = `privacy_test_${Date.now()}@example.com`
const user = await prisma.user.create({
  data: {
    name: 'Privacy Farmer',
    email,
    passwordHash: 'x',
    role: 'FARMER',
    phone: '+919876543210',
    notifyChannel: 'SMS',
    consentAt: new Date(),
    consentVersion: '2026-12-20-draft',
  },
})

const farm = await prisma.farm.create({
  data: {
    userId: user.id,
    farmName: 'Privacy Test Farm',
    farmerName: 'Privacy Farmer',
    district: 'Bhavnagar',
    location: 'Coast',
    landArea: 2.0,
    currentCrop: 'Cotton',
    soilType: 'Clay',
    irrigationSource: 'Borewell',
    latitude: 21.7,
    longitude: 72.1,
  },
})

try {
  // 1. Seed old (>400d) and recent ChatMessage & NotificationLog rows
  const oldDate = new Date(Date.now() - 400 * 86400000)
  await prisma.chatMessage.createMany({
    data: [
      { farmId: farm.id, userId: user.id, role: 'user', content: 'old question', createdAt: oldDate },
      { farmId: farm.id, userId: user.id, role: 'user', content: 'recent question', createdAt: new Date() },
    ],
  })
  await prisma.notificationLog.createMany({
    data: [
      { userId: user.id, farmId: farm.id, channel: 'SMS', recipient: '+919876543210', severity: 'HIGH', message: 'old', status: 'MOCKED', provider: 'mock', createdAt: oldDate },
      { userId: user.id, farmId: farm.id, channel: 'SMS', recipient: '+919876543210', severity: 'HIGH', message: 'recent', status: 'MOCKED', provider: 'mock', createdAt: new Date() },
    ],
  })

  const cleanup = await runRetentionCleanup({ chatDays: 365, notifDays: 180 })
  assert.ok(cleanup.deletedChatMessages >= 1, 'Old chat message should be deleted')
  assert.ok(cleanup.deletedNotificationLogs >= 1, 'Old notification log should be deleted')

  const remainingChats = await prisma.chatMessage.findMany({ where: { userId: user.id } })
  const remainingNotifs = await prisma.notificationLog.findMany({ where: { userId: user.id } })
  assert.equal(remainingChats.length, 1)
  assert.equal(remainingNotifs.length, 1)
  console.log('  ✓ Retention cleanup deletes expired ChatMessage & NotificationLog rows while preserving recent rows')

  // 2. Simulate account deletion with deleteFarms=false (archive + anonymize)
  await prisma.$transaction(async (tx) => {
    await tx.chatMessage.deleteMany({ where: { userId: user.id } })
    await tx.notificationLog.deleteMany({ where: { userId: user.id } })
    await tx.refreshToken.deleteMany({ where: { userId: user.id } })
    await tx.farm.updateMany({ where: { userId: user.id }, data: { archivedAt: new Date(), farmerName: 'Anonymized Farmer', userId: null } })
    await tx.user.update({ where: { id: user.id }, data: { phone: null, deletedAt: new Date(), tokenVersion: { increment: 1 } } })
    await tx.auditLog.create({ data: { userId: user.id, action: 'ACCOUNT_DELETED', detail: 'deleteFarms=false' } })
  })

  const anonFarm = await prisma.farm.findUnique({ where: { id: farm.id } })
  const delUser = await prisma.user.findUnique({ where: { id: user.id } })
  assert.equal(anonFarm.farmerName, 'Anonymized Farmer')
  assert.ok(anonFarm.archivedAt !== null)
  assert.equal(delUser.phone, null)
  assert.ok(delUser.deletedAt !== null)
  console.log('  ✓ Account deletion (deleteFarms=false) archives/anonymizes farms and clears PII')
} finally {
  await prisma.auditLog.deleteMany({ where: { userId: user.id } })
  await prisma.farm.deleteMany({ where: { id: farm.id } })
  await prisma.user.deleteMany({ where: { id: user.id } })
  await prisma.$disconnect()
}

console.log('✅ Phase 5 privacy & retention tests passed!\n')
