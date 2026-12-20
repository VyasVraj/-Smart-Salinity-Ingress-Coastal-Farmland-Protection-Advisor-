import prisma from '../db/client.js'

export async function runRetentionCleanup({
  chatDays = parseInt(process.env.CHAT_RETENTION_DAYS || '365', 10),
  notifDays = parseInt(process.env.NOTIFICATION_LOG_RETENTION_DAYS || '180', 10),
} = {}) {
  const chatCutoff = new Date(Date.now() - Math.max(1, chatDays) * 86400000)
  const notifCutoff = new Date(Date.now() - Math.max(1, notifDays) * 86400000)

  const [chatRes, notifRes] = await Promise.all([
    prisma.chatMessage.deleteMany({ where: { createdAt: { lt: chatCutoff } } }),
    prisma.notificationLog.deleteMany({ where: { createdAt: { lt: notifCutoff } } }),
  ])

  return {
    deletedChatMessages: chatRes.count,
    deletedNotificationLogs: notifRes.count,
    chatCutoff: chatCutoff.toISOString(),
    notifCutoff: notifCutoff.toISOString(),
  }
}
