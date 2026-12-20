/**
 * Pilot Paired Sensor-vs-Lab Analysis Script
 * Usage: node server/scripts/pilot-analysis.mjs --farm-id <farmId> [--window-hours 24]
 */
import dotenv from 'dotenv'
dotenv.config()

import prisma from '../src/db/client.js'

function getArg(flag) {
  const i = process.argv.indexOf(flag)
  return i !== -1 ? process.argv[i + 1] : null
}

const farmId = getArg('--farm-id')
const windowHours = Number(getArg('--window-hours') || 24)
if (!farmId) {
  console.error('Usage: node server/scripts/pilot-analysis.mjs --farm-id <farmId>')
  process.exit(1)
}

const [labs, sensors] = await Promise.all([
  prisma.labSample.findMany({ where: { farmId, soilEC: { not: null } }, orderBy: { sampledAt: 'asc' } }),
  prisma.salinityReading.findMany({ where: { farmId, source: 'SENSOR', qualityStatus: { not: 'INVALID' } }, orderBy: { timestamp: 'asc' } }),
])

const maxMs = windowHours * 3600 * 1000
const pairs = []
for (const lab of labs) {
  const lt = new Date(lab.sampledAt).getTime()
  let best = null, bestDiff = Infinity
  for (const s of sensors) {
    const diff = Math.abs(new Date(s.timestamp).getTime() - lt)
    if (diff <= maxMs && diff < bestDiff) { bestDiff = diff; best = s }
  }
  if (best) pairs.push({ sampledAt: lab.sampledAt.toISOString(), sensorECa: best.soilEC, labECe: lab.soilEC })
}

if (pairs.length < 10) {
  console.log(`insufficient pairs (found ${pairs.length}, minimum 10 required within +/-${windowHours}h)`)
  await prisma.$disconnect()
  process.exit(0)
}

const n = pairs.length
const bias = pairs.reduce((s, p) => s + (p.sensorECa - p.labECe), 0) / n
const mae = pairs.reduce((s, p) => s + Math.abs(p.sensorECa - p.labECe), 0) / n
const mse = pairs.reduce((s, p) => s + (p.sensorECa - p.labECe) ** 2, 0) / n
const rmse = Math.sqrt(mse)
const meanY = pairs.reduce((s, p) => s + p.labECe, 0) / n
const ssTot = pairs.reduce((s, p) => s + (p.labECe - meanY) ** 2, 0)
const r2 = ssTot > 0 ? Math.max(0, 1 - mse * n / ssTot) : 0

console.log(JSON.stringify({
  farmId,
  pairs: n,
  bias: Math.round(bias * 1000) / 1000,
  mae: Math.round(mae * 1000) / 1000,
  rmse: Math.round(rmse * 1000) / 1000,
  r2: Math.round(r2 * 1000) / 1000,
}, null, 2))
console.log('sampledAt,sensorECa,labECe')
for (const p of pairs) console.log(`${p.sampledAt},${p.sensorECa},${p.labECe}`)

await prisma.$disconnect()
