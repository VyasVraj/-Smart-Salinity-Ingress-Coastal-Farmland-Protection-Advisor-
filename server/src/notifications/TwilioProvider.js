import { NotificationProvider } from './NotificationProvider.js'

/**
 * Twilio REST API provider for SMS and WhatsApp.
 * Uses Node 24 built-in fetch (no extra SDK required).
 */
export class TwilioProvider extends NotificationProvider {
  constructor({ accountSid, authToken, fromSms, fromWhatsapp } = {}) {
    super('twilio')
    this.accountSid = accountSid || process.env.TWILIO_ACCOUNT_SID || ''
    this.authToken = authToken || process.env.TWILIO_AUTH_TOKEN || ''
    this.fromSms = fromSms || process.env.TWILIO_FROM_SMS || ''
    this.fromWhatsapp = fromWhatsapp || process.env.TWILIO_FROM_WHATSAPP || ''
  }

  isConfigured(channel) {
    if (!this.accountSid || !this.authToken) return false
    if (channel === 'WHATSAPP') return Boolean(this.fromWhatsapp)
    return Boolean(this.fromSms)
  }

  async send({ to, channel, body }) {
    if (!this.isConfigured(channel)) {
      return { ok: false, status: 'FAILED', error: `Twilio credentials or sender missing for ${channel}` }
    }

    const from = channel === 'WHATSAPP'
      ? (this.fromWhatsapp.startsWith('whatsapp:') ? this.fromWhatsapp : `whatsapp:${this.fromWhatsapp}`)
      : this.fromSms
    const formattedTo = channel === 'WHATSAPP'
      ? (to.startsWith('whatsapp:') ? to : `whatsapp:${to}`)
      : to

    const params = new URLSearchParams({
      From: from,
      To: formattedTo,
      Body: String(body).slice(0, 1500),
    })

    const authHeader = `Basic ${Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64')}`
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(this.accountSid)}/Messages.json`

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        return { ok: false, status: 'FAILED', error: data?.message || `Twilio HTTP ${res.status}` }
      }
      return { ok: true, status: 'SENT', externalId: data?.sid || undefined }
    } catch (err) {
      return { ok: false, status: 'FAILED', error: err.message }
    }
  }
}
