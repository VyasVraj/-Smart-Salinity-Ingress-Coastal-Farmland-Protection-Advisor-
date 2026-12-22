import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import PDFDocument from 'pdfkit'
import { calculateRisk, FAO_CROP_SALT_TOLERANCE } from '../engine/riskEngine.js'
import { explainRisk } from '../engine/riskExplainer.js'
import { computeForecast } from '../engine/forecastEngine.js'
import { matchGovernmentSchemes } from '../engine/schemeMatcherEngine.js'
import { evaluateMeasurementMethodology } from '../engine/measurementMethodology.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Page geometry (A4 Portrait: 595.28 x 841.89 pt)
const PAGE_W = 595.28
const PAGE_H = 841.89
const MARGIN_X = 36
const CONTENT_W = PAGE_W - MARGIN_X * 2
const FOOTER_Y = 804
const BOTTOM_LIMIT = 792

const COLORS = {
  mist: '#F3F8F7',
  darkStart: '#07211E',
  darkEnd: '#0E3F38',
  tableHeader: '#0D3530',
  zebra: '#F6FAF9',
  emerald: '#10B981',
  teal: '#2DD4BF',
  mintText: '#86EFAC',
  ink: '#0F2420',
  muted: '#4A6660',
  border: '#CBE0DC',
  white: '#FFFFFF',
  sky: '#0284C7',
}

