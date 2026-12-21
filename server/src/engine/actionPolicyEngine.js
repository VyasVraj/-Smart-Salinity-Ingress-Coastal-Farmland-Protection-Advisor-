/**
 * Salinity Shield AI — Deterministic 3-Stage Defense & 7-Condition Action Policy Engine
 *
 * Enforces strict command allowlists, 3-stage defense (CONTAIN -> EVACUATE -> RECOVER -> PREEMPT -> SAFETY_FAULT),
 * conjunctive blending math, leaching requirement, and hardware safety interlocks.
 * LLMs NEVER generate raw hardware commands; they only explain proposals emitted here.
 */

export const ALLOWED_COMMANDS = [
  'CUT_PUMP_RELAY_DRY_RUN',
  'LOCK_ZONE_VALVES',
  'STOP_BOREWELL_PUMP',
  'CLOSE_INTAKE_SLUICE_VALVE',
  'PRECLOSE_INTAKE_SLUICE_VALVE',
  'CLOSE_COASTAL_EDGE_VALVES',
  'SWITCH_INTAKE_TO_FRESHWATER_POND',
  'OPEN_SSD_DRAINAGE_GATE',
  'OPEN_DRAINAGE_GATE',
  'START_SSD_SUMP_PUMP',
  'BLOCK_ZONE_IRRIGATION',
  'OPEN_FRESHWATER_LEACHING_VALVE',
  'START_FRESHWATER_LEACHING',
  'OPEN_AFFECTED_ZONE_VALVE',
  'ENGAGE_GYPSUM_BYPASS_VALVE',
  'SET_BLENDING_MIXER_VALVE',
  'PAUSE_SCHEDULED_LEACHING',
  'OPEN_RAINWATER_INLET_GATE',
  'TRIGGER_COOLING_FLUSH',
]

