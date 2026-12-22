import { useState, useEffect, useCallback, Component, useRef, lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { BrowserRouter, Routes, Route, NavLink, useNavigate, Navigate } from 'react-router-dom'
import {
  LayoutDashboard, MapPin, Activity, Cpu, Bell, Radio,
  Waves, AlertTriangle, RefreshCw, GitBranch, FlaskConical,
  Map, TrendingUp, Droplets, Sun, Moon, ChevronLeft, ChevronRight,
  Search, Command, X, Menu, LogOut, LogIn, UserCheck,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { useFarms } from './hooks/useFarm.js'
import { useT } from './hooks/useT.js'
import { api, isDemoMode } from './lib/api.js'
import { socket } from './lib/socket.js'
const LoginPage         = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage      = lazy(() => import('./pages/RegisterPage.jsx'))
const Dashboard         = lazy(() => import('./pages/Dashboard.jsx'))
const FarmsList         = lazy(() => import('./pages/FarmsList.jsx'))
const FarmDetail        = lazy(() => import('./pages/FarmDetail.jsx'))
const LiveMonitoring    = lazy(() => import('./pages/LiveMonitoring.jsx'))
const AlertsPage        = lazy(() => import('./pages/AlertsPage.jsx'))
const SimulatorPage     = lazy(() => import('./pages/SimulatorPage.jsx'))
const IotDevicesPage    = lazy(() => import('./pages/IotDevicesPage.jsx'))
const AIAdvisoryPage    = lazy(() => import('./pages/AIAdvisoryPage.jsx'))
const DecisionTracePage = lazy(() => import('./pages/DecisionTracePage.jsx'))
const WhatIfPage        = lazy(() => import('./pages/WhatIfPage.jsx'))
const HeatmapPage       = lazy(() => import('./pages/HeatmapPage.jsx'))
const ForecastPage      = lazy(() => import('./pages/ForecastPage.jsx'))
const LandingPage       = lazy(() => import('./pages/LandingPage.jsx'))
const PrivacyPage       = lazy(() => import('./pages/PrivacyPage.jsx'))

function RouteFallback() {
  return (
    <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
      Loading view…
    </div>
  )
}

// ── Theme hook ────────────────────────────────────────────────────────────────

function useTheme() {
  const [theme, setThemeState] = useState(() =>
    document.documentElement.getAttribute('data-theme') || 'dark'
  )
  const setTheme = useCallback((next) => {
    document.documentElement.setAttribute('data-theme', next)
    try { localStorage.setItem('salinity-shield-theme', next) } catch {}
    setThemeState(next)
  }, [])
  const toggle = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])
  return { theme, toggle }
}

// ── Theme toggle ──────────────────────────────────────────────────────────────

function ThemeToggle({ theme, onToggle, compact }) {
  const isDark = theme === 'dark'
  if (compact) {
    return (
      <button className="theme-toggle" onClick={onToggle}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        style={{ padding: '0.3rem 0.5rem', gap: '0.3rem' }}>
        {isDark ? <Moon size={12} /> : <Sun size={12} />}
      </button>
    )
  }
  return (
    <button className="theme-toggle" onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {isDark ? <Moon size={12} style={{ flexShrink: 0 }} /> : <Sun size={12} style={{ flexShrink: 0 }} />}
      <span className="theme-toggle__track"><span className="theme-toggle__thumb" /></span>
      <span style={{ fontSize: '0.6875rem', letterSpacing: '0.03em' }}>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  )
}

// ── Error boundary ────────────────────────────────────────────────────────────

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null } }
  static getDerivedStateFromError(error) { return { hasError: true, error } }
  componentDidCatch(e, i) { console.error('[ErrorBoundary]', e, i) }
  render() {
    if (this.state.hasError) return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: 480, width: '100%', padding: '2rem', textAlign: 'center' }}>
          <AlertTriangle size={36} style={{ color: 'var(--risk-high)', margin: '0 auto 1rem' }} />
          <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Something went wrong</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{this.state.error?.message}</p>
          <button className="btn-primary" style={{ margin: '0 auto' }}
            onClick={() => this.setState({ hasError: false, error: null })}>
            <RefreshCw size={14} /> Try Again
          </button>
        </div>
      </div>
    )
    return this.props.children
  }
}

