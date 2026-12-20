import prismaDefault from '../../db/client.js'
import { generateStructuredAI, generateFallback } from '../aiService.js'
import { publishActuatorCommand } from '../../iot/mqttAdapter.js'
import { emitToFarm } from '../../realtime/socketRooms.js'

const LANG_NAMES = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  gu: 'Gujarati (ગુજરાતી)',
}

/**
 * 7th Specialist Agent: AutonomousActionAgent
 * Never invents hardware commands or thresholds — only explains and sequences
 * deterministic proposals from actionPolicyEngine, gated by verifyForAutonomousActuation
 * and farm.autonomyMode ('ADVISORY_ONLY' | 'APPROVE_TO_ACT' | 'FULL_AUTO').
 */
export async function runAutonomousActionAgent({
  farm,
  reading,
  riskResult,
  policyProposals = [],
  blockedProposals = [],
  verificationResult = { passed: true, downgradeToApprove: false, flags: [] },
  io = null,
  language = 'en',
  prismaClient = prismaDefault,
}) {
  const startTime = Date.now()
  const langName = LANG_NAMES[language] || 'English'
  const autonomyMode = farm?.autonomyMode || 'ADVISORY_ONLY'

  const prompt = `You are the Autonomous Action Advisor for Salinity Shield AI in Gujarat, India.
Explain the deterministic hardware actuation plan clearly to the farmer in ${langName}.
Do NOT invent new commands, thresholds, or actuators. Only explain the approved deterministic steps below.

Farm: ${farm?.farmName || 'Unknown'} (${farm?.district || 'Gujarat'})
Autonomy Mode: ${autonomyMode}
Verification Passed: ${verificationResult.passed} (Flags: ${(verificationResult.flags || []).join(', ') || 'none'})
Soil EC: ${reading?.soilEC ?? 'N/A'} dS/m | Groundwater EC: ${reading?.groundwaterEC ?? 'N/A'} dS/m
Risk Level: ${riskResult?.riskLevel || 'LOW'} (${riskResult?.riskScore ?? 0}/100)

Deterministic Proposals (${policyProposals.length}):
${policyProposals.map((p, i) => `${i + 1}. [Priority ${p.priority}] ${p.command} -> ${p.actuator?.name} (${p.nextState}) | Reason: ${p.reason}`).join('\n') || 'None'}

Blocked Proposals (${blockedProposals.length}):
${blockedProposals.map((b, i) => `${i + 1}. ${b.command} -> ${b.actuator?.name} | ${b.reason}`).join('\n') || 'None'}

Return JSON matching: { planSummary, urgency ("IMMEDIATE"|"HIGH"|"NORMAL"), sequencedSteps (string[]), farmerExplanation, safetyCheckPassed (boolean) }.`

  const aiResult = await generateStructuredAI('AutonomousActionAgent', prompt, {
    farm,
    reading,
    risk: riskResult,
    policyProposals,
    language,
  })

  const agentOutput =
    aiResult.data ||
    generateFallback(
      'AutonomousActionAgent',
      {
        farm,
        reading,
        riskResult,
        policyProposals,
      },
      language
    )
  const executions = []

  // Log AgentRun if farm & reading exist
  let agentRun = null
  if (prismaClient?.agentRun && farm?.id) {
    try {
      agentRun = await prismaClient.agentRun.create({
        data: {
          farmId: farm.id,
          readingId: reading?.id || null,
          agentName: 'AutonomousActionAgent',
          triggerReason: `Autonomy: ${autonomyMode} | Risk: ${riskResult?.riskLevel || 'UNKNOWN'}`,
          status: 'COMPLETED',
          provider: aiResult.provider || 'fallback',
          model: aiResult.model || 'deterministic',
          inputSummary: JSON.stringify({
            autonomyMode,
            proposalCount: policyProposals.length,
            blockedCount: blockedProposals.length,
            verificationPassed: verificationResult.passed,
          }),
          outputSummary: agentOutput?.planSummary || '',
          outputJson: agentOutput,
          durationMs: Date.now() - startTime,
        },
      })
    } catch {
      // Non-fatal if logging fails in partial test DBs
    }
  }

  // Record blocked interlocks for auditability (unless ADVISORY_ONLY with no proposals)
  if (autonomyMode !== 'ADVISORY_ONLY' && prismaClient?.actionExecution && blockedProposals.length > 0) {
    for (const blocked of blockedProposals) {
      try {
        const exec = await prismaClient.actionExecution.create({
          data: {
            farmId: farm.id,
            actuatorId: blocked.actuator.id,
            triggerReadingId: reading?.id || null,
            agentRunId: agentRun?.id || null,
            defenseStage: blocked.defenseStage || 'SAFETY_FAULT',
            command: blocked.command,
            reason: blocked.blockReason || blocked.reason,
            approvalStatus: blocked.approvalStatus || 'BLOCKED_INTERLOCK',
            commandPayload: {
              nextState: blocked.nextState,
              actuatorName: blocked.actuator.name,
              blockedStatus: blocked.approvalStatus || 'BLOCKED_INTERLOCK',
            },
          },
        })
        executions.push(exec)
      } catch {
        // Ignore audit write failure
      }
    }
  }

  if (autonomyMode === 'ADVISORY_ONLY' || policyProposals.length === 0) {
    return {
      mode: autonomyMode,
      effectiveMode: 'ADVISORY_ONLY',
      agentOutput,
      executions,
      isFallback: aiResult.isFallback,
    }
  }

  const fullAutoOptedIn = farm?.fullAutoEnabled === true
  const canAutoExecute =
    autonomyMode === 'FULL_AUTO' &&
    fullAutoOptedIn &&
    verificationResult.passed === true &&
    verificationResult.downgradeToApprove !== true

  const downgradeReason =
    autonomyMode === 'FULL_AUTO' && !fullAutoOptedIn
      ? 'FULL_AUTO_NOT_ENABLED'
      : autonomyMode === 'FULL_AUTO' && !verificationResult.passed
      ? 'VERIFICATION_FAILED'
      : null

  if (!canAutoExecute) {
    if (downgradeReason && prismaClient?.auditLog) {
      try {
        await prismaClient.auditLog.create({
          data: {
            farmId: farm.id,
            action: 'FULL_AUTO_DOWNGRADED',
            detail: { downgradeReason, verificationFlags: verificationResult.flags || [] },
          },
        })
      } catch {}
    }

    // APPROVE_TO_ACT or downgraded FULL_AUTO
    const pendingList = []
    for (const proposal of policyProposals) {
      const exec = await prismaClient.actionExecution.create({
        data: {
          farmId: farm.id,
          actuatorId: proposal.actuator.id,
          triggerReadingId: reading?.id || null,
          agentRunId: agentRun?.id || null,
          defenseStage: proposal.defenseStage || 'CONTAIN',
          command: proposal.command,
          reason: proposal.reason,
          approvalStatus: 'PENDING_APPROVAL',
          commandPayload: {
            command: proposal.command,
            actuatorName: proposal.actuator.name,
            actuatorType: proposal.actuator.type,
            nextState: proposal.nextState,
            priority: proposal.priority,
            verificationFlags: verificationResult.flags || [],
            downgradedFromAuto: autonomyMode === 'FULL_AUTO',
            ...(downgradeReason ? { downgradeReason } : {}),
            explanation: agentOutput.farmerExplanation,
          },
        },
      })
      pendingList.push(exec)
      executions.push(exec)
    }

    if (io && pendingList.length > 0) {
      emitToFarm(io, farm.id, 'action:approval_required', {
        farmId: farm.id,
        farmName: farm.farmName,
        executions: pendingList,
        explanation: agentOutput.farmerExplanation,
        verificationFlags: verificationResult.flags || [],
        downgradedFromAuto: autonomyMode === 'FULL_AUTO',
      })
    }

    return {
      mode: autonomyMode,
      effectiveMode: 'APPROVE_TO_ACT',
      agentOutput,
      executions,
      isFallback: aiResult.isFallback,
    }
  }

  // FULL_AUTO & verification passed: execute deterministically in priority order
  for (const proposal of policyProposals) {
    const exec = await prismaClient.actionExecution.create({
      data: {
        farmId: farm.id,
        actuatorId: proposal.actuator.id,
        triggerReadingId: reading?.id || null,
        agentRunId: agentRun?.id || null,
        defenseStage: proposal.defenseStage || 'CONTAIN',
        command: proposal.command,
        reason: proposal.reason,
        approvalStatus: 'AUTO_EXECUTED',
        sentAt: new Date(),
        confirmedAt: proposal.actuator.deviceId ? null : new Date(),
        commandPayload: {
          command: proposal.command,
          actuatorName: proposal.actuator.name,
          actuatorType: proposal.actuator.type,
          nextState: proposal.nextState,
          priority: proposal.priority,
          explanation: agentOutput.farmerExplanation,
        },
      },
    })

    if (proposal.actuator.deviceId) {
      try {
        publishActuatorCommand(proposal.actuator.deviceId, {
          executionId: exec.id,
          command: proposal.command,
          ttlSeconds: 120,
        })
      } catch {
        // Non-fatal if MQTT broker offline; UI/simulator still receives socket event
      }
    }

    const updatedActuator = await prismaClient.actuator.update({
      where: { id: proposal.actuator.id },
      data: {
        state: proposal.nextState,
        ...(typeof proposal.meta?.blendRatioFresh === 'number' ? { blendRatioFresh: proposal.meta.blendRatioFresh } : {}),
      },
    })

    executions.push(exec)

    if (io) {
      emitToFarm(io, farm.id, 'actuator:command', {
        farmId: farm.id,
        actuatorId: updatedActuator.id,
        actuatorName: updatedActuator.name,
        actuatorType: updatedActuator.type,
        command: proposal.command,
        state: updatedActuator.state,
        executionId: exec.id,
      })
      emitToFarm(io, farm.id, 'action:executed', {
        farmId: farm.id,
        execution: exec,
        actuator: updatedActuator,
      })
    }
  }

  return {
    mode: autonomyMode,
    effectiveMode: 'FULL_AUTO',
    agentOutput,
    executions,
    isFallback: aiResult.isFallback,
  }
}
