/**
 * Abstract notification provider contract (SMS / WhatsApp).
 */
export class NotificationProvider {
  constructor(name = 'base') {
    this.name = name
  }

  /**
   * @param {{ to: string, channel: 'SMS'|'WHATSAPP', body: string }} _payload
   * @returns {Promise<{ ok: boolean, status: 'SENT'|'MOCKED'|'SKIPPED'|'FAILED', externalId?: string, error?: string }>}
   */
  async send(_payload) {
    throw new Error('NotificationProvider.send() must be implemented by subclass')
  }
}
