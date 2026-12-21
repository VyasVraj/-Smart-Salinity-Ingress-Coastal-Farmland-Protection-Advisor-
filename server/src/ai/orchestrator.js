/**
 * Salinity Shield AI — Agent Orchestrator
 *
 * Coordinates all six specialized agents based on deterministic risk level and farm context.
 * - Runs independent specialist agents with bounded concurrency
 * - Tracks execution duration, provider, model, and fallback status
 * - Prevents permanent RUNNING AgentRun records on failure (BUG-011 fix)
 * - Emits single, non-duplicated Socket.IO events (BUG-004 fix)
 * - Passes requested language to FarmerAlertAgent (BUG-002 fix)
 */

import prisma from '../db/client.js'
import { selectAgents } from '../engine/riskEngine.js'
import { dispatchAlertNotification } from '../notifications/notificationService.js'
import { emitToFarm } from '../realtime/socketRooms.js'
import { agentRunDuration, aiFallbackCounter } from '../observability/metrics.js'
import { aiConfig } from './providers/aiConfig.js'
import { runMonitoringAgent } from './agents/monitoringAgent.js'
import { runCropAdvisoryAgent } from './agents/cropAdvisoryAgent.js'
import { runIrrigationAgent } from './agents/irrigationAgent.js'
import { runLandReclamationAgent } from './agents/landReclamationAgent.js'
import { runFarmerAlertAgent } from './agents/farmerAlertAgent.js'
import { runCoastalFarmlandHealthAgent } from './agents/coastalFarmlandHealthAgent.js'
import { runAutonomousActionAgent } from './agents/autonomousActionAgent.js'
import { evaluateAutonomousActions } from '../engine/actionPolicyEngine.js'
import { verifyForAutonomousActuation } from '../iot/iotService.js'
import { getWeatherContext } from '../services/weatherService.js'

const AGENT_MAP = {
  MonitoringAgent: runMonitoringAgent,
  CropAdvisoryAgent: runCropAdvisoryAgent,
  IrrigationAgent: runIrrigationAgent,
  LandReclamationAgent: runLandReclamationAgent,
  FarmerAlertAgent: runFarmerAlertAgent,
}

