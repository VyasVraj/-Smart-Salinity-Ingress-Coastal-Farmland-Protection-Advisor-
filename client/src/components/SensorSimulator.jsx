import { useState, useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Play, Pause, Square, RotateCcw, Cpu, Power, ShieldAlert, CheckCircle2, XCircle, Lock, Unlock } from 'lucide-react'
import { api } from '../lib/api.js'
import { socket } from '../lib/socket.js'

const SCENARIOS = {
  stable: {
    label: '🟢 Normal Salinity',
    description: 'Values remain stable within safe illustrative ranges',
    base: { soilEC: 1.5, groundwaterEC: 1.0, tds: 600, soilPH: 6.8, moisture: 45, waterLevel: 8 },
    delta: { soilEC: 0.04, groundwaterEC: 0.02, tds: 15 },
    max: { soilEC: 2.1, groundwaterEC: 1.4, tds: 850 },
  },
  gradual: {
    label: '🟡 Gradually Increasing Salinity',
    description: 'EC rises steadily step-by-step: 2.5 → 4.5 → 6.5 dS/m',
    base: { soilEC: 2.5, groundwaterEC: 1.8, tds: 1200, soilPH: 7.1, moisture: 38, waterLevel: 6 },
    delta: { soilEC: 0.35, groundwaterEC: 0.25, tds: 150 },
    max: { soilEC: 7.5, groundwaterEC: 5.5, tds: 4500 },
  },
  moderate: {
    label: '🟠 Moderate Salinity Risk',
    description: 'Sustained moderate salinity stress (3.2–4.4 dS/m)',
    base: { soilEC: 3.2, groundwaterEC: 2.4, tds: 1750, soilPH: 7.4, moisture: 34, waterLevel: 5.2 },
    delta: { soilEC: 0.12, groundwaterEC: 0.08, tds: 70 },
    max: { soilEC: 4.4, groundwaterEC: 3.2, tds: 2450 },
  },
  severe: {
    label: '🔴 Severe Salinity Risk',
    description: 'High-salinity coastal intrusion (7.5–11.5 dS/m)',
    base: { soilEC: 7.5, groundwaterEC: 6.0, tds: 4200, soilPH: 8.1, moisture: 24, waterLevel: 3.1 },
    delta: { soilEC: 0.5, groundwaterEC: 0.4, tds: 320 },
    max: { soilEC: 11.5, groundwaterEC: 9.2, tds: 7400 },
  },
  spike: {
    label: '⚡ Sudden Salinity Spike',
    description: 'Rapid tidal / borewell ingress spike: 4.0 → 10+ dS/m',
    base: { soilEC: 4.0, groundwaterEC: 3.0, tds: 2000, soilPH: 7.5, moisture: 30, waterLevel: 4 },
    delta: { soilEC: 1.4, groundwaterEC: 1.1, tds: 700 },
    max: { soilEC: 14.0, groundwaterEC: 11.0, tds: 8000 },
  },
  abnormal: {
    label: '🚫 Abnormal / Invalid Reading',
    description: 'Injects INVALID quality reading (excluded from risk & AI)',
    base: { soilEC: 48.5, groundwaterEC: 45.0, tds: 48000, soilPH: 10.8, moisture: 99, waterLevel: 0.1 },
    delta: { soilEC: 0, groundwaterEC: 0, tds: 0 },
    qualityStatus: 'INVALID',
    validationFlags: ['SIMULATED_SENSOR_FAULT', 'OUT_OF_PLAUSIBLE_RANGE'],
  },
  offline: {
    label: '📴 Device Offline',
    description: 'Marks virtual device OFFLINE and pauses telemetry',
    base: { soilEC: 2.1, groundwaterEC: 1.6, tds: 1050, soilPH: 7.0, moisture: 40, waterLevel: 6 },
    delta: { soilEC: 0, groundwaterEC: 0, tds: 0 },
    deviceMode: 'OFFLINE',
  },
  reconnect: {
    label: '🔌 Device Reconnecting',
    description: 'Restores virtual device to ACTIVE and resumes telemetry',
    base: { soilEC: 2.3, groundwaterEC: 1.7, tds: 1150, soilPH: 7.0, moisture: 41, waterLevel: 6.1 },
    delta: { soilEC: 0.08, groundwaterEC: 0.05, tds: 40 },
    max: { soilEC: 3.1, groundwaterEC: 2.2, tds: 1550 },
    deviceMode: 'RECONNECT',
  },
  low_battery: {
    label: '🔋 Low Simulated Battery',
    description: 'Simulates draining node battery (14% → 8%)',
    base: { soilEC: 2.8, groundwaterEC: 2.0, tds: 1350, soilPH: 7.2, moisture: 36, waterLevel: 5.5 },
    delta: { soilEC: 0.05, groundwaterEC: 0.03, tds: 25 },
    batteryStart: 14,
    batteryDrop: 1.5,
  },
  poor_signal: {
    label: '📶 Poor Simulated Signal',
    description: 'Simulates weak RSSI (-104 to -114 dBm) with SUSPECT flag',
    base: { soilEC: 3.0, groundwaterEC: 2.1, tds: 1450, soilPH: 7.2, moisture: 35, waterLevel: 5.4 },
    delta: { soilEC: 0.06, groundwaterEC: 0.04, tds: 30 },
    signalRssi: -109,
    qualityStatus: 'SUSPECT',
    validationFlags: ['WEAK_SIGNAL_SIMULATED'],
  },
  recovery: {
    label: '🔵 Recovery After Irrigation / Rainfall',
    description: 'Salinity recedes gradually: 8.5 → 6.0 → 4.0 dS/m',
    base: { soilEC: 8.5, groundwaterEC: 7.0, tds: 4500, soilPH: 8.2, moisture: 52, waterLevel: 4.5 },
    delta: { soilEC: -0.55, groundwaterEC: -0.45, tds: -250 },
    min: { soilEC: 0.8, groundwaterEC: 0.5, tds: 300 },
  },
  dry_run: {
    label: '🛑 Dry-Run Pump Fault',
    description: 'Simulates zero flow (0 L/min) while Borewell Pump is ON',
    base: { soilEC: 2.8, groundwaterEC: 1.8, tds: 1150, soilPH: 7.1, moisture: 34, waterLevel: 5.5 },
    delta: { soilEC: 0.05, groundwaterEC: 0.02, tds: 15 },
    extra: { flowRateLpm: 0, linePressureBar: 0.1 },
  },
  tidal_surge: {
    label: '🌊 Tidal Canal Surge (+25%)',
    description: 'Rapid >20% coastal ECiw jump triggering pond switchover',
    base: { soilEC: 4.2, groundwaterEC: 5.8, tds: 3700, soilPH: 7.7, moisture: 32, waterLevel: 3.4 },
    delta: { soilEC: 0.45, groundwaterEC: 0.85, tds: 540 },
    max: { soilEC: 10.5, groundwaterEC: 9.8, tds: 6200 },
  },
  waterlogged: {
    label: '💧 Waterlogged Saline Soil',
    description: 'Shallow water table <= 1.5m triggering SSD drainage & sump',
    base: { soilEC: 6.8, groundwaterEC: 3.6, tds: 2300, soilPH: 7.6, moisture: 68, waterLevel: 1.1 },
    delta: { soilEC: 0.25, groundwaterEC: 0.15, tds: 100 },
    extra: { sumpEC: 5.5, drainedVolumeLiters: 1200 },
  },
  sodic_ph: {
    label: '🧪 Sodic pH > 8.5',
    description: 'High pH / RSC sodic hazard triggering Gypsum Bypass Valve',
    base: { soilEC: 3.4, groundwaterEC: 2.2, tds: 1400, soilPH: 8.9, moisture: 36, waterLevel: 4.8 },
    delta: { soilEC: 0.1, groundwaterEC: 0.05, tds: 40 },
    extra: { rsc: 3.2 },
  },
}