export const COMMAND_TARGET_ACTUATOR = {
  CUT_PUMP_RELAY_DRY_RUN:            { type: 'BOREWELL_PUMP',         nextState: 'OFF' },
  STOP_BOREWELL_PUMP:                { type: 'BOREWELL_PUMP',         nextState: 'OFF' },
  LOCK_ZONE_VALVES:                  { type: 'ZONE_SOLENOID_VALVE',   nextState: 'CLOSED' },
  CLOSE_INTAKE_SLUICE_VALVE:         { type: 'INTAKE_SLUICE_VALVE',   nextState: 'CLOSED' },
  PRECLOSE_INTAKE_SLUICE_VALVE:      { type: 'INTAKE_SLUICE_VALVE',   nextState: 'CLOSED' },
  CLOSE_COASTAL_EDGE_VALVES:         { type: 'ZONE_SOLENOID_VALVE',   nextState: 'CLOSED' },
  SWITCH_INTAKE_TO_FRESHWATER_POND:  { type: 'FRESHWATER_POND_VALVE', nextState: 'OPEN' },
  OPEN_SSD_DRAINAGE_GATE:            { type: 'SSD_DRAINAGE_GATE',     nextState: 'OPEN' },
  OPEN_DRAINAGE_GATE:                { type: 'DRAINAGE_GATE',         nextState: 'OPEN' },
  START_SSD_SUMP_PUMP:               { type: 'SSD_SUMP_PUMP',         nextState: 'ON' },
  BLOCK_ZONE_IRRIGATION:             { type: 'ZONE_SOLENOID_VALVE',   nextState: 'CLOSED' },
  OPEN_FRESHWATER_LEACHING_VALVE:    { type: 'LEACHING_VALVE',        nextState: 'OPEN' },
  START_FRESHWATER_LEACHING:         { type: 'LEACHING_VALVE',        nextState: 'OPEN' },
  OPEN_AFFECTED_ZONE_VALVE:          { type: 'ZONE_SOLENOID_VALVE',   nextState: 'OPEN' },
  ENGAGE_GYPSUM_BYPASS_VALVE:        { type: 'GYPSUM_BYPASS_VALVE',   nextState: 'OPEN' },
  SET_BLENDING_MIXER_VALVE:          { type: 'BLENDING_MIXER_VALVE',  nextState: 'OPEN' },
  PAUSE_SCHEDULED_LEACHING:          { type: 'LEACHING_VALVE',        nextState: 'CLOSED' },
  OPEN_RAINWATER_INLET_GATE:         { type: 'RAINWATER_INLET_GATE',  nextState: 'OPEN' },
  TRIGGER_COOLING_FLUSH:             { type: 'FRESHWATER_POND_VALVE', nextState: 'OPEN' },
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

/**
 * Deterministic Leaching Requirement (LR = ECiw / (5 * ECe - ECiw)) clamped [0.05, 0.50]
 */
export function computeLeachingRequirement(soilEC, pondEC = 0.8) {
  const denom = 5 * soilEC - pondEC
  if (denom <= 0) return 0.5
  return Math.round(clamp(pondEC / denom, 0.05, 0.5) * 1000) / 1000
}

/**
 * Deterministic Conjunctive Blending Fraction:
 * freshFraction = clamp((gwEC - targetEC) / (gwEC - pondEC), 0.1, 0.9)
 */
export function computeBlendingFraction(gwEC, pondEC = 0.8, targetEC = 1.5) {
  const denom = gwEC - pondEC
  if (denom <= 0) return 0.5
  return Math.round(clamp((gwEC - targetEC) / denom, 0.1, 0.9) * 100) / 100
}

function matchesOperator(val, op, threshold) {
  if (typeof val !== 'number' || Number.isNaN(val)) return false
  if (op === 'GT') return val > threshold
  if (op === 'GTE') return val >= threshold
  if (op === 'LT') return val < threshold
  if (op === 'LTE') return val <= threshold
  return false
}

/**
 * Evaluate deterministic actuation proposals across the 7-Condition Matrix + Weather Pre-Emption + Custom Rules.
 */
export function evaluateAutonomousActions({
  farm = {},
  reading,
  riskResult,
  actuators = [],
  recentReadings = [],
  weatherContext = null,
  customRules = [],
  emergencyStop = false,
}) {
  const proposals = []
  const blocked = []

  if (emergencyStop) {
    const activeActuators = actuators.filter(a => a.state === 'ON' || a.state === 'OPEN')
    for (const act of activeActuators) {
      const isPump = act.type.includes('PUMP')
      proposals.push({
        priority: -1,
        defenseStage: 'SAFETY_FAULT',
        command: isPump ? 'STOP_BOREWELL_PUMP' : 'CLOSE_INTAKE_SLUICE_VALVE',
        actuator: act,
        nextState: isPump ? 'OFF' : 'CLOSED',
        reason: 'EMERGENCY_STOP activated — immediate fail-safe shutdown of all active actuators.',
      })
    }
    return { proposals, blocked, metrics: { emergencyStop: true } }
  }

  if (!reading || !riskResult) return { proposals, blocked, metrics: {} }

  const findActuator = (type) => actuators.find(a => a.type === type)
  const pump = findActuator('BOREWELL_PUMP')
  const sluice = findActuator('INTAKE_SLUICE_VALVE')
  const coastalValve = actuators.find(a => a.type === 'ZONE_SOLENOID_VALVE' && /coastal/i.test(a.name)) || findActuator('ZONE_SOLENOID_VALVE')
  const zoneValve = actuators.find(a => a.type === 'ZONE_SOLENOID_VALVE' && !/coastal/i.test(a.name)) || coastalValve
  const ssdGate = findActuator('SSD_DRAINAGE_GATE') || findActuator('DRAINAGE_GATE')
  const ssdPump = findActuator('SSD_SUMP_PUMP')
  const pondValve = findActuator('FRESHWATER_POND_VALVE')
  const leaching = findActuator('LEACHING_VALVE')
  const mixer = findActuator('BLENDING_MIXER_VALVE')
  const gypsum = findActuator('GYPSUM_BYPASS_VALVE')
  const rainwaterGate = findActuator('RAINWATER_INLET_GATE')

  const pondLevelPercent = typeof farm.pondLevelPercent === 'number' ? farm.pondLevelPercent : 65
  const pondEC = typeof farm.pondEC === 'number' ? farm.pondEC : 0.8
  const season = String(farm.season || 'RABI').toUpperCase()
  const waterLevel = typeof reading.waterLevel === 'number' ? reading.waterLevel : 5.0
  const soilPH = typeof reading.soilPH === 'number' ? reading.soilPH : 7.0
  const moisture = typeof reading.moisture === 'number' ? reading.moisture : 40
  const cropMinMoisture = 30

  const rawCandidates = []
  const metrics = {}

  // ── Condition 7 (Priority 0 — SAFETY_FAULT): Dry-Run Pump / Zero-Flow Fault ──
  const dryRunFault =
    pump?.state === 'ON' &&
    (reading.flowRateLpm === 0 || (typeof reading.linePressureBar === 'number' && reading.linePressureBar < 0.2))

  if (dryRunFault) {
    metrics.hardwareFault = 'DRY_RUN_ZERO_FLOW'
    rawCandidates.push({
      priority: 0,
      defenseStage: 'SAFETY_FAULT',
      command: 'CUT_PUMP_RELAY_DRY_RUN',
      actuator: pump,
      nextState: 'OFF',
      reason: `Dry-run pump fault detected (flowRateLpm=${reading.flowRateLpm ?? 'N/A'}, pressure=${reading.linePressureBar ?? 'N/A'} bar) while Borewell Pump is ON.`,
    })
    if (zoneValve && zoneValve.state === 'OPEN') {
      rawCandidates.push({
        priority: 0,
        defenseStage: 'SAFETY_FAULT',
        command: 'LOCK_ZONE_VALVES',
        actuator: zoneValve,
        nextState: 'CLOSED',
        reason: 'Locking downstream zone valves following dry-run pump fault.',
      })
    }
  }

  // ── Condition 1 (Priority 1 — CONTAIN): Active Saline Ingress ──
  const ingressThreshold = (season === 'KHARIF' || season === 'SUMMER') ? 2.25 : 4.0
  if (!dryRunFault && (reading.groundwaterEC >= ingressThreshold || riskResult.riskLevel === 'CRITICAL') && pump?.state === 'ON') {
    rawCandidates.push({
      priority: 1,
      defenseStage: 'CONTAIN',
      command: 'STOP_BOREWELL_PUMP',
      actuator: pump,
      nextState: 'OFF',
      reason: `Groundwater EC (${reading.groundwaterEC} dS/m >= ${ingressThreshold} dS/m in ${season}) / Risk (${riskResult.riskLevel}) requires halting saline borewell pumping.`,
    })
  }

  const isWorsening = riskResult.trend === 'WORSENING' || riskResult.trend === 'RAPIDLY_WORSENING'
  if ((reading.groundwaterEC >= 2.25 && (isWorsening || reading.groundwaterEC >= 4.0)) && sluice?.state === 'OPEN') {
    rawCandidates.push({
      priority: 1,
      defenseStage: 'CONTAIN',
      command: 'CLOSE_INTAKE_SLUICE_VALVE',
      actuator: sluice,
      nextState: 'CLOSED',
      reason: `BIS C4_VERY_HIGH groundwater EC (${reading.groundwaterEC} dS/m) requires closing coastal intake sluice.`,
    })
  }

  // ── Condition 2 (Priority 2 — CONTAIN): Rapid Surge > 20% above 15-min baseline ──
  const nowMs = reading.timestamp ? new Date(reading.timestamp).getTime() : Date.now()
  const baselineReadings = recentReadings.filter(r => {
    if (!r.timestamp) return true
    const diffMin = (nowMs - new Date(r.timestamp).getTime()) / 60000
    return diffMin >= 0 && diffMin <= 20
  })
  const baselineGw = baselineReadings.length > 0
    ? baselineReadings.reduce((s, r) => s + (r.groundwaterEC || 0), 0) / baselineReadings.length
    : null
  const surgePercent = baselineGw && baselineGw > 0 ? ((reading.groundwaterEC - baselineGw) / baselineGw) * 100 : 0

  if (surgePercent > 20) {
    metrics.surgePercent = Math.round(surgePercent * 10) / 10
    if (coastalValve && coastalValve.state === 'OPEN') {
      rawCandidates.push({
        priority: 2,
        defenseStage: 'CONTAIN',
        command: 'CLOSE_COASTAL_EDGE_VALVES',
        actuator: coastalValve,
        nextState: 'CLOSED',
        reason: `Rapid groundwater EC surge (+${metrics.surgePercent}% above 15-min baseline) — isolating coastal-edge zone valves.`,
      })
    }
    if (pondLevelPercent > 20 && pondEC < 1.5 && pondValve && pondValve.state === 'CLOSED') {
      rawCandidates.push({
        priority: 2,
        defenseStage: 'CONTAIN',
        command: 'SWITCH_INTAKE_TO_FRESHWATER_POND',
        actuator: pondValve,
        nextState: 'OPEN',
        reason: `Switching intake to freshwater pond (Level ${pondLevelPercent}%, EC ${pondEC} dS/m) during coastal surge.`,
      })
    }
  }

  // ── Condition 4 (Priority 3 — EVACUATE): Waterlogged Saline Soil (SSD) ──
  if (reading.soilEC >= 4.0 && waterLevel <= 1.5) {
    if (ssdGate && ssdGate.state === 'CLOSED') {
      rawCandidates.push({
        priority: 3,
        defenseStage: 'EVACUATE',
        command: ssdGate.type === 'DRAINAGE_GATE' ? 'OPEN_DRAINAGE_GATE' : 'OPEN_SSD_DRAINAGE_GATE',
        actuator: ssdGate,
        nextState: 'OPEN',
        reason: `Soil EC (${reading.soilEC} dS/m) with shallow water table (${waterLevel} m <= 1.5 m) requires sub-surface drainage.`,
      })
    }
    if (ssdPump && ssdPump.state === 'OFF') {
      rawCandidates.push({
        priority: 3,
        defenseStage: 'EVACUATE',
        command: 'START_SSD_SUMP_PUMP',
        actuator: ssdPump,
        nextState: 'ON',
        reason: `Evacuating saline waterlogged root zone (water table ${waterLevel} m <= 1.5 m).`,
      })
    }
    if (typeof reading.sumpEC === 'number' && typeof reading.drainedVolumeLiters === 'number') {
      metrics.saltRemovedKg = Math.round((reading.sumpEC * 0.64 * reading.drainedVolumeLiters / 1000) * 100) / 100
    }
  }

  // ── Condition 3 (Priority 4 — RECOVER): Pure Saline Soil Leaching ──
  const irrSource = String(farm.irrigationSource || '').toLowerCase()
  const hasFreshwater = (pondLevelPercent > 15 && pondEC < 1.5) || irrSource.includes('canal') || irrSource.includes('rainwater') || irrSource.includes('mixed')
  if (reading.soilEC >= 4.0 && soilPH < 8.5 && waterLevel > 1.5 && hasFreshwater) {
    const lr = computeLeachingRequirement(reading.soilEC, pondEC)
    const flushMinutes = Math.round(30 + lr * 120)
    metrics.leachingRequirement = lr
    metrics.flushMinutes = flushMinutes
    if (leaching && leaching.state === 'CLOSED') {
      rawCandidates.push({
        priority: 4,
        defenseStage: 'RECOVER',
        command: 'OPEN_FRESHWATER_LEACHING_VALVE',
        actuator: leaching,
        nextState: 'OPEN',
        meta: { leachingRequirement: lr, flushMinutes },
        reason: `ICAR-CSSRI SALINE soil (${reading.soilEC} dS/m, pH ${soilPH} < 8.5) — freshwater leaching (LR=${lr}, ${flushMinutes} min flush).`,
      })
    }
  }

  // ── Condition 5 (Priority 5 — RECOVER): Sodic / Saline-Sodic Gypsum Bypass ──
  if ((soilPH >= 8.5 || (typeof reading.rsc === 'number' && reading.rsc > 2.5)) && gypsum && gypsum.state === 'CLOSED') {
    rawCandidates.push({
      priority: 5,
      defenseStage: 'RECOVER',
      command: 'ENGAGE_GYPSUM_BYPASS_VALVE',
      actuator: gypsum,
      nextState: 'OPEN',
      reason: `Sodic / high-RSC hazard (pH ${soilPH}, RSC ${reading.rsc ?? 'N/A'}) — engaging gypsum dissolution bypass.`,
    })
  }

  // ── Condition 6 (Priority 6 — RECOVER): Conjunctive Blending ──
  if (moisture < cropMinMoisture && pondLevelPercent <= 25 && reading.groundwaterEC >= 2.0 && reading.groundwaterEC <= 4.0 && mixer) {
    const freshFraction = computeBlendingFraction(reading.groundwaterEC, pondEC, 1.5)
    metrics.blendRatioFresh = freshFraction
    rawCandidates.push({
      priority: 6,
      defenseStage: 'RECOVER',
      command: 'SET_BLENDING_MIXER_VALVE',
      actuator: mixer,
      nextState: 'OPEN',
      meta: { blendRatioFresh: freshFraction },
      reason: `Moisture stress (${moisture}% < ${cropMinMoisture}%) with low pond (${pondLevelPercent}%) — conjunctive blending at ${Math.round(freshFraction * 100)}% fresh / ${Math.round((1 - freshFraction) * 100)}% borewell.`,
    })
  }

  // ── Predictive Weather & Tide Pre-Emption (Priority 7 — PREEMPT) ──
  if (weatherContext) {
    if (weatherContext.rainMm12h >= 20) {
      if (leaching && leaching.state === 'OPEN') {
        rawCandidates.push({
          priority: 7,
          defenseStage: 'PREEMPT',
          command: 'PAUSE_SCHEDULED_LEACHING',
          actuator: leaching,
          nextState: 'CLOSED',
          reason: `Heavy rainfall forecasted (${weatherContext.rainMm12h} mm in 12h) — pausing pump-driven leaching.`,
        })
      }
      if (rainwaterGate && rainwaterGate.state === 'CLOSED') {
        rawCandidates.push({
          priority: 7,
          defenseStage: 'PREEMPT',
          command: 'OPEN_RAINWATER_INLET_GATE',
          actuator: rainwaterGate,
          nextState: 'OPEN',
          reason: `Heavy rainfall forecasted (${weatherContext.rainMm12h} mm in 12h) — harvesting freshwater into pond.`,
        })
      }
    }
    if (weatherContext.tide?.available === true && weatherContext.highTideSurge === true && sluice && sluice.state === 'OPEN') {
      rawCandidates.push({
        priority: 7,
        defenseStage: 'PREEMPT',
        command: 'PRECLOSE_INTAKE_SLUICE_VALVE',
        actuator: sluice,
        nextState: 'CLOSED',
        reason: 'Coastal high-tide surge alert — pre-closing intake sluice gate.',
      })
    }
    if (weatherContext.maxTempC >= 40 && pondLevelPercent > 15 && pondValve && pondValve.state === 'CLOSED') {
      rawCandidates.push({
        priority: 7,
        defenseStage: 'PREEMPT',
        command: 'TRIGGER_COOLING_FLUSH',
        actuator: pondValve,
        nextState: 'OPEN',
        reason: `Heatwave (${weatherContext.maxTempC}°C >= 40°C) — initiating brief freshwater cooling flush.`,
      })
    }
  }

  // ── Custom Farmer AutomationRules (Priority 6, subject to same hardware interlocks) ──
  if (Array.isArray(customRules) && customRules.length > 0) {
    const orderedReadings = [...recentReadings.filter(r => r.id !== reading.id), reading]
    for (const rule of customRules) {
      if (rule?.enabled === false || !ALLOWED_COMMANDS.includes(rule?.actionCommand)) continue
      const reqCount = Math.max(1, Math.min(5, Number(rule.consecutiveRequired) || 1))
      const windowReadings = orderedReadings.slice(-reqCount)
      if (windowReadings.length < reqCount) continue
      const allMatched = windowReadings.every(r => matchesOperator(r?.[rule.metric], rule.operator, rule.threshold))
      if (!allMatched) continue

      const targetSpec = COMMAND_TARGET_ACTUATOR[rule.actionCommand]
      const targetActuator = targetSpec ? findActuator(targetSpec.type) : null
      if (!targetActuator || targetActuator.state === targetSpec.nextState) continue

      const isRecover = ['OPEN_FRESHWATER_LEACHING_VALVE', 'START_FRESHWATER_LEACHING', 'ENGAGE_GYPSUM_BYPASS_VALVE', 'SET_BLENDING_MIXER_VALVE', 'OPEN_RAINWATER_INLET_GATE'].includes(rule.actionCommand)
      rawCandidates.push({
        priority: 6,
        defenseStage: isRecover ? 'RECOVER' : 'CONTAIN',
        command: rule.actionCommand,
        actuator: targetActuator,
        nextState: targetSpec.nextState,
        reason: `Custom rule "${rule.name}": ${rule.metric} ${rule.operator} ${rule.threshold} for ${reqCount} consecutive reading(s).`,
      })
    }
  }

  // Sort by priority and enforce pump-stop before downstream valve closure
  rawCandidates.sort((a, b) => a.priority - b.priority)
  const stopCmds = ['CUT_PUMP_RELAY_DRY_RUN', 'STOP_BOREWELL_PUMP']
  const pumpIdx = rawCandidates.findIndex(c => stopCmds.includes(c.command))
  const valveCmds = ['CLOSE_INTAKE_SLUICE_VALVE', 'CLOSE_COASTAL_EDGE_VALVES', 'PRECLOSE_INTAKE_SLUICE_VALVE', 'LOCK_ZONE_VALVES']
  if (pumpIdx > -1) {
    const firstValveIdx = rawCandidates.findIndex(c => valveCmds.includes(c.command))
    if (firstValveIdx > -1 && pumpIdx > firstValveIdx) {
      const [pumpItem] = rawCandidates.splice(pumpIdx, 1)
      rawCandidates.splice(firstValveIdx, 0, pumpItem)
    }
  }

  let pumpBeingStopped = false
  const seenActuators = new Set()

  for (const c of rawCandidates) {
    if (!ALLOWED_COMMANDS.includes(c.command) || !c.actuator) continue
    if (seenActuators.has(c.actuator.id)) continue

    if (c.actuator.manualOverride === true) {
      blocked.push({
        ...c,
        approvalStatus: 'BLOCKED_INTERLOCK',
        blockReason: 'Manual override active',
      })
      continue
    }

    if (valveCmds.includes(c.command) && pump?.state === 'ON' && !pumpBeingStopped) {
      blocked.push({
        ...c,
        approvalStatus: 'BLOCKED_INTERLOCK',
        blockReason: 'Safety interlock: cannot close downstream valve while borewell pump is ON.',
      })
      continue
    }

    if (stopCmds.includes(c.command)) pumpBeingStopped = true
    seenActuators.add(c.actuator.id)
    proposals.push(c)
  }

  return { proposals, blocked, metrics }
}
