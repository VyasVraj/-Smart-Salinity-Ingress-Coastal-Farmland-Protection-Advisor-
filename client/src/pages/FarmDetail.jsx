import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { ArrowLeft, MapPin, AlertTriangle, Cpu, MessageSquare, TrendingUp, GitBranch, FlaskConical, Wheat, Radio } from 'lucide-react'
import { useFarm, useFarmReadings } from '../hooks/useFarm.js'
import { useActivityTimeline } from '../hooks/useActivityTimeline.js'
import { RiskBadge, TrendBadge, DemoBadge, LiveBadge } from '../components/ui/Badges.jsx'
import { MetricCard, getECStatus, getTDSStatus, getPHStatus } from '../components/ui/MetricCard.jsx'
import { SalinityTrendChart, RiskScoreChart } from '../components/charts/SalinityCharts.jsx'
import { ActivityTimeline } from '../components/ActivityTimeline.jsx'
import { ReadingForm } from '../components/ReadingForm.jsx'
import { AIChatAdvisor } from '../components/AIChatAdvisor.jsx'
import { ExplainableRiskScore } from '../components/ExplainableRiskScore.jsx'
import { formatTime } from '../lib/utils.js'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api.js'
import { formatSensor } from '../lib/utils.js'

const TABS = ['Overview', 'Digital Twin', 'Risk Explained', 'Charts', 'AI Advisory', 'Alerts', 'Agent Activity', 'Manual Entry', 'SHC & Subsidies', 'Chat']

function riskCol(level) {
  return { LOW: 'var(--risk-low)', MEDIUM: 'var(--risk-medium)', HIGH: 'var(--risk-high)', CRITICAL: 'var(--risk-critical)' }[level] || 'var(--text-muted)'
}