async function runWithConcurrency(items, limit, fn) {
  const results = []
  let idx = 0
  async function worker() {
    while (idx < items.length) {
      const current = items[idx++]
      results.push(await fn(current))
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker())
  await Promise.all(workers)
  return results
}

async function executeAgent({ agentName, runner, agentContext, farm, reading, riskResult, riskAssessmentId, io, language }) {
  emit(io, farm.id, 'agent:started', { agentName, farmId: farm.id })

  const agentRun = await prisma.agentRun.create({
    data: {
      farmId: farm.id,
      readingId: reading.id,
      agentName,
      triggerReason: `Risk: ${riskResult.riskLevel}, Trend: ${riskResult.trend}`,
      status: 'RUNNING',
      inputSummary: JSON.stringify({
        riskLevel: riskResult.riskLevel,
        trend: riskResult.trend,
        soilEC: reading.soilEC,
        groundwaterEC: reading.groundwaterEC,
      }),
      outputSummary: null,
    },
  })

  try {
    const result = agentName === 'FarmerAlertAgent'
      ? await runner(agentContext, language)
      : await runner(agentContext)

    if (typeof result.latencyMs === 'number') {
      agentRunDuration.observe({ agentName, status: 'COMPLETED' }, result.latencyMs / 1000)
    }
    if (result.isFallback) {
      aiFallbackCounter.inc({ provider: result.provider || 'fallback' })
    }

    await prisma.agentRun.update({
      where: { id: agentRun.id },
      data: {
        status: 'COMPLETED',
        outputSummary: JSON.stringify({
          provider: result.provider,
          model: result.model,
          isFallback: result.isFallback,
          latencyMs: result.latencyMs,
          output: result.output,
        }).slice(0, 1000),
      },
    })

    const advisory = await prisma.advisory.create({
      data: {
        farmId: farm.id,
        riskAssessmentId,
        type: result.type || agentName.replace('Agent', '').toUpperCase(),
        language: result.language || 'en',
        content: JSON.stringify(result.output || result),
      },
    })

    emit(io, farm.id, 'agent:completed', {
      agentName,
      farmId: farm.id,
      advisoryId: advisory.id,
      type: result.type,
      isDemo: result.isDemo || false,
      isFallback: result.isFallback || false,
      provider: result.provider,
      model: result.model,
    })

    if (agentName === 'FarmerAlertAgent') {
      const alertData = result.output || {}
      await createAlert({
        farmId: farm.id,
        severity: riskResult.riskLevel,
        title: alertData.alertTitle || `${riskResult.riskLevel} Salinity Alert`,
        message: alertData.situationExplained || riskResult.reasoningSummary,
        language: result.language || language || 'en',
        io,
      })
    }

    return { agentName, status: 'COMPLETED' }
  } catch (err) {
    console.error(`[Orchestrator] Agent ${agentName} failed:`, err.message)
    await prisma.agentRun.update({
      where: { id: agentRun.id },
      data: { status: 'FAILED', outputSummary: err.message.slice(0, 500) },
    })
    emit(io, farm.id, 'agent:failed', { agentName, farmId: farm.id, error: err.message })
    return { agentName, status: 'FAILED', error: err.message }
  }
}

/**
 * Supervisor Contradiction Detector:
 * Surfaces scientific/operational conflicts between specialist agents without
 * arbitrarily picking one as correct.
 */
export function detectAgentContradictions(advisoriesByType = {}, reading = {}, riskResult = {}) {
  const contradictions = []
  const crop = advisoriesByType.CROP || null
  const irr = advisoriesByType.IRRIGATION || null
  const rec = advisoriesByType.RECLAMATION || null

  const cropLowStress = crop && (crop.stressRisk === 'LOW' || /continue|safe/i.test(crop.currentCropAssessment || ''))
  const gwUnsuitable =
    (typeof reading?.groundwaterEC === 'number' && reading.groundwaterEC >= 3.0) ||
    (irr && /exceeds|unsuitable|saline|restrict|avoid/i.test(irr.waterQualityAssessment || ''))

  if (cropLowStress && gwUnsuitable) {
    contradictions.push({
      code: 'CROP_VS_IRRIGATION_CONFLICT',
      agents: ['CropAdvisoryAgent', 'IrrigationAgent'],
      summary: `CropAdvisoryAgent assessed low/manageable crop stress, whereas IrrigationAgent/telemetry indicates unsuitable groundwater EC (${reading?.groundwaterEC ?? 'N/A'} dS/m). Consult an agricultural expert before continuing irrigation.`,
    })
  }

  const severeReclamation =
    (typeof reading?.soilEC === 'number' && reading.soilEC >= 8.0) ||
    riskResult?.riskLevel === 'CRITICAL' ||
    Boolean(rec?.whenExpertIsNeeded && /8\s*dS\/m|immediate|laboratory/i.test(rec.whenExpertIsNeeded))

  if (cropLowStress && severeReclamation) {
    contradictions.push({
      code: 'CROP_VS_RECLAMATION_CONFLICT',
      agents: ['CropAdvisoryAgent', 'LandReclamationAgent'],
      summary: 'CropAdvisoryAgent indicated low crop stress, while LandReclamationAgent / soil salinity indicates severe reclamation need. Laboratory soil testing and agronomist review are required.',
    })
  }

  return contradictions
}

const inFlightOrchestrations = new Set()

/**
 * Track a background orchestration promise so tests/shutdown can await completion
 * without changing production fire-and-forget behavior.
 */
export function trackOrchestration(promise) {
  const p = Promise.resolve(promise).finally(() => {
    inFlightOrchestrations.delete(p)
  })
  inFlightOrchestrations.add(p)
  return p
}

export async function waitForOrchestratorIdle(timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs
  while (inFlightOrchestrations.size > 0) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      throw new Error(`waitForOrchestratorIdle timed out after ${timeoutMs}ms (${inFlightOrchestrations.size} still running)`)
    }
    await Promise.race([
      Promise.allSettled([...inFlightOrchestrations]),
      new Promise((_, reject) => setTimeout(() => reject(new Error(`waitForOrchestratorIdle timed out after ${timeoutMs}ms`)), remaining)),
    ])
  }
}

