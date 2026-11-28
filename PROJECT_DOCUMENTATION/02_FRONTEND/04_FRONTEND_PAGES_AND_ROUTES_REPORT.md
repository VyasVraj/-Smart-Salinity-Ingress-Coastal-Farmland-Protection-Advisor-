# 04 – FRONTEND PAGES AND ROUTES REPORT

**Audit Date:** 2026-11-28  
**Source:** `client/src/App.jsx` and `client/src/pages/*.jsx`

---

| Page | Route | Purpose | Key APIs Called | Status |
|---|---|---|---|---|
| `Dashboard` | `/` | Situation hero, KPIs, AI health badge, regional Leaflet map, farm cards | `api.farms.list`, `api.analytics.aiHealth`, `api.analytics.healthSummary` | **VERIFIED** |
| `FarmsList` | `/farms` | Filterable table of farms by risk level + Add Farm modal | `api.farms.list`, `api.farms.create` | **VERIFIED** |
| `FarmDetail` | `/farms/:id` | 9-tab workspace (Overview, Digital Twin, Risk Explained, Charts, AI Advisory, Alerts, Agent Activity, Manual Entry, Chat) | `api.farms.get`, `api.farms.readings`, `api.alerts.resolve` | **VERIFIED** |
| `LiveMonitoring` | `/monitoring` | Live sensor telemetry cards, trend chart, real-time timeline | `api.farms.list`, `api.farms.readings` | **VERIFIED** |
| `AlertsPage` | `/alerts` | Severity summary + `ACTIVE`/`RESOLVED`/`all` alert incident center | `api.alerts.listAll`, `api.alerts.resolve` | **VERIFIED** |
| `AIAdvisoryPage` | `/advisory` | Copilot chat + farm context sidebar + suggested questions | `api.chat.ask`, `api.chat.history`, `api.chat.reset` | **VERIFIED** |
| `DecisionTracePage` | `/decision-trace` | Chronological audit log of readings, risks, and agent runs | `api.analytics.decisionTrace` | **IMPLEMENTED** |
| `ForecastPage` | `/forecast` | 7/30/90-day linear regression trajectory & time-to-critical | `api.analytics.forecast` | **IMPLEMENTED** |
| `WhatIfPage` | `/what-if` | Intervention simulation (`SWITCH_CROP`, `IMPROVE_IRRIGATION`, etc.) | `api.analytics.whatIf`, `api.analytics.scenarios` | **IMPLEMENTED** |
| `HeatmapPage` | `/heatmap` | District-level risk distribution & geospatial map | `api.analytics.mapRisk` | **IMPLEMENTED** |
| `SimulatorPage` | `/simulator` | Interactive sensor stream generator | `api.readings.create` | **VERIFIED** |
| `LandingPage` | `/landing` | Standalone marketing/landing page (no sidebar) | Static (`useLanding.js`) | **IMPLEMENTED** |
| Login / Register UI | — | Dedicated `/login` or `/register` page | — | **NOT IMPLEMENTED** (auth is backend API + token/cookie) |

**Related Reports:** [03_FRONTEND_ARCHITECTURE_REPORT.md](./03_FRONTEND_ARCHITECTURE_REPORT.md), [05_FRONTEND_COMPONENTS_REPORT.md](./05_FRONTEND_COMPONENTS_REPORT.md)
