/**
 * HeatmapPage â€” Regional Intelligence using OpenStreetMap + Leaflet
 * No Google Maps. No API key required.
 */
import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Map, X, AlertTriangle, Filter, ChevronRight } from 'lucide-react'
import { api } from '../lib/api.js'
import { socket } from '../lib/socket.js'
import { RiskBadge, TrendBadge } from '../components/ui/Badges.jsx'
import { formatTime, formatSensor } from '../lib/utils.js'
import LeafletRiskMap from '../components/LeafletRiskMap.jsx'

const RISK_COLORS = {
  LOW: '#45D483', MEDIUM: '#F5B942', HIGH: '#FF554D', CRITICAL: '#FF2D78', UNKNOWN: 'var(--text-muted)',
}
const RISK_LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' }

function FarmDetailPanel({ farm, onClose }) {
  if (!farm) return null
  const col = RISK_COLORS[farm.riskLevel] || RISK_COLORS.UNKNOWN
  return (
    <div style={{ background: 'var(--bg-elevated)', border: `1px solid ${col}35`, borderRadius: 12, padding: '0.875rem 1rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: col, opacity: 0.7 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.625rem' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{farm.farmName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 1 }}>{farm.farmerName} · {farm.district}</div>
        </div>
        <button onClick={onClose} aria-label="Deselect farm" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.125rem' }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.625rem' }}>
        <div style={{ background: 'var(--bg-card)', borderRadius: 8, padding: '0.45rem 0.625rem' }}>
          <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>Risk Level</div>
          <RiskBadge level={farm.riskLevel} />
        </div>
        <div style={{ background: 'var(--bg-card)', borderRadius: 8, padding: '0.45rem 0.625rem' }}>
          <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>Risk Score</div>
          <div style={{ fontWeight: 800, fontSize: '1.0625rem', color: col, fontFamily: 'monospace', letterSpacing: '-0.02em', lineHeight: 1 }}>
            {farm.riskScore ?? '—'}<span style={{ fontSize: '0.625rem', color: 'var(--text-muted)', fontWeight: 400 }}>/100</span>
          </div>
        </div>
        {farm.soilEC != null && (
          <div style={{ background: 'var(--bg-card)', borderRadius: 8, padding: '0.45rem 0.625rem' }}>
            <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>Soil EC</div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{formatSensor('soilEC', farm.soilEC)} dS/m</div>
          </div>
        )}
        {farm.groundwaterEC != null && (
          <div style={{ background: 'var(--bg-card)', borderRadius: 8, padding: '0.45rem 0.625rem' }}>
            <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>GW EC</div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{formatSensor('groundwaterEC', farm.groundwaterEC)} dS/m</div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {farm.trend && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trend:</span>
            <TrendBadge trend={farm.trend} />
          </div>
        )}
        {farm.activeAlerts > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#FF554D', fontSize: '0.75rem' }}>
            <AlertTriangle size={12} /> {farm.activeAlerts} active alert{farm.activeAlerts > 1 ? 's' : ''}
          </div>
        )}
        {farm.lastUpdated && (
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Updated: {formatTime(farm.lastUpdated)}</div>
        )}
      </div>
    </div>
  )
}