export async function orchestrate({ farm, reading, riskResult, riskAssessmentId, history, io, language, prismaClient = prisma }) {
  const targetLang = language || farm.user?.preferredLanguage || 'en'
  let phase0Failed = false

  // ── Phase 0: Priority Closed-Loop Actuation ──
  try {
    const actuators = await prismaClient.actuator.findMany({ where: { farmId: farm.id } })
    if (actuators.length > 0) {
      const recentReadings = Array.isArray(history) && history.length > 0
        ? history
        : await prismaClient.salinityReading.findMany({
            where: { farmId: farm.id },
            orderBy: { timestamp: 'desc' },
            take: 6,
          })
      const latestCal = reading?.deviceId
        ? await prismaClient.deviceCalibration.findFirst({
            where: { deviceId: reading.deviceId },
            orderBy: { calibratedAt: 'desc' },
          })
        : null

      const [weatherContext, customRules] = await Promise.all([
        getWeatherContext(farm.latitude, farm.longitude),
        prismaClient.automationRule.findMany({ where: { farmId: farm.id, enabled: true } }),
      ])
      const { proposals, blocked } = evaluateAutonomousActions({
        farm,
        reading,
        riskResult,
        actuators,
        recentReadings,
        weatherContext,
        customRules,
      })

      if (proposals.length > 0 || blocked.length > 0) {
        const verificationResult = verifyForAutonomousActuation(reading, recentReadings, latestCal)
        await runAutonomousActionAgent({
          farm,
          reading,
          riskResult,
          policyProposals: proposals,
          blockedProposals: blocked,
          verificationResult,
          io,
          language: targetLang,
          prismaClient,
        })
      }
    }
  } catch (err) {
    // Fail-safe: on any Phase 0 error, no actuator command is dispatched and any FULL_AUTO
    // farm is treated as APPROVE_TO_ACT for this reading so unsafe actions never fire silently.
    phase0Failed = true
    console.error('[Orchestrator] Phase 0 AutonomousActionAgent failed:', err.message)

    try {
      await prismaClient.agentRun?.create({
        data: {
          farmId: farm.id,
          readingId: reading?.id || null,
          agentName: 'AutonomousActionAgent',
          triggerReason: `Phase 0 failure | Risk: ${riskResult?.riskLevel || 'UNKNOWN'}`,
          status: 'FAILED',
          outputSummary: String(err.message || err).slice(0, 500),
        },
      })
    } catch { /* non-fatal in partial test DBs */ }

    try {
      await prismaClient.auditLog?.create({
        data: {
          farmId: farm.id,
          action: 'AUTONOMOUS_AGENT_FAILED',
          detail: {
            readingId: reading?.id || null,
            error: String(err.message || err).slice(0, 500),
            effectiveModeFallback: farm?.autonomyMode === 'FULL_AUTO' ? 'APPROVE_TO_ACT' : (farm?.autonomyMode || 'ADVISORY_ONLY'),
          },
        },
      })
    } catch { /* non-fatal */ }

    emit(io, farm.id, 'agent:failed', {
      agentName: 'AutonomousActionAgent',
      farmId: farm.id,
      error: String(err.message || err),
    })
  }

  if (!riskResult.triggerAgents) {
    console.log(`[Orchestrator] No agents triggered for farm ${farm.id} — LOW risk, STABLE trend`)
    return { phase0Failed, effectiveAutonomyMode: phase0Failed && farm?.autonomyMode === 'FULL_AUTO' ? 'APPROVE_TO_ACT' : (farm?.autonomyMode || 'ADVISORY_ONLY') }
  }

  const agentsToRun = selectAgents(riskResult.riskLevel, riskResult.trend)
  console.log(`[Orchestrator] Triggering agents for ${farm.farmName}: ${agentsToRun.join(', ')}`)

  emit(io, farm.id, 'orchestrator:started', {
    farmId: farm.id,
    farmName: farm.farmName,
    riskLevel: riskResult.riskLevel,
    agents: agentsToRun,
  })

  const agentContext = { farm, reading, riskResult, history, riskAssessmentId, language: targetLang }

  // Run independent specialist agents (excluding FarmerAlertAgent which runs after)
  const parallelAgents = agentsToRun.filter(a => a !== 'FarmerAlertAgent' && AGENT_MAP[a])
  await runWithConcurrency(parallelAgents, aiConfig.maxConcurrent, (agentName) =>
    executeAgent({
      agentName,
      runner: AGENT_MAP[agentName],
      agentContext,
      farm,
      reading,
      riskResult,
      riskAssessmentId,
      io,
      language: targetLang,
    })
  )

  if (agentsToRun.includes('FarmerAlertAgent')) {
    await executeAgent({
      agentName: 'FarmerAlertAgent',
      runner: AGENT_MAP.FarmerAlertAgent,
      agentContext,
      farm,
      reading,
      riskResult,
      riskAssessmentId,
      io,
      language: targetLang,
    })
  }

  // ── 6th Agent: Coastal Farmland Health Agent (always runs after specialist agents) ──
  emit(io, farm.id, 'agent:started', { agentName: 'CoastalFarmlandHealthAgent', farmId: farm.id })
  const healthAgentRun = await prisma.agentRun.create({
    data: {
      farmId: farm.id,
      readingId: reading.id,
      agentName: 'CoastalFarmlandHealthAgent',
      triggerReason: `Risk: ${riskResult.riskLevel}, Trend: ${riskResult.trend}`,
      status: 'RUNNING',
      inputSummary: JSON.stringify({
        riskLevel: riskResult.riskLevel,
        trend: riskResult.trend,
        soilEC: reading.soilEC,
        groundwaterEC: reading.groundwaterEC,
      }),
      outputSummary: null,
    },
  })

  try {
    const [recentAdvisories, activeAlerts] = await Promise.all([
      prisma.advisory.findMany({ where: { farmId: farm.id }, orderBy: { createdAt: 'desc' }, take: 6 }),
      prisma.alert.findMany({ where: { farmId: farm.id, status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ])

    const advisoriesByType = {}
    for (const adv of recentAdvisories) {
      if (!advisoriesByType[adv.type]) {
        try { advisoriesByType[adv.type] = JSON.parse(adv.content) } catch {}
      }
    }
    const contradictions = detectAgentContradictions(advisoriesByType, reading, riskResult)

    const healthResult = await runCoastalFarmlandHealthAgent({
      farm,
      latestReading: reading,
      riskAssessment: riskResult,
      recentAdvisories,
      activeAlerts,
    })

    const consolidatedHealth = contradictions.length > 0
      ? { ...healthResult.output, contradictions }
      : healthResult.output

    await prisma.agentRun.update({
      where: { id: healthAgentRun.id },
      data: {
        status: 'COMPLETED',
        outputSummary: JSON.stringify(consolidatedHealth).slice(0, 1000),
      },
    })

    const healthAdvisory = await prisma.advisory.create({
      data: {
        farmId: farm.id,
        riskAssessmentId,
        type: 'HEALTH_SUMMARY',
        language: 'en',
        content: JSON.stringify(consolidatedHealth),
      },
    })

    emit(io, farm.id, 'agent:completed', {
      agentName: 'CoastalFarmlandHealthAgent',
      farmId: farm.id,
      advisoryId: healthAdvisory.id,
      type: 'HEALTH_SUMMARY',
      isDemo: healthResult.isDemo,
      isFallback: healthResult.isFallback,
    })
  } catch (err) {
    console.error('[Orchestrator] CoastalFarmlandHealthAgent failed:', err.message)
    // BUG-011 fix: ensure AgentRun never stays stuck in RUNNING
    await prisma.agentRun.update({
      where: { id: healthAgentRun.id },
      data: { status: 'FAILED', outputSummary: err.message.slice(0, 500) },
    }).catch(() => {})
    emit(io, farm.id, 'agent:failed', { agentName: 'CoastalFarmlandHealthAgent', farmId: farm.id, error: err.message })
  }

  emit(io, farm.id, 'orchestrator:completed', {
    farmId: farm.id,
    farmName: farm.farmName,
    riskLevel: riskResult.riskLevel,
    agentsRan: [...agentsToRun, 'CoastalFarmlandHealthAgent'],
  })
}

async function createAlert({ farmId, severity, title, message, language, io }) {
  try {
    // Prevent duplicate identical active alerts within 15 minutes
    const recentDup = await prisma.alert.findFirst({
      where: {
        farmId,
        severity,
        status: 'ACTIVE',
        createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
      },
    })
    if (recentDup) return recentDup

    const alert = await prisma.alert.create({
      data: { farmId, severity, title, message, status: 'ACTIVE' },
    })
    emit(io, farmId, 'alert:created', alert)
    await dispatchAlertNotification({
      farmId,
      alertId: alert.id,
      severity,
      title,
      message,
      language,
    })
    return alert
  } catch (err) {
    console.error('[Orchestrator] Failed to create alert:', err.message)
  }
}

/**
 * BUG-004 fix: Emit each Socket.IO event ONCE globally so clients joined to
 * farm:${farmId} do not receive duplicate events.
 */
function emit(io, farmId, event, data) {
  emitToFarm(io, farmId, event, data)
}
