/**
 * Salinity Shield AI — API client with automatic demo-data fallback.
 *
 * When the backend is unreachable or returns an error, every call
 * transparently returns the matching static demo data so the UI
 * always has something to display.
 */

import { DEMO_FARMS, DEMO_READINGS } from './demoData.js'

const API_BASE = '/api'

// ---- Track whether we are currently in demo mode ----
let _demoMode = false
export const isDemoMode = () => _demoMode
export const setDemoMode = (v) => { _demoMode = v }

async function request(path, options = {}, _retried = false) {
  const defaultHeaders = options.body !== undefined ? { 'Content-Type': 'application/json' } : {}
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...defaultHeaders, ...options.headers },
  })
  if (res.status === 401 && !_retried && !path.startsWith('/auth/')) {
    try {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, { method: 'POST', credentials: 'include' })
      if (refreshRes.ok) {
        return request(path, options, true)
      }
    } catch {
      // Refresh failed
    }
    if (typeof window !== 'undefined' && !['/login', '/register', '/landing'].includes(window.location.pathname)) {
      window.location.assign('/login')
    }
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    const error = new Error(err.error || `API error ${res.status}`)
    error.status = res.status
    throw error
  }
  return res.json()
}

/**
 * Wrap any API call with an automatic demo-data fallback.
 * If the call fails (network error or server error), returns fallbackFn().
 * Sets global demoMode flag so the UI can show a banner.
 */
async function withFallback(apiFn, fallbackFn) {
  try {
    const result = await apiFn()
    _demoMode = false
    return result
  } catch (err) {
    // Phase 10: never silently return static demo data in production builds
    if (import.meta.env.PROD) {
      _demoMode = false
      throw err
    }
    _demoMode = true
    return fallbackFn()
  }
}

// ---- Demo fallback helpers ----

/**
 * Derive a health summary from DEMO_FARMS data without hard-coding farm IDs.
 * Maps risk level → overallHealth, etc.
 */
function demoHealthSummary(farmId) {
  const farm = DEMO_FARMS.find(f => f.id === farmId) ?? DEMO_FARMS[0]
  const ra = farm.riskAssessments?.[0]
  const reading = farm.readings?.[0]
  const riskLevel = ra?.riskLevel ?? 'UNKNOWN'
  const riskScore = ra?.riskScore ?? 50

  const healthMap = {
    LOW:      { overallHealth: 'GOOD',     healthScore: Math.max(65, 100 - riskScore), urgency: 'LOW' },
    MEDIUM:   { overallHealth: 'WATCH',    healthScore: Math.max(40, 100 - riskScore), urgency: 'MEDIUM' },
    HIGH:     { overallHealth: 'AT_RISK',  healthScore: Math.max(15, 100 - riskScore), urgency: 'HIGH' },
    CRITICAL: { overallHealth: 'CRITICAL', healthScore: Math.max(5,  100 - riskScore), urgency: 'CRITICAL' },
    UNKNOWN:  { overallHealth: 'WATCH',    healthScore: 50,                            urgency: 'MEDIUM' },
  }
  const { overallHealth, healthScore, urgency } = healthMap[riskLevel] || healthMap.UNKNOWN
  const soilEC = reading?.soilEC ?? 0
  const gwEC   = reading?.groundwaterEC ?? 0
  const tds    = reading?.tds ?? 0
  const trend  = ra?.trend ?? 'STABLE'

  const trendPhrases = {
    IMPROVING:         'Salinity trend is improving — recent readings show decreasing levels.',
    STABLE:            'Salinity trend is stable with no significant directional change.',
    WORSENING:         'Salinity trend is worsening — levels are increasing over recent readings.',
    RAPIDLY_WORSENING: 'Salinity is increasing rapidly — urgent intervention required.',
  }

  const topActions =
    riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
      ? ['Stop irrigating with high-EC water immediately', 'Test alternative water sources', 'Consider gypsum application after soil test']
      : riskLevel === 'MEDIUM'
        ? ['Reduce irrigation frequency if possible', 'Monitor soil EC weekly', 'Evaluate salt-tolerant crop varieties']
        : ['Continue regular bi-weekly monitoring', 'Maintain current irrigation practices', 'Record baseline data for comparison']

  return {
    id: `demo-hs-${farm.id}`,
    farmId: farm.id,
    type: 'HEALTH_SUMMARY',
    language: 'en',
    createdAt: new Date().toISOString(),
    content: {
      overallHealth,
      healthScore,
      salinityStatus: soilEC < 2
        ? `Soil EC ${soilEC} dS/m and groundwater EC ${gwEC} dS/m are within safe limits.`
        : `Soil EC ${soilEC} dS/m is elevated. Groundwater EC ${gwEC} dS/m requires monitoring.`,
      mainRisk: riskLevel === 'CRITICAL' ? 'Severe salinity ingress threatening crop survival'
        : riskLevel === 'HIGH' ? 'Elevated salinity causing significant crop stress'
        : riskLevel === 'MEDIUM' ? 'Moderate salinity accumulation requiring active management'
        : 'Low salinity — routine monitoring sufficient',
      trendSummary: trendPhrases[trend] ?? 'Trend data insufficient.',
      keyFindings: [
        `Soil EC: ${soilEC} dS/m`,
        `Groundwater EC: ${gwEC} dS/m`,
        `TDS: ${tds} ppm — Risk: ${riskLevel}`,
      ],
      topActions,
      urgency,
      monitoringRecommendation: urgency === 'CRITICAL' || urgency === 'HIGH'
        ? 'Daily readings strongly recommended.'
        : urgency === 'MEDIUM'
          ? 'Weekly readings recommended.'
          : 'Bi-weekly readings are sufficient.',
      confidenceNote: '[DEMO DATA] Start local AI provider (Ollama) for AI-powered analysis.',
      disclaimer: 'AI-generated health summary. Validate with field measurements and consult local agricultural experts.',
    },
  }
}