export function SensorSimulator({ farms = [] }) {
  const queryClient = useQueryClient()
  const [farmId, setFarmId] = useState(farms[0]?.id || '')
  const [scenario, setScenario] = useState('gradual')
  const [intervalSec, setIntervalSec] = useState(5)
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [step, setStep] = useState(0)
  const [log, setLog] = useState([])
  const [currentValues, setCurrentValues] = useState(null)

  const timerRef = useRef(null)
  const stepRef = useRef(0)
  const runningRef = useRef(false)
  const pausedRef = useRef(false)
  const scenarioRef = useRef(scenario)
  const farmIdRef = useRef(farmId)

  scenarioRef.current = scenario
  farmIdRef.current = farmId

  const { data: farmDevices = [] } = useQuery({
    queryKey: ['farm-devices', farmId],
    queryFn: () => (farmId ? api.iot.farmDevices(farmId) : []),
    enabled: Boolean(farmId),
  })
  const { data: automationData } = useQuery({
    queryKey: ['farm-actuators', farmId],
    queryFn: () => (farmId ? api.automation.getActuators(farmId) : null),
    enabled: Boolean(farmId),
  })
  const { data: rulesData } = useQuery({
    queryKey: ['farm-rules', farmId],
    queryFn: () => (farmId ? api.automation.getAutomationRules(farmId) : { rules: [] }),
    enabled: Boolean(farmId),
  })
  const [rulesOpen, setRulesOpen] = useState(false)
  const [fullAutoModalOpen, setFullAutoModalOpen] = useState(false)
  const [fullAutoAck, setFullAutoAck] = useState(false)
  const [newRule, setNewRule] = useState({
    name: 'High GW EC Pump Cut',
    metric: 'groundwaterEC',
    operator: 'GTE',
    threshold: 3.5,
    consecutiveRequired: 2,
    actionCommand: 'STOP_BOREWELL_PUMP',
  })
  const customRules = rulesData?.rules || []
  const actuators = automationData?.actuators || []
  const executions = automationData?.executions || []
  const autonomyMode = automationData?.farm?.autonomyMode || 'ADVISORY_ONLY'
  const pendingActions = executions.filter(e => e.approvalStatus === 'PENDING_APPROVAL')
  const actuatorsRef = useRef(actuators)
  actuatorsRef.current = actuators

  const virtualDevices = farmDevices.filter(d => d.protocol === 'SIMULATOR' || d.deviceType === 'VIRTUAL_SIMULATOR')
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const activeVirtualDevice = virtualDevices.find(d => d.deviceId === selectedDeviceId) || virtualDevices[0] || null
  const activeDeviceIdRef = useRef('')
  activeDeviceIdRef.current = activeVirtualDevice?.deviceId || ''

  const addLog = (msg, type = 'info') => {
    setLog(prev => [{ msg, type, ts: new Date().toLocaleTimeString() }, ...prev].slice(0, 25))
  }

  const getNextValues = (scenarioKey, stepN) => {
    const s = SCENARIOS[scenarioKey] || SCENARIOS.gradual
    const jitter = () => (s.qualityStatus === 'INVALID' ? 0 : (Math.random() - 0.5) * 0.05)

    let soilEC = s.base.soilEC + (s.delta?.soilEC || 0) * stepN + jitter()
    let gwEC = s.base.groundwaterEC + (s.delta?.groundwaterEC || 0) * stepN + jitter()
    let tds = s.base.tds + (s.delta?.tds || 0) * stepN

    if (s.max) {
      soilEC = Math.min(soilEC, s.max.soilEC)
      gwEC = Math.min(gwEC, s.max.groundwaterEC)
      tds = Math.min(tds, s.max.tds)
    }
    if (s.min) {
      soilEC = Math.max(soilEC, s.min.soilEC)
      gwEC = Math.max(gwEC, s.min.groundwaterEC)
      tds = Math.max(tds, s.min.tds)
    }

    // Closed-loop physical feedback: when Borewell Pump is OFF, Intake Valve is CLOSED,
    // SSD Sump Pump is ON, or Leaching Valve is OPEN, salinity/water-table recovers on subsequent ticks.
    if (stepN > 0 && s.qualityStatus !== 'INVALID') {
      const pumpOff = actuatorsRef.current.some(a => a.type === 'BOREWELL_PUMP' && a.state === 'OFF')
      const valveClosed = actuatorsRef.current.some(a => a.type === 'INTAKE_SLUICE_VALVE' && a.state === 'CLOSED')
      const sumpOn = actuatorsRef.current.some(a => a.type === 'SSD_SUMP_PUMP' && a.state === 'ON')
      const leachingOpen = actuatorsRef.current.some(a => a.type === 'LEACHING_VALVE' && a.state === 'OPEN')
      if (pumpOff || valveClosed) {
        gwEC = Math.max(1.2, gwEC - 0.55 * stepN)
        soilEC = Math.max(1.8, soilEC - 0.35 * stepN)
        tds = Math.max(750, Math.round(gwEC * 640))
      }
      if (leachingOpen) {
        soilEC = Math.max(1.6, soilEC - 0.45 * stepN)
      }
      if (sumpOn) {
        s.base.waterLevel = Math.min(2.5, s.base.waterLevel + 0.15)
      }
    }

    const batteryLevel = s.batteryStart != null
      ? Math.max(5, Math.round(s.batteryStart - stepN * (s.batteryDrop || 1)))
      : 92
    const signalRssi = s.signalRssi != null ? s.signalRssi : -68

    return {
      farmId: farmIdRef.current,
      ...(activeDeviceIdRef.current ? { deviceId: activeDeviceIdRef.current } : {}),
      soilEC: Math.max(0.1, Math.min(50, Math.round(soilEC * 100) / 100)),
      groundwaterEC: Math.max(0.1, Math.min(50, Math.round(gwEC * 100) / 100)),
      tds: Math.max(50, Math.min(50000, Math.round(tds))),
      soilPH: Math.max(3, Math.min(11, Math.round((s.base.soilPH + (Math.random() - 0.5) * 0.15) * 10) / 10)),
      moisture: Math.max(5, Math.min(99, Math.round((s.base.moisture + (Math.random() - 0.5) * 2) * 10) / 10)),
      waterLevel: Math.max(0.1, Math.min(50, Math.round((s.base.waterLevel + (Math.random() - 0.5) * 0.15) * 10) / 10)),
      source: 'SIMULATOR',
      batteryLevel,
      signalRssi,
      ...(s.qualityStatus ? { qualityStatus: s.qualityStatus } : {}),
      ...(s.validationFlags ? { validationFlags: s.validationFlags } : {}),
      ...(s.extra || {}),
    }
  }

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const runStep = async () => {
    if (!runningRef.current || pausedRef.current) return
    const scKey = scenarioRef.current
    const s = SCENARIOS[scKey]
    const stepN = stepRef.current

    try {
      if (s?.deviceMode === 'OFFLINE') {
        if (activeDeviceIdRef.current) {
          await api.demo.setVirtualDeviceStatus({ deviceId: activeDeviceIdRef.current, status: 'OFFLINE' })
          queryClient.invalidateQueries({ queryKey: ['farm-devices', farmIdRef.current] })
        }
        addLog(`📴 Step ${stepN + 1}: Virtual device ${activeDeviceIdRef.current || 'node'} marked OFFLINE (no reading sent)`, 'warning')
        clearTimer()
        runningRef.current = false
        setRunning(false)
        return
      }

      if (s?.deviceMode === 'RECONNECT' && stepN === 0 && activeDeviceIdRef.current) {
        await api.demo.setVirtualDeviceStatus({ deviceId: activeDeviceIdRef.current, status: 'ACTIVE', batteryLevel: 88, signalRssi: -70 })
        addLog(`🔌 Virtual device ${activeDeviceIdRef.current} reconnected (ACTIVE)`, 'success')
      }

      const values = getNextValues(scKey, stepN)
      setCurrentValues(values)
      setStep(stepN)

      const result = await api.readings.create(values)
      const q = result.reading?.qualityStatus || 'VALID'
      if (q === 'INVALID') {
        addLog(`Step ${stepN + 1}: INVALID reading stored for diagnostics (excluded from risk & AI)`, 'warning')
      } else {
        addLog(
          `Step ${stepN + 1}: soilEC=${values.soilEC} dS/m [${q}] → Risk: ${result.riskAssessment?.riskLevel} (${result.riskAssessment?.riskScore})`,
          result.riskAssessment?.riskLevel === 'CRITICAL' ? 'critical'
            : result.riskAssessment?.riskLevel === 'HIGH' ? 'danger'
            : result.riskAssessment?.riskLevel === 'MEDIUM' ? 'warning'
            : 'success'
        )
      }
      stepRef.current = stepN + 1
      queryClient.invalidateQueries({ queryKey: ['farms'] })
      queryClient.invalidateQueries({ queryKey: ['farm-devices', farmIdRef.current] })
    } catch (err) {
      addLog(`Error: ${err.message}`, 'danger')
    }
  }

  const start = () => {
    if (!farmId) { addLog('Select a farm first', 'danger'); return }
    clearTimer()
    stepRef.current = 0
    setStep(0)
    runningRef.current = true
    pausedRef.current = false
    setRunning(true)
    setPaused(false)
    addLog(`▶ Started: ${SCENARIOS[scenario].label} (${activeDeviceIdRef.current || 'Farm-level SIMULATOR'})`, 'info')
    runStep()
    const safeMs = Math.max(2, Math.min(60, Number(intervalSec) || 5)) * 1000
    timerRef.current = setInterval(runStep, safeMs)
  }

  const pause = () => {
    if (!runningRef.current) return
    pausedRef.current = true
    setPaused(true)
    clearTimer()
    addLog('⏸ Simulation paused', 'warning')
  }

  const resume = () => {
    if (!runningRef.current || !pausedRef.current) return
    clearTimer()
    pausedRef.current = false
    setPaused(false)
    addLog('▶ Simulation resumed', 'info')
    runStep()
    const safeMs = Math.max(2, Math.min(60, Number(intervalSec) || 5)) * 1000
    timerRef.current = setInterval(runStep, safeMs)
  }

  const stop = () => {
    clearTimer()
    runningRef.current = false
    pausedRef.current = false
    setRunning(false)
    setPaused(false)
    addLog('⏹ Simulation stopped', 'info')
  }

  const resetScenario = () => {
    stop()
    stepRef.current = 0
    setStep(0)
    setCurrentValues(null)
    setLog([])
  }

  useEffect(() => {
    if (farms.length && !farmId) setFarmId(farms[0].id)
  }, [farms])

  useEffect(() => {
    return () => clearTimer()
  }, [])

  useEffect(() => {
    if (!farmId) return
    const refreshActuators = () => {
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
    }
    const onCommand = (payload) => {
      if (payload?.farmId !== farmId) return
      addLog(`⚙ Closed-Loop Actuation: ${payload.actuatorName} → ${payload.state} (${payload.command})`, 'warning')
      refreshActuators()
    }
    const onApprovalRequired = (payload) => {
      if (payload?.farmId !== farmId) return
      addLog(`🛡 Farmer approval required for ${payload.executions?.length || 1} action(s)`, 'warning')
      refreshActuators()
    }
    const onEvent = (payload) => {
      if (!payload?.farmId || payload.farmId === farmId) refreshActuators()
    }

    socket.on('actuator:command', onCommand)
    socket.on('action:approval_required', onApprovalRequired)
    socket.on('actuator:updated', onEvent)
    socket.on('action:executed', onEvent)
    socket.on('action:rejected', onEvent)
    socket.on('farm:autonomy_updated', onEvent)

    return () => {
      socket.off('actuator:command', onCommand)
      socket.off('action:approval_required', onApprovalRequired)
      socket.off('actuator:updated', onEvent)
      socket.off('action:executed', onEvent)
      socket.off('action:rejected', onEvent)
      socket.off('farm:autonomy_updated', onEvent)
    }
  }, [farmId, queryClient])

  const handleAutonomyChange = async (mode) => {
    if (!farmId) return
    if (mode === 'FULL_AUTO') {
      setFullAutoAck(false)
      setFullAutoModalOpen(true)
      return
    }
    try {
      await api.automation.setAutonomyMode(farmId, mode)
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
      addLog(`Autonomy Mode set to ${mode}`, 'info')
    } catch (err) {
      addLog(`Failed to update autonomy mode: ${err.message}`, 'danger')
    }
  }

  const confirmEnableFullAuto = async () => {
    if (!farmId || !fullAutoAck) return
    try {
      await api.automation.setAutonomyMode(farmId, 'FULL_AUTO', {
        confirmFullAuto: true,
        acknowledgement: 'I understand actuators will run without approval',
      })
      setFullAutoModalOpen(false)
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
      addLog('Autonomy Mode set to FULL_AUTO (explicit opt-in recorded)', 'warning')
    } catch (err) {
      addLog(`Failed to enable FULL_AUTO: ${err.message}`, 'danger')
    }
  }

  const handleToggleOverride = async (act) => {
    try {
      await api.automation.setOverride(act.id, { manualOverride: !act.manualOverride })
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
    } catch (err) {
      addLog(`Failed to toggle override: ${err.message}`, 'danger')
    }
  }

  const handleApprove = async (executionId) => {
    try {
      await api.automation.approveAction(executionId)
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
      addLog(`✅ Approved hardware action ${executionId.slice(0, 8)}`, 'success')
    } catch (err) {
      addLog(`Approve failed: ${err.message}`, 'danger')
    }
  }

  const handleReject = async (executionId) => {
    try {
      await api.automation.rejectAction(executionId)
      queryClient.invalidateQueries({ queryKey: ['farm-actuators', farmId] })
      addLog(`❌ Rejected hardware action ${executionId.slice(0, 8)}`, 'warning')
    } catch (err) {
      addLog(`Reject failed: ${err.message}`, 'danger')
    }
  }

  const logColor = { info: 'var(--accent-seafoam)', success: 'var(--risk-low)', warning: 'var(--risk-medium)', danger: 'var(--risk-high)', critical: 'var(--risk-critical)' }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Demo banner */}
      <div style={{ background: 'rgba(230,162,60,0.08)', border: '1px solid rgba(230,162,60,0.25)', borderRadius: 8, padding: '0.75rem 1rem', fontSize: '0.875rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <span style={{ color: 'var(--risk-medium)', fontWeight: 600 }}>⚠ SIMULATED DATA</span>
          <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>All readings are marked SIMULATOR and isolated from physical SENSOR history.</span>
        </div>
        <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: running ? (paused ? '#F5B942' : '#45D483') : 'var(--text-muted)' }}>
          STATUS: {running ? (paused ? 'PAUSED' : 'RUNNING') : 'STOPPED'}
        </span>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Demonstration Farm</label>
          <select
            className="form-input"
            style={{ width: '100%' }}
            value={farmId}
            onChange={e => { setFarmId(e.target.value); setSelectedDeviceId('') }}
            disabled={running}
          >
            {farms.map(f => (
              <option key={f.id} value={f.id}>{f.farmName} ({f.district})</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Virtual Simulator Device</label>
          <select
            className="form-input"
            style={{ width: '100%' }}
            value={activeVirtualDevice?.deviceId || ''}
            onChange={e => setSelectedDeviceId(e.target.value)}
            disabled={running}
          >
            {virtualDevices.length === 0 ? (
              <option value="">Farm-level SIMULATOR (no virtual node)</option>
            ) : (
              virtualDevices.map(d => (
                <option key={d.deviceId} value={d.deviceId}>{d.deviceId} ({d.computedStatus})</option>
              ))
            )}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Interval (2–60 seconds)</label>
          <input
            type="number"
            min="2"
            max="60"
            className="form-input"
            style={{ width: '100%' }}
            value={intervalSec}
            onChange={e => setIntervalSec(Math.max(2, Math.min(60, parseInt(e.target.value, 10) || 5)))}
            disabled={running}
          />
        </div>
      </div>

      {activeVirtualDevice && (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0.5rem 0.75rem', borderRadius: 8, background: 'var(--bg-elevated)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Cpu size={13} /> <strong>{activeVirtualDevice.deviceId}</strong> (VIRTUAL SIMULATOR)</span>
          <span>Status: <strong>{activeVirtualDevice.computedStatus}</strong></span>
          {activeVirtualDevice.batteryLevel != null && <span>Sim Battery: <strong>{activeVirtualDevice.batteryLevel}%</strong></span>}
          {activeVirtualDevice.signalRssi != null && <span>Sim RSSI: <strong>{activeVirtualDevice.signalRssi} dBm</strong></span>}
        </div>
      )}

      <div>
        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Scenario</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {Object.entries(SCENARIOS).map(([key, s]) => (
            <button
              key={key}
              onClick={() => setScenario(key)}
              style={{
                textAlign: 'left', padding: '0.625rem 0.875rem', borderRadius: 8,
                border: `1px solid ${scenario === key ? 'var(--accent-seafoam)' : 'var(--border)'}`,
                background: scenario === key ? 'rgba(45,212,191,0.08)' : 'var(--bg-elevated)',
                color: scenario === key ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'border-color 0.15s, background 0.15s',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.8125rem', marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Current values preview */}
      {currentValues && (
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '0.75rem 1rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Latest Simulated Reading (Step {step + 1})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3" style={{ fontSize: '0.8125rem' }}>
            <div><span style={{ color: 'var(--text-muted)' }}>Soil EC:</span> <strong style={{ color: 'var(--risk-high)' }}>{currentValues.soilEC}</strong> dS/m</div>
            <div><span style={{ color: 'var(--text-muted)' }}>GW EC:</span> <strong style={{ color: 'var(--accent-seafoam)' }}>{currentValues.groundwaterEC}</strong> dS/m</div>
            <div><span style={{ color: 'var(--text-muted)' }}>TDS:</span> <strong style={{ color: 'var(--risk-medium)' }}>{currentValues.tds}</strong> ppm</div>
            <div><span style={{ color: 'var(--text-muted)' }}>Battery:</span> <strong>{currentValues.batteryLevel}%</strong></div>
            <div><span style={{ color: 'var(--text-muted)' }}>RSSI:</span> <strong>{currentValues.signalRssi} dBm</strong></div>
          </div>
        </div>
      )}

      {/* Start / Pause / Resume / Stop / Reset */}
      <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
        {!running ? (
          <button onClick={start} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Play size={15} /> Start Simulation
          </button>
        ) : (
          <>
            {!paused ? (
              <button onClick={pause} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderColor: 'rgba(245,185,66,0.4)', color: '#F5B942' }}>
                <Pause size={15} /> Pause
              </button>
            ) : (
              <button onClick={resume} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Play size={15} /> Resume
              </button>
            )}
            <button onClick={stop} style={{ background: 'var(--risk-high)', color: '#fff', padding: '0.5rem 1rem', borderRadius: 8, fontWeight: 500, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
              <Square size={15} /> Stop
            </button>
          </>
        )}
        <button onClick={resetScenario} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <RotateCcw size={15} /> Reset Scenario
        </button>
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Simulation Log</p>
          <div style={{ background: 'var(--bg-base)', borderRadius: 8, padding: '0.75rem', maxHeight: 200, overflowY: 'auto', fontFamily: 'monospace', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {log.map((entry, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{entry.ts}</span>
                <span style={{ color: logColor[entry.type] || 'var(--text-secondary)' }}>{entry.msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Closed-Loop Digital Twin & Actuators */}
      {farmId && (
        <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Power size={16} style={{ color: 'var(--accent-seafoam)' }} />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Closed-Loop Digital Twin — Field Actuators</span>
              <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '2px 7px', borderRadius: 999, background: 'rgba(245,185,66,0.15)', border: '1px solid rgba(245,185,66,0.4)', color: '#F5B942' }}>
                SIMULATED
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Autonomy Mode:</span>
              <select
                className="form-input"
                value={autonomyMode}
                onChange={e => handleAutonomyChange(e.target.value)}
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                <option value="ADVISORY_ONLY">ADVISORY_ONLY</option>
                <option value="APPROVE_TO_ACT">APPROVE_TO_ACT</option>
                <option value="FULL_AUTO">FULL_AUTO</option>
              </select>
            </div>
          </div>

          {pendingActions.length > 0 && (
            <div style={{ background: 'rgba(245,185,66,0.1)', border: '1px solid rgba(245,185,66,0.35)', borderRadius: 8, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F5B942', fontWeight: 600, fontSize: '0.8125rem' }}>
                <ShieldAlert size={15} /> Farmer Approval Required ({pendingActions.length})
              </div>
              {pendingActions.map(exec => (
                <div key={exec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.75rem', padding: '0.4rem 0.5rem', borderRadius: 6, background: 'var(--bg-base)' }}>
                  <div>
                    <strong>{exec.command}</strong> — <span style={{ color: 'var(--text-secondary)' }}>{exec.reason}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button onClick={() => handleApprove(exec.id)} className="btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} /> Approve
                    </button>
                    <button onClick={() => handleReject(exec.id)} className="btn-ghost" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem', color: 'var(--risk-high)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <XCircle size={12} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {actuators.map(act => {
              const isActive = act.state === 'ON' || act.state === 'OPEN'
              return (
                <div key={act.id} style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 8, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>{act.name}</span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: 4,
                      background: isActive ? 'rgba(69,212,131,0.14)' : 'rgba(248,113,113,0.14)',
                      color: isActive ? '#45D483' : '#F87171',
                    }}>
                      {act.state}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{act.type}</div>
                  <button
                    onClick={() => handleToggleOverride(act)}
                    className="btn-ghost"
                    style={{
                      marginTop: '0.25rem',
                      padding: '0.25rem 0.5rem',
                      fontSize: '0.7rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 4,
                      borderColor: act.manualOverride ? 'rgba(245,185,66,0.5)' : 'var(--border)',
                      color: act.manualOverride ? '#F5B942' : 'var(--text-secondary)',
                    }}
                  >
                    {act.manualOverride ? <Lock size={11} /> : <Unlock size={11} />}
                    {act.manualOverride ? 'Manual Override ON' : 'Auto Control'}
                  </button>
                </div>
              )
            })}
          </div>

          {/* Custom Automation Rules (Collapsible) */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.65rem' }}>
            <button
              type="button"
              onClick={() => setRulesOpen(v => !v)}
              className="btn-ghost"
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              {rulesOpen ? '▾' : '▸'} Custom Automation Rules ({customRules.length})
            </button>
            {rulesOpen && (
              <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2" style={{ fontSize: '0.75rem' }}>
                  <input
                    className="form-input"
                    placeholder="Rule name"
                    value={newRule.name}
                    onChange={e => setNewRule(r => ({ ...r, name: e.target.value }))}
                  />
                  <select className="form-input" value={newRule.metric} onChange={e => setNewRule(r => ({ ...r, metric: e.target.value }))}>
                    <option value="groundwaterEC">groundwaterEC</option>
                    <option value="soilEC">soilEC</option>
                    <option value="tds">tds</option>
                    <option value="waterLevel">waterLevel</option>
                  </select>
                  <select className="form-input" value={newRule.operator} onChange={e => setNewRule(r => ({ ...r, operator: e.target.value }))}>
                    <option value="GTE">&gt;=</option>
                    <option value="GT">&gt;</option>
                    <option value="LTE">&lt;=</option>
                    <option value="LT">&lt;</option>
                  </select>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={newRule.threshold}
                    onChange={e => setNewRule(r => ({ ...r, threshold: parseFloat(e.target.value) || 0 }))}
                  />
                  <select className="form-input" value={newRule.actionCommand} onChange={e => setNewRule(r => ({ ...r, actionCommand: e.target.value }))}>
                    <option value="STOP_BOREWELL_PUMP">STOP_BOREWELL_PUMP</option>
                    <option value="CLOSE_INTAKE_SLUICE_VALVE">CLOSE_INTAKE_SLUICE_VALVE</option>
                    <option value="OPEN_FRESHWATER_LEACHING_VALVE">OPEN_FRESHWATER_LEACHING_VALVE</option>
                    <option value="OPEN_SSD_DRAINAGE_GATE">OPEN_SSD_DRAINAGE_GATE</option>
                    <option value="ENGAGE_GYPSUM_BYPASS_VALVE">ENGAGE_GYPSUM_BYPASS_VALVE</option>
                  </select>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                    onClick={async () => {
                      await api.automation.createAutomationRule(farmId, newRule)
                      queryClient.invalidateQueries({ queryKey: ['farm-rules', farmId] })
                    }}
                  >
                    + Add Rule
                  </button>
                </div>
                {customRules.map(rule => (
                  <div key={rule.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', background: 'var(--bg-base)', padding: '0.35rem 0.6rem', borderRadius: 6 }}>
                    <span>
                      <strong>{rule.name}</strong>: {rule.metric} {rule.operator} {rule.threshold} ({rule.consecutiveRequired}x) → <code>{rule.actionCommand}</code>
                    </span>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ fontSize: '0.68rem', color: 'var(--risk-high)', padding: '0.15rem 0.45rem' }}
                      onClick={async () => {
                        await api.automation.deleteAutomationRule(farmId, rule.id)
                        queryClient.invalidateQueries({ queryKey: ['farm-rules', farmId] })
                      }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {fullAutoModalOpen && (
            <div style={{ background: 'rgba(255,85,77,0.08)', border: '1px solid rgba(255,85,77,0.4)', borderRadius: 8, padding: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#FF554D' }}>
                Confirm Explicit Opt-In for FULL_AUTO
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
                Warning: In FULL_AUTO mode, verified salinity triggers will automatically stop pumps and close/open valves without waiting for farmer approval.
              </p>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={fullAutoAck} onChange={e => setFullAutoAck(e.target.checked)} />
                <span>I understand actuators will run without approval</span>
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn-primary" disabled={!fullAutoAck} onClick={confirmEnableFullAuto} style={{ fontSize: '0.72rem', background: '#FF554D' }}>
                  Enable FULL_AUTO
                </button>
                <button type="button" className="btn-ghost" onClick={() => setFullAutoModalOpen(false)} style={{ fontSize: '0.72rem' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
