# Salinity Shield AI — Complete Technical & Architectural Project Report

**Project Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
**Repository Branch:** `main` (Commit `c524775`)  
**Inspection Date:** 2026-12-04  
**Classification:** Functional Software Prototype with IoT-Ready Architecture (Physical Hardware Not Yet Field-Tested)  

---

## Table of Contents

- [SECTION 1 — PROJECT OVERVIEW](#section-1--project-overview)
- [SECTION 2 — PROBLEM STATEMENT AND REAL-WORLD CONTEXT](#section-2--problem-statement-and-real-world-context)
- [SECTION 3 — COMPLETE TECHNOLOGY STACK](#section-3--complete-technology-stack)
- [SECTION 4 — COMPLETE SYSTEM ARCHITECTURE](#section-4--complete-system-architecture)
- [SECTION 5 — COMPLETE FRONTEND DOCUMENTATION](#section-5--complete-frontend-documentation)
- [SECTION 6 — COMPLETE BACKEND DOCUMENTATION](#section-6--complete-backend-documentation)
- [SECTION 7 — COMPLETE API DOCUMENTATION](#section-7--complete-api-documentation)
- [SECTION 8 — DATABASE DOCUMENTATION](#section-8--database-documentation)
- [SECTION 9 — FARM MANAGEMENT SYSTEM](#section-9--farm-management-system)
- [SECTION 10 — SALINITY RISK ANALYSIS ENGINE](#section-10--salinity-risk-analysis-engine)
- [SECTION 11 — AI AND MULTI-AGENT SYSTEM](#section-11--ai-and-multi-agent-system)
- [SECTION 12 — AI FARM ADVISOR AND CHATBOT](#section-12--ai-farm-advisor-and-chatbot)
- [SECTION 13 — FORECASTING AND TREND ANALYSIS](#section-13--forecasting-and-trend-analysis)
- [SECTION 14 — WHAT-IF SIMULATOR](#section-14--what-if-simulator)
- [SECTION 15 — IOT AND HARDWARE-READY ARCHITECTURE](#section-15--iot-and-hardware-ready-architecture)
- [SECTION 16 — DEVICE MANAGEMENT AND TELEMETRY](#section-16--device-management-and-telemetry)
- [SECTION 17 — ALERT MANAGEMENT](#section-17--alert-management)
- [SECTION 18 — MAPS AND REGIONAL VISUALIZATION](#section-18--maps-and-regional-visualization)
- [SECTION 19 — SECURITY AND AUTHENTICATION](#section-19--security-and-authentication)
- [SECTION 20 — REAL-TIME COMMUNICATION](#section-20--real-time-communication)
- [SECTION 21 — DATA MANAGEMENT](#section-21--data-management)
- [SECTION 22 — TESTING AND QUALITY ASSURANCE](#section-22--testing-and-quality-assurance)
- [SECTION 23 — PROJECT SETUP AND INSTALLATION](#section-23--project-setup-and-installation)
- [SECTION 24 — DEPLOYMENT ARCHITECTURE](#section-24--deployment-architecture)
- [SECTION 25 — PERFORMANCE AND RESOURCE REQUIREMENTS](#section-25--performance-and-resource-requirements)
- [SECTION 26 — CURRENT LIMITATIONS AND KNOWN ISSUES](#section-26--current-limitations-and-known-issues)
- [SECTION 27 — FUTURE DEVELOPMENT ROADMAP](#section-27--future-development-roadmap)
- [SECTION 28 — COMPLETE PROJECT FILE INVENTORY](#section-28--complete-project-file-inventory)
- [SECTION 29 — IMPORTANT FUNCTIONS, CLASSES, AND LOGIC](#section-29--important-functions-classes-and-logic)
- [SECTION 30 — END-TO-END WORKFLOWS](#section-30--end-to-end-workflows)
- [SECTION 31 — PROJECT READINESS ASSESSMENT](#section-31--project-readiness-assessment)
- [SECTION 32 — GLOSSARY](#section-32--glossary)
- [SECTION 33 — EXECUTIVE SUMMARY FOR EVALUATORS](#section-33--executive-summary-for-evaluators)

---

## SECTION 1 — PROJECT OVERVIEW

### Project Identification
- **Full Project Name:** Salinity Shield AI
- **Subtitle:** Smart Salinity Ingress & Coastal Farmland Protection Advisor
- **Origin & Evolution:** Originally prototyped during Gujarat Hackathon 2026 using IBM watsonx/Granite services, and subsequently migrated (`migration/open-source-ai-iot` merged into `main`) to open-source local LLM inference (Ollama), PostgreSQL + Prisma ORM, Socket.IO real-time updates, custom RBAC authentication, and software-level IoT ingestion adapters.

### Explanations by Audience
1. **One Sentence:** Salinity Shield AI is an event-driven web platform combining deterministic soil/groundwater salinity risk scoring, linear forecasting, intervention simulation, IoT telemetry ingestion, and a six-agent local LLM advisory system (English, Hindi, Gujarati) to help coastal Gujarat farmers manage saltwater intrusion.
2. **One Paragraph:** Salinity Shield AI monitors soil electrical conductivity (`soilEC`), groundwater electrical conductivity (`groundwaterEC`), total dissolved solids (`tds`), soil pH (`soilPH`), soil moisture, and water table depth across coastal farms in Gujarat (seeded for Bhavnagar, Jamnagar, and Kutch). Incoming manual, simulated, or IoT sensor readings pass through a deterministic risk engine (`riskEngine.js`) that computes a 0–100 composite risk score and trend without relying on LLM guesswork, then triggers a bounded-concurrency multi-agent AI orchestrator (`orchestrator.js`) backed by Ollama (`qwen2.5:3b`) with deterministic fallbacks to produce crop, irrigation, land reclamation, alert, and dashboard health advisories alongside a farm-only multilingual chatbot.
3. **Detailed Technical Overview:** The system consists of a React 18 + Vite + Tailwind CSS SPA (`client/`) communicating over HTTP REST and Socket.IO WebSockets with a Fastify 4 Node.js backend (`server/`) backed by PostgreSQL 16 via Prisma 5 ORM (10 models). Deterministic engines (`riskEngine.js`, `riskExplainer.js`, `forecastEngine.js`, `whatIfEngine.js`) handle all numerical scoring, factor attribution, linear regression projections, and intervention modeling. AI explanation and translation are abstracted behind `AIProvider` (`OllamaProvider` and `MockAIProvider`) with Zod schema validation (`aiService.js`), a single bounded repair retry, and localized deterministic fallbacks. Software IoT ingestion supports HTTP (`POST /api/iot/telemetry`), Eclipse Mosquitto MQTT (`mqttAdapter.js`), and ChirpStack v4 LoRaWAN webhooks (`lorawanAdapter.js`) with SHA-256 device API key hashing, calibration tracking, and data-quality gating (`VALID`, `SUSPECT`, `INVALID`, `UNCALIBRATED`, `STALE`, `DUPLICATE`).
4. **Simple Explanation (Non-Technical):** Farmers near the coast face seawater creeping underground into their wells and soil, which can silently ruin crops. Salinity Shield AI acts like an early-warning dashboard and local-language agricultural assistant: it takes soil and water salt measurements (currently via manual entry or a built-in virtual simulator, with software ready for future field sensors), calculates how risky the salt level is, predicts where it is heading, lets farmers test "what-if" solutions (like drip irrigation or switching crops), and explains what to do next in English, Hindi, or Gujarati.

### Scope, Status & Prototype Limitations
- **Current Development Stage:** **Functional Software Prototype with IoT-Ready Architecture**.
- **What Is Working:** Full-stack web UI (15 routed pages), PostgreSQL persistence with 2 tracked migrations, deterministic risk/forecast/what-if engines, 6-agent orchestrator, domain-restricted multilingual AI Farm Advisor (`en`/`hi`/`gu`), dynamic Dashboard AI Insight, Leaflet/OpenStreetMap risk maps, virtual sensor simulator, device onboarding/key-rotation/calibration APIs, and unit/regression test suites.
- **Key Prototype Limitations:**
  - **No Physical Hardware Connected:** Physical soil EC, groundwater EC, pH, moisture, and water-level sensors have **not** been connected or field-tested; `esp32_salinity_node.ino` is a template with hardcoded placeholder floats (`0.0`) and `YOUR_*` credentials.
  - **Synthetic Seed & Simulator Data:** Default farms (`Coastal Farm — Bhavnagar A`, `Delta Farm — Jamnagar B`, `Rann Farm — Kutch C`) are seeded with 31 days of `SIMULATOR` readings each.
  - **Provisional Agricultural Thresholds:** Risk thresholds (`soilEC` 2/4/8 dS/m, `groundwaterEC` 1.5/3/6 dS/m) are marked `provisionalRuleVersion: '2026.1-provisional'` in `riskEngine.js` and have not been formally validated by an agricultural university or soil laboratory.
  - **Docker & Live Hardware Brokers Unverified at Runtime:** `docker-compose.yml` and `mosquitto.conf` exist as configuration, but live multi-container Docker deployment and physical LoRaWAN/MQTT broker telemetry have not been end-to-end verified in this inspection.

---

## SECTION 2 — PROBLEM STATEMENT AND REAL-WORLD CONTEXT

### Agricultural & Environmental Challenges Addressed
Coastal farmland in regions such as Gujarat (Bhavnagar, Jamnagar, Kutch) faces **coastal saltwater intrusion** into shallow aquifers and root-zone soil salinization. Elevated soil EC and saline irrigation groundwater restrict osmotic water uptake in crops, degrade soil structure (sodicity/alkalinity), and reduce yields if undetected until visible leaf burn occurs.

### Role of Early Risk Detection & AI Assistance
- **Deterministic Monitoring:** Tracking `soilEC`, `groundwaterEC`, and `tds` together with directional trend windows (`+5%`, `+20%`, `-5%`) surfaces worsening intrusion before irreversible crop loss.
- **Contextual Decision Support:** Farmers often receive raw lab/sensor numbers (e.g., `dS/m` or `ppm`) without actionable guidance in their native language. Separating deterministic arithmetic (`riskEngine.js`) from local LLM explanation (`OllamaProvider`) prevents the AI from inventing risk scores while translating verified metrics into English, Hindi (`हिंदी`), or Gujarati (`ગુજરાતી`).

### Real vs. Simulated Data & Threshold Provenance
- **Real vs. Simulated:** Every reading in `SalinityReading` carries `source` (`MANUAL | SENSOR | SIMULATOR | EXTERNAL`) and `qualityStatus`. Simulator readings are explicitly tagged `SIMULATOR`, excluded from genuine forecast queries unless `includeSimulator=true` (`analytics.routes.js:65-75`), and excluded from `SENSOR`/`MANUAL` trend history (`readingPipeline.js:76`).
- **Threshold Validation Status:** `riskEngine.js` uses `provisionalRuleVersion: '2026.1-provisional'` (`soilEC` LOW `<=2.0`, MEDIUM `<=4.0`, HIGH `<=8.0` dS/m; `groundwaterEC` LOW `<=1.5`, MEDIUM `<=3.0`, HIGH `<=6.0` dS/m; `tds` LOW `<=1000`, MEDIUM `<=2000`, HIGH `<=4000` ppm; `soilPH` optimal `5.5–7.5`). **Not scientifically validated:** No external agronomy dataset or laboratory validation study exists in the repository; these are prototype engineering thresholds requiring local agricultural verification before production field advisory use.

---

## SECTION 3 — COMPLETE TECHNOLOGY STACK

All versions below are verified directly from `client/package.json`, `server/package.json`, `docker-compose.yml`, and runtime checks (`node -v`: `v24.18.0`, `npm -v`: `11.16.0`).

### Frontend (`client/`)
| Category | Technology | Version | Purpose & Usage |
| :--- | :--- | :--- | :--- |
| **Framework** | React | `^18.3.1` | SPA UI rendering (`client/src/main.jsx`, `App.jsx`, all pages/components) |
| **Language** | JavaScript (ESM) + JSX | ESNext | Frontend source (`@types/react` `^18.3.5` installed in devDependencies; no `.ts`/`.tsx` files used) |
| **Build Tool** | Vite | `^5.4.5` (built `5.4.21`) | Dev server (`5173`), `/api` & `/socket.io` proxy (`vite.config.js`), production bundler |
| **Styling** | Tailwind CSS + Custom CSS | `^3.4.11` | Utility layout grids + 2,233-line dark/light theme system (`client/src/index.css`) |
| **Routing** | `react-router-dom` | `^6.26.2` | Client-side routing across 15 routes (`BrowserRouter` in `App.jsx`) |
| **Server State** | `@tanstack/react-query` | `^5.56.2` | Query caching, polling (`10s–30s`), mutations, Socket.IO invalidation |
| **Charts** | Recharts | `^2.12.7` | Trend charts (`SalinityCharts.jsx`), `AreaChart` (`ForecastPage.jsx`), `BarChart` (`WhatIfPage.jsx`) |
| **Maps** | Leaflet | `^1.9.4` | Interactive Gujarat risk map (`LeafletRiskMap.jsx` using OpenStreetMap tiles) |
| **Legacy Map Dep** | `@vis.gl/react-google-maps` | `^1.9.0` | Unused in active routes; referenced only by legacy `GoogleRiskMap.jsx` |
| **Icons** | `lucide-react` | `^0.441.0` | UI iconography across sidebar, cards, badges, forms |
| **Real-time** | `socket.io-client` | `^4.7.5` | WebSocket event subscription (`client/src/lib/socket.js`) |

### Backend (`server/`)
| Category | Technology | Version | Purpose & Usage |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js (ESM) | `v24.18.0` (Docker: `node:20-alpine`) | Backend execution (`"type": "module"`) |
| **Web Framework** | Fastify | `^4.28.1` | REST API server, JSON parsing (1 MiB limit), route plugins (`server/src/server.js`) |
| **CORS** | `@fastify/cors` | `^9.0.1` | Cross-origin credentials & methods for `CLIENT_URL` and Vite ports |
| **Validation** | Zod | `^3.23.8` | Request body validation (`validation/schemas.js`) & AI JSON schema validation (`aiService.js`) |
| **Real-time** | `socket.io` | `^4.7.5` | Attached to Fastify HTTP server for live telemetry, risk, agent, and alert events |
| **Auth & Crypto** | Node `node:crypto` | Built-in | `scrypt` password hashing, HMAC-SHA256 JWT, SHA-256 device API keys, `timingSafeEqual` |
| **Env Config** | `dotenv` | `^16.4.5` | Loads `server/.env` (`config/env.js`, `ai/providers/aiConfig.js`) |

### Database
| Category | Technology | Version | Purpose & Usage |
| :--- | :--- | :--- | :--- |
| **Database Engine** | PostgreSQL | `16-alpine` (Docker) / Local PG | Relational persistence (`salinity_shield` database) |
| **ORM** | Prisma (`prisma`, `@prisma/client`) | `^5.22.0` | Schema (`server/prisma/schema.prisma`), 10 models, 2 tracked SQL migrations, seed script |

### AI & Machine Learning
| Category | Technology | Version | Purpose & Usage |
| :--- | :--- | :--- | :--- |
| **LLM Runtime** | Ollama | `0.40.19` (local Windows) / `ollama/ollama:latest` (Docker) | Local HTTP inference (`/api/tags`, `/api/chat`, `/api/generate`) |
| **Default Model** | `qwen2.5:3b` | `3.1B` (`Q4_K_M`, `1.9 GB`) | Multilingual (`en`/`hi`/`gu`) chat, insight, and structured agent JSON generation |
| **Registered Models** | `qwen2.5:7b`, `gemma3:4b`, `llama3.2:3b` | Registry entries | Supported via `OLLAMA_MODEL` env config in `modelRegistry.js` |

### IoT & Infrastructure
| Category | Technology | Version | Purpose & Usage |
| :--- | :--- | :--- | :--- |
| **MQTT Client / Broker** | `mqtt` / `eclipse-mosquitto` | `^5.16.1` / `2` | Optional MQTT telemetry ingestion (`mqttAdapter.js`, `mosquitto/config/mosquitto.conf`) |
| **LoRaWAN** | ChirpStack v4 Webhook | HTTP JSON | `POST /api/iot/lorawan/uplink` (`lorawanAdapter.js`) |
| **Firmware Template** | Arduino / ESP32 C++ | Template | `firmware/esp32_salinity_node/esp32_salinity_node.ino` (`WiFi.h`, `HTTPClient.h`) |
| **Reverse Proxy / Containers** | Nginx + Docker Compose | `nginx:1.27-alpine` | `client/nginx.conf`, `client/Dockerfile`, `server/Dockerfile`, `docker-compose.yml` |

---

## SECTION 4 — COMPLETE SYSTEM ARCHITECTURE

### Architectural Layers
1. **Presentation Layer (`client/src/`):** React SPA served via Vite (dev `:5173`) or Nginx (Docker `:8080`), using TanStack Query for REST caching/polling and `socket.io-client` for push invalidation.
2. **API & Security Layer (`server/src/`):** Fastify HTTP server (`:5000`) with `onSend` security headers, cookie/Bearer JWT authentication (`authService.js`), per-route in-memory rate limiting (`rateLimiter.js`), and Zod request validation (`schemas.js`).
3. **Ingestion & Deterministic Pipeline (`pipeline/readingPipeline.js`, `engine/`):** All readings (manual, simulator, HTTP IoT, MQTT, LoRaWAN) converge on `processReading()`, which deduplicates, stores raw measurements, gates `INVALID` quality payloads, computes deterministic risk (`riskEngine.js`), and schedules asynchronous agent orchestration.
4. **AI & Multi-Agent Layer (`ai/`):** `orchestrator.js` runs up to 6 specialist agents via `aiService.js` (`AIProvider` → `OllamaProvider` or `MockAIProvider`) with Zod schema validation + 1 repair retry + deterministic fallbacks. `chatAdvisor.js` enforces server-side domain classification (`domainClassifier.js`) before accessing analytics or the LLM. `insightService.js` provides cached, prioritized dashboard insights.
5. **Persistence Layer (`server/prisma/`):** PostgreSQL storing users, farms, readings, risk assessments, agent runs, advisories, alerts, chat messages, IoT devices, and device calibrations.

### System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React 18 + Vite / Nginx)"]
        UI["Pages: Dashboard, Heatmap, Advisory, Forecast, What-If, Monitoring, IoT, Simulator"]
        TQ["TanStack Query + AuthContext + Socket.IO Client"]
        UI <--> TQ
    end

    subgraph Sources["Telemetry & Operator Inputs"]
        SIM["In-App Sensor Simulator"]
        ESP["ESP32 Template (HTTP / MQTT)"]
        CHIRP["ChirpStack v4 LoRaWAN Webhook"]
    end

    subgraph Backend["Fastify Backend Server (:5000)"]
        ROUTES["REST Routes: auth, farms, readings, analytics, chat, iot, demo"]
        GUARD["Domain Classifier (Farm-Only Guard)"]
        PIPE["Reading Pipeline & Quality Gate"]
        ENG["Deterministic Engines: Risk, Explainer, Forecast, What-If"]
        ORCH["6-Agent AI Orchestrator & Insight Service"]
        IOT["IoT Service, MQTT Adapter, LoRaWAN Adapter"]
        SIO["Socket.IO Server"]
    end

    subgraph Infra["Data & Local AI Runtime"]
        PG[("PostgreSQL 16 (Prisma ORM)")]
        OLLAMA["Ollama Local LLM (:11434, qwen2.5:3b)"]
        MOSQ["Mosquitto MQTT Broker (:1883)"]
    end

    TQ <-->|"REST /api/* + Cookies/JWT"| ROUTES
    TQ <-->|"WebSocket /socket.io"| SIO
    SIM -->|"POST /api/readings"| ROUTES
    ESP -->|"POST /api/iot/telemetry"| IOT
    ESP -.->|"MQTT QoS 1"| MOSQ
    MOSQ -.->|"Optional when MQTT_ENABLED=true"| IOT
    CHIRP -->|"POST /api/iot/lorawan/uplink"| IOT

    ROUTES --> GUARD
    GUARD -->|"FARM_RELATED"| ORCH
    ROUTES --> PIPE
    IOT --> PIPE
    PIPE --> ENG
    PIPE --> PG
    ENG --> PG
    PIPE --> SIO
    PIPE -->|"setImmediate"| ORCH
    ORCH -->|"JSON / Chat"| OLLAMA
    ORCH -->|"Fallback if Offline"| ENG
    ORCH --> PG
    ORCH --> SIO
    ROUTES --> PG
```

### End-to-End Data Flow Diagram

```mermaid
flowchart LR
    U["User / Farmer"] --> FE["Frontend (React + TanStack Query)"]
    FE -->|"HTTP /api/* + JWT Cookie"| API["Fastify Route + Auth + Zod Validation"]
    API -->|"Domain Check (/api/chat)"| DC{"Farm-Related?"}
    DC -->|"No (NON_FARM / AMBIGUOUS)"| REJ["Localized Domain-Guard Message"]
    DC -->|"Yes"| DB[("PostgreSQL via Prisma")]
    API -->|"/api/readings or /api/iot/*"| PIPE["Reading Pipeline + Risk Engine"]
    PIPE --> DB
    PIPE -->|"Async Orchestration"| AI["AI Service -> OllamaProvider (qwen2.5:3b)"]
    AI -->|"Schema Validated / Deterministic Fallback"| DB
    AI -->|"Socket.IO Emit"| FE
    REJ --> FE
    DB -->|"JSON Response"| FE
    FE --> U
```

---

## SECTION 5 — COMPLETE FRONTEND DOCUMENTATION

### Global Shell, Navigation & Context (`App.jsx`, `AuthContext.jsx`)
- **Public Routes (Outside Shell):** `/landing` (`LandingPage`), `/login` (`LoginPage`), `/register` (`RegisterPage`).
- **Protected Shell (`ProtectedShell`):** Checks `AuthContext` (`api.health()` → `authRequired`, `api.auth.me()` → `user`). If `authRequired && !user`, redirects to `/login`. Note that in default dev config (`REQUIRE_AUTH=false`), `ProtectedShell` permits unauthenticated access to all dashboard routes.
- **Sidebar (`Sidebar`, `240px` expanded / `60px` collapsed; off-canvas drawer `< 768px`):**
  - *Overview:* `Dashboard` (`/`)
  - *Monitoring:* `My Farms` (`/farms`), `Live Monitoring` (`/monitoring`), `Alert Center` (`/alerts`)
  - *AI Intelligence:* `AI Decision Trace` (`/decision-trace`), `Salinity Forecast` (`/forecast`), `What-If Simulator` (`/what-if`), `AI Farm Advisor` (`/advisory`, `/ai-advisory` redirects here)
  - *Regional Intel:* `Risk Heatmap` (`/heatmap`), `IoT Devices` (`/iot-devices`), `Sensor Simulator` (`/simulator`)
  - *Footer:* `SidebarAIStatus` (polls `/api/ai/health` every 30s), `ThemeToggle` (`dark`/`light` in `localStorage['salinity-shield-theme']`), collapse button, `SidebarUserFooter` (Sign In / Sign Out), and static `Gujarat Hackathon 2026` footer text (removed from top-left branding; still present in bottom footer at `App.jsx:351`).
- **TopBar:** Mobile-only (`md:hidden`) hamburger button opening `.sidebar.mobile-open` (closes on `Escape`, backdrop click, link click, or resize `>= 768px`), `CommandBarTrigger` (`⌘K` / `Ctrl+K` modal routing to `/advisory`), `DataModeBadge` (`DEMO DATA`, `MIXED DATA`, `LIVE SENSOR DATA`, `MANUAL DATA`, `SIMULATOR DATA`, or `NO DATA`), and `LIVE` indicator.

### Complete Page Inventory (`client/src/pages/`)

| Page & File | Route | Purpose & Main Components | API Calls & Real-Time | States & Verified Notes |
| :--- | :--- | :--- | :--- | :--- |
| **LandingPage** (`LandingPage.jsx`) | `/landing` | Showcase landing (`LandingNav`, `LandingHero`, `LandingAdvisory`, `LandingTechnology`, `LandingImpact`, `LandingCtaFooter`) | None | Static showcase; CTAs navigate to `/` |
| **Dashboard** (`Dashboard.jsx`) | `/` | Command center: `SituationHero`, 4 KPI cards, 56/44 `LeafletRiskMap` + `CoastalHealthCard` (AI Insight), `FarmHealthPanel`, Quick Access, 4 `FarmCard`s, `AgentPipeline` | `useFarms()` (`30s` + Socket), `aiHealth` (`30s`), `api.analytics.insight(farmId, lang)` (`5m` cache, no demo fallback) | Handles loading, empty farms, AI Insight loading/error/retry/offline/insufficient data. *Gap:* `<AddFarmModal>` at line 773 omits `isOpen={addOpen}` prop (`AddFarmModal` checks `if (!isOpen) return null`) |
| **FarmsList** (`FarmsList.jsx`) | `/farms` | Risk-filterable, score-sorted farm table + `AddFarmModal` | `useFarms()`, `useCreateFarm()` | Loading & empty states; *Note:* line 149 hardcodes `"1 reading total"` |
| **FarmDetail** (`FarmDetail.jsx`) | `/farms/:id` | 9-tab workspace: `Overview`, `Digital Twin`, `Risk Explained`, `Charts`, `AI Advisory`, `Alerts`, `Agent Activity`, `Manual Entry`, `Chat` | `useFarm(id)` (`join:farm` room + `15s`), `useFarmReadings(id)`, `api.alerts.resolve`, `ReadingForm`, `ExplainableRiskScore`, `AIChatAdvisor` | Loading & not-found states; real-time timeline via `useActivityTimeline(id)` |
| **LiveMonitoring** (`LiveMonitoring.jsx`) | `/monitoring` | Live telemetry view: 4 KPIs, `MetricCard`s, sensor active/inactive pills, `SalinityTrendChart`, `ActivityTimeline` | `useFarms()`, `useFarmReadings(id, 50)`, `useActivityTimeline(id)` | Empty state `Waiting for sensor data…` when no readings exist |
| **AlertsPage** (`AlertsPage.jsx`) | `/alerts` | Severity summary counters, farm/status (`ACTIVE`/`RESOLVED`/`all`) filters, Resolve button, Investigate link | `useFarms()`, `api.alerts.listAll` (`30s`), `api.alerts.resolve` | Empty state `No alerts found`; dev fallback for `listAll` is `[]` |
| **DecisionTracePage** (`DecisionTracePage.jsx`) | `/decision-trace` | 5-min grouped chronological audit (`READING`, `RISK_ASSESSMENT`, `AGENT_RUN`), stage filter pills, `PipelineOverview` | `useFarms()`, `api.analytics.decisionTrace(id)` (`10s` + Socket listeners) | Loading, no-activity, and filtered-empty states |
| **ForecastPage** (`ForecastPage.jsx`) | `/forecast` | Current/`+7d`/`+30d`/`+90d` projection cards, Time-to-Critical card, Recharts `AreaChart`, slope/confidence stats | `useFarms()`, `api.analytics.forecast(id)` | Loading & `Insufficient Data` (`< 5` readings) states |
| **WhatIfPage** (`WhatIfPage.jsx`) | `/what-if` | 5 intervention scenario cards, EN/HI/GU selector, Recharts `BarChart`, `CompareRow`, AI explanation | `useFarms()`, `api.analytics.whatIf(id, scenario, lang)` | Pending button state & `mutation.isError` alert |
| **AIAdvisoryPage** (`AIAdvisoryPage.jsx`) | `/advisory` | `Salinity Shield Copilot`: `AIChatAdvisor`, LLM health pill, Farm Context card, 5 localized Suggested Questions (`en`/`hi`/`gu`) | `useFarms()`, `aiHealth` (`30s`), `api.chat.{history,ask,reset}` | Syncs language via `localStorage['salinity-shield-lang']` & `advisory-language-change` event; accepts `location.state.{farmId,question}` |
| **HeatmapPage** (`HeatmapPage.jsx`) | `/heatmap` | `Coastal Risk Map`: 5 KPI cards, District & Risk filters, 60/40 `LeafletRiskMap` (`showPopup={false}`) + `FarmDetailPanel`, `BY DISTRICT`, `FARMS` list | `api.analytics.mapRisk` (`30s` + Socket listeners) | Skeleton map loader, filtered-empty message, deselect state |
| **IotDevicesPage** (`IotDevicesPage.jsx`) | `/iot-devices` | HTTP/MQTT/LoRaWAN status cards, register device (displays one-time `ss_dev_` key), rotate key, revoke, record calibration | `useFarms()`, `api.iot.{devices,status,registerDevice,rotateKey,revokeDevice,addCalibration}` | Loading, error banner, empty device state; **no demo fallback** |
| **SimulatorPage** (`SimulatorPage.jsx`) | `/simulator` | Collapsible 12-step Demo Guide, `POST /api/demo/reset`, and `SensorSimulator` (11 scenarios) | `useFarms()`, `api.demo.{reset,setVirtualDeviceStatus}`, `api.iot.farmDevices`, `api.readings.create` | Pending reset & feedback banners; **no demo fallback** on simulator mutations |
| **LoginPage / RegisterPage** (`LoginPage.jsx`, `RegisterPage.jsx`) | `/login`, `/register` | Cookie-based auth forms (`email`/`password`; registration includes `name` & `preferredLanguage`) | `useAuth().login()`, `useAuth().register()` | Submitting disable state & inline error banner |

### Demo Fallback Behavior (`client/src/lib/api.js` & `demoData.js`)
- `withFallback(apiFn, fallbackFn)` activates **only in development** (`!import.meta.env.PROD`) when a backend call fails, setting `_demoMode = true` and returning static `DEMO_FARMS` / `DEMO_READINGS` data. In production builds (`import.meta.env.PROD`), errors are rethrown instead of serving static demo data.

### Legacy Component Note
- **`client/src/components/GoogleRiskMap.jsx`** is **unused/legacy** (zero imports anywhere in `client/src/`). All active maps use `LeafletRiskMap.jsx`.

---

## SECTION 6 — COMPLETE BACKEND DOCUMENTATION

### Initialization & Lifecycle (`server/src/server.js`, `server/src/config/env.js`)
1. `dotenv.config()` loads `server/.env`.
2. `validateStartupConfig()` calls `validateAIConfig()` and checks `DATABASE_URL`.
3. `ensurePortFree(port)` (Windows only) runs `netstat -ano | findstr` and `taskkill /PID ... /F` to clear any stale process on port `5000`.
4. Fastify is created with `{ logger: { level: dev ? 'info' : 'warn' }, bodyLimit: 1048576 }` (1 MiB), `@fastify/cors`, and an `onSend` security-header hook (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
5. Registers all 7 route modules (`authRoutes`, `farmRoutes`, `readingRoutes`, `analyticsRoutes`, `chatRoutes`, `demoRoutes`, `iotRoutes`), ensures demo virtual devices (`ensureDemoVirtualDevices()`), starts listening on `0.0.0.0:5000`, attaches Socket.IO (`fastify.io`), starts `mqttAdapter` if `MQTT_ENABLED=true`, and logs startup + AI diagnostics.

### Backend Module Inventory
| File Path | Purpose | Key Exports / Classes | Related DB Models | Status |
| :--- | :--- | :--- | :--- | :--- |
| `server/src/server.js` | Fastify entry point, Socket.IO, health endpoints, graceful shutdown | `validateStartupConfig`, `ensurePortFree`, `start` | `Farm` (via Socket room check) | **Verified** |
| `server/src/config/env.js` | Centralized env parsing & production JWT guard | `config` | — | **Verified** |
| `server/src/db/client.js` | Prisma client singleton | `prisma` | All 10 models | **Verified** |
| `server/src/auth/authService.js` | `scrypt` hashing, custom HS256 JWT, RBAC middleware, `canAccessFarm` | `hashPassword`, `verifyPassword`, `signToken`, `verifyToken`, `authenticate`, `requireRole`, `canAccessFarm` | `User`, `Farm` | **Verified** |
| `server/src/security/rateLimiter.js` | Fixed-window in-memory rate limiter | `rateLimit` | — | **Verified** |
| `server/src/validation/schemas.js` | Zod request schemas | `readingSchema`, `farmSchema`, `chatSchema`, `registerSchema`, `loginSchema`, `iotDeviceSchema`, `iotTelemetrySchema` *(unused)* | — | **Verified** |
| `server/src/pipeline/readingPipeline.js` | Deduplication, persistence, quality gate, risk calculation, async orchestration | `processReading` | `Farm`, `SalinityReading`, `RiskAssessment` | **Verified** |
| `server/src/engine/riskEngine.js` | Deterministic salinity risk & trend calculation + agent selection | `THRESHOLDS`, `TREND_WINDOWS`, `calculateRisk`, `selectAgents` | — | **Verified** |
| `server/src/engine/riskExplainer.js` | Deterministic factor breakdown matching `riskScore` | `explainRisk` | — | **Verified** |
| `server/src/engine/forecastEngine.js` | Linear regression 7/30/90-day projections & time-to-critical | `computeForecast` | — | **Verified** |
| `server/src/engine/whatIfEngine.js` | 5 intervention scenarios & farm health delta | `SCENARIOS`, `runScenario` | — | **Verified** |
| `server/src/ai/aiService.js` | Unified structured/chat generation, Zod validation, 1 repair retry, fallbacks | `AGENT_OUTPUT_SCHEMAS`, `generateStructuredAI`, `generateChatAI`, `generateFallback`, `promptToMessages` | — | **Verified** |
| `server/src/ai/orchestrator.js` | 3-phase multi-agent runner & alert deduplication | `orchestrate` | `AgentRun`, `Advisory`, `Alert` | **Verified** |
| `server/src/ai/domainClassifier.js` | Server-side farm-only question classifier & prompt-injection guard | `classifyQuestion`, `getDomainResponseMessage` | — | **Verified** |
| `server/src/ai/insightService.js` | Cached prioritized Dashboard AI Insight with offline fallback | `getFarmInsight` | — | **Verified** |
| `server/src/ai/providers/*` | `AIProvider`, `OllamaProvider`, `MockAIProvider`, `aiConfig`, `modelRegistry`, `providerFactory` | `OllamaProvider`, `MockAIProvider`, `getAIProvider`, `validateAIConfig`, `MODEL_REGISTRY` | — | **Verified** |
| `server/src/ai/agents/*` | 6 specialist agents + `chatAdvisor.js` | `runMonitoringAgent`, `runCropAdvisoryAgent`, `runIrrigationAgent`, `runLandReclamationAgent`, `runFarmerAlertAgent`, `runCoastalFarmlandHealthAgent`, `runChatAdvisor` | — | **Verified** |
| `server/src/iot/iotService.js` | Device onboarding, SHA-256 key auth, calibration, telemetry normalization & quality | `registerIotDevice`, `rotateDeviceKey`, `revokeDevice`, `recordCalibration`, `ingestDeviceTelemetry`, `recordDeviceHeartbeat`, `computeDeviceOnlineStatus` | `IotDevice`, `DeviceCalibration`, `Farm`, `SalinityReading` | **Verified** |
| `server/src/iot/mqttAdapter.js` | Mosquitto MQTT subscriber (`<prefix>/+/telemetry`, QoS 1) | `startMqttAdapter`, `stopMqttAdapter`, `getMqttStatus` | `IotDevice` (via `iotService`) | **Implemented (Software)** |
| `server/src/iot/lorawanAdapter.js` | ChirpStack v4 uplink parser, secret check, `fCnt` replay protection | `verifyLorawanWebhookSecret`, `handleLorawanUplink` | `IotDevice` | **Implemented (Software)** |
| `server/src/iot/sensorRegistry.js` | Telemetry v1.0 contract, device types, sensor bounds & calibration standards | `TELEMETRY_CONTRACT_VERSION`, `SUPPORTED_PROTOCOLS`, `DEVICE_TYPES`, `SENSOR_REGISTRY` | — | **Verified** |

---

## SECTION 7 — COMPLETE API DOCUMENTATION

**45 HTTP endpoints** are registered across `server.js` and the 7 route modules. Note: `authenticate()` is **non-strict** (`401` only when `REQUIRE_AUTH=true`), whereas `authenticate({ strict: true })` always requires a valid JWT.

| Method | Endpoint | Purpose | Auth | Authorization | Request Data | Response | Source File |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Server & config health | None | Public | — | `200 { status, time, aiConfigured, aiProvider, aiModel, authRequired, environment }` | `server.js` |
| `GET` | `/api/ai/health` | Ollama connectivity & model check | None | Public | — | `200 { configured, ok, provider, model, baseUrl, details, installedModels, latencyMs, status }` | `server.js` |
| `GET` | `/api/ai/test` | Live AI inference smoke test | Rate limit (`10/min`) | Public | — | `200 { success, provider, model, latencyMs, response, errorType, message }` | `server.js` |
| `POST` | `/api/auth/register` | Register `FARMER` user & set cookie | Rate limit (`20/15m`) | Public | `{ name, email, password, preferredLanguage? }` | `201 { user, token }` + `Set-Cookie: ss_token` | `auth.routes.js` |
| `POST` | `/api/auth/login` | Login & set `ss_token` cookie | Rate limit (`20/15m`) | Public | `{ email, password }` | `200 { user, token }` + `Set-Cookie: ss_token` | `auth.routes.js` |
| `POST` | `/api/auth/logout` | Clear `ss_token` cookie | None | Public | — | `200 { ok: true }` | `auth.routes.js` |
| `GET` | `/api/auth/me` | Get current authenticated user | `authenticate({ strict: true })` | Valid JWT required | — | `200 { user }` / `401` / `404` | `auth.routes.js` |
| `GET` | `/api/farms` | List farms with latest reading/risk/alerts | `authenticate()` | `FARMER`: own `userId`; others: all | Query: `includeArchived?` | `200 Farm[]` | `farm.routes.js` |
| `GET` | `/api/farms/:id` | Get single farm & history | `authenticate()` | `canAccessFarm` | Param: `id` | `200 Farm` / `403` / `404` | `farm.routes.js` |
| `POST` | `/api/farms` | Create farm (+ optional `initialReading`) | `authenticate()` | `authenticate()` only | `farmSchema` + optional `initialReading` | `201 Farm` / `400` / `409` | `farm.routes.js` |
| `PUT` | `/api/farms/:id` | Update farm metadata | `authenticate()` | `canAccessFarm` | `farmSchema.partial()` | `200 Farm` / `400` / `403` / `404` | `farm.routes.js` |
| `DELETE` | `/api/farms/:id` | Archive (or hard-delete if `ADMIN` & `hard=true`) | `authenticate()` | `canAccessFarm` (+ `ADMIN` for `hard`) | Query: `hard?` | `200 { deleted, archived, id }` | `farm.routes.js` |
| `GET` | `/api/farms/:id/readings` | Chronological readings for farm | `authenticate()` | `canAccessFarm` | Query: `limit` (`1..500`, default `100`) | `200 SalinityReading[]` | `farm.routes.js` |
| `GET` | `/api/farms/:id/health-summary` | Latest `HEALTH_SUMMARY` advisory | `authenticate()` | `canAccessFarm` | Param: `id` | `200 Advisory` / `404` | `farm.routes.js` |
| `GET` | `/api/farms/:id/advisories` | Recent advisories for farm | `authenticate()` | `canAccessFarm` | Query: `limit` (default `20`) | `200 Advisory[]` | `farm.routes.js` |
| `GET` | `/api/farms/:id/alerts` | Recent alerts for farm (max 30) | `authenticate()` | `canAccessFarm` | Param: `id` | `200 Alert[]` | `farm.routes.js` |
| `GET` | `/api/alerts` | List alerts across accessible farms (max 100) | `authenticate()` | `FARMER`: own farms; others: all | Query: `farmId?`, `status?` | `200 Alert[]` | `farm.routes.js` |
| `PUT` | `/api/alerts/:id/resolve` | Mark alert `RESOLVED` | `authenticate()` | `canAccessFarm(alert.farm)` | Param: `id` | `200 Alert` / `403` / `404` | `farm.routes.js` |
| `GET` | `/api/farms/:id/agent-runs` | Recent AI agent execution logs (max 50) | `authenticate()` | `canAccessFarm` | Param: `id` | `200 AgentRun[]` | `farm.routes.js` |
| `POST` | `/api/readings` | Submit manual/simulator/sensor reading | `authenticate()`, `60/min` | `canAccessFarm` | `readingSchema` | `201 { reading, riskAssessment, message }` | `reading.routes.js` |
| `GET` | `/api/farms/:id/risk/explanation` | Deterministic breakdown + AI explanation | `authenticate()` | `canAccessFarm` | Param: `id` | `200 { ...explainRisk, aiExplanation, farm }` | `analytics.routes.js` |
| `GET` | `/api/farms/:id/forecast` | 7/30/90-day linear regression forecast | `authenticate()` | `canAccessFarm` | Query: `includeSimulator?` | `200 { ...computeForecast, includesSimulator }` | `analytics.routes.js` |
| `GET` | `/api/farms/:id/decision-trace` | Chronological Reading/Risk/Agent timeline | `authenticate()` | `canAccessFarm` | Query: `limit?`, `readingId?` | `200 { farmId, farmName, events, total }` | `analytics.routes.js` |
| `POST` | `/api/farms/:id/what-if` | Run 1 of 5 intervention scenarios + AI | `authenticate()` | `canAccessFarm` | `{ scenario, language? }` | `200 { ...runScenario, aiExplanation, scenarios }` | `analytics.routes.js` |
| `GET` | `/api/what-if/scenarios` | List available What-If scenarios | None | Public | — | `200 { scenarios }` | `analytics.routes.js` |
| `GET` | `/api/map/risk` | Geo features & regional summary for map | `authenticate()` | `FARMER`: own farms; others: all | — | `200 { features, regionalSummary }` | `analytics.routes.js` |
| `GET` | `/api/farms/:id/insight` | Cached dynamic Dashboard AI Insight | `authenticate()` | `canAccessFarm` | Query: `lang` (`en\|hi\|gu`) | `200 InsightPayload` | `analytics.routes.js` |
| `GET` | `/api/chat/:farmId/history` | Get user/farm-scoped chat history (max 30) | `authenticate()` | `canAccessFarm` | Param: `farmId` | `200 { farmId, messages }` | `chat.routes.js` |
| `DELETE` | `/api/chat/:farmId/history` | Permanently delete user/farm chat history | `authenticate()` | `canAccessFarm` | Param: `farmId` | `200 { cleared: true, count }` | `chat.routes.js` |
| `POST` | `/api/chat` | Farm-only multilingual AI chat | `authenticate()`, `20/min` | `canAccessFarm` | `{ farmId, question, language? }` | `200 { answer, isDemo, isFallback, provider, model, classification }` / `499` | `chat.routes.js` |
| `POST` | `/api/demo/reset` | Reset synthetic simulator data on 3 demo farms | `authenticate()` | Prod gated by `ALLOW_DEMO_RESET=true` | `{ confirm: true }` | `200 { reset: true, farmsReset, preservedRealData: true }` | `demo.routes.js` |
| `POST` | `/api/demo/virtual-device-status` | Toggle virtual simulator device `ACTIVE`/`OFFLINE` | `authenticate()` | `SIMULATOR` protocol + `canAccessFarm` | `{ deviceId, status, batteryLevel?, signalRssi? }` | `200 { deviceId, status, batteryLevel, signalRssi }` | `demo.routes.js` |
| `GET` | `/api/iot/status` | MQTT/HTTP/LoRaWAN transport status | None | Public | — | `200 { mqtt, httpIngestionEndpoint, lorawanWebhookEndpoint, telemetryContractVersion }` | `iot.routes.js` |
| `GET` | `/api/iot/sensor-registry` | Sensor bounds, device types, calibration standards | None | Public | — | `200 { telemetryContractVersion, protocols, deviceTypes, sensors }` | `iot.routes.js` |
| `GET` | `/api/iot/devices` | List registered IoT devices (no `apiKeyHash`) | `authenticate()` | `FARMER`: own farms; others: all | — | `200 DeviceSummary[]` | `iot.routes.js` |
| `GET` | `/api/farms/:id/devices` | List IoT devices for a specific farm | `authenticate()` | `canAccessFarm` | Param: `id` | `200 DeviceSummary[]` | `iot.routes.js` |
| `POST` | `/api/iot/devices` | Register device & return one-time `apiKey` | `authenticate()` | `canAccessFarm` | `iotDeviceSchema` + optional device fields | `201 { device, apiKey, configBundle, note }` | `iot.routes.js` |
| `POST` | `/api/iot/devices/:deviceId/rotate-key` | Rotate device API key (`ss_dev_*`) | `authenticate()` | `canAccessFarm` | Param: `deviceId` | `200 { device, apiKey, note }` | `iot.routes.js` |
| `PUT` | `/api/iot/devices/:deviceId/revoke` | Revoke device (`status: 'REVOKED'`) | `authenticate()` | `canAccessFarm` | Param: `deviceId` | `200 { id, deviceId, status: 'REVOKED' }` | `iot.routes.js` |
| `PUT` | `/api/iot/devices/:deviceId/status` | Set device status (`ACTIVE\|DISABLED\|OFFLINE\|PENDING`) | `authenticate()` | `canAccessFarm` | `{ status }` | `200 { id, deviceId, status }` | `iot.routes.js` |
| `GET` | `/api/iot/devices/:deviceId/calibrations` | List calibration logs (max 20) | `authenticate()` | `canAccessFarm` | Param: `deviceId` | `200 DeviceCalibration[]` | `iot.routes.js` |
| `POST` | `/api/iot/devices/:deviceId/calibrations` | Record sensor calibration event | `authenticate()` | `canAccessFarm` | `{ sensorField, method, referenceStandard, result, nextReviewAt?, operatorName, notes? }` | `201 DeviceCalibration` | `iot.routes.js` |
| `POST` | `/api/iot/devices/:deviceId/heartbeat` | Device heartbeat & battery/RSSI update | `120/min` | `x-device-key` / `body.apiKey` | `{ apiKey?, batteryLevel?, signalRssi? }` | `200 { ok: true, status: 200, device }` | `iot.routes.js` |
| `POST` | `/api/iot/telemetry` | HTTP device telemetry ingestion | `120/min` | `x-device-key` / `body.apiKey` | v1.0 nested or flat telemetry JSON | `201` / `200` (dup) / `422` (`INVALID`) | `iot.routes.js` |
| `POST` | `/api/iot/lorawan/uplink` | ChirpStack v4 LoRaWAN uplink webhook | `120/min` | `x-lorawan-secret` / Bearer | ChirpStack uplink JSON | `201` / `200` (dup/`fCnt` replay) / `422` | `iot.routes.js` |

---

## SECTION 8 — DATABASE DOCUMENTATION

### Database Architecture & Models (`server/prisma/schema.prisma`)
PostgreSQL relational database managed via Prisma 5 (`@prisma/client` `5.22.0`). All primary keys use `cuid()`.

| Model | Purpose | Key Fields & Constraints | Relations & Cascading |
| :--- | :--- | :--- | :--- |
| **`User`** | Registered accounts & roles | `id` (PK), `name`, `email` (`@unique`), `passwordHash?`, `role` (`'FARMER'`, `'AGRONOMIST'`, `'ADMIN'`), `preferredLanguage` (`'en'`) | `farms` (`Farm[]`), `chatMessages` (`ChatMessage[]`) |
| **`Farm`** | Coastal farmland entity | `id` (PK), `userId?` (FK), `farmName`, `farmerName`, `district`, `location`, `landArea`, `currentCrop`, `soilType`, `irrigationSource`, `latitude`, `longitude`, `archivedAt?` | `user?`, `readings`, `riskAssessments`, `agentRuns`, `advisories`, `alerts`, `chatMessages`, `iotDevices` |
| **`SalinityReading`** | Sensor, manual, or simulator measurement | `id` (PK), `farmId` (FK), `deviceId?`, `timestamp`, `ingestedAt`, `soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source` (`'MANUAL'`), `qualityStatus` (`'VALID'`), `validationFlags?`, `calibrationRef?`, `sequenceNumber?`, `messageId?`, `isTdsDerived` (`false`), `rawPayload?`; `@@index([farmId, timestamp])`, `@@index([farmId, deviceId, timestamp])` | `farm` (`Cascade`), `riskAssessment?`, `agentRuns` |
| **`RiskAssessment`** | Deterministic risk output per reading | `id` (PK), `farmId` (FK), `readingId` (`@unique` FK), `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `severity`, `reasoningSummary` | `farm` (`Cascade`), `reading` (`Cascade`), `advisories` |
| **`AgentRun`** | AI agent execution audit log | `id` (PK), `farmId` (FK), `readingId` (FK), `agentName`, `triggerReason`, `status` (`RUNNING\|COMPLETED\|FAILED`), `inputSummary`, `outputSummary?` | `farm` (`Cascade`), `reading` (`Cascade`) |
| **`Advisory`** | Persisted AI/fallback advice & chat audit | `id` (PK), `farmId` (FK), `riskAssessmentId?` (FK), `type` (`MONITORING\|CROP\|IRRIGATION\|RECLAMATION\|ALERT\|HEALTH_SUMMARY\|CHAT`), `language` (`'en'`), `content` | `farm` (`Cascade`), `riskAssessment?` |
| **`Alert`** | Active/resolved farm alerts | `id` (PK), `farmId` (FK), `severity`, `title`, `message`, `status` (`'ACTIVE'`), `createdAt`, `resolvedAt?` | `farm` (`Cascade`) |
| **`ChatMessage`** | Multi-turn chatbot history | `id` (PK), `farmId` (FK), `userId?` (FK), `role` (`user\|assistant`), `content`, `language` (`'en'`), `provider?`, `model?`, `isFallback` (`false`); `@@index([farmId, userId, createdAt])` | `farm` (`Cascade`), `user?` (`SetNull`) |
| **`IotDevice`** | Registered hardware or simulator node | `id` (PK), `deviceId` (`@unique`), `farmId` (FK), `name`, `deviceType` (`'ESP32_LORAWAN'`), `protocol` (`'HTTP'`), `sensorType` (`'SOIL_GW_EC_TDS'`), `supportedSensors?`, `firmwareVersion?`, `calibrationMeta?`, `apiKeyHash`, `status` (`'PENDING'`), `batteryLevel?`, `signalRssi?`, `failureCount` (`0`), `lastHeartbeatAt?`, `lastSeenAt?`; `@@index([farmId, status])` | `farm` (`Cascade`), `calibrations` |
| **`DeviceCalibration`** | Sensor calibration log per device | `id` (PK), `deviceId` (FK → `IotDevice.deviceId`), `sensorField`, `calibratedAt`, `method`, `referenceStandard`, `result` (`PASS\|ADJUSTED\|FAIL`), `nextReviewAt?`, `operatorName`, `notes?`; `@@index([deviceId, calibratedAt])` | `device` (`Cascade`) |

### Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Farm : owns
    User ||--o{ ChatMessage : authors
    Farm ||--o{ SalinityReading : records
    Farm ||--o{ RiskAssessment : has
    Farm ||--o{ AgentRun : logs
    Farm ||--o{ Advisory : receives
    Farm ||--o{ Alert : triggers
    Farm ||--o{ ChatMessage : scopes
    Farm ||--o{ IotDevice : hosts
    SalinityReading ||--o| RiskAssessment : evaluates
    SalinityReading ||--o{ AgentRun : triggers
    RiskAssessment ||--o{ Advisory : informs
    IotDevice ||--o{ DeviceCalibration : tracks
```

### Tracked Migrations
1. `20261128000001_open_source_ai_auth_iot/migration.sql` — Adds `SalinityReading.deviceId`, `User.passwordHash` & `role`, and creates `ChatMessage` and `IotDevice`.
2. `20261128000002_data_quality_iot_calibration/migration.sql` — Adds `Farm.archivedAt`, `IotDevice` protocol/health columns (`status` default `'PENDING'`), `SalinityReading` data-quality/provenance columns, and creates `DeviceCalibration`.
- **Schema Observation:** `SalinityReading.deviceId` is a plain indexed string without a foreign-key constraint to `IotDevice.deviceId`, allowing `MANUAL` and `SIMULATOR` readings to store `null` or virtual IDs safely without FK errors.

---

## SECTION 9 — FARM MANAGEMENT SYSTEM

- **Creation (`POST /api/farms`, `AddFarmModal.jsx`):** Validates `farmSchema` (names, district, location, `landArea > 0`, `currentCrop`, `soilType`, `irrigationSource`, `latitude` `-90..90`, `longitude` `-180..180`). Rejects case-insensitive duplicate `(farmName, district)` with HTTP `409`. Optionally runs `processReading()` if `initialReading` contains numeric `soilEC`, `groundwaterEC`, and `tds`.
- **Listing & Filtering (`GET /api/farms`, `FarmsList.jsx`):** Excludes `archivedAt !== null` by default (`includeArchived=true` overrides). Filters by `userId` for `FARMER` role.
- **Detail Inspection (`GET /api/farms/:id`, `FarmDetail.jsx`):** 9 tabs (`Overview`, `Digital Twin`, `Risk Explained`, `Charts`, `AI Advisory`, `Alerts`, `Agent Activity`, `Manual Entry`, `Chat`).
- **Editing & Archival (`PUT /api/farms/:id`, `DELETE /api/farms/:id`):** Partial updates via `farmSchema.partial()`. Deleting a farm with existing readings performs a **soft archive** (`archivedAt = new Date()`) unless `hard=true` AND `req.user?.role === 'ADMIN'`.

```mermaid
flowchart LR
    C["Create Farm (POST /api/farms)"] -->|"Duplicate Name+District"| ERR["409 Conflict"]
    C -->|"Valid (+ optional initialReading)"| ACT["Active Farm (archivedAt = null)"]
    ACT -->|"Readings & Risk"| MON["Monitoring, AI Advisories, Alerts, Chat"]
    ACT -->|"PUT /api/farms/:id"| ACT
    ACT -->|"DELETE (has readings)"| ARCH["Soft Archived (archivedAt set)"]
    ACT -->|"DELETE (0 readings or ADMIN ?hard=true)"| DEL["Hard Deleted (Cascade)"]
```

---

## SECTION 10 — SALINITY RISK ANALYSIS ENGINE

Implemented purely deterministically in `server/src/engine/riskEngine.js` and `riskExplainer.js`. **LLMs never compute or alter risk scores.**

### Thresholds & Weights (`THRESHOLDS`)
| Metric | `LOW` (`<=`) | `MEDIUM` (`<=`) | `HIGH` (`<=`) | `CRITICAL` (`>`) | Weight in Composite Score |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Soil EC (`dS/m`)** | `2.0` | `4.0` | `8.0` | `> 8.0` | **0.45** (45%) |
| **Groundwater EC (`dS/m`)** | `1.5` | `3.0` | `6.0` | `> 6.0` | **0.35** (35%) |
| **TDS (`ppm`)** | `1000` | `2000` | `4000` | `> 4000` | **0.20** (20%) |
| **Soil pH** | Optimal: `5.5 – 7.5` | — | — | Outside optimal | Qualitative modifier (`0` pts) |

### Exact Mathematical Formulas
1. **Piecewise Subscore `calcECScore(value, type)`** (for `t = THRESHOLDS[type]`):
   - If `value <= t.LOW`: $\text{round}\left(\frac{\text{value}}{t.\text{LOW}} \times 25\right)$
   - Else if `value <= t.MEDIUM`: $\text{round}\left(25 + \frac{\text{value} - t.\text{LOW}}{t.\text{MEDIUM} - t.\text{LOW}} \times 25\right)$
   - Else if `value <= t.HIGH`: $\text{round}\left(50 + \frac{\text{value} - t.\text{MEDIUM}}{t.\text{HIGH} - t.\text{MEDIUM}} \times 25\right)$
   - Else (`value > t.HIGH`): $\min\left(100,\; \text{round}\left(75 + \frac{\text{value} - t.\text{HIGH}}{t.\text{HIGH}} \times 25\right)\right)$
2. **Composite Risk Score:**
   $$\text{riskScore} = \text{round}\left(S_{\text{soil}} \times 0.45 + S_{\text{gw}} \times 0.35 + S_{\text{tds}} \times 0.20\right)$$
3. **Risk Level Classification (`scoreToLevel`):** `< 25` → `LOW`, `25–49` → `MEDIUM`, `50–74` → `HIGH`, `>= 75` → `CRITICAL`.
4. **Trend Window (`calcTrend`):** Requires `history.length >= 2`. Compares $\text{avgEC}_{\text{current}} = (\text{soilEC} + \text{groundwaterEC})/2$ against oldest reading $\text{avgEC}_{\text{baseline}}$ in the 10-reading window:
   - $\Delta \ge +20\%$ → `RAPIDLY_WORSENING`
   - $+5\% \le \Delta < +20\%$ → `WORSENING`
   - $\Delta \le -5\%$ → `IMPROVING`
   - Otherwise → `STABLE`

### Worked Example (Seeded Critical Scenario: `soilEC = 9.0`, `groundwaterEC = 7.19`, `tds = 4600`)
- $S_{\text{soil}} = \min(100, \text{round}(75 + ((9.0 - 8.0)/8.0) \times 25)) = \text{round}(78.125) = 78$ → Soil contribution: $\text{round}(78 \times 0.45) = 35$
- $S_{\text{gw}} = \min(100, \text{round}(75 + ((7.19 - 6.0)/6.0) \times 25)) = \text{round}(79.958) = 80$ → GW contribution: $\text{round}(80 \times 0.35) = 28$
- $S_{\text{tds}} = \min(100, \text{round}(75 + ((4600 - 4000)/4000) \times 25)) = \text{round}(78.75) = 79$ → TDS contribution: $\text{round}(79 \times 0.20) = 16$
- **Composite `riskScore`:** $\text{round}(78 \times 0.45 + 80 \times 0.35 + 79 \times 0.20) = \text{round}(35.1 + 28.0 + 15.8) = 79$ (`CRITICAL`).

### Edge Cases
- Missing or `NaN` `soilEC`/`groundwaterEC`/`tds` returns `riskLevel: 'INSUFFICIENT_DATA'`, `riskScore: 0`, `triggerAgents: false`.
- `UNCALIBRATED`, `STALE`, or `SUSPECT` readings compute risk normally but flag `dataConfidence: 'LOW_DATA_CONFIDENCE'`.

---

## SECTION 11 — AI AND MULTI-AGENT SYSTEM

### Provider Abstraction & Runtime (`server/src/ai/providers/`, `aiService.js`)
- **Base Interface (`AIProvider.js`):** Abstract class defining `healthCheck()`, `getMetadata()`, `generateText()`, `generateChat()`, and `generateStructured()`.
- **Factory (`providerFactory.js`):** Validates `aiConfig` (`validateAIConfig()`) and returns a singleton `OllamaProvider` (`AI_PROVIDER=ollama`, default) or `MockAIProvider` (`AI_PROVIDER=mock`, used in offline unit tests).
- **Ollama Integration (`OllamaProvider.js`):**
  - Health check: `GET ${baseUrl}/api/tags` (`5000 ms` AbortController timeout); verifies installed model matches `OLLAMA_MODEL` (default `qwen2.5:3b`).
  - Inference: `POST /api/chat` (`stream: false`, `format: 'json'` for structured agents) and `POST /api/generate`, with `AI_REQUEST_TIMEOUT_MS` (`60000 ms`) and up to `AI_MAX_RETRIES` (`2`, skipped on HTTP `404`).
  - Registered Models (`modelRegistry.js`): `qwen2.5:3b` (Apache-2.0, 32K ctx, 4 GB RAM, `en`/`hi`/`gu`), `qwen2.5:7b` (8 GB RAM), `gemma3:4b` (6 GB RAM), `llama3.2:3b` (4 GB RAM, `en`/`hi`).
- **Schema Validation & Repair (`aiService.js`):**
  - `generateStructuredAI(agentName, prompt)` validates parsed JSON against `AGENT_OUTPUT_SCHEMAS[agentName]` (Zod).
  - If validation fails, executes **1 bounded repair attempt** sending the raw invalid output + Zod issues back to the provider. If repair fails, returns `{ success: false, isFallback: true, errorType: 'VALIDATION' }` so the caller uses deterministic fallbacks.

### Six Specialist Agents + Conversational & Insight Services

| Agent / Service | File Path | Role & Trigger Condition | Output Schema / Format & Fallback | Status |
| :--- | :--- | :--- | :--- | :--- |
| **1. Monitoring Agent** | `agents/monitoringAgent.js` | Analyzes Soil/GW EC, TDS, pH, and last 5 readings. Runs when `triggerAgents` is `true` | `MonitoringAgent` Zod schema (`conditionSummary`, `keyFindings`, `trendInterpretation`, `requiresIntervention`, `interventionUrgency`); `aiService.generateFallback` | **Implemented & Tested (Mock/Fallback)** |
| **2. Crop Advisory Agent** | `agents/cropAdvisoryAgent.js` | Evaluates current crop stress & recommends salt-tolerant Gujarat crops. Runs on `MEDIUM`, `HIGH`, `CRITICAL` | `CropAdvisoryAgent` Zod schema (`currentCropAssessment`, `stressRisk`, `recommendations[]`, `immediateActions[]`); fallback recommends Barley, Desi Cotton, Date Palm | **Implemented & Tested (Mock/Fallback)** |
| **3. Irrigation Agent** | `agents/irrigationAgent.js` | Evaluates `groundwaterEC`, `tds`, `waterLevel`, drainage. Runs on `HIGH`, `CRITICAL` | `IrrigationAgent` Zod schema (`waterQualityAssessment`, `irrigationGuidance[]`, `monitoringPriorities[]`, `practicestoAvoid[]`, `drainageConsiderations`, `whenToSeekExpert`) | **Implemented & Tested (Mock/Fallback)** |
| **4. Land Reclamation Agent** | `agents/landReclamationAgent.js` | Phased immediate/short-term/long-term soil reclamation & gypsum precautions. Runs on `HIGH`, `CRITICAL` | `LandReclamationAgent` Zod schema (`immediateActions[]`, `shortTermActions[]`, `longTermMonitoring[]`, `precautions[]`, `whenExpertIsNeeded`) | **Implemented & Tested (Mock/Fallback)** |
| **5. Farmer Alert Agent** | `agents/farmerAlertAgent.js` | Translates risk into plain-language alert (`en`/`hi`/`gu`, `max_new_tokens: 900`). Runs on `HIGH`, `CRITICAL`, or `WORSENING` `MEDIUM` | `FarmerAlertAgent` Zod schema (`alertTitle`, `greeting`, `situationExplained`, `riskInPlainLanguage`, `topThreeActions[]`, `encouragingClose`); localized EN/HI/GU fallback templates | **Implemented & Tested (Mock/Fallback)** |
| **6. Coastal Farmland Health Agent** | `agents/coastalFarmlandHealthAgent.js` | Holistic `HEALTH_SUMMARY` combining reading, risk, top 3 advisories, and active alerts. Always runs last when `triggerAgents` is `true` | `CoastalFarmlandHealthAgent` Zod schema (`overallHealth`: `GOOD\|WATCH\|AT_RISK\|CRITICAL`, `healthScore`, `salinityStatus`, `mainRisk`, `topActions[]`, `urgency`); local `buildDeterministicFallback` | **Implemented & Tested (Mock/Fallback)** |
| **Chat Advisor** | `agents/chatAdvisor.js` | Multi-turn `en`/`hi`/`gu` conversational assistant (`POST /api/chat`) | Plain text + topic-aware localized fallback (`buildTopicFallback`); guarded by `domainClassifier.js` | **Implemented & Tested** |
| **Dashboard Insight Service** | `ai/insightService.js` | 5-min cached, prioritized Dashboard `AI INSIGHT` (`GET /api/farms/:id/insight`) | JSON `{ title, whatHappened, whyItMatters, actions[] }` + deterministic EN/HI/GU fallback | **Implemented & Tested** |

### Multi-Agent Orchestration Flow (`orchestrator.js`)
1. **Trigger Gate:** Skips execution if `!riskResult.triggerAgents` (`LOW` risk and `STABLE`/`IMPROVING` trend).
2. **Phase 1 (Parallel Specialist Agents):** Executes non-alert agents from `selectAgents()` with `runWithConcurrency` (`aiConfig.maxConcurrent = 2`), logging `AgentRun` (`RUNNING` → `COMPLETED`/`FAILED`) and saving `Advisory` records.
3. **Phase 2 (Alert Generation):** If `FarmerAlertAgent` is selected, runs sequentially in `targetLang`, saves `Advisory`, and calls `createAlert()` (15-minute deduplication per `farmId` + `severity`).
4. **Phase 3 (Holistic Summary):** Executes `CoastalFarmlandHealthAgent`, saves `HEALTH_SUMMARY` `Advisory`, and emits `orchestrator:completed`.

### AI Limitations
- Local `3B` models (`qwen2.5:3b`) can exhibit higher latency on CPU-only hosts (`~0.4s–5.7s` observed) and occasional Hindi/Gujarati phrasing or JSON formatting failures (handled via 1 repair retry + deterministic fallback).
- The AI never independently verifies agronomy advice; `riskEngine.js` thresholds are provisional, and hallucinations are mitigated—not mathematically eliminated—by grounding prompts in DB context.

---

## SECTION 12 — AI FARM ADVISOR AND CHATBOT

- **Frontend (`AIAdvisoryPage.jsx`, `AIChatAdvisor.jsx`):**
  - Displays farm selector, `Advisory Language` buttons (`English`, `हिंदी`, `ગુજરાતી`), `Clear` button, message history, 4 inline quick pills (when `messages.length <= 2`), and 5 synchronized sidebar `SUGGESTED QUESTIONS`.
  - Language state syncs via `localStorage['salinity-shield-lang']` and `window` `advisory-language-change` custom event (shared with `Dashboard.jsx`).
  - Clicking a Suggested Question dispatches `window` `advisory-question` event to `AIChatAdvisor`.
- **Server-Side Farm-Only Domain Guard (`domainClassifier.js`, `chat.routes.js`):**
  - Before querying sensor/risk records or invoking Ollama, `classifyQuestion(question)` classifies input into `FARM_RELATED`, `NON_FARM`, `AMBIGUOUS`, or `UNSAFE`.
  - Blocks programming requests (e.g., `"Generate a C program for addition"`), trivia, jokes, personal advice, adversarial `"farm game"` / `"joke about a farm"` framing, and prompt-injection attempts (`reveal system prompt`, `ignore previous instructions`), while allowing agri-tech queries (`"How can I use Python to analyze my farm's salinity readings?"`).
  - Returns localized `en`/`hi`/`gu` polite rejection (`provider: 'domain-guard'`, `model: 'policy-v1'`) without leaking farm risk scores or EC readings.
- **Database Persistence & Clear Workflow (`chat.routes.js`, `AIChatAdvisor.jsx`, `api.js`):**
  - Conversations persist in PostgreSQL `ChatMessage` scoped by `(farmId, userId)` (max 30 retrieved on load, last 10 passed as LLM history), plus audit entries in `Advisory` (`type: 'CHAT'`).
  - Clicking **Clear**: increments `generationRef.current`, aborts any in-flight `fetch` (`AbortController`), calls `DELETE /api/chat/:farmId/history` (omitting `Content-Type: application/json` when body is empty so Fastify accepts it), and shows an error banner with **Retry** if deletion fails. On the backend, `lastClearedAt` tracks clear timestamps per `(farmId, userId)` so an in-flight `POST /api/chat` started before Clear returns `499` instead of persisting stale rows.

---

## SECTION 13 — FORECASTING AND TREND ANALYSIS

Implemented in `server/src/engine/forecastEngine.js` (`computeForecast(readings)`), exposed at `GET /api/farms/:id/forecast`, and rendered in `ForecastPage.jsx`.

- **Minimum Data Requirement:** `MIN_READINGS_FOR_FORECAST = 5`. Fewer than 5 readings returns `{ sufficient: false }`.
- **Genuine vs. Simulator Separation:** `analytics.routes.js` queries non-`INVALID`, non-`SIMULATOR` readings first; uses `SIMULATOR` readings only if genuine readings `< 5` AND `?includeSimulator=true` is passed (note: `client/src/lib/api.js` currently calls `/farms/${farmId}/forecast` without `?includeSimulator=true`).
- **Algorithm:** Ordinary least-squares linear regression (`linearRegression(values)`) over sequential index `0..n-1` for `soilEC`, `groundwaterEC`, and `tds`.
- **Rate Normalization:** `readingsPerDay = rawDaySpan < 1 ? 1 : Math.min(4, ordered.length / daySpan)` prevents rapid simulator bursts from distorting multi-day slopes.
- **Outputs:**
  - `projections`: `7d`, `30d`, `90d` (`soilEC`, `groundwaterEC`, `tds`, `riskScore`, `riskLevel`).
  - `timeToCriticalDays`: days until `soilEC >= 8.0` or `groundwaterEC >= 6.0` (if positive slope and not `alreadyCritical`).
  - `chartHistory` (last 20) + `forecastPoints` (`+7d`, `+14d`, `+21d`, `+28d`).
  - `confidence` (`0–100%` from $0.6 \cdot R^2_{\text{soil}} + 0.4 \cdot R^2_{\text{gw}}$) labeled `MODERATE` (`>=70`), `LOW` (`>=40`), or `VERY_LOW` (`<40`), with an explicit disclaimer that estimates are linear model projections, not validated field predictions.

---

## SECTION 14 — WHAT-IF SIMULATOR

### A. Policy / Intervention What-If Engine (`whatIfEngine.js`, `WhatIfPage.jsx`)
Evaluates **5 deterministic scenarios** against a farm's latest reading and risk score (`POST /api/farms/:id/what-if`):

| Scenario ID | Label | Timeframe | `soilEC` Mult | `gwEC` Mult | `tds` Mult | `moisture` Delta | `soilPH` Delta |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `CONTINUE_CURRENT` | Continue Current Practice | 4 wks | `1.00` | `1.00` | `1.00` | `0` | `0` |
| `SWITCH_CROP` | Switch to Salt-Tolerant Crop | 4 wks | `0.92` | `0.95` | `0.93` | `+3` | `0` |
| `IMPROVE_IRRIGATION` | Improve Irrigation Management | 6 wks | `0.82` | `0.85` | `0.80` | `+5` | `+0.2` |
| `IMPROVE_DRAINAGE` | Improve Drainage | 8 wks | `0.78` | `0.75` | `0.76` | `-2` | `+0.1` |
| `COMBINED` | Combined Intervention | 8 wks | `0.65` | `0.62` | `0.63` | `+4` | `+0.3` |

Calculates simulated `riskScore`, `riskLevel`, `farmHealth` (`0–100` incorporating moisture and optimal pH `5.5–7.5` bonuses), `cropVulnerability`, `waterStress`, and `delta`, paired with a 2–3 sentence `generateChatAI` explanation in `en`/`hi`/`gu`. All results are **synthetic heuristic estimates**.

### B. Virtual Sensor Simulator (`SimulatorPage.jsx`, `SensorSimulator.jsx`)
Provides **11 scenarios** emitting synthetic readings (`source: 'SIMULATOR'`) or device state transitions:
- **8 Telemetry Scenarios** (`POST /api/readings` with `source: 'SIMULATOR'`):
  1. `normal` (Normal Coastal Baseline: Soil EC `1.6`, GW EC `1.1`, TDS `720`)
  2. `gradual` (Gradual Intrusion: incremental rise per tick)
  3. `spike` (Sudden Tidal Spike: Soil EC `9.2`, GW EC `7.5`, TDS `4800`)
  4. `recovery` (Post-Rain Recovery: Soil EC `1.8`, GW EC `1.3`, TDS `850`)
  5. `monsoon` (Monsoon Leaching: Soil EC `1.2`, GW EC `0.9`, TDS `580`, Moisture `72%`)
  6. `stale` (Stale Reading: timestamp backdated 36 hours, `qualityStatus: 'STALE'`)
  7. `invalid` (Invalid Fault Payload: negative Soil EC `-2.5`, `qualityStatus: 'INVALID'`, `validationFlags: ['OUT_OF_RANGE_SOIL_EC']`)
  8. `low_battery` (Low Battery Node: `batteryLevel: 11`, `signalRssi: -92`)
- **3 Device Connectivity Scenarios** (`POST /api/demo/virtual-device-status`):
  9. `poor_signal` (`ACTIVE`, `signalRssi: -108`)
  10. `offline` (`OFFLINE`, `signalRssi: -115`)
  11. `reconnect` (`ACTIVE`, `batteryLevel: 85`, `signalRssi: -70`)
- Supports **Start**, **Pause**, **Resume**, **Stop**, **Single Step**, interval control (`2s`/`5s`/`10s`/`30s`), and **Demo Reset** (`POST /api/demo/reset` with `{ confirm: true }`).

```mermaid
flowchart LR
    SEL["Select Farm & Scenario (1 of 11)"] --> TYPE{"Telemetry or Device Status?"}
    TYPE -->|"Telemetry (1-8)"| POST_R["POST /api/readings (source: SIMULATOR)"]
    POST_R --> PIPE["readingPipeline -> Risk Engine -> Orchestrator"]
    PIPE --> DB[("PostgreSQL")]
    PIPE --> SIO["Socket.IO Live UI Update"]
    TYPE -->|"Device State (9-11)"| POST_D["POST /api/demo/virtual-device-status"]
    POST_D --> DB
    POST_D --> SIO
```

---

## SECTION 15 — IOT AND HARDWARE-READY ARCHITECTURE

### Software Architecture vs. Physical Hardware Reality
Salinity Shield AI implements a **software-ready multi-protocol ingestion layer** (`iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `sensorRegistry.js`) and an **ESP32 Arduino template** (`firmware/esp32_salinity_node/esp32_salinity_node.ino`).

| Hardware / Integration Item | Current Status | Evidence in Repository |
| :--- | :--- | :--- |
| Physical Soil EC / GW EC / pH / Moisture / Water-Level Sensors | **Not Implemented / Not Connected** | No physical sensor drivers or GPIO/RS485 Modbus polling in `.ino` (lines 74–79 hardcode `0.0` / `7.0`) |
| ESP32 Firmware (`esp32_salinity_node.ino`) | **Template Only (Not Hardware-Tested)** | Contains `YOUR_WIFI_SSID`, `YOUR_SERVER_HOST`, `YOUR_DEVICE_API_KEY` placeholders; compiles/runs conceptually only |
| Live Field Telemetry Collection | **Not Verified / None Collected** | Seeded and simulator readings are synthetic (`source: 'SIMULATOR'`) |
| HTTP Ingestion (`POST /api/iot/telemetry`) | **Implemented & Unit-Tested (Software)** | `iotService.js`, `iot.routes.js`, `migrationRegression.test.mjs` |
| MQTT Broker Integration (`mqttAdapter.js`) | **Implemented (Software) — Unverified Live** | `MQTT_ENABLED=false` in `server/.env`; `mosquitto/config/mosquitto.conf` configured for Docker |
| LoRaWAN / ChirpStack Webhook (`lorawanAdapter.js`) | **Implemented (Software) — Unverified Live** | `POST /api/iot/lorawan/uplink` implemented with `fCnt` replay protection; no live gateway tested |

### Supported Sensor Bounds (`sensorRegistry.js`, Telemetry Contract `v1.0`)
- `soilEC`: `0–50 dS/m` (outlier `>25`; KCl `1.413` & `12.88 mS/cm` calibration standards)
- `groundwaterEC`: `0–50 dS/m` (outlier `>25`)
- `tds`: `0–50000 ppm` (outlier `>25000`; flags `isTdsDerived` when computed from EC)
- `soilPH`: `3–11 pH` (outliers `<4.0` or `>9.5`; pH `4.01/7.00/10.01` buffers)
- `moisture`: `0–100 %`; `waterLevel`: `0–50 m`

```mermaid
flowchart LR
    subgraph FutureHW["FUTURE HARDWARE (Not Yet Connected)"]
        SENS["Field Sensors: Soil EC, GW EC, TDS, pH, Moisture, Water Level"]
        MCU["ESP32 / LoRaWAN Node (Template Only)"]
        GW["LoRaWAN Gateway + ChirpStack / Mosquitto Broker"]
        SENS -.->|"RS485 / ADC (Planned)"| MCU
        MCU -.->|"Wi-Fi HTTP / MQTT / LoRaWAN"| GW
    end

    subgraph ImplementedSW["IMPLEMENTED SOFTWARE ADAPTERS"]
        HTTP_EP["POST /api/iot/telemetry (x-device-key)"]
        MQTT_AD["mqttAdapter.js (<prefix>/+/telemetry, QoS 1)"]
        LORA_AD["POST /api/iot/lorawan/uplink (x-lorawan-secret + fCnt)"]
        SVC["iotService.js (Key Hash, Calibration, Quality Gate)"]
        PIPE["readingPipeline.js -> Risk Engine -> AI Orchestrator"]
    end

    subgraph SimSW["CURRENTLY ACTIVE SIMULATOR"]
        SIM["SensorSimulator.jsx -> POST /api/readings (source: SIMULATOR)"]
    end

    MCU -.->|"HTTP"| HTTP_EP
    GW -.->|"MQTT"| MQTT_AD
    GW -.->|"Webhook"| LORA_AD
    HTTP_EP --> SVC
    MQTT_AD --> SVC
    LORA_AD --> SVC
    SVC --> PIPE
    SIM --> PIPE
```

---

## SECTION 16 — DEVICE MANAGEMENT AND TELEMETRY

- **Onboarding (`POST /api/iot/devices`, `IotDevicesPage.jsx`):** Registers `IotDevice` (`PENDING` status), generates a one-time `ss_dev_<48 hex>` API key, stores only `SHA-256(apiKey)` (`apiKeyHash`), and returns a `configBundle` (`telemetryEndpoint`, `heartbeatEndpoint`, `mqttTopic`, `headerName: 'x-device-key'`).
- **Key Rotation & Revocation:** `POST /api/iot/devices/:deviceId/rotate-key` replaces `apiKeyHash` immediately; `PUT /api/iot/devices/:deviceId/revoke` sets `status: 'REVOKED'` (blocks telemetry & heartbeat with `403`).
- **Heartbeat & Online Status:** `POST /api/iot/devices/:deviceId/heartbeat` updates `lastHeartbeatAt`, `lastSeenAt`, `batteryLevel`, `signalRssi`, and sets `ACTIVE`. `computeDeviceOnlineStatus` marks devices `OFFLINE` if silence exceeds `DEVICE_OFFLINE_THRESHOLD_MS` (`900000 ms` / 15 min).
- **Calibration (`DeviceCalibration`):** `POST /api/iot/devices/:deviceId/calibrations` logs sensor field, method, reference standard, `PASS|ADJUSTED|FAIL`, and `nextReviewAt`. Telemetry ingestion checks the latest calibration and adds `UNCALIBRATED_SENSOR` if missing, `FAIL`, or overdue.
- **Validation & Quality Statuses:**
  - `INVALID` (`422` HTTP): wrong numeric types, out-of-range bounds, or `>1h` future timestamps (`FUTURE_TIMESTAMP`). **Persisted in `SalinityReading` with `rawPayload` for audit**, but blocked from risk scoring and AI orchestration.
  - `STALE`: timestamp older than `STALE_READING_THRESHOLD_MS` (`24h`).
  - `SUSPECT`: exceeds high/low outlier thresholds.
  - `UNCALIBRATED`: missing/failed/expired calibration.
  - `DUPLICATE` (`200` HTTP): matched `(farmId, deviceId)` with same `messageId` or `timestamp`.
- **ESP32 Offline Ring Buffer:** `esp32_salinity_node.ino` buffers up to `12` failed JSON payloads in RAM and flushes FIFO on reconnect (`flushOfflineBuffer()`).

---

## SECTION 17 — ALERT MANAGEMENT

- **Generation Rules:** Alerts are generated **only** by deterministic risk rules triggering `FarmerAlertAgent` inside `orchestrator.js`:
  - Triggered when `riskLevel` is `HIGH` or `CRITICAL`, or `MEDIUM` with `WORSENING`/`RAPIDLY_WORSENING` trend.
  - (`POST /api/demo/reset` also seeds synthetic `[DEMO]` alerts for `HIGH`/`CRITICAL` demo farms.)
- **Deduplication:** `createAlert()` checks for an existing `ACTIVE` alert with the same `farmId` and `severity` within the last **15 minutes** before creating a new row (`status: 'ACTIVE'`), then emits `alert:created` via Socket.IO.
- **Lifecycle & UI (`AlertsPage.jsx`, `FarmDetail.jsx`):**
  - Lists alerts with severity counters (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), farm/status filters (`ACTIVE`, `RESOLVED`, `all`), and **Investigate** link to `/farms/:farmId`.
  - **Resolution:** `PUT /api/alerts/:id/resolve` checks `canAccessFarm`, sets `status: 'RESOLVED'` and `resolvedAt: new Date()`. Note: there is no separate `"ACKNOWLEDGED"` state—only `ACTIVE` and `RESOLVED`.

```mermaid
stateDiagram-v2
    [*] --> RiskEvaluated: New non-INVALID Reading
    RiskEvaluated --> NoAlert: LOW or STABLE/IMPROVING MEDIUM
    RiskEvaluated --> DedupCheck: HIGH / CRITICAL / Worsening MEDIUM
    DedupCheck --> Suppressed: ACTIVE alert with same severity < 15m ago
    DedupCheck --> ACTIVE: FarmerAlertAgent completes -> prisma.alert.create
    ACTIVE --> RESOLVED: PUT /api/alerts/:id/resolve (sets resolvedAt)
```

---

## SECTION 18 — MAPS AND REGIONAL VISUALIZATION

- **Mapping Library & Tiles (`LeafletRiskMap.jsx`):** Uses `leaflet` (`1.9.4`) with free OpenStreetMap tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`, `maxZoom: 19`, no API key required). Centered on Gujarat (`[22.2587, 71.1924]`, default zoom `7`).
- **Sizing & Lifecycle:** Calls `requestAnimationFrame(() => map.invalidateSize())` on mount and attaches a `ResizeObserver` to re-run `invalidateSize()` whenever CSS Grid/panel height changes (eliminating black unloaded tile regions). Cleans up observer, animation frame, and `map.remove()` on unmount.
- **Markers & Popups:** SVG `L.divIcon` markers colored by `riskLevel` (`LOW` `#45D483`, `MEDIUM` `#F5B942`, `HIGH` `#FF554D`, `CRITICAL` `#FF2D78`), with dashed outer rings for `CRITICAL`.
  - On `Dashboard.jsx` (`showPopup = true`): clicking a marker opens a popup with `"View Farm Details"`. *(Code note: `Dashboard.jsx` passes `selectedFarm={selectedFarmId}` [string ID] while `LeafletRiskMap` checks `selectedFarm?.id`, so Dashboard marker selection highlight/pan-to-farm does not activate from `selectedFarmId` alone.)*
  - On `HeatmapPage.jsx` (`showPopup = false`): clicking a marker selects the farm and updates the right-side `FarmDetailPanel` without an overlapping map popup.
- **Regional Heatmap (`HeatmapPage.jsx`, `GET /api/map/risk`):** Combines 5 risk-count KPI cards, `District` and `Risk` dropdown filters, 60/40 Map + Right Panels (`FarmDetailPanel`, `BY DISTRICT` stacked distribution bars, clickable `FARMS` list).
- **Geographic Accuracy Limitation:** Coordinates are static database fields entered on farm creation or seeded (`21.4627, 72.1525` Bhavnagar; `22.4707, 70.0577` Jamnagar; `22.8329, 69.3534` Kutch); no GPS hardware module is connected.

---

## SECTION 19 — SECURITY AND AUTHENTICATION

### Implemented Controls
| Control | Implementation | Source File |
| :--- | :--- | :--- |
| **Password Hashing** | Async `crypto.scrypt` (`N=16384, r=8, p=1`), 16-byte random salt, 64-byte key, `timingSafeEqual` | `server/src/auth/authService.js` |
| **Session / JWT** | Custom HS256 (`HMAC-SHA256`), `iss: 'salinity-shield-ai'`, `aud: 'salinity-shield-client'`, 24h default TTL, `ss_token` `HttpOnly; SameSite=Lax` cookie (`; Secure` in prod) + `Authorization: Bearer` | `server/src/auth/authService.js`, `auth.routes.js` |
| **RBAC & Ownership** | Roles `FARMER`, `AGRONOMIST`, `ADMIN`; `canAccessFarm(farm, req.user)` enforces farm ownership (`FARMER` scoped to `userId`) | `server/src/auth/authService.js` |
| **Input Validation** | Zod schemas (`readingSchema`, `farmSchema`, `chatSchema`, `registerSchema`, `loginSchema`, `iotDeviceSchema`) + 1 MiB Fastify `bodyLimit` | `server/src/validation/schemas.js`, `server.js` |
| **SQL Injection** | Parameterized queries via Prisma ORM across all routes and services | `server/src/routes/*`, `server/src/db/client.js` |
| **Rate Limiting** | In-memory fixed-window limiter: `auth` (20/15m), `chat` (20/1m), `readings` (60/1m), `iot` (120/1m), `ai-test` (10/1m) | `server/src/security/rateLimiter.js` |
| **Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` | `server/src/server.js`, `client/nginx.conf` |
| **IoT Key Security** | One-time `ss_dev_` key; SHA-256 hashed (`apiKeyHash`) in DB; timing-safe LoRaWAN secret comparison | `server/src/iot/iotService.js`, `lorawanAdapter.js` |
| **AI Domain Guard** | Server-side prompt-injection & non-farm query blocking before DB analytics or LLM invocation | `server/src/ai/domainClassifier.js`, `chat.routes.js` |

### Observed Security Weaknesses & Incomplete Protections
1. **`REQUIRE_AUTH=false` Default:** In `config/env.js` and `server/.env.example`, `REQUIRE_AUTH` defaults to `false`. When `false`, `authenticate()`, `canAccessFarm()`, and Socket.IO allow unauthenticated access to farms, chat, IoT device management, and demo resets.
2. **Permissive `farmSchema` Ownership & `initialReading`:** `POST /api/farms` accepts `userId` in `farmSchema` (`parsed.data.userId || req.user?.sub`), `PUT /api/farms/:id` uses `farmSchema.partial()` (could overwrite `userId`), and `initialReading` on `POST /api/farms` bypasses `readingSchema` validation.
3. **Unauthenticated/Unscoped Global Socket.IO Broadcasts:** `readingPipeline.js`, `orchestrator.js`, and `iotService.js` call `io.emit(...)` globally rather than `io.to('farm:' + farmId).emit(...)`, broadcasting telemetry and alerts to all connected clients.
4. **Demo Reset Access:** `POST /api/demo/reset` has no `ADMIN` role check (`requireRole` is defined in `authService.js` but unused on routes).
5. **No Token Refresh / Revocation List:** JWTs are stateless (`24h` TTL) with no refresh endpoint or server-side token blocklist on logout (logout only clears the `ss_token` cookie).
6. **In-Memory Rate Limiter & Unclamped Limits:** `rateLimiter.js` does not prune expired buckets and has no `trustProxy` setting; `/api/farms/:id/insight`, `/what-if`, and `/risk/explanation` lack rate limiters; `advisories` and `decision-trace` `limit` query params are not clamped against `NaN`/large numbers.

---

## SECTION 20 — REAL-TIME COMMUNICATION

- **Server (`server.js`):** Socket.IO attached to Fastify HTTP server with CORS (`CLIENT_URL`, `localhost:5173`, `localhost:5174`, `credentials: true`). Handshake middleware verifies JWT when present and rejects invalid/missing tokens if `REQUIRE_AUTH=true`.
- **Rooms:** Clients emit `join:farm(farmId)` and `leave:farm(farmId)`. When `socket.user || REQUIRE_AUTH`, `join:farm` checks `canAccessFarm` and emits `error` on denial.
- **Events Emitted:**
  - `reading:received` (global `io.emit`): `{ farmId, reading }`
  - `risk:assessed` (global `io.emit`): `{ farmId, riskAssessment }`
  - `orchestrator:started` / `orchestrator:completed` (global `io.emit`): `{ farmId, readingId, agentsToRun / agentsRan, riskLevel }`
  - `agent:started` / `agent:completed` / `agent:failed` (global `io.emit`): `{ farmId, agentName, status, output? / error? }`
  - `alert:created` (global `io.emit`): `{ farmId, alert }`
  - `device:status` (global `io.emit` in `iotService.js`; room `farm:${farmId}` in `reading.routes.js` & `demo.routes.js`): `{ deviceId, farmId, status, batteryLevel?, signalRssi? }`
- **Client (`lib/socket.js`, `hooks/useFarm.js`, `hooks/useActivityTimeline.js`):** Auto-connects (`reconnectionAttempts: 10`), invalidates TanStack Query keys (`['farms']`, `['farm', id]`, `['agent-runs', id]`, `['decision-trace', id]`, `['map-risk']`), and falls back to `10s–30s` polling if WebSocket disconnects.

---

## SECTION 21 — DATA MANAGEMENT

- **Persistence:** PostgreSQL (`salinity_shield`) stores all farms, readings, risk assessments, advisories, alerts, agent runs, chat messages, users, IoT devices, and calibrations.
- **Seed Data (`server/prisma/seed.js`):** Blocked if `farm.count() > 0` unless `ALLOW_SEED_RESET=true`. Creates 1 demo user (`demo@salinityshield.ai`, no passwordHash) and 3 Gujarat farms (`Bhavnagar A`, `Jamnagar B`, `Kutch C`) with **31 synthetic `SIMULATOR` readings** and `RiskAssessment` rows each, plus sample alerts and advisories.
- **Demo Reset (`POST /api/demo/reset`):** Disabled in production unless `ALLOW_DEMO_RESET=true`. Requires `{ confirm: true }`. Resets only `SIMULATOR` readings, their `RiskAssessment` rows, and alerts on the 3 named demo farms while explicitly preserving `SENSOR` and `MANUAL` readings (`preservedRealData: true`).
- **Backup & Restore (`server/scripts/backup-db.mjs`, `restore-db.mjs`):**
  - `backup-db.mjs`: Runs `pg_dump -Fc` to `server/backups/<db>_<timestamp>.dump` (excluded from Git via `.gitignore`), logs JSON metadata to `backup.log`, and retains the newest `7` dumps (`BACKUP_RETENTION_COUNT`).
  - `restore-db.mjs`: Runs `pg_restore --clean --if-exists` ONLY into a separate `--target-db` (refuses to overwrite the active `DATABASE_URL` database).

---

## SECTION 22 — TESTING AND QUALITY ASSURANCE

### Test Suites Inventory & Execution Results
All 4 offline-capable backend suites (`test:risk`, `test:migration`, `test:insight`, `test:advisor`) were executed directly during this documentation inspection (`2026-12-04`). `test:ai` requires a running Ollama daemon and was not executed in this documentation-only pass (Ollama was offline on port `11434`).

| Suite & File | Command | Coverage | Execution Status (This Inspection) |
| :--- | :--- | :--- | :--- |
| **Risk Engine** (`tests/riskEngine.test.js`) | `npm run test:risk` | LOW/MEDIUM/HIGH/CRITICAL EC scoring, STABLE/WORSENING/IMPROVING trends, `selectAgents`, `triggerAgents` | **Executed & Passed:** `14 passed, 0 failed` |
| **Migration & Regression** (`tests/migrationRegression.test.mjs`) | `npm run test:migration` | `aiConfig`, `promptToMessages`, all 6 agents (`MockAIProvider` + fallbacks), HI/GU `FarmerAlertAgent`, `ChatAdvisor` multi-turn, `scrypt`/JWT auth, IoT key hashing/validation, `ForecastEngine` burst cap, `RiskExplainer` sum | **Executed & Passed:** `9 passed, 0 failed` |
| **Dashboard Insight** (`tests/insightService.test.mjs`) | `npm run test:insight` | Critical `SALINITY_ALERT` (`SIMULATOR`), Normal `PREVENTIVE_HEALTH` (`SENSOR`), >24h `STALE` (`SENSOR_INTELLIGENCE`), empty `INSUFFICIENT_DATA`, `en`/`hi`/`gu` outputs | **Executed & Passed:** `7 passed, 0 failed` |
| **Chat Domain & Ollama** (`tests/chatAdvisorDomain.test.mjs`) | `npm run test:advisor` | 13 `FARM_RELATED` (EN/HI/GU + Python/AI salinity), 10 `NON_FARM` rejections (incl. prompt injection), 3 `AMBIGUOUS`, no data leakage in EN/HI/GU, `OllamaProvider` error diagnostics | **Executed & Passed:** `32 passed, 0 failed` *(Note: live Ollama inference assertion skipped because Ollama was offline on `11434`)* |
| **Live AI Provider E2E** (`tests/aiProviderTest.mjs`) | `npm run test:ai` | `OllamaProvider.healthCheck()` + live `generateChatAI` inference | **Not Executed in This Pass** (requires running Ollama service; previously verified in repo history) |
| **Frontend Build** (`client/package.json`) | `cd client && npm run build` | Vite bundle compilation (`dist/`) | **Not Re-Run in This Pass** (existing `client/dist/assets/` artifacts verified on disk from prior build) |
| **Live Hardware / MQTT / LoRaWAN E2E** | — | Physical ESP32, live Mosquitto broker, physical LoRaWAN gateway | **Not Implemented / Requires Hardware** |

### Testing Gaps
- No automated frontend unit/component test runner (e.g., Vitest / React Testing Library) is configured in `client/package.json`.
- No automated HTTP integration test suite tests Fastify routes against a live PostgreSQL test database in CI (`check_runs: 0` on GitHub).
- Physical sensor, MQTT broker, and LoRaWAN gateway end-to-end tests cannot run without physical hardware.

---

## SECTION 23 — PROJECT SETUP AND INSTALLATION

### Prerequisites
- **Node.js:** `v24.18.0` verified locally (`node:20-alpine` in Dockerfiles)
- **npm:** `11.16.0` verified locally
- **PostgreSQL:** PostgreSQL 16 (`salinity_shield` database)
- **Ollama:** Local runtime (`https://ollama.com/`) with `qwen2.5:3b` pulled (`ollama pull qwen2.5:3b`)
- **Python:** Not required for the application runtime

### Environment Variables (`server/.env.example`)
*Values are omitted for security; configure these in `server/.env`:*
- **AI:** `AI_PROVIDER` (`ollama`), `OLLAMA_BASE_URL` (`http://localhost:11434`), `OLLAMA_MODEL` (`qwen2.5:3b`), `AI_REQUEST_TIMEOUT_MS` (`60000`), `AI_MAX_RETRIES` (`2`), `AI_MAX_CONCURRENT` (`2`), `AI_ENABLE_FALLBACK` (`true`)
- **Database:** `DATABASE_URL` (`postgresql://<user>:<password>@localhost:5432/salinity_shield`)
- **App:** `PORT` (`5000`), `CLIENT_URL` (`http://localhost:5173`), `NODE_ENV` (`development`)
- **Security:** `JWT_SECRET` (required in production), `REQUIRE_AUTH` (`false` in dev, `true` recommended in prod), `AUTH_TOKEN_TTL_SECONDS` (`86400`)
- **IoT / MQTT:** `MQTT_ENABLED` (`false`), `MQTT_BROKER_URL` (`mqtt://localhost:1883`), `MQTT_USERNAME`, `MQTT_PASSWORD`, `MQTT_TOPIC_PREFIX` (`salinity-shield/devices`), `LORAWAN_WEBHOOK_SECRET` (optional in dev; required in prod)

### Setup & Execution Commands
```powershell
# 1. Pull Ollama model (start headless server with `ollama serve` if Windows GUI tray fails)
ollama pull qwen2.5:3b

# 2. Install dependencies & initialize database
cd server
npm install
npx prisma migrate deploy
node prisma/seed.js

cd ..\client
npm install

# 3. Start services (Windows helper or two terminals)
# Option A (Windows): run.bat from project root (auto-starts ollama serve, backend :5000, frontend :5173)
# Option B (Manual):
#   Terminal 1: cd server && node src/server.js
#   Terminal 2: cd client && npm run dev
```
> **Documentation Discrepancy Note:** `README.md` (line 79) instructs running `npm run dev` from the project root, but **no root `package.json` exists**. Use `run.bat` on Windows or run `server` and `client` separately.

---

## SECTION 24 — DEPLOYMENT ARCHITECTURE

| Component | Configuration Present | Verification Status |
| :--- | :--- | :--- |
| **Local Windows Dev (`run.bat`, `install.bat`)** | Auto-starts `ollama serve`, Fastify `:5000`, Vite `:5173` | **Verified locally** (prior runs) |
| **PostgreSQL Container (`docker-compose.yml`)** | `postgres:16-alpine` with `pg_isready` healthcheck & `postgres_data` volume | **Config Exists — Docker Runtime Unverified** |
| **Ollama Container (`docker-compose.yml`)** | `ollama/ollama:latest` (`11434`, `ollama_data` volume; backend uses `http://ollama:11434`) | **Config Exists — Docker Runtime Unverified** |
| **Mosquitto Container (`docker-compose.yml`)** | `eclipse-mosquitto:2` (`1883`, `allow_anonymous false`, requires `mosquitto/config/password.txt`) | **Config Exists — Docker Runtime Unverified** |
| **Backend Container (`server/Dockerfile`)** | `node:20-alpine`, runs `npx prisma migrate deploy && node src/server.js`, `REQUIRE_AUTH=true`, `MQTT_ENABLED=true` | **Config Exists — Docker Runtime Unverified** |
| **Frontend Container (`client/Dockerfile`, `nginx.conf`)** | Multi-stage Vite build → `nginx:1.27-alpine` (`8080:80`), proxies `/api/` and `/socket.io/` to `server:5000` | **Config Exists — Docker Runtime Unverified** |

- **Production Readiness Note:** HTTPS/TLS termination is not configured inside `nginx.conf` or `server.js`; a reverse proxy / load balancer with TLS is required before exposing the platform on public networks (`ss_token` sets `; Secure` when `NODE_ENV=production`).

---

## SECTION 25 — PERFORMANCE AND RESOURCE REQUIREMENTS

### Measured Build & Runtime Artifacts
- **Frontend Production Bundle (`client/dist/assets/`):**
  - JS bundle (`index-BurL1N40.js`): `1,072,446 bytes` (~`1.02 MiB` uncompressed; Vite notes chunk `> 500 kB`)
  - CSS bundle (`index-CKQYNbA6.css`): `75,465 bytes` (~`73.7 KB`)
  - Static images (`hero-coast`: `257,192 B`, `field-aerial`: `221,222 B`)
- **AI Model Footprints (`modelRegistry.js` & `ollama list`):**
  - `qwen2.5:3b` (default): `1.9 GB` disk (`Q4_K_M`), `4 GB` min RAM, `3 GB` recommended VRAM
  - `qwen2.5:7b`: `8 GB` min RAM, `6 GB` recommended VRAM
  - `gemma3:4b`: `6 GB` min RAM, `4 GB` recommended VRAM
  - `llama3.2:3b`: `4 GB` min RAM, `3 GB` recommended VRAM
- **Observed Latency (Prior Live Runs):**
  - Ollama health check (`GET /api/tags`): `~6–39 ms` locally
  - `qwen2.5:3b` chat inference: `~363 ms – 5,662 ms` depending on prompt size and hardware load (estimated longer on CPU-only hosts; bounded by `60,000 ms` timeout)
  - Multi-agent orchestration: Bounded to `AI_MAX_CONCURRENT=2` concurrent agent calls (`orchestrator.js`) to avoid saturating local Ollama VRAM/CPU.

---

## SECTION 26 — CURRENT LIMITATIONS AND KNOWN ISSUES

1. **No Physical Hardware Integration:** `esp32_salinity_node.ino` is a template with hardcoded `0.0`/`7.0` sensor values and `YOUR_*` placeholders; no physical sensors, LoRaWAN gateway, or field telemetry have been tested.
2. **Provisional Agricultural Thresholds:** `riskEngine.js` thresholds (`2.0/4.0/8.0` dS/m Soil EC, `1.5/3.0/6.0` dS/m GW EC) are `2026.1-provisional` engineering rules lacking formal agronomic validation.
3. **Security Defaults (`REQUIRE_AUTH=false`):** Unauthenticated access is allowed by default in dev; `POST/PUT /api/farms` accepts `userId` in `farmSchema` and unvalidated `initialReading`; `POST /api/demo/reset` has no `ADMIN` check; Socket.IO `io.emit` broadcasts globally rather than per farm room.
4. **Frontend Minor Bugs Observed in Source:**
   - `Dashboard.jsx:773` renders `<AddFarmModal onClose={...} />` without `isOpen={addOpen}`, so the Dashboard `+ Add Farm` modal does not open (`AddFarmModal` returns `null` when `!isOpen`).
   - `Dashboard.jsx:682` passes `selectedFarm={selectedFarmId}` (string) to `LeafletRiskMap`, whereas `LeafletRiskMap` expects a farm object (`selectedFarm?.id`).
   - `FarmsList.jsx:149` hardcodes `"1 reading total"` in the `Last Update` table column.
5. **Documentation Discrepancies:** `README.md` references a root `npm run dev` command (no root `package.json` exists) and omits `test:advisor` and `test:insight`.
6. **Unused Legacy Code & Dependencies:** `client/src/components/GoogleRiskMap.jsx` and `@vis.gl/react-google-maps` remain in the client repository despite full migration to Leaflet + OpenStreetMap.
7. **Docker & Live MQTT Unverified:** `docker-compose.yml` and `mosquitto.conf` (`password.txt` not included) have not been verified in a live container stack during this inspection.

---

## SECTION 27 — FUTURE DEVELOPMENT ROADMAP

| Phase | Objective | Required Work & Dependencies | Validation Criteria & Risks |
| :--- | :--- | :--- | :--- |
| **1. Current Prototype** | Software-complete platform | *Implemented:* Web UI, PG+Prisma, deterministic engines, 6-agent AI, simulator, IoT software layer | Verified via 4 offline/unit suites; lacks physical sensors & Docker run |
| **2. Hardware Integration** | Connect real ESP32/RS485/LoRaWAN nodes | Replace placeholder sensor reads in `.ino` with Modbus/ADC drivers; configure Wi-Fi/LoRaWAN keys | Real telemetry passes `validateTelemetryPayload` (`VALID`); risk: waterproof EC probe drift |
| **3. Real-Time Field Monitoring** | Continuous live telemetry | Deploy Mosquitto (`password.txt`) + ChirpStack; enable `MQTT_ENABLED=true`; verify room-scoped Socket.IO | Sustained 5-min polling without dropped packets or false offline alerts |
| **4. Agricultural Validation** | Scientific threshold & advisory calibration | Partner with Gujarat agronomists / soil labs to validate EC/crop/reclamation rules by soil & crop | Sign-off on crop-specific EC thresholds; risk: one-size-fits-all EC bounds misclassifying salt-tolerant crops |
| **5. AI Reliability & Multilingual QA** | Improve HI/GU quality & latency | Benchmark quantized models (`qwen2.5:7b` / `gemma3:4b`) on GPU; evaluate Hindi/Gujarati agricultural phrasing | Consistent JSON schema pass rate without repair retries & verified native-speaker review |
| **6. Pilot Deployment** | Limited coastal farm trial (3–5 farms) | Calibrate probes (`DeviceCalibration`), enable `REQUIRE_AUTH=true`, fix `AddFarmModal` & `farmSchema` `userId` | 30+ days continuous field logs compared against lab EC samples |
| **7. Production Readiness** | Hardened multi-tenant deployment | Enforce HTTPS/TLS, Redis-backed rate limiting, token refresh/revocation, room-scoped Socket.IO, CI/CD + automated backups | Security audit pass, load test, verified `restore-db.mjs` drill |

---

## SECTION 28 — COMPLETE PROJECT FILE INVENTORY

### Root & Infrastructure
- `docker-compose.yml` — Multi-service orchestration (`postgres`, `ollama`, `mosquitto`, `server`, `client`)
- `mosquitto/config/mosquitto.conf` — Mosquitto MQTT broker configuration (`1883`, auth required)
- `firmware/esp32_salinity_node/esp32_salinity_node.ino` & `README.md` — ESP32 HTTP telemetry template with 12-slot ring buffer
- `run.bat`, `install.bat`, `README.md`, `.gitignore` — Windows dev launchers and repo metadata

### Backend (`server/`)
- `package.json`, `.env.example`, `Dockerfile`
- `prisma/schema.prisma`, `prisma/seed.js`, `prisma/migrations/20261128000001_*/`, `prisma/migrations/20261128000002_*/`
- `scripts/backup-db.mjs`, `scripts/restore-db.mjs`
- `src/server.js`, `src/config/env.js`, `src/db/client.js`
- `src/auth/authService.js`, `src/security/rateLimiter.js`, `src/validation/schemas.js`
- `src/pipeline/readingPipeline.js`
- `src/engine/riskEngine.js`, `riskExplainer.js`, `forecastEngine.js`, `whatIfEngine.js`
- `src/ai/aiService.js`, `orchestrator.js`, `domainClassifier.js`, `insightService.js`
- `src/ai/providers/AIProvider.js`, `OllamaProvider.js`, `MockAIProvider.js`, `aiConfig.js`, `modelRegistry.js`, `providerFactory.js`
- `src/ai/agents/` (`monitoringAgent.js`, `cropAdvisoryAgent.js`, `irrigationAgent.js`, `landReclamationAgent.js`, `farmerAlertAgent.js`, `coastalFarmlandHealthAgent.js`, `chatAdvisor.js`)
- `src/ai/prompts/` (`monitoringPrompt.js`, `cropAdvisoryPrompt.js`, `irrigationPrompt.js`, `reclamationPrompt.js`, `farmerAlertPrompt.js`)
- `src/iot/` (`iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `sensorRegistry.js`)
- `src/routes/` (`auth.routes.js`, `farm.routes.js`, `reading.routes.js`, `analytics.routes.js`, `chat.routes.js`, `demo.routes.js`, `iot.routes.js`)
- `src/tests/` (`riskEngine.test.js`, `migrationRegression.test.mjs`, `aiProviderTest.mjs`, `chatAdvisorDomain.test.mjs`, `insightService.test.mjs`)

### Frontend (`client/`)
- `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `Dockerfile`, `nginx.conf`, `.env.example`
- `src/main.jsx`, `src/App.jsx`, `src/index.css`
- `src/context/AuthContext.jsx`
- `src/hooks/` (`useFarm.js`, `useActivityTimeline.js`, `useLanding.js`)
- `src/lib/` (`api.js`, `demoData.js`, `socket.js`, `utils.js`)
- `src/pages/` (`LandingPage.jsx`, `Dashboard.jsx`, `FarmsList.jsx`, `FarmDetail.jsx`, `LiveMonitoring.jsx`, `AlertsPage.jsx`, `DecisionTracePage.jsx`, `ForecastPage.jsx`, `WhatIfPage.jsx`, `AIAdvisoryPage.jsx`, `HeatmapPage.jsx`, `IotDevicesPage.jsx`, `SimulatorPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`)
- `src/components/` (`AIChatAdvisor.jsx`, `ActivityTimeline.jsx`, `AddFarmModal.jsx`, `ExplainableRiskScore.jsx`, `LeafletRiskMap.jsx`, `GoogleRiskMap.jsx` *[unused]*, `ReadingForm.jsx`, `SensorSimulator.jsx`, `charts/SalinityCharts.jsx`, `ui/*`, `landing/*`)

---

## SECTION 29 — IMPORTANT FUNCTIONS, CLASSES, AND LOGIC

| Function / Class / Component | File Path | Purpose | Inputs | Outputs | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `processReading` | `server/src/pipeline/readingPipeline.js` | Deduplicate, persist, gate quality, score risk, schedule AI | `(farmId, data, io)` | `{ reading, riskAssessment, duplicate }` | `prisma`, `riskEngine`, `orchestrator` |
| `calculateRisk` | `server/src/engine/riskEngine.js` | Deterministic 0–100 composite risk & trend | `(reading, history)` | `{ riskLevel, riskScore, trend, triggerAgents, ... }` | `THRESHOLDS`, `TREND_WINDOWS` |
| `explainRisk` | `server/src/engine/riskExplainer.js` | Factor contribution breakdown summing to `riskScore` | `(reading, history, riskResult)` | `{ factors[], scoreBreakdown, historyData }` | `THRESHOLDS` |
| `computeForecast` | `server/src/engine/forecastEngine.js` | Linear regression 7/30/90d forecast & time-to-critical | `(readings[])` | `{ sufficient, projections[], timeToCriticalDays, confidence }` | `riskEngine` |
| `runScenario` | `server/src/engine/whatIfEngine.js` | Deterministic intervention comparison (5 scenarios) | `(farm, reading, risk, scenarioId)` | `{ current, simulated, delta, improved }` | `SCENARIOS`, `THRESHOLDS` |
| `orchestrate` | `server/src/ai/orchestrator.js` | 3-phase bounded-concurrency 6-agent runner & alert creator | `({ farm, reading, riskResult, ... })` | Persists `AgentRun`, `Advisory`, `Alert` | 6 agents, `prisma`, `io` |
| `OllamaProvider` | `server/src/ai/providers/OllamaProvider.js` | HTTP client for `/api/tags`, `/api/chat`, `/api/generate` | `aiConfig` | `{ success, text/data, provider, model, latencyMs }` | `fetch`, `AbortController` |
| `generateStructuredAI` | `server/src/ai/aiService.js` | Structured JSON generation + Zod check + 1 repair retry | `(agentName, prompt, options)` | Validated JSON or fallback indicator | `providerFactory`, `zod` |
| `classifyQuestion` | `server/src/ai/domainClassifier.js` | Farm-only domain & prompt-injection classifier | `(question)` | `{ category, topic, reason }` | RegExp rules |
| `getFarmInsight` | `server/src/ai/insightService.js` | Cached prioritized Dashboard AI Insight + fallback | `({ farm, recentReadings, latestRisk, ... })` | `{ status, category, priority, title, actions[], ... }` | `aiService` |
| `ingestDeviceTelemetry` | `server/src/iot/iotService.js` | Device key auth, calibration check, quality validation, ingestion | `({ deviceId, apiKey, payload, io })` | `{ ok, status, qualityStatus, reading, riskAssessment }` | `prisma`, `sensorRegistry`, `readingPipeline` |
| `handleLorawanUplink` | `server/src/iot/lorawanAdapter.js` | ChirpStack v4 uplink parser & `fCnt` replay check | `(body, io)` | `ingestDeviceTelemetry` result | `prisma`, `iotService` |
| `authenticate` / `canAccessFarm` | `server/src/auth/authService.js` | JWT cookie/Bearer verification & farm ownership guard | `(opts)` / `(farm, user)` | `401` or `req.user` / `boolean` | `node:crypto`, `env.js` |
| `LeafletRiskMap` | `client/src/components/LeafletRiskMap.jsx` | Interactive Gujarat OSM map with `ResizeObserver` | `({ farms, selectedFarm, showPopup, ... })` | Interactive Leaflet DOM map | `leaflet` |
| `AIChatAdvisor` | `client/src/components/AIChatAdvisor.jsx` | Multilingual chat UI with `AbortController` & persistent Clear | `({ farmId, farmName, language, ... })` | Chat interface | `api.chat`, `@tanstack/react-query` |

---

## SECTION 30 — END-TO-END WORKFLOWS

### 1. User Registration & Login
```mermaid
sequenceDiagram
    participant U as User (LoginPage / RegisterPage)
    participant API as auth.routes.js
    participant AUTH as authService.js
    participant DB as PostgreSQL (User)
    U->>API: POST /api/auth/register or /login
    API->>AUTH: hashPassword / verifyPassword (scrypt + timingSafeEqual)
    API->>DB: findUnique / create User
    API->>AUTH: signToken (HS256 JWT)
    API-->>U: 200/201 { user, token } + Set-Cookie: ss_token (HttpOnly)
```

### 2. Farm Creation
```mermaid
flowchart LR
    U["User / AddFarmModal"] -->|"POST /api/farms"| V["Zod farmSchema + Duplicate Check"]
    V -->|"409"| DUP["Duplicate Farm+District Error"]
    V -->|"Valid"| CR["prisma.farm.create"]
    CR -->|"initialReading provided?"| OPT{"Yes?"}
    OPT -->|"Yes"| PIPE["processReading (source: MANUAL)"]
    OPT -->|"No"| RET["201 Farm"]
    PIPE --> RET
```

### 3. Farm Monitoring
```mermaid
flowchart LR
    DB[("PostgreSQL")] -->|"GET /api/farms & /readings"| TQ["TanStack Query (15s-30s poll)"]
    SIO["Socket.IO (reading:received, risk:assessed)"] -->|"Invalidate Queries"| TQ
    TQ --> UI["Dashboard / LiveMonitoring / FarmDetail"]
```

### 4. Risk Score Calculation
```mermaid
flowchart LR
    R["SalinityReading (soilEC, gwEC, tds)"] -->|"Missing/NaN?"| INS["INSUFFICIENT_DATA (0)"]
    R -->|"Valid Numbers"| SUB["calcECScore piecewise 0-100"]
    SUB --> W["0.45*soil + 0.35*gw + 0.20*tds"]
    W --> LVL["<25 LOW | 25-49 MED | 50-74 HIGH | >=75 CRIT"]
    R -->|"History >= 2"| TR["calcTrend vs oldest (+20% / +5% / -5%)"]
```

### 5. Alert Generation
```mermaid
flowchart LR
    RISK["RiskAssessment"] -->|"HIGH / CRITICAL / Worsening MEDIUM"| FA["FarmerAlertAgent (EN/HI/GU)"]
    FA --> DEDUP{"ACTIVE alert same severity < 15m?"}
    DEDUP -->|"Yes"| SKIP["Deduplicated (No Duplicate Row)"]
    DEDUP -->|"No"| INS["prisma.alert.create (ACTIVE)"]
    INS --> EMIT["Socket.IO alert:created"]
```

### 6. AI Farm Advisor Interaction
```mermaid
flowchart LR
    Q["User Question + Lang (en/hi/gu)"] -->|"POST /api/chat"| AUTH["authenticate + canAccessFarm"]
    AUTH --> GUARD["classifyQuestion (domainClassifier.js)"]
    GUARD -->|"NON_FARM / AMBIGUOUS / UNSAFE"| REJ["Localized Domain-Guard Message (No LLM/DB Leak)"]
    GUARD -->|"FARM_RELATED"| CTX["Fetch Farm, Readings, Risk, Forecast, History"]
    CTX --> LLM["OllamaProvider (qwen2.5:3b)"]
    LLM -->|"Online"| ANS["AI Answer -> Persist ChatMessage"]
    LLM -->|"Offline"| FB["Localized Topic-Aware Analytics Fallback"]
```

### 7. Multi-Agent Processing
```mermaid
flowchart TB
    TRIG{"triggerAgents == true?"} -->|"No"| END["Skip Orchestration"]
    TRIG -->|"Yes"| P1["Phase 1 (Concurrency <= 2): Monitoring, Crop, Irrigation, Reclamation"]
    P1 --> P2["Phase 2 (Sequential): FarmerAlertAgent -> createAlert"]
    P2 --> P3["Phase 3: CoastalFarmlandHealthAgent -> HEALTH_SUMMARY Advisory"]
    P3 --> DONE["Emit orchestrator:completed"]
```

### 8. Forecasting
```mermaid
flowchart LR
    REQ["GET /api/farms/:id/forecast"] --> FILT["Exclude INVALID & SIMULATOR (unless <5 & includeSimulator=true)"]
    FILT -->|"< 5 readings"| INSUF["sufficient: false"]
    FILT -->|">= 5 readings"| REG["Linear Regression + readingsPerDay Cap (<=4/d)"]
    REG --> OUT["7d / 30d / 90d Projections + timeToCriticalDays + R² Confidence"]
```

### 9. What-If Simulation
```mermaid
flowchart LR
    SEL["Select Scenario (1 of 5) + Language"] -->|"POST /api/farms/:id/what-if"| ENG["whatIfEngine.runScenario (Apply Multipliers)"]
    ENG --> DELTA["Compute Simulated Risk, Health & Delta"]
    DELTA --> AI["generateChatAI Explanation (en/hi/gu)"]
    AI --> UI["Before/After BarChart & Comparison"]
```

### 10. Sensor Simulator
```mermaid
flowchart LR
    UI["SensorSimulator.jsx (11 Scenarios)"] -->|"Scenarios 1-8"| READ["POST /api/readings (source: SIMULATOR)"]
    UI -->|"Scenarios 9-11"| DEV["POST /api/demo/virtual-device-status"]
    READ --> PIPE["readingPipeline -> Risk -> Agents -> Socket.IO"]
    DEV --> DB[("IotDevice Status")]
```

### 11. Future Hardware Telemetry *(Proposed Hardware + Implemented Software Pathway)*
```mermaid
flowchart LR
    HW["Physical Probes (Not Connected)"] -.->|"RS485/ADC (Future)"| ESP["ESP32 / LoRa Node (Template)"]
    ESP -.->|"HTTP x-device-key"| HTTP["POST /api/iot/telemetry (Implemented)"]
    ESP -.->|"MQTT QoS 1"| MOSQ["Mosquitto -> mqttAdapter.js (Implemented SW)"]
    ESP -.->|"LoRaWAN -> ChirpStack"| LORA["POST /api/iot/lorawan/uplink (Implemented SW)"]
    HTTP & MOSQ & LORA --> SVC["iotService.js -> readingPipeline.js"]
```

### 12. Device Onboarding
```mermaid
flowchart LR
    OP["Operator (IotDevicesPage)"] -->|"POST /api/iot/devices"| GEN["Generate ss_dev_<48hex> + SHA-256 Hash"]
    GEN --> DB[("IotDevice (status: PENDING)")]
    DB --> RET["Return One-Time apiKey + configBundle"]
```

### 13. Backup and Restore
```mermaid
flowchart LR
    BK["node scripts/backup-db.mjs"] -->|"pg_dump -Fc"| DUMP["server/backups/*.dump (Retain 7)"]
    DUMP -->|"node scripts/restore-db.mjs --target-db test_db"| CHK{"targetDb != primary?"}
    CHK -->|"No"| ABORT["Refuse Overwrite"]
    CHK -->|"Yes"| REST["pg_restore --clean --if-exists"]
```

### 14. Deployment Architecture *(Docker Config Exists — Runtime Unverified)*
```mermaid
flowchart LR
    USR["Browser (:8080)"] --> NGINX["client (Nginx 1.27 + React Dist)"]
    NGINX -->|"/api & /socket.io"| SRV["server (Fastify :5000)"]
    SRV --> PG[("postgres:16-alpine")]
    SRV --> OLL["ollama/ollama (:11434)"]
    SRV <--> MOSQ["eclipse-mosquitto:2 (:1883)"]
```

---

## SECTION 31 — PROJECT READINESS ASSESSMENT

| Area | Status | Evidence | Remaining Work |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Implemented & Browser-Tested** | 15 pages in `client/src/pages/`, `client/dist/` compiled | Fix `AddFarmModal` `isOpen` prop on `Dashboard.jsx`; add frontend automated tests; clean unused `GoogleRiskMap.jsx` |
| **Backend** | **Implemented & Verified** | 45 routes across 7 route files + `server.js` | Add global `setErrorHandler`, rate-limit analytics AI routes, clamp `limit` params |
| **Database** | **Verified** | 10 Prisma models, 2 SQL migrations, `seed.js`, backup/restore scripts | Periodic automated backup scheduling in production |
| **AI Runtime (Ollama)** | **Implemented (External Service Dependent)** | `OllamaProvider.js`, `qwen2.5:3b` model registry; live inference verified in prior runs, skipped when Ollama offline | Ensure Ollama daemon auto-start & GPU sizing in target host |
| **Multi-Agent System** | **Implemented & Unit-Tested** | `orchestrator.js` + 6 agents + Zod schemas + repair retry + fallbacks (`test:migration` 9/9) | Live LLM accuracy/JSON reliability benchmarking across all 6 agents |
| **Risk Engine** | **Verified (Unit)** | `riskEngine.js` + `riskExplainer.js` (`test:risk` 14/14, `test:migration` 9/9) | Agronomic validation of `2026.1-provisional` thresholds |
| **Forecasting** | **Implemented & Unit-Tested** | `forecastEngine.js` (`test:migration` burst-cap test) | Real longitudinal field dataset validation |
| **Simulator** | **Simulated / Implemented** | `SensorSimulator.jsx` (11 scenarios), `whatIfEngine.js` (5 scenarios), `POST /api/demo/reset` | Clearly mark synthetic outputs during demos |
| **Authentication** | **Implemented & Unit-Tested** | `scrypt` + HS256 JWT + `ss_token` cookie (`test:migration`) | Enable `REQUIRE_AUTH=true` in production; add token refresh/revocation |
| **Security** | **Partially Implemented** | Rate limiter, Zod, headers, `canAccessFarm`, `domainClassifier` | Fix `farmSchema.userId` exposure, scope Socket.IO emits to farm rooms, add `ADMIN` guard on demo reset |
| **IoT Software** | **Implemented (Software)** | `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `sensorRegistry.js` | Test against live Mosquitto & ChirpStack instances |
| **Physical Hardware** | **Not Implemented** | `esp32_salinity_node.ino` is a placeholder template only | Procure probes/ESP32/LoRaWAN gateway, implement sensor drivers, field-test |
| **Testing** | **Partially Implemented** | 4 backend suites passing (62 assertions total); no frontend test runner or CI | Add Vitest/Playwright CI pipeline + live PostgreSQL API integration tests |
| **Deployment** | **Configured (Unverified in Docker)** | `docker-compose.yml`, Dockerfiles, `nginx.conf` | Execute & verify full `docker compose up` stack + configure TLS/HTTPS |
| **Field Validation** | **Not Implemented** | Provisional thresholds only | Conduct soil-lab calibration & agricultural expert review |
| **Production Readiness** | **Not Ready** | Missing hardware, field validation, TLS, and strict auth defaults | Complete Phases 2–7 of roadmap |
| **Showcase Readiness** | **Verified (Software Prototype)** | Working local UI, seeded demo farms, simulator, live/fallback AI, maps | Start `ollama serve`, Fastify, and Vite; present transparently as software prototype |

**Final Project Classification:** Salinity Shield AI is a **functional software prototype with an IoT-ready architecture**. It is suitable for technical demonstrations, hackathons, and software architecture reviews, and is **not** a field-validated or hardware-deployed agricultural system.

---

## SECTION 32 — GLOSSARY

- **EC (Electrical Conductivity):** Measure of water or soil-extract salt ion concentration in decisiemens per meter (`dS/m`). Higher EC indicates higher salinity.
- **Soil Salinity (`soilEC`):** Salt concentration in the crop root zone (`dS/m`); excess salt restricts water uptake via osmotic pressure.
- **Groundwater Salinity (`groundwaterEC`):** Salt concentration in irrigation borewell/aquifer water (`dS/m`).
- **TDS (Total Dissolved Solids):** Combined inorganic/organic dissolved substances in water, measured in parts per million (`ppm`); approximately $640 \times \text{EC (dS/m)}$ when derived.
- **Saltwater Intrusion:** Inland movement of saline seawater into coastal freshwater aquifers, often exacerbated by groundwater over-extraction.
- **LoRaWAN:** Low-Power Wide-Area Network protocol for long-range, battery-operated rural IoT sensors (e.g., via ChirpStack network server).
- **MQTT:** Lightweight publish/subscribe messaging protocol (`eclipse-mosquitto`) used here for optional IoT telemetry ingestion.
- **Telemetry:** Automated sensor measurements transmitted from remote nodes to the backend (`POST /api/iot/telemetry`).
- **Sensor Calibration:** Comparing probe readings against known reference standards (`1.413` / `12.88 mS/cm` KCl; `pH 4.01/7.00/10.01`) logged in `DeviceCalibration`.
- **Risk Score:** Deterministic `0–100` composite index (`0.45 * soil + 0.35 * gw + 0.20 * tds`) computed in `riskEngine.js`.
- **Deterministic Analytics:** Purely mathematical, reproducible calculations (`riskEngine`, `forecastEngine`, `whatIfEngine`) that do not use LLMs.
- **LLM (Large Language Model):** Generative neural model (default `qwen2.5:3b` via Ollama) used solely to explain verified analytics and converse with farmers.
- **AI Agent:** Specialized prompt + Zod-validated output module (6 agents in `server/src/ai/agents/`) orchestrated on salinity events.
- **Ollama:** Open-source local/self-hosted LLM inference runtime serving HTTP APIs on port `11434`.
- **PostgreSQL & Prisma:** Relational database (`PostgreSQL 16`) and schema/migration ORM (`Prisma 5`).
- **JWT & RBAC:** JSON Web Token (custom HS256 in `ss_token` cookie) and Role-Based Access Control (`FARMER`, `AGRONOMIST`, `ADMIN`).
- **Simulator:** Software generator (`SensorSimulator.jsx`) producing synthetic `SIMULATOR`-tagged readings for demonstration and testing.

---

## SECTION 33 — EXECUTIVE SUMMARY FOR EVALUATORS

- **Problem:** Coastal Gujarat farmers face creeping saltwater intrusion into aquifers and farmland, yet lack accessible tools to track soil/groundwater EC trends, interpret risk before crop damage occurs, and receive actionable guidance in Hindi or Gujarati.
- **Solution:** **Salinity Shield AI** combines deterministic salinity risk scoring, linear trend forecasting, 5-scenario intervention simulation, and a 6-agent local AI advisory system (`English`, `हिंदी`, `ગુજરાતી`) inside a unified coastal intelligence dashboard.
- **Technical Innovation:**
  1. **Deterministic Truth + AI Explanation Separation:** Mathematical engines—never the LLM—compute all risk scores (`0–100`), factor attributions, and regression forecasts, preventing fabricated risk metrics.
  2. **Open-Source Local AI with Zero Vendor Lock-In:** Runs locally on Ollama (`qwen2.5:3b`) with Zod schema validation, bounded repair retries, server-side farm-only domain guarding (`domainClassifier.js`), and localized deterministic fallbacks when offline.
  3. **Hardware-Ready Multi-Protocol IoT Ingestion:** Supports authenticated HTTP telemetry, MQTT, and ChirpStack LoRaWAN webhooks with SHA-256 device keys, calibration tracking, and data-quality gating (`VALID` vs. `SUSPECT`/`INVALID`/`STALE`/`UNCALIBRATED`/`SIMULATOR`).
- **Current Status & Honest Limitations:** The full-stack software platform (15 React pages, 45 Fastify endpoints, 10 PostgreSQL models, 62 passing backend unit/regression checks) is **implemented and verified in software**. Physical field sensors have **not** been connected, `esp32_salinity_node.ino` is a template, Docker deployment is unverified at runtime, and agricultural thresholds (`2026.1-provisional`) require validation with soil scientists prior to field pilot deployment.
- **Real-World Potential:** Once paired with calibrated RS485/LoRaWAN soil-water EC probes and validated regional crop thresholds, the platform provides a privacy-preserving, offline-resilient decision-support backbone for coastal agricultural extension programs.
