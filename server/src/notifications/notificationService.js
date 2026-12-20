import prisma from '../db/client.js'
import { MockNotificationProvider } from './MockNotificationProvider.js'
import { TwilioProvider } from './TwilioProvider.js'
import { notificationDispatchCounter } from '../observability/metrics.js'

const SEVERITY_RANK = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 }

let _providerOverride = null

export function setNotificationProviderForTest(provider) {
  _providerOverride = provider
}

export function getNotificationProvider() {
  if (_providerOverride) return _providerOverride
  const configured = (process.env.NOTIFICATION_PROVIDER || 'mock').toLowerCase().trim()
  if (configured === 'twilio') return new TwilioProvider()
  return new MockNotificationProvider()
}

export function meetsSeverityThreshold(severity, minSeverity = 'HIGH') {
  const s = SEVERITY_RANK[String(severity || '').toUpperCase()] || 0
  const m = SEVERITY_RANK[String(minSeverity || 'HIGH').toUpperCase()] || 3
  return s >= m
}

export function formatAlertNotificationBody({ farmName, severity, title, message, language = 'en' }) {
  if (language === 'hi') {
    return `[Salinity Shield AI] ${severity} चेतावनी (${farmName}): ${title}. ${message}`.slice(0, 1500)
  }
  if (language === 'gu') {
    return `[Salinity Shield AI] ${severity} ચેતવણી (${farmName}): ${title}. ${message}`.slice(0, 1500)
  }
  return `[Salinity Shield AI] ${severity} Alert (${farmName}): ${title}. ${message}`.slice(0, 1500)
}

/**
 * Dispatch an alert notification to the farm owner if opted-in (channel !== 'NONE' && phone).
 * Never throws; logs every attempt to NotificationLog.
 */
export async function dispatchAlertNotification({ farmId, alertId, severity, title, message, language }) {
  try {
    const farm = await prisma.farm.findUnique({
      where: { id: farmId },
      include: { user: true },
    })
    const user = farm?.user
    if (!user || !user.notifyChannel || user.notifyChannel === 'NONE' || !user.phone) {
      return { dispatched: false, reason: 'OPTED_OUT_OR_NO_PHONE' }
    }
    if (!meetsSeverityThreshold(severity, user.notifyMinSeverity)) {
      return { dispatched: false, reason: 'BELOW_THRESHOLD' }
    }

    const effectiveLang = language || user.preferredLanguage || 'en'
    const body = formatAlertNotificationBody({
      farmName: farm.farmName,
      severity,
      title,
      message,
      language: effectiveLang,
    })

    let effectiveChannel = user.notifyChannel
    let fallbackNote = null
    if (effectiveChannel === 'WHATSAPP' && !process.env.TWILIO_WHATSAPP_TEMPLATE_SID) {
      effectiveChannel = 'SMS'
      fallbackNote = 'Fell back from WHATSAPP to SMS (TWILIO_WHATSAPP_TEMPLATE_SID not configured)'
    }

    const provider = getNotificationProvider()
    const result = await provider.send({
      to: user.phone,
      channel: effectiveChannel,
      body,
    })

    const status = result.status || (result.ok ? 'SENT' : 'FAILED')
    notificationDispatchCounter.inc({ status, channel: effectiveChannel })
    const log = await prisma.notificationLog.create({
      data: {
        userId: user.id,
        farmId: farm.id,
        alertId: alertId || null,
        channel: effectiveChannel,
        recipient: user.phone,
        severity: String(severity),
        language: effectiveLang,
        message: body,
        status: result.status || (result.ok ? 'SENT' : 'FAILED'),
        provider: provider.name,
        externalId: result.externalId || null,
        error: result.error || fallbackNote || null,
      },
    })

    return { dispatched: result.ok, log }
  } catch (err) {
    console.error('[NotificationService] Dispatch error:', err.message)
    return { dispatched: false, error: err.message }
  }
}
