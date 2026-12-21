import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Waves, MapPin, AlertTriangle, Plus, GitBranch, TrendingUp,
  FlaskConical, Map, ChevronRight, Activity, CheckCircle,
  AlertCircle, XCircle, Heart, Cpu, Radio, Zap, Eye, Shield,
  Leaf, Droplets, BarChart2, ArrowUpRight, IndianRupee, FileDown, Wrench
} from 'lucide-react'
import { useFarms } from '../hooks/useFarm.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useT } from '../hooks/useT.js'
import { AddFarmModal } from '../components/AddFarmModal.jsx'
import { RiskBadge, TrendBadge, LiveBadge } from '../components/ui/Badges.jsx'
import LeafletRiskMap from '../components/LeafletRiskMap.jsx'
import { formatTime, formatSensor } from '../lib/utils.js'
import { api } from '../lib/api.js'

// ── Inline helpers ────────────────────────────────────────────────────────────

function riskColor(level) {
  return {
    LOW:      '#45D483',
    MEDIUM:   '#F5B942',
    HIGH:     '#FF554D',
    CRITICAL: '#FF2D78',
  }[level] || 'var(--text-muted)'
}

function riskBg(level) {
  return {
    LOW:      'rgba(69,212,131,0.08)',
    MEDIUM:   'rgba(245,185,66,0.08)',
    HIGH:     'rgba(255,85,77,0.08)',
    CRITICAL: 'rgba(255,45,120,0.08)',
  }[level] || 'var(--bg-elevated)'
}

function riskBorder(level) {
  return {
    LOW:      'rgba(69,212,131,0.25)',
    MEDIUM:   'rgba(245,185,66,0.25)',
    HIGH:     'rgba(255,85,77,0.25)',
    CRITICAL: 'rgba(255,45,120,0.3)',
  }[level] || 'var(--border)'
}

const SEV_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }

// ── AIStatusBadge ────────────────────────────────────────────────────────────

function AIStatusBadge() {
  const { user } = useAuth()
  const { data } = useQuery({
    queryKey: ['ai-health'],
    queryFn: api.analytics.aiHealth,
    enabled: Boolean(user),
    refetchInterval: 30000,
    retry: false,
  })
  if (!user || data?.unauthorized) return null
  const online = data?.ok === true || data?.status === 'connected'
  const label = online
    ? `AI Online (${data?.model || 'Ollama'})`
    : data?.status === 'unavailable'
      ? 'AI Fallback Mode'
      : 'AI Connecting…'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
      fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.07em',
      textTransform: 'uppercase',
      padding: '0.2rem 0.6rem', borderRadius: 999,
      background: online ? 'rgba(69,212,131,0.1)' : 'rgba(245,185,66,0.1)',
      color: online ? '#45D483' : '#F5B942',
      border: `1px solid ${online ? 'rgba(69,212,131,0.3)' : 'rgba(245,185,66,0.3)'}`,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
      {label}
    </span>
  )
}

// ── Situation Hero — most critical farm ────────────────────────────────────────