// ── Navigation config ─────────────────────────────────────────────────────────

const NAV_SECTIONS = [
  {
    title: 'Overview',
    titleKey: 'nav.overview',
    items: [
      { path: '/', label: 'Dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, exact: true },
    ],
  },
  {
    title: 'Monitoring',
    titleKey: 'nav.monitoring',
    items: [
      { path: '/farms',      label: 'My Farms',        labelKey: 'nav.farms',          icon: MapPin },
      { path: '/monitoring', label: 'Live Monitoring', labelKey: 'nav.monitoringPage', icon: Activity },
      { path: '/alerts',     label: 'Alert Center',    labelKey: 'nav.alerts',         icon: Bell },
    ],
  },
  {
    title: 'AI Intelligence',
    titleKey: 'nav.aiIntelligence',
    items: [
      { path: '/decision-trace', label: 'AI Decision Trace', labelKey: 'nav.aiLog',    icon: GitBranch },
      { path: '/forecast',       label: 'Salinity Forecast', labelKey: 'nav.forecast', icon: TrendingUp },
      { path: '/what-if',        label: 'What-If Simulator', labelKey: 'nav.whatIf',   icon: FlaskConical },
      { path: '/advisory',       label: 'AI Farm Advisor',   labelKey: 'nav.advisor',  icon: Cpu },
    ],
  },
  {
    title: 'Regional Intel',
    titleKey: 'nav.regionalIntel',
    items: [
      { path: '/heatmap',     label: 'Risk Heatmap',     labelKey: 'nav.heatmap',   icon: Map },
      { path: '/iot-devices', label: 'IoT Devices',      labelKey: 'nav.devices',   icon: Cpu },
      { path: '/simulator',   label: 'Sensor Simulator', labelKey: 'nav.simulator', icon: Radio },
    ],
  },
]

// ── AI Command Bar ────────────────────────────────────────────────────────────

const COMMANDS = [
  { label: 'Which farm needs immediate attention?',        icon: '🚨' },
  { label: 'Show all critical farms',                      icon: '📊' },
  { label: 'What should I do first?',                      icon: '⚡' },
  { label: 'Predict my farm\'s salinity trajectory',       icon: '📈' },
  { label: 'Simulate irrigation improvement',              icon: '💧' },
  { label: 'Explain AI decision for my farm',              icon: '🤖' },
]

function CommandBar({ onClose }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')

  useEffect(() => { inputRef.current?.focus() }, [])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleCommand = (label) => {
    onClose()
    navigate('/advisory', { state: { question: label } })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    onClose()
    navigate('/advisory', { state: { question: query.trim() } })
  }

  const filtered = COMMANDS.filter(c =>
    !query || c.label.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="command-bar-overlay" onClick={onClose}>
      <div className="command-bar-modal" onClick={e => e.stopPropagation()}>
        {/* Input */}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
            <Search size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              ref={inputRef}
              style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '0.9375rem', color: 'var(--text-primary)', fontFamily: 'inherit' }}
              placeholder="Ask Salinity Shield AI anything…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button type="button" onClick={onClose}
              style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.6875rem' }}>
              ESC
            </button>
          </div>
        </form>

        {/* Suggestions */}
        <div style={{ padding: '0.75rem' }}>
          <div style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', padding: '0 0.375rem' }}>
            Suggested
          </div>
          {filtered.map((cmd, i) => (
            <button key={i}
              onClick={() => handleCommand(cmd.label)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                width: '100%', textAlign: 'left', padding: '0.625rem 0.75rem',
                background: 'transparent', border: 'none', borderRadius: 8,
                cursor: 'pointer', transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize: '0.9375rem', flexShrink: 0 }}>{cmd.icon}</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{cmd.label}</span>
              <ChevronRight size={13} style={{ color: 'var(--text-muted)', marginLeft: 'auto', flexShrink: 0 }} />
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Press Enter to ask the AI
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '0.625rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Powered by</span>
          <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>Open-Source AI</span>
        </div>
      </div>
    </div>
  )
}

// ── Sidebar ───────────────────────────────────────────────────────────────────

function SidebarAIStatus() {
  const { user } = useAuth()
  const { data: aiHealth } = useQuery({
    queryKey: ['ai-health'],
    queryFn: api.analytics.aiHealth,
    enabled: Boolean(user),
    refetchInterval: 30_000,
    retry: false,
  })
  if (!user || aiHealth?.unauthorized) return null
  const live = Boolean(aiHealth?.ok)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', padding: '0.5rem 0.625rem', background: live ? 'rgba(69,212,131,0.06)' : 'rgba(245,185,66,0.08)', border: `1px solid ${live ? 'rgba(69,212,131,0.18)' : 'rgba(245,185,66,0.25)'}`, borderRadius: 8 }}>
      <span className="ai-dot" style={!live ? { background: '#F5B942', boxShadow: '0 0 6px #F5B942' } : undefined} />
      <div style={{ overflow: 'hidden' }}>
        <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: live ? 'var(--accent-green-primary)' : '#F5B942', lineHeight: 1.2 }}>
          {live ? 'LIVE LLM READY' : 'AI FALLBACK MODE'}
        </div>
        <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', marginTop: 1 }}>
          {live ? `${aiHealth?.provider || 'ollama'} · ${aiHealth?.model || ''}` : `${aiHealth?.provider || 'ollama'} offline`}
        </div>
      </div>
    </div>
  )
}

