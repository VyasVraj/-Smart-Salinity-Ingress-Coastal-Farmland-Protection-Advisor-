/**
 * Salinity Shield AI — Open-Meteo Weather & Coastal Pre-Emption Service
 * Caches 30 min per coordinate; degrades gracefully offline.
 *
 * NOTE (single-instance cache): `cache` is an in-process Map; in a multi-instance
 * deployment each worker maintains its own 30-min cache independently.
 */

const cache = new Map()
const CACHE_TTL_MS = 30 * 60 * 1000

export async function getWeatherContext(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return { rainMm12h: 0, maxTempC: 32, highTideSurge: false, source: 'OFFLINE_FALLBACK' }
  }

  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`
  const cached = cache.get(key)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&hourly=precipitation,temperature_2m&forecast_days=1`
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    const precip = Array.isArray(json?.hourly?.precipitation) ? json.hourly.precipitation.slice(0, 12) : []
    const temps = Array.isArray(json?.hourly?.temperature_2m) ? json.hourly.temperature_2m.slice(0, 24) : []

    const rainMm12h = Math.round(precip.reduce((s, v) => s + (Number(v) || 0), 0) * 10) / 10
    const maxTempC = temps.length > 0 ? Math.round(Math.max(...temps.map(Number)) * 10) / 10 : 32

    const data = { rainMm12h, maxTempC, highTideSurge: false, source: 'OPEN_METEO' }
    cache.set(key, { ts: Date.now(), data })
    return data
  } catch {
    return { rainMm12h: 0, maxTempC: 32, highTideSurge: false, source: 'OFFLINE_FALLBACK' }
  }
}