function demoFarmList() {
  return DEMO_FARMS
}

function demoFarm(id) {
  const farm = DEMO_FARMS.find(f => f.id === id) ?? DEMO_FARMS[0]
  return {
    ...farm,
    readings:        DEMO_READINGS[farm.id] ?? [],
    riskAssessments: farm.riskAssessments,
    alerts:          farm.alerts,
    advisories:      farm.advisories,
    agentRuns:       farm.agentRuns,
  }
}

function demoReadings(farmId) {
  return DEMO_READINGS[farmId] ?? DEMO_READINGS[DEMO_FARMS[0].id]
}

function demoDecisionTrace(farmId) {
  const farm = DEMO_FARMS.find(f => f.id === farmId) ?? DEMO_FARMS[1]
  const events = []
  const reading = (DEMO_READINGS[farmId] ?? [])[29]
  if (reading) {
    events.push({ id: `demo-r-${farmId}`, type: 'READING', agent: 'Sensor / Data Input', timestamp: reading.timestamp, status: 'COMPLETED', trigger: `New ${reading.source} reading submitted`, summary: `Soil EC: ${reading.soilEC} dS/m | GW EC: ${reading.groundwaterEC} dS/m | TDS: ${reading.tds} ppm`, detail: { soilEC: reading.soilEC, groundwaterEC: reading.groundwaterEC, source: reading.source } })
  }
  const ra = farm.riskAssessments?.[0]
  if (ra) {
    events.push({ id: `demo-ra-${farmId}`, type: 'RISK_ASSESSMENT', agent: 'Risk Engine', timestamp: ra.createdAt, status: 'COMPLETED', trigger: `Reading submitted for farm ${farm.farmName}`, summary: `Risk: ${ra.riskLevel} (${ra.riskScore}/100) | Trend: ${ra.trend}`, detail: { riskLevel: ra.riskLevel, riskScore: ra.riskScore, trend: ra.trend, reasoningSummary: ra.reasoningSummary } })
  }
  for (const run of (farm.agentRuns ?? [])) {
    events.push({ id: `demo-ar-${run.id}`, type: 'AGENT_RUN', agent: run.agentName, timestamp: run.createdAt, status: run.status, trigger: run.triggerReason, summary: run.outputSummary, detail: { status: run.status } })
  }
  return { farmId, farmName: farm.farmName, events, total: events.length }
}

