import { api } from '../lib/api.js'

const QUEUE_KEY = 'salinity-shield-offline-readings-v1'

export function getOfflineReadingQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function enqueueOfflineReading(payload) {
  const q = getOfflineReadingQueue()
  q.push({ ...payload, queuedAt: new Date().toISOString() })
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q))
  } catch {
    // Ignore storage quota errors
  }
  return q.length
}

export async function flushOfflineReadings() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0
  const q = getOfflineReadingQueue()
  if (q.length === 0) return 0

  const remaining = []
  let synced = 0
  for (const item of q) {
    try {
      await api.readings.create(item)
      synced++
    } catch {
      remaining.push(item)
    }
  }
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining))
  } catch {
    // Ignore
  }
  return synced
}

export function initOfflineQueueSync() {
  if (typeof window === 'undefined') return
  window.addEventListener('online', () => {
    flushOfflineReadings().catch(() => {})
  })
}
