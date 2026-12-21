# 05 – FRONTEND COMPONENTS REPORT

**Audit Date:** 2026-11-28  
**Source:** `client/src/components/`

---

| Component | File Path | Purpose | Key Dependencies | Status |
|---|---|---|---|---|
| `AIChatAdvisor` | `components/AIChatAdvisor.jsx` | Multi-turn multilingual (`en`/`hi`/`gu`) chat with Clear button, suggested questions, `externalQuestion` prop | `api.chat.{ask,history,reset}` | **VERIFIED** |
| `SensorSimulator` | `components/SensorSimulator.jsx` | Periodic reading generator (`stable`, `gradual`, `rapid`, `recovery`) | `api.readings.create` | **VERIFIED** |
| `ReadingForm` | `components/ReadingForm.jsx` | Manual reading entry form (`soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`) | `api.readings.create` | **VERIFIED** |
| `ExplainableRiskScore` | `components/ExplainableRiskScore.jsx` | Deterministic factor breakdown + AI prose explanation | `api.analytics.riskExplanation` | **IMPLEMENTED** |
| `ActivityTimeline` | `components/ActivityTimeline.jsx` | Real-time Socket.IO event feed | `useActivityTimeline` | **VERIFIED** |
| `AddFarmModal` | `components/AddFarmModal.jsx` | Modal form to register a new farm + optional initial reading | `useCreateFarm` | **IMPLEMENTED** |
| `SalinityCharts` | `components/charts/SalinityCharts.jsx` | `SalinityTrendChart` & `RiskScoreChart` using Recharts | `recharts` | **VERIFIED** |
| `LeafletRiskMap` | `components/LeafletRiskMap.jsx` | Interactive coastal Gujarat Leaflet map with color-coded farm pins | `leaflet` | **VERIFIED** |
| `GoogleRiskMap` | `components/GoogleRiskMap.jsx` | Optional Google Maps component (requires `VITE_GOOGLE_MAPS_API_KEY`) | `@vis.gl/react-google-maps` | **IMPLEMENTED** (needs API key) |
| `ui/*` | `components/ui/{Badges,DataBadge,MetricCard,PageHeader}.jsx` | Reusable badges (`RiskBadge`, `TrendBadge`, `LiveBadge`, `DemoBadge`) and `MetricCard` | `lucide-react` | **VERIFIED** |
| `landing/*` | `components/landing/Landing*.jsx`, `Reveal.jsx` | Landing page sections (Hero, Advisory, Impact, Technology, Nav, Footer) | `useLanding.js` | **IMPLEMENTED** |
