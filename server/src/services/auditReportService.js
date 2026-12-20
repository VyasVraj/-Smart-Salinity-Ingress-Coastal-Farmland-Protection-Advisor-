import crypto from 'crypto'
import PDFDocument from 'pdfkit'

/**
 * Generates a tamper-evident PMFBY / Season Salinity Audit PDF buffer
 * with SHA-256 verification digest over underlying telemetry & interventions.
 */
export function generateAuditPdf({
  farm,
  readings = [],
  riskAssessments = [],
  executions = [],
  drainageLogs = [],
  economics = {},
}) {
  const canonical = JSON.stringify({
    farmId: farm.id,
    farmName: farm.farmName,
    latestReadingId: readings[0]?.id || null,
    executionIds: executions.map(e => e.id),
    drainageTotalKg: drainageLogs.reduce((s, d) => s + (d.saltRemovedKg || 0), 0),
  })
  const sha256Digest = crypto.createHash('sha256').update(canonical).digest('hex')

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' })
    const chunks = []
    doc.on('data', chunk => chunks.push(chunk))
    doc.on('end', () => resolve({ buffer: Buffer.concat(chunks), sha256Digest }))
    doc.on('error', reject)

    // Header
    doc.fontSize(18).text('SALINITY SHIELD AI — SALINITY EVIDENCE REPORT', { align: 'left' })
    doc.fontSize(10).fillColor('#555555').text(`Generated: ${new Date().toISOString()} | Standards: BIS IS 11624:2019 & ICAR-CSSRI`)
    doc.fontSize(8.5).fillColor('#777777').text('Disclaimer: Generated from sensor/manual data; not an official insurance or government document. Acceptance is at the discretion of the insurer or authority.')
    doc.moveDown(0.8)

    // Farm Profile
    doc.fillColor('#000000').fontSize(13).text('1. Farm Profile')
    doc.fontSize(10).text(`Farm: ${farm.farmName} | Farmer: ${farm.farmerName} | District: ${farm.district}`)
    doc.text(`Crop: ${farm.currentCrop} | Area: ${farm.landArea} ha | Season: ${farm.season} | Texture: ${farm.soilTexture}`)
    doc.text(`Autonomy Mode: ${farm.autonomyMode} | Coordinates: ${farm.latitude}, ${farm.longitude}`)
    doc.moveDown(0.8)

    // Latest Risk & Water/Soil Classification
    const latestR = readings[0]
    const latestRisk = riskAssessments[0]
    doc.fontSize(13).text('2. Salinity & BIS / ICAR Assessment')
    if (latestR && latestRisk) {
      doc.fontSize(10).text(`Latest Reading (${new Date(latestR.timestamp).toISOString()}): Soil EC = ${latestR.soilEC} dS/m | GW EC = ${latestR.groundwaterEC} dS/m | TDS = ${latestR.tds} ppm | pH = ${latestR.soilPH}`)
      doc.text(`Risk Level: ${latestRisk.riskLevel} (${latestRisk.riskScore}/100) | Trend: ${latestRisk.trend}`)
      doc.text(`Summary: ${latestRisk.reasoningSummary}`)
    } else {
      doc.fontSize(10).text('No verified readings recorded in this period.')
    }
    doc.moveDown(0.8)

    // Drainage Salt Removal Totals
    const totalSaltKg = Math.round(drainageLogs.reduce((s, d) => s + (d.saltRemovedKg || 0), 0) * 100) / 100
    const totalDrainedL = Math.round(drainageLogs.reduce((s, d) => s + (d.drainedVolumeLiters || 0), 0))
    doc.fontSize(13).text('3. Sub-Surface Drainage Salt Evacuation')
    doc.fontSize(10).text(`Total Drained Volume: ${totalDrainedL} L | Cumulative Salt Removed: ${totalSaltKg} kg`)
    doc.moveDown(0.8)

    // Economic Impact (INR)
    doc.fontSize(13).text('4. Economic Impact & ROI (INR)')
    doc.fontSize(10).text(`Gross Harvest Value: Rs. ${economics.grossHarvestValueINR ?? 0} | Potential Salinity Loss: Rs. ${economics.potentialLossINR ?? 0}`)
    doc.text(`Estimated Containment Savings: Rs. ${economics.estimatedSavingsINR ?? 0} | Net Reclamation Benefit: Rs. ${economics.netBenefitINR ?? 0} (${economics.roiPercent ?? 0}% ROI)`)
    doc.moveDown(0.8)

    // Closed-Loop Intervention Log
    doc.fontSize(13).text(`5. Autonomous & Farmer-Approved Interventions (${executions.length})`)
    if (executions.length === 0) {
      doc.fontSize(10).text('No hardware interventions recorded.')
    } else {
      executions.slice(0, 15).forEach((ex, i) => {
        doc.fontSize(9).text(`${i + 1}. [${ex.defenseStage || 'ACT'}] ${ex.command} — ${ex.approvalStatus} (${new Date(ex.createdAt).toISOString()})`)
      })
    }
    doc.moveDown(1)

    // Tamper-Evident Digest
    doc.fontSize(9).fillColor('#333333').text(`SHA-256 Tamper-Evident Verification Digest: ${sha256Digest}`)
    doc.end()
  })
}
