/**
 * Salinity Shield AI V2.0 — Geospatial Regional Salinity Interpolation (IDW)
 *
 * Uses Inverse Distance Weighting (IDW) over Haversine distances.
 * Explicitly labels all outputs as estimated (never measured) and notes that
 * spatial proximity does not prove groundwater hydraulic connectivity.
 */

import { haversineKm } from '../pipeline/readingPipeline.js'

export function interpolateRegionalSalinity(
  targetLat,
  targetLng,
  observedFarms = [],
  { power = 2, maxRadiusKm = 25 } = {}
) {
  if (typeof targetLat !== 'number' || typeof targetLng !== 'number') {
    return { ok: false, reason: 'Valid target coordinates required.' }
  }

  const neighbors = []
  for (const f of observedFarms) {
    if (typeof f.latitude !== 'number' || typeof f.longitude !== 'number') continue
    const latest = f.readings?.[0] || f.latestReading
    if (!latest || latest.qualityStatus === 'INVALID' || typeof latest.soilEC !== 'number') continue

    const distKm = haversineKm(targetLat, targetLng, f.latitude, f.longitude)
    if (distKm <= maxRadiusKm) {
      neighbors.push({
        farmId: f.id,
        farmName: f.farmName,
        distanceKm: Math.round(distKm * 100) / 100,
        soilEC: latest.soilEC,
        groundwaterEC: latest.groundwaterEC,
        timestamp: latest.timestamp,
      })
    }
  }

  if (neighbors.length === 0) {
    return {
      ok: false,
      isEstimated: true,
      interpolationMethod: 'IDW_HAVERSINE',
      observedPointsCount: 0,
      reason: `No valid observed farms within ${maxRadiusKm} km.`,
    }
  }

  neighbors.sort((a, b) => a.distanceKm - b.distanceKm)
  const exactMatch = neighbors.find(n => n.distanceKm < 0.05)

  let estimatedSoilEC, estimatedGwEC
  if (exactMatch) {
    estimatedSoilEC = exactMatch.soilEC
    estimatedGwEC = exactMatch.groundwaterEC
  } else {
    let wSum = 0
    let soilWSum = 0
    let gwWSum = 0
    for (const n of neighbors) {
      const w = 1 / Math.pow(Math.max(0.05, n.distanceKm), power)
      wSum += w
      soilWSum += w * n.soilEC
      if (typeof n.groundwaterEC === 'number') gwWSum += w * n.groundwaterEC
    }
    estimatedSoilEC = Math.round((soilWSum / wSum) * 100) / 100
    estimatedGwEC = Math.round((gwWSum / wSum) * 100) / 100
  }

  const newestMs = Math.max(...neighbors.map(n => new Date(n.timestamp || 0).getTime()))
  const dataAgeHours = newestMs > 0 ? Math.round(((Date.now() - newestMs) / 3600000) * 10) / 10 : null

  return {
    ok: true,
    isEstimated: true,
    interpolationMethod: 'IDW_HAVERSINE',
    power,
    maxRadiusKm,
    observedPointsCount: neighbors.length,
    nearestDistanceKm: neighbors[0].distanceKm,
    estimatedSoilEC,
    estimatedGroundwaterEC: estimatedGwEC,
    dataAgeHours,
    uncertaintyNote:
      'IDW spatial interpolation is an estimate only. Geographical proximity does not prove subsurface hydraulic connectivity or shared aquifer plume flow.',
    observedPoints: neighbors,
  }
}
