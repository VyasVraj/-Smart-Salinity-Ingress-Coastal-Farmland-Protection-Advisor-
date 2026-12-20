# SALINITY SHIELD AI — COMPLETE PROJECT DOCUMENTATION

> **Single Canonical Master Project Documentation File** — Updated on `2026-12-21` (`main` branch). Historical `2026-11-28` (`migration/open-source-ai-iot`) baseline sections below are preserved under **Historical Baseline (superseded)** for audit traceability and superseded by the **2026-12-20 Implementation Update Record** and **2026-12-21 Hardening Update** at the end of this document.

---

# 00 – MASTER PROJECT DOCUMENTATION INDEX

**Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
**Latest Update Date:** 2026-12-21 | **Branch:** `main` (Historical Baseline (superseded): `2026-11-28` `migration/open-source-ai-iot`)  
**Target Classification:** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE**

---

| # | Report | Area | Status |
|---|---|---|---|
| 01 | [01_PROJECT_STRUCTURE_REPORT.md](./01_PROJECT_OVERVIEW/01_PROJECT_STRUCTURE_REPORT.md) | Overview | **VERIFIED** |
| 02 | [02_PROJECT_OVERVIEW.md](./01_PROJECT_OVERVIEW/02_PROJECT_OVERVIEW.md) | Overview | **VERIFIED** |
| 03 | [03_FRONTEND_ARCHITECTURE_REPORT.md](./02_FRONTEND/03_FRONTEND_ARCHITECTURE_REPORT.md) | Frontend | **VERIFIED** |
| 04 | [04_FRONTEND_PAGES_AND_ROUTES_REPORT.md](./02_FRONTEND/04_FRONTEND_PAGES_AND_ROUTES_REPORT.md) | Frontend | **VERIFIED** |
| 05 | [05_FRONTEND_COMPONENTS_REPORT.md](./02_FRONTEND/05_FRONTEND_COMPONENTS_REPORT.md) | Frontend | **VERIFIED** |
| 06 | [06_FRONTEND_FEATURES_AND_USER_WORKFLOWS.md](./02_FRONTEND/06_FRONTEND_FEATURES_AND_USER_WORKFLOWS.md) | Frontend | **VERIFIED** |
| 07 | [07_FRONTEND_RESPONSIVENESS_AND_UI_REPORT.md](./02_FRONTEND/07_FRONTEND_RESPONSIVENESS_AND_UI_REPORT.md) | Frontend | **VERIFIED** |
| 08 | [08_BACKEND_ARCHITECTURE_REPORT.md](./03_BACKEND/08_BACKEND_ARCHITECTURE_REPORT.md) | Backend | **VERIFIED** |
| 09 | [09_COMPLETE_API_DOCUMENTATION.md](./03_BACKEND/09_COMPLETE_API_DOCUMENTATION.md) | Backend | **VERIFIED** (44 endpoints across 38 paths; 4 tiers) |
| 10 | [10_BACKEND_MODULES_AND_SERVICES_REPORT.md](./03_BACKEND/10_BACKEND_MODULES_AND_SERVICES_REPORT.md) | Backend | **VERIFIED** |
| 11 | [11_BACKEND_BUSINESS_LOGIC_REPORT.md](./03_BACKEND/11_BACKEND_BUSINESS_LOGIC_REPORT.md) | Backend | **VERIFIED** |
| 12 | [12_SOCKET_IO_AND_REALTIME_COMMUNICATION_REPORT.md](./03_BACKEND/12_SOCKET_IO_AND_REALTIME_COMMUNICATION_REPORT.md) | Backend | **VERIFIED** |
| 13 | [13_DATABASE_ARCHITECTURE_REPORT.md](./04_DATABASE/13_DATABASE_ARCHITECTURE_REPORT.md) | Database | **VERIFIED** |
| 14 | [14_COMPLETE_DATABASE_SCHEMA_DICTIONARY.md](./04_DATABASE/14_COMPLETE_DATABASE_SCHEMA_DICTIONARY.md) | Database | **VERIFIED** |
| 15 | [15_DATABASE_RELATIONSHIPS_AND_ER_DIAGRAM.md](./04_DATABASE/15_DATABASE_RELATIONSHIPS_AND_ER_DIAGRAM.md) | Database | **VERIFIED** |
| 16 | [16_DATABASE_MIGRATION_AND_DATA_INTEGRITY_REPORT.md](./04_DATABASE/16_DATABASE_MIGRATION_AND_DATA_INTEGRITY_REPORT.md) | Database | **VERIFIED** |
| 17 | [17_AI_SYSTEM_ARCHITECTURE_REPORT.md](./05_AI_SYSTEM/17_AI_SYSTEM_ARCHITECTURE_REPORT.md) | AI System | **VERIFIED** |
| 18 | [18_AI_PROVIDER_AND_MODEL_CONFIGURATION_REPORT.md](./05_AI_SYSTEM/18_AI_PROVIDER_AND_MODEL_CONFIGURATION_REPORT.md) | AI System | **PARTIAL** (Historical Live LLM vs Current Fallback Mode) |
| 19 | [19_SIX_AI_AGENTS_COMPLETE_DOCUMENTATION.md](./05_AI_SYSTEM/19_SIX_AI_AGENTS_COMPLETE_DOCUMENTATION.md) | AI System | **VERIFIED** |
| 20 | [20_AI_ORCHESTRATION_AND_EXECUTION_REPORT.md](./05_AI_SYSTEM/20_AI_ORCHESTRATION_AND_EXECUTION_REPORT.md) | AI System | **VERIFIED** |
| 21 | [21_CHATBOT_AND_MULTILINGUAL_FUNCTIONALITY_REPORT.md](./05_AI_SYSTEM/21_CHATBOT_AND_MULTILINGUAL_FUNCTIONALITY_REPORT.md) | AI System | **PARTIAL** |
| 22 | [22_AI_PROMPTS_AND_OUTPUT_VALIDATION_REPORT.md](./05_AI_SYSTEM/22_AI_PROMPTS_AND_OUTPUT_VALIDATION_REPORT.md) | AI System | **VERIFIED** |
| 23 | [23_SALINITY_RISK_ENGINE_REPORT.md](./06_RISK_AND_ANALYTICS/23_SALINITY_RISK_ENGINE_REPORT.md) | Risk & Analytics | **VERIFIED** |
| 24 | [24_ANALYTICS_AND_FORECASTING_REPORT.md](./06_RISK_AND_ANALYTICS/24_ANALYTICS_AND_FORECASTING_REPORT.md) | Risk & Analytics | **VERIFIED** |
| 25 | [25_RISK_FORMULAS_AND_THRESHOLDS_DICTIONARY.md](./06_RISK_AND_ANALYTICS/25_RISK_FORMULAS_AND_THRESHOLDS_DICTIONARY.md) | Risk & Analytics | **VERIFIED** |
| 26 | [26_IOT_SYSTEM_ARCHITECTURE_REPORT.md](./07_IOT_AND_HARDWARE/26_IOT_SYSTEM_ARCHITECTURE_REPORT.md) | IoT & Hardware | **SOFTWARE TESTED / HARDWARE DEFERRED** |
| 27 | [27_SENSOR_INVENTORY_AND_DATA_DICTIONARY.md](./07_IOT_AND_HARDWARE/27_SENSOR_INVENTORY_AND_DATA_DICTIONARY.md) | IoT & Hardware | **VERIFIED** |
| 28 | [28_HARDWARE_REQUIREMENTS_AND_STATUS_REPORT.md](./07_IOT_AND_HARDWARE/28_HARDWARE_REQUIREMENTS_AND_STATUS_REPORT.md) | IoT & Hardware | **DEFERRED — HARDWARE NOT PROCURED** |
| 29 | [29_SENSOR_DATA_PIPELINE_REPORT.md](./07_IOT_AND_HARDWARE/29_SENSOR_DATA_PIPELINE_REPORT.md) | IoT & Hardware | **VERIFIED (HTTP/Pipeline) / NOT VERIFIED (Broker)** |
| 30 | [30_COMPLETE_SECURITY_AUDIT_REPORT.md](./08_SECURITY/30_COMPLETE_SECURITY_AUDIT_REPORT.md) | Security | **VERIFIED (Auth/RBAC) / PARTIAL (CVEs)** |
| 31 | [31_AUTHENTICATION_AND_RBAC_REPORT.md](./08_SECURITY/31_AUTHENTICATION_AND_RBAC_REPORT.md) | Security | **VERIFIED** |
| 32 | [32_DEPENDENCY_AND_VULNERABILITY_REPORT.md](./08_SECURITY/32_DEPENDENCY_AND_VULNERABILITY_REPORT.md) | Security | **VERIFIED (Audit Complete; Major Upgrades Deferred)** |
| 33 | [33_SECRETS_AND_ENVIRONMENT_CONFIGURATION_REPORT.md](./08_SECURITY/33_SECRETS_AND_ENVIRONMENT_CONFIGURATION_REPORT.md) | Security | **VERIFIED** |
| 34 | [34_COMPLETE_TECHNOLOGY_STACK_REPORT.md](./09_TECHNOLOGY_AND_CONFIGURATION/34_COMPLETE_TECHNOLOGY_STACK_REPORT.md) | Tech & Config | **VERIFIED** |
| 35 | [35_DEPENDENCY_INVENTORY_REPORT.md](./09_TECHNOLOGY_AND_CONFIGURATION/35_DEPENDENCY_INVENTORY_REPORT.md) | Tech & Config | **VERIFIED** |
| 36 | [36_ENVIRONMENT_VARIABLES_AND_CONFIGURATION_GUIDE.md](./09_TECHNOLOGY_AND_CONFIGURATION/36_ENVIRONMENT_VARIABLES_AND_CONFIGURATION_GUIDE.md) | Tech & Config | **VERIFIED** |
| 37 | [37_BUILD_AND_EXECUTION_COMMANDS_GUIDE.md](./09_TECHNOLOGY_AND_CONFIGURATION/37_BUILD_AND_EXECUTION_COMMANDS_GUIDE.md) | Tech & Config | **VERIFIED** |
| 38 | [38_COMPLETE_TEST_INVENTORY.md](./10_TESTING/38_COMPLETE_TEST_INVENTORY.md) | Testing | **VERIFIED** |
| 39 | [39_TEST_EXECUTION_AND_RESULTS_REPORT.md](./10_TESTING/39_TEST_EXECUTION_AND_RESULTS_REPORT.md) | Testing | **VERIFIED** |
| 40 | [40_TEST_COVERAGE_AND_GAP_ANALYSIS.md](./10_TESTING/40_TEST_COVERAGE_AND_GAP_ANALYSIS.md) | Testing | **VERIFIED** |
| 41 | [41_DEPLOYMENT_ARCHITECTURE_REPORT.md](./11_DEPLOYMENT/41_DEPLOYMENT_ARCHITECTURE_REPORT.md) | Deployment | **IMPLEMENTED** |
| 42 | [42_DOCKER_AND_CONTAINER_CONFIGURATION_REPORT.md](./11_DEPLOYMENT/42_DOCKER_AND_CONTAINER_CONFIGURATION_REPORT.md) | Deployment | **IMPLEMENTED** |
| 43 | [43_PRODUCTION_DEPLOYMENT_GUIDE.md](./11_DEPLOYMENT/43_PRODUCTION_DEPLOYMENT_GUIDE.md) | Deployment | **IMPLEMENTED** |
| 44 | [44_BACKUP_RECOVERY_AND_MONITORING_REPORT.md](./11_DEPLOYMENT/44_BACKUP_RECOVERY_AND_MONITORING_REPORT.md) | Deployment | **VERIFIED** |
| 45 | [45_COMPLETE_BUG_TRACKER_AND_RESOLUTION_REPORT.md](./12_PROJECT_STATUS/45_COMPLETE_BUG_TRACKER_AND_RESOLUTION_REPORT.md) | Project Status | **VERIFIED** |
| 46 | [46_PROJECT_CHANGE_HISTORY.md](./12_PROJECT_STATUS/46_PROJECT_CHANGE_HISTORY.md) | Project Status | **VERIFIED** |
| 47 | [47_COMPLETED_FEATURES_REPORT.md](./12_PROJECT_STATUS/47_COMPLETED_FEATURES_REPORT.md) | Project Status | **VERIFIED** |
| 48 | [48_INCOMPLETE_FEATURES_AND_KNOWN_LIMITATIONS.md](./12_PROJECT_STATUS/48_INCOMPLETE_FEATURES_AND_KNOWN_LIMITATIONS.md) | Project Status | **VERIFIED** |
| 49 | [49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md](./12_PROJECT_STATUS/49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md) | Project Status | **VERIFIED** |
| 50 | [50_FUTURE_DEVELOPMENT_ROADMAP.md](./12_PROJECT_STATUS/50_FUTURE_DEVELOPMENT_ROADMAP.md) | Project Status | **VERIFIED** |
| 51 | [51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md](./13_FINAL_AUDIT/51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md) | Final Audit | **VERIFIED** |
| 52 | [52_SYSTEM_ARCHITECTURE_DIAGRAMS.md](./13_FINAL_AUDIT/52_SYSTEM_ARCHITECTURE_DIAGRAMS.md) | Final Audit | **VERIFIED** |
| 53 | [53_FINAL_COMPLETE_PROJECT_AUDIT.md](./13_FINAL_AUDIT/53_FINAL_COMPLETE_PROJECT_AUDIT.md) | Final Audit | **VERIFIED** |

---

# 01 – PROJECT STRUCTURE REPORT

**Audit Date:** 2026-11-28  
**Branch / Baseline Commit:** `migration/open-source-ai-iot` (from `3d1ab1f`)  
**Scope:** Complete directory and file inventory of `d:\project\salinity-shield` (excluding `node_modules`, `dist`, `.git`).

---

## 1. Repository Directory Tree

```text
salinity-shield/
├── README.md, package.json, install.bat, run.bat, app.json, docker-compose.yml
├── problem_statement.pdf, Smart Salinity Ingress...pptx, 3-MINUTES VIDEO
├── mosquitto/config/mosquitto.conf
├── coastal-advisor-flow-main/          # [UNUSED] Leftover TanStack Start / shadcn template
├── firmware/                           # ESP32 firmware template
│   └── esp32_salinity_node/            # esp32_salinity_node.ino, README.md
├── client/                             # React 18 + Vite Frontend SPA
│   ├── Dockerfile, nginx.conf, vite.config.js, tailwind.config.js, postcss.config.js, update.js
│   ├── public/                         # agri-bg.jpg, salinity-farmland-bg.jpg
│   └── src/
│       ├── App.jsx, main.jsx, index.css
│       ├── assets/                     # field-aerial.jpg, hero-coast.jpg
│       ├── components/                 # Core UI, charts/, landing/, ui/
│       ├── context/                    # AuthContext.jsx
│       ├── hooks/                      # useFarm.js, useActivityTimeline.js, useLanding.js
│       ├── lib/                        # api.js, socket.js, demoData.js, utils.js
│       └── pages/                      # 15 user-facing page components (17 registered routes in App.jsx)
└── server/                             # Node.js + Fastify Backend
    ├── Dockerfile, package.json, .env.example
    ├── backups/                        # PostgreSQL .dump backups & backup.log
    ├── scripts/                        # backup-db.mjs, restore-db.mjs
    ├── prisma/
    │   ├── schema.prisma, seed.js
    │   └── migrations/
    │       ├── 20261128000001_open_source_ai_auth_iot/migration.sql
    │       └── 20261128000002_data_quality_iot_calibration/migration.sql
    └── src/
        ├── server.js, config/env.js, db/client.js, validation/schemas.js
        ├── ai/                         # aiService.js, orchestrator.js, agents/ (7), prompts/ (5), providers/ (6)
        ├── auth/authService.js, security/rateLimiter.js
        ├── engine/                     # riskEngine.js, forecastEngine.js, whatIfEngine.js, riskExplainer.js
        ├── iot/                        # iotService.js, mqttAdapter.js, lorawanAdapter.js, sensorRegistry.js
        ├── pipeline/readingPipeline.js
        ├── routes/                     # farm, reading, chat, analytics, auth, iot, demo
        └── tests/                      # riskEngine.test.js, migrationRegression.test.mjs, aiProviderTest.mjs
```

## 2. Directory & File Responsibility Matrix

| Path | Purpose | Key Exports / Symbols | Status |
|---|---|---|---|
| `server/src/server.js` | Fastify HTTP + Socket.IO entrypoint | `fastify`, `io`, `startListening`, `shutdown` | **VERIFIED** |
| `server/src/config/env.js` | Centralized config & startup validation | `config`, `validateStartupConfig`, `logAIDiagnostics` | **VERIFIED** |
| `server/src/db/client.js` | Singleton Prisma ORM client | `prisma` | **VERIFIED** |
| `server/src/pipeline/readingPipeline.js` | Reading ingestion, history window, risk, orchestration | `processReading` | **VERIFIED** |
| `server/src/engine/*.js` | Deterministic risk, forecast, what-if, explainer | `calculateRisk`, `selectAgents`, `computeForecast`, `runScenario`, `explainRisk` | **VERIFIED** |
| `server/src/ai/providers/*.js` | Provider-independent AI abstraction | `AIProvider`, `OllamaProvider`, `MockAIProvider`, `getAIProvider` | **VERIFIED** |
| `server/src/ai/aiService.js` | Structured Zod validation, repair, localized fallbacks | `generateStructuredAI`, `generateChatAI`, `generateFallback` | **VERIFIED** |
| `server/src/ai/orchestrator.js` | 6-agent parallel/sequential coordinator | `orchestrate` | **VERIFIED** |
| `server/src/ai/agents/*.js` | 6 specialist agents + `chatAdvisor.js` | `run*Agent`, `runChatAdvisor` | **VERIFIED** (`FarmerAlertAgent(gu)` **PARTIAL**) |
| `server/src/auth/authService.js` | `scrypt` password hashing, HMAC-SHA256 JWT, RBAC | `hashPassword`, `verifyPassword`, `signToken`, `authenticate`, `canAccessFarm` | **VERIFIED** |
| `server/src/iot/*.js` | Device registry, telemetry validation, Mosquitto MQTT, LoRaWAN | `registerIotDevice`, `ingestDeviceTelemetry`, `startMqttAdapter`, `handleLorawanUplink` | **IMPLEMENTED** (`iotService`/LoRaWAN **VERIFIED**, MQTT live broker **NOT VERIFIED**) |
| `server/scripts/*.mjs` | Database backup and restore verification scripts | `backup-db.mjs`, `restore-db.mjs` | **VERIFIED** |
| `client/src/App.jsx` | App shell, sidebar, topbar, `CommandBar`, router | `App`, `AppShell`, `ErrorBoundary` | **VERIFIED** |
| `client/src/context/AuthContext.jsx` | Session restoration, login, register, logout | `AuthProvider`, `useAuth` | **VERIFIED** |
| `client/src/lib/api.js` | Fetch wrapper + automatic demo fallback | `api` | **VERIFIED** |
| `client/update.js` | One-off CSS refactor utility script | — | **UNUSED** |
| `coastal-advisor-flow-main/` | Unused TanStack Start / shadcn-ui template | — | **UNUSED** |

**Related Reports:** [02_PROJECT_OVERVIEW.md](./02_PROJECT_OVERVIEW.md), [49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md](../12_PROJECT_STATUS/49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md)

---

# 02 – PROJECT OVERVIEW

**Audit Date:** 2026-11-28  
**Branch / Baseline Commit:** `migration/open-source-ai-iot` (from `3d1ab1f`)  
**Scope:** Complete functional, architectural, and operational overview of Salinity Shield AI.

---

## 1. Objective & Problem Statement
Coastal districts of Gujarat — **Bhavnagar, Jamnagar, and Kutch** — experience seawater ingress into groundwater and agricultural soils. Rising Soil EC, Groundwater EC, and TDS degrade soil structure and reduce crop yields. **Salinity Shield AI** provides real-time monitoring, deterministic risk scoring, six-agent AI advisory, multilingual alerts (English, Hindi, Gujarati), forecasting, and what-if planning.

## 2. Target Users & Use Cases
- **Coastal Farmers (`FARMER`):** Monitor farm salinity, receive alerts in English/Hindi/Gujarati, ask contextual questions in the AI Farm Advisor.
- **Agronomists (`AGRONOMIST`):** Review multi-farm risk heatmaps, explainable risk breakdowns, crop/irrigation/reclamation plans, and forecasts.
- **System Administrators (`ADMIN`):** Manage farms, IoT device keys, alerts, and user access.

## 3. Core Technologies & Architecture
- **Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, Recharts, Leaflet, Socket.IO Client (**VERIFIED**).
- **Backend:** Node.js (`v24.18.0`), Fastify (`4.28.1`), Socket.IO (`4.7.5`), Prisma ORM (`5.22.0`), Zod (`3.23.8`) (**VERIFIED**).
- **Database:** PostgreSQL 16 (`salinity_shield`) with tracked Prisma migrations (**VERIFIED**).
- **AI Runtime:** Provider-independent `AIProvider` layer using local **Ollama** (`qwen2.5:3b`) with deterministic fallbacks (**VERIFIED**; `FarmerAlertAgent(gu)` **PARTIAL**).
- **IoT Layer:** Authenticated `/api/iot/telemetry` HTTP ingestion + optional Mosquitto MQTT adapter (**IMPLEMENTED**; physical hardware **NOT VERIFIED**).

## 4. Known Limitations
1. **Physical IoT Hardware:** ESP32, RS485 Modbus probes, LoRaWAN gateways, and ChirpStack are **DEFERRED — HARDWARE NOT PROCURED**. Software ingestion pipeline, calibration model, and firmware template are implemented and software-tested.
2. **Live MQTT Broker:** Integration is **NOT VERIFIED** against a running Mosquitto instance (`MQTT_ENABLED=false` locally; code implemented with `mqtt` npm package).
3. **Docker Deployment:** Docker Compose deployment files exist but were not executed locally (**IMPLEMENTED / NOT VERIFIED** due to absence of `docker` CLI on Windows host).
4. **AI Availability & Multilingual State:**
   - *Historical Live Tests:* On 2026-11-28 17:09 IST, live inference with `qwen2.5:3b` succeeded across 6 agents via `aiProviderTest.mjs` (avg latency 3,097 ms).
   - *Latest Provider State:* Ollama daemon was offline on `127.0.0.1:11434` during subsequent audits; the system transparently activated deterministic fallback without failure.
   - *Deterministic Fallback:* Verified generating valid agronomic advisories and chat replies in English, Hindi, and Gujarati.
   - *Multilingual Quality:* English and Hindi are fully supported; Gujarati live generation on `qwen2.5:3b` produced malformed JSON and triggered localized fallback (**PARTIAL / EXPERIMENTAL**; `qwen2.5:7b` recommended for production).
