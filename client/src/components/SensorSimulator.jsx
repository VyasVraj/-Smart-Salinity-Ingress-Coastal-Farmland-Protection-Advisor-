import { useState, useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Play, Pause, Square, RotateCcw, Cpu } from 'lucide-react'
import { api } from '../lib/api.js'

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
    </div>
  )
}