function Sidebar({ theme, onToggleTheme, collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { t } = useT()
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="md:hidden"
          style={{ position: 'fixed', inset: 0, zIndex: 199, background: 'rgba(2,11,18,0.6)', backdropFilter: 'blur(2px)' }}
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}
        style={mobileOpen ? { zIndex: 200 } : undefined}
      >
        {/* Logo */}
        <div style={{ padding: collapsed ? '1rem 0.75rem' : '1.25rem 1.25rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(69,212,131,0.1)', border: '1px solid rgba(69,212,131,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Waves size={17} style={{ color: '#20D9C5' }} />
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontWeight: 800, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.2, letterSpacing: '-0.01em' }}>
                Salinity Shield AI
              </div>
              <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginTop: 2, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Coastal Farmland Advisor
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: collapsed ? '0.75rem 0.5rem' : '1rem 0.75rem', overflowY: 'auto' }}>
          {NAV_SECTIONS.map(section => (
            <div key={section.title} style={{ marginBottom: '1.25rem' }}>
              {!collapsed && (
                <div style={{ fontSize: '0.5625rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0 0.5rem', marginBottom: '0.375rem', opacity: 0.7 }}>
                  {t(section.titleKey, section.title)}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {section.items.map(item => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.exact}
                    onClick={onCloseMobile}
                    className={({ isActive }) => `sidebar-nav-item${isActive ? ' active' : ''}`}
                    title={collapsed ? t(item.labelKey, item.label) : undefined}
                    style={{ justifyContent: collapsed ? 'center' : undefined, padding: collapsed ? '0.6rem' : '0.5rem 0.75rem' }}
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon size={15} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.65 }} />
                        {!collapsed && <span>{t(item.labelKey, item.label)}</span>}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: collapsed ? '0.75rem 0.5rem' : '1rem 1.25rem', borderTop: '1px solid var(--border)' }}>
          {/* AI Status */}
          {!collapsed && <SidebarAIStatus />}

          {/* Theme + collapse */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', gap: '0.5rem' }}>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact={collapsed} />
            {!collapsed && (
              <button onClick={onToggleCollapse} className="btn-ghost"
                style={{ padding: '0.3rem 0.5rem', gap: '0.25rem', fontSize: '0.6875rem' }}
                title="Collapse sidebar">
                <ChevronLeft size={12} />
              </button>
            )}
          </div>

          {!collapsed && <SidebarUserFooter />}

          {collapsed && (
            <button onClick={onToggleCollapse} className="btn-ghost"
              style={{ width: '100%', justifyContent: 'center', padding: '0.4rem', marginTop: '0.375rem' }}
              title="Expand sidebar">
              <ChevronRight size={14} />
            </button>
          )}

          {!collapsed && (
            <div style={{ fontSize: '0.5625rem', color: 'var(--text-muted)', marginTop: '0.75rem', opacity: 0.5, textAlign: 'center' }}>
              Gujarat Hackathon 2026
            </div>
          )}
        </div>
      </aside>
    </>
  )
}

// ── Global command bar trigger ────────────────────────────────────────────────

function CommandBarTrigger({ onOpen }) {
  return (
    <button
      onClick={onOpen}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'var(--bg-elevated)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '0.4rem 0.875rem',
        fontSize: '0.8125rem', color: 'var(--text-muted)',
        cursor: 'pointer', transition: 'border-color 0.15s, color 0.15s',
        minWidth: 200,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(69,212,131,0.4)'; e.currentTarget.style.color = 'var(--text-primary)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}
    >
      <Command size={13} />
      <span>Ask Salinity Shield AI…</span>
      <kbd style={{ marginLeft: 'auto', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 4, padding: '0 4px', fontSize: '0.625rem', letterSpacing: '0.02em' }}>⌘K</kbd>
    </button>
  )
}

