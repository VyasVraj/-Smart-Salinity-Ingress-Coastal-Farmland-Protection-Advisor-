import { NotificationProvider } from './NotificationProvider.js'

export class MockNotificationProvider extends NotificationProvider {
  constructor() {
    super('mock')
    this.sentMessages = []
  }

  async send({ to, channel, body }) {
    const entry = {
      to,
      channel,
      body,
      externalId: `mock-${Date.now()}`,
      timestamp: new Date().toISOString(),
    }
    this.sentMessages.push(entry)
    return {
      ok: true,
      status: 'MOCKED',
      externalId: entry.externalId,
    }
  }
}
