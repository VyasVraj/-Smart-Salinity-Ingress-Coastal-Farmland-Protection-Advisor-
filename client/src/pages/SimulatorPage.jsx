/**
 * Sensor Simulator & Demonstration Console — Clearly labeled simulation environment
 */
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Radio, AlertTriangle, RotateCcw, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { useFarms } from '../hooks/useFarm.js'
import { useAuth } from '../context/AuthContext.jsx'
import { SensorSimulator } from '../components/SensorSimulator.jsx'
import { api } from '../lib/api.js'

const DEMO_STEPS = [
  '1. Select a demonstration farm (Bhavnagar, Jamnagar, or Kutch).',
  '2. Open Farms → Farm Details to inspect soil, water-source, and historical baseline.',
  '3. Open IoT Devices to verify Virtual Simulator Nodes (SIMULATOR) vs physical hardware.',
  '4. Start the "Normal" or "Gradually Increasing Salinity" simulation below.',
  '5. Watch live Soil EC, Groundwater EC, and TDS updates stream via Socket.IO.',
  '6. Verify SIMULATOR and quality badges (VALID / SUSPECT / INVALID) on readings.',
  '7. Observe the deterministic Risk Engine score and trend update automatically.',
  '8. Open AI Advisor to review grounded crop, irrigation, and alert recommendations.',
  '9. Open Alert Center to inspect generated HIGH / CRITICAL alerts.',
  '10. Check Dashboard & Analytics to confirm live chart and risk distribution updates.',
  '11. Inspect Historical Trends & Forecast to verify SIMULATOR isolation from SENSOR data.',
  '12. Review HTTP / MQTT / LoRaWAN architecture in IoT Devices for future physical sensors.',
]

export default function SimulatorPage() {
  const queryClient = useQueryClient()
  const { user, authRequired } = useAuth()
  const canResetDemo = user?.role === 'ADMIN' || !authRequired
  const { data: farms = [] } = useFarms()
  const [showGuide, setShowGuide] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetMsg, setResetMsg] = useState('')

  const resetMut = useMutation({
    mutationFn: () => api.demo.reset(),
    onSuccess: (res) => {
      setConfirmReset(false)
      setResetMsg(`Demo dataset reset cleanly for: ${(res.farmsReset || []).join(', ')}. Real/manual data preserved.`)
      queryClient.invalidateQueries({ queryKey: ['farms'] })
      queryClient.invalidateQueries({ queryKey: ['farm-devices'] })
      queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    },
    onError: (err) => {
      setResetMsg(`Reset failed: ${err.message}`)
    },
  })

  return (
    <div style={{ padding: '1.5rem', maxWidth: 960, margin: '0 auto' }} className="page-enter">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 0.25rem', letterSpacing: '-0.02em' }}>
            <Radio size={20} style={{ color: '#A78BFA' }} />
            Live Sensor Simulator & Demo Console
            <span className="sim-badge" style={{ marginLeft: '0.375rem' }}>SIMULATION</span>
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Simulate sensor scenarios through the shared backend pipeline — validate → PostgreSQL → risk engine → AI agents.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={() => setShowGuide(v => !v)} style={{ fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} /> Demo Guide {showGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {canResetDemo && (!confirmReset ? (
            <button className="btn-ghost" onClick={() => { setConfirmReset(true); setResetMsg('') }} style={{ fontSize: '0.8125rem', color: 'var(--risk-medium)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <RotateCcw size={14} /> Reset Demo Data
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
              <button className="btn-primary" disabled={resetMut.isPending} onClick={() => resetMut.mutate()} style={{ fontSize: '0.75rem', background: 'var(--risk-medium)', color: '#0b1218' }}>
                {resetMut.isPending ? 'Resetting…' : 'Confirm Demo Reset'}
              </button>
              <button className="btn-ghost" onClick={() => setConfirmReset(false)} style={{ fontSize: '0.75rem' }}>Cancel</button>
            </div>
          ))}
        </div>
      </div>

      {resetMsg && (
        <div className="card" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8125rem', borderColor: 'rgba(69,212,131,0.35)', color: '#45D483' }}>
          {resetMsg}
        </div>
      )}

      {showGuide && (
        <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', borderColor: 'rgba(32,217,197,0.3)' }}>
          <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
            Guided 12-Step Showcase & Funding Walkthrough
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {DEMO_STEPS.map(s => <div key={s}>{s}</div>)}
          </div>
        </div>
      )}

      {/* Simulation disclaimer */}
      <div style={{ display: 'flex', gap: '0.75rem', padding: '0.875rem 1.125rem', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12, marginBottom: '1.25rem' }}>
        <AlertTriangle size={16} style={{ color: '#A78BFA', flexShrink: 0, marginTop: '0.125rem' }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#A78BFA', marginBottom: '0.25rem' }}>SIMULATION & DEMO ISOLATION</div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
            All readings generated here are labeled <strong>SIMULATOR</strong> in PostgreSQL and excluded from genuine <strong>SENSOR</strong> trend analytics. Demo Reset restores only the 3 sample Gujarat farms and virtual nodes.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: '1.5rem' }}>
        <SensorSimulator farms={farms} />
      </div>
    </div>
  )
}
