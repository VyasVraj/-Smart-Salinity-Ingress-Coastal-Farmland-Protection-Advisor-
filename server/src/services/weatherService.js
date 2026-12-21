/**
 * Salinity Shield AI — Open-Meteo Weather & Coastal Pre-Emption Service
 * Caches 30 min per coordinate; degrades gracefully offline.
 *
 * NOTE (single-instance cache): `cache` is an in-process Map; in a multi-instance
 * deployment each worker maintains its own 30-min cache independently.
 */

const cache = new Map()
const CACHE_TTL_MS = 30 * 60 * 1000

/**
 * Default TideProvider when no external tide API is configured.
 * Explicitly reports `available: false` so tidal PREEMPT rules never fire on fabricated data.
 */
export async function nullTideProvider() {
  return { available: false, highTideSurge: false, source: 'NO_TIDE_SOURCE' }
}

/**
 * Optional generic JSON tide provider configured via TIDE_API_URL (+ optional TIDE_API_KEY).
 * Expected response JSON: { highTideSurge: boolean, surgeHeightM?: number }
 */
export async function httpTideProvider(lat, lng, { url = process.env.TIDE_API_URL, apiKey = process.env.TIDE_API_KEY } = {}) {
  if (!url) return nullTideProvider()
  try {
    const endpoint = `${url}${url.includes('?') ? '&' : '?'}lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`
    const headers = apiKey ? { Authorization: `Bearer ${apiKey}` } : {}
    const res = await fetch(endpoint, { headers, signal: AbortSignal.timeout(3500) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    return {
      available: typeof json?.highTideSurge === 'boolean',
      highTideSurge: Boolean(json?.highTideSurge),
      surgeHeightM: typeof json?.surgeHeightM === 'number' ? json.surgeHeightM : null,
      source: 'TIDE_API',
    }
  } catch {
    return { available: false, highTideSurge: false, source: 'TIDE_API_UNAVAILABLE' }
  }
}

export function getActiveTideProvider() {
  return process.env.TIDE_API_URL ? httpTideProvider : nullTideProvider
}

export async function getWeatherContext(lat, lng, { tideProvider = getActiveTideProvider() } = {}) {
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    const tide = await nullTideProvider()
    return { rainMm12h: 0, maxTempC: 32, highTideSurge: false, tide, source: 'OFFLINE_FALLBACK' }
  }

  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`
  const cached = cache.get(key)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS && tideProvider === getActiveTideProvider()) {
    return cached.data
  }

  const tide = await tideProvider(lat, lng)
  const effectiveHighTideSurge = Boolean(tide?.available && tide?.highTideSurge)

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=precipitation,temperature_2m&forecast_days=1`
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const precip = Array.isArray(json?.hourly?.precipitation) ? json.hourly.precipitation.slice(0, 12) : []
    const temps = Array.isArray(json?.hourly?.temperature_2m) ? json.hourly.temperature_2m.slice(0, 24) : []

    const rainMm12h = Math.round(precip.reduce((s, v) => s + (Number(v) || 0), 0) * 10) / 10
    const maxTempC = temps.length > 0 ? Math.round(Math.max(...temps.map(Number)) * 10) / 10 : 32

    const data = { rainMm12h, maxTempC, highTideSurge: effectiveHighTideSurge, tide, source: 'OPEN_METEO' }
    if (tideProvider === getActiveTideProvider()) {
      cache.set(key, { ts: Date.now(), data })
    }
    return data
  } catch {
    return { rainMm12h: 0, maxTempC: 32, highTideSurge: effectiveHighTideSurge, tide, source: 'OFFLINE_FALLBACK' }
  }
}