function AdvisoryCard({ advisory }) {
  let content
  try { content = JSON.parse(advisory.content) } catch { content = { message: advisory.content } }
  const isDemo = JSON.stringify(content).includes('[DEMO]') || JSON.stringify(content).includes('[SAMPLE')
  const titles = {
    MONITORING: 'Monitoring Analysis', CROP: 'Crop Advisory',
    IRRIGATION: 'Irrigation Guidance', RECLAMATION: 'Land Reclamation Plan',
    ALERT: 'Farmer Alert', HEALTH_SUMMARY: 'Coastal Farmland Health Summary', CHAT: 'Chat Response',
  }

  return (
    <div className="card" style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{titles[advisory.type] || advisory.type}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {isDemo && <DemoBadge />}
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatTime(advisory.createdAt)}</span>
        </div>
      </div>
      {content.conditionSummary && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{content.conditionSummary}</p>}
      {content.overallHealth && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: 6, background: 'var(--bg-elevated)', color: 'var(--accent-cyan)' }}>
              Health: {content.overallHealth} ({content.healthScore}/100)
            </span>
            {content.urgency && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Urgency: {content.urgency}</span>}
          </div>
          {content.salinityStatus && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{content.salinityStatus}</p>}
          {content.mainRisk && <p style={{ fontSize: '0.8125rem', color: 'var(--risk-medium)' }}>Primary Risk: {content.mainRisk}</p>}
          {content.trendSummary && <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{content.trendSummary}</p>}
          {content.topActions?.length > 0 && (
            <ul style={{ margin: '0.25rem 0 0', padding: 0, listStyle: 'none' }}>
              {content.topActions.map((a, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--accent-seafoam)', flexShrink: 0 }}>{i + 1}.</span>{a}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {content.recommendations && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
          {content.recommendations.slice(0, 3).map((r, i) => (
            <div key={i} style={{ background: 'var(--bg-elevated)', borderRadius: 7, padding: '0.625rem 0.75rem', fontSize: '0.8125rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{r.crop}</span>
                <span style={{ fontSize: '0.75rem', color: r.suitability === 'HIGH' ? 'var(--risk-low)' : r.suitability === 'MODERATE' ? 'var(--risk-medium)' : 'var(--text-muted)' }}>{r.suitability}</span>
              </div>
              <p style={{ color: 'var(--text-muted)' }}>{r.reason}</p>
            </div>
          ))}
        </div>
      )}
      {content.irrigationGuidance && (
        <ul style={{ margin: '0.5rem 0 0', padding: 0, listStyle: 'none' }}>
          {content.irrigationGuidance.slice(0, 4).map((g, i) => (
            <li key={i} style={{ display: 'flex', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
              <span style={{ color: 'var(--accent-seafoam)', flexShrink: 0 }}>·</span>{g}
            </li>
          ))}
        </ul>
      )}
      {content.immediateActions && (
        <div style={{ marginTop: '0.5rem' }}>
          <div className="section-label" style={{ marginBottom: '0.375rem', color: 'var(--risk-medium)' }}>Immediate Actions</div>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {content.immediateActions.slice(0, 3).map((a, i) => (
              <li key={i} style={{ display: 'flex', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                <span style={{ color: 'var(--risk-medium)', flexShrink: 0 }}>{i + 1}.</span>{a}
              </li>
            ))}
          </ul>
        </div>
      )}
      {content.alertTitle && (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--risk-medium)', marginBottom: '0.375rem' }}>{content.alertTitle}</p>
          {content.situationExplained && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{content.situationExplained}</p>}
          {content.topThreeActions && (
            <ul style={{ margin: '0.5rem 0 0', padding: 0, listStyle: 'none' }}>
              {content.topThreeActions.map((a, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--risk-medium)', flexShrink: 0 }}>{i + 1}.</span>{a}
                </li>
              ))}
            </ul>
          )}
          {content.encouragingClose && <p style={{ fontSize: '0.8125rem', color: 'var(--risk-low)', fontStyle: 'italic', marginTop: '0.5rem' }}>{content.encouragingClose}</p>}
        </div>
      )}
      {content.question && (
        <div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.25rem' }}>Q: {content.question}</p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{content.answer}</p>
        </div>
      )}
    </div>
  )
}

export default function FarmDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('Overview')

  const { data: farm, isLoading } = useFarm(id)
  const { data: readings = [] } = useFarmReadings(id)
  const { events } = useActivityTimeline(id)

  const resolveMutation = useMutation({
    mutationFn: (alertId) => api.alerts.resolve(alertId),
    onSuccess: () => queryClient.invalidateQueries(['farm', id]),
  })

  if (isLoading) return (
    <div style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading farm data…</div>
  )
  if (!farm) return (
    <div style={{ padding: '1.5rem', color: 'var(--risk-high)', fontSize: '0.875rem' }}>Farm not found</div>
  )

  const latestReading = farm.readings?.[0]
  const latestRisk = farm.riskAssessments?.[0]
  const activeAlerts = farm.alerts?.filter(a => a.status === 'ACTIVE') || []
  const level = latestRisk?.riskLevel || 'UNKNOWN'

  return (
    <div style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto' }}>
      {/* Back + header */}
      <div style={{ marginBottom: '1.25rem' }}>
        <button
          className="btn-ghost"
          style={{ padding: '0.375rem 0.5rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}
          onClick={() => navigate('/farms')}
        >
          <ArrowLeft size={14} /> Back to My Farms
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 0.375rem' }}>
              {farm.farmName}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                <MapPin size={12} /> {farm.farmerName} · {farm.district}
              </span>
              {farm.currentCrop && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <Wheat size={12} /> {farm.currentCrop} · {farm.landArea} ha
                </span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <LiveBadge />
            {latestRisk && <RiskBadge level={level} size="lg" />}
          </div>
        </div>

        {/* Risk score hero */}
        {latestRisk && (
          <div style={{
            marginTop: '1rem',
            background: `linear-gradient(135deg, ${riskCol(level)}14, transparent)`,
            border: `1px solid ${riskCol(level)}30`,
            borderRadius: 10,
            padding: '1rem 1.25rem',
            display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap'
          }}>
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Farm Health Score</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: riskCol(level), lineHeight: 1 }}>
                {100 - latestRisk.riskScore}<span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 400 }}>/100</span>
              </div>
            </div>
            <div style={{ width: 1, height: 48, background: 'var(--border)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Risk Score</div>
              <div style={{ fontSize: '1.375rem', fontWeight: 700, color: riskCol(level) }}>{latestRisk.riskScore}/100</div>
            </div>
            <div style={{ width: 1, height: 48, background: 'var(--border)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>Trend</div>
              <TrendBadge trend={latestRisk.trend} />
            </div>
            {activeAlerts.length > 0 && (
              <>
                <div style={{ width: 1, height: 48, background: 'var(--border)', flexShrink: 0 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: 'var(--risk-high)' }}>
                  <AlertTriangle size={15} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{activeAlerts.length} active alert{activeAlerts.length > 1 ? 's' : ''}</span>
                </div>
              </>
            )}
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn-ghost" onClick={() => navigate('/what-if')}>Run What-If</button>
              <button className="btn-ghost" onClick={() => navigate('/advisory')}>AI Advisor</button>
            </div>
          </div>
        )}
      </div>

      {/* Alerts banner */}
      {activeAlerts.length > 0 && (
        <div style={{ background: 'rgba(228,87,86,0.07)', border: '1px solid rgba(228,87,86,0.2)', borderRadius: 10, padding: '0.875rem 1.125rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
            <AlertTriangle size={15} style={{ color: 'var(--risk-high)' }} />
            <span style={{ fontWeight: 600, color: 'var(--risk-high)', fontSize: '0.875rem' }}>{activeAlerts.length} Active Alert{activeAlerts.length > 1 ? 's' : ''}</span>
          </div>
          {activeAlerts.slice(0, 2).map(alert => (
            <div key={alert.id} style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.125rem' }}>{alert.title}</div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
        {TABS.map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'Overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          {latestReading && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <span className="section-label">Latest Reading</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatTime(latestReading.timestamp)}</span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 600, padding: '1px 7px', borderRadius: 999, background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: latestReading.source === 'SENSOR' ? '#45D483' : 'var(--accent-cyan)' }}>
                  {latestReading.source}
                </span>
                {latestReading.qualityStatus && latestReading.qualityStatus !== 'VALID' && (
                  <span style={{ fontSize: '0.6875rem', fontWeight: 600, padding: '1px 7px', borderRadius: 999, background: 'rgba(245,185,66,0.12)', border: '1px solid rgba(245,185,66,0.3)', color: '#F5B942' }}>
                    {latestReading.qualityStatus}
                  </span>
                )}
                {latestReading.source === 'SIMULATOR' && <DemoBadge />}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
                <MetricCard label="Soil EC"        value={latestReading.soilEC}        unit="dS/m" status={getECStatus(latestReading.soilEC)} />
                <MetricCard label="Groundwater EC" value={latestReading.groundwaterEC} unit="dS/m" status={getECStatus(latestReading.groundwaterEC)} />
                <MetricCard label="TDS"            value={latestReading.tds}           unit="ppm"  status={getTDSStatus(latestReading.tds)} />
                <MetricCard label="Soil pH"        value={latestReading.soilPH}                    status={getPHStatus(latestReading.soilPH)} />
                <MetricCard label="Moisture"       value={latestReading.moisture}      unit="%"    status="neutral" />
                <MetricCard label="Water Level"    value={latestReading.waterLevel}    unit="m"    status="neutral" />
              </div>
            </div>
          )}

          {latestRisk && (
            <div className="card" style={{ padding: '1rem 1.25rem' }}>
              <div className="section-label" style={{ marginBottom: '0.625rem' }}>Risk Assessment</div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{latestRisk.reasoningSummary}</p>
              <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Change: {latestRisk.trendChangePercent}% · Score: {latestRisk.riskScore}/100
              </div>
            </div>
          )}

          <div className="card" style={{ padding: '1rem 1.25rem' }}>
            <div className="section-label" style={{ marginBottom: '0.75rem' }}>Farm Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem 1.25rem' }}>
              {[
                ['Location', farm.location], ['Soil Type', farm.soilType],
                ['Irrigation', farm.irrigationSource], ['Area', `${farm.landArea} hectares`],
                ['Coordinates', `${farm.latitude?.toFixed(4)}, ${farm.longitude?.toFixed(4)}`],
              ].map(([k, v]) => v && (
                <div key={k}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginBottom: '0.125rem' }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'Digital Twin' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Farm Digital Twin — inline since the component file may still be creating */}
          <div className="digital-twin">
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${riskCol(level)}18`, border: `1px solid ${riskCol(level)}35`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Radio size={14} style={{ color: riskCol(level) }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-cyan)' }}>Farm Digital Twin</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 2 }}>{farm.farmName} · {farm.district}</div>
              </div>
              {latestRisk && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: riskCol(level), lineHeight: 1, fontFamily: 'monospace' }}>{latestRisk.riskScore}</div>
                  <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Risk Score</div>
                </div>
              )}
            </div>

            {/* Twin Grid */}
            <div className="digital-twin__grid">
              {[
                {
                  icon: '🌱',
                  label: 'Soil EC',
                  value: latestReading?.soilEC != null ? `${formatSensor('soilEC', latestReading.soilEC)} dS/m` : '—',
                  sub: latestReading?.soilEC != null
                    ? (latestReading.soilEC < 2 ? 'Normal' : latestReading.soilEC < 4 ? 'Elevated' : latestReading.soilEC < 8 ? 'High' : 'Critical')
                    : 'No reading',
                  color: latestReading?.soilEC != null
                    ? (latestReading.soilEC < 2 ? '#45D483' : latestReading.soilEC < 4 ? '#F5B942' : latestReading.soilEC < 8 ? '#FF554D' : '#FF2D78')
                    : 'var(--text-muted)',
                },
                {
                  icon: '💧',
                  label: 'Groundwater',
                  value: latestReading?.groundwaterEC != null ? `${formatSensor('groundwaterEC', latestReading.groundwaterEC)} dS/m` : '—',
                  sub: 'Groundwater EC',
                  color: 'var(--accent-cyan)',
                },
                {
                  icon: '🌾',
                  label: 'Crop',
                  value: farm.currentCrop || '—',
                  sub: farm.landArea ? `${farm.landArea} ha` : 'Area unknown',
                  color: '#45D483',
                },
                {
                  icon: '📡',
                  label: 'Sensors',
                  value: latestReading ? 'LIVE' : 'NO DATA',
                  sub: latestReading ? formatTime(latestReading.timestamp) : 'Submit a reading',
                  color: latestReading ? '#45D483' : 'var(--text-muted)',
                },
                {
                  icon: '🔬',
                  label: 'TDS',
                  value: latestReading?.tds != null ? `${formatSensor('tds', latestReading.tds)} ppm` : '—',
                  sub: latestReading?.tds != null ? (latestReading.tds < 1000 ? 'Normal' : latestReading.tds < 2000 ? 'Elevated' : 'High') : 'No reading',
                  color: latestReading?.tds != null
                    ? (latestReading.tds < 1000 ? '#45D483' : latestReading.tds < 2000 ? '#F5B942' : '#FF554D')
                    : 'var(--text-muted)',
                },
                {
                  icon: '📊',
                  label: 'Risk Level',
                  value: level,
                  sub: latestRisk?.trend?.replace(/_/g, ' ') || '—',
                  color: riskCol(level),
                },
                {
                  icon: '🌊',
                  label: 'pH',
                  value: latestReading?.soilPH != null ? latestReading.soilPH.toFixed(1) : '—',
                  sub: latestReading?.soilPH != null ? (latestReading.soilPH >= 5.5 && latestReading.soilPH <= 7.5 ? 'Optimal' : 'Watch') : 'No reading',
                  color: latestReading?.soilPH != null ? (latestReading.soilPH >= 5.5 && latestReading.soilPH <= 7.5 ? '#45D483' : '#F5B942') : 'var(--text-muted)',
                },
                {
                  icon: '💦',
                  label: 'Moisture',
                  value: latestReading?.moisture != null ? `${Number(latestReading.moisture).toFixed(1)}%` : '—',
                  sub: 'Soil moisture',
                  color: 'var(--accent-blue)',
                },
              ].map((cell) => (
                <div key={cell.label} className="digital-twin__cell">
                  <span className="digital-twin__icon">{cell.icon}</span>
                  <div className="digital-twin__label">{cell.label}</div>
                  <div className="digital-twin__value" style={{ color: cell.color }}>{cell.value}</div>
                  <div className="digital-twin__sub">{cell.sub}</div>
                </div>
              ))}
            </div>

            {/* Salinity risk bar */}
            {latestRisk && (
              <div style={{ marginTop: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.625rem', color: 'var(--text-muted)', marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <span>Salinity Risk Index</span>
                  <span style={{ color: riskCol(level), fontWeight: 700 }}>{latestRisk.riskScore}/100 — {level}</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-base)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 99,
                    background: `linear-gradient(90deg, ${riskCol(level)}70, ${riskCol(level)})`,
                    width: `${Math.min(100, latestRisk.riskScore)}%`,
                    transition: 'width 0.6s ease',
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* Farm info grid */}
          <div className="card" style={{ padding: '1rem 1.25rem' }}>
            <div className="section-label" style={{ marginBottom: '0.875rem' }}>Farm Properties</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem 1.25rem' }}>
              {[
                ['Farmer', farm.farmerName],
                ['Location', farm.location],
                ['Soil Type', farm.soilType],
                ['Irrigation', farm.irrigationSource],
                ['Area', `${farm.landArea} hectares`],
                ['Coordinates', farm.latitude ? `${farm.latitude.toFixed(4)}, ${farm.longitude.toFixed(4)}` : null],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginBottom: '0.125rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{k}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'Risk Explained' && <ExplainableRiskScore farmId={id} />}

      {tab === 'Charts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div className="section-label" style={{ marginBottom: '1rem' }}>Salinity Trend (last 60 readings)</div>
            <SalinityTrendChart readings={readings} />
          </div>
          <div className="card" style={{ padding: '1.25rem' }}>
            <div className="section-label" style={{ marginBottom: '1rem' }}>Risk Score Over Time</div>
            <RiskScoreChart riskAssessments={farm.riskAssessments} />
          </div>
        </div>
      )}

      {tab === 'AI Advisory' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(farm.advisories?.filter(a => a.type !== 'CHAT')?.length ?? 0) === 0 && (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No advisories yet. Submit a reading to trigger AI agents.
            </div>
          )}
          {farm.advisories?.filter(a => a.type !== 'CHAT').map(advisory => (
            <AdvisoryCard key={advisory.id} advisory={advisory} />
          ))}
        </div>
      )}

      {tab === 'Alerts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {(farm.alerts?.length ?? 0) === 0 && (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No alerts for this farm.</div>
          )}
          {farm.alerts?.map(alert => {
            const col = riskCol(alert.severity)
            return (
              <div key={alert.id} className="card" style={{ padding: '1rem', opacity: alert.status === 'RESOLVED' ? 0.55 : 1, borderColor: col + '30' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.375rem' }}>
                      <AlertTriangle size={14} style={{ color: col, flexShrink: 0 }} />
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{alert.title}</span>
                      <span style={{ fontSize: '0.6875rem', color: col, background: col + '18', border: `1px solid ${col}30`, borderRadius: 4, padding: '0.1rem 0.4rem' }}>{alert.severity}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{alert.message}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>{formatTime(alert.createdAt)}</p>
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    {alert.status === 'ACTIVE' && (
                      <button className="btn-ghost" style={{ fontSize: '0.8125rem' }} onClick={() => resolveMutation.mutate(alert.id)}>Resolve</button>
                    )}
                    {alert.status === 'RESOLVED' && <span style={{ fontSize: '0.75rem', color: 'var(--risk-low)' }}>✓ Resolved</span>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'Agent Activity' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div className="section-label">Real-Time Agent Activity</div>
            <LiveBadge />
          </div>
          <ActivityTimeline events={events} />
          {events.length === 0 && (farm.agentRuns?.length ?? 0) > 0 && (
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <div className="section-label" style={{ marginBottom: '0.5rem' }}>Historical Agent Runs</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                {farm.agentRuns.slice(0, 15).map(run => (
                  <div key={run.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.8125rem', background: 'var(--bg-elevated)', borderRadius: 7, padding: '0.5rem 0.75rem' }}>
                    <span style={{ fontWeight: 600, color: run.status === 'COMPLETED' ? 'var(--risk-low)' : run.status === 'FAILED' ? 'var(--risk-high)' : 'var(--risk-medium)' }}>
                      {run.status === 'COMPLETED' ? '✓' : run.status === 'FAILED' ? '✗' : '⟳'} {run.agentName}
                    </span>
                    <span style={{ color: 'var(--text-muted)', flex: 1 }}>{run.triggerReason}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{formatTime(run.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'Manual Entry' && (
        <div className="card" style={{ padding: '1.25rem' }}>
          <div className="section-label" style={{ marginBottom: '0.5rem' }}>Submit Manual Reading</div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '1rem', lineHeight: 1.6 }}>
            Submitting a reading triggers the full pipeline: validation â†’ PostgreSQL â†’ risk engine â†’ AI agent orchestration â†’ real-time update.
          </p>
          <ReadingForm farmId={id} onSuccess={() => {}} />
        </div>
      )}

      {tab === 'SHC & Subsidies' && (
        <ShcAndSchemesPanel farmId={id} />
      )}

      {tab === 'Chat' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={15} style={{ color: 'var(--accent-seafoam)' }} />
            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>AI Farm Advisor Chat</span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>— answers based on your farm data</span>
          </div>
          <AIChatAdvisor farmId={id} farmName={farm.farmName} />
        </div>
      )}
    </div>
  )
}

function ShcAndSchemesPanel({ farmId }) {
  const queryClient = useQueryClient()
  const [shcText, setShcText] = useState('Soil EC: 5.4 dS/m\npH: 8.6\nSAR: 12.4\nRSC: 2.8\nNitrogen: 180\nPhosphorus: 22\nPotassium: 240')
  const [scanResult, setScanResult] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [labCsv, setLabCsv] = useState('sampledAt,method,soilEC,groundwaterEC,tds,soilPH,labName,labelRiskLevel\n2026-12-15,ECe,4.8,2.9,1850,7.6,Navsari Soil Lab,HIGH')
  const [labImportRes, setLabImportRes] = useState(null)

  const { data: schemesData } = useQuery({
    queryKey: ['farm-schemes', farmId],
    queryFn: () => api.automation.schemes(farmId),
    enabled: Boolean(farmId),
  })

  const [editableFields, setEditableFields] = useState(null)

  const handleScan = async (imageBase64 = null) => {
    setScanning(true)
    try {
      const res = await api.automation.scanShc(farmId, imageBase64 ? { imageBase64 } : { rawText: shcText })
      setScanResult(res)
      setEditableFields({ ...(res.extracted || {}) })
    } finally {
      setScanning(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => handleScan(String(reader.result))
    reader.readAsDataURL(file)
  }

  const applyAsReading = async () => {
    const ex = editableFields || scanResult?.extracted
    if (!ex) return
    await api.readings.create({
      farmId,
      soilEC: ex.soilEC !== null && ex.soilEC !== '' ? Number(ex.soilEC) : 2.5,
      groundwaterEC: 1.8,
      tds: Math.round((ex.soilEC !== null && ex.soilEC !== '' ? Number(ex.soilEC) : 2.5) * 640),
      soilPH: ex.soilPH !== null && ex.soilPH !== '' ? Number(ex.soilPH) : 7.5,
      moisture: 40,
      waterLevel: 5,
      sar: ex.sar !== null && ex.sar !== '' ? Number(ex.sar) : undefined,
      rsc: ex.rsc !== null && ex.rsc !== '' ? Number(ex.rsc) : undefined,
      nitrogen: ex.nitrogen !== null && ex.nitrogen !== '' ? Number(ex.nitrogen) : undefined,
      phosphorus: ex.phosphorus !== null && ex.phosphorus !== '' ? Number(ex.phosphorus) : undefined,
      potassium: ex.potassium !== null && ex.potassium !== '' ? Number(ex.potassium) : undefined,
      source: 'MANUAL',
    })
    queryClient.invalidateQueries({ queryKey: ['farm', farmId] })
    setScanResult(prev => ({ ...prev, applied: true }))
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="section-label" style={{ color: 'var(--accent-seafoam)' }}>SOIL HEALTH CARD (SHC) OCR SCANNER</div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
          Upload a Gujarat Soil Health Card photo or paste lab text to extract EC, pH, SAR, RSC, and NPK values.
        </p>
        <input type="file" accept="image/*" onChange={handleFileChange} className="form-input" style={{ fontSize: '0.8rem' }} />
        <textarea
          className="form-input"
          rows={4}
          value={shcText}
          onChange={e => setShcText(e.target.value)}
          style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
        />
        <button className="btn-primary" onClick={() => handleScan(null)} disabled={scanning}>
          {scanning ? 'Scanning SHC...' : 'Extract Lab Parameters'}
        </button>
        {scanResult?.extracted && editableFields && (
          <div style={{ background: 'var(--bg-elevated)', padding: '0.75rem', borderRadius: 8, fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div><strong>Review Extracted Values</strong> — Confidence: {Math.round((scanResult.confidence || 0) * 100)}% ({scanResult.foundCount}/7 fields)</div>
            {scanResult.languageWarning && (
              <div style={{ color: '#F5B942', fontSize: '0.72rem' }}>{scanResult.languageWarning}</div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                ['soilEC', 'Soil EC (dS/m)'],
                ['soilPH', 'Soil pH'],
                ['sar', 'SAR'],
                ['rsc', 'RSC'],
                ['nitrogen', 'N (kg/ha)'],
                ['phosphorus', 'P (kg/ha)'],
                ['potassium', 'K (kg/ha)'],
              ].map(([key, label]) => {
                const conf = scanResult.fieldConfidences?.[key] ?? (scanResult.extracted[key] !== null ? 0.9 : 0)
                const borderCol = conf >= 0.8 ? 'rgba(69,212,131,0.45)' : 'rgba(245,185,66,0.45)'
                return (
                  <label key={key} style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    <span>{label} ({Math.round(conf * 100)}%)</span>
                    <input
                      type="number"
                      step="any"
                      className="form-input"
                      style={{ fontSize: '0.75rem', padding: '0.25rem 0.4rem', borderColor: borderCol }}
                      value={editableFields[key] ?? ''}
                      onChange={e => setEditableFields(prev => ({ ...prev, [key]: e.target.value === '' ? null : e.target.value }))}
                    />
                  </label>
                )
              })}
            </div>
            <button className="btn-primary" onClick={applyAsReading} disabled={scanResult.applied} style={{ justifyContent: 'center' }}>
              {scanResult.applied ? '✓ Confirmed & Applied' : 'Confirm and apply'}
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="section-label" style={{ color: '#45D483' }}>GUJARAT & CENTRAL GOVERNMENT SUBSIDY MATCHER</div>
        {(schemesData?.schemes || []).map(sc => (
          <div key={sc.id} style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '0.75rem', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{sc.name}</strong>
              <span style={{ fontSize: '0.68rem', color: '#45D483', fontWeight: 700 }}>{sc.subsidyPercent}</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.35rem 0' }}>{sc.eligibilityReason}</p>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Docs: {(sc.requiredDocuments || []).join(', ')} ·{' '}
              <a href={sc.portalUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>Portal ↗</a>
            </div>
          </div>
        ))}
      </div>

      <div className="card lg:col-span-2" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="section-label" style={{ color: 'var(--accent-cyan)' }}>LAB SAMPLES CSV IMPORT (FUTURE ML TRAINING DATA)</div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
          Import verified laboratory samples (`sampledAt,method,soilEC,groundwaterEC,tds,soilPH,labName,labelRiskLevel`).
        </p>
        <textarea
          className="form-input"
          rows={3}
          value={labCsv}
          onChange={e => setLabCsv(e.target.value)}
          style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
        />
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            className="btn-primary"
            onClick={async () => {
              const res = await api.labSamples.importCsv(farmId, labCsv)
              setLabImportRes(res)
            }}
          >
            Import Lab Samples CSV
          </button>
          {labImportRes && (
            <span style={{ fontSize: '0.78rem', color: '#45D483' }}>
              Accepted: {labImportRes.accepted} · Rejected: {labImportRes.rejected}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