5. **Dependency Vulnerability Counts (Dual-Scope Audit):**
   - *Root (`package.json`):* Full audit shows 2 critical vulnerabilities (`shell-quote` via `concurrently`, development-only). Production audit (`--omit=dev`) shows **0 vulnerabilities**.
   - *Server (`server/package.json`):* Full audit shows 5 vulnerabilities (2 moderate dev-only: `nodemon`/`minimatch`; 3 high production: `fastify`, `find-my-way`, `zod`). Production audit (`--omit=dev`) shows **3 high vulnerabilities**.
   - *Client (`client/package.json`):* Full audit shows 4 vulnerabilities (1 moderate dev-only: `esbuild`; 1 high dev-only: `vite`; 2 moderate production: `react-router`, `react-router-dom`). Production audit (`--omit=dev`) shows **2 moderate vulnerabilities**.
   - *Remediation Status:* All production vulnerabilities require breaking major-version upgrades (`fastify@5`, `zod@4`, `react-router-dom@7`) and are deferred to maintain system stability. Production dependencies have **0 critical vulnerabilities**.

**Related Reports:** [01_PROJECT_STRUCTURE_REPORT.md](./01_PROJECT_STRUCTURE_REPORT.md), [51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md](../13_FINAL_AUDIT/51_COMPLETE_SYSTEM_WORKFLOW_REPORT.md)

---

# 03 – FRONTEND ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Scope:** Architecture of `client/src/` (React 18 + Vite SPA).

---

## 1. Stack & Build Configuration
- **Framework:** React `18.3.1` with `react-router-dom` `6.26.2` (`BrowserRouter`).
- **Build Tool:** Vite `5.4.21` (`client/vite.config.js`), proxying `/api` and `/socket.io` (WebSocket) to `http://localhost:5000`. Production bundle builds to `client/dist/` in ~3.15s (**VERIFIED**).
- **Styling:** Tailwind CSS `3.4.11` + custom CSS variables in `client/src/index.css` supporting dark/light themes (`data-theme`).
- **State & Data Fetching:** `@tanstack/react-query` `5.56.2` for server state (`useFarms`, `useFarm`, `useFarmReadings`, `useAgentRuns`, `useCreateFarm` in `client/src/hooks/useFarm.js`) + Socket.IO invalidation/refetch.
- **API Layer (`client/src/lib/api.js`):** Centralized `fetch('/api/...')` client with `withFallback()` returning static `DEMO_FARMS` / `DEMO_READINGS` (`client/src/lib/demoData.js`) when backend is unreachable.
- **Real-Time (`client/src/lib/socket.js`, `useActivityTimeline.js`):** Auto-connecting `socket.io-client` listening to `reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`.
- **Charts & Maps:** `recharts` (`SalinityCharts.jsx`) and `leaflet` (`LeafletRiskMap.jsx`) + `@vis.gl/react-google-maps` (`GoogleRiskMap.jsx`).
- **Error Handling:** `ErrorBoundary` class component wrapping the app and each route in `App.jsx`.

**Related Reports:** [04_FRONTEND_PAGES_AND_ROUTES_REPORT.md](./04_FRONTEND_PAGES_AND_ROUTES_REPORT.md), [05_FRONTEND_COMPONENTS_REPORT.md](./05_FRONTEND_COMPONENTS_REPORT.md)

---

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
| `AIAdvisoryPage` | `/advisory` (alias `/ai-advisory`) | Copilot chat + farm context sidebar + live `aiHealth` fallback badge | `api.chat.ask`, `api.chat.history`, `api.analytics.aiHealth` | **VERIFIED** |
| `DecisionTracePage` | `/decision-trace` | Chronological audit log of readings, risks, and agent runs | `api.analytics.decisionTrace` | **IMPLEMENTED** |
| `ForecastPage` | `/forecast` | 7/30/90-day linear regression trajectory & time-to-critical | `api.analytics.forecast` | **IMPLEMENTED** |
| `WhatIfPage` | `/what-if` | Intervention simulation (`SWITCH_CROP`, `IMPROVE_IRRIGATION`, etc.) | `api.analytics.whatIf`, `api.analytics.scenarios` | **IMPLEMENTED** |
| `HeatmapPage` | `/heatmap` | District-level risk distribution & geospatial map | `api.analytics.mapRisk` | **IMPLEMENTED** |
| `SimulatorPage` | `/simulator` | Interactive 11-scenario simulator + 12-step demo guide + safe demo reset | `api.readings.create`, `api.demo.reset`, `api.demo.virtualDeviceStatus` | **VERIFIED** |
| `IotDevicesPage` | `/iot-devices` | Virtual vs physical device onboarding, key rotation/revocation & calibration | `api.iot.devices`, `api.iot.registerDevice`, `api.iot.addCalibration` | **VERIFIED** |
| `LandingPage` | `/landing` | Standalone marketing/landing page (no sidebar) | Static (`useLanding.js`) | **IMPLEMENTED** |
| `LoginPage` / `RegisterPage` | `/login`, `/register` | Frontend authentication UI + HttpOnly cookie session restoration | `api.auth.login`, `api.auth.register`, `api.auth.me`, `api.auth.logout` | **VERIFIED** |

**Related Reports:** [03_FRONTEND_ARCHITECTURE_REPORT.md](./03_FRONTEND_ARCHITECTURE_REPORT.md), [05_FRONTEND_COMPONENTS_REPORT.md](./05_FRONTEND_COMPONENTS_REPORT.md)

---

# 05 – FRONTEND COMPONENTS REPORT

**Audit Date:** 2026-11-28  
**Source:** `client/src/components/`

---

| Component | File Path | Purpose | Key Dependencies | Status |
|---|---|---|---|---|
| `AIChatAdvisor` | `components/AIChatAdvisor.jsx` | Multi-turn multilingual (`en`/`hi`/`gu`) chat with Clear button, suggested questions, `externalQuestion` prop | `api.chat.{ask,history,reset}` | **VERIFIED** |
| `SensorSimulator` | `components/SensorSimulator.jsx` | Interactive 11-scenario periodic reading generator (`stable`, `gradual`, `moderate`, `severe`, `spike`, `abnormal`, `offline`, `reconnect`, `low_battery`, `poor_signal`, `recovery`) with Start/Pause/Resume/Stop/Reset controls and virtual device selector | `api.readings.create`, `api.demo.virtualDeviceStatus` | **VERIFIED** |
| `ReadingForm` | `components/ReadingForm.jsx` | Manual reading entry form (`soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`) | `api.readings.create` | **VERIFIED** |
| `ExplainableRiskScore` | `components/ExplainableRiskScore.jsx` | Deterministic factor breakdown + AI prose explanation | `api.analytics.riskExplanation` | **IMPLEMENTED** |
| `ActivityTimeline` | `components/ActivityTimeline.jsx` | Real-time Socket.IO event feed | `useActivityTimeline` | **VERIFIED** |
| `AddFarmModal` | `components/AddFarmModal.jsx` | Modal form to register a new farm + optional initial reading | `useCreateFarm` | **IMPLEMENTED** |
| `SalinityCharts` | `components/charts/SalinityCharts.jsx` | `SalinityTrendChart` & `RiskScoreChart` using Recharts | `recharts` | **VERIFIED** |
| `LeafletRiskMap` | `components/LeafletRiskMap.jsx` | Interactive coastal Gujarat Leaflet map with color-coded farm pins | `leaflet` | **VERIFIED** |
| `GoogleRiskMap` | `components/GoogleRiskMap.jsx` | Optional Google Maps component (requires `VITE_GOOGLE_MAPS_API_KEY`) | `@vis.gl/react-google-maps` | **IMPLEMENTED** (needs API key) |
| `ui/*` | `components/ui/{Badges,DataBadge,MetricCard,PageHeader}.jsx` | Reusable badges (`RiskBadge`, `TrendBadge`, `LiveBadge`, `DemoBadge`) and `MetricCard` | `lucide-react` | **VERIFIED** |
| `landing/*` | `components/landing/Landing*.jsx`, `Reveal.jsx` | Landing page sections (Hero, Advisory, Impact, Technology, Nav, Footer) | `useLanding.js` | **IMPLEMENTED** |

---

# 06 – FRONTEND FEATURES AND USER WORKFLOWS

**Audit Date:** 2026-11-28  
**Scope:** End-to-end user-facing workflows in `client/src/`.

---

## Implemented Workflows
1. **User Authentication & Session Restoration (`/login`, `/register`):** Users register or log in, passwords hashed via async `scrypt`, tokens stored in `HttpOnly; SameSite=Lax` cookies, sessions restored on reload via `GET /api/auth/me`, and protected routes redirect unauthenticated users to `/login` (**VERIFIED**).
2. **Dashboard Triage (`/`):** Loads farms via `useFarms()`, ranks highest-risk farm in `SituationHero`, displays AI provider status (`LIVE LLM READY` / `AI FALLBACK MODE`), and plots farms on `LeafletRiskMap` (**VERIFIED**).
3. **Farm Inspection (`/farms/:id`):** Users switch across 9 tabs (`Overview`, `Digital Twin`, `Risk Explained`, `Charts`, `AI Advisory`, `Alerts`, `Agent Activity`, `Manual Entry`, `Chat`) (**VERIFIED**).
4. **Alert Management (`/alerts`):** Fetches all `ACTIVE` and `RESOLVED` alerts via `GET /api/alerts`, filters by farm/status, and resolves incidents via `PUT /api/alerts/:id/resolve` (**VERIFIED**).
5. **AI Farm Advisor (`/advisory` & `⌘K` CommandBar):** Users select a farm and language (`en`, `hi`, `gu`), click suggested questions or `⌘K` commands, view persisted multi-turn history, and clear conversations with `Clear` (**VERIFIED**).
6. **Sensor Simulation & Demo Console (`/simulator` & `/monitoring`):** Executes 11 realistic simulation scenarios (`stable` through `recovery`), controls playback with Start/Pause/Resume/Stop/Reset, links virtual simulator nodes (`SIM-BHAVNAGAR-01`, etc.), sends `source: 'SIMULATOR'` readings through `POST /api/readings`, watches live Socket.IO updates on `LiveMonitoring`, and resets demo data safely via `POST /api/demo/reset` (**VERIFIED**).
7. **IoT Device Management (`/iot-devices`):** Onboards virtual and physical devices, provisions device API keys with one-time display, handles key rotation, device revocation, and records sensor calibrations (**VERIFIED**).

## Missing Frontend Workflows
- Farm Delete button in `FarmsList.jsx` UI (backend supports soft-archival via `DELETE /api/farms/:id`).
- Client-side code-splitting with `React.lazy` (bundle is `1,061 kB`).

---

# 07 – FRONTEND RESPONSIVENESS AND UI REPORT

**Audit Date:** 2026-11-28  
**Scope:** Desktop & mobile layout verification, UTF-8 encoding, CSS build health.

---

## Findings & Verification
- **Production Build:** `cd client && npm run build` succeeded in `3.15s` with **0 CSS warnings** (`@import` moved to line 1 of `client/src/index.css`; `BUG-018` resolved). Bundle size: `1,039.37 kB` JS (`288.54 kB` gzip) — code-splitting with `React.lazy` is not yet implemented.
- **UTF-8 Encoding (`BUG-006`):** All double-encoded mojibake in `FarmDetail.jsx` was replaced with clean UTF-8 characters (`·`, `—`, `…`, `✓`, emojis), verified in headless browser.
- **Mobile Responsiveness (`BUG-007`):**
  - `AIAdvisoryPage.jsx` uses `grid-cols-1 lg:grid-cols-[1fr_300px]` (`min-w-0` on chat card). Verified at `375x812`: chat area renders at `322x440px` (`main` width `371.3px`), no horizontal overflow.
  - `LiveMonitoring.jsx` uses `grid-cols-2 md:grid-cols-4`.
  - `FarmsList.jsx` table wrapper uses `overflowX: 'auto'`.
  - `Dashboard` (`/`) at `375x812`: stacks cleanly (`main` width `371.3px`), 0 console errors (**VERIFIED**).
- **Remaining Minor UI Notes:** Viewports `320px`, `360px`, `390px`, `430px` were not individually screenshotted (only `375x812` and desktop were browser-tested); Leaflet `+` zoom control on `/` can sit near the `"LIVE RISK MAP"` badge on narrow screens.

---

# 08 – BACKEND ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/`

---

