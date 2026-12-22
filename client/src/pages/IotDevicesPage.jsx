import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Cpu, Plus, Key, ShieldOff, CheckCircle2, AlertTriangle, RefreshCw, Wrench } from 'lucide-react'
import { api } from '../lib/api.js'
import { socket } from '../lib/socket.js'
import { useFarms } from '../hooks/useFarm.js'
import { formatTime } from '../lib/utils.js'

const STATUS_STYLE = {
  ACTIVE:           { color: '#45D483', bg: 'rgba(69,212,131,0.1)',  border: 'rgba(69,212,131,0.3)' },
  PENDING:          { color: '#F5B942', bg: 'rgba(245,185,66,0.1)',  border: 'rgba(245,185,66,0.3)' },
  PENDING_APPROVAL: { color: '#38BDF8', bg: 'rgba(56,189,248,0.12)', border: 'rgba(56,189,248,0.35)' },
  OFFLINE:          { color: '#FF554D', bg: 'rgba(255,85,77,0.1)',   border: 'rgba(255,85,77,0.3)' },
  DISABLED:         { color: '#94A3B8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.3)' },
  REVOKED:          { color: '#FF2D78', bg: 'rgba(255,45,120,0.1)',  border: 'rgba(255,45,120,0.3)' },
}

export default function IotDevicesPage() {
  const queryClient = useQueryClient()
  const { data: farms = [] } = useFarms()
  const { data: devices = [], isLoading, error } = useQuery({
    queryKey: ['iot-devices'],
    queryFn: api.iot.devices,
    refetchInterval: 15_000,
  })
  const { data: iotStatus } = useQuery({ queryKey: ['iot-status'], queryFn: api.iot.status })

  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ deviceId: '', farmId: '', name: '', deviceType: 'ESP32_WIFI_HTTP', protocol: 'HTTP', firmwareVersion: '1.0.0' })
  const [provisioned, setProvisioned] = useState(null)
  const [calDevice, setCalDevice] = useState(null)
  const [calForm, setCalForm] = useState({ sensorField: 'soilEC', method: '2-Point KCl Standard', referenceStandard: '1.413 / 12.88 mS/cm', result: 'PASS', operatorName: '', notes: '' })

  const [actionFeedback, setActionFeedback] = useState(null)

  useEffect(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    socket.on('device:discovered', refresh)
    socket.on('device:status', refresh)
    return () => {
      socket.off('device:discovered', refresh)
      socket.off('device:status', refresh)
    }
  }, [queryClient])

  const approveMut = useMutation({
    mutationFn: (id) => api.iot.setStatus(id, 'ACTIVE'),
    onSuccess: (res, id) => {
      if (res?.apiKey) {
        setProvisioned({ device: res, apiKey: res.apiKey, note: 'Approved auto-discovered device and provisioned API key.' })
      }
      setActionFeedback({ type: 'success', msg: `Approved device ${id}` })
      queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    },
    onError: (err) => setActionFeedback({ type: 'error', msg: `Approve failed: ${err.message}` }),
  })

  const registerMut = useMutation({
    mutationFn: (payload) => api.iot.registerDevice(payload),
    onSuccess: (res) => {
      setProvisioned(res)
      setShowAdd(false)
      setActionFeedback({ type: 'success', msg: `Registered device ${res.device?.deviceId}` })
      queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    },
    onError: (err) => setActionFeedback({ type: 'error', msg: err.message }),
  })

  const revokeMut = useMutation({
    mutationFn: (id) => api.iot.revokeDevice(id),
    onSuccess: (_res, id) => {
      setActionFeedback({ type: 'success', msg: `Revoked device ${id}` })
      queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    },
    onError: (err) => setActionFeedback({ type: 'error', msg: `Revoke failed: ${err.message}` }),
  })

  const rotateMut = useMutation({
    mutationFn: (id) => api.iot.rotateKey(id),
    onSuccess: (res) => {
      setProvisioned({ device: res.device, apiKey: res.apiKey, note: res.note })
      setActionFeedback({ type: 'success', msg: `Rotated API key for ${res.device?.deviceId}` })
    },
    onError: (err) => setActionFeedback({ type: 'error', msg: `Key rotation failed: ${err.message}` }),
  })

  const calMut = useMutation({
    mutationFn: ({ id, data }) => api.iot.addCalibration(id, data),
    onSuccess: (_res, vars) => {
      setCalDevice(null)
      setActionFeedback({ type: 'success', msg: `Calibration recorded for ${vars.id}` })
      queryClient.invalidateQueries({ queryKey: ['iot-devices'] })
    },
    onError: (err) => setActionFeedback({ type: 'error', msg: `Calibration failed: ${err.message}` }),
  })

  return (
    <div style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto' }} className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>IoT Devices & Sensors</h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Onboard ESP32 / LoRaWAN / RS485 nodes, manage device API keys, and track calibration status
          </p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(f => ({ ...f, farmId: f.farmId || farms[0]?.id || '' })); setShowAdd(v => !v) }}>
          <Plus size={14} /> Register Device
        </button>
      </div>

      {/* Transport status */}
      <div className="card" style={{ padding: '0.875rem 1rem', marginBottom: '1.25rem', display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.8125rem' }}>
        <span><strong>HTTP Ingestion:</strong> <code>/api/iot/telemetry</code></span>
        <span><strong>MQTT Broker:</strong> {iotStatus?.mqtt?.enabled ? (iotStatus.mqtt.connected ? 'Connected' : 'Disconnected') : 'Disabled (HTTP-only mode)'}</span>
        <span><strong>LoRaWAN Webhook:</strong> <code>/api/iot/lorawan/uplink</code></span>
      </div>

      {/* One-time API Key Banner */}
      {provisioned && (
        <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', borderColor: 'rgba(69,212,131,0.4)', background: 'rgba(69,212,131,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <strong style={{ color: '#45D483', fontSize: '0.875rem' }}>Device Credentials Provisioned ({provisioned.device?.deviceId})</strong>
            <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => setProvisioned(null)}>Dismiss</button>
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{provisioned.note}</p>
          <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', padding: '0.625rem', borderRadius: 6, background: 'var(--bg-base)', border: '1px solid var(--border)', wordBreak: 'break-all' }}>
            x-device-key: {provisioned.apiKey}
          </div>
        </div>
      )}

      {/* Register Form */}
      {showAdd && (
        <form
          className="card"
          style={{ padding: '1.25rem', marginBottom: '1.25rem', display: 'grid', gap: '0.875rem' }}
          onSubmit={(e) => { e.preventDefault(); registerMut.mutate(form) }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Device ID</label>
              <input required className="form-input" style={{ width: '100%' }} placeholder="ESP32-GUJ-001" value={form.deviceId} onChange={e => setForm(f => ({ ...f, deviceId: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Device Name</label>
              <input required className="form-input" style={{ width: '100%' }} placeholder="Field Node North" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Assigned Farm</label>
              <select required className="form-input" style={{ width: '100%' }} value={form.farmId} onChange={e => setForm(f => ({ ...f, farmId: e.target.value }))}>
                {farms.map(f => <option key={f.id} value={f.id}>{f.farmName} ({f.district})</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Device Type</label>
              <select className="form-input" style={{ width: '100%' }} value={form.deviceType} onChange={e => setForm(f => ({ ...f, deviceType: e.target.value }))}>
                <option value="ESP32_WIFI_HTTP">ESP32 / ESP32-S3 (Wi-Fi)</option>
                <option value="ESP32_LORAWAN">ESP32 + LoRaWAN (IN865)</option>
                <option value="RS485_GATEWAY">RS485 / Modbus Gateway</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Protocol</label>
              <select className="form-input" style={{ width: '100%' }} value={form.protocol} onChange={e => setForm(f => ({ ...f, protocol: e.target.value }))}>
                <option value="HTTP">HTTP Telemetry</option>
                <option value="MQTT">MQTT (Mosquitto)</option>
                <option value="LORAWAN">LoRaWAN (ChirpStack)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Firmware Version</label>
              <input className="form-input" style={{ width: '100%' }} value={form.firmwareVersion} onChange={e => setForm(f => ({ ...f, firmwareVersion: e.target.value }))} />
            </div>
          </div>
          {registerMut.error && <div style={{ color: '#FF554D', fontSize: '0.8125rem' }}>{registerMut.error.message}</div>}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" disabled={registerMut.isPending} className="btn-primary">{registerMut.isPending ? 'Registering…' : 'Create & Generate Key'}</button>
            <button type="button" className="btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Calibration Modal/Panel */}
      {calDevice && (
        <form
          className="card"
          style={{ padding: '1.25rem', marginBottom: '1.25rem', borderColor: 'rgba(32,217,197,0.35)' }}
          onSubmit={(e) => { e.preventDefault(); calMut.mutate({ id: calDevice, data: calForm }) }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.75rem' }}>Record Sensor Calibration — {calDevice}</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3" style={{ marginBottom: '0.75rem' }}>
            <select className="form-input" value={calForm.sensorField} onChange={e => setCalForm(f => ({ ...f, sensorField: e.target.value }))}>
              <option value="soilEC">Soil EC (dS/m)</option>
              <option value="groundwaterEC">Groundwater EC (dS/m)</option>
              <option value="soilPH">Soil pH</option>
              <option value="moisture">Moisture (%)</option>
              <option value="waterLevel">Water Level (m)</option>
            </select>
            <input required className="form-input" placeholder="Reference Standard" value={calForm.referenceStandard} onChange={e => setCalForm(f => ({ ...f, referenceStandard: e.target.value }))} />
            <input required className="form-input" placeholder="Operator Name" value={calForm.operatorName} onChange={e => setCalForm(f => ({ ...f, operatorName: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn-primary">Save Calibration</button>
            <button type="button" className="btn-ghost" onClick={() => setCalDevice(null)}>Cancel</button>
          </div>
        </form>
      )}

      {actionFeedback && (
        <div className="card" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.8125rem', color: actionFeedback.type === 'error' ? '#FF554D' : '#45D483', borderColor: actionFeedback.type === 'error' ? 'rgba(255,85,77,0.35)' : 'rgba(69,212,131,0.35)' }}>
          {actionFeedback.msg}
        </div>
      )}

      {error && <div className="card" style={{ padding: '1rem', color: '#FF554D' }}>Failed to load devices: {error.message}</div>}
      {isLoading && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading IoT devices…</div>}

      {!isLoading && devices.length === 0 && (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          No physical IoT devices registered yet. Register a device above to generate credentials and connect hardware.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {devices.map(dev => {
          const st = STATUS_STYLE[dev.computedStatus] || STATUS_STYLE.PENDING
          const isVirtual = dev.protocol === 'SIMULATOR' || dev.deviceType === 'VIRTUAL_SIMULATOR'
          return (
            <div key={dev.id} className="card" style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Cpu size={15} style={{ color: isVirtual ? '#A78BFA' : 'var(--accent-cyan)' }} />
                  <strong style={{ fontSize: '0.9375rem' }}>{dev.name}</strong>
                  <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{dev.deviceId}</code>
                  <span style={{ fontSize: '0.625rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, color: isVirtual ? '#A78BFA' : '#20D9C5', background: isVirtual ? 'rgba(139,92,246,0.12)' : 'rgba(32,217,197,0.12)', border: `1px solid ${isVirtual ? 'rgba(139,92,246,0.3)' : 'rgba(32,217,197,0.3)'}` }}>
                    {isVirtual ? 'VIRTUAL (SIMULATOR)' : 'PHYSICAL HARDWARE'}
                  </span>
                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '2px 8px', borderRadius: 999, color: st.color, background: st.bg, border: `1px solid ${st.border}` }}>
                    {dev.computedStatus}
                  </span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.375rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <span>Farm: {dev.farm?.farmName || dev.farmId}</span>
                  <span>Protocol: {dev.protocol}</span>
                  <span>Last Seen: {dev.lastSeenAt ? formatTime(dev.lastSeenAt) : 'Never'}</span>
                  {dev.batteryLevel != null && <span>Battery: {dev.batteryLevel}%</span>}
                  {dev.signalRssi != null && <span>RSSI: {dev.signalRssi} dBm</span>}
                  <span>Calibration: {dev.latestCalibration ? `${dev.latestCalibration.result} (${dev.latestCalibration.sensorField})` : 'UNCALIBRATED'}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {dev.status === 'PENDING_APPROVAL' && (
                  <button
                    className="btn-primary"
                    style={{ fontSize: '0.75rem' }}
                    disabled={approveMut.isPending}
                    onClick={() => approveMut.mutate(dev.deviceId)}
                  >
                    <CheckCircle2 size={13} /> Approve & Provision Key
                  </button>
                )}
                <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => setCalDevice(dev.deviceId)}>
                  <Wrench size={13} /> Calibrate
                </button>
                <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => rotateMut.mutate(dev.deviceId)}>
                  <Key size={13} /> Rotate Key
                </button>
                {dev.status !== 'REVOKED' && (
                  <button className="btn-ghost" style={{ fontSize: '0.75rem', color: '#FF554D' }} onClick={() => revokeMut.mutate(dev.deviceId)}>
                    <ShieldOff size={13} /> Revoke
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