function demoForecast(farmId) {
  const readings = DEMO_READINGS[farmId] ?? DEMO_READINGS[DEMO_FARMS[0].id]
  const farm = DEMO_FARMS.find(f => f.id === farmId) ?? DEMO_FARMS[0]
  const last = readings[readings.length - 1]
  const isCritical = farmId === 'demo-farm-3'
  const isWorsening = farmId === 'demo-farm-2'
  return {
    sufficient: true,
    currentRiskScore: farm.riskAssessments[0]?.riskScore ?? 18,
    currentRiskLevel: farm.riskAssessments[0]?.riskLevel ?? 'LOW',
    alreadyCritical: isCritical,
    projections: [
      { days: 7,  soilEC: +(last.soilEC  + (isWorsening ? 0.8  : isCritical ? 2.0  : 0.05)).toFixed(2), groundwaterEC: +(last.groundwaterEC + 0.5).toFixed(2), tds: Math.round(last.tds + 300), riskScore: isCritical ? 92 : isWorsening ? 74 : 19, riskLevel: isCritical ? 'CRITICAL' : isWorsening ? 'HIGH' : 'LOW' },
      { days: 30, soilEC: +(last.soilEC  + (isWorsening ? 3.5  : isCritical ? 5.0  : 0.1)).toFixed(2),  groundwaterEC: +(last.groundwaterEC + 2.0).toFixed(2), tds: Math.round(last.tds + 1200), riskScore: isCritical ? 97 : isWorsening ? 83 : 21, riskLevel: isCritical ? 'CRITICAL' : isWorsening ? 'CRITICAL' : 'LOW' },
      { days: 90, soilEC: +(last.soilEC  + (isWorsening ? 8.0  : isCritical ? 8.0  : 0.3)).toFixed(2),  groundwaterEC: +(last.groundwaterEC + 5.0).toFixed(2), tds: Math.round(last.tds + 3000), riskScore: isCritical ? 99 : isWorsening ? 96 : 24, riskLevel: isCritical ? 'CRITICAL' : isWorsening ? 'CRITICAL' : 'LOW' },
    ],
    timeToCriticalDays: isCritical ? null : isWorsening ? 26 : null,
    chartHistory: readings.slice(-15).map(r => ({ date: new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), soilEC: r.soilEC, groundwaterEC: r.groundwaterEC, type: 'historical' })),
    forecastPoints: [7, 14, 21, 30].map(d => ({ date: `+${d}d`, soilEC: +(last.soilEC + (isWorsening ? d * 0.12 : d * 0.003)).toFixed(2), groundwaterEC: +(last.groundwaterEC + d * 0.05).toFixed(2), type: 'forecast' })),
    trend: { soilECSlope: isWorsening ? 0.11 : isCritical ? 0.21 : 0.003, groundwaterECSlope: isWorsening ? 0.08 : isCritical ? 0.16 : 0.002, r2Soil: 88, r2Groundwater: 82 },
    confidence: 72, confidenceLabel: 'MODERATE', readingsUsed: readings.length,
    disclaimer: '[DEMO DATA] Model estimate based on synthetic data. Configure backend for real forecasts.',
  }
}