export default function HeatmapPage() {
  const queryClient = useQueryClient()
  const navigate    = useNavigate()
  const [selectedFarm, setSelectedFarm] = useState(null)
  const [filterDistrict, setFilterDistrict] = useState('all')
  const [filterRisk, setFilterRisk] = useState('all')
  const [satLayer, setSatLayer] = useState('NONE') // 'NONE' | 'NDSI' | 'NDVI'
  const sentinelUrl = import.meta.env.VITE_SENTINEL_WMS_URL || ''

  const { data, isLoading } = useQuery({
    queryKey: ['map-risk'],
    queryFn: api.analytics.mapRisk,
    refetchInterval: 30000,
  })

  useEffect(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['map-risk'] })
    socket.on('risk:assessed',    refresh)
    socket.on('reading:received', refresh)
    socket.on('alert:created',    refresh)
    return () => {
      socket.off('risk:assessed',    refresh)
      socket.off('reading:received', refresh)
      socket.off('alert:created',    refresh)
    }
  }, [queryClient])

  const features  = data?.features ?? []
  const regional  = data?.regionalSummary ?? []

  const filtered = features.filter(f => {
    if (filterDistrict !== 'all' && f.district !== filterDistrict) return false
    if (filterRisk !== 'all' && f.riskLevel !== filterRisk) return false
    return true
  })

  const districts  = [...new Set(features.map(f => f.district))].sort()
  const totalFarms = features.length
  const summary    = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 }
  for (const f of features) { if (summary[f.riskLevel] !== undefined) summary[f.riskLevel]++ }

  useEffect(() => {
    if (!selectedFarm) return
    const updated = features.find(f => f.id === selectedFarm.id)
    if (updated && updated !== selectedFarm) setSelectedFarm(updated)
  }, [features]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ padding: '1.125rem 1.25rem' }} className="page-enter">
      {/* Header */}
      <div style={{ marginBottom: '0.875rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.02em' }}>
            <Map size={20} style={{ color: 'var(--accent-cyan)' }} /> Coastal Risk Map
          </h1>
          <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.08em', color: 'var(--accent-cyan)', background: 'rgba(25,230,210,0.1)', border: '1px solid rgba(25,230,210,0.2)', borderRadius: 999, padding: '2px 10px' }}>
            ● INTERACTIVE
          </span>
        </div>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem', marginBottom: 0 }}>
          Gujarat coastal farmland — live risk visualization · OpenStreetMap · Spatial IDW estimates are indicative only (isEstimated: true) and do not confirm hydraulic connection.
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-3">
        <div className="card" style={{ padding: '0.625rem 0.75rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--accent-cyan)', lineHeight: 1, fontFamily: 'monospace' }}>{totalFarms}</div>
          <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginTop: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Farms</div>
        </div>
        {['LOW','MEDIUM','HIGH','CRITICAL'].map(lvl => (
          <div key={lvl} className="card" style={{ padding: '0.625rem 0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.375rem', fontWeight: 800, color: RISK_COLORS[lvl], lineHeight: 1, fontFamily: 'monospace' }}>{summary[lvl]}</div>
            <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginTop: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{RISK_LABELS[lvl]}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.875rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <Filter size={13} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>District:</label>
          <select className="form-input" style={{ minWidth: 140 }} value={filterDistrict} onChange={e => setFilterDistrict(e.target.value)}>
            <option value="all">All Districts</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Risk:</label>
          <select className="form-input" style={{ minWidth: 140 }} value={filterRisk} onChange={e => setFilterRisk(e.target.value)}>
            <option value="all">All Risk Levels</option>
            {['LOW','MEDIUM','HIGH','CRITICAL'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        {(filterDistrict !== 'all' || filterRisk !== 'all') && (
          <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => { setFilterDistrict('all'); setFilterRisk('all') }}>
            <X size={12} /> Clear
          </button>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Satellite Layer:</span>
          {['NONE', 'NDSI', 'NDVI'].map(mode => (
            <button
              key={mode}
              type="button"
              onClick={() => setSatLayer(mode)}
              className="btn-ghost"
              style={{
                fontSize: '0.72rem',
                padding: '0.25rem 0.55rem',
                borderColor: satLayer === mode ? 'var(--accent-seafoam)' : 'var(--border)',
                background: satLayer === mode ? 'rgba(45,212,191,0.12)' : 'transparent',
                color: satLayer === mode ? 'var(--accent-seafoam)' : 'var(--text-secondary)',
              }}
            >
              {mode === 'NONE' ? 'Off' : mode === 'NDSI' ? 'NDSI (Salinity)' : 'NDVI (Crop Stress)'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: 60% Map / 40% Right Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-[60fr_40fr] gap-4 items-stretch">
        {/* Left Column: Map Card */}
        <div className="card flex flex-col" style={{ padding: '0.875rem 1rem', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="section-label" style={{ color: 'var(--accent-cyan)' }}>GUJARAT COASTAL REGION</span>
            <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
              {Object.entries(RISK_COLORS).filter(([k]) => k !== 'UNKNOWN').map(([level, color]) => (
                <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                  {RISK_LABELS[level]}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-[380px]" style={{ borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
            {satLayer !== 'NONE' && (
              <div style={{
                position: 'absolute', top: 10, right: 10, zIndex: 500, pointerEvents: 'none',
                background: 'rgba(9,26,21,0.88)', border: '1px solid rgba(45,212,191,0.35)',
                borderRadius: 8, padding: '0.35rem 0.6rem', fontSize: '0.7rem', color: '#20D9C5',
                display: 'flex', alignItems: 'center', gap: '0.4rem',
              }}>
                {!sentinelUrl && (
                  <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '1px 6px', borderRadius: 999, background: 'rgba(245,185,66,0.18)', border: '1px solid rgba(245,185,66,0.45)', color: '#F5B942' }}>
                    SIMULATED
                  </span>
                )}
                {sentinelUrl
                  ? `Sentinel-2 WMS: ${satLayer} Active`
                  : `Zonal ${satLayer} Overlay (Offline Demo)`}
              </div>
            )}
            {satLayer !== 'NONE' && !sentinelUrl && (
              <div style={{
                position: 'absolute', inset: 0, zIndex: 400, pointerEvents: 'none',
                background: satLayer === 'NDSI'
                  ? 'radial-gradient(circle at 35% 55%, rgba(255,45,120,0.22), rgba(245,185,66,0.12) 45%, transparent 75%)'
                  : 'radial-gradient(circle at 55% 45%, rgba(69,212,131,0.22), rgba(245,185,66,0.14) 50%, transparent 78%)',
              }} />
            )}
            {isLoading ? (
              <div className="skeleton" style={{ height: '100%', minHeight: 380, borderRadius: 10 }} />
            ) : (
              <LeafletRiskMap
                farms={filtered}
                selectedFarm={selectedFarm}
                onFarmSelect={setSelectedFarm}
                onViewDetails={(farmId) => navigate(`/farms/${farmId}`)}
                showPopup={false}
                wmsUrl={sentinelUrl}
                wmsLayer={satLayer}
                style={{ height: '100%', minHeight: 380, borderRadius: 10 }}
              />
            )}
          </div>
          {!isLoading && (
            <p style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.5rem', marginBottom: 0, textAlign: 'center' }}>
              {filtered.length === 0 ? 'No farms match current filters.' : 'Click a marker to inspect · Scroll to zoom · Drag to pan'}
            </p>
          )}
        </div>

        {/* Right Column: Selected Farm + By District + Farms List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
          {selectedFarm ? (
            <FarmDetailPanel farm={selectedFarm} onClose={() => setSelectedFarm(null)} />
          ) : (
            <div className="card" style={{ padding: '1.125rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
              <Map size={20} style={{ margin: '0 auto 0.5rem', opacity: 0.35 }} />
              Click a farm on the map to see details
            </div>
          )}

          {/* District breakdown */}
          {regional.length > 0 && (
            <div className="card" style={{ padding: '0.875rem 1rem' }}>
              <div className="section-label" style={{ marginBottom: '0.625rem' }}>BY DISTRICT</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {regional.map(r => (
                  <div key={r.district}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78125rem', marginBottom: '0.2rem' }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{r.district}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{r.total} {r.total === 1 ? 'farm' : 'farms'}</span>
                    </div>
                    <div style={{ display: 'flex', height: 5, borderRadius: 99, overflow: 'hidden', gap: 1 }}>
                      {r.LOW      > 0 && <div style={{ flex: r.LOW,      background: '#45D483' }} />}
                      {r.MEDIUM   > 0 && <div style={{ flex: r.MEDIUM,   background: '#F5B942' }} />}
                      {r.HIGH     > 0 && <div style={{ flex: r.HIGH,     background: '#FF554D' }} />}
                      {r.CRITICAL > 0 && <div style={{ flex: r.CRITICAL, background: '#FF2D78' }} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Farm list */}
          <div className="card" style={{ padding: '0.875rem 1rem' }}>
            <div className="section-label" style={{ marginBottom: '0.5rem' }}>FARMS ({filtered.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', maxHeight: 220, overflowY: 'auto' }}>
              {filtered.map(f => (
                <button key={f.id} onClick={() => setSelectedFarm(f)}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem',
                    width: '100%', textAlign: 'left', padding: '0.45rem 0.625rem', borderRadius: 8, fontSize: '0.8125rem',
                    background: selectedFarm?.id === f.id ? 'var(--accent-cyan-dim)' : 'var(--bg-elevated)',
                    border: `1px solid ${selectedFarm?.id === f.id ? 'rgba(25,230,210,0.28)' : 'transparent'}`,
                    cursor: 'pointer', transition: 'background 0.1s',
                  }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.farmName}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', flexShrink: 0 }}>
                    <RiskBadge level={f.riskLevel} />
                    <ChevronRight size={12} style={{ color: 'var(--text-muted)' }} />
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>No farms match current filters.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