// ── Top bar ────────────────────────────────────────────────────────────────�}

function DataModeBadge() {
  const { data: farms = [] } = useFarms()
  const demo = isDemoMode()
  const sources = new Set(farms.map(f => f.readings?.[0]?.source).filter(Boolean))

  let label = 'NO DATA'
  let color = 'var(--text-muted)'
  if (demo) {
    label = 'DEMO DATA'
    color = '#F5B942'
  } else if (sources.size > 1) {
    label = 'MIXED DATA'
    color = '#F5B942'
  } else if (sources.has('SENSOR')) {
    label = 'LIVE SENSOR DATA'
    color = '#45D483'
  } else if (sources.has('MANUAL')) {
    label = 'MANUAL DATA'
    color = 'var(--accent-cyan)'
  } else if (sources.has('SIMULATOR')) {
    label = 'SIMULATOR DATA'
    color = '#F5B942'
  }

  return (
    <span style={{ fontSize: '0.625rem', fontWeight: 700, letterSpacing: '0.05em', padding: '2px 8px', borderRadius: 999, border: `1px solid ${color}40`, color, background: `${color}14` }}>
      {label}
    </span>
  )
}

function TopBar({ onOpenCommand, onToggleMobile }) {
  const { lang, setLang } = useT()
  const [socketConnected, setSocketConnected] = useState(socket.connected)
  useEffect(() => {
    const onConn = () => setSocketConnected(true)
    const onDisc = () => setSocketConnected(false)
    socket.on('connect', onConn)
    socket.on('disconnect', onDisc)
    return () => {
      socket.off('connect', onConn)
      socket.off('disconnect', onDisc)
    }
  }, [])
  return (
    <div className="top-bar" style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '0.625rem 1.25rem', borderBottom: '1px solid var(--border)',
      backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)',
      position: 'sticky', top: 0, zIndex: 30,
    }}>
      {/* Mobile menu toggle */}
      <button
        type="button"
        className="flex md:hidden items-center justify-center"
        onClick={onToggleMobile}
        style={{
          background: 'none', border: '1px solid var(--border)',
          borderRadius: 8, padding: '0.375rem', cursor: 'pointer',
          color: 'var(--text-muted)',
        }}
        aria-label="Open menu"
      >
        <Menu size={16} />
      </button>

      {/* Search / command trigger */}
      <CommandBarTrigger onOpen={onOpenCommand} />

      <div style={{ flex: 1 }} />

      {/* UI Language Switcher */}
      <div style={{ display: 'inline-flex', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }} role="group" aria-label="Language">
        {[
          { code: 'en', label: 'EN' },
          { code: 'hi', label: 'हिं' },
          { code: 'gu', label: 'ગુજ' },
        ].map((opt) => (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            style={{
              padding: '0.2rem 0.5rem',
              fontSize: '0.6875rem',
              fontWeight: 700,
              cursor: 'pointer',
              border: 'none',
              background: lang === opt.code ? 'rgba(69,212,131,0.18)' : 'transparent',
              color: lang === opt.code ? 'var(--accent-green-primary)' : 'var(--text-muted)',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <DataModeBadge />

      {/* Live / Reconnecting indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.6875rem', color: socketConnected ? '#45D483' : '#F5B942' }}>
        <span className="live-dot" style={!socketConnected ? { background: '#F5B942', boxShadow: '0 0 6px #F5B942' } : undefined} />
        <span style={{ fontWeight: 600, letterSpacing: '0.05em' }}>{socketConnected ? 'LIVE' : 'RECONNECTING'}</span>
      </div>
    </div>
  )
}

// ── Root App ──────────────────────────────────────────────────────────────────

function SidebarUserFooter() {
  const navigate = useNavigate()
  const { user, logout, logoutAll, refreshUser } = useAuth()
  const { t } = useT()
  const [notifOpen, setNotifOpen] = useState(false)
  const [phone, setPhone] = useState(user?.phone || '')
  const [notifyChannel, setNotifyChannel] = useState(user?.notifyChannel || 'NONE')
  const [notifyMinSeverity, setNotifyMinSeverity] = useState(user?.notifyMinSeverity || 'HIGH')
  const [notifSaving, setNotifSaving] = useState(false)
  const [notifMsg, setNotifMsg] = useState('')
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleteFarms, setDeleteFarms] = useState(false)
  const [deletingAcct, setDeletingAcct] = useState(false)

  const handleExportData = async () => {
    try {
      const payload = await api.auth.exportData()
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salinity-shield-export-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setNotifMsg(err?.message || 'Export failed')
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return
    setDeletingAcct(true)
    try {
      await api.auth.deleteAccount({ confirm: true, deleteFarms })
      setNotifOpen(false)
      await logout()
      navigate('/login')
    } catch (err) {
      setNotifMsg(err?.message || 'Delete failed')
    } finally {
      setDeletingAcct(false)
    }
  }

  useEffect(() => {
    setPhone(user?.phone || '')
    setNotifyChannel(user?.notifyChannel || 'NONE')
    setNotifyMinSeverity(user?.notifyMinSeverity || 'HIGH')
  }, [user?.phone, user?.notifyChannel, user?.notifyMinSeverity])

  const saveNotifPrefs = async (e) => {
    e.preventDefault()
    setNotifSaving(true)
    setNotifMsg('')
    try {
      await api.auth.updateNotifications({ phone: phone.trim() || null, notifyChannel, notifyMinSeverity })
      await refreshUser?.()
      setNotifMsg('Saved!')
      setTimeout(() => setNotifOpen(false), 700)
    } catch (err) {
      setNotifMsg(err?.message || 'Failed to save')
    } finally {
      setNotifSaving(false)
    }
  }

  if (user) {
    return (
      <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.625rem', borderRadius: 8, background: 'var(--bg-elevated)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
            <div style={{ fontSize: '0.625rem', color: 'var(--accent-cyan)', textTransform: 'uppercase' }}>{user.role}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button className="btn-ghost" title="Alert Notifications (SMS/WhatsApp)" style={{ padding: '0.25rem 0.4rem' }} onClick={() => setNotifOpen(true)}>
              <Bell size={13} />
            </button>
            <button className="btn-ghost" title="Sign out" style={{ padding: '0.25rem 0.4rem' }} onClick={async () => { await logout(); navigate('/login') }}>
              <LogOut size={13} />
            </button>
          </div>
        </div>
        <button
          className="btn-ghost"
          style={{ width: '100%', justifyContent: 'center', fontSize: '0.6875rem', padding: '0.2rem 0.4rem', color: 'var(--text-muted)' }}
          onClick={async () => { await logoutAll(); navigate('/login') }}
        >
          Sign out of all devices
        </button>

        {notifOpen && createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="alert-notif-modal-title"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 1200,
              background: 'rgba(2,11,18,0.75)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              overflowY: 'auto',
            }}
            onClick={() => setNotifOpen(false)}
          >
            <form
              className="card"
              style={{
                maxWidth: 440,
                width: '100%',
                maxHeight: 'calc(100vh - 2rem)',
                overflowY: 'auto',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.875rem',
                margin: 'auto',
                boxShadow: '0 24px 64px rgba(0,0,0,0.55)',
              }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveNotifPrefs}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                <h3
                  id="alert-notif-modal-title"
                  style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', margin: 0, lineHeight: 1.3 }}
                >
                  {t('notif.title', 'Alert Notifications (SMS / WhatsApp)')}
                </h3>
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label="Close notification settings"
                  style={{ padding: '0.3rem', flexShrink: 0 }}
                  onClick={() => setNotifOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {t('notif.channel', 'Channel')}
                <select className="form-input" value={notifyChannel} onChange={(e) => setNotifyChannel(e.target.value)}>
                  <option value="NONE">Disabled (NONE)</option>
                  <option value="SMS">SMS</option>
                  <option value="WHATSAPP">WhatsApp</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {t('notif.phone', 'Phone (E.164, e.g. +919876543210)')}
                <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+919876543210" />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
                {t('notif.minSeverity', 'Minimum Severity')}
                <select className="form-input" value={notifyMinSeverity} onChange={(e) => setNotifyMinSeverity(e.target.value)}>
                  <option value="MEDIUM">{t('risk.MEDIUM', 'MEDIUM')}</option>
                  <option value="HIGH">{t('risk.HIGH', 'HIGH')}</option>
                  <option value="CRITICAL">{t('risk.CRITICAL', 'CRITICAL')}</option>
                </select>
              </label>
              {notifMsg && <div style={{ fontSize: '0.75rem', color: notifMsg === 'Saved!' ? 'var(--accent-green-primary)' : 'var(--risk-high)' }}>{notifMsg}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.125rem' }}>
                <button type="button" className="btn-ghost" onClick={() => setNotifOpen(false)}>{t('notif.cancel', 'Cancel')}</button>
                <button type="submit" className="btn-primary" disabled={notifSaving}>{notifSaving ? t('notif.saving', 'Saving...') : t('notif.save', 'Save Preferences')}</button>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.875rem', marginTop: '0.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <button type="button" className="btn-ghost" style={{ fontSize: '0.75rem' }} onClick={handleExportData}>
                    {t('notif.downloadData', 'Download my data')}
                  </button>
                  <NavLink to="/privacy" onClick={() => setNotifOpen(false)} style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', textDecoration: 'none' }}>
                    {t('notif.privacyNotice', 'Privacy Notice')}
                  </NavLink>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: 8, background: 'rgba(228,87,86,0.08)', border: '1px solid rgba(228,87,86,0.25)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4, cursor: 'pointer' }}>
                    <input type="checkbox" checked={deleteFarms} onChange={(e) => setDeleteFarms(e.target.checked)} style={{ marginTop: 2, flexShrink: 0 }} />
                    <span>Also delete my farms &amp; readings (otherwise archive/anonymize)</span>
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'stretch' }}>
                    <input
                      className="form-input"
                      placeholder="Type DELETE to confirm"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      style={{ fontSize: '0.75rem', flex: '1 1 160px', minWidth: 0 }}
                    />
                    <button
                      type="button"
                      className="btn-ghost"
                      disabled={deletingAcct || deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                      onClick={handleDeleteAccount}
                      style={{ fontSize: '0.75rem', color: 'var(--risk-high)', borderColor: 'rgba(228,87,86,0.4)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      {deletingAcct ? 'Deleting...' : 'Delete my account'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>,
          document.body
        )}
      </div>
    )
  }
  return (
    <button className="btn-ghost" style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem', fontSize: '0.75rem', gap: '0.375rem' }} onClick={() => navigate('/login')}>
      <LogIn size={13} /> {t('auth.signIn', 'Sign In')}
    </button>
  )
}

function ProtectedShell() {
  const { user, authRequired, loading } = useAuth()
  if (loading) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Restoring session…</div>
  }
  if (authRequired && !user) {
    return <Navigate to="/login" replace />
  }
  return <AppShell />
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/landing"  element={<LandingPage />} />
              <Route path="/privacy"  element={<PrivacyPage />} />
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/*"        element={<ProtectedShell />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  )
}

// ── App shell (sidebar + topbar + all dashboard routes) ───────────────────────

function AppShell() {
  const { theme, toggle } = useTheme()
  const [collapsed, setCollapsed]   = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [cmdOpen, setCmdOpen]       = useState(false)

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(v => !v)
      }
      if (e.key === 'Escape') {
        setCmdOpen(false)
        setMobileOpen(false)
      }
    }
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false)
    }
    window.addEventListener('keydown', handler)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', handler)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <>
      {/* Agricultural background */}
      <div className="agri-scene" aria-hidden="true">
        <div className="agri-scene__img" />
        <div className="agri-scene__tint" />
        <div className="agri-scene__radial" />
        <div className="agri-scene__grad" />
      </div>

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar
          theme={theme}
          onToggleTheme={toggle}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(v => !v)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <TopBar onOpenCommand={() => setCmdOpen(true)} onToggleMobile={() => setMobileOpen(v => !v)} />
          <main style={{ flex: 1, overflowX: 'hidden', overflowY: 'auto', minWidth: 0 }}>
            <ErrorBoundary>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/"               element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
                  <Route path="/farms"          element={<ErrorBoundary><FarmsList /></ErrorBoundary>} />
                  <Route path="/farms/:id"      element={<ErrorBoundary><FarmDetail /></ErrorBoundary>} />
                  <Route path="/monitoring"     element={<ErrorBoundary><LiveMonitoring /></ErrorBoundary>} />
                  <Route path="/advisory"       element={<ErrorBoundary><AIAdvisoryPage /></ErrorBoundary>} />
                  <Route path="/ai-advisory"    element={<Navigate to="/advisory" replace />} />
                  <Route path="/alerts"         element={<ErrorBoundary><AlertsPage /></ErrorBoundary>} />
                  <Route path="/simulator"      element={<ErrorBoundary><SimulatorPage /></ErrorBoundary>} />
                  <Route path="/iot-devices"    element={<ErrorBoundary><IotDevicesPage /></ErrorBoundary>} />
                  <Route path="/decision-trace" element={<ErrorBoundary><DecisionTracePage /></ErrorBoundary>} />
                  <Route path="/what-if"        element={<ErrorBoundary><WhatIfPage /></ErrorBoundary>} />
                  <Route path="/heatmap"        element={<ErrorBoundary><HeatmapPage /></ErrorBoundary>} />
                  <Route path="/forecast"       element={<ErrorBoundary><ForecastPage /></ErrorBoundary>} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>

        {cmdOpen && <CommandBar onClose={() => setCmdOpen(false)} />}
      </div>
    </>
  )
}