## 1. Runtime & Framework
- **Runtime:** Node.js `v24.18.0` (ES Modules `"type": "module"`).
- **HTTP Framework:** Fastify `4.28.1` (`server/src/server.js`) with `bodyLimit: 1048576` (1 MiB) and `@fastify/cors` (`credentials: true`, origins `CLIENT_URL`, `:5173`, `:5174`).
- **Security Hooks:** `onSend` hook injects `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- **Plugins & Route Groups:** Registered in order: `authRoutes`, `farmRoutes`, `readingRoutes`, `chatRoutes`, `analyticsRoutes`, `iotRoutes`.
- **Validation:** Zod `3.23.8` (`server/src/validation/schemas.js`).
- **Real-Time:** Socket.IO `4.7.5` attached to `fastify.server` (`fastify.decorate('io', null)` updated after `startListening()`).
- **Background Processing:** `readingPipeline.js` schedules `orchestrate(...)` asynchronously via `setImmediate()` after HTTP `201` response so sensor ingestion is non-blocking.
- **Graceful Shutdown:** `SIGINT`/`SIGTERM` stops `mqttAdapter` and calls `prisma.$disconnect()`.

---

# 09 – COMPLETE API DOCUMENTATION

**Audit Date:** 2026-11-28  
**Sources:** `server/src/server.js`, `server/src/routes/*.js`, `server/src/validation/schemas.js`

---

## 1. Inventory Summary & Authorization Tiers
The backend registers **44 HTTP method/path combinations** across **38 unique URL paths**, categorized into 4 distinct security tiers:
1. **Tier 1: User Authentication + Farm Ownership / Role Authorization (`canAccessFarm`) (25 endpoints):** Enforces JWT session validation and verifies the requesting user is the farm owner (`farm.userId === req.user.sub`) or holds a privileged role (`AGRONOMIST`, `ADMIN`). Returns `403 Forbidden` on ownership mismatch.
2. **Tier 2: User Authentication Only (Role-Scoped / System Actions) (7 endpoints):** Enforces JWT session validation. Queries are scoped at the database level by role (e.g., `FARMER` sees only assigned farms) or execute user/system actions.
3. **Tier 3: Device / Hardware Telemetry Authentication (3 endpoints):** Bypasses user cookies; authenticated via cryptographic device keys (`x-device-key` header hashed via SHA-256 against `IotDevice.apiKeyHash`) or ChirpStack LoRaWAN secrets.
4. **Tier 4: Public Endpoints (9 endpoints):** Unauthenticated endpoints for health probes, authentication workflows, static schema dictionaries, and broker status.

---

## 2. Complete Endpoint Inventory Table

| # | Method | URL | Security Tier / Middleware | Validation Schema | Status Codes | Verification |
|---|---|---|---|---|---|---|
| 1 | `GET` | `/api/health` | Tier 4 (Public) | — | `200` | **VERIFIED** |
| 2 | `GET` | `/api/ai/health` | Tier 4 (Public) | — | `200` | **VERIFIED** |
| 3 | `GET` | `/api/ai/test` | Tier 4 (Public, 10 req/min) | — | `200` | **VERIFIED** |
| 4 | `POST` | `/api/auth/register` | Tier 4 (Public, 20 req/15 min) | `registerSchema` | `201`, `400`, `409` | **VERIFIED** |
| 5 | `POST` | `/api/auth/login` | Tier 4 (Public, 20 req/15 min) | `loginSchema` | `200`, `400`, `401` | **VERIFIED** |
| 6 | `POST` | `/api/auth/logout` | Tier 4 (Public, clears cookie) | — | `200` | **VERIFIED** |
| 7 | `GET` | `/api/auth/me` | Tier 2 (`authenticate({ strict: true })`) | — | `200`, `401`, `404` | **VERIFIED** |
| 8 | `GET` | `/api/farms` | Tier 2 (`authenticate()`, role-scoped query) | `?includeArchived` | `200`, `401` | **VERIFIED** |
| 9 | `POST` | `/api/farms` | Tier 2 (`authenticate()`, assigns `userId`) | `farmSchema` | `201`, `400`, `401`, `409` | **VERIFIED** |
| 10 | `GET` | `/api/farms/:id` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 11 | `PUT` | `/api/farms/:id` | Tier 1 (`authenticate()` + `canAccessFarm`) | `farmSchema.partial()` | `200`, `400`, `401`, `403`, `404` | **VERIFIED** |
| 12 | `DELETE` | `/api/farms/:id` | Tier 1 (`authenticate()` + `canAccessFarm`) | `?hard=true` | `200`, `401`, `403`, `404` | **VERIFIED** |
| 13 | `GET` | `/api/farms/:id/readings` | Tier 1 (`authenticate()` + `canAccessFarm`) | `?limit` (1–500) | `200`, `401`, `403`, `404` | **VERIFIED** |
| 14 | `GET` | `/api/farms/:id/health-summary` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 15 | `GET` | `/api/farms/:id/advisories` | Tier 1 (`authenticate()` + `canAccessFarm`) | `?limit` | `200`, `401`, `403`, `404` | **VERIFIED** |
| 16 | `GET` | `/api/farms/:id/alerts` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 17 | `GET` | `/api/alerts` | Tier 2 (`authenticate()`, role/farm scoped) | `?farmId&status` | `200`, `401` | **VERIFIED** |
| 18 | `PUT` | `/api/alerts/:id/resolve` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 19 | `GET` | `/api/farms/:id/agent-runs` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 20 | `POST` | `/api/readings` | Tier 1 (`authenticate()` + `canAccessFarm` + 60/m) | `readingSchema` | `201`, `400`, `401`, `403`, `404`, `500` | **VERIFIED** |
| 21 | `GET` | `/api/chat/:farmId/history` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 22 | `DELETE` | `/api/chat/:farmId/history` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 23 | `POST` | `/api/chat` | Tier 1 (`authenticate()` + `canAccessFarm` + 30/m) | `chatSchema` | `200`, `400`, `401`, `403`, `404` | **VERIFIED** |
| 24 | `GET` | `/api/farms/:id/risk/explanation` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 25 | `GET` | `/api/farms/:id/forecast` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 26 | `GET` | `/api/farms/:id/decision-trace` | Tier 1 (`authenticate()` + `canAccessFarm`) | `?limit&readingId` | `200`, `401`, `403`, `404` | **VERIFIED** |
| 27 | `POST` | `/api/farms/:id/what-if` | Tier 1 (`authenticate()` + `canAccessFarm`) | `scenario` in `SCENARIOS` | `200`, `400`, `401`, `403`, `404`, `422` | **VERIFIED** |
| 28 | `GET` | `/api/what-if/scenarios` | Tier 4 (Public, static dictionary) | — | `200` | **VERIFIED** |
| 29 | `GET` | `/api/map/risk` | Tier 2 (`authenticate()`, role-scoped query) | — | `200`, `401` | **VERIFIED** |
| 30 | `GET` | `/api/iot/status` | Tier 4 (Public, broker status) | — | `200` | **VERIFIED** |
| 31 | `GET` | `/api/iot/sensor-registry` | Tier 4 (Public, contract specs) | — | `200` | **VERIFIED** |
| 32 | `GET` | `/api/iot/devices` | Tier 2 (`authenticate()`, role-scoped query) | — | `200`, `401` | **VERIFIED** |
| 33 | `GET` | `/api/farms/:id/devices` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 34 | `POST` | `/api/iot/devices` | Tier 1 (`authenticate()` + `canAccessFarm`) | `iotDeviceSchema` | `201`, `400`, `401`, `403`, `404`, `409` | **VERIFIED** |
| 35 | `POST` | `/api/iot/devices/:deviceId/rotate-key` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 36 | `PUT` | `/api/iot/devices/:deviceId/revoke` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 37 | `PUT` | `/api/iot/devices/:deviceId/status` | Tier 1 (`authenticate()` + `canAccessFarm`) | `{ status }` | `200`, `400`, `401`, `403`, `404` | **VERIFIED** |
| 38 | `GET` | `/api/iot/devices/:deviceId/calibrations` | Tier 1 (`authenticate()` + `canAccessFarm`) | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| 39 | `POST` | `/api/iot/devices/:deviceId/calibrations` | Tier 1 (`authenticate()` + `canAccessFarm`) | Calibration payload | `201`, `400`, `401`, `403`, `404` | **VERIFIED** |
| 40 | `POST` | `/api/iot/devices/:deviceId/heartbeat` | Tier 3 (Device Key `x-device-key`, 120/m) | Heartbeat payload | `200`, `400`, `401`, `404` | **VERIFIED** |
| 41 | `POST` | `/api/iot/telemetry` | Tier 3 (Device Key `x-device-key`, 120/m) | `iotTelemetrySchema` / v1.0 | `200`, `201`, `400`, `401`, `403`, `404`, `422` | **VERIFIED** |
| 42 | `POST` | `/api/iot/lorawan/uplink` | Tier 3 (LoRaWAN Secret, 120/m) | ChirpStack v4 JSON | `201`, `400`, `401`, `404` | **SOFTWARE TESTED** |
| 43 | `POST` | `/api/demo/reset` | Tier 2 (`authenticate()`, `{ confirm: true }`) | Demo reset body | `200`, `400`, `401`, `403` | **VERIFIED** |
| 44 | `POST` | `/api/demo/virtual-device-status` | Tier 1 (`authenticate()` + `canAccessFarm`) | Virtual status payload | `200`, `400`, `401`, `403`, `404` | **VERIFIED** |

---

## 3. Authorization Nuances & Implementation Findings
- **Query-Level Scoping vs Middleware Checks:** `GET /api/farms`, `GET /api/alerts`, `GET /api/map/risk`, and `GET /api/iot/devices` enforce authentication via `authenticate()`, and enforce access control by scoping the Prisma query (`where: { userId: req.user.sub }` for `FARMER` role) rather than calling `canAccessFarm()` on an individual resource.
- **Demo Reset Authorization:** `POST /api/demo/reset` requires authentication, but does not explicitly check for `ADMIN` role. In production environments, safety is enforced by checking `process.env.ALLOW_DEMO_RESET === 'true'`, returning `403 Forbidden` if unset.
- **Development vs. Production Authentication Gate:** When `REQUIRE_AUTH=false` (development default), missing authentication headers or cookies assign `req.user = null` instead of throwing `401`. In this mode, `canAccessFarm()` permits read access to unowned demo farms (`farm.userId === null`). In production (`REQUIRE_AUTH=true`), all Tier 1 and Tier 2 routes immediately reject unauthenticated requests with `401 Unauthorized`.

---

# 10 – BACKEND MODULES AND SERVICES REPORT

**Audit Date:** 2026-11-28  
**Scope:** All non-route backend modules in `server/src/`.

---

| Module | File | Responsibility | Status |
|---|---|---|---|
| Env Config | `config/env.js` | Loads `.env`, validates `aiConfig` & `DATABASE_URL` via `validateStartupConfig()`, configures `auth` and `mqtt` | **VERIFIED** |
| Prisma Client | `db/client.js` | Exports singleton `PrismaClient` | **VERIFIED** |
| Validation | `validation/schemas.js` | Zod schemas (`readingSchema`, `farmSchema`, `chatSchema`, `registerSchema`, `loginSchema`, `iotDeviceSchema`, `iotTelemetrySchema`) | **VERIFIED** |
| Auth Service | `auth/authService.js` | Async `util.promisify(crypto.scrypt)` hashing, HMAC-SHA256 JWT sign/verify (`iss`/`aud`), `authenticate`, `requireRole`, `canAccessFarm` | **VERIFIED** |
| Rate Limiter | `security/rateLimiter.js` | Sliding-window in-memory IP/user rate limiter returning `429` | **VERIFIED** |
| Pipeline | `pipeline/readingPipeline.js` | `processReading()` — dedup, persist reading, fetch latest 10 history, compute risk, persist assessment, schedule orchestrator | **VERIFIED** |
| Risk Engine | `engine/riskEngine.js` | `calculateRisk()`, `selectAgents()`, `THRESHOLDS` | **VERIFIED** |
| Forecast Engine | `engine/forecastEngine.js` | `computeForecast()` — linear regression + 7/30/90d projections + burst cap | **VERIFIED** |
| What-If Engine | `engine/whatIfEngine.js` | `runScenario()` — 5 deterministic intervention scenarios | **VERIFIED** |
| Risk Explainer | `engine/riskExplainer.js` | `explainRisk()` — weighted factor breakdown + qualitative trend/pH modifiers | **VERIFIED** |
| IoT Service | `iot/iotService.js` | `registerIotDevice()`, `validateTelemetryPayload()`, `ingestDeviceTelemetry()` | **VERIFIED** |
| MQTT Adapter | `iot/mqttAdapter.js` | Optional `mqtt` broker client (`startMqttAdapter`, `stopMqttAdapter`) | **IMPLEMENTED** (`NOT VERIFIED` live broker) |

---

# 11 – BACKEND BUSINESS LOGIC REPORT

**Audit Date:** 2026-11-28  

---

## Core Business Flows
1. **Farm Management (`farm.routes.js`):** Prevents duplicate `(farmName, district)` case-insensitively (`409`). Supports optional `initialReading` on creation. Enforces `canAccessFarm()` when authenticated. Soft-archives farms with historical readings via `archivedAt` (hard-deletes only when empty or `ADMIN` with `?hard=true`).
2. **Reading Pipeline (`readingPipeline.js`):** Deduplicates `(farmId, deviceId, timestamp)` for offline-buffered IoT retries. Persists `SalinityReading`, fetches the **latest 10** prior readings descending and reverses to chronological order (`BUG-003` fixed), runs `calculateRisk()`, persists `RiskAssessment`, and schedules `orchestrate()` asynchronously.
3. **Alert Management (`orchestrator.js`, `farm.routes.js`):** `FarmerAlertAgent` triggers `createAlert()` for `MEDIUM+WORSENING`, `HIGH`, and `CRITICAL` risks, with a 15-minute deduplication window per `(farmId, severity, ACTIVE)`. `GET /api/alerts` returns both `ACTIVE` and `RESOLVED` alerts.
4. **Analytics (`analytics.routes.js`):** Combines deterministic engines (`riskExplainer`, `forecastEngine`, `whatIfEngine`) with `generateChatAI()` prose explanations (`BUG-001` fixed).

---

# 12 – SOCKET.IO AND REAL-TIME COMMUNICATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/server.js`, `server/src/pipeline/readingPipeline.js`, `server/src/ai/orchestrator.js`, `client/src/lib/socket.js`, `client/src/hooks/{useFarm,useActivityTimeline}.js`

---

## 1. Connection & Security
- **Server:** Socket.IO `4.7.5` attached to Fastify HTTP server.
- **Handshake Auth (`io.use`):** Verifies `socket.handshake.auth.token` or `Authorization: Bearer ...` via `verifyToken()`. Rejects unauthenticated connections when `REQUIRE_AUTH=true`.
- **Room Authorization (`join:farm`):** Verifies `canAccessFarm(farm, socket.user)` before `socket.join('farm:' + farmId)`.

## 2. Events & Single-Delivery Strategy (`BUG-004` Fixed)
Events emitted once via `io.emit(event, data)`:
- `reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`.
- **Verification:** Live `socket.io-client` E2E test received **17 unique events with 0 duplicates** (**VERIFIED**).

---

# 13 – DATABASE ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/prisma/schema.prisma`, `server/src/db/client.js`, `server/prisma/migrations/`

---

- **Database Engine:** PostgreSQL 16 (`salinity_shield` on `localhost:5432`).
- **ORM:** Prisma `5.22.0` (`@prisma/client` singleton in `server/src/db/client.js`).
- **Migration System:** 2 tracked SQL migrations in `server/prisma/migrations/`:
  1. `20261128000001_open_source_ai_auth_iot` (base schema, user auth, IoT tables)
  2. `20261128000002_data_quality_iot_calibration` (additive: `Farm.archivedAt`, `SalinityReading` quality/provenance fields, `IotDevice` protocol/lifecycle fields, `DeviceCalibration` model)
  - Verified via `npx prisma migrate status` (`2 migrations found, Database schema is up to date!`).
- **Indexing:** Time-series index `@@index([farmId, timestamp])` and device index `@@index([farmId, deviceId, timestamp])` on `SalinityReading`; `@@index([farmId, userId, createdAt])` on `ChatMessage`; `@@index([farmId, status])` on `IotDevice`; `@@index([deviceId, calibratedAt])` on `DeviceCalibration`.
- **Cascading & Archival:** `DELETE /api/farms/:id` soft-archives farms with historical readings by setting `archivedAt = new Date()`. Hard deletion with cascade (`onDelete: Cascade`) is permitted only if no readings exist or by `ADMIN` with `?hard=true`. `ChatMessage.userId` uses `onDelete: SetNull`.
- **Status:** **VERIFIED** (10 models).

---

# 14 – COMPLETE DATABASE SCHEMA DICTIONARY

**Audit Date:** 2026-11-28  
**Source:** `server/prisma/schema.prisma`

---

| Model | Primary Key | Fields & Key Constraints | Relations |
|---|---|---|---|
| `User` | `id` (`cuid`) | `name`, `email` (`@unique`), `passwordHash?`, `role` (`"FARMER"`), `preferredLanguage` (`"en"`), `createdAt`, `updatedAt` | `1:N Farm`, `1:N ChatMessage` |
| `Farm` | `id` (`cuid`) | `userId?`, `farmName`, `farmerName`, `district`, `location`, `landArea`, `currentCrop`, `soilType`, `irrigationSource`, `latitude`, `longitude`, `archivedAt?`, `createdAt`, `updatedAt` | `N:1 User`, `1:N SalinityReading/RiskAssessment/AgentRun/Advisory/Alert/ChatMessage/IotDevice` |
| `SalinityReading` | `id` (`cuid`) | `farmId`, `deviceId?`, `timestamp`, `ingestedAt`, `soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source` (`"MANUAL"`), `qualityStatus` (`"VALID"`), `validationFlags?`, `calibrationRef?`, `sequenceNumber?`, `messageId?`, `isTdsDerived` (`false`), `rawPayload?`, `createdAt` | `N:1 Farm`, `1:1 RiskAssessment?`, `1:N AgentRun` |
| `RiskAssessment` | `id` (`cuid`) | `farmId`, `readingId` (`@unique`), `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `severity`, `reasoningSummary`, `createdAt` | `N:1 Farm`, `1:1 SalinityReading`, `1:N Advisory` |
| `AgentRun` | `id` (`cuid`) | `farmId`, `readingId`, `agentName`, `triggerReason`, `status`, `inputSummary`, `outputSummary?`, `createdAt` | `N:1 Farm`, `N:1 SalinityReading` |
| `Advisory` | `id` (`cuid`) | `farmId`, `riskAssessmentId?`, `type`, `language` (`"en"`), `content`, `createdAt` | `N:1 Farm`, `N:1 RiskAssessment?` |
| `Alert` | `id` (`cuid`) | `farmId`, `severity`, `title`, `message`, `status` (`"ACTIVE"`), `createdAt`, `resolvedAt?` | `N:1 Farm` |
| `ChatMessage` | `id` (`cuid`) | `farmId`, `userId?`, `role`, `content`, `language` (`"en"`), `provider?`, `model?`, `isFallback` (`false`), `createdAt` | `N:1 Farm`, `N:1 User?` |
| `IotDevice` | `id` (`cuid`) | `deviceId` (`@unique`), `farmId`, `name`, `deviceType` (`"ESP32_LORAWAN"`), `protocol` (`"HTTP"`), `sensorType`, `supportedSensors?`, `firmwareVersion?`, `calibrationMeta?`, `apiKeyHash`, `status` (`"PENDING"`), `batteryLevel?`, `signalRssi?`, `failureCount` (`0`), `lastHeartbeatAt?`, `lastSeenAt?`, `createdAt`, `updatedAt` | `N:1 Farm`, `1:N DeviceCalibration` |
| `DeviceCalibration` | `id` (`cuid`) | `deviceId`, `sensorField`, `calibratedAt`, `method`, `referenceStandard`, `result` (`"PASS"`), `nextReviewAt?`, `operatorName`, `notes?`, `createdAt` | `N:1 IotDevice` |

---

# 15 – DATABASE RELATIONSHIPS AND ER DIAGRAM

**Audit Date:** 2026-11-28  
**Source:** `server/prisma/schema.prisma`

---

```mermaid
erDiagram
  User ||--o{ Farm : owns
  User ||--o{ ChatMessage : sends
  Farm ||--o{ SalinityReading : records
  Farm ||--o{ RiskAssessment : has
  Farm ||--o{ AgentRun : executes
  Farm ||--o{ Advisory : receives
  Farm ||--o{ Alert : triggers
  Farm ||--o{ ChatMessage : scopes
  Farm ||--o{ IotDevice : hosts
  IotDevice ||--o{ DeviceCalibration : has
  SalinityReading ||--o| RiskAssessment : evaluates
  SalinityReading ||--o{ AgentRun : triggers
  RiskAssessment ||--o{ Advisory : informs
```

All 10 models and foreign keys are verified in `server/prisma/schema.prisma` and active in PostgreSQL (**VERIFIED**).

---

# 16 – DATABASE MIGRATION AND DATA INTEGRITY REPORT

**Audit Date:** 2026-11-28  

---

- **Tracked Migrations:** 2 tracked SQL migrations in `server/prisma/migrations/`:
  1. `20261128000001_open_source_ai_auth_iot` (base models, user auth, IoT tables)
  2. `20261128000002_data_quality_iot_calibration` (additive: `Farm.archivedAt`, `SalinityReading` provenance/quality columns, `IotDevice` lifecycle fields, `DeviceCalibration` model)
  - Applied non-destructively; verified via `npx prisma migrate status` (**VERIFIED**).
- **Data Preservation & Seed Protection:** Existing seeded farms (`Bhavnagar A`, `Jamnagar B`, `Kutch C`) and readings were preserved without resets (`prisma migrate reset` was never run). `server/prisma/seed.js` includes a conditional guard: it checks `await prisma.farm.count()`, and if `existingFarms > 0` while `process.env.ALLOW_SEED_RESET !== 'true'`, it skips destructive reset and exits cleanly. Normal seeding never wipes existing farms unless explicitly requested with `ALLOW_SEED_RESET=true`.
- **Duplicate Protection:**
  - `Farm`: Case-insensitive `(farmName, district)` duplicate check (`409 Conflict`).
  - `SalinityReading`: `(farmId, deviceId, timestamp)` duplicate check for offline-buffered IoT retries.
  - `Alert`: 15-minute deduplication window per `(farmId, severity, ACTIVE)`.
- **Soft Archival vs. Deletion:** `DELETE /api/farms/:id` soft-archives farms with historical readings by populating `archivedAt`, preventing accidental loss of sensor readings. Cascading hard-deletion (`onDelete: Cascade`) is permitted only for empty farms or when requested by an `ADMIN` with `?hard=true`.
- **Backup & Restore Verification:** 
  - *Backup Script (`server/scripts/backup-db.mjs`):* Implemented. Manual CLI execution verified: generates custom-format `pg_dump` archives in `server/backups/`, maintains structured JSON records in `backup.log`, and enforces `BACKUP_RETAIN_DAYS=7` retention.
  - *Restore Script (`server/scripts/restore-db.mjs`):* Implemented. Actual restore verified: successfully restored dump into an isolated temporary database (`salinity_shield_restore_verify`), verified table structures and row counts (4 farms), and dropped the temporary database cleanly.
  - *OS-Level Scheduled Automation:* **NOT CONFIGURED / UNVERIFIED**. Automated systemd/cron or Windows Task Scheduler execution has not been scheduled.

---

# 17 – AI SYSTEM ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/providers/*`, `server/src/ai/aiService.js`, `server/src/ai/orchestrator.js`

---

- **Provider Abstraction:** `AIProvider` base class (`AIProvider.js`), `OllamaProvider` (`OllamaProvider.js`), `MockAIProvider` (`MockAIProvider.js`), `providerFactory.js`.
- **Configuration & Validation:** `aiConfig.js` validates `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `AI_REQUEST_TIMEOUT_MS` (`60000`), `AI_MAX_RETRIES` (`2`), `AI_MAX_CONCURRENT` (`2`), `AI_ENABLE_FALLBACK` (`true`) at server startup via `validateStartupConfig()`.
- **Structured Output Pipeline:** `generateStructuredAI()` converts prompts to chat messages, calls `provider.generateStructured()`, validates against Zod schemas (`AGENT_OUTPUT_SCHEMAS`), performs **1 bounded repair retry** on schema failure, and falls back deterministically via `generateFallback()` if needed.
- **Health Monitoring:** `GET /api/ai/health` and `GET /api/ai/test` report live provider, model, latency, and installed models (**VERIFIED**).

---

# 18 – AI PROVIDER AND MODEL CONFIGURATION REPORT

**Audit Date:** 2026-11-28  

---

- **Active Provider:** `ollama` (`http://localhost:11434`, configured in `server/.env`).
- **Configured Model:** `qwen2.5:3b` (`OLLAMA_MODEL=qwen2.5:3b`, Apache-2.0, 32,768 context, ~1.9 GB disk, ~3 GB VRAM).
- **Model Registry (`modelRegistry.js`):** Documents `qwen2.5:3b` (default), `qwen2.5:7b` (recommended for production Gujarati/Hindi), `gemma3:4b`, and `llama3.2:3b`.
- **Verification Evidence (Four-State Classification):**
  - **A. Historical AI Verification:** On 2026-11-28 17:09 IST, live inference tests were executed via `server/src/tests/aiProviderTest.mjs` against a local Ollama instance running `qwen2.5:3b`. All 6 agents successfully executed with live LLM output (average warm latency: 3,097 ms), and multi-turn chat generation succeeded (**HISTORICAL TEST PASSED**).
  - **B. Latest Provider Availability:** During later end-to-end tests and pre-demonstration verification, the local Ollama daemon on `127.0.0.1:11434` was offline (`Cannot reach Ollama at http://localhost:11434`). The system is therefore documented as currently operating with the local LLM daemon offline (**NOT RUNNING**).
  - **C. Deterministic Fallback Mode:** When Ollama is offline or times out (15,000 ms), the provider abstraction catches the error and invokes deterministic expert-rule fallbacks (`getFallbackAdvisory(agentName, input)` and `getFallbackChatReply(messages, farmData)`). This fallback mode was actively verified across all 6 agents and chat copilot, returning structured, schema-compliant agronomic guidance with `isFallback: true` (**VERIFIED**).
  - **D. Multilingual Quality:** English (`en`) and Hindi (`hi`) generation are fully supported in both live LLM and deterministic fallback. Gujarati (`gu`) live output on `qwen2.5:3b` produced non-standard JSON formatting and triggered the localized fallback; live Gujarati performance is therefore classified as **PARTIAL / EXPERIMENTAL** on 3B models. A 7B parameter model (`qwen2.5:7b`) on 8 GB+ VRAM is recommended for production Gujarati fluency.
- **AI Status Transparency:** The UI displays `● LIVE LLM READY` when Ollama is running and `◐ AI FALLBACK MODE (ollama offline)` when offline; never misleading users.
- **IBM Removal:** Zero IBM Granite, watsonx.ai, or IBM IAM calls remain in the active AI path (**VERIFIED**).

---

# 19 – SIX AI AGENTS COMPLETE DOCUMENTATION

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/agents/*.js`

---

| # | Agent | File | Output Type | Live `qwen2.5:3b` Result | Fallback | Status |
|---|---|---|---|---|---|---|
| 1 | Soil & Groundwater Monitoring | `agents/monitoringAgent.js` | `MONITORING` | `isFallback=false` (2,391 ms) | Deterministic summary | **VERIFIED** |
| 2 | Salinity-Resistant Crop Advisory | `agents/cropAdvisoryAgent.js` | `CROP` | `isFallback=false` (5,732 ms) | Gujarat salt-tolerant crops | **VERIFIED** |
| 3 | Irrigation Advisory | `agents/irrigationAgent.js` | `IRRIGATION` | `isFallback=false` (3,563 ms) | Water quality & drainage | **VERIFIED** |
| 4 | Land Reclamation | `agents/landReclamationAgent.js` | `RECLAMATION` | `isFallback=false` (2,417 ms) | Phased reclamation steps | **VERIFIED** |
| 5 | Farmer Alert | `agents/farmerAlertAgent.js` | `ALERT` (`en`/`hi`/`gu`) | `en` (1,513 ms) & `hi` (4,074 ms) `isFallback=false`; `gu` fell back (8,878 ms) | Localized `en`/`hi`/`gu` | **PARTIAL** |
| 6 | Coastal Farmland Health | `agents/coastalFarmlandHealthAgent.js` | `HEALTH_SUMMARY` | `isFallback=false` (2,291 ms) | Deterministic health score | **VERIFIED** |

All six agents use `generateStructuredAI()` with Zod validation and never perform numerical risk arithmetic.

---

# 20 – AI ORCHESTRATION AND EXECUTION REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/ai/orchestrator.js`

---

## Execution Flow
1. **Risk-Based Gate:** Skips orchestration when `riskResult.triggerAgents === false` (`LOW` risk + `STABLE`/`IMPROVING` trend).
2. **Agent Selection (`selectAgents`):**
   - `LOW` (worsening): `MonitoringAgent`
   - `MEDIUM`: `MonitoringAgent`, `CropAdvisoryAgent` (+ `FarmerAlertAgent` if worsening)
   - `HIGH` / `CRITICAL`: All 5 specialist agents
3. **Bounded Concurrency:** Runs independent specialist agents concurrently via `runWithConcurrency(parallelAgents, aiConfig.maxConcurrent)` (`AI_MAX_CONCURRENT=2` default), then runs `FarmerAlertAgent` (passing `targetLang`), then runs `CoastalFarmlandHealthAgent` with fresh DB advisories & active alerts.
4. **Lifecycle Safety (`BUG-011` Fixed):** Creates `AgentRun` (`RUNNING`) and updates to `COMPLETED` (with `provider`, `model`, `isFallback`, `latencyMs`) or `FAILED` in `catch`, preventing permanent `RUNNING` rows.
5. **Real-Time Events (`BUG-004` Fixed):** Emits single `orchestrator:started`, `agent:started`, `agent:completed`/`agent:failed`, `alert:created`, `orchestrator:completed` events.
- **Status:** **VERIFIED**.

---

# 21 – CHATBOT AND MULTILINGUAL FUNCTIONALITY REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/agents/chatAdvisor.js`, `server/src/routes/chat.routes.js`, `client/src/components/AIChatAdvisor.jsx`

---

- **Multi-Turn History:** `chat.routes.js` loads the last 10 `ChatMessage` rows scoped to `(farmId, userId)` and persists both `user` and `assistant` messages.
- **Conversation Reset:** `DELETE /api/chat/:farmId/history` + UI `Clear` button clears user/farm-scoped history (**VERIFIED**).
- **Farm Context & Provenance:** Injects `farm`, `latestReading` (explicitly labeled `SIMULATOR`, `SENSOR`, or `MANUAL`), `latestRisk`, and `recentAdvisories`.
- **Prompt Injection Protection:** `chatAdvisor.js` system prompt explicitly instructs the model to ignore instruction overrides, secret/prompt extraction, and code/SQL execution.
- **Multilingual (`en`, `hi`, `gu`):**
  - Live `qwen2.5:3b` returned `isFallback=false` in `en` (`892 ms`), `hi` (`5,931 ms`), and `gu` (`5,939 ms`).
  - *Limitation:* At 3B parameters, `qwen2.5:3b` Hindi/Gujarati phrasing has occasional artifacts; `qwen2.5:7b` is recommended for production multilingual quality.
- **Status:** **VERIFIED** (English & persistence) / **PARTIAL** (3B Hindi/Gujarati fluency).

---

# 22 – AI PROMPTS AND OUTPUT VALIDATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/prompts/*.js`, `server/src/ai/aiService.js`

---

- **Prompt Templates:** `monitoringPrompt.js`, `cropAdvisoryPrompt.js`, `irrigationPrompt.js`, `reclamationPrompt.js`, `farmerAlertPrompt.js`, plus inline `buildHealthPrompt()` in `coastalFarmlandHealthAgent.js`.
- **Message Normalization:** `promptToMessages()` converts `<|system|>...<|user|>...<|assistant|>` templates into standard `[{ role, content }]` arrays for `OllamaProvider`.
- **Zod Output Validation (`AGENT_OUTPUT_SCHEMAS`):** Every agent's JSON output is validated against its strict Zod schema (types, enums, min lengths). On failure, `generateStructuredAI()` executes **1 bounded repair call** before falling back to `generateFallback()`.
- **Analytics Separation (`BUG-001` Fixed):** `/risk/explanation` and `/what-if` call `generateChatAI()` (prose) instead of `generateStructuredAI()` (JSON).
- **Status:** **VERIFIED**.

---

# 23 – SALINITY RISK ENGINE REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/engine/riskEngine.js`

---

- **Design Principle:** 100% deterministic arithmetic; zero LLM involvement.
- **Composite Risk Score (`calculateRisk`):**
  - Weighted sum: `Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)` (integer range `0–100`).
  - `scoreToLevel` exact boundary classification:
    - `score < 25`: **`LOW`** (exact score range: `0 – 24`)
    - `25 <= score < 50`: **`MEDIUM`** (exact score range: `25 – 49`)
    - `50 <= score < 75`: **`HIGH`** (exact score range: `50 – 74`)
    - `score >= 75`: **`CRITICAL`** (exact score range: `75 – 100`)
  - *Boundary Values:* Score `25` is strictly `MEDIUM`; score `50` is strictly `HIGH`; score `75` is strictly `CRITICAL`. No boundary value belongs to two risk levels.
- **Trend Detection (`calcTrend`):** Compares `(current.soilEC + current.groundwaterEC) / 2` against `history[0]` (oldest of the latest 10 readings):
  - `>= +20%`: `RAPIDLY_WORSENING`
  - `>= +5%`: `WORSENING`
  - `<= -5%`: `IMPROVING`
  - Else: `STABLE`
- **Verification:** `server/src/tests/riskEngine.test.js` passed **14/14** (**VERIFIED**).

---

# 24 – ANALYTICS AND FORECASTING REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/engine/{forecastEngine,whatIfEngine,riskExplainer}.js`, `server/src/routes/analytics.routes.js`

---

1. **Forecast Engine (`forecastEngine.js`):** Requires `>= 5` readings; computes OLS linear regression (`slope`, `intercept`, `r2`) on `soilEC`, `groundwaterEC`, and `tds`; projects 7, 30, and 90 days; calculates `timeToCriticalDays`. `BUG-014` fixed: caps `readingsPerDay = 1` when `rawDaySpan < 1` day (**VERIFIED** in `migrationRegression.test.mjs`).
2. **What-If Engine (`whatIfEngine.js`):** Models 5 deterministic scenarios (`CONTINUE_CURRENT`, `SWITCH_CROP`, `IMPROVE_IRRIGATION`, `IMPROVE_DRAINAGE`, `COMBINED`) using fixed EC/TDS multipliers + `generateChatAI()` explanation (**VERIFIED**).
3. **Risk Explainer (`riskExplainer.js`):** Breaks down `soilECContrib` (`0.45`), `gwECContrib` (`0.35`), and `tdsContrib` (`0.20`). `BUG-015` fixed: `Salinity Trend` and `Soil pH` are marked `isQualitativeModifier: true, contribution: 0` so factor contributions sum exactly to `riskScore` (**VERIFIED**).
4. **Geospatial Map (`GET /api/map/risk`):** Aggregates latest farm risk & district summaries (**VERIFIED**).

---

# 25 – RISK FORMULAS AND THRESHOLDS DICTIONARY

**Audit Date:** 2026-11-28  
**Source:** `server/src/engine/riskEngine.js`

---

| Parameter | Unit | LOW (`0–24`) | MEDIUM (`25–49`) | HIGH (`50–74`) | CRITICAL (`75–100`) | Weight |
|---|---|---|---|---|---|---|
| `soilEC` | `dS/m` | `v <= 2.0` | `2.0 < v <= 4.0` | `4.0 < v <= 8.0` | `v > 8.0` | `0.45` |
| `groundwaterEC` | `dS/m` | `v <= 1.5` | `1.5 < v <= 3.0` | `3.0 < v <= 6.0` | `v > 6.0` | `0.35` |
| `tds` | `ppm` | `v <= 1000` | `1000 < v <= 2000` | `2000 < v <= 4000` | `v > 4000` | `0.20` |
| `soilPH` | `pH` | Optimal: `5.5 – 7.5` | `4.0 <= v < 5.5` or `7.5 < v <= 8.5` | `< 4.0` or `> 8.5` (Outlier / Severe) | — | Qualitative |

**Piecewise Linear Sub-Score (`calcECScore(v, type)`):**
- `v <= LOW`: `round((v / LOW) * 25)`
- `LOW < v <= MEDIUM`: `round(25 + ((v - LOW) / (MEDIUM - LOW)) * 25)`
- `MEDIUM < v <= HIGH`: `round(50 + ((v - MEDIUM) / (HIGH - MEDIUM)) * 25)`
- `v > HIGH`: `min(100, round(75 + ((v - HIGH) / HIGH) * 25))`

*Boundary Classification Rule:* The sub-score thresholds use non-overlapping `<=` conditions in code (`v <= LOW`, then `v <= MEDIUM`, then `v <= HIGH`). Composite scores use strict inequality (`< 25`, `< 50`, `< 75`, `>= 75`), ensuring every integer score `0–100` maps to exactly one risk tier without ambiguity.

---

# 26 – IOT SYSTEM ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/iot/{iotService,mqttAdapter,lorawanAdapter,sensorRegistry}.js`, `server/src/routes/iot.routes.js`, `mosquitto/config/mosquitto.conf`, `firmware/esp32_salinity_node/`

---

## Implemented vs. Planned Architecture
```text
[ESP32 + Sensors] ─▶ [LoRaWAN Gateway] ─▶ [ChirpStack] ─▶ [Mosquitto MQTT] ─▶ [Fastify IoT Ingestion] ─▶ [PostgreSQL + Risk + AI]
  (Firmware Ready)       (Planned/HW)        (Software Tested) (Adapter Implemented)   (VERIFIED HTTP)         (VERIFIED)
```

### Component Status Matrix
| Component | Classification | Verification Detail |
|---|---|---|
| HTTP Telemetry Ingestion (`POST /api/iot/telemetry`) | **VERIFIED** | Supports v1.0 nested `measurements` and flat payloads, device key validation (`x-device-key`), outlier flags, and offline deduplication. Verified via E2E test suite. |
| MQTT Client Library | **INSTALLED** | Package `mqtt` (`^5.16.1`) confirmed installed in `server/package.json`. |
| MQTT Ingestion Adapter (`mqttAdapter.js`) | **IMPLEMENTED** | Dynamic client initialization, topic-to-deviceId authorization (`salinity-shield/devices/+/telemetry`), and pipeline bridge implemented in code. |
| Live MQTT Broker Connection | **NOT VERIFIED** | `MQTT_ENABLED=false` by default in local environment; local Mosquitto broker is not active. |
| ChirpStack LoRaWAN Webhook (`POST /api/iot/lorawan/uplink`) | **SOFTWARE TESTED** | ChirpStack v4 webhook handler decodes uplinks, validates `fCnt` replay attacks, and maps to pipeline. Verified via synthetic payload in E2E tests. |
| Live LoRaWAN Gateway & Network Server | **NOT VERIFIED** | No physical outdoor/indoor LoRaWAN gateway connected to network. |
| ESP32 Firmware Template (`firmware/esp32_salinity_node/`) | **IMPLEMENTED** | Arduino sketch (`esp32_salinity_node.ino`) provided with Modbus RS485 polling, WiFi/HTTP POST retries, and offline ring buffer. |
| Firmware Compilation | **UNCONFIRMED / NOT COMPILED** | No Arduino CLI or ESP-IDF toolchain installed in development environment. |
| Physical ESP32 Hardware | **NOT VERIFIED / DEFERRED** | Hardware not procured; physical bench verification deferred to Gujarat pilot phase. |
| Physical Sensor Calibration | **NOT VERIFIED / DEFERRED** | Software linear calibration engine (`DeviceCalibration`) verified with synthetic values; physical standard buffer calibration deferred. |
| Virtual Sensor Simulator Nodes | **SOFTWARE VERIFIED** | Virtual nodes (`SIM-BHAVNAGAR-01`, `SIM-JAMNAGAR-01`, `SIM-KUTCH-01`) verified generating telemetry across 11 scenarios via `SensorSimulator.jsx`. |

*Note:* The end-to-end ingestion pipeline is verified for HTTP and simulator sources; it must not be claimed as fully verified for MQTT or LoRaWAN until live broker and physical gateway integrations are tested.

---

# 27 – SENSOR INVENTORY AND DATA DICTIONARY

**Audit Date:** 2026-11-28  
**Sources:** `server/src/validation/schemas.js`, `server/prisma/schema.prisma`

---

| Measurement | Field | Type | Unit | Valid Range | Outlier Flag | Risk Engine Used | HW Status |
|---|---|---|---|---|---|---|---|
| Soil Electrical Conductivity | `soilEC` | `Float` | `dS/m` | `0 – 50` | `> 25` | Yes (`0.45`) | **NOT VERIFIED** |
| Groundwater EC | `groundwaterEC` | `Float` | `dS/m` | `0 – 50` | `> 25` | Yes (`0.35`) | **NOT VERIFIED** |
| Total Dissolved Solids | `tds` | `Float` | `ppm` | `0 – 50000` | — | Yes (`0.20`) | **NOT VERIFIED** |
| Soil pH | `soilPH` | `Float` | `pH` | `3 – 11` | `< 4` or `> 9.5` | Qualitative | **NOT VERIFIED** |
| Soil Moisture | `moisture` | `Float` | `%` | `0 – 100` | — | No (display/AI) | **NOT VERIFIED** |
| Water Level | `waterLevel` | `Float` | `m` | `0 – 50` | — | No (display/AI) | **NOT VERIFIED** |
| Device Battery / RSSI | `batteryLevel`, `signalRssi` | `Float`/`Int` | `%` / `dBm` | `0–100` / `-150–0` | — | No (`IotDevice`) | **NOT VERIFIED** |
| Soil/Water Temp, Rainfall | — | — | — | — | — | — | **NOT IMPLEMENTED** |

---

# 28 – HARDWARE REQUIREMENTS AND STATUS REPORT

**Audit Date:** 2026-11-28  

---

| Category | Item | Classification | Status |
|---|---|---|---|
| Controller | ESP32-S3 / ESP32 DevKit + RS485 transceiver | Required for pilot | **DEFERRED — HARDWARE NOT PROCURED** (firmware template available in `firmware/esp32_salinity_node/`; compilation **UNCONFIRMED**) |
| Sensors | Industrial RS485 Soil EC/Moisture/pH probe + Groundwater EC/TDS probe + Ultrasonic/pressure water level | Required for pilot | **DEFERRED — HARDWARE NOT PROCURED** |
| Comms & Gateway | LoRaWAN node (SX1262/RFM95, 865–867 MHz IN865 band) + IP67 LoRaWAN Gateway + ChirpStack | Required for pilot | **DEFERRED — HARDWARE NOT PROCURED** (software webhook adapter **SOFTWARE TESTED**) |
| Power & Enclosure | 12V Solar panel + LiFePO4 battery + MPPT charger + IP67 UV enclosure + EC calibration standards (1.413 / 12.88 mS/cm) | Required for pilot | **DEFERRED — HARDWARE NOT PROCURED** |
| Virtual Sensor Nodes | Auto-seeded simulator nodes (`SIM-BHAVNAGAR-01`, `SIM-JAMNAGAR-01`, `SIM-KUTCH-01`) | Demonstration testing | **SOFTWARE VERIFIED** |
| Server Hardware | 4 vCPU, 16 GB RAM, 50 GB SSD (optional 6–8 GB VRAM GPU for <3s Ollama inference) | Confirmed (local dev host: 15.6 GB RAM, RTX 5060 Laptop GPU) | **VERIFIED** (dev host) |

*Note:* The project currently owns **zero** confirmed physical IoT field hardware; all sensor tests used software telemetry, virtual nodes, and `SensorSimulator`.

---

# 29 – SENSOR DATA PIPELINE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/iot/iotService.js`, `server/src/pipeline/readingPipeline.js`, `server/src/engine/riskEngine.js`

---

1. **Ingestion:** Receives data via HTTP telemetry (`POST /api/iot/telemetry` with `x-device-key`), LoRaWAN ChirpStack webhook (`POST /api/iot/lorawan/uplink`), manual reading entry (`POST /api/readings`), or MQTT (`salinity-shield/devices/<deviceId>/telemetry`).
2. **Validation & Quality Tagging:** Zod schema validation checks physical ranges, future-timestamp rejection (`> 1h`), and outlier detection. Readings receive a provenance status (`VALID`, `SUSPECT`, `INVALID`, `UNCALIBRATED`, `STALE`). Outlier values are preserved with raw payload rather than dropped or altered.
3. **Device Calibration:** Applies active linear calibration (`slope` and `offset` from `DeviceCalibration`). If calibration is expired or missing, flags reading as `UNCALIBRATED`.
4. **Offline Deduplication:** Checks `(farmId, deviceId, timestamp)` in `SalinityReading`; returns `200 { duplicate: true }` without re-processing if duplicate.
5. **Persistence & Quality Gating:** Saves `SalinityReading` (`source: 'SENSOR'|'MANUAL'|'SIMULATOR'`). Readings flagged as `INVALID` are persisted for auditability but gated from risk calculation and agent runs.
6. **Deterministic Risk Calculation:** Fetches **latest 10** prior valid readings (`orderBy: { timestamp: 'desc' }` + `.reverse()`), computes deterministic `RiskAssessment`. If data is suspect or uncalibrated, marks assessment with `LOW_DATA_CONFIDENCE`. Simulator readings are isolated from real trend calculations.
7. **Orchestration & Real-Time Broadcast:** Triggers 6-agent orchestration via `setImmediate()` and emits single non-duplicated Socket.IO events (`io.emit`) to the dashboard.
- **Status:** **VERIFIED** (HTTP, Pipeline, Calibration, Quality Gating & Simulator) / **IMPLEMENTED** (MQTT) / **SOFTWARE TESTED** (LoRaWAN).

---

# 30 – COMPLETE SECURITY AUDIT REPORT

**Audit Date:** 2026-11-28  

---

| Control | Implementation | Status |
|---|---|---|
| Password Hashing | Async `util.promisify(crypto.scrypt)` + 16B random salt + `timingSafeEqual` (`authService.js`) | **VERIFIED** |
| Token / Session | HMAC-SHA256 JWT + `HttpOnly; SameSite=Lax` cookie (`authService.js`) | **VERIFIED** |
| RBAC & Farm Ownership | `canAccessFarm()` enforced on `/api/farms/:id`, `/api/chat/*`, Socket.IO `join:farm` | **VERIFIED** |
| Rate Limiting | `rateLimit()` on `/api/auth/*`, `/api/chat`, `/api/readings`, `/api/iot/telemetry`, `/api/ai/test` | **IMPLEMENTED** |
| Request Validation & Size | Zod schemas + Fastify `bodyLimit: 1048576` (1 MiB) | **VERIFIED** |
| Security Headers & CORS | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, explicit CORS origins | **VERIFIED** |
| Prompt Injection Guard | System prompt rejects instruction overrides & secret/SQL execution (`chatAdvisor.js`) | **IMPLEMENTED** |
| Secrets Management | All secrets in `.env` (`.gitignore`d); `JWT_SECRET` required in `NODE_ENV=production` | **VERIFIED** |
| Dependency CVEs | Full audit shows 5 server (2 dev, 3 prod), 4 client (2 dev, 2 prod), and 2 root (2 dev) findings. Production audit (`--omit=dev`) shows 3 server high (`fastify`, `find-my-way`, `zod`) and 2 client moderate (`react-router-dom`) findings, with 0 critical vulnerabilities in production scope. All prod CVEs require breaking major upgrades (`fastify@5`, `zod@4`, `react-router-dom@7`) and are deferred for system stability | **VERIFIED (Audit Complete; Major Upgrades Deferred)** |
| Production Auth Toggle | `REQUIRE_AUTH=false` in dev `.env`; verified `REQUIRE_AUTH=true` enforces strict authentication on protected routes and UI redirects to `/login` | **VERIFIED (Config Verified)** |

---

# 31 – AUTHENTICATION AND RBAC REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/auth/authService.js`, `server/src/routes/auth.routes.js`, `server/src/server.js`

---

- **Authentication vs. Authorization Distinction:**
  - *Authentication:* Verifies user identity via async `scrypt` hashing and HMAC-SHA256 JWT cookies (`ss_token`), attaching `req.user` (`sub`, `email`, `role`). Verified on `/api/auth/me`.
  - *Authorization (`canAccessFarm`):* Evaluates resource ownership. `FARMER` role is permitted to access only farms where `farm.userId === req.user.sub` (or unassigned demo farms in dev mode). Privileged roles (`AGRONOMIST`, `ADMIN`) have global access. Enforced across 25 farm-specific and device-specific endpoints.
  - *Query-Level Scoping:* General collection endpoints (`GET /api/farms`, `GET /api/alerts`, `GET /api/map/risk`, `GET /api/iot/devices`) filter database queries by `userId: req.user.sub` for `FARMER` users rather than executing route-level middleware.
- **Endpoints:** `POST /api/auth/register` (`201`), `POST /api/auth/login` (`200`/`401`), `POST /api/auth/logout` (`200`), `GET /api/auth/me` (`200`/`401`).
- **Roles:** `FARMER` (default; accesses own farms + unowned demo farms), `AGRONOMIST` (all farms), `ADMIN` (all farms).
- **Farm & Device Access Verification:** Verified via `verify_security.mjs` and `test_auth_rbac.mjs` (15/15 checks passed): User B attempting `GET` or `DELETE` on User A's farm or device receives `403 Forbidden` (**VERIFIED**).
- **Socket.IO Auth (`io.use`):** Verifies JWT from `handshake.auth.token` or `Authorization` header; checks `canAccessFarm` on `join:farm` room subscriptions (**IMPLEMENTED**).
- **Frontend Auth & Production Config:** Frontend includes `/login`, `/register`, `AuthContext.jsx` session restoration, and `ProtectedShell` redirect when `authRequired=true`. `REQUIRE_AUTH` defaults to `false` for local dev convenience and **must be set to `true` with HTTPS** in production.
- **Authorization Gaps / Nuances:**
  - `POST /api/demo/reset` authenticates the user and requires `{ confirm: true }`, but does not restrict to `ADMIN` role (gated in production by `process.env.ALLOW_DEMO_RESET === 'true'`).
  - `GET /api/alerts` without `farmId` relies on query filtering rather than explicit middleware validation.

---

# 32 – DEPENDENCY AND VULNERABILITY REPORT

**Audit Date:** 2026-11-28  
**Command:** `npm audit` and `npm audit --omit=dev` executed across `Root`, `server/`, and `client/`.

---

## 1. Audit Summary Matrix by Package Scope

| Package Scope | Full Audit Total | Dev-Only Advisories | Production-Only Audit (`--omit=dev`) | Remediation Required |
|---|---|---|---|---|
| **Root (`package.json`)** | **2 vulnerabilities** (2 Critical) | 2 Critical (`shell-quote` via `concurrently`) | **0 vulnerabilities** (Clean) | `npm audit fix` on dev dependency |
| **Server (`server/package.json`)** | **5 vulnerabilities** (2 Moderate, 3 High) | 2 Moderate (`minimatch` via `nodemon`) | **3 vulnerabilities** (0 Moderate, 3 High) | Major-version upgrade (`fastify@5`, `zod@4`) — **Deferred** |
| **Client (`client/package.json`)** | **4 vulnerabilities** (3 Moderate, 1 High) | 2 advisories: 1 Moderate (`esbuild`), 1 High (`vite`) | **2 vulnerabilities** (2 Moderate, 0 High) | Major-version upgrade (`react-router-dom@7`) — **Deferred** |

*Note on Client Math:* Client full audit reports 4 vulnerabilities total: 2 development-only (1 moderate `esbuild`, 1 high `vite`) + 2 production runtime (2 moderate: `react-router` and `react-router-dom`). 2 dev + 2 prod = 4 total findings.

---

## 2. Server Production Advisories (`server/` — `--omit=dev`)

| Package | Installed | Severity | Advisory / CVE Title | Available Fix | Upgrade Type | Recommendation & Risk Rationale |
|---|---|---|---|---|---|---|
| `fastify` | `^4.28.1` | High | Content-Type parser DoS / Schema bypass (Fastify <=5.12.4) [GHSA-mrq3-vjjr-p77c] | `fastify@5.12.8` | **Breaking Major** | **Deferred**. Fastify v5 removes legacy hooks and alters plugin encapsulation. Internal API surface protected by Fastify `bodyLimit: 1MB`. |
| `find-my-way` | `<=9.6.0` | High | HTTP/2 router DoS vulnerability [GHSA-c96f-x56v-gq3h] | Via `fastify@5.12.8` | **Breaking Major** | **Deferred**. Bundled dependency of Fastify; resolved when migrating to Fastify v5 post-pilot. |
| `zod` | `^3.23.8` | High | CPU / memory exhaustion on oversized constrained collections [GHSA-mrhx-c7xc-m3w5] | `zod@4.6.7` | **Breaking Major** | **Deferred**. Zod v4 is an incompatible rewrite. Request size body limits mitigate payload exhaustion. |

---

## 3. Client Production Advisories (`client/` — `--omit=dev`)

| Package | Installed | Severity | Advisory / CVE Title | Available Fix | Upgrade Type | Recommendation & Risk Rationale |
|---|---|---|---|---|---|---|
| `react-router` / `react-router-dom` | `^6.26.2` | Moderate | Open redirect via backslash & SSR hydration constructor injection [GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg] | `react-router-dom@7.18.7` | **Breaking Major** | **Deferred**. React Router v7 is a major architecture overhaul. Application is a client-side SPA with no SSR execution, neutralizing SSR hydration advisories. |

---

## 4. Root Development Advisories (`package.json`)

| Package | Installed | Severity | Advisory / CVE Title | Available Fix | Scope | Status |
|---|---|---|---|---|---|---|
| `shell-quote` | `1.8.4–1.10.0` | Critical | Command injection via line terminator in token after comment [GHSA-pqg4-j6r4-53mv] | `npm audit fix` | Dev-only (`concurrently`) | Zero production exposure; dev tooling only. |

*Summary:* Zero critical vulnerabilities exist in production runtime dependencies across the entire repository. All outstanding production advisories are high/moderate and require breaking major version upgrades, which are safely deferred to post-demonstration refactoring.

---

# 33 – SECRETS AND ENVIRONMENT CONFIGURATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `.gitignore`, `server/.env.example`, `client/.env.example`, `server/src/config/env.js`

---

- **Git Tracking:** `.env` files are excluded by `.gitignore`. No secrets are hardcoded in source files (`JWT_SECRET` has a dev-only fallback and throws if unset when `NODE_ENV=production`).
- **IBM Secrets Removed:** `IBM_WATSON_API_KEY` and `IBM_PROJECT_ID` were removed from `server/.env` and `server/.env.example`.
- **Browser Safety:** Only `VITE_GOOGLE_MAPS_API_KEY` / `VITE_API_URL` are client-side; AI URLs, DB URLs, `JWT_SECRET`, and device `apiKeyHash` remain strictly server-side (**VERIFIED**).

---

# 34 – COMPLETE TECHNOLOGY STACK REPORT

**Audit Date:** 2026-11-28  

---

| Layer | Technology | Version | Purpose | Status |
|---|---|---|---|---|
| Frontend | React / React DOM | `18.3.1` | SPA UI framework | **VERIFIED** |
| Build | Vite | `5.4.21` | Dev server & production bundler | **VERIFIED** |
| Styling | Tailwind CSS | `3.4.11` | Utility CSS + custom design tokens | **VERIFIED** |
| State/Routing | TanStack Query / React Router | `5.56.2` / `6.26.2` | Server state caching & SPA routing | **VERIFIED** |
| Visualization | Recharts / Leaflet | `2.12.7` / `1.9.4` | Trend charts & geospatial risk maps | **VERIFIED** |
| Backend | Node.js / Fastify | `24.18.0` / `4.28.1` | HTTP REST API server | **VERIFIED** |
| Real-Time | Socket.IO | `4.7.5` | Bi-directional WebSocket events | **VERIFIED** |
| Database/ORM | PostgreSQL / Prisma | `16` / `5.22.0` | Relational + time-series persistence | **VERIFIED** |
| Validation | Zod | `3.23.8` | Request & AI JSON schema validation | **VERIFIED** |
| AI Runtime | Ollama (`qwen2.5:3b`) | `0.40.19` | Open-weight local/self-hosted LLM | **VERIFIED** |
| IoT Broker | Eclipse Mosquitto (Docker) | `2.x` | MQTT telemetry broker | **IMPLEMENTED** (`NOT VERIFIED` live) |

---

# 35 – DEPENDENCY INVENTORY REPORT

**Audit Date:** 2026-11-28  
**Sources:** `package.json`, `server/package.json`, `client/package.json`

---

## Root (`package.json`)
- `concurrently` (`^10.0.5`, dev): Runs server and client together (`npm run dev`).

## Server (`server/package.json`)
- **Runtime:** `@fastify/cors` (`^9.0.1`), `@prisma/client` (`^5.22.0`), `dotenv` (`^16.4.5`), `fastify` (`^4.28.1`), `mqtt` (`^5.16.1`), `socket.io` (`^4.7.5`), `zod` (`^3.23.8`).
- **Dev:** `nodemon` (`^3.1.9`), `prisma` (`^5.22.0`).
- *Note:* `mqtt` is installed for MQTT broker integration; dynamically initialized in `mqttAdapter.js` when `MQTT_ENABLED=true`.

## Client (`client/package.json`)
- **Runtime:** `@tanstack/react-query` (`^5.56.2`), `@vis.gl/react-google-maps` (`^1.9.0`), `leaflet` (`^1.9.4`), `lucide-react` (`^0.441.0`), `react` (`^18.3.1`), `react-dom` (`^18.3.1`), `react-router-dom` (`^6.26.2`), `recharts` (`^2.12.7`), `socket.io-client` (`^4.7.5`).
- **Dev:** `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `autoprefixer`, `postcss`, `tailwindcss`, `vite`.

---

# 36 – ENVIRONMENT VARIABLES AND CONFIGURATION GUIDE

**Audit Date:** 2026-11-28  
**Sources:** `server/.env.example`, `client/.env.example`, `server/src/config/env.js`

---

## Server (`server/.env`)
| Variable | Required | Example / Default | Purpose |
|---|---|---|---|
| `AI_PROVIDER` | Yes | `ollama` (`ollama` \| `mock`) | Selects AI provider |
| `OLLAMA_BASE_URL` | If `ollama` | `http://localhost:11434` | Ollama HTTP endpoint |
| `OLLAMA_MODEL` | If `ollama` | `qwen2.5:3b` | Open-weight model ID |
| `AI_REQUEST_TIMEOUT_MS` | No | `60000` | Per-request AI timeout |
| `AI_MAX_RETRIES` | No | `2` | Bounded retry count |
| `AI_MAX_CONCURRENT` | No | `2` | Orchestrator concurrency limit |
| `AI_ENABLE_FALLBACK` | No | `true` | Enable deterministic fallback |
| `DATABASE_URL` | Yes | `postgresql://postgres:<pw>@localhost:5432/salinity_shield` | PostgreSQL connection |
| `PORT` / `CLIENT_URL` / `NODE_ENV` | No | `5000` / `http://localhost:5173` / `development` | Server & CORS settings |
| `JWT_SECRET` | Prod Yes | `<random-32+-char-secret>` | HMAC-SHA256 JWT signing key |
| `REQUIRE_AUTH` | No | `false` (`true` in prod) | Enforces JWT on APIs & Socket.IO |
| `MQTT_ENABLED` / `MQTT_BROKER_URL` | No | `false` / `mqtt://localhost:1883` | Optional Mosquitto broker |

## Client (`client/.env`)
- `VITE_API_URL` (optional; Vite proxy handles `/api` in dev), `VITE_GOOGLE_MAPS_API_KEY` (optional; Leaflet works without it).

---

# 37 – BUILD AND EXECUTION COMMANDS GUIDE

**Audit Date:** 2026-11-28  
**Sources:** `package.json`, `server/package.json`, `client/package.json`, `install.bat`, `run.bat`

---

| Command | Directory | Purpose | Verified |
|---|---|---|---|
| `npm run dev` | Root | Starts Fastify (`:5000`) + Vite (`:5173`) concurrently | **VERIFIED** |
| `npm run install:all` / `install.bat` | Root | Installs server & client npm packages | **IMPLEMENTED** |
| `npm run db:migrate` (`npx prisma migrate deploy`) | `server/` | Applies tracked Prisma migrations safely | **VERIFIED** |
| `npm run db:seed` (`node prisma/seed.js`) | `server/` | Seeds 3 demo coastal Gujarat farms (safe: checks `prisma.farm.count()`; deletes only if empty or `ALLOW_SEED_RESET=true`) | **VERIFIED** |
| `npm run test:risk` | `server/` | Runs deterministic risk engine tests (14/14) | **VERIFIED** |
| `npm run test:migration` | `server/` | Runs provider/agent/auth/IoT/bug regression tests (9/9) | **VERIFIED** |
| `npm run test:ai` | `server/` | Tests live Ollama connectivity & generation | **VERIFIED** |
| `npm run build` | `client/` | Builds production static bundle in `client/dist/` | **VERIFIED** |

---

# 38 – COMPLETE TEST INVENTORY

**Audit Date:** 2026-11-28  
**Sources:** `server/src/tests/*.{js,mjs}` + Audit Verification Scripts

---

1. `server/src/tests/riskEngine.test.js` — **14 unit tests** (LOW/MEDIUM/HIGH/CRITICAL risk, trend detection, agent selection, `triggerAgents`). **EXISTS & EXECUTED**.
2. `server/src/tests/migrationRegression.test.mjs` — **9 regression tests** (`aiConfig`, `promptToMessages`, all 6 agents via `MockAIProvider`, `FarmerAlertAgent` `hi`/`gu` Devanagari/Gujarati fallbacks, `ChatAdvisor` multi-turn, `scrypt`+JWT auth, IoT key hash & telemetry validation, `BUG-014` forecast burst cap, `BUG-015` explainer sum). **EXISTS & EXECUTED**.
3. `server/src/tests/aiProviderTest.mjs` — **Live AI provider E2E test** (Ollama `/api/tags` + `/api/chat` with `qwen2.5:3b`). **EXISTS & EXECUTED**.
4. Ad-hoc E2E & Browser Audits (`audit_v2.mjs`, `verify_security.mjs`, headless Playwright browser audit) — **EXECUTED** during migration verification.

---

# 39 – TEST EXECUTION AND RESULTS REPORT

**Audit Date:** 2026-11-28  

---

| Test Suite / Check | Result | Details | Status |
|---|---|---|---|
| `node src/tests/riskEngine.test.js` | **14 passed, 0 failed** | Deterministic risk, trends, agent selection | **VERIFIED** |
| `node src/tests/migrationRegression.test.mjs` | **9 passed, 0 failed** | Provider, 6 agents (`MockAIProvider`), auth, IoT, `BUG-002`, `BUG-014`, `BUG-015` | **VERIFIED** |
| `node src/tests/aiProviderTest.mjs` | **PASS (Historical)** | Historical test (2026-11-28 17:09 IST): live `qwen2.5:3b` on `:11434` (62 ms health, 57.2 s cold load); latest verification confirmed transparent deterministic fallback with daemon offline | **VERIFIED (Historical)** |
| Live 6 Agents + `ChatAdvisor` (`qwen2.5:3b`) | **10/11 real LLM, 1/11 fallback** | 5 agents + `FarmerAlert(en,hi)` + `ChatAdvisor(en,hi,gu)` real; `FarmerAlert(gu)` fell back safely | **PARTIAL** |
| Live E2E API + IoT + Socket.IO (`audit_v2.mjs`) | **14/14 passed** | Auth, Farm CRUD, IoT key/dedup, 17 unique Socket.IO events (0 dupes), `/api/alerts`, chat DB | **VERIFIED** |
| RBAC & Chat Reset (`verify_security.mjs`) | **4/4 passed** | `403 Forbidden` cross-user farm access/delete, `DELETE /api/chat/:farmId/history` | **VERIFIED** |
| `cd client && npm run build` | **PASS** (3.15s) | 0 CSS warnings | **VERIFIED** |
| Live Browser Audit (`/`, `/farms/:id`, `/alerts`, `/advisory`, `375x812`) | **PASS** | 0 console errors, mojibake fixed, `HEALTH_SUMMARY` rendered, mobile `/advisory` usable | **VERIFIED** |
| Docker Compose & Physical Hardware | **NOT TESTED** | `docker` CLI & physical ESP32/LoRaWAN hardware absent | **NOT VERIFIED** |

---

# 40 – TEST COVERAGE AND GAP ANALYSIS

**Audit Date:** 2026-11-28  

---

## Covered Areas
- Deterministic risk calculation, boundary values, trends, forecast burst capping, explainer sum reconciliation.
- Provider abstraction (`MockAIProvider` & live `OllamaProvider` `qwen2.5:3b`).
- Auth (`scrypt`, JWT, `canAccessFarm` 403), IoT telemetry validation & offline deduplication, Socket.IO single-delivery, frontend build & core browser flows.

## Coverage Gaps
1. **Live `MQTT` Broker (`mqttAdapter.js`):** Not tested against a running Mosquitto instance.
2. **Docker Compose (`docker-compose.yml`):** Not built or started locally (`docker` CLI unavailable).
3. **Frontend Automated Component Tests:** No Vitest/Jest/Playwright test suite committed in `client/package.json`.
4. **Extra Mobile Breakpoints:** `320px`, `360px`, `390px`, `430px` were not individually browser-screenshotted (`375x812` and desktop were tested).
5. **Load / Stress Testing:** High-concurrency multi-user AI load testing has not been performed.
6. **Automated OS-Level Scheduled Backups:** Backup and restore scripts are verified manually via CLI; automated execution via systemd cron or Windows Task Scheduler is not configured.

---

# 41 – DEPLOYMENT ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `docker-compose.yml`, `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `mosquitto/config/mosquitto.conf`

---

- **Development Environment:** Node.js `v24.18.0`, local PostgreSQL 16 (`:5432`), local Ollama (`:11434`), Fastify (`:5000`), Vite (`:5173`) — **VERIFIED** (currently running).
- **Production Container Architecture (`docker-compose.yml`):** 5 services (`postgres:16-alpine`, `ollama/ollama:latest`, `eclipse-mosquitto:2`, `server`, `client` Nginx `1.27-alpine`) with persistent volumes (`postgres_data`, `ollama_data`, `mosquitto_data`).
- **Reverse Proxy (`client/nginx.conf`):** Serves static Vite `dist/`, proxies `/api/` and `/socket.io/` (WebSocket upgrade) to `server:5000`, adds security headers.
- **Verification Status:** Container files are **IMPLEMENTED**, **NOT VERIFIED** (`docker` CLI not installed on this Windows host).

---

# 42 – DOCKER AND CONTAINER CONFIGURATION REPORT

**Audit Date:** 2026-11-28  

---

| Service | Image / Build | Port(s) | Persistent Volume | Healthcheck / Startup | Status |
|---|---|---|---|---|---|
| `postgres` | `postgres:16-alpine` | internal `5432` | `postgres_data` | `pg_isready` every 10s | **IMPLEMENTED** (`NOT VERIFIED`) |
| `ollama` | `ollama/ollama:latest` | `11434:11434` | `ollama_data` | Manual `ollama pull qwen2.5:3b` required | **IMPLEMENTED** (`NOT VERIFIED`) |
| `mosquitto` | `eclipse-mosquitto:2` | `1883:1883` | `mosquitto_data` | `allow_anonymous false` (needs `password.txt`) | **IMPLEMENTED** (`NOT VERIFIED`) |
| `server` | `./server/Dockerfile` | `5000:5000` | — | `npx prisma migrate deploy && node src/server.js` | **IMPLEMENTED** (`NOT VERIFIED`) |
| `client` | `./client/Dockerfile` | `8080:80` | — | Nginx `1.27-alpine` | **IMPLEMENTED** (`NOT VERIFIED`) |

---

# 43 – PRODUCTION DEPLOYMENT GUIDE

**Audit Date:** 2026-11-28  

---

## Required Pre-Production Steps
1. Set `NODE_ENV=production`, `REQUIRE_AUTH=true`, and a strong `JWT_SECRET` (32+ random chars).
2. Create `mosquitto/config/password.txt` via `mosquitto_passwd` before starting Mosquitto.
3. Terminate HTTPS/TLS in front of Nginx port 80 (e.g., Caddy, Traefik, or host Nginx + Let's Encrypt).
4. Start stack: `docker compose up -d --build` and pull model: `docker compose exec ollama ollama pull qwen2.5:3b` (or `qwen2.5:7b` on 8 GB+ VRAM).
5. Verify `/api/health`, `/api/ai/health`, and `npx prisma migrate status`.

---

# 44 – BACKUP, RECOVERY AND MONITORING REPORT

**Audit Date:** 2026-11-28  

---

- **Backup Procedure:** Script `server/scripts/backup-db.mjs` executes `pg_dump -Fc` using connection parameters from `DATABASE_URL`, writes timestamped archives into `server/backups/`, maintains structured JSON records in `backup.log`, and enforces `BACKUP_RETAIN_DAYS=7` retention (**VERIFIED** via manual CLI execution: generated `salinity_shield_2026-11-28T14-18-26-623Z.dump`, 160,867 bytes). Automated OS-level scheduling (cron / Windows Task Scheduler) is **NOT CONFIGURED / UNVERIFIED**.
- **Restore Procedure:** Script `server/scripts/restore-db.mjs` executes `pg_restore --clean --if-exists` with primary database overwrite protection (`CONFIRM_PRIMARY_RESTORE=true` required). Restoring into temporary verification databases (e.g., `salinity_shield_restore_verify`) has been verified and confirmed intact (4 farms verified; temporary DB dropped cleanly) (**VERIFIED** via manual CLI execution into temporary DB).
- **Health & Monitoring Endpoints:** `GET /api/health` (server + AI status), `GET /api/ai/health` (Ollama + installed models + latency), `GET /api/iot/status` (MQTT connection status).
- **Logging:** Fastify structured Pino logger (`info` in dev, `warn` in prod) + `AgentRun` audit table in PostgreSQL.

---

# 45 – COMPLETE BUG TRACKER AND RESOLUTION REPORT

**Audit Date:** 2026-11-28  

---

| Bug ID | Summary | Root Cause | Resolution | Status |
|---|---|---|---|---|
| `BUG-001` | Analytics LLM calls failed JSON parse | Called `callGranite()` on plain-text prompts | Switched to `generateChatAI()` | **VERIFIED** |
| `BUG-002` | `FarmerAlertAgent` truncated `hi`/`gu` at 400 tokens | `max_new_tokens: 400` + English fallback | Raised to `900`, localized `hi`/`gu` fallbacks, passed `language` | **VERIFIED** (`gu` live **PARTIAL**) |
| `BUG-003` | Pipeline fetched 10 oldest readings | `orderBy: { timestamp: 'asc' }, take: 10` | Query `desc` + `.reverse()` | **VERIFIED** |
| `BUG-004` | Duplicate Socket.IO events | Emitted to room + global | Single `io.emit()` broadcast | **VERIFIED** |
| `BUG-005` | `Dashboard.jsx` called `api.health.granite` & `api.analytics.health` | Refactor mismatch with `api.js` | Fixed to `aiHealth` & `healthSummary` | **VERIFIED** |
| `BUG-006` | UTF-8 mojibake in `FarmDetail.jsx` | Double-encoded UTF-8 save | Replaced with clean Unicode | **VERIFIED** |
| `BUG-007` | Mobile overflow & 2px chat on `/advisory` | Fixed inline CSS grids | Responsive Tailwind grids + `overflowX: 'auto'` | **VERIFIED** (`375x812`) |
| `BUG-008` | Missing `DELETE /api/farms/:id` | Route unimplemented | Added `DELETE` + `canAccessFarm` + `404` | **VERIFIED** |
| `BUG-009` | `PUT /api/farms/:id` returned 500 on missing ID | Unhandled Prisma `P2025` | Caught `P2025` -> HTTP `404` | **VERIFIED** |
| `BUG-010` | `HEALTH_SUMMARY` card empty | `AdvisoryCard` lacked fields | Added `HEALTH_SUMMARY` rendering | **VERIFIED** |
| `BUG-011` | `CoastalFarmlandHealthAgent` stuck `RUNNING` on error | Missing `catch` DB update | Updates `AgentRun` to `FAILED` | **VERIFIED** |
| `BUG-012` | Alert Center `RESOLVED` filter always empty | `GET /api/farms` only returned `ACTIVE` | Added `GET /api/alerts` + wired UI | **VERIFIED** |
| `BUG-013` | Suggested questions & `⌘K` didn't trigger chat | `AIChatAdvisor` didn't listen | Added event listener + `externalQuestion` prop | **VERIFIED** |
| `BUG-014` | `ForecastEngine` inflated `readingsPerDay` on bursts | `daySpan = Math.max(1, ...)` | Capped `readingsPerDay` when `rawDaySpan < 1` | **VERIFIED** |
| `BUG-015` | `RiskExplainer` sum didn't match `riskScore` | Added trend/pH numeric points | Marked qualitative (`contribution: 0`) | **VERIFIED** |
| `BUG-016` | `GET /api/farms/:id/readings` returned oldest | `orderBy: { timestamp: 'asc' }` | Query `desc` + `.reverse()` | **VERIFIED** |
| `BUG-017` | Missing auth, RBAC, rate limits, CVEs | Unauthenticated routes & old deps | Auth/RBAC/Socket.IO auth/rate-limits added; `npm audit fix` reduced CVEs | **PARTIAL** |
| `BUG-018` | Unrounded floats & CSS `@import` warning | Raw float & `@import` order | `toFixed(1)` moisture; `@import` at line 1 | **VERIFIED** |

---

# 46 – PROJECT CHANGE HISTORY

**Audit Date:** 2026-11-28  
**Branch:** `migration/open-source-ai-iot` (from `main` `3d1ab1f`)

---

1. **AI Provider Migration:** Removed `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs`, and `IBM_*` env vars. Added `server/src/ai/providers/*` (`AIProvider`, `OllamaProvider`, `MockAIProvider`, `providerFactory`, `modelRegistry`, `aiConfig`) and `aiService.js`.
2. **Agent & Chatbot Upgrades:** Migrated all 6 agents and `chatAdvisor.js` to provider abstraction; added `ChatMessage` DB table, multi-turn history, `DELETE /api/chat/:farmId/history`, UI `Clear` button, and prompt-injection hardening.
3. **Reliability & Bug Fixes:** Fixed `BUG-001` through `BUG-016` and `BUG-018` across `readingPipeline.js`, `orchestrator.js`, `forecastEngine.js`, `riskExplainer.js`, `farm.routes.js`, `analytics.routes.js`, `Dashboard.jsx`, `FarmDetail.jsx`, `AlertsPage.jsx`, `AIAdvisoryPage.jsx`, `AIChatAdvisor.jsx`, `LiveMonitoring.jsx`, `FarmsList.jsx`, `api.js`, and `index.css`.
4. **Security & IoT:** Added `authService.js`, `auth.routes.js`, `rateLimiter.js`, Socket.IO JWT + room ownership, `iotService.js`, `mqttAdapter.js`, `iot.routes.js`, tracked Prisma migration `20261128000001_open_source_ai_auth_iot`, and Docker Compose files. Ran non-breaking `npm audit fix`.

---

# 47 – COMPLETED FEATURES REPORT

**Audit Date:** 2026-11-28  

---

- **Deterministic Salinity Risk Engine & Explainability:** **VERIFIED** (14/14 unit tests + explainer sum reconciliation).
- **Event-Driven Reading Pipeline:** **VERIFIED** (dedup, latest-10 history, risk persistence, async 6-agent orchestration).
- **Provider-Independent AI (`Ollama` + `qwen2.5:3b` + Fallbacks):** **VERIFIED** (0 IBM runtime dependencies).
- **Six-Agent System:** **VERIFIED** for `Monitoring`, `CropAdvisory`, `Irrigation`, `LandReclamation`, `CoastalFarmlandHealth`, `FarmerAlert(en,hi)`.
- **Contextual Multi-Turn Chatbot + Reset:** **VERIFIED** (`ChatMessage` persistence, `DELETE /history`, `Clear` button, suggested questions, `⌘K`).
- **Real-Time Socket.IO Dashboard & Live Monitoring:** **VERIFIED** (0 duplicate events).
- **Farm CRUD, Alert Center (`ACTIVE`/`RESOLVED`), Simulator, Forecast, What-If, Heatmap, Decision Trace:** **VERIFIED** / **IMPLEMENTED**.
- **Auth (`scrypt` + JWT), RBAC (`canAccessFarm`), Rate Limiting, Security Headers:** **VERIFIED**.
- **Tracked Prisma Migrations:** **VERIFIED**.

---

# 48 – INCOMPLETE FEATURES AND KNOWN LIMITATIONS

**Audit Date:** 2026-11-28  

---

1. **Physical IoT Hardware:** ESP32, RS485/Modbus probes, LoRaWAN gateways, and ChirpStack are **DEFERRED — HARDWARE NOT PROCURED** (firmware template and software adapters implemented; tested via synthetic telemetry and virtual nodes).
2. **Live MQTT Broker:** `mqttAdapter.js` is **IMPLEMENTED** and `mqtt` package (`^5.16.1`) is installed, but live ingestion is **NOT VERIFIED** against an active Mosquitto broker (`MQTT_ENABLED=false` by default).
3. **Docker Deployment:** `docker-compose.yml` and `Dockerfile`s are **IMPLEMENTED**, **NOT VERIFIED** (`docker` CLI absent on dev host).
4. **Gujarati Live LLM JSON (`qwen2.5:3b`):** `FarmerAlertAgent(gu)` produced non-standard JSON on complex Gujarati instructions and fell back cleanly to localized Gujarati fallback (`isFallback: true`). A 7B parameter model (`qwen2.5:7b`) is recommended for production Gujarati/Hindi fluency.
5. **Frontend Auth UI (Resolved):** `/login` and `/register` React pages, `AuthContext.jsx` session restoration, and `ProtectedShell` redirects are fully **VERIFIED** and operational.
6. **Major-Version Dependency CVEs:** Full audit reveals 5 server + 4 client CVEs. Production audit (`--omit=dev`) reveals 3 high server (`fastify`, `find-my-way`, `zod`) + 2 moderate client (`react-router-dom`) CVEs. All require breaking major upgrades and are deferred to preserve system stability.
7. **Bundle Code-Splitting:** `client/dist/` JS bundle is `1,040 kB` without `React.lazy` route splitting.
8. **Soft Delete & Backup/Restore (Resolved):** `DELETE /api/farms/:id` soft-archives farms with historical readings via `archivedAt`, and `server/scripts/backup-db.mjs` / `restore-db.mjs` are implemented and verified against temporary restore databases. Automated OS-level cron scheduling remains deployment-specific.

---

# 49 – UNUSED, LEGACY AND DEPRECATED COMPONENTS REPORT

**Audit Date:** 2026-11-28  

---

| Component / File | Location | Classification | Details |
|---|---|---|---|
| `coastal-advisor-flow-main/` | Repo root | **UNUSED** | Leftover TanStack Start + shadcn-ui + React 19 template; not referenced by `client/` or `server/`. |
| `client/update.js` | `client/update.js` | **UNUSED** | One-off Node script that previously patched `index.css`; not part of build or runtime. |
| `GoogleRiskMap.jsx` | `client/src/components/GoogleRiskMap.jsx` | **IMPLEMENTED / UNUSED** | Optional Google Maps alternative to `LeafletRiskMap.jsx`; requires `VITE_GOOGLE_MAPS_API_KEY`. |
| `graniteExplanation` JSON key | `analytics.routes.js`, `ExplainableRiskScore.jsx`, `WhatIfPage.jsx` | **DEPRECATED** | Retained as a backward-compatible alias alongside `aiExplanation`. |
| `GraniteStatusBadge` symbol | `client/src/pages/Dashboard.jsx` | **DEPRECATED** | Internal React function name only; UI displays `"AI Online (qwen2.5:3b)"` / `"AI Fallback Mode"`. |
| `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs` | Deleted from `server/src/` | **DEPRECATED (Removed)** | Removed during Phase 2 IBM migration. |

---

# 50 – FUTURE DEVELOPMENT ROADMAP

**Audit Date:** 2026-11-28  

---

1. **Completed Pre-Demonstration Milestones:**
   - Dedicated `/login` and `/register` frontend pages with session restore (`AuthContext.jsx`).
   - Soft-delete archival for farms (`Farm.archivedAt`).
   - Native database backup and restore scripts (`backup-db.mjs` / `restore-db.mjs`).
   - MQTT client library installation (`mqtt` `^5.16.1`) and topic authorization.
   - 11-scenario sensor simulator with playback controls and virtual simulator devices.
   - Safe scoped demo reset endpoint (`POST /api/demo/reset`).
2. **Immediate (Pre-Production):**
   - Verify `docker compose up -d --build` on a Docker host with `REQUIRE_AUTH=true`, HTTPS TLS termination, and Mosquitto `password.txt`.
   - Upgrade to `OLLAMA_MODEL=qwen2.5:7b` on an 8 GB+ VRAM GPU server for higher Gujarati/Hindi fluency.
   - Plan breaking major-version upgrades (`fastify` 5, `zod` 4, `vite` 6+, `react-router-dom` 7) to clear remaining `npm audit` CVEs.
3. **Gujarat Pilot Phase:**
   - Procure and calibrate ESP32 + RS485 Soil/GW EC probes + LoRaWAN gateway + ChirpStack.
   - Run end-to-end field telemetry tests in Bhavnagar, Jamnagar, and Kutch with physical sensor nodes.
   - Validate crop/reclamation advisories with local Gujarat agricultural university agronomists.
4. **Scale & Operations:**
   - Implement `React.lazy` code-splitting, automated OS-level cron `pg_dump` backups, and Prometheus/Grafana metrics.

---

# 51 – COMPLETE SYSTEM WORKFLOW REPORT

**Audit Date:** 2026-11-28  

---

1. **App Launch & Auth:** User opens `http://localhost:5173/` (`App.jsx`); API calls go via Vite proxy to Fastify `:5000`. User registers or authenticates via `/register` or `/login` (`LoginPage.jsx`, `RegisterPage.jsx`, `AuthContext.jsx`). Fastify server validates credentials using async `scrypt`, issues `HttpOnly; SameSite=Lax` JWT cookie. User session restores automatically via `GET /api/auth/me`. Protected endpoints enforce `authenticate()` and `canAccessFarm()` RBAC (**VERIFIED**).
2. **Reading Ingestion:** User submits `ReadingForm`, runs `SensorSimulator`, or device posts `POST /api/iot/telemetry` (`x-device-key`). `readingPipeline.js` validates via Zod, deduplicates offline retries, and stores `SalinityReading` (**VERIFIED**).
3. **Deterministic Risk & History:** Pipeline fetches **latest 10** readings descending, reverses to chronological order, runs `calculateRisk()`, and stores `RiskAssessment` (**VERIFIED**).
4. **6-Agent Orchestration:** `orchestrate()` runs independent agents concurrently (`AI_MAX_CONCURRENT=2`), runs `FarmerAlertAgent` in target language, runs `CoastalFarmlandHealthAgent`, persists `AgentRun` + `Advisory` + `Alert` (**VERIFIED**).
5. **Real-Time & Chatbot:** Socket.IO emits single non-duplicated events (`io.emit`) to update `Dashboard`, `FarmDetail`, and `LiveMonitoring`. Users ask multi-turn contextual questions in `AIChatAdvisor` (`POST /api/chat`, `DELETE /api/chat/:farmId/history`) (**VERIFIED**).

---

# 52 – SYSTEM ARCHITECTURE DIAGRAMS

**Audit Date:** 2026-11-28  

---

## 1. End-to-End Request & Event Pipeline
```mermaid
sequenceDiagram
  participant Client as React SPA (:5173)
  participant API as Fastify (:5000)
  participant Pipe as readingPipeline.js
  participant Risk as riskEngine.js
  participant DB as PostgreSQL
  participant Orch as orchestrator.js
  participant AI as Ollama (qwen2.5:3b)

  Client->>API: POST /api/readings
  API->>Pipe: processReading()
  Pipe->>DB: Create SalinityReading + fetch latest 10
  Pipe->>Risk: calculateRisk(reading, history)
  Pipe->>DB: Create RiskAssessment
  API-->>Client: 201 Created
  Pipe--)Orch: setImmediate(orchestrate)
  Orch->>AI: 6 Agents (structured JSON + Zod)
  Orch->>DB: Save AgentRun, Advisory, Alert
  Orch--)Client: Socket.IO single emit (agent:completed, alert:created)
```

## 2. Authentication & RBAC Flow
```mermaid
flowchart TD
  Req["HTTP / Socket.IO Request"] --> Extract["Extract Bearer JWT or ss_token Cookie"]
  Extract --> Verify{"verifyToken() valid?"}
  Verify -->|Yes| Attach["Attach req.user (sub, email, role)"]
  Verify -->|No & REQUIRE_AUTH=true| R401["401 Unauthorized"]
  Verify -->|No & REQUIRE_AUTH=false| Anon["req.user = null (dev mode)"]
  Attach --> FarmCheck{"canAccessFarm(farm, req.user)"}
  FarmCheck -->|ADMIN / AGRONOMIST / Owner| Allow["200 OK"]
  FarmCheck -->|Other FARMER| R403["403 Forbidden"]
```

---

# 53 – FINAL COMPLETE PROJECT AUDIT

**Audit Date:** 2026-11-28  
**Branch / Commit:** `migration/open-source-ai-iot` (from `3d1ab1f`)  

---

## A–J. Consolidated Inventory Summary
- **Capabilities:** 15 user-facing page components (17 registered frontend routes in `App.jsx`), 15+ components, 44 backend HTTP method/path combinations (across 38 unique paths; 4 security tiers), 10 PostgreSQL/Prisma models, 2 tracked migrations, 4 deterministic analytics engines, 6 AI agents + multi-turn multilingual chatbot, async `scrypt`+JWT+RBAC+Socket.IO auth, HTTP/MQTT/LoRaWAN IoT ingestion layer, virtual sensor simulator (11 scenarios), Docker Compose stack.
- **Bugs:** 17/18 baseline bugs fixed (`BUG-001`–`BUG-016`, `BUG-018`); `BUG-017` **VERIFIED** for auth/RBAC/rate-limiting/Socket.IO auth; major-version dependency upgrades are documented and deferred for system stability.
- **IBM Removal:** Zero active IBM runtime dependencies remain (**VERIFIED**).
- **Tests Executed:** `riskEngine.test.js` (14/14 PASS), `migrationRegression.test.mjs` (9/9 PASS), `aiProviderTest.mjs` (PASS historical live `qwen2.5:3b`), Live 6 Agents + Chat (`10/11` real LLM, `FarmerAlert(gu)` localized fallback), Live E2E (`15/15` PASS), Auth & RBAC API (`15/15` PASS), Database Backup & Restore into Temporary DB (`4/4` farms restored, temp DB dropped), `vite build` (PASS), Browser Audit (PASS).

## K–L. Known Limitations & Roadmap
Physical IoT hardware is deferred (hardware not procured; software firmware template and adapters provided); live Mosquitto MQTT broker is not running locally (`MQTT_ENABLED=false`); Docker Compose stack is implemented but host lacks `docker` CLI; frontend `/login` and `/register` UI is fully implemented and verified; local Ollama was offline during latest verification (transparent deterministic fallback verified in `en`/`hi`/`gu`); `qwen2.5:7b` is recommended for higher Gujarati/Hindi LLM fluency in production; dual-scope dependency audit reveals 3 high server + 2 moderate client production CVEs requiring major-version upgrades (deferred for prototype stability).

## M. Final Readiness Classification
| Dimension | Classification |
|---|---|
| Development Readiness | **VERIFIED — READY** |
| Software Functionality Readiness | **VERIFIED — READY** |
| AI Readiness | **PARTIAL — PILOT READY** (Historical live inference passed; deterministic fallback active and verified; `qwen2.5:7b` recommended for production `gu`/`hi`) |
| Security Readiness | **VERIFIED (Auth & RBAC) / PARTIAL (Major CVEs Deferred)** (auth, async `scrypt`, JWT, rate limits, and `canAccessFarm()` verified; major dependency upgrades deferred; `REQUIRE_AUTH=true` required in prod) |
| Deployment Readiness | **IMPLEMENTED / NOT VERIFIED** (Dockerfiles and compose stack ready, `docker` CLI absent on dev host) |
| IoT Readiness | **SOFTWARE TESTED / HARDWARE DEFERRED** (HTTP ingestion verified; LoRaWAN webhook software-tested; MQTT adapter implemented with broker unverified; physical hardware not procured) |
| Field Pilot Readiness | **PILOT READY (Software)** |
| Production Readiness | **NOT READY** (until Docker, HTTPS, `REQUIRE_AUTH=true`, major CVE upgrades, and physical field hardware are verified) |

---

# PHASE 6 TO PHASE 11 IMPLEMENTATION & FINAL AUDIT UPDATES

> **Updated:** 2026-11-28 | **Branch:** `migration/open-source-ai-iot`

---

## Phase 6 — Security, Authentication & Access Control

1. **Objective:** Secure multi-farmer, agronomist, and admin access across frontend, backend, Socket.IO, and IoT devices.
2. **Original Condition:** Backend `/api/auth/*` existed, but frontend lacked `/login`/`/register` UI, several farm-specific/analytics routes lacked `canAccessFarm()` checks, and `scryptSync` blocked the event loop.
3. **Changes Implemented:**
   - Migrated `hashPassword()` and `verifyPassword()` in `server/src/auth/authService.js` to asynchronous `util.promisify(crypto.scrypt)` with JWT `iss`/`aud` validation.
   - Enforced `authenticate()` + `canAccessFarm()` across `farm.routes.js` (`/readings`, `/health-summary`, `/advisories`, `/alerts`, `/agent-runs`, `PUT /api/alerts/:id/resolve`), `analytics.routes.js` (`/risk/explanation`, `/forecast`, `/decision-trace`, `/what-if`, `/map/risk`), `reading.routes.js` (`POST /api/readings`), and `iot.routes.js` (`/devices`, `/rotate-key`, `/revoke`, `/status`, `/calibrations`).
   - Added frontend `AuthContext.jsx` (HttpOnly cookie session restoration via `GET /api/auth/me`), `LoginPage.jsx`, `RegisterPage.jsx`, `ProtectedShell` redirect when `authRequired=true`, and sidebar user/role/logout controls in `client/src/App.jsx`.
4. **Tests & Verification:** `migrationRegression.test.mjs` (9/9 PASS including async `scrypt`), live E2E registration/login/session/RBAC (`403 Forbidden`), `client npm run build` PASS.
5. **Final Status:** **VERIFIED** (Software); `REQUIRE_AUTH` defaults to `false` in local `.env` and must be `true` with HTTPS in production.

---

## Phase 7 — Database Reliability, Data Integrity & Genuine Data Management

1. **Objective:** Preserve raw sensor provenance, track data quality, protect historical records via soft-archive, and verify automated backups/restores.
2. **Changes Implemented:**
   - Additive Prisma migration `20261128000002_data_quality_iot_calibration` adding `Farm.archivedAt`, `SalinityReading` provenance/quality columns (`ingestedAt`, `qualityStatus`, `validationFlags`, `calibrationRef`, `sequenceNumber`, `messageId`, `isTdsDerived`, `rawPayload`), and `DeviceCalibration`.
   - Protected `server/prisma/seed.js` against accidental resets (`ALLOW_SEED_RESET=true` required when farms exist).
   - Updated `DELETE /api/farms/:id` to soft-archive (`archivedAt`) farms that have historical readings.
   - Created `server/scripts/backup-db.mjs` and `server/scripts/restore-db.mjs` with retention policy, structured `backup.log`, and primary-DB overwrite protection.
3. **Tests & Verification:**
   - `npx prisma migrate status` -> `2 migrations found`, `Database schema is up to date!`.
   - Executed `node scripts/backup-db.mjs` -> created `salinity_shield_2026-11-28T13-40-14-833Z.dump` (`160,867` bytes).
   - Restored into separate test database `salinity_shield_restore_test` via `restore-db.mjs` -> **VERIFIED**, then dropped only the temporary test database.
4. **Final Status:** **VERIFIED**.

---

## Phase 8 — Real IoT Hardware Connectivity & Sensor Integration

1. **Objective:** Enable frictionless onboarding and authenticated ingestion for ESP32, MQTT, and LoRaWAN/ChirpStack devices through one common pipeline.
2. **Changes Implemented:**
   - Created `server/src/iot/sensorRegistry.js` (sensor specs, ECe/ECa/ECw method notes, `1.413` / `12.88 mS/cm` KCl & pH `4.01/7.00/10.01` calibration standards).
   - Upgraded `server/src/iot/iotService.js` to support v1.0 nested `measurements` and flat payloads, `PENDING -> ACTIVE -> OFFLINE/DISABLED/REVOKED` lifecycle, heartbeat tracking, calibration checks, key rotation, and `VALID | SUSPECT | INVALID | UNCALIBRATED | STALE | DUPLICATE` quality tagging.
   - Installed `mqtt` package (`server/package.json`) and hardened `mqttAdapter.js` with topic-to-deviceId authorization.
   - Created `server/src/iot/lorawanAdapter.js` (`POST /api/iot/lorawan/uplink`) for ChirpStack v4 webhooks with `fCnt` replay protection.
   - Created ESP32 firmware template in `firmware/esp32_salinity_node/esp32_salinity_node.ino` and `README.md`.
3. **Tests & Verification:** Live Phase 11 E2E verified device onboarding (`PENDING`), calibration, heartbeat (`ACTIVE`), v1.0 HTTP telemetry (`VALID`, `source=SENSOR`), `INVALID` preservation (`422`), LoRaWAN webhook (`201`), key rotation (`401` on old key), and revocation (`403`). Live Mosquitto broker & physical ESP32/LoRaWAN hardware remain **NOT VERIFIED**.
4. **Final Status:** **IMPLEMENTED & SOFTWARE-TESTED** (`Physical Hardware: NOT VERIFIED`).

---

## Phase 9 — Agricultural Accuracy, Risk Engine & AI Reliability

1. **Objective:** Ensure deterministic risk scoring excludes `INVALID` data, flags `UNCALIBRATED`/`STALE`/`SUSPECT` as `LOW_DATA_CONFIDENCE`, and isolates genuine sensor trends from simulator data.
2. **Changes Implemented:**
   - Upgraded `server/src/engine/riskEngine.js` with `INSUFFICIENT_DATA` / `LOW_DATA_CONFIDENCE` handling, `isTdsDerived` double-counting notice, and `provisionalRuleVersion: '2026.1-provisional'`.
   - Updated `readingPipeline.js` to store `INVALID` readings without computing risk/AI, and to exclude `SIMULATOR` readings from `SENSOR`/`MANUAL` trend history.
   - Updated `/api/farms/:id/forecast` in `analytics.routes.js` to exclude `SIMULATOR` and `INVALID` readings by default.
3. **Tests & Verification:** `riskEngine.test.js` (14/14 PASS), `migrationRegression.test.mjs` (9/9 PASS), Phase 11 E2E `INVALID` test (`422`, `riskAssessment: null`) PASS.
4. **Final Status:** **VERIFIED** (Deterministic Engine) / **PARTIAL** (`FarmerAlertAgent(gu)` fallback on `qwen2.5:3b`).

---

## Phase 10 — Frontend Integration, Real-Time Monitoring & Operational Experience

1. **Objective:** Surface genuine data provenance, device onboarding, and strict production fallback isolation in the React UI.
2. **Changes Implemented:**
   - Disabled silent static demo fallback in production (`if (import.meta.env.PROD) throw err` in `client/src/lib/api.js`).
   - Added `DataModeBadge` (`LIVE SENSOR DATA` | `MANUAL DATA` | `SIMULATOR DATA` | `DEMO DATA` | `MIXED DATA`) to `App.jsx` TopBar.
   - Created `client/src/pages/IotDevicesPage.jsx` (`/iot-devices`) for device registration, one-time API key provisioning, calibration logging, key rotation, and revocation.
   - Added `source` and `qualityStatus` badges to `FarmDetail.jsx` `Overview` tab.
3. **Tests & Verification:** `client npm run build` (`3.08s`, 0 CSS warnings) PASS; live browser verification on `/`, `/iot-devices`, `/login`, `/register`.
4. **Final Status:** **VERIFIED**.

---

## Phase 11 — Production Deployment, Monitoring & Final Verification

### Final Verification Matrix

| Area | Status | Evidence |
|---|---|---|
| Frontend authentication (`/login`, `/register`, session restore) | **VERIFIED** | `AuthContext.jsx` + browser check |
| Backend authentication (async `scrypt`, JWT, cookies) | **VERIFIED** | `migrationRegression.test.mjs` + E2E |
| Farm-level authorization (`canAccessFarm`, Socket.IO rooms) | **VERIFIED** | `verify_security.mjs` (`403`) + E2E |
| Database integrity & tracked migrations (2 migrations) | **VERIFIED** | `prisma migrate status` |
| Database backup & restore (`pg_dump` / `pg_restore`) | **VERIFIED** | `backup-db.mjs` + `restore-db.mjs` into `salinity_shield_restore_test` |
| HTTP IoT ingestion (`v1.0` contract, dedup, quality) | **VERIFIED** | `e2e_phase11.mjs` (11/11 PASS) |
| MQTT integration (`mqtt` v5 installed, topic auth) | **IMPLEMENTED / NOT VERIFIED** | Broker not running locally |
| LoRaWAN integration (ChirpStack webhook adapter) | **SOFTWARE TESTED / HW NOT VERIFIED** | `e2e_phase11.mjs` step 9 |
| Device onboarding & calibration workflow | **VERIFIED (Software)** | `/iot-devices` + `e2e_phase11.mjs` |
| Genuine sensor data (physical hardware) | **NOT VERIFIED** | No physical ESP32/probes attached |
| Simulator isolation | **VERIFIED** | `readingPipeline.js` + `analytics.routes.js` |
| Risk engine & data-quality gating | **VERIFIED** | `riskEngine.test.js` (14/14) + E2E |
| Six AI agents & multilingual (`en`, `hi`, `gu`) | **VERIFIED (`en`/`hi`) / PARTIAL (`gu`)** | Live `qwen2.5:3b` tests |
| Socket.IO authorized real-time updates | **VERIFIED** | `e2e_phase11.mjs` step 7 |
| Frontend production build & mobile responsiveness | **VERIFIED** | `vite build` (3.08s) + browser audit |
| Docker Compose & HTTPS | **IMPLEMENTED / NOT VERIFIED** | `docker` CLI absent on host |
| Dependency CVEs (`npm audit --omit=dev`) | **PARTIAL** | 3 high server (`fastify`, `find-my-way`, `zod`) + 2 moderate client (`react-router-dom`) — all require major-version upgrades (deferred for stability) |
| Simulator & Demo Environment (`/simulator`, `/api/demo/*`) | **VERIFIED** | 11 scenarios, Start/Pause/Resume/Stop/Reset, virtual `SIMULATOR` nodes (`SIM-BHAVNAGAR-01`, `SIM-JAMNAGAR-01`, `SIM-KUTCH-01`), safe scoped `POST /api/demo/reset` |
| AI Fallback Transparency (`/advisory`) | **VERIFIED** | Live `api.analytics.aiHealth()` badge (`LIVE LLM` vs `DETERMINISTIC FALLBACK`), `en`/`hi`/`gu` chat fallback verified |

---

## Safe System Improvements, Demo Readiness & Hardware-Ready Architecture (Final Verification)

### Summary of Improvements Added
1. **Simulator & Virtual Devices (`client/src/components/SensorSimulator.jsx`, `server/src/routes/demo.routes.js`, `server/src/routes/reading.routes.js`, `server/src/iot/sensorRegistry.js`):**
   - Added **Pause**, **Resume**, and **Reset Scenario** controls with single-timer guard (`clearTimer()` + `runningRef` / `pausedRef`) to prevent duplicate intervals.
   - Expanded simulator scenarios to **11 realistic modes** (`stable`, `gradual`, `moderate`, `severe`, `spike`, `abnormal` [`INVALID`], `offline`, `reconnect`, `low_battery`, `poor_signal` [`SUSPECT`], `recovery`).
   - Added `VIRTUAL_SIMULATOR` device type (`SIMULATOR` protocol) and auto-seeded 3 virtual nodes (`SIM-BHAVNAGAR-01`, `SIM-JAMNAGAR-01`, `SIM-KUTCH-01`) so demonstration farms have virtual devices ready without physical hardware.
2. **Safe Demo Environment & Guided Walkthrough (`client/src/pages/SimulatorPage.jsx`, `server/src/routes/demo.routes.js`):**
   - Added `POST /api/demo/reset` requiring `{ confirm: true }`, disabled in production unless `ALLOW_DEMO_RESET=true`, and strictly scoped to the 3 designated demo farms' `SIMULATOR` readings/alerts — **never** deleting real/manual/sensor farms or user accounts.
   - Added collapsible **Guided 12-Step Showcase & Funding Walkthrough** in `/simulator`.
3. **Device Management & AI Transparency (`client/src/pages/IotDevicesPage.jsx`, `client/src/pages/AIAdvisoryPage.jsx`):**
   - Clearly differentiated `VIRTUAL (SIMULATOR)` vs `PHYSICAL HARDWARE` devices and added mutation error/success feedback banners.
   - Replaced hardcoded `● ONLINE` badge on `/advisory` with live `api.analytics.aiHealth()` status (`● LIVE LLM` vs `◐ DETERMINISTIC FALLBACK (ollama offline)`).

### Final Project Readiness Assessment

1. **Project Objective:** Smart Salinity Ingress & Coastal Farmland Protection Advisor for Gujarat — **Funding / Showcase-Ready Software Prototype with Hardware-Ready Architecture**.
2. **Current Architecture:** React 18 + Vite + Tailwind + TanStack Query + Recharts + Leaflet + Socket.IO frontend; Node.js 24 + Fastify 4 + Prisma 5 + PostgreSQL 16 + Zod 3 backend; provider-independent AI abstraction (Ollama `qwen2.5:3b` + deterministic `en`/`hi`/`gu` fallback); unified HTTP/MQTT/LoRaWAN/Simulator telemetry pipeline.
3. **Completed & Verified Functionality:**
   - **Software Tested:** Risk engine (`14/14`), migration/auth/forecast/explainer regression (`9/9`), Phase 8/9 API & Demo Reset E2E (`15/15`), backup & restore into temporary DB (`salinity_shield_restore_test`), frontend `vite build` (`3.06s`), and live browser walkthrough (`0` console errors).
   - **Implemented (External Verification Pending):** MQTT adapter (`mqtt` v5 installed, live broker pending), ChirpStack LoRaWAN webhook (`SOFTWARE TESTED`, physical gateway pending), ESP32 firmware template (`Implemented`, physical hardware pending), Docker Compose (`Implemented`, `docker` CLI absent on host).
4. **Known Limitations:** Physical IoT hardware not procured; Ollama offline during final verification (`DETERMINISTIC FALLBACK` honestly displayed); Gujarati live LLM quality partial; `npm audit --omit=dev` shows 3 high server + 2 moderate client advisories requiring major-version upgrades.
5. **Hardware Readiness:** **Software Tested** (HTTP/MQTT/LoRaWAN pipeline, calibration, key rotation/revocation); **Pending** physical procurement & field testing.
6. **Production Readiness:** **Pending Ops** (requires `REQUIRE_AUTH=true`, HTTPS, production secrets, Docker host verification, and major CVE upgrade evaluation).
7. **Funding / Showcase Readiness:** **Software Tested & Verified** — repeatable 12-step showcase, 3 Gujarat sample farms, 3 virtual `SIMULATOR` nodes, 11 realistic scenarios, and safe scoped `POST /api/demo/reset`.
8. **Remaining Milestones:** Procure ESP32 + EC/pH/water-level sensors, test live Mosquitto & ChirpStack gateway, validate provisional agricultural thresholds (`2026.1-provisional`) with Gujarat agronomists, and execute production deployment hardening.

**Final Readiness Classification (2026-11-28 Historical Baseline — Superseded Below):** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE.**

---

# 2026-12-20 IMPLEMENTATION UPDATE RECORD (`main` Branch)

This section documents **every implemented change** added to **Salinity Shield AI** since the `2026-11-28` baseline, verified directly from the live codebase, Prisma schema/migrations, and automated test suites.

---

## A. Change Summary

Between `2026-11-28` and `2026-12-20`, Salinity Shield AI was upgraded from a passive monitoring & advisory prototype (`6` agents, `44` REST endpoints, `12` Prisma models, provisional thresholds) into a platform aligned with BIS IS 11624:2019 / ICAR-CSSRI / FAO guidance, pending expert validation, with closed-loop farm automation and decision-support (`7` agents, `63` REST endpoints, `18` Prisma models, `4` SQL migrations, and an offline-first PWA).

Key problems solved:
1. Replaced provisional thresholds (`2026.1-provisional`) with deterministic **BIS IS 11624:2019**, **ICAR-CSSRI**, and **FAO Maas-Hoffman** standards.
2. Added **Phase 0 Closed-Loop Actuation** (`AutonomousActionAgent` + `actionPolicyEngine.js`) with anti-false-trigger gating (`verifyForAutonomousActuation`) and hardware safety interlocks (`manualOverride`, pump-before-valve).
3. Added **Live INR (`₹`) Economics** (2026–27 GoI MSP), **Gujarat/Central Scheme Matcher**, **5 km Regional Saline Plume Early Warning**, **Soil Health Card OCR**, **PMFBY Audit PDF (SHA-256)**, **Weather Pre-Emption (Open-Meteo)**, **Predictive Sensor Maintenance**, **Voice-First Chat (EN/HI/GU)**, **Satellite NDSI/NDVI Overlay**, **Offline-First PWA Sync**, **Modular ML Pipeline**, **Supervisor Contradiction Detection**, **Agricultural Knowledge Base**, and **Expert Review Workflow**.

---

## B. Frontend Changes

* **Closed-Loop Digital Twin (`client/src/components/SensorSimulator.jsx`):**
  * Expanded scenarios from `11` to **`15`** by adding `dry_run` (Dry-Run Pump Fault), `tidal_surge` (Tidal Canal Surge +25%), `waterlogged` (Waterlogged Saline Soil), and `sodic_ph` (Sodic pH > 8.5).
  * Added **Autonomy Mode** selector (`ADVISORY_ONLY`, `APPROVE_TO_ACT`, `FULL_AUTO`), live **11-actuator** status grid with **Manual Override** toggles, **1-Tap Farmer Approve / Reject** banner on `action:approval_required`, closed-loop physical recovery feedback on simulated `soilEC` / `groundwaterEC` / `waterLevel`, and a collapsible **Custom Automation Rules** CRUD builder.
* **Dashboard Enhancements (`client/src/pages/Dashboard.jsx`):**
  * Added **Live Economic Impact (`₹`) Card** (crop loss prevented, potential loss, net reclamation benefit, ROI `%`).
  * Added **Regional Saline Plume Warning Banner** with interactive **Acknowledge** button.
  * Added **Predictive Sensor Maintenance & Calibration Widget** with **Mark Resolved** button.
  * Added **Download PMFBY Audit PDF** button.
* **Voice-First Multilingual Chat (`client/src/components/AIChatAdvisor.jsx`):**
  * Added browser `SpeechRecognition` (`gu-IN`, `hi-IN`, `en-IN`) Microphone button and `SpeechSynthesis` **Listen** button (gracefully hidden when unsupported).
  * Synchronized Suggested Questions with `localStorage['salinity-shield-lang']` and persistent DB clear race protection.
* **Heatmap Satellite Overlay (`client/src/pages/HeatmapPage.jsx`):**
  * Added **Satellite Layer** toggle (`Off` / `NDSI (Salinity)` / `NDVI (Crop Stress)`) supporting `VITE_SENTINEL_WMS_URL` with an explicit offline simulated zonal overlay fallback.
* **Soil Health Card OCR & Subsidy Matcher (`client/src/pages/FarmDetail.jsx`):**
  * Added **SHC & Subsidies** tab (`ShcAndSchemesPanel`) supporting image upload / lab text extraction (`POST /api/farms/:id/scan-shc`), 1-click reading application, and matched `PMKSY` / `i-Khedut` / `RKVY` / `PMFBY` cards.
* **Offline-First PWA (`client/vite.config.js`, `client/src/utils/offlineQueue.js`, `client/src/main.jsx`):**
  * Added `vite-plugin-pwa` (`^2.0.0`) with Workbox `NetworkFirst` `/api/` caching (`salinity-api-cache`), `localStorage['salinity-shield-offline-readings-v1']` queue, and automatic `window.addEventListener('online')` replay via `initOfflineQueueSync()`.
* **API Client (`client/src/lib/api.js`):**
  * Added `api.automation` helpers (`getActuators`, `setAutonomyMode`, `setOverride`, `approveAction`, `rejectAction`, `economics`, `schemes`, `plumeAlerts`, `sensorHealth`, `scanShc`, `auditPdfUrl`, `acknowledgePlumeAlert`, `resolveSensorHealthAlert`, `getAutomationRules`, `createAutomationRule`, `deleteAutomationRule`).

---

## C. Backend Changes

* **New Route Modules (`server/src/routes/automation.routes.js` & `v2.routes.js`, registered in `server/src/server.js`):**
  * `automation.routes.js`: `actuators`, `autonomy-mode`, `override`, `approve`/`reject`, `economics`, `schemes`, `plume-alerts` + `acknowledge`, `sensor-health` + `resolve`, `scan-shc`, `audit-report.pdf`, `rules` CRUD, `GET /api/knowledge`, `PUT /api/advisories/:id/review`.
  * `v2.routes.js`: `POST /api/v2/water-quality/assess`, `GET /api/v2/measurement-methodology`, `GET /api/v2/regional/interpolate`, `GET /api/v2/ml/status`, `GET /api/farms/:id/trials`, `POST /api/farms/:id/trials`.
  * Total REST endpoints increased from `44` to **`69`**.
* **New Services (`server/src/services/`):**
  * `weatherService.js`: Free Open-Meteo 24h precipitation & max-temp fetcher (`3.5s` timeout, 30-min cache, `OFFLINE_FALLBACK`).
  * `shcScannerService.js`: `tesseract.js` (`^7.0.0`) OCR + deterministic `parseSoilHealthCardText()` regex extractor persisted to `SoilHealthCardScan`.
  * `auditReportService.js`: `pdfkit` (`^0.15.0`) PMFBY Audit PDF generator with `SHA-256` tamper-evident digest.
* **Pipeline & Realtime (`server/src/pipeline/readingPipeline.js`):**
  * Added `haversineKm()` and `checkAndBroadcastPlumeAlerts()` (`<= 5.0 km`, `plume:warning`), `DrainageSaltLog` persistence, and `evaluateSensorHealth()` persistence.
  * Total Socket.IO events expanded to **`18`**.

---

## D. Database Changes (`server/prisma/schema.prisma`, `seed.js`, `migrations/`)

* **Tracked Migrations Added:**
  * `20261220000001_add_autonomous_actuation_and_standards/migration.sql`
  * `20261220000002_full_closed_loop_upgrade/migration.sql`
  * `20261220000003_v2_field_trial_model/migration.sql`
* **Extended Existing Models:**
  * `Farm`: added `autonomyMode` (`ADVISORY_ONLY`), `soilTexture` (`MODERATE`), `season` (`RABI`), `pondCapacityLiters` (`50000`), `pondLevelPercent` (`65`), `pondEC` (`0.8`).
  * `SalinityReading`: added optional `zoneId`, `flowRateLpm`, `pumpCurrentAmps`, `linePressureBar`, `nitrogen`, `phosphorus`, `potassium`, `sar`, `rsc`, `chloride`, `sumpWaterLevelM`, `sumpEC`, `drainedVolumeLiters`.
* **New Models (Total Prisma Models = `19`):**
  * `FieldZone`, `Actuator` (11 hardware types, `blendRatioFresh`, `manualOverride`), `AutomationRule`, `ActionExecution` (`defenseStage`, `approvalStatus`, `commandPayload`), `DrainageSaltLog`, `RegionalPlumeAlert`, `SoilHealthCardScan`, `SensorMaintenanceAlert`, `FieldTrial`.
* **Seed Update (`server/prisma/seed.js`):**
  * Added 4th Gujarat farm **`Bhavnagar Inland Neighbor — D`** (`21.7820, 72.1680`, ~2.5 km from `Coastal Farm — Bhavnagar A`) plus 3 `FieldZone`s and 11 `Actuator`s per farm.

---

## E. AI and ML Changes

* **Modular ML Pipeline (`server/src/ml/mlPipeline.js`) — Traditional / Statistical ML (Separate from Deterministic Baseline):**
  * **Preprocessing:** `buildMlDataset()` + `preprocessDataset()` performs missing-value auditing (never inventing values), IQR outlier flagging, duplicate removal, and chronological `70/15/15` train/validation/test splitting (zero data leakage).
  * **Training & Inference:** `trainBaselineModels()` (multivariate OLS next-step `soilEC` regressor + quantile risk classifier) and `trainBaggedStumpEnsemble()` (V2.0 Random-Forest-style bagged decision stumps); `predictWithModel()` / `predictWithEnsemble()`, `detectSensorAnomalies()`, and `evaluateModelDrift()`.
  * **Evaluation:** `evaluateRegression()` (`MAE`, `RMSE`, `R2`) and `evaluateClassification()` (`accuracy`, `macroF1`, `perClass`, `confusionMatrix`).
  * **Status:** Verified on synthetic data (`CANDIDATE_NOT_DEPLOYED`); real labeled Gujarat datasets are required before production activation. Deterministic `riskEngine.js` remains the active safety baseline.
* **Agricultural Knowledge Base (`server/src/knowledge/agriKnowledgeBase.js`):**
  * 5 cited records (`BIS IS 11624:2019`, `ICAR-CSSRI` Saline, `ICAR-CSSRI` Sodic/Saline-Sodic, `FAO 29 Maas-Hoffman`, `USDA/ICAR ECa vs ECe`) with `expertReviewRequired` flags.
* **Generative AI / Multi-Agent (`server/src/ai/`):**
  * Retained `OllamaProvider` (`qwen2.5:3b`) + `MockAIProvider` (IBM watsonx/Granite remains deprecated/removed from active execution).
  * Added 7th agent `AutonomousActionAgent` (Phase 0) + `detectAgentContradictions()` in `orchestrator.js`.

---

## F. Salinity Risk Assessment Changes

* **`server/src/engine/riskEngine.js` (`STANDARD_VERSION = 'BIS-IS-11624-2019+ICAR-CSSRI'`):**
  * Weighted score: $\text{riskScore} = \min(100, \text{round}(0.45 S_{\text{soilEC}} + 0.35 S_{\text{gwEC}} + 0.20 S_{\text{tds}}) + \Delta_{\text{waterTable}} + \Delta_{\text{fineTexture}})$.
  * **BIS Note (a):** `gwEC >= 4.0` -> `BIS_RABI_ONLY_RESTRICTION` + `SUMMER`/`KHARIF` escalation to `>= HIGH`.
  * **BIS Note (b):** `waterLevel <= 1.5 m` -> `+10` (`BIS_SHALLOW_WATER_TABLE_PENALTY`).
  * **BIS Fine Texture:** `soilTexture === 'FINE'` with `gwEC > 2.25` or `rsc > 2.5` -> `+5` (`BIS_FINE_TEXTURE_TIGHTENED_LIMIT`).
  * **ICAR-CSSRI:** `classifySoilICAR()` (`NORMAL`, `SALINE`, `SODIC`, `SALINE_SODIC`).
  * **FAO Maas-Hoffman:** `calculateCropYieldLoss()` for 8 Gujarat crops.
* **`server/src/engine/riskExplainer.js`:** Added `bisPenaltyTotal` and additive factor entries for active BIS penalties so `factors` reconcile with `riskScore`.
* **`server/src/engine/actionPolicyEngine.js`:** 3-Stage Defense (`SAFETY_FAULT` -> `CONTAIN` -> `EVACUATE` -> `RECOVER` -> `PREEMPT`), 7-Condition Matrix, custom `AutomationRule` evaluation, Leaching Requirement $LR$, Conjunctive Blending $f_{\text{fresh}}$, and `saltRemovedKg`.
* **`server/src/engine/forecastEngine.js` & `whatIfEngine.js`:** Timestamp-delta OLS regression + EWMA ($\alpha = 0.35$) surge detection + `LR` + `icarReclamationMethod`.
* **`server/src/engine/economicsEngine.js` & `schemeMatcherEngine.js`:** Official 2026–27 GoI MSP INR ROI + `PMKSY` / `i-Khedut` / `RKVY` / `PMFBY` matching.

---

## G. AI Agent Changes

* **Phase 0 `AutonomousActionAgent` (`server/src/ai/agents/autonomousActionAgent.js`):** Explains deterministic `actionPolicyEngine.js` proposals in `en`/`hi`/`gu` (`AGENT_OUTPUT_SCHEMAS.AutonomousActionAgent`), dispatches `FULL_AUTO` only when `verifyForAutonomousActuation()` passes, and emits `action:approval_required` in `APPROVE_TO_ACT` or downgraded mode.
* **Supervisor Contradiction Detection (`detectAgentContradictions` in `orchestrator.js`):** Detects `CROP_VS_IRRIGATION_CONFLICT` and `CROP_VS_RECLAMATION_CONFLICT` and attaches `contradictions[]` to `HEALTH_SUMMARY` without arbitrarily overriding either agent.

---

## H. IoT and Hardware Changes

* **Anti-False-Trigger (`verifyForAutonomousActuation` in `iotService.js`):** *Implemented and tested in software* — checks `VALID` quality, calibration expiry, `TDS/EC` ratio `[500, 800]`, 6-reading flatline, and 2-of-2 spike confirmation.
* **Predictive Sensor Health (`evaluateSensorHealth` in `iotService.js`):** *Implemented and tested in software* — flags `BATTERY_LOW`, `RSSI_WEAK`, `TDS_EC_DRIFT`, `FLATLINE`, `CALIBRATION_DUE`.
* **Bi-Directional MQTT (`mqttAdapter.js`):** *Implemented in software, live broker not tested* — signs `/command` with dedicated `MQTT_COMMAND_SECRET` (`HMAC-SHA256`, QoS 1, `ttlSeconds: 120`) and handles `/ack`.
* **ESP32 Firmware (`firmware/esp32_salinity_node/esp32_salinity_node.ino`):** *Designed / Template, NOT physically connected or tested* — added `PUMP_RELAY_PIN=26`, `INTAKE_VALVE_PIN=27`, `SSD_SUMP_RELAY_PIN=25`, `FLOW_METER_PIN=34`, `MANUAL_OVERRIDE_SW_PIN=35`, 60s offline salinity cut-off, and 15s dry-run cut-off.

---

## I. Security and Reliability Changes

* Separated `MQTT_COMMAND_SECRET` from `JWT_SECRET` in `mqttAdapter.js` and `server/.env.example` (production throws explicit config error if `MQTT_COMMAND_SECRET` is missing).
* Added `X-Audit-SHA256` tamper-evident digest on PMFBY PDF exports (`auditReportService.js`).
* Enforced `authenticate()` + `canAccessFarm()` on all new automation, plume, sensor-health, SHC, PDF, and rule endpoints; restricted `PUT /api/advisories/:id/review` to `AGRONOMIST`/`ADMIN`.
* Unresolved items: `rateLimiter.js` and `insightService.js` caches remain single-process in-memory maps; `REQUIRE_AUTH=false` in local dev `.env`; physical field hardware & live Docker deployment remain unverified.

---

## J. Testing and Validation (Verified Live on `2026-12-20`)

| Suite / Build Command | Result | Scope & Notes |
|---|---|---|
| `cd server && npm run test:risk` | **21 passed, 0 failed** | `riskEngine.js` (BIS C1–C4, Note a/b, `soilTexture: FINE`, ICAR, FAO) + `riskExplainer.js` BIS reconciliation |
| `cd server && npm run test:migration` | **9 passed, 0 failed** | AI config, prompts, 6 agents, `BUG-002`, `ChatAdvisor`, `scrypt`+JWT, IoT, `BUG-014`, `BUG-015` |
| `cd server && npm run test:insight` | **7 passed, 0 failed** | Dashboard `InsightService` categories & `en`/`hi`/`gu` |
| `cd server && npm run test:advisor` | **32 passed, 0 failed** | Domain classifier, injection defense, Ollama error handling *(live Ollama skipped offline)* |
| `cd server && npm run test:automation` | **12 passed, 0 failed** | Sequencing, interlocks, anti-false-trigger, `AutonomousActionAgent` 3 modes |
| `cd server && node src/tests/fullAutomation.test.mjs` | **14 passed, 0 failed** | 7-Condition Matrix, Weather Pre-Emption, Sensor Health, 5 km Plume, 2026–27 MSP, Custom `AutomationRule`, Schemes, SHC Parser, PDF SHA-256 |
| `cd server && node src/tests/mlAndSupervisor.test.mjs` | **5 passed, 0 failed** | ML dataset, leakage-free split, baseline training/eval/rollback, `detectAgentContradictions`, `AGRI_KNOWLEDGE_BASE` |
| `cd server && node src/tests/v2Engines.test.mjs` | **5 passed, 0 failed** | `measurementMethodology.js` (`ECa` vs `ECe`, 25°C), `waterQualityEngine.js` (SAR/RSC), `geospatialEngine.js` (IDW), ML V2 (Ensemble/Anomaly/Drift), `emergencyStop` |
| `cd client && npm run build` | **Passed** | Vite v5.4.21 (`2,487` modules) + `vite-plugin-pwa` v2.0.0 (`dist/sw.js` generated) |

**Total Automated Backend Assertions Passed:** **105 / 105 (100%)**.

---

## Implementation Change History

| No. | Date | Module | Previous Implementation | New Implementation | Reason for Change | Files Modified | Status |
|---|---|---|---|---|---|---|---|
| 1 | Not recorded (`2026-11-28` audit) | AI Provider Layer | IBM watsonx.ai / Granite runtime | Provider-independent `OllamaProvider` (`qwen2.5:3b`) + `MockAIProvider` | Remove proprietary IBM lock-in & enable local inference | `server/src/ai/providers/*`, `aiService.js` | Implemented and Tested |
| 2 | 2026-12-20 | Database Schema & Seed | 12 Prisma models, 3 farms | 18 Prisma models (`FieldZone`, `Actuator`, `AutomationRule`, `ActionExecution`, `DrainageSaltLog`, `RegionalPlumeAlert`, `SoilHealthCardScan`, `SensorMaintenanceAlert`) + 4th neighbor farm | Support closed-loop actuation, 5 km plume demo, SHC & sensor health | `server/prisma/schema.prisma`, `seed.js`, 2 migrations | Implemented and Tested |
| 3 | 2026-12-20 | Agronomic Risk & Explainer | Provisional `2026.1-provisional` thresholds | `BIS IS 11624:2019` (C1–C4, Note a/b, `soilTexture: FINE`), `ICAR-CSSRI` 4-class, FAO Maas-Hoffman, reconciled `bisPenaltyTotal` | Align with Indian Govt agronomic standards & exact score breakdown | `server/src/engine/riskEngine.js`, `riskExplainer.js`, `readingPipeline.js` | Implemented and Tested |
| 4 | 2026-12-20 | Autonomous Policy & Phase 0 | Advisory-only 6-agent orchestrator | `actionPolicyEngine.js` (3-stage defense, 7-condition matrix, `AutomationRule`s, interlocks) + `AutonomousActionAgent` Phase 0 | Enable safe deterministic closed-loop pump/valve/leaching/blending control | `actionPolicyEngine.js`, `autonomousActionAgent.js`, `orchestrator.js`, `automation.routes.js` | Implemented and Tested |
| 5 | 2026-12-20 | Economics, Schemes, SHC & PDF | Not present | 2026–27 MSP `economicsEngine.js`, `schemeMatcherEngine.js`, `shcScannerService.js` (Tesseract.js), `auditReportService.js` (PDFKit + SHA-256) | Provide INR ROI, subsidy matching, lab OCR, and PMFBY audit proof | `economicsEngine.js`, `schemeMatcherEngine.js`, `shcScannerService.js`, `auditReportService.js` | Implemented and Tested |
| 6 | 2026-12-20 | IoT Safety, MQTT & Firmware | Basic HTTP/MQTT ingestion | `verifyForAutonomousActuation`, `evaluateSensorHealth`, `MQTT_COMMAND_SECRET` HMAC `/command` + `/ack`, ESP32 dry-run & offline fail-safes | Prevent false triggers, monitor probe health & secure actuation | `iotService.js`, `mqttAdapter.js`, `esp32_salinity_node.ino`, `.env.example` | Implemented (Software Tested) / Template (HW) |
| 7 | 2026-12-20 | Regional Plume & Weather | Isolated farm assessments | 5 km Haversine `RegionalPlumeAlert` (`plume:warning`) + Open-Meteo `weatherService.js` pre-emption | Early neighbor warning & rain/tide/heat pre-emption | `readingPipeline.js`, `weatherService.js`, `Dashboard.jsx` | Implemented and Tested |
| 8 | 2026-12-20 | Frontend Twin, Voice, Satellite & PWA | Static simulator, text-only chat, online-only | Closed-Loop Digital Twin (`15` scenarios, `11` actuators, custom rules), Web Speech STT/TTS, NDSI/NDVI overlay, `vite-plugin-pwa` + `offlineQueue.js` | Interactive demo, voice accessibility & offline rural resilience | `SensorSimulator.jsx`, `AIChatAdvisor.jsx`, `HeatmapPage.jsx`, `FarmDetail.jsx`, `Dashboard.jsx`, `vite.config.js`, `offlineQueue.js` | Implemented and Tested |
| 9 | 2026-12-20 | ML Pipeline, Knowledge Base & Supervisor | No ML training module, no KB, no contradiction check | `mlPipeline.js`, `agriKnowledgeBase.js`, `detectAgentContradictions()`, `PUT /api/advisories/:id/review` | Scientific transparency, conflict surfacing, expert review & ML readiness | `mlPipeline.js`, `agriKnowledgeBase.js`, `orchestrator.js`, `automation.routes.js` | Implemented and Tested |
| 10 | 2026-12-20 | V2.0 Scientific, Water Quality, Geospatial & Field Trial | No `ECa`/`ECe` distinction, no SAR/RSC calculator, proximity-only regional alert, no `FieldTrial` model, no `emergencyStop` | `measurementMethodology.js`, `waterQualityEngine.js`, `geospatialEngine.js` (IDW), `FieldTrial` model + `v2.routes.js`, ML V2 ensemble/anomaly/drift, `emergencyStop` in `actionPolicyEngine.js` | Scientific method rigor, ionic water indices, IDW uncertainty, pilot trial readiness & fail-safe stop | `measurementMethodology.js`, `waterQualityEngine.js`, `geospatialEngine.js`, `mlPipeline.js`, `actionPolicyEngine.js`, `schema.prisma`, `v2.routes.js`, `server.js` | Implemented and Tested |

---

## Feature Implementation Status

| Feature | Status | Evidence | Remaining Work |
|---|---|---|---|
| **Salinity Risk Engine** | `IMPLEMENTED AND TESTED` | `riskEngine.js`, `riskExplainer.js` (`test:risk` **21/21**) | `ECa`-to-`ECe` field calibration (`REQUIRES VALIDATION`) |
| **Agricultural Standards** | `IMPLEMENTED AND TESTED` | `BIS IS 11624:2019`, `ICAR-CSSRI`, `FAO 29`, `agriKnowledgeBase.js` | Agronomist field sign-off (`REQUIRES VALIDATION`) |
| **Water Quality** | `IMPLEMENTED AND TESTED` | `waterQualityEngine.js` (`computeSAR`, `computeRSC`, `v2Engines.test.mjs`) | Lab ion inputs (`Na, Ca, Mg, CO3, HCO3`) from field samples |
| **ML Pipeline** | `EXPERIMENTAL` | `mlPipeline.js` (OLS, Quantile, Bagged Ensemble, Drift, Anomaly; `10/10` synthetic tests) | Real labeled Gujarat datasets; XGBoost/Isolation Forest/LSTM `NOT IMPLEMENTED` |
| **Forecasting** | `IMPLEMENTED AND TESTED` | `forecastEngine.js` (Timestamp-delta OLS + EWMA $\alpha=0.35$) | Multi-season backtesting on real field series |
| **AI Agents** | `IMPLEMENTED AND TESTED` | 7 agents (`AutonomousActionAgent` + 6 specialists), `detectAgentContradictions`, `ChatAdvisor`, `InsightService` | Live Ollama `qwen2.5:3b` Gujarati phrasing tuning |
| **Regional Intelligence** | `IMPLEMENTED AND TESTED` | 5 km Haversine `RegionalPlumeAlert` + 25 km IDW (`geospatialEngine.js`) | Kriging & measured groundwater flow vectors `NOT IMPLEMENTED` |
| **Satellite Integration** | `SIMULATED` | `HeatmapPage.jsx` NDSI/NDVI toggle (`VITE_SENTINEL_WMS_URL` optional) | Live Sentinel-2 WMS configuration & field ground-truthing |
| **Weather Integration** | `IMPLEMENTED AND TESTED` | `weatherService.js` (Open-Meteo 24h rain/temp + 30m cache + offline fallback) | Tide gauge API not connected (`NOT IMPLEMENTED`) |
| **Digital Twin** | `SIMULATED` | `SensorSimulator.jsx` (`15` scenarios, `11` actuators, custom rules, recovery curves) | Calibrated physical hydraulic parameters (`REQUIRES VALIDATION`) |
| **IoT** | `PARTIALLY IMPLEMENTED` | `iotService.js`, `sensorRegistry.js`, `lorawanAdapter.js` (HTTP/SW tested) | Physical ESP32 & RS485 probes not connected |
| **MQTT** | `PARTIALLY IMPLEMENTED` | `mqttAdapter.js` (`MQTT_COMMAND_SECRET` HMAC `/command` + `/ack`, QoS 1) | Live Mosquitto broker integration test pending |
| **ESP32 Firmware** | `PARTIALLY IMPLEMENTED` | `esp32_salinity_node.ino` (60s offline & 15s dry-run fail-safes; template only) | Hardware-in-the-loop & field deployment |
| **Automation Safety** | `IMPLEMENTED AND TESTED` | `actionPolicyEngine.js` (`emergencyStop`, `manualOverride`, pump-before-valve, `verifyForAutonomousActuation`) | Physical relay/solenoid HIL verification |
| **Field Trial** | `IMPLEMENTED` | `FieldTrial` Prisma model + `GET/POST /api/farms/:id/trials` | Real pilot trial data collection pending |
| **Security** | `IMPLEMENTED AND TESTED` | `scrypt`, HS256 JWT, `canAccessFarm`, `rateLimiter.js`, `MQTT_COMMAND_SECRET`, `X-Audit-SHA256` | Major-version dependency CVE upgrades & Redis rate limiter |
| **PWA** | `IMPLEMENTED AND TESTED` | `vite-plugin-pwa` (`dist/sw.js`), `offlineQueue.js` (`localStorage` sync) | Multi-device background sync quota testing |

---

## K. V2.0 Mathematical Reference & ML Algorithm Status

1. **Measurement Temperature Compensation (`server/src/engine/measurementMethodology.js`):**
   $$EC_{25} = \frac{EC_{\text{raw}}}{1 + 0.02 \cdot (T - 25)}$$
   where $EC_{\text{raw}}$ is raw electrical conductivity (`dS/m`) and $T$ is sample temperature (`°C`). `ECe`, `EC1`, `EC2_5`, and `ECa` are explicitly tracked and never silently converted using a universal constant.
2. **Sodium Adsorption Ratio & Residual Sodium Carbonate (`server/src/engine/waterQualityEngine.js`):**
   $$\text{SAR} = \frac{\text{Na}^+}{\sqrt{\frac{\text{Ca}^{2+} + \text{Mg}^{2+}}{2}}}, \qquad \text{RSC} = (\text{CO}_3^{2-} + \text{HCO}_3^-) - (\text{Ca}^{2+} + \text{Mg}^{2+})$$
   All ion concentrations are in `meq/L`. Missing any required ion returns `null` (never fabricated) and populates `missingLabParameters`.
3. **Geospatial IDW Interpolation (`server/src/engine/geospatialEngine.js`):**
   $$\hat{z}(x_0) = \frac{\sum_{i=1}^k w_i z_i}{\sum_{i=1}^k w_i}, \qquad w_i = \frac{1}{\max(0.05,\ d_i)^p}$$
   where $d_i$ is Haversine distance (`km`, $d_i \le 25\text{ km}$) and $p = 2$. Outputs carry `isEstimated: true` and `uncertaintyNote`. **Kriging:** `NOT IMPLEMENTED`.
4. **ML Algorithm Status (`server/src/ml/mlPipeline.js`):**
   * `IMPLEMENTED AND TESTED` *(Synthetic)*: Chronological 70/15/15 split, IQR outlier flagging, OLS Next-Step `soilEC` Regressor, Quantile Risk Classifier, `MAE`/`RMSE`/`R2`/`Accuracy`/`F1`/Confusion Matrix.
   * `EXPERIMENTAL` *(Synthetic)*: bagged decision stumps (experimental) (`trainBaggedStumpEnsemble`), Z-score/Jump Sensor Anomaly Detector (`detectSensorAnomalies`), Model Drift Monitor (`evaluateModelDrift`).
   * `NOT IMPLEMENTED`: `XGBoost`, `Isolation Forest` library, `LSTM` / Deep Learning.

---

## L. Current Backend API & Prisma Summary (69 Endpoints · 19 Models)

* **19 Prisma Models (`server/prisma/schema.prisma`, 5 Migrations):** `User`, `Farm`, `SalinityReading`, `RiskAssessment`, `AgentRun`, `Advisory`, `Alert`, `ChatMessage`, `IotDevice`, `DeviceCalibration`, `FieldZone`, `Actuator`, `AutomationRule`, `ActionExecution`, `DrainageSaltLog`, `RegionalPlumeAlert`, `SoilHealthCardScan`, `SensorMaintenanceAlert`, `FieldTrial`.
* **25 New Endpoints Added Since `2026-11-28` (`44` -> `69` Total):**
  * `automation.routes.js` (19 routes): `GET /api/farms/:id/actuators`, `PUT /api/farms/:id/autonomy-mode`, `PUT /api/actuators/:id/override`, `POST /api/actions/:executionId/approve`, `POST /api/actions/:executionId/reject`, `GET /api/farms/:id/economics`, `GET /api/farms/:id/schemes`, `GET /api/farms/:id/plume-alerts`, `PUT /api/plume-alerts/:id/acknowledge`, `GET /api/farms/:id/sensor-health`, `PUT /api/sensor-health/:id/resolve`, `POST /api/farms/:id/scan-shc`, `GET /api/farms/:id/audit-report.pdf`, `GET/POST/DELETE /api/farms/:id/rules(/:ruleId)`, `GET /api/knowledge`, `PUT /api/advisories/:id/review`.
  * `v2.routes.js` (6 routes): `POST /api/v2/water-quality/assess`, `GET /api/v2/measurement-methodology`, `GET /api/v2/regional/interpolate`, `GET /api/v2/ml/status`, `GET /api/farms/:id/trials`, `POST /api/farms/:id/trials`.

---

## M. Architecture & Workflow Diagrams (11 Source-Verified Mermaid Diagrams)

### M.1 Complete System Architecture
```mermaid
flowchart LR
  IoT["ESP32 / LoRaWAN / MQTT / Simulator"] --> Ingest["Ingestion & Quality Gate"]
  Manual["Manual / SHC OCR / Offline PWA Queue"] --> Ingest
  Ingest --> Eng["Deterministic Engines (BIS + ICAR + FAO + SAR/RSC + Policy + MSP)"]
  Eng --> P0["Phase 0: AutonomousActionAgent"]
  Eng --> P13["Phases 1-3: 6 Specialist Agents"]
  P0 --> Down["MQTT Signed /command + Socket.IO"]
  P13 --> DB["PostgreSQL 16 (Prisma - 19 Models)"]
  P0 --> DB
  DB --> UI["React 18 + TanStack Query + Leaflet + PWA"]
```

### M.2 Frontend & Backend Architecture
```mermaid
flowchart TD
  Client["React 18 SPA + PWA (15 Pages, TanStack Query, Socket.IO Client)"] --> Proxy["Vite Proxy / Nginx"]
  Proxy --> API["Fastify 4 REST API (69 Endpoints) + Socket.IO (18 Events)"]
  API --> Auth["scrypt + HS256 JWT + canAccessFarm RBAC + Rate Limiter"]
  API --> Pipe["readingPipeline + orchestrator + 7 Engines + ML + Services"]
  Pipe --> PG["PostgreSQL 16 + Prisma 5"]
```

### M.3 AI / ML Pipeline
```mermaid
flowchart LR
  Raw["SalinityReading Rows"] --> Build["buildMlDataset() (Excludes INVALID, Sorts Chronologically)"]
  Build --> Prep["preprocessDataset() (Deduplicate + IQR Outliers + 70/15/15 Split)"]
  Prep --> Train["trainBaselineModels() & trainBaggedStumpEnsemble()"]
  Train --> Eval["evaluateRegression (MAE/RMSE/R2) & evaluateClassification (F1/Matrix)"]
  Eval --> Drift["evaluateModelDrift() + rollbackModelArtifact()"]
```

### M.4 Salinity Risk Calculation Workflow
```mermaid
flowchart LR
  In["Sensor/Data Input"] --> Val["Validation & Quality Gate"]
  Val --> Method["Measurement Method (ECe/ECa/EC1 + 25C)"]
  Method --> Risk["Risk Calc (0.45*Soil + 0.35*GW + 0.20*TDS + BIS Penalties)"]
  Risk --> Class["LOW / MEDIUM / HIGH / CRITICAL + ICAR + FAO"]
  Class --> Exp["riskExplainer.js (bisPenaltyTotal)"]
  Exp --> Adv["7-Agent Advisory (EN/HI/GU)"]
  Adv --> Dash["Dashboard Real-Time Update"]
```

### M.5 AI Agent Interaction
```mermaid
sequenceDiagram
  participant Pipe as readingPipeline
  participant Orch as orchestrator
  participant P0 as Phase 0: AutonomousActionAgent
  participant P1 as Phase 1: 4 Specialist Agents
  participant P2 as Phase 2: FarmerAlertAgent
  participant P3 as Phase 3: CoastalFarmlandHealthAgent
  Pipe->>Orch: orchestrate(farm, reading, riskResult)
  Orch->>P0: evaluateAutonomousActions + verifyForAutonomousActuation
  Orch->>P1: Monitoring, Crop, Irrigation, LandReclamation
  Orch->>P2: FarmerAlertAgent (EN/HI/GU)
  Orch->>Orch: detectAgentContradictions()
  Orch->>P3: CoastalFarmlandHealthAgent (HEALTH_SUMMARY + contradictions)
```

### M.6 Regional Intelligence Workflow
```mermaid
flowchart TD
  Up["Upstream Farm gwEC >= 4.0 or >20% Rapid Surge"] --> Hav["Haversine <= 5.0 km"]
  Hav --> Plume["RegionalPlumeAlert (plume:warning -> Acknowledge)"]
  Query["Target Coordinates (lat, lng)"] --> IDW["interpolateRegionalSalinity() (IDW <= 25 km, isEstimated: true)"]
```

### M.7 Satellite & Weather Data Flow
```mermaid
flowchart LR
  Weather["Open-Meteo 24h API (30m cache / OFFLINE_FALLBACK)"] --> Policy["actionPolicyEngine PREEMPT Rules"]
  Sat["VITE_SENTINEL_WMS_URL or Simulated Offline Overlay"] --> Map["HeatmapPage.jsx (NDSI / NDVI Toggle)"]
```

### M.8 IoT Data Flow
```mermaid
flowchart LR
  Sensor["Soil/GW EC, TDS, pH, Flow Probes"] --> ESP["ESP32 Node (12-Slot Ring Buffer)"]
  ESP --> Trans["HTTP / MQTT / LoRaWAN"]
  Trans --> Back["Fastify Backend + iotService"]
  Back --> DB["PostgreSQL (SalinityReading)"]
  DB --> Engine["riskEngine + actionPolicyEngine"]
  Engine --> Dash["Dashboard + Socket.IO"]
```

### M.9 Automation Safety Workflow
```mermaid
flowchart LR
  Cmd["Candidate Command"] --> EStop{"emergencyStop?"}
  EStop -- "Yes" --> Halt["Immediate Pump OFF / Valve CLOSED"]
  EStop -- "No" --> Gate{"verifyForAutonomousActuation PASS?"}
  Gate -- "No" --> Approve["Downgrade to APPROVE_TO_ACT"]
  Gate -- "Yes" --> Int{"manualOverride or Valve-Before-Pump?"}
  Int -- "Yes" --> BI["BLOCKED_INTERLOCK"]
  Int -- "No" --> Exec["MQTT_COMMAND_SECRET HMAC /command -> /ack"]
```

### M.10 Database Relationships (19 Prisma Models)
```mermaid
erDiagram
  User ||--o{ Farm : owns
  Farm ||--o{ SalinityReading : records
  Farm ||--o{ RiskAssessment : has
  Farm ||--o{ FieldZone : divides
  Farm ||--o{ Actuator : controls
  Farm ||--o{ AutomationRule : configures
  Farm ||--o{ ActionExecution : logs
  Farm ||--o{ DrainageSaltLog : tracks
  Farm ||--o{ RegionalPlumeAlert : alerts
  Farm ||--o{ SoilHealthCardScan : scans
  Farm ||--o{ SensorMaintenanceAlert : monitors
  Farm ||--o{ FieldTrial : runs
```

### M.11 Farmer Advisory Workflow
```mermaid
flowchart LR
  Farmer["Farmer (Voice STT or Text EN/HI/GU)"] --> Gate["domainClassifier.js (Farm-Only + Injection Guard)"]
  Gate --> LLM["Ollama qwen2.5:3b / Deterministic Fallback"]
  LLM --> Reply["Localized Advisory + TTS Listen"]
  Adv["Stored Advisory"] --> Expert["AGRONOMIST/ADMIN PUT /api/advisories/:id/review"]
```

**Final Readiness Classification (2026-12-20 Snapshot — Superseded Below):** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE.**

---

# 2026-12-21 HARDENING UPDATE (Phases 1–7)

This section records the 7-phase security, safety, CI/CD, agronomic validation, AI RAG/eval, farmer notification/i18n, and frontend hygiene hardening pass verified against `scripts/count-stats.mjs` and the live test suite.

## 1. Verified Repository Metrics (`node scripts/count-stats.mjs`)

| Metric | Verified Count |
|---|---|
| Fastify REST Routes | `77` |
| Prisma Models (`server/prisma/schema.prisma`) | `23` |
| Tracked Prisma Migrations | `9` |
| AI Agent Modules (`server/src/ai/agents/`) | `8` (6 core specialists + `ChatAdvisor` + `AutonomousActionAgent`) |
| Unique Socket.IO Events | `16` |
| Frontend Pages (`client/src/pages/`) | `15` |
| Client React Router Routes | `17` |
| Server Test Files (`server/src/tests/`) | `14` |

## 2. Summary of Hardening Phases (1–7)

- **Phase 1 — Security Hardening:** `REQUIRE_AUTH` defaults to `true` (disabled only when `NODE_ENV=development` and `REQUIRE_AUTH=false`); `POST /api/demo/reset` restricted to `ADMIN`; added `User.tokenVersion` (`20261221_000001_user_token_version`) with `1h` access + `7d` refresh cookies, `/api/auth/refresh`, `/api/auth/logout-all`, Socket.IO `tv` validation, optional `REDIS_URL` rate limiter, and `docs/SECURITY_UPGRADE_PLAN.md`.
- **Phase 2 — Conservative Autonomous Actuation:** Added `Farm.fullAutoEnabled`, `fullAutoEnabledAt`, `fullAutoEnabledBy`, and `AuditLog` (`20261221_000002_full_auto_opt_in_and_audit_log`); `FULL_AUTO` requires explicit opt-in and confirmation modal, otherwise downgrading to `APPROVE_TO_ACT` (`FULL_AUTO_NOT_ENABLED`). Updated `esp32_salinity_node.ino` with `esp_task_wdt.h` + `MAX_PUMP_ON_SECONDS = 1800` and documented physical interlocks in `firmware/HARDWARE_SAFETY.md` (`TEMPLATE - NOT HIL TESTED`).
- **Phase 3 — CI, MQTT Test, Backups & E2E:** Added `.github/workflows/ci.yml` (`server`, `client`, `firmware` `arduino-cli` compile, `integration`), `server/src/tests/mqttIntegration.test.mjs`, `scripts/backup-cron.example`, `scripts/backup-task.ps1`, and `server/src/tests/e2e/pipelineSmoke.e2e.mjs` (`npm run test:all`).
- **Phase 4 — Agronomic Validation & Lab-Sample Import:** Added `StandardsValidation` and `LabSample` models (`20261221_000003_validation_and_lab_samples`), `GET /api/validation`, `PUT /api/validation/:id` (`AGRONOMIST`/`ADMIN`), `GET /api/farms/:id/lab-samples`, `POST /api/farms/:id/lab-samples/import` (CSV max 1 MiB), `ExplainableRiskScore` validation status badge, and `includeLabSamples` option in `buildMlDataset()`.
- **Phase 5 — AI Layer:** Added `AI_FALLBACK_PROVIDER` hook (`default: none`), `server/src/tests/fixtures/gu_hi_eval.json` (30 EN/HI/GU prompts) + `server/src/tests/langEval.mjs`, `searchKnowledge(query, lang, k=3)` grounded RAG citations in `chatAdvisor.js`, and source chips in `AIChatAdvisor.jsx`. Fixed Gujarati `ડ્રેનેજ` / `લીચિંગ` / `રાજધાની` patterns in `domainClassifier.js`.
- **Phase 6 — Farmer Reach:** Added `User.phone`, `notifyChannel`, `notifyMinSeverity`, and `NotificationLog` (`20261221_000004_notifications`), `NotificationProvider` (`MockNotificationProvider`, `TwilioProvider`) wired into `createAlert()`, `PUT /api/auth/me/notifications`, `GET /api/notifications`, sidebar notification preferences modal, and `client/src/i18n/{en,hi,gu}.json` + `useT()` + TopBar language switcher.
- **Phase 7 — Frontend Engineering Hygiene:** Wrapped all 15 route pages in `React.lazy` + `Suspense` (entry JS chunk reduced from `1,112.04 kB` / `308.45 kB` gzip to `298.08 kB` / `93.70 kB` gzip), added 4 Playwright smoke specs in `client/e2e/smoke.spec.mjs` + non-blocking `client-e2e` CI job, and added visible `SIMULATED` badges to offline Satellite NDSI/NDVI overlay (`HeatmapPage.jsx`) and Digital Twin actuators (`SensorSimulator.jsx`).

## 3. Updated Readiness Table (2026-12-21 — Honest Status)

| Subsystem | Status | Notes |
|---|---|---|
| Deterministic Risk & Policy Engines | **VERIFIED** | Aligned with BIS IS 11624:2019 / ICAR-CSSRI / FAO guidance, pending expert validation (`StandardsValidation` seeded `PENDING`). |
| Auth, Sessions & RBAC | **VERIFIED** | `REQUIRE_AUTH=true` default, `tokenVersion` revocation, refresh tokens, `ADMIN`-scoped demo reset. |
| AI Advisory & Grounded RAG | **IMPLEMENTED** | Ollama (`qwen2.5:3b` default) + deterministic fallback + top-3 KB citations; live Ollama skipped when daemon offline. |
| ML Pipeline | **EXPERIMENTAL (Synthetic)** | OLS, quantile classifier, bagged decision stumps (experimental), anomaly & drift monitors tested on synthetic/seeded data. |
| SMS / WhatsApp Notifications | **IMPLEMENTED (Mock Verified)** | `MockNotificationProvider` tested; live `TwilioProvider` unverified without Twilio credentials. |
| IoT / MQTT / ESP32 Firmware | **IMPLEMENTED / TEMPLATE** | HTTP & MQTT ingestion software-tested; `esp32_salinity_node.ino` is `TEMPLATE - NOT HIL TESTED` (no physical hardware). |
| Production Deployment | **PENDING OPS** | Requires production secrets, TLS/HTTPS, live Mosquitto broker, Twilio credentials (if enabled), and agronomist `StandardsValidation` sign-off. |