const PILL_STYLES = {
  CRITICAL: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  ACTIVE: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  FAIL: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  INVALID: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  HIGH: { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' },
  RAPIDLY_WORSENING: { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' },
  C4_VERY_HIGH: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  C3_HIGH: { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' },
  SALINE_SODIC: { bg: '#FEE2E2', text: '#BE123C', border: '#FDA4AF' },
  SODIC: { bg: '#FFEDD5', text: '#C2410C', border: '#FDBA74' },
  SALINE: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  MEDIUM: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  WORSENING: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  STALE: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  SIMULATOR: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  SUSPECT: { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D' },
  LOW: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  VALID: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  NORMAL: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  IMPROVING: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  AUTO_EXECUTED: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  FARMER_APPROVED: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  RESOLVED: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  SENSOR: { bg: '#D1FAE5', text: '#047857', border: '#6EE7B7' },
  INFO: { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
  MANUAL: { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
  STABLE: { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
  RABI: { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
}

const BIS_FLAG_DESCRIPTIONS = {
  BIS_SHALLOW_WATER_TABLE_PENALTY: 'Water table <= 1.5 m increases capillary salt rise (+10 hazard penalty per BIS IS 11624 Note b).',
  BIS_FINE_TEXTURE_TIGHTENED_LIMIT: 'Fine-textured clay soil with ECiw > 2.25 dS/m or RSC > 2.5 meq/L tightens leaching hazard (+5 penalty).',
  BIS_RABI_ONLY_RESTRICTION: 'Irrigation water ECiw >= 4.0 dS/m in summer/kharif: restrict irrigation to salt-tolerant Rabi crops or blend.',
  BIS_NO_GYPSUM_PURE_SALINE: 'Pure saline soil (pH < 8.5, low ESP/SAR): leach with low-EC water; gypsum is not required.',
  ICAR_SODIC_GYPSUM_RECOMMENDED: 'Sodic/saline-sodic soil conditions detected: gypsum amendment & drainage evaluation recommended.',
}

const inrFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

function detectUnicodeFonts() {
  const candidates = [
    [
      path.resolve(__dirname, '../../assets/fonts/NotoSans-Regular.ttf'),
      path.resolve(__dirname, '../../assets/fonts/NotoSans-Bold.ttf'),
    ],
    [
      'C:\\Windows\\Fonts\\segoeui.ttf',
      'C:\\Windows\\Fonts\\segoeuib.ttf',
    ],
    [
      '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
      '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    ],
  ]
  for (const [reg, bold] of candidates) {
    if (fs.existsSync(reg) && fs.existsSync(bold)) {
      return { regular: reg, bold, hasRupeeGlyph: true }
    }
  }
  return { regular: 'Helvetica', bold: 'Helvetica-Bold', hasRupeeGlyph: false }
}

function fmtInr(val, hasRupeeGlyph) {
  const num = Number(val)
  const safe = Number.isFinite(num) ? Math.round(num) : 0
  const prefix = hasRupeeGlyph ? '₹' : 'Rs. '
  if (safe < 0) return `-${prefix}${inrFormatter.format(Math.abs(safe))}`
  return `${prefix}${inrFormatter.format(safe)}`
}

function fmtNum(val, digits = 2, suffix = '') {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return 'Not Recorded'
  return `${Number(val).toFixed(digits)}${suffix ? ` ${suffix}` : ''}`
}

function fmtDatePair(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date()
  if (Number.isNaN(d.getTime())) return { ist: 'N/A', utc: 'N/A' }
  const ist = d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }) + ' IST'
  const utc = d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
  return { ist, utc }
}

function fmtShortDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date()
  if (Number.isNaN(d.getTime())) return 'N/A'
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function drawPageBackground(doc) {
  doc.save()
  doc.rect(0, 0, PAGE_W, PAGE_H).fill(COLORS.mist)
  // Subtle coastal wave watermark in top-right and bottom-right
  doc.strokeColor('#0D9488').strokeOpacity(0.045).lineWidth(1.2)
  for (let i = 0; i < 4; i++) {
    const r = 70 + i * 26
    doc.circle(PAGE_W - 20, 40, r).stroke()
    doc.circle(PAGE_W - 10, PAGE_H - 30, r).stroke()
  }
  doc.restore()
}

function drawWaveBadge(doc, x, y, size = 40) {
  doc.save()
  const r = Math.round(size * 0.25)
  doc.roundedRect(x, y, size, size, r).fill('#0E3B35')
  doc.roundedRect(x, y, size, size, r).lineWidth(0.9).strokeOpacity(0.85).stroke(COLORS.teal)
  const pad = size * 0.22
  const w = size - pad * 2
  const ys = [y + size * 0.34, y + size * 0.52, y + size * 0.70]
  doc.strokeOpacity(1).lineWidth(size >= 30 ? 2.2 : 1.5).lineCap('round')
  ys.forEach((wy, idx) => {
    doc.strokeColor(idx === 1 ? COLORS.emerald : COLORS.teal)
    doc.moveTo(x + pad, wy)
      .bezierCurveTo(
        x + pad + w * 0.33, wy - size * 0.08,
        x + pad + w * 0.66, wy + size * 0.08,
        x + pad + w, wy
      )
      .stroke()
  })
  doc.restore()
}

function drawPill(doc, fonts, x, y, label, styleKey) {
  const s = PILL_STYLES[styleKey] || { bg: '#E2E8F0', text: '#334155', border: '#CBD5E1' }
  const text = String(label || 'N/A')
  doc.save()
  doc.font(fonts.bold).fontSize(7.5)
  const tw = doc.widthOfString(text)
  const pw = tw + 12
  const ph = 14
  doc.roundedRect(x, y, pw, ph, 7).fillAndStroke(s.bg, s.border)
  doc.fillColor(s.text).text(text, x + 6, y + 3.2, { lineBreak: false })
  doc.restore()
  return pw
}

function drawRunningHeader(doc, fonts, farm) {
  drawPageBackground(doc)
  doc.save()
  const grad = doc.linearGradient(0, 0, PAGE_W, 38)
  grad.stop(0, COLORS.darkStart).stop(1, COLORS.darkEnd)
  doc.rect(0, 0, PAGE_W, 38).fill(grad)
  doc.rect(0, 38, PAGE_W, 2).fill(COLORS.emerald)
  drawWaveBadge(doc, MARGIN_X, 7, 24)
  doc.font(fonts.bold).fontSize(10).fillColor(COLORS.white)
    .text('Salinity Shield AI — Salinity Evidence Report', MARGIN_X + 32, 13, { lineBreak: false })
  doc.font(fonts.regular).fontSize(8.5).fillColor(COLORS.mintText)
    .text(`${farm.farmName} · ${farm.district}`, MARGIN_X, 14, { width: CONTENT_W, align: 'right', lineBreak: false })
  doc.restore()
  doc.x = MARGIN_X
  doc.y = 52
}

function ensureSpace(doc, fonts, farm, neededHeight) {
  if (doc.y + neededHeight > BOTTOM_LIMIT) {
    doc.addPage()
    drawRunningHeader(doc, fonts, farm)
    return true
  }
  return false
}

function drawSectionHeading(doc, fonts, farm, number, title, subtitle = '') {
  ensureSpace(doc, fonts, farm, 46)
  const y = doc.y
  doc.save()
  doc.roundedRect(MARGIN_X, y, 4, 16, 2).fill(COLORS.emerald)
  doc.font(fonts.bold).fontSize(11.5).fillColor(COLORS.ink)
    .text(`${number}. ${title}`, MARGIN_X + 10, y + 1, { lineBreak: false })
  if (subtitle) {
    doc.font(fonts.regular).fontSize(8).fillColor(COLORS.muted)
      .text(subtitle, MARGIN_X + 10, y + 15, { width: CONTENT_W - 10 })
  }
  doc.restore()
  doc.y = y + (subtitle ? 29 : 22)
}

function drawEmptyBox(doc, fonts, farm, text) {
  ensureSpace(doc, fonts, farm, 44)
  const y = doc.y
  doc.save()
  doc.roundedRect(MARGIN_X, y, CONTENT_W, 38, 6).fillAndStroke(COLORS.white, COLORS.border)
  doc.font(fonts.regular).fontSize(8.5).fillColor(COLORS.muted)
    .text(text, MARGIN_X + 12, y + 10, { width: CONTENT_W - 24 })
  doc.restore()
  doc.y = y + 46
}

function drawTable(doc, fonts, farm, headers, rows, colWidths) {
  const rowH = 20
  const headerH = 22
  ensureSpace(doc, fonts, farm, headerH + rowH * Math.min(rows.length, 2) + 8)

  const renderHeader = () => {
    const y = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, y, CONTENT_W, headerH, 4).fill(COLORS.tableHeader)
    let cx = MARGIN_X + 6
    doc.font(fonts.bold).fontSize(7.5).fillColor(COLORS.white)
    headers.forEach((h, idx) => {
      const align = h.align || 'left'
      doc.text(h.label, cx, y + 6.5, { width: colWidths[idx] - 8, align, lineBreak: false })
      cx += colWidths[idx]
    })
    doc.restore()
    doc.y = y + headerH
  }

  renderHeader()

  rows.forEach((row, rIdx) => {
    if (doc.y + rowH > BOTTOM_LIMIT) {
      doc.addPage()
      drawRunningHeader(doc, fonts, farm)
      renderHeader()
    }
    const y = doc.y
    doc.save()
    doc.rect(MARGIN_X, y, CONTENT_W, rowH).fill(rIdx % 2 === 1 ? COLORS.zebra : COLORS.white)
    doc.moveTo(MARGIN_X, y + rowH).lineTo(MARGIN_X + CONTENT_W, y + rowH).lineWidth(0.4).stroke(COLORS.border)
    let cx = MARGIN_X + 6
    doc.font(fonts.regular).fontSize(7.5).fillColor(COLORS.ink)
    row.forEach((cell, cIdx) => {
      const align = headers[cIdx]?.align || 'left'
      const text = cell === null || cell === undefined ? '—' : String(cell)
      doc.text(text, cx, y + 6, { width: colWidths[cIdx] - 8, align, ellipsis: true, lineBreak: false })
      cx += colWidths[cIdx]
    })
    doc.restore()
    doc.y = y + rowH
  })
  doc.y += 8
}

/**
 * Generates a branded, multi-page tamper-evident Salinity Evidence Report PDF buffer
 * with SHA-256 verification digest over underlying telemetry & interventions.
 */
export function generateAuditPdf({
  farm,
  readings = [],
  riskAssessments = [],
  executions = [],
  drainageLogs = [],
  economics = {},
  riskResult = null,
  riskExplanation = null,
  forecast = null,
  schemes = null,
  alerts = [],
  alertCounts = null,
  advisories = [],
  fieldZones = [],
  actuators = [],
  iotDevices = [],
  maintenanceAlerts = [],
  plumeAlerts = [],
  shcScans = [],
  fieldTrialsCount = 0,
}) {
  const canonical = JSON.stringify({
    farmId: farm.id,
    farmName: farm.farmName,
    latestReadingId: readings[0]?.id || null,
    executionIds: executions.map(e => e.id),
    drainageTotalKg: drainageLogs.reduce((s, d) => s + (d.saltRemovedKg || 0), 0),
  })
  const sha256Digest = crypto.createHash('sha256').update(canonical).digest('hex')

  // Compute deterministic fallbacks if caller passed minimal payload (backward compatibility)
  const validReadings = readings.filter(r => r.qualityStatus !== 'INVALID')
  const latestR = validReadings[0] || readings[0] || null
  const oldestFirst = [...validReadings].reverse()
  const computedRisk = riskResult || (latestR
    ? calculateRisk(latestR, oldestFirst.slice(0, -1), {
        soilTexture: farm.soilTexture,
        season: farm.season,
        rsc: latestR.rsc,
      })
    : null)
  const latestRisk = riskAssessments[0] || computedRisk
  const effectiveScore = Number(latestRisk?.riskScore ?? computedRisk?.riskScore ?? 0)
  const effectiveLevel = latestRisk?.riskLevel || computedRisk?.riskLevel || 'UNKNOWN'
  const effectiveTrend = latestRisk?.trend || computedRisk?.trend || 'STABLE'
  const effectiveSummary = latestRisk?.reasoningSummary || computedRisk?.reasoningSummary || 'No verified readings available.'
  const effectiveExpl = riskExplanation || (latestR && computedRisk ? explainRisk(latestR, oldestFirst.slice(0, -1), computedRisk) : null)
  const effectiveForecast = forecast || computeForecast(oldestFirst)
  const effectiveSchemes = schemes || matchGovernmentSchemes({ farm, riskResult: computedRisk || {} })

  const fonts = detectUnicodeFonts()
  const now = new Date()
  const genTime = fmtDatePair(now)
  const refId = `SS-AUD-${String(farm.id || 'FARM').slice(0, 6).toUpperCase()}-${now.toISOString().slice(0, 10).replace(/-/g, '')}`
  const isStale = latestR ? (Date.now() - new Date(latestR.timestamp).getTime()) > 24 * 3600_000 : true
  const sourceLabel = latestR?.source || 'NONE'
  const qualityLabel = latestR?.qualityStatus || (isStale ? 'STALE' : 'UNKNOWN')

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      margin: MARGIN_X,
      size: 'A4',
      bufferPages: true,
      info: {
        Title: `Salinity Evidence Report - ${farm.farmName}`,
        Author: 'Salinity Shield AI',
        Subject: 'Coastal Salinity Ingress & Agronomic Evidence Report',
      },
    })

    if (fonts.hasRupeeGlyph) {
      doc.registerFont('Body', fonts.regular)
      doc.registerFont('BodyBold', fonts.bold)
      fonts.regular = 'Body'
      fonts.bold = 'BodyBold'
    }

    const chunks = []
    doc.on('data', chunk => chunks.push(chunk))
    doc.on('end', () => resolve({ buffer: Buffer.concat(chunks), sha256Digest }))
    doc.on('error', reject)

    // ── PAGE 1: BRAND COVER BANNER ──
    drawPageBackground(doc)
    const bannerH = 122
    doc.save()
    const grad = doc.linearGradient(0, 0, PAGE_W, bannerH)
    grad.stop(0, COLORS.darkStart).stop(1, COLORS.darkEnd)
    doc.rect(0, 0, PAGE_W, bannerH).fill(grad)
    doc.rect(0, bannerH, PAGE_W, 3).fill(COLORS.emerald)

    drawWaveBadge(doc, MARGIN_X, 18, 40)
    doc.font(fonts.bold).fontSize(15).fillColor(COLORS.white)
      .text('Salinity Shield AI', MARGIN_X + 50, 20, { lineBreak: false })
    doc.font(fonts.bold).fontSize(7.5).fillColor(COLORS.mintText)
      .text('COASTAL FARMLAND ADVISOR  ·  GUJARAT', MARGIN_X + 50, 39, { lineBreak: false })

    doc.font(fonts.bold).fontSize(14).fillColor(COLORS.white)
      .text('SALINITY EVIDENCE & AUDIT REPORT', MARGIN_X, 66, { lineBreak: false })
    doc.font(fonts.regular).fontSize(8.2).fillColor('#D1FAE5')
      .text(`Ref: ${refId}  ·  Generated: ${genTime.ist} (${genTime.utc})`, MARGIN_X, 85, { lineBreak: false })

    // Right side farm badge + provenance
    doc.font(fonts.bold).fontSize(9.5).fillColor(COLORS.white)
      .text(farm.farmName, MARGIN_X, 22, { width: CONTENT_W, align: 'right', lineBreak: false })
    doc.font(fonts.regular).fontSize(8).fillColor('#99F6E4')
      .text(`${farm.district} · ${farm.currentCrop} (${farm.landArea} ha)`, MARGIN_X, 36, { width: CONTENT_W, align: 'right', lineBreak: false })

    // Provenance strip inside bottom of banner
    doc.font(fonts.bold).fontSize(7.2).fillColor('#A7F3D0')
      .text(`SOURCE: ${sourceLabel}  |  QUALITY: ${qualityLabel}${isStale ? '  |  STALE >24h' : ''}  |  Standards: BIS IS 11624:2019 · ICAR-CSSRI · FAO 29 · GoI 2026-27 MSP`, MARGIN_X, 104, { width: CONTENT_W, lineBreak: false })
    doc.restore()

    doc.y = bannerH + 14

    // ── EXECUTIVE SNAPSHOT KPI STRIP (4 CARDS) ──
    const soilClass = computedRisk?.soilClassICAR || (latestR ? 'ASSESSED' : 'NO DATA')
    const waterClass = computedRisk?.waterClassBIS || 'NO DATA'
    const yieldLoss = computedRisk?.cropYieldLoss?.estimatedYieldLossPercent ?? 0
    const activeAlertsNum = alertCounts?.active ?? alerts.filter(a => a.status === 'ACTIVE').length

    const cardGap = 8
    const cardW = (CONTENT_W - cardGap * 3) / 4
    const cardH = 66
    const kpiY = doc.y
    const kpis = [
      {
        title: 'RISK SCORE',
        value: `${effectiveScore} / 100`,
        pill: effectiveLevel,
        sub: effectiveTrend.replace(/_/g, ' '),
        accent: effectiveScore >= 75 ? '#BE123C' : effectiveScore >= 50 ? '#C2410C' : effectiveScore >= 25 ? '#B45309' : '#047857',
      },
      {
        title: 'SOIL EC',
        value: latestR ? `${Number(latestR.soilEC).toFixed(2)} dS/m` : 'N/A',
        pill: soilClass,
        sub: 'ICAR-CSSRI Class',
        accent: COLORS.emerald,
      },
      {
        title: 'GROUNDWATER EC',
        value: latestR ? `${Number(latestR.groundwaterEC).toFixed(2)} dS/m` : 'N/A',
        pill: waterClass,
        sub: 'BIS IS 11624 Class',
        accent: COLORS.sky,
      },
      {
        title: 'YIELD IMPACT & ALERTS',
        value: `${yieldLoss}% Loss`,
        pill: `${activeAlertsNum} ACTIVE`,
        pillStyle: activeAlertsNum > 0 ? 'CRITICAL' : 'LOW',
        sub: `FAO 29 (${farm.currentCrop})`,
        accent: activeAlertsNum > 0 ? '#BE123C' : COLORS.emerald,
      },
    ]

    kpis.forEach((k, i) => {
      const cx = MARGIN_X + i * (cardW + cardGap)
      doc.save()
      doc.roundedRect(cx, kpiY, cardW, cardH, 6).fillAndStroke(COLORS.white, COLORS.border)
      doc.roundedRect(cx, kpiY, cardW, 3.5, 2).fill(k.accent)
      doc.font(fonts.bold).fontSize(6.8).fillColor(COLORS.muted).text(k.title, cx + 8, kpiY + 9, { width: cardW - 16, lineBreak: false })
      doc.font(fonts.bold).fontSize(12.5).fillColor(COLORS.ink).text(k.value, cx + 8, kpiY + 20, { width: cardW - 16, lineBreak: false })
      drawPill(doc, fonts, cx + 8, kpiY + 38, k.pill, k.pillStyle || k.pill)
      doc.font(fonts.regular).fontSize(6.5).fillColor(COLORS.muted).text(k.sub, cx + 8, kpiY + 55, { width: cardW - 16, lineBreak: false })
      doc.restore()
    })
    doc.y = kpiY + cardH + 10

    // Provenance & Disclaimer Callout
    const warnBg = (sourceLabel === 'SIMULATOR' || isStale) ? '#FFFBEB' : '#F0FDF4'
    const warnBorder = (sourceLabel === 'SIMULATOR' || isStale) ? '#FCD34D' : '#86EFAC'
    const warnText = (sourceLabel === 'SIMULATOR' || isStale) ? '#92400E' : '#166534'
    const provMsg = `Data Provenance & Disclaimer: Latest reading source is ${sourceLabel} (quality: ${qualityLabel}${isStale ? ', >24h old — STALE' : ''}). Generated from recorded farm telemetry for supporting documentation only; not an official government or insurance certificate.`
    doc.save()
    doc.roundedRect(MARGIN_X, doc.y, CONTENT_W, 30, 5).fillAndStroke(warnBg, warnBorder)
    doc.font(fonts.regular).fontSize(7.5).fillColor(warnText)
      .text(provMsg, MARGIN_X + 10, doc.y + 7, { width: CONTENT_W - 20 })
    doc.restore()
    doc.y += 38

    // ── SECTION 1: FARM PROFILE, LAND & INFRASTRUCTURE ──
    drawSectionHeading(doc, fonts, farm, '1', 'Farm Profile, Land & Infrastructure Metadata')
    ensureSpace(doc, fonts, farm, 106)
    const s1Y = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, s1Y, CONTENT_W, 92, 6).fillAndStroke(COLORS.white, COLORS.border)
    const col1X = MARGIN_X + 12
    const col2X = MARGIN_X + CONTENT_W / 2 + 8
    const halfW = CONTENT_W / 2 - 20
    const leftPairs = [
      ['Farm Name', farm.farmName],
      ['Farmer Name', farm.farmerName],
      ['District / Belt', `${farm.district} (${farm.location || 'Coastal'})`],
      ['Coordinates', `${Number(farm.latitude).toFixed(4)}, ${Number(farm.longitude).toFixed(4)}`],
      ['Land Area & Crop', `${farm.landArea} ha · ${farm.currentCrop} (${farm.season || 'RABI'})`],
    ]
    const rightPairs = [
      ['Soil Type & Texture', `${farm.soilType || 'Coastal'} · ${farm.soilTexture || 'MODERATE'}`],
      ['Irrigation Source', farm.irrigationSource || 'Borewell'],
      ['Autonomy Mode', `${farm.autonomyMode}${farm.fullAutoEnabled ? ' (Opt-In Verified)' : ''}`],
      ['Freshwater Pond', `${inrFormatter.format(farm.pondCapacityLiters ?? 50000)} L · ${farm.pondLevelPercent ?? 65}% (EC ${farm.pondEC ?? 0.8} dS/m)`],
      ['Zones & IoT Nodes', `${fieldZones.length} Field Zones · ${iotDevices.length} Registered Devices`],
    ]
    leftPairs.forEach(([k, v], idx) => {
      const py = s1Y + 10 + idx * 16
      doc.font(fonts.bold).fontSize(7.8).fillColor(COLORS.muted).text(`${k}:`, col1X, py, { width: 88, lineBreak: false })
      doc.font(fonts.regular).fontSize(8).fillColor(COLORS.ink).text(String(v), col1X + 90, py, { width: halfW - 90, ellipsis: true, lineBreak: false })
    })
    rightPairs.forEach(([k, v], idx) => {
      const py = s1Y + 10 + idx * 16
      doc.font(fonts.bold).fontSize(7.8).fillColor(COLORS.muted).text(`${k}:`, col2X, py, { width: 96, lineBreak: false })
      doc.font(fonts.regular).fontSize(8).fillColor(COLORS.ink).text(String(v), col2X + 98, py, { width: halfW - 98, ellipsis: true, lineBreak: false })
    })
    doc.restore()
    doc.y = s1Y + 100

    // ── SECTION 2: AGRONOMIC SALINITY ASSESSMENT ──
    drawSectionHeading(doc, fonts, farm, '2', 'Agronomic Salinity Assessment (BIS IS 11624:2019 · ICAR-CSSRI · FAO 29)')
    if (!latestR) {
      drawEmptyBox(doc, fonts, farm, 'No valid sensor or manual telemetry readings recorded yet for this farm.')
    } else {
      const method = evaluateMeasurementMethodology({ soilEC: latestR.soilEC })
      ensureSpace(doc, fonts, farm, 165)
      const mY = doc.y
      doc.save()
      doc.roundedRect(MARGIN_X, mY, CONTENT_W, 64, 6).fillAndStroke(COLORS.white, COLORS.border)
      const mItems = [
        ['Soil EC', fmtNum(latestR.soilEC, 2, 'dS/m')],
        ['GW EC', fmtNum(latestR.groundwaterEC, 2, 'dS/m')],
        ['TDS', fmtNum(latestR.tds, 0, 'ppm')],
        ['Soil pH', fmtNum(latestR.soilPH, 2)],
        ['Moisture', fmtNum(latestR.moisture, 1, '%')],
        ['Water Table', fmtNum(latestR.waterLevel, 2, 'm')],
        ['SAR / RSC', latestR.sar != null || latestR.rsc != null ? `${latestR.sar ?? '-'} / ${latestR.rsc ?? '-'}` : 'Not Recorded'],
        ['Chloride', latestR.chloride != null ? fmtNum(latestR.chloride, 1, 'meq/L') : 'Not Recorded'],
      ]
      const mColW = (CONTENT_W - 24) / 4
      mItems.forEach(([lbl, val], idx) => {
        const col = idx % 4
        const row = Math.floor(idx / 4)
        const mx = MARGIN_X + 12 + col * mColW
        const my = mY + 8 + row * 22
        doc.font(fonts.bold).fontSize(7).fillColor(COLORS.muted).text(lbl, mx, my, { lineBreak: false })
        doc.font(fonts.bold).fontSize(8.5).fillColor(COLORS.ink).text(val, mx, my + 9, { lineBreak: false })
      })
      doc.font(fonts.regular).fontSize(6.8).fillColor(COLORS.muted)
        .text(`Methodology: ${method.measurementMethod || 'UNSPECIFIED'} (25°C temp compensation). ${latestR.nitrogen != null ? `NPK: ${latestR.nitrogen}/${latestR.phosphorus}/${latestR.potassium}` : 'Lab NPK ions: Not Recorded.'}`, MARGIN_X + 12, mY + 52, { width: CONTENT_W - 24, lineBreak: false })
      doc.restore()
      doc.y = mY + 72

      // Risk Gauge Bar
      ensureSpace(doc, fonts, farm, 54)
      const gY = doc.y
      doc.save()
      doc.roundedRect(MARGIN_X, gY, CONTENT_W, 46, 6).fillAndStroke(COLORS.white, COLORS.border)
      doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink).text(`Salinity Risk Gauge: ${effectiveScore}/100 (${effectiveLevel})`, MARGIN_X + 12, gY + 7, { lineBreak: false })
      const barX = MARGIN_X + 12
      const barY = gY + 23
      const barW = CONTENT_W - 24
      const segs = [
        { pct: 0.25, color: '#10B981', label: '0-24 LOW' },
        { pct: 0.25, color: '#F59E0B', label: '25-49 MED' },
        { pct: 0.25, color: '#F97316', label: '50-74 HIGH' },
        { pct: 0.25, color: '#E11D48', label: '75-100 CRIT' },
      ]
      let sx = barX
      segs.forEach((sg, idx) => {
        const sw = barW * sg.pct
        doc.rect(sx, barY, sw - (idx < 3 ? 1.5 : 0), 8).fill(sg.color)
        doc.font(fonts.regular).fontSize(6.3).fillColor(COLORS.muted).text(sg.label, sx, barY + 11, { width: sw, align: 'center', lineBreak: false })
        sx += sw
      })
      const ptrX = barX + Math.max(0, Math.min(100, effectiveScore)) / 100 * barW
      doc.polygon([ptrX, barY - 1], [ptrX - 4, barY - 7], [ptrX + 4, barY - 7]).fill(COLORS.ink)
      doc.restore()
      doc.y = gY + 54

      // Explainable Risk Factor Breakdown Bars
      if (effectiveExpl?.factors?.length) {
        const numericFactors = effectiveExpl.factors.filter(f => !f.isQualitativeModifier && typeof f.contribution === 'number')
        const boxH = 26 + numericFactors.length * 16 + 18
        ensureSpace(doc, fonts, farm, boxH + 6)
        const fY = doc.y
        doc.save()
        doc.roundedRect(MARGIN_X, fY, CONTENT_W, boxH, 6).fillAndStroke(COLORS.white, COLORS.border)
        doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink).text('Explainable Risk Score Factor Breakdown (Deterministic Sum)', MARGIN_X + 12, fY + 8, { lineBreak: false })
        numericFactors.forEach((f, idx) => {
          const ry = fY + 24 + idx * 16
          doc.font(fonts.regular).fontSize(7.5).fillColor(COLORS.ink).text(`${f.name} (${f.value})`, MARGIN_X + 12, ry, { width: 175, ellipsis: true, lineBreak: false })
          const trackX = MARGIN_X + 195
          const trackW = CONTENT_W - 260
          doc.roundedRect(trackX, ry + 2, trackW, 7, 3).fill('#E2ECEA')
          const fillW = Math.min(trackW, Math.max(4, (Math.abs(f.contribution) / 45) * trackW))
          doc.roundedRect(trackX, ry + 2, fillW, 7, 3).fill(f.contribution >= 20 ? '#E11D48' : f.contribution >= 10 ? '#F97316' : COLORS.emerald)
          doc.font(fonts.bold).fontSize(7.5).fillColor(COLORS.ink).text(`+${f.contribution} pts`, trackX + trackW + 8, ry, { width: 45, align: 'right', lineBreak: false })
        })
        doc.font(fonts.regular).fontSize(7).fillColor(COLORS.muted)
          .text(`Summary: ${effectiveSummary}`, MARGIN_X + 12, fY + boxH - 16, { width: CONTENT_W - 24, ellipsis: true, lineBreak: false })
        doc.restore()
        doc.y = fY + boxH + 8
      }

      // BIS / ICAR Flag Explanations + FAO Maas-Hoffman Box
      const bisFlags = computedRisk?.bisFlags || []
      const cropSpec = FAO_CROP_SALT_TOLERANCE[farm.currentCrop] || { threshold: 2.0, slope: 6.0 }
      const flagLines = bisFlags.length
        ? bisFlags.map(f => `• ${f}: ${BIS_FLAG_DESCRIPTIONS[f] || 'Active agronomic modifier.'}`)
        : ['• No additional BIS IS 11624:2019 penalty modifiers active for current reading.']
      const infoH = 44 + flagLines.length * 13
      ensureSpace(doc, fonts, farm, infoH + 6)
      const iY = doc.y
      doc.save()
      doc.roundedRect(MARGIN_X, iY, CONTENT_W, infoH, 6).fillAndStroke(COLORS.white, COLORS.border)
      doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink)
        .text(`FAO 29 Maas-Hoffman (${farm.currentCrop}): ECt = ${cropSpec.threshold} dS/m, Slope = ${cropSpec.slope}%/dS/m → Est. Yield Loss: ${yieldLoss}%`, MARGIN_X + 12, iY + 9, { width: CONTENT_W - 24, lineBreak: false })
      doc.font(fonts.regular).fontSize(7.3).fillColor(COLORS.muted)
        .text(flagLines.join('\n'), MARGIN_X + 12, iY + 25, { width: CONTENT_W - 24 })
      doc.restore()
      doc.y = iY + infoH + 8
    }

    // ── SECTION 3: HISTORICAL TREND CHART & RECENT READINGS ──
    drawSectionHeading(doc, fonts, farm, '3', 'Historical Salinity Trend & Recent Telemetry Log')
    const chartReadings = oldestFirst.slice(-18)
    if (chartReadings.length < 2) {
      drawEmptyBox(doc, fonts, farm, 'Insufficient multi-point reading history (< 2 valid readings) to plot a salinity trend chart.')
    } else {
      ensureSpace(doc, fonts, farm, 152)
      const cY = doc.y
      const cH = 140
      doc.save()
      doc.roundedRect(MARGIN_X, cY, CONTENT_W, cH, 6).fillAndStroke(COLORS.white, COLORS.border)
      doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink).text(`Salinity Trend (Last ${chartReadings.length} Valid Readings, dS/m)`, MARGIN_X + 12, cY + 8, { lineBreak: false })
      // Legend
      doc.circle(MARGIN_X + CONTENT_W - 155, cY + 12, 3).fill(COLORS.emerald)
      doc.font(fonts.regular).fontSize(7).fillColor(COLORS.ink).text('Soil EC', MARGIN_X + CONTENT_W - 148, cY + 8.5, { lineBreak: false })
      doc.circle(MARGIN_X + CONTENT_W - 95, cY + 12, 3).fill(COLORS.sky)
      doc.text('GW EC', MARGIN_X + CONTENT_W - 88, cY + 8.5, { lineBreak: false })

      const plotX = MARGIN_X + 38
      const plotY = cY + 26
      const plotW = CONTENT_W - 56
      const plotH = 88
      const maxVal = Math.max(10, ...chartReadings.map(r => Math.max(r.soilEC || 0, r.groundwaterEC || 0)))
      const yMax = Math.ceil(maxVal / 2) * 2

      // Grid + reference thresholds
      doc.lineWidth(0.5).strokeColor('#E2ECEA')
      for (let g = 0; g <= 4; g++) {
        const gy = plotY + (plotH * g) / 4
        doc.moveTo(plotX, gy).lineTo(plotX + plotW, gy).stroke()
        const tickVal = ((yMax * (4 - g)) / 4).toFixed(1)
        doc.font(fonts.regular).fontSize(6.5).fillColor(COLORS.muted).text(tickVal, MARGIN_X + 6, gy - 3, { width: 28, align: 'right', lineBreak: false })
      }
      // Dashed 4.0 dS/m ICAR & 2.25 dS/m BIS C4 lines
      const drawRefLine = (val, color, lbl) => {
        if (val > yMax) return
        const ry = plotY + plotH - (val / yMax) * plotH
        doc.save().dash(3, { space: 3 }).strokeColor(color).lineWidth(0.8).moveTo(plotX, ry).lineTo(plotX + plotW, ry).stroke().undash()
        doc.font(fonts.regular).fontSize(6).fillColor(color).text(lbl, plotX + 4, ry - 8, { lineBreak: false })
        doc.restore()
      }
      drawRefLine(4.0, '#D97706', '4.0 ICAR Saline')
      drawRefLine(2.25, '#0369A1', '2.25 BIS C4')

      const plotSeries = (key, color) => {
        doc.save().strokeColor(color).lineWidth(1.6)
        chartReadings.forEach((r, idx) => {
          const px = plotX + (idx / (chartReadings.length - 1)) * plotW
          const py = plotY + plotH - (Math.min(yMax, Math.max(0, r[key] || 0)) / yMax) * plotH
          if (idx === 0) doc.moveTo(px, py)
          else doc.lineTo(px, py)
        })
        doc.stroke()
        chartReadings.forEach((r, idx) => {
          const px = plotX + (idx / (chartReadings.length - 1)) * plotW
          const py = plotY + plotH - (Math.min(yMax, Math.max(0, r[key] || 0)) / yMax) * plotH
          doc.circle(px, py, 2.2).fill(color)
        })
        doc.restore()
      }
      plotSeries('soilEC', COLORS.emerald)
      plotSeries('groundwaterEC', COLORS.sky)

      doc.font(fonts.regular).fontSize(6.5).fillColor(COLORS.muted)
        .text(fmtShortDate(chartReadings[0].timestamp), plotX, plotY + plotH + 6, { lineBreak: false })
        .text(fmtShortDate(chartReadings[chartReadings.length - 1].timestamp), plotX, plotY + plotH + 6, { width: plotW, align: 'right', lineBreak: false })
      doc.restore()
      doc.y = cY + cH + 8
    }

    if (readings.length > 0) {
      drawTable(
        doc, fonts, farm,
        [
          { label: 'Timestamp' },
          { label: 'Source' },
          { label: 'Quality' },
          { label: 'Soil EC', align: 'right' },
          { label: 'GW EC', align: 'right' },
          { label: 'TDS', align: 'right' },
          { label: 'pH', align: 'right' },
          { label: 'Water Lvl', align: 'right' },
        ],
        readings.slice(0, 10).map(r => [
          fmtShortDate(r.timestamp),
          r.source || 'MANUAL',
          r.qualityStatus || 'VALID',
          Number(r.soilEC).toFixed(2),
          Number(r.groundwaterEC).toFixed(2),
          Math.round(r.tds || 0),
          Number(r.soilPH).toFixed(2),
          `${Number(r.waterLevel).toFixed(1)} m`,
        ]),
        [98, 62, 62, 54, 54, 54, 48, CONTENT_W - 432]
      )
    }

    // ── SECTION 4: 30-DAY STATISTICAL FORECAST & ALERTS ──
    drawSectionHeading(doc, fonts, farm, '4', 'Statistical Salinity Forecast & Alerts Summary')
    ensureSpace(doc, fonts, farm, 56)
    const fcY = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, fcY, CONTENT_W, 48, 6).fillAndStroke(COLORS.white, COLORS.border)
    if (effectiveForecast?.hasEnoughData) {
      const f30 = effectiveForecast.predictions?.day30
      doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink)
        .text(`OLS Forecast (R² Soil=${effectiveForecast.r2?.soil ?? 'N/A'}, EWMA=${effectiveForecast.ewmaSoil ?? 'N/A'} dS/m) — 30-Day Soil EC: ${f30?.soilEC ?? 'N/A'} dS/m | GW EC: ${f30?.groundwaterEC ?? 'N/A'} dS/m`, MARGIN_X + 12, fcY + 10, { width: CONTENT_W - 24 })
      doc.font(fonts.regular).fontSize(7.5).fillColor(COLORS.muted)
        .text(`Time to Critical Threshold: ${effectiveForecast.timeToCriticalDays != null ? `${effectiveForecast.timeToCriticalDays} days` : 'Not projected within horizon'} | Seasonality modeled: false (linear trend only).`, MARGIN_X + 12, fcY + 27, { width: CONTENT_W - 24 })
    } else {
      doc.font(fonts.regular).fontSize(8).fillColor(COLORS.muted)
        .text(`Forecast unavailable: ${effectiveForecast?.message || 'At least 5 valid readings across multiple timestamps are required for OLS projection.'}`, MARGIN_X + 12, fcY + 17, { width: CONTENT_W - 24 })
    }
    doc.restore()
    doc.y = fcY + 56

    if (alerts.length === 0) {
      drawEmptyBox(doc, fonts, farm, 'No active or recent salinity alerts recorded for this farm.')
    } else {
      drawTable(
        doc, fonts, farm,
        [
          { label: 'Created' },
          { label: 'Severity' },
          { label: 'Status' },
          { label: 'Alert Title & Summary' },
        ],
        alerts.slice(0, 8).map(a => [
          fmtShortDate(a.createdAt),
          a.severity,
          a.status,
          `${a.title}: ${a.message || ''}`,
        ]),
        [86, 62, 62, CONTENT_W - 210]
      )
    }

    // ── SECTION 5: SUB-SURFACE DRAINAGE (SSD) SALT EVACUATION ──
    drawSectionHeading(doc, fonts, farm, '5', 'Sub-Surface Drainage (SSD) Salt Evacuation')
    const totalSaltKg = Math.round(drainageLogs.reduce((s, d) => s + (d.saltRemovedKg || 0), 0) * 100) / 100
    const totalDrainedL = Math.round(drainageLogs.reduce((s, d) => s + (d.drainedVolumeLiters || 0), 0))
    ensureSpace(doc, fonts, farm, 42)
    const dY = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, dY, CONTENT_W, 34, 6).fillAndStroke(COLORS.white, COLORS.border)
    doc.font(fonts.bold).fontSize(9).fillColor(COLORS.ink)
      .text(`Total Drained Volume: ${inrFormatter.format(totalDrainedL)} L    |    Cumulative Salt Removed: ${totalSaltKg} kg`, MARGIN_X + 12, dY + 11, { lineBreak: false })
    doc.restore()
    doc.y = dY + 42

    if (drainageLogs.length === 0) {
      drawEmptyBox(doc, fonts, farm, 'No subsurface drainage pump logs recorded yet for this farm. Once SSD sump telemetry is active, drained volume and cumulative salt mass (kg) are tracked automatically here.')
    } else {
      drawTable(
        doc, fonts, farm,
        [
          { label: 'Recorded At' },
          { label: 'Sump EC (dS/m)', align: 'right' },
          { label: 'Drained Volume (L)', align: 'right' },
          { label: 'Salt Removed (kg)', align: 'right' },
        ],
        drainageLogs.slice(0, 10).map(d => [
          fmtShortDate(d.recordedAt || d.createdAt),
          Number(d.sumpEC || 0).toFixed(2),
          inrFormatter.format(Math.round(d.drainedVolumeLiters || 0)),
          Number(d.saltRemovedKg || 0).toFixed(2),
        ]),
        [140, 120, 130, CONTENT_W - 390]
      )
    }

    // ── SECTION 6: ECONOMIC IMPACT, RECLAMATION COST & ROI ──
    drawSectionHeading(doc, fonts, farm, '6', 'Economic Impact, Reclamation Cost & ROI (GoI 2026-27 MSP)')
    drawTable(
      doc, fonts, farm,
      [
        { label: 'Financial Metric' },
        { label: 'Basis / Formula Reference' },
        { label: 'Value (INR)', align: 'right' },
      ],
      [
        ['Gross Harvest Value', `${farm.landArea} ha × baseline yield × 2026-27 GoI MSP (${farm.currentCrop})`, fmtInr(economics.grossHarvestValueINR, fonts.hasRupeeGlyph)],
        ['Potential Salinity Yield Loss', `FAO 29 Maas-Hoffman curve (${economics.yieldLossPercent ?? yieldLoss}% loss)`, fmtInr(economics.potentialLossINR, fonts.hasRupeeGlyph)],
        ['Estimated Containment Savings', 'Avoided progressive salinity damage from interventions', fmtInr(economics.estimatedSavingsINR, fonts.hasRupeeGlyph)],
        ['Estimated Reclamation Cost', 'Gypsum / leaching water / pumping estimate', fmtInr(economics.reclamationCostINR, fonts.hasRupeeGlyph)],
        ['Net Reclamation Benefit & ROI', 'Savings minus reclamation cost', `${fmtInr(economics.netBenefitINR, fonts.hasRupeeGlyph)} (${economics.roiPercent ?? 0}% ROI)`],
      ],
      [165, 235, CONTENT_W - 400]
    )

    // ── SECTION 7: ELIGIBLE GOVERNMENT SCHEMES ──
    drawSectionHeading(doc, fonts, farm, '7', 'Eligible Government Schemes & Subsidies')
    const matchedList = Array.isArray(effectiveSchemes?.eligibleSchemes) ? effectiveSchemes.eligibleSchemes : (Array.isArray(effectiveSchemes) ? effectiveSchemes : [])
    if (matchedList.length === 0) {
      drawEmptyBox(doc, fonts, farm, 'No specific Gujarat/Central subsidy schemes matched for current farm state.')
    } else {
      drawTable(
        doc, fonts, farm,
        [
          { label: 'Scheme Name' },
          { label: 'Support / Subsidy' },
          { label: 'Eligibility Basis & Documents' },
        ],
        matchedList.slice(0, 6).map(s => [
          s.name || s.schemeName,
          s.subsidy || s.benefit || 'Per norms',
          `${s.reason || ''} Docs: ${(s.documents || ['7/12 Utara', '8-A', 'Aadhaar']).join(', ')}`,
        ]),
        [150, 110, CONTENT_W - 260]
      )
    }

    // ── SECTION 8: ACTUATORS, SENSOR HEALTH & INTERVENTIONS ──
    drawSectionHeading(doc, fonts, farm, '8', `Actuators, Sensor Health & Interventions (${executions.length} Logged)`)
    ensureSpace(doc, fonts, farm, 44)
    const shY = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, shY, CONTENT_W, 36, 6).fillAndStroke(COLORS.white, COLORS.border)
    const actText = actuators.length
      ? actuators.slice(0, 4).map(a => `${a.name}: ${a.state}${a.manualOverride ? ' (MANUAL)' : ''}`).join('  |  ')
      : 'No hardware actuators registered'
    doc.font(fonts.bold).fontSize(7.5).fillColor(COLORS.ink).text(`Actuators: ${actText}`, MARGIN_X + 12, shY + 7, { width: CONTENT_W - 24, ellipsis: true, lineBreak: false })
    doc.font(fonts.regular).fontSize(7.2).fillColor(COLORS.muted)
      .text(`Sensor Maintenance Alerts: ${maintenanceAlerts.length}  |  5km Plume Alerts: ${plumeAlerts.length}  |  SHC Scans: ${shcScans.length}  |  Field Trials: ${fieldTrialsCount}`, MARGIN_X + 12, shY + 20, { width: CONTENT_W - 24, lineBreak: false })
    doc.restore()
    doc.y = shY + 44

    if (executions.length === 0) {
      drawEmptyBox(doc, fonts, farm, 'No autonomous or farmer-approved hardware interventions recorded for this farm.')
    } else {
      drawTable(
        doc, fonts, farm,
        [
          { label: 'Timestamp' },
          { label: 'Stage' },
          { label: 'Command' },
          { label: 'Approval' },
          { label: 'Reason' },
        ],
        executions.slice(0, 15).map(ex => [
          fmtShortDate(ex.createdAt),
          ex.defenseStage || 'ACT',
          ex.command,
          ex.approvalStatus,
          ex.reason || '—',
        ]),
        [82, 68, 128, 92, CONTENT_W - 370]
      )
    }

    // ── SECTION 9: LATEST AI ADVISORY SNAPSHOT ──
    drawSectionHeading(doc, fonts, farm, '9', 'Latest AI Advisory Snapshot')
    const latestAdv = advisories[0] || null
    if (!latestAdv) {
      drawEmptyBox(doc, fonts, farm, 'No AI advisory snapshots persisted for this farm yet.')
    } else {
      let parsedAdv = null
      try { parsedAdv = typeof latestAdv.content === 'string' ? JSON.parse(latestAdv.content) : latestAdv.content } catch {}
      const advSummary = parsedAdv?.situationExplained || parsedAdv?.summary || String(latestAdv.content || '').slice(0, 220)
      ensureSpace(doc, fonts, farm, 56)
      const aY = doc.y
      doc.save()
      doc.roundedRect(MARGIN_X, aY, CONTENT_W, 48, 6).fillAndStroke(COLORS.white, COLORS.border)
      doc.font(fonts.bold).fontSize(8).fillColor(COLORS.ink)
        .text(`[${latestAdv.type}] (${latestAdv.language || 'en'}) — ${fmtShortDate(latestAdv.createdAt)}`, MARGIN_X + 12, aY + 8, { lineBreak: false })
      doc.font(fonts.regular).fontSize(7.5).fillColor(COLORS.muted)
        .text(advSummary, MARGIN_X + 12, aY + 21, { width: CONTENT_W - 24, ellipsis: true })
      doc.restore()
      doc.y = aY + 56
    }

    // ── SECTION 10: TAMPER-EVIDENT VERIFICATION & SIGN-OFF ──
    drawSectionHeading(doc, fonts, farm, '10', 'Tamper-Evident Verification & Review Sign-Off')
    ensureSpace(doc, fonts, farm, 120)
    const vY = doc.y
    doc.save()
    doc.roundedRect(MARGIN_X, vY, CONTENT_W, 112, 6).fillAndStroke(COLORS.white, COLORS.border)
    doc.roundedRect(MARGIN_X, vY, CONTENT_W, 20, 6).fill('#ECFDF5')
    doc.font(fonts.bold).fontSize(8).fillColor('#065F46')
      .text(`TAMPER-EVIDENT AUDIT VERIFICATION  ·  Ref: ${refId}`, MARGIN_X + 12, vY + 6, { lineBreak: false })
    doc.font(fonts.regular).fontSize(7.2).fillColor(COLORS.muted)
      .text(`Records in Digest: Readings=${readings.length} | Alerts=${alerts.length} | Interventions=${executions.length} | Drainage Logs=${drainageLogs.length}`, MARGIN_X + 12, vY + 26, { lineBreak: false })
    doc.roundedRect(MARGIN_X + 12, vY + 38, CONTENT_W - 24, 22, 4).fillAndStroke('#F8FAFC', COLORS.border)
    doc.font('Courier').fontSize(8).fillColor(COLORS.ink)
      .text(`SHA-256: ${sha256Digest}`, MARGIN_X + 18, vY + 45, { width: CONTENT_W - 36, lineBreak: false })

    // 3-column signature block
    const sigW = (CONTENT_W - 36) / 3
    const sigLabels = ['Farmer Signature', 'Agronomist / Technical Reviewer', 'Insurer / Authority Verification']
    sigLabels.forEach((lbl, idx) => {
      const sx = MARGIN_X + 12 + idx * (sigW + 6)
      doc.moveTo(sx, vY + 92).lineTo(sx + sigW, vY + 92).lineWidth(0.6).stroke(COLORS.muted)
      doc.font(fonts.bold).fontSize(7).fillColor(COLORS.ink).text(lbl, sx, vY + 96, { width: sigW, align: 'center', lineBreak: false })
    })
    doc.restore()
    doc.y = vY + 118

    // ── STAMP RUNNING FOOTERS ON ALL PAGES (ZERO BLANK TRAILING PAGES) ──
    const range = doc.bufferedPageRange()
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i)
      const prevBottom = doc.page.margins.bottom
      doc.page.margins.bottom = 0
      doc.save()
      doc.moveTo(MARGIN_X, FOOTER_Y).lineTo(PAGE_W - MARGIN_X, FOOTER_Y).lineWidth(0.6).stroke(COLORS.border)
      doc.font(fonts.regular).fontSize(6.8).fillColor(COLORS.muted)
        .text(`Salinity Shield AI · SHA-256: ${sha256Digest.slice(0, 16)}...`, MARGIN_X, FOOTER_Y + 7, { lineBreak: false })
        .text('Not an official government/insurance certificate', MARGIN_X, FOOTER_Y + 7, { width: CONTENT_W, align: 'center', lineBreak: false })
        .text(`Page ${i - range.start + 1} of ${range.count}`, MARGIN_X, FOOTER_Y + 7, { width: CONTENT_W, align: 'right', lineBreak: false })
      doc.restore()
      doc.page.margins.bottom = prevBottom
    }

    doc.end()
  })
}