function SituationHero({ farms, onNavigate }) {
  const mostCritical = farms
    .filter(f => f.riskAssessments?.length > 0)
    .sort((a, b) => {
      const la = SEV_ORDER[a.riskAssessments[0]?.riskLevel] ?? 5
      const lb = SEV_ORDER[b.riskAssessments[0]?.riskLevel] ?? 5
      if (la !== lb) return la - lb
      return (b.riskAssessments[0]?.riskScore ?? 0) - (a.riskAssessments[0]?.riskScore ?? 0)
    })[0]

  if (!mostCritical) {
    return (
      <div className="card-hero" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <CheckCircle size={28} style={{ color: '#45D483', flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>All farms are healthy</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 2 }}>No farms require immediate attention</div>
        </div>
      </div>
    )
  }

  const risk = mostCritical.riskAssessments[0]
  const reading = mostCritical.readings?.[0]
  const level = risk.riskLevel
  const col = riskColor(level)
  const attentionCount = farms.filter(f => ['HIGH','CRITICAL'].includes(f.riskAssessments?.[0]?.riskLevel)).length

  return (
    <div className="card-hero" style={{ padding: '1.375rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          {/* Icon */}
          <div style={{
            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
            background: `${col}15`, border: `1.5px solid ${col}35`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={20} style={{ color: col }} />
          </div>
          {/* Text */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap', marginBottom: '0.375rem' }}>
              <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: col }}>⚡ AI SITUATION</span>
              <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 999, padding: '1px 8px' }}>
                {attentionCount} farm{attentionCount !== 1 ? 's' : ''} require{attentionCount === 1 ? 's' : ''} attention
              </span>
            </div>
            <div style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
              {mostCritical.farmName}
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{mostCritical.district} · {mostCritical.currentCrop || 'Unknown crop'} · {mostCritical.landArea} ha</div>
          </div>
        </div>

        {/* Risk score + metrics */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          {/* Risk score */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 900, color: col, lineHeight: 1, letterSpacing: '-0.04em', fontFamily: 'monospace' }}>
              {risk.riskScore}
            </div>
            <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Risk Score</div>
            <RiskBadge level={level} />
          </div>

          {/* Metric pills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {reading?.soilEC != null && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Soil EC</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: col }}>{formatSensor('soilEC', reading.soilEC)} dS/m</span>
              </div>
            )}
            {risk.trendChangePercent != null && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>EC Change</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: risk.trendChangePercent > 0 ? '#FF554D' : '#45D483' }}>
                  {risk.trendChangePercent > 0 ? '+' : ''}{risk.trendChangePercent}%
                </span>
              </div>
            )}
            {risk.trend && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trend</span>
                <TrendBadge trend={risk.trend} />
              </div>
            )}
          </div>

          {/* CTA */}
          <button
            onClick={() => onNavigate(`/farms/${mostCritical.id}`)}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              background: col, color: level === 'LOW' ? '#06110E' : '#ffffff',
              padding: '0.625rem 1.25rem', borderRadius: 10,
              fontWeight: 700, fontSize: '0.8125rem', border: 'none', cursor: 'pointer',
              letterSpacing: '0.02em', whiteSpace: 'nowrap',
              boxShadow: `0 4px 16px ${col}30`,
              transition: 'transform 0.1s, box-shadow 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${col}45` }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 4px 16px ${col}30` }}
          >
            <ArrowUpRight size={15} />
            View Farm Intelligence
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Farm Health Panel ──────────────────────────────────────────────────────────

function FarmHealthPanel({ farms }) {
  const assessed = farms.filter(f => f.riskAssessments?.length > 0)
  if (!assessed.length) return null

  const counts = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 }
  assessed.forEach(f => { const l = f.riskAssessments[0].riskLevel; if (counts[l] !== undefined) counts[l]++ })
  const total = assessed.length
  const avgScore = Math.round(assessed.reduce((s, f) => s + (f.riskAssessments[0].riskScore || 0), 0) / total)
  const overallLevel = counts.CRITICAL > 0 ? 'CRITICAL' : counts.HIGH > 0 ? 'HIGH' : counts.MEDIUM > 0 ? 'MEDIUM' : 'LOW'
  const healthScore = Math.max(0, 100 - avgScore)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Heart size={13} style={{ color: '#45D483' }} />
        <span className="section-label" style={{ color: '#45D483' }}>FARM HEALTH</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_140px] gap-3.5 items-center">
        {/* Health score */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
          <div style={{ fontSize: '1.75rem', fontWeight: 900, color: riskColor(overallLevel), lineHeight: 1, fontFamily: 'monospace' }}>
            {healthScore}
          </div>
          <div style={{ marginBottom: 2 }}>
            <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>/100</div>
            <RiskBadge level={overallLevel} />
          </div>
        </div>

        {/* Distribution bar */}
        <div className="health-bar-wrap" style={{ margin: 0 }}>
          {Object.entries(counts).map(([lvl, cnt]) => cnt > 0 && (
            <div key={lvl} className="health-bar-seg"
              style={{ flex: cnt, background: riskColor(lvl), opacity: 0.85 }}
              title={`${lvl}: ${cnt} farm${cnt !== 1 ? 's' : ''}`}
            />
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
          {Object.entries(counts).map(([lvl, cnt]) => (
            <div key={lvl} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                <span style={{ width: 6, height: 6, borderRadius: 2, background: riskColor(lvl), display: 'inline-block' }} />
                <span style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.6rem', fontWeight: 600, letterSpacing: '0.05em' }}>{lvl}</span>
              </div>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: cnt > 0 ? riskColor(lvl) : 'var(--text-disabled)' }}>{cnt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── AI Insight Panel ──────────────────────────────────────────────────────────

const INSIGHT_UI = {
  en: {
    analyzing: 'Analyzing farm conditions...',
    whyMatters: 'Why it matters',
    actions: 'Recommended actions',
    askAI: 'Ask AI About This Insight',
    aiOffline: 'AI explanation unavailable — showing verified deterministic analytics.',
    insufficient: 'Insufficient farm data to generate a reliable insight.',
    errorMsg: 'Unable to load farm insight.',
    retry: 'Retry',
    sourceLabels: {
      SIMULATOR: 'SIMULATOR DATA',
      SENSOR: 'LIVE SENSOR DATA',
      MANUAL: 'MANUAL DATA',
      NONE: 'ANALYTICS ONLY',
    },
  },
  hi: {
    analyzing: 'खेत की स्थिति का विश्लेषण हो रहा है...',
    whyMatters: 'यह क्यों महत्वपूर्ण है',
    actions: 'सुझाए गए कदम',
    askAI: 'AI से इस अंतर्दृष्टि के बारे में पूछें',
    aiOffline: 'AI व्याख्या उपलब्ध नहीं — सत्यापित डेटा विश्लेषण दिखाया जा रहा है।',
    insufficient: 'विश्वसनीय अंतर्दृष्टि उत्पन्न करने के लिए पर्याप्त खेत डेटा उपलब्ध नहीं है।',
    errorMsg: 'खेत की अंतर्दृष्टि लोड करने में असमर्थ।',
    retry: 'पुनः प्रयास करें',
    sourceLabels: {
      SIMULATOR: 'सिम्युलेटर डेटा',
      SENSOR: 'लाइव सेंसर डेटा',
      MANUAL: 'मैनुअल डेटा',
      NONE: 'केवल विश्लेषण',
    },
  },
  gu: {
    analyzing: 'ખેતરની સ્થિતિનું વિશ્લેષણ થઈ રહ્યું છે...',
    whyMatters: 'તે કેમ મહત્વપૂર્ણ છે',
    actions: 'ભલામણ કરેલ પગલાં',
    askAI: 'આ માહિતી વિશે AI ને પૂછો',
    aiOffline: 'AI સમજૂતી ઉપલબ્ધ નથી — ચકાસાયેલ વિશ્લેષણ બતાવવામાં આવે છે.',
    insufficient: 'વિશ્વસનીય માહિતી તૈયાર કરવા માટે પૂરતો ખેતર ડેટા ઉપલબ્ધ નથી.',
    errorMsg: 'ખેતરની માહિતી લોડ કરવામાં નિષ્ફળ.',
    retry: 'ફરી પ્રયાસ કરો',
    sourceLabels: {
      SIMULATOR: 'સિમ્યુલેટર ડેટા',
      SENSOR: 'લાઇવ સેન્સર ડેટા',
      MANUAL: 'મેન્યુઅલ ડેટા',
      NONE: 'ફક્ત વિશ્લેષણ',
    },
  },
}

function CoastalHealthCard({ farm, language = 'en', onAskAI }) {
  const farmId = farm?.id
  const latestReadingId = farm?.readings?.[0]?.id || 'none'
  const latestRiskId = farm?.riskAssessments?.[0]?.id || 'none'
  const ui = INSIGHT_UI[language] || INSIGHT_UI.en

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['ai-insight', farmId, language, latestReadingId, latestRiskId],
    queryFn: () => api.analytics.insight(farmId, language),
    enabled: !!farmId,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  return (
    <div className="ai-insight-panel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#20D9C5', fontSize: '0.875rem' }}>✦</span>
          <span className="section-label" style={{ color: '#20D9C5' }}>AI INSIGHT</span>
        </div>
        {data?.priority && data.status !== 'INSUFFICIENT_DATA' && (
          <RiskBadge level={data.priority} />
        )}
      </div>

      {!farmId && (
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.55, margin: 0 }}>
          {ui.insufficient}
        </p>
      )}

      {farmId && isLoading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          <Activity size={13} style={{ color: '#20D9C5', animation: 'spin 1s linear infinite' }} />
          <span>{ui.analyzing}</span>
        </div>
      )}

      {farmId && isError && !isLoading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: '#FF554D' }}>
            <AlertCircle size={13} />
            <span>{ui.errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="btn-ghost"
            style={{ alignSelf: 'flex-start', fontSize: '0.75rem', padding: '0.25rem 0.625rem' }}
          >
            {ui.retry}
          </button>
        </div>
      )}

      {farmId && !isLoading && !isError && data && (
        <div className="grid grid-cols-1 sm:grid-cols-[1.15fr_1fr] gap-3 items-start">
          {/* Left: Issue + Why it matters + Source/Timestamp */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: 0 }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.3 }}>
                {data.title}
              </div>
              {data.farm?.farmName && (
                <div style={{ fontSize: '0.6875rem', color: '#20D9C5', fontWeight: 600, marginTop: 2 }}>
                  {data.farm.farmName}{data.farm.district ? ` · ${data.farm.district}` : ''}
                </div>
              )}
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              {data.whatHappened}
            </p>

            {data.whyItMatters && (
              <div style={{ fontSize: '0.71875rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>{ui.whyMatters}: </span>
                {data.whyItMatters}
              </div>
            )}

            {!data.aiAvailable && data.status === 'OK' && (
              <div style={{ fontSize: '0.6875rem', color: '#F5B942', lineHeight: 1.35 }}>
                ⚠ {ui.aiOffline}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.375rem', paddingTop: '0.375rem', borderTop: '1px solid var(--border-subtle)' }}>
              <span style={{
                fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.06em',
                padding: '2px 6px', borderRadius: 4,
                background: data.isSimulated ? 'rgba(245,185,66,0.12)' : 'rgba(32,217,197,0.1)',
                color: data.isSimulated ? '#F5B942' : '#20D9C5',
              }}>
                {ui.sourceLabels[data.readingSource] || ui.sourceLabels.NONE}{data.isStale ? ' · STALE' : ''}
              </span>
              {data.lastUpdated && (
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                  {formatTime(data.lastUpdated)}
                </span>
              )}
            </div>
          </div>

          {/* Right: Recommended actions + Ask AI CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: 0 }}>
            {Array.isArray(data.actions) && data.actions.length > 0 && (
              <div style={{ padding: '0.5rem 0.625rem', background: 'rgba(69,212,131,0.06)', border: '1px solid rgba(69,212,131,0.15)', borderRadius: 8 }}>
                <div style={{ fontSize: '0.5625rem', fontWeight: 700, color: '#45D483', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  {ui.actions}
                </div>
                <ul style={{ margin: 0, paddingLeft: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {data.actions.slice(0, 3).map((act, i) => (
                    <li key={i} style={{ fontSize: '0.71875rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {act}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {onAskAI && (
              <button
                type="button"
                onClick={() => onAskAI(data.suggestedQuestion)}
                className="btn-ghost"
                style={{
                  width: '100%', justifyContent: 'center', gap: '0.375rem',
                  fontSize: '0.75rem', padding: '0.4rem 0.625rem',
                  borderColor: 'rgba(32,217,197,0.25)', color: '#20D9C5',
                }}
              >
                <Cpu size={12} />
                <span>{ui.askAI}</span>
                <ArrowUpRight size={11} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── FarmCard for bottom grid ──────────────────────────────────────────────────

function FarmCard({ farm, onNavigate }) {
  const risk = farm.riskAssessments?.[0]
  const reading = farm.readings?.[0]
  const level = risk?.riskLevel || 'UNKNOWN'
  const col = riskColor(level)

  return (
    <div
      className="card hover-lift"
      style={{
        padding: '1.125rem',
        cursor: 'pointer',
        borderTop: `2px solid ${col}`,
        transition: 'transform 0.12s, box-shadow 0.12s',
      }}
      onClick={() => onNavigate(`/farms/${farm.id}`)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{farm.farmName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{farm.district} · {farm.currentCrop || '—'} · {farm.landArea} ha</div>
        </div>
        <RiskBadge level={level} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '0.5rem 0.625rem' }}>
          <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Risk Score</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, color: col, fontFamily: 'monospace', lineHeight: 1.2 }}>{risk?.riskScore ?? '—'}</div>
        </div>
        <div style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '0.5rem 0.625rem' }}>
          <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Soil EC</div>
          <div style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace', lineHeight: 1.2 }}>
            {reading?.soilEC != null ? `${formatSensor('soilEC', reading.soilEC)}` : '—'}
          </div>
        </div>
      </div>
      {risk && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.625rem' }}>
          <TrendBadge trend={risk.trend} />
          <span style={{ fontSize: '0.625rem', color: 'var(--accent-cyan)' }}>
            {reading ? formatTime(reading.timestamp) : 'No readings'}
          </span>
        </div>
      )}
    </div>
  )
}

// ── Agent Pipeline ────────────────────────────────────────────────────────────

const PIPELINE_STAGES = [
  { label: 'SENSOR',    icon: Radio,       color: '#20D9C5', desc: 'Data ingest' },
  { label: 'DETECT',    icon: Eye,         color: '#45D483', desc: 'Anomaly scan' },
  { label: 'ASSESS',    icon: Shield,      color: '#F5B942', desc: 'Risk engine' },
  { label: 'FORECAST',  icon: TrendingUp,  color: '#A78BFA', desc: 'Projection' },
  { label: 'RECOMMEND', icon: Cpu,         color: '#45D483', desc: 'Open-Source AI' },
  { label: 'ALERT',     icon: AlertTriangle, color: '#FF554D', desc: 'Notification' },
]

function AgentPipeline({ farms }) {
  const hasReadings   = farms.some(f => f.readings?.length > 0)
  const hasRisk       = farms.some(f => f.riskAssessments?.length > 0)
  const hasAdvisories = farms.some(f => f.advisories?.length > 0)
  const hasAlerts     = farms.some(f => f.alerts?.some(a => a.status === 'ACTIVE'))
  const stageActive   = [hasReadings, hasReadings, hasRisk, hasRisk, hasAdvisories, hasAlerts]

  return (
    <div className="card" style={{ padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Zap size={13} style={{ color: '#45D483' }} />
        <span className="section-label" style={{ color: '#45D483' }}>AI AGENT PIPELINE</span>
        <span style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', marginLeft: 'auto', letterSpacing: '0.05em' }}>MULTI-AGENT ORCHESTRATION</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: 4 }}>
        {PIPELINE_STAGES.map((stage, i) => {
          const Icon = stage.icon
          const active = stageActive[i]
          return (
            <div key={stage.label} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <div style={{ textAlign: 'center', minWidth: 76 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  border: `1.5px solid ${active ? stage.color : stage.color + '30'}`,
                  background: active ? `${stage.color}15` : `${stage.color}06`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 0.375rem',
                  boxShadow: active ? `0 0 10px ${stage.color}30` : 'none',
                  transition: 'box-shadow 0.3s',
                }}>
                  <Icon size={14} style={{ color: active ? stage.color : stage.color + '50' }} />
                </div>
                <div style={{ fontSize: '0.5625rem', fontWeight: 700, color: active ? 'var(--text-secondary)' : 'var(--text-muted)', letterSpacing: '0.06em' }}>{stage.label}</div>
                <div style={{ fontSize: '0.5rem', color: active ? 'var(--text-muted)' : 'var(--text-disabled)', marginTop: 1 }}>{stage.desc}</div>
                <span style={{ fontSize: '0.5rem', color: active ? stage.color : 'var(--text-disabled)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {active ? '● ACTIVE' : '○ READY'}
                </span>
              </div>
              {i < PIPELINE_STAGES.length - 1 && (
                <div style={{ display: 'flex', alignItems: 'center', margin: '0 2px', marginBottom: 28 }}>
                  <div style={{ width: 12, height: 1, background: stageActive[i] ? '#45D483' : 'var(--border)', opacity: stageActive[i] ? 0.6 : 0.3 }} />
                  <ChevronRight size={10} style={{ color: stageActive[i] ? '#45D483' : 'var(--border)', opacity: stageActive[i] ? 0.6 : 0.3, flexShrink: 0 }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────

export default function Dashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: farms = [], isLoading } = useFarms()
  const { t } = useT()
  const [addOpen, setAddOpen]           = useState(false)
  const [selectedFarmId, setSelectedFarmId] = useState(null)
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('salinity-shield-lang') || 'en' } catch { return 'en' }
  })

  useEffect(() => {
    const onLangEvent = (e) => {
      if (e?.detail) setLanguage(e.detail)
    }
    const onStorage = (e) => {
      if (e.key === 'salinity-shield-lang' && e.newValue) setLanguage(e.newValue)
    }
    window.addEventListener('advisory-language-change', onLangEvent)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('advisory-language-change', onLangEvent)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  // most critical farm for AI insight
  const mostCritical = farms
    .filter(f => f.riskAssessments?.length > 0)
    .sort((a, b) => {
      const la = SEV_ORDER[a.riskAssessments[0]?.riskLevel] ?? 5
      const lb = SEV_ORDER[b.riskAssessments[0]?.riskLevel] ?? 5
      return la !== lb ? la - lb : (b.riskAssessments[0]?.riskScore ?? 0) - (a.riskAssessments[0]?.riskScore ?? 0)
    })[0]

  const activeAlerts = farms.reduce((n, f) => n + (f.alerts?.filter(a => a.status === 'ACTIVE').length || 0), 0)

  const insightFarmId = selectedFarmId || mostCritical?.id || farms[0]?.id
  const insightFarm = farms.find(f => f.id === insightFarmId) || null

  const { data: economicsData } = useQuery({
    queryKey: ['farm-economics', insightFarmId],
    queryFn: () => api.automation.economics(insightFarmId),
    enabled: Boolean(insightFarmId),
    retry: false,
  })

  const { data: plumeData } = useQuery({
    queryKey: ['farm-plume-alerts', insightFarmId],
    queryFn: () => api.automation.plumeAlerts(insightFarmId),
    enabled: Boolean(insightFarmId),
    retry: false,
  })

  const { data: sensorHealthData } = useQuery({
    queryKey: ['farm-sensor-health', insightFarmId],
    queryFn: () => api.automation.sensorHealth(insightFarmId),
    enabled: Boolean(insightFarmId),
    retry: false,
  })

  const plumeAlerts = plumeData?.alerts || []
  const sensorAlerts = sensorHealthData?.alerts || []

  return (
    <div
      style={{
        padding: '1.125rem 1.25rem',
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 15% 40%, rgba(69,212,131,0.035) 0%, transparent 55%), radial-gradient(ellipse at 85% 10%, rgba(32,217,197,0.025) 0%, transparent 45%)',
      }}
      className="page-enter"
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.875rem', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, flexShrink: 0,
            background: 'rgba(69,212,131,0.1)', border: '1px solid rgba(69,212,131,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Waves size={18} style={{ color: '#45D483' }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.03em' }}>Salinity Shield AI</h1>
              <AIStatusBadge />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 1 }}>{t('dashboard.subtitle', 'Coastal Farmland Intelligence Center · Gujarat')}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', flexWrap: 'wrap' }}>
          <LiveBadge />
          {insightFarmId && (
            <a
              href={api.automation.auditPdfUrl(insightFarmId)}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
              style={{ gap: '0.375rem', fontSize: '0.8125rem', display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
            >
              <FileDown size={14} /> Download Salinity Evidence Report
            </a>
          )}
          <button className="btn-primary" style={{ gap: '0.375rem', fontSize: '0.8125rem' }} onClick={() => setAddOpen(true)}>
            <Plus size={14} /> {t('dashboard.addFarm', 'Add Farm')}
          </button>
        </div>
      </div>

      {/* ── Nearby High-Salinity Groundwater Proximity Alert Banner ─────────── */}
      {plumeAlerts.length > 0 && (
        <div
          title="Proximity does not confirm hydraulic connection."
          style={{ marginBottom: '0.875rem', padding: '0.75rem 1rem', borderRadius: 10, background: 'rgba(255,45,120,0.1)', border: '1px solid rgba(255,45,120,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FF2D78', fontSize: '0.8125rem', fontWeight: 600 }}>
            <AlertTriangle size={16} />
            <span>
              Nearby farm ({plumeAlerts[0].sourceFarm?.farmName || 'nearby'}, {plumeAlerts[0].distanceKm} km away) reports high groundwater salinity ({plumeAlerts[0].sourceECiw} dS/m) — check your borewell. Indicative ETA: ~{plumeAlerts[0].etaMinutes} min.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
            <button
              className="btn-ghost"
              style={{ fontSize: '0.75rem', borderColor: 'rgba(255,45,120,0.4)', color: '#FF2D78' }}
              onClick={async () => {
                await api.automation.acknowledgePlumeAlert(plumeAlerts[0].id)
                queryClient.invalidateQueries({ queryKey: ['farm-plume-alerts', insightFarmId] })
              }}
            >
              Acknowledge
            </button>
            <button className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={() => navigate('/simulator')}>
              Inspect Actuators
            </button>
          </div>
        </div>
      )}

      {/* ── Situation Hero ──────────────────────────────────────────────────── */}
      {!isLoading && (
        <div style={{ marginBottom: '0.875rem' }}>
          <SituationHero farms={farms} onNavigate={navigate} />
        </div>
      )}

      {/* ── Stats strip ────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3.5">
        {[
          { label: t('dashboard.totalFarms', 'Total Farms'), value: farms.length, color: '#45D483', icon: MapPin },
          { label: t('dashboard.atRisk', 'At Risk'), value: farms.filter(f => ['HIGH','CRITICAL'].includes(f.riskAssessments?.[0]?.riskLevel)).length, color: '#FF554D', icon: AlertTriangle },
          { label: t('dashboard.activeAlerts', 'Active Alerts'), value: activeAlerts, color: '#FF2D78', icon: AlertCircle },
          { label: t('dashboard.aiReadings', 'AI Readings'), value: farms.reduce((n, f) => n + (f.readings?.length || 0), 0), color: '#20D9C5', icon: Activity },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="stat-strip-item" style={{ padding: '0.75rem 1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <Icon size={16} style={{ color: s.color, flexShrink: 0 }} />
                <div>
                  <div className="stat-strip-value" style={{ color: s.color, lineHeight: 1.1 }}>{s.value}</div>
                  <div className="stat-strip-label">{s.label}</div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Map + Right Intelligence (56% / 44%) ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[56fr_44fr] gap-3.5 mb-4 items-stretch">
        {/* Map */}
        <div className="card min-h-[380px] lg:h-full" style={{ overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '0.75rem', left: '3.25rem', zIndex: 10, pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#45D483', background: 'rgba(9,26,21,0.85)', padding: '3px 8px', borderRadius: 999, border: '1px solid rgba(69,212,131,0.2)', backdropFilter: 'blur(4px)' }}>◈ LIVE RISK MAP</span>
          </div>
          <LeafletRiskMap
            farms={farms}
            selectedFarm={selectedFarmId}
            onFarmSelect={(id) => setSelectedFarmId(id)}
            onViewDetails={(id) => navigate(`/farms/${id}`)}
            style={{ height: '100%', minHeight: 380, width: '100%', borderRadius: 12 }}
          />
        </div>

        {/* Right sidebar panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: 0 }}>
          {/* AI Insight */}
          <CoastalHealthCard
            farm={insightFarm}
            language={language}
            onAskAI={(question) => navigate('/advisory', { state: { farmId: insightFarmId, question } })}
          />

          {/* Farm Health */}
          <div className="card" style={{ padding: '0.875rem 1rem' }}>
            <FarmHealthPanel farms={farms} />
          </div>

          {/* Quick nav */}
          <div className="card" style={{ padding: '0.875rem 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <BarChart2 size={13} style={{ color: '#45D483' }} />
              <span className="section-label" style={{ color: '#45D483' }}>QUICK ACCESS</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { icon: TrendingUp,   label: 'Salinity Forecast', path: '/forecast',       color: '#A78BFA' },
                { icon: FlaskConical, label: 'What-If Simulator',  path: '/what-if',        color: '#20D9C5' },
                { icon: Cpu,         label: 'AI Farm Advisor',    path: '/advisory',       color: '#45D483' },
                { icon: Map,         label: 'Risk Heatmap',       path: '/heatmap',        color: '#F5B942' },
              ].map(item => {
                const Icon = item.icon
                return (
                  <button key={item.path}
                    onClick={() => navigate(item.path)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '0.375rem 0.375rem', borderRadius: 7, textAlign: 'left', transition: 'background 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <Icon size={12} style={{ color: item.color, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                    <ChevronRight size={10} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }} />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Farm cards grid ─────────────────────────────────────────────────── */}
      {farms.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Leaf size={13} style={{ color: '#45D483' }} />
              <span className="section-label" style={{ color: '#45D483' }}>FARM INTELLIGENCE</span>
            </div>
            <button className="btn-ghost" onClick={() => navigate('/farms')} style={{ gap: '0.25rem', fontSize: '0.8125rem' }}>
              View All <ChevronRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {farms.slice(0, 4).map(farm => (
              <FarmCard key={farm.id} farm={farm} onNavigate={navigate} />
            ))}
          </div>
        </div>
      )}

      {/* ── Live Economic Impact (₹) & Predictive Sensor Health ─────────────── */}
      {insightFarmId && (economicsData || sensorAlerts.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-4">
          {economicsData && (
            <div className="card" style={{ padding: '0.875rem 1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#45D483', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.06em' }}>
                  <IndianRupee size={14} /> LIVE ECONOMIC IMPACT (₹) — {economicsData.crop?.toUpperCase()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '0.625rem', fontWeight: 700, padding: '2px 7px', borderRadius: 999,
                    background: economicsData.measurementConfidence === 'SITE_CALIBRATED' ? 'rgba(69,212,131,0.12)' : 'rgba(245,185,66,0.12)',
                    color: economicsData.measurementConfidence === 'SITE_CALIBRATED' ? '#45D483' : '#F5B942',
                    border: `1px solid ${economicsData.measurementConfidence === 'SITE_CALIBRATED' ? 'rgba(69,212,131,0.3)' : 'rgba(245,185,66,0.3)'}`,
                  }}>
                    {economicsData.measurementConfidence === 'SITE_CALIBRATED'
                      ? 'Site calibrated'
                      : 'Sensor EC not calibrated to lab ECe — indicative only'}
                  </span>
                  {economicsData.dataMeta?.effectiveFrom && (
                    <span style={{ fontSize: '0.625rem', color: 'var(--text-muted)' }}>
                      Rates as of {economicsData.dataMeta.effectiveFrom}
                    </span>
                  )}
                  {economicsData.dataMeta?.reviewDue && new Date(economicsData.dataMeta.reviewDue) < new Date() && (
                    <span style={{ fontSize: '0.625rem', fontWeight: 700, padding: '2px 6px', borderRadius: 999, background: 'rgba(245,185,66,0.15)', color: '#F5B942' }}>
                      Review due
                    </span>
                  )}
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: economicsData.roiPercent >= 0 ? '#45D483' : '#F5B942' }}>
                    ROI: {economicsData.roiPercent}%
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2" style={{ fontSize: '0.78rem' }}>
                <div style={{ background: 'var(--bg-elevated)', padding: '0.5rem', borderRadius: 8 }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Risk Loss Prevented</div>
                  <div style={{ fontWeight: 700, color: '#45D483' }}>₹{economicsData.estimatedSavingsINR?.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', padding: '0.5rem', borderRadius: 8 }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Potential Crop Loss</div>
                  <div style={{ fontWeight: 700, color: '#FF554D' }}>₹{economicsData.potentialLossINR?.toLocaleString('en-IN')}</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', padding: '0.5rem', borderRadius: 8 }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>Net Reclamation Benefit</div>
                  <div style={{ fontWeight: 700, color: '#20D9C5' }}>₹{economicsData.netBenefitINR?.toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          )}

          <div className="card" style={{ padding: '0.875rem 1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#F5B942', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
              <Wrench size={14} /> PREDICTIVE SENSOR MAINTENANCE & CALIBRATION
            </div>
            {sensorAlerts.length === 0 ? (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                All field probes nominal — battery, RSSI, and TDS/EC ratio within calibration bounds.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.75rem' }}>
                {sensorAlerts.slice(0, 2).map(a => (
                  <div key={a.id} style={{ background: 'var(--bg-elevated)', padding: '0.45rem 0.6rem', borderRadius: 7, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <div>
                      <strong style={{ color: '#F5B942' }}>{a.issueType}</strong> ({a.deviceId}) — {(a.checklist || [])[0] || 'Inspect probe'}
                    </div>
                    <button
                      className="btn-ghost"
                      style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', flexShrink: 0 }}
                      onClick={async () => {
                        await api.automation.resolveSensorHealthAlert(a.id)
                        queryClient.invalidateQueries({ queryKey: ['farm-sensor-health', insightFarmId] })
                      }}
                    >
                      Mark Resolved
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Agent Pipeline ──────────────────────────────────────────────────── */}
      <AgentPipeline farms={farms} />

      {/* ── Loading state ──────────────────────────────────────────────────── */}
      {isLoading && (
        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Activity size={24} style={{ margin: '0 auto 0.75rem', opacity: 0.4, animation: 'spin 1s linear infinite' }} />
          <div style={{ fontSize: '0.875rem' }}>Loading farm intelligence…</div>
        </div>
      )}

      {/* ── Empty state ─────────────────────────────────────────────────────── */}
      {!isLoading && farms.length === 0 && (
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Leaf size={32} style={{ color: '#45D483', margin: '0 auto 0.75rem', opacity: 0.5 }} />
          <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1rem', marginBottom: '0.5rem' }}>No farms registered</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>Add your first farm to start monitoring coastal salinity.</p>
          <button className="btn-primary" onClick={() => setAddOpen(true)}><Plus size={14} /> Add Your First Farm</button>
        </div>
      )}

      <AddFarmModal isOpen={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