function demoRiskExplanation(farmId) {
  const farm = DEMO_FARMS.find(f => f.id === farmId) ?? DEMO_FARMS[0]
  const ra = farm.riskAssessments[0]
  const reading = farm.readings[0]
  return {
    riskScore: ra?.riskScore ?? 18,
    riskLevel: ra?.riskLevel ?? 'LOW',
    trend: ra?.trend ?? 'STABLE',
    trendChangePercent: ra?.trendChangePercent ?? 0,
    factors: [
      { factor: 'Soil EC', value: `${reading?.soilEC} dS/m`, threshold: 'Safe < 2.0 dS/m', contribution: Math.round((reading?.soilEC ?? 1) * 4), direction: (reading?.soilEC ?? 1) > 2 ? 'negative' : 'positive', explanation: 'Soil EC contribution to overall risk.' },
      { factor: 'Groundwater EC', value: `${reading?.groundwaterEC} dS/m`, threshold: 'Safe < 1.5 dS/m', contribution: Math.round((reading?.groundwaterEC ?? 0.8) * 3), direction: (reading?.groundwaterEC ?? 0.8) > 1.5 ? 'negative' : 'positive', explanation: 'Groundwater quality impact.' },
      { factor: 'TDS (Water Quality)', value: `${reading?.tds} ppm`, threshold: 'Safe < 1000 ppm', contribution: Math.round(((reading?.tds ?? 600) / 1000) * 5), direction: (reading?.tds ?? 600) > 1000 ? 'negative' : 'positive', explanation: 'Total dissolved solids.' },
      { factor: 'Salinity Trend', value: ra?.trend ?? 'STABLE', threshold: 'STABLE is baseline', contribution: ra?.trend === 'RAPIDLY_WORSENING' ? 5 : ra?.trend === 'WORSENING' ? 3 : ra?.trend === 'IMPROVING' ? -2 : 0, direction: ra?.trend?.includes('WORSENING') ? 'negative' : ra?.trend === 'IMPROVING' ? 'positive' : 'neutral', explanation: 'Trend direction modifier.' },
      { factor: 'Soil pH', value: reading?.soilPH, threshold: 'Optimal: 5.5 – 7.5', contribution: (reading?.soilPH ?? 6.8) > 7.5 ? 3 : -1, direction: (reading?.soilPH ?? 6.8) > 7.5 ? 'negative' : 'positive', explanation: 'pH outside optimal range adds risk.' },
    ],
    historyData: { soilEC: (DEMO_READINGS[farmId] ?? []).slice(-4).map(r => r.soilEC), groundwaterEC: (DEMO_READINGS[farmId] ?? []).slice(-4).map(r => r.groundwaterEC), timestamps: [] },
    reasoningSummary: ra?.reasoningSummary ?? '',
    graniteExplanation: '[DEMO] Start local AI provider (Ollama) for real AI explanations.',
    scoreBreakdown: { total: ra?.riskScore ?? 18 },
    farm: { id: farm.id, farmName: farm.farmName, district: farm.district },
  }
}

function demoWhatIf(farmId, scenarioId) {
  const farm = DEMO_FARMS.find(f => f.id === farmId) ?? DEMO_FARMS[1]
  const reading = farm.readings[0]
  const ra = farm.riskAssessments[0]
  const reductions = { CONTINUE_CURRENT: 0, SWITCH_CROP: 8, IMPROVE_IRRIGATION: 18, IMPROVE_DRAINAGE: 22, COMBINED: 35 }
  const reduction = reductions[scenarioId] ?? 15
  const simScore = Math.max(5, (ra?.riskScore ?? 50) - reduction)
  const toLevel = s => s < 25 ? 'LOW' : s < 50 ? 'MEDIUM' : s < 75 ? 'HIGH' : 'CRITICAL'
  return {
    scenarioId, scenario: { label: scenarioId.replace(/_/g, ' '), description: 'Demo scenario simulation.', timeframeWeeks: 6 },
    current: { soilEC: reading?.soilEC, groundwaterEC: reading?.groundwaterEC, tds: reading?.tds, soilPH: reading?.soilPH, moisture: reading?.moisture, riskScore: ra?.riskScore ?? 50, riskLevel: ra?.riskLevel ?? 'MEDIUM', farmHealth: 100 - (ra?.riskScore ?? 50), cropVulnerability: ra?.riskLevel ?? 'MEDIUM', waterStress: 'MEDIUM', crop: farm.currentCrop },
    simulated: { soilEC: +(reading?.soilEC * 0.85).toFixed(2), groundwaterEC: +(reading?.groundwaterEC * 0.88).toFixed(2), tds: Math.round(reading?.tds * 0.82), soilPH: reading?.soilPH, moisture: reading?.moisture, riskScore: simScore, riskLevel: toLevel(simScore), farmHealth: 100 - simScore, cropVulnerability: toLevel(simScore), waterStress: simScore > 50 ? 'MEDIUM' : 'LOW' },
    delta: { riskScore: reduction, farmHealth: reduction, soilEC: +(reading?.soilEC * 0.15).toFixed(2), groundwaterEC: +(reading?.groundwaterEC * 0.12).toFixed(2) },
    improved: reduction > 0,
    graniteExplanation: `[DEMO] The scenario "${scenarioId.replace(/_/g, ' ')}" could reduce modeled risk by approximately ${reduction} points based on simulated assumptions. Start local AI provider (Ollama) for real AI explanations.`,
    disclaimer: '[DEMO DATA] This is a model simulation estimate using synthetic data.',
    scenarios: Object.keys(reductions).map(id => ({ id, label: id.replace(/_/g, ' '), description: '' })),
  }
}

function demoMapRisk() {
  const features = DEMO_FARMS.map(f => ({
    id: f.id, farmName: f.farmName, farmerName: f.farmerName, district: f.district,
    latitude: f.latitude, longitude: f.longitude, currentCrop: f.currentCrop, landArea: f.landArea,
    riskLevel: f.riskAssessments[0]?.riskLevel ?? 'LOW',
    riskScore: f.riskAssessments[0]?.riskScore ?? 0,
    trend: f.riskAssessments[0]?.trend ?? 'STABLE',
    soilEC: f.readings[0]?.soilEC ?? null,
    groundwaterEC: f.readings[0]?.groundwaterEC ?? null,
    tds: f.readings[0]?.tds ?? null,
    activeAlerts: f.alerts.length,
    lastUpdated: f.readings[0]?.timestamp ?? null,
  }))
  const byDistrict = {}
  for (const f of features) {
    if (!byDistrict[f.district]) byDistrict[f.district] = { district: f.district, total: 0, LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 }
    byDistrict[f.district].total++
    byDistrict[f.district][f.riskLevel] = (byDistrict[f.district][f.riskLevel] || 0) + 1
  }
  return { features, regionalSummary: Object.values(byDistrict) }
}

// ---- Public API ----
export const api = {
  auth: {
    me:        ()     => request('/auth/me'),
    login:     (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    register:  (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    logout:    ()     => request('/auth/logout', { method: 'POST', body: '{}' }),
    logoutAll: ()     => request('/auth/logout-all', { method: 'POST', body: '{}' }),
    refresh:   ()     => request('/auth/refresh', { method: 'POST', body: '{}' }),
    updateNotifications: (data) => request('/auth/me/notifications', { method: 'PUT', body: JSON.stringify(data) }),
    exportData:    ()     => request('/auth/me/export'),
    deleteAccount: (data) => request('/auth/me', { method: 'DELETE', body: JSON.stringify(data) }),
  },
  notifications: {
    list: () => withFallback(() => request('/notifications'), () => ({ logs: [] })),
  },

  farms: {
    list:      ()        => withFallback(() => request('/farms'),                              demoFarmList),
    get:       (id)      => withFallback(() => request(`/farms/${id}`),                        () => demoFarm(id)),
    create:    (data)    => request('/farms', { method: 'POST', body: JSON.stringify(data) }),
    delete:    (id)      => request(`/farms/${id}`, { method: 'DELETE' }),
    update:    (id, data)=> request(`/farms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    readings:  (id, lim = 100) => withFallback(() => request(`/farms/${id}/readings?limit=${lim}`), () => demoReadings(id)),
    advisories:(id)      => withFallback(() => request(`/farms/${id}/advisories`),             () => DEMO_FARMS.find(f => f.id === id)?.advisories ?? []),
    alerts:    (id)      => withFallback(() => request(`/farms/${id}/alerts`),                 () => DEMO_FARMS.find(f => f.id === id)?.alerts ?? []),
    agentRuns: (id)      => withFallback(() => request(`/farms/${id}/agent-runs`),             () => DEMO_FARMS.find(f => f.id === id)?.agentRuns ?? []),
  },

  readings: {
    create: (data) => request('/readings', { method: 'POST', body: JSON.stringify(data) }),
  },

  alerts: {
    listAll: (farmId = 'all', status = 'all') => withFallback(() => request(`/alerts?farmId=${farmId}&status=${status}`), () => []),
    resolve: (id) => request(`/alerts/${id}/resolve`, { method: 'PUT' }),
  },

  chat: {
    history: (farmId) => withFallback(() => request(`/chat/${farmId}/history`), () => ({ farmId, messages: [] })),
    reset:   (farmId) => request(`/chat/${farmId}/history`, { method: 'DELETE' }),
    ask: (data, signal) => withFallback(
      () => request('/chat', { method: 'POST', body: JSON.stringify(data), ...(signal ? { signal } : {}) }),
      () => ({ answer: `[DEMO MODE] Backend is not connected. Question received: "${data.question}"\n\nTo get real AI answers, start the backend server and ensure PostgreSQL is running.`, isDemo: true })
    ),
  },

  analytics: {
    riskExplanation: (farmId)         => withFallback(() => request(`/farms/${farmId}/risk/explanation`),  () => demoRiskExplanation(farmId)),
    forecast:        (farmId)         => withFallback(() => request(`/farms/${farmId}/forecast`),           () => demoForecast(farmId)),
    decisionTrace:   (farmId, rid)    => withFallback(() => request(`/farms/${farmId}/decision-trace${rid ? `?readingId=${rid}` : ''}`), () => demoDecisionTrace(farmId)),
    whatIf:          (farmId, sc, lg = 'en') => withFallback(() => request(`/farms/${farmId}/what-if`, { method: 'POST', body: JSON.stringify({ scenario: sc, language: lg }) }), () => demoWhatIf(farmId, sc)),
    mapRisk:         ()               => withFallback(() => request('/map/risk'),                           demoMapRisk),
    scenarios:       ()               => withFallback(() => request('/what-if/scenarios'),                  () => ({ scenarios: [{ id: 'IMPROVE_IRRIGATION', label: 'Improve Irrigation', description: 'Demo' }, { id: 'SWITCH_CROP', label: 'Switch Crop', description: 'Demo' }, { id: 'IMPROVE_DRAINAGE', label: 'Improve Drainage', description: 'Demo' }, { id: 'COMBINED', label: 'Combined', description: 'Demo' }] })),
    healthSummary:   (farmId)         => withFallback(() => request(`/farms/${farmId}/health-summary`),     () => demoHealthSummary(farmId)),
    insight:         (farmId, lang = 'en') => request(`/farms/${farmId}/insight?lang=${encodeURIComponent(lang)}`),
    aiHealth:        ()               => request('/ai/health').catch((err) => {
      if (err?.status === 401 || err?.status === 403) return { unauthorized: true }
      return { configured: false, ok: false, status: 'unavailable', provider: 'ollama', model: 'not set' }
    }),
  },

  iot: {
    status:         ()            => request('/iot/status'),
    sensorRegistry: ()            => request('/iot/sensor-registry'),
    devices:        ()            => request('/iot/devices'),
    farmDevices:    (farmId)      => request(`/farms/${farmId}/devices`),
    registerDevice: (data)        => request('/iot/devices', { method: 'POST', body: JSON.stringify(data) }),
    rotateKey:      (deviceId)    => request(`/iot/devices/${deviceId}/rotate-key`, { method: 'POST', body: '{}' }),
    revokeDevice:   (deviceId)    => request(`/iot/devices/${deviceId}/revoke`, { method: 'PUT', body: '{}' }),
    setStatus:      (deviceId, s) => request(`/iot/devices/${deviceId}/status`, { method: 'PUT', body: JSON.stringify({ status: s }) }),
    mqttHealth:     ()            => request('/iot/mqtt-health'),
    getConfig:      (deviceId)    => request(`/iot/devices/${deviceId}/config`),
    updateConfig:   (deviceId, c) => request(`/iot/devices/${deviceId}/config`, { method: 'PUT', body: JSON.stringify(c) }),
    calibrations:   (deviceId)    => request(`/iot/devices/${deviceId}/calibrations`),
    addCalibration: (deviceId, d) => request(`/iot/devices/${deviceId}/calibrations`, { method: 'POST', body: JSON.stringify(d) }),
  },

  demo: {
    reset: () => request('/demo/reset', { method: 'POST', body: JSON.stringify({ confirm: true }) }),
    setVirtualDeviceStatus: (data) => request('/demo/virtual-device-status', { method: 'POST', body: JSON.stringify(data) }),
  },

  automation: {
    getActuators:    (farmId)               => request(`/farms/${farmId}/actuators`),
    setAutonomyMode: (farmId, autonomyMode, extra = {}) => request(`/farms/${farmId}/autonomy-mode`, { method: 'PUT', body: JSON.stringify({ autonomyMode, ...extra }) }),
    setOverride:     (actuatorId, data)     => request(`/actuators/${actuatorId}/override`, { method: 'PUT', body: JSON.stringify(data) }),
    approveAction:   (executionId)          => request(`/actions/${executionId}/approve`, { method: 'POST', body: '{}' }),
    rejectAction:    (executionId)          => request(`/actions/${executionId}/reject`, { method: 'POST', body: '{}' }),
    economics:       (farmId)               => request(`/farms/${farmId}/economics`),
    schemes:         (farmId)               => request(`/farms/${farmId}/schemes`),
    plumeAlerts:     (farmId)               => request(`/farms/${farmId}/plume-alerts`),
    sensorHealth:    (farmId)               => request(`/farms/${farmId}/sensor-health`),
    scanShc:         (farmId, data)         => request(`/farms/${farmId}/scan-shc`, { method: 'POST', body: JSON.stringify(data) }),
    auditPdfUrl:     (farmId)               => `${import.meta.env.VITE_API_URL || ''}/api/farms/${farmId}/evidence-report.pdf`,
    acknowledgePlumeAlert: (id)             => request(`/plume-alerts/${id}/acknowledge`, { method: 'PUT', body: '{}' }),
    resolveSensorHealthAlert: (id)          => request(`/sensor-health/${id}/resolve`, { method: 'PUT', body: '{}' }),
    getAutomationRules: (farmId)            => request(`/farms/${farmId}/rules`),
    createAutomationRule: (farmId, payload) => request(`/farms/${farmId}/rules`, { method: 'POST', body: JSON.stringify(payload) }),
    deleteAutomationRule: (farmId, ruleId)  => request(`/farms/${farmId}/rules/${ruleId}`, { method: 'DELETE' }),
  },

  validation: {
    list:   ()         => withFallback(() => request('/validation'), () => ({ items: [] })),
    update: (id, data) => request(`/validation/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },

  labSamples: {
    list:         (farmId)      => request(`/farms/${farmId}/lab-samples`),
    importCsv:    (farmId, csv) => request(`/farms/${farmId}/lab-samples/import`, { method: 'POST', body: JSON.stringify({ csv }) }),
    calibrateEca: (farmId, windowHours = 24) => request(`/farms/${farmId}/eca-calibration`, { method: 'POST', body: JSON.stringify({ windowHours }) }),
  },
  knowledge: {
    list: () => withFallback(() => request('/knowledge'), () => ({ items: [], cropThresholds: [] })),
  },

  health: () => withFallback(() => request('/health'), () => ({ status: 'demo', aiConfigured: false, environment: 'demo' })),
}
