# SALINITY SHIELD AI — COMPLETE PROJECT DOCUMENTATION

> **Single Canonical Master Project Encyclopedia** — Updated `2026-12-22` (`main` branch).  
> **Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
> **Target Classification:** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE**  
> **Verification Principle:** Counts, routes, models, and event inventories are generated from the repository by `scripts/count-stats.mjs` plus manual review; see [AUDIT_FINDINGS.md](./docs/AUDIT_FINDINGS.md). Historical snapshots are explicitly archived under `docs/archive/`.

## Table of Contents
- [Part 1 — Project Introduction & Overview](#part-1--project-introduction-and-overview)
- [Part 2 — Problem Statement, Objectives & Solution](#part-2--problem-statement-objectives-and-solution)
- [Part 3 — Complete Technology Stack](#part-3--complete-technology-stack)
- [Part 4 — Complete Project Architecture & Mermaid Diagrams](#part-4--complete-project-architecture)
- [Part 5 — Complete Feature-by-Feature Documentation](#part-5--complete-feature-by-feature-documentation)
- [Part 6 — Complete AI & Machine Learning Explanation](#part-6--complete-ai-and-machine-learning-explanation)
- [Part 7 — Complete Algorithms & Mathematical Formulas](#part-7--complete-algorithms-and-mathematical-formulas)
- [Part 8 — Agricultural Science & Domain Knowledge](#part-8--agricultural-science-and-domain-knowledge)
- [Part 9 — Database & Data Model Documentation (`25` Models, `16` Migrations)](#part-9--database-and-data-model-documentation)
- [Part 10 — Complete Backend API (`87` Routes, `77` OpenAPI Paths, `87` Operations) & Real-Time Specification](#part-10--complete-backend-api--real-time-specification)
- [Part 11 — Frontend Pages & User Workflows (`16` Pages, `18` Routes)](#part-11--frontend-pages-and-user-workflows)
- [Part 12 — IoT, Hardware, Automation & External Integrations](#part-12--iot-hardware-and-automation)
- [Part 13 — Security & Reliability](#part-13--security-and-reliability)
- [Part 14 — Testing & Performance (`22` Suites)](#part-14--testing-and-performance)
- [Part 15 — Complete Project Directory Explanation](#part-15--complete-project-directory-explanation)
- [Part 16 — Dependencies & Libraries](#part-16--dependencies-and-libraries)
- [Part 17 — How the Complete Project Works](#part-17--how-the-complete-project-works)
- [Part 18 — What This Project Actually Achieves](#part-18--what-this-project-actually-achieves)
- [Part 19 — Limitations & Future Scope](#part-19--limitations-and-future-scope)
- [Part 20 — Final Project Status & Technology Summary](#part-20--final-project-status-and-technology-summary)
- [Current Project Status Audit](#current-project-status-audit)

---

# PART 1 — PROJECT INTRODUCTION AND OVERVIEW

## 1.1 Identity & Domain
- **Full Project Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor
- **Project Category:** Agricultural Decision-Support System (DSS), Precision Irrigation & Closed-Loop Farm Automation Prototype, Multi-Agent AI + IoT Platform
- **Project Domain:** Coastal Soil & Groundwater Salinity Management, Agronomic Risk Scoring, Multilingual Farmer Advisory
- **Target Geography:** Coastal Gujarat, India — specifically modeled around **Bhavnagar**, **Jamnagar**, and **Kutch** (with architecture portable to other arid/coastal agricultural belts).
- **Seeded Demonstration Farms (`server/prisma/seed.js`):**
  1. `Coastal Farm — Bhavnagar A` (`21.7645, 72.1519`, Cotton, `4.5 ha`, `APPROVE_TO_ACT`)
  2. `Delta Farm — Jamnagar B` (`22.4707, 70.0577`, Groundnut, `6.2 ha`, `ADVISORY_ONLY`)
  3. `Rann Farm — Kutch C` (`23.0225, 70.1180`, Bajra / Pearl Millet, `8.0 ha`, `ADVISORY_ONLY`)
  4. `Bhavnagar Inland Neighbor — D` (`21.7820, 72.1680`, ~2.5 km inland from Bhavnagar A, Groundnut, `3.5 ha`, `APPROVE_TO_ACT` — enables live ≤ 5 km `RegionalPlumeAlert` demonstrations)

## 1.2 Problem Statement & Background
- **Coastal Soil Salinity:** Excess soluble salts in the root zone increase osmotic pressure, reducing crop water uptake, causing leaf burn, stunted growth, and severe yield loss.
- **Seawater Ingress & Groundwater Salinization:** Excessive borewell pumping along coastal aquifers lowers the freshwater hydraulic head, drawing brackish/saline seawater inland into irrigation aquifers (`ECiw` and `TDS` spikes).
- **Why Existing Approaches Are Insufficient:**
  - Farmers often detect salinity only after visible crop stress or irreversible yield damage.
  - Periodic manual lab tests lack real-time alerting, trend velocity, or automated pump/valve safety cutoffs.
  - Generic LLM chatbots hallucinate numeric risk scores or chemical doses, fail in regional languages (Hindi/Gujarati), and cannot distinguish measured sensor data from synthetic demo readings.
- **Proposed Solution:** Salinity Shield AI combines **deterministic agronomic math** (aligned with BIS IS 11624:2019, ICAR-CSSRI, and FAO-29 guidance, pending expert validation), **real-time IoT/simulator telemetry**, **multi-agent local AI explanations** (Ollama `qwen2.5:3b` + deterministic fallbacks), and **safety-interlocked closed-loop actuation** (`ADVISORY_ONLY` / `APPROVE_TO_ACT` / opt-in `FULL_AUTO`).

## 1.3 Vision, Mission, Objectives & Impact
- **Vision:** Protect coastal farmlands from silent salinity ingress through transparent, farmer-friendly, science-grounded intelligence.
- **Mission:** Deliver early salinity detection, explainable risk scoring, crop/irrigation/reclamation guidance in English, Hindi, and Gujarati, and safe hardware-ready automation.
- **Main Objectives:** Deterministic salinity risk scoring; multi-agent specialist advisory; localized EN/HI/GU farmer chatbot; real-time HTTP/MQTT/LoRaWAN telemetry pipeline; closed-loop pump/valve policy engine with human-in-the-loop safety.
- **Secondary Objectives:** Offline-first PWA synchronization, Soil Health Card OCR digitization, Salinity Evidence Report PDF export, 5 km neighboring-farm plume warning, and experimental ML forecasting.
- **Target Users & Beneficiaries:** Coastal farmers (`FARMER`), agricultural extension officers/agronomists (`AGRONOMIST`), and system administrators (`ADMIN`).
- **Expected Real-World Impact:** *Note:* Crop-yield recovery, groundwater restoration, and farm-level INR savings are currently **model-estimated** (`economicsEngine.js` using 2026–27 GoI MSP rates and FAO Maas-Hoffman curves), **not field-measured**.

## 1.4 Explanations in Simple Language
- **One-Line Description:** Salinity Shield AI monitors coastal soil and groundwater salinity, calculates deterministic agronomic risk, and delivers multilingual AI farming advice and safe irrigation control.
- **100-Word Description:** Salinity Shield AI is a smart coastal farmland protection platform built for Gujarat farmers. It ingests soil EC, groundwater EC, TDS, pH, moisture, and water-table readings from IoT sensors, virtual simulators, or manual entries. A deterministic agronomic engine calculates salinity risk and crop yield impact without AI hallucination, while eight AI modules generate localized advisories and voice-enabled chat in English, Hindi, and Gujarati. The system also provides 5 km neighbor saline-plume warnings, Soil Health Card OCR, Salinity Evidence Report PDFs, and a safety-interlocked closed-loop actuator controller ready for future field hardware.
- **Non-Technical Explanation (for Farmers):** Think of Salinity Shield AI as a 24/7 digital crop doctor for coastal farms. It watches the salt level in your soil and borewell water, warns you in English, Hindi, or Gujarati before salt damages your harvest, tells you whether to mix canal water or pause borewell pumping, and lets you approve pump/valve actions from your phone.
- **Technical Explanation (for Developers):** Full-stack event-driven platform (`React 18` + `Vite` + `Tailwind` + `TanStack Query` + `Leaflet` + `Recharts` + `Socket.IO` client; `Node.js 24` + `Fastify 5` + `Prisma 5` + `PostgreSQL 16` + `Zod 4` backend) separating deterministic agronomic engines (`server/src/engine/`) from local LLM inference (`OllamaProvider`) and an experimental ML pipeline (`server/src/ml/mlPipeline.js`).

---

# PART 2 — PROBLEM STATEMENT, OBJECTIVES AND SOLUTION

| Problem | Root Cause | Impact on Farmers | Salinity Shield AI Solution | Technology Used | Expected Result & Status |
|---|---|---|---|---|---|
| Silent salinity buildup | Lack of continuous root-zone EC & GW EC tracking | Late detection after crop wilting | Real-time telemetry + deterministic `0–100` risk & trend velocity | `riskEngine.js`, `iotService.js`, Socket.IO | `VERIFIED (Test Passed)` — instant risk & alert creation |
| High-EC borewell irrigation | Seawater intrusion into coastal aquifers | Accelerates soil salinization | `BIS IS 11624:2019` (`C1–C4`) + seasonal cap + `CONTAIN` pump cutoff | `riskEngine.js`, `actionPolicyEngine.js` | `VERIFIED (Test Passed)` — stops pump before closing intake valve |
| Wrong gypsum / leaching advice | Confusing pure saline vs sodic soils | Wasted chemical cost or clay dispersion | `ICAR-CSSRI` 4-class soil logic (`NORMAL`/`SALINE`/`SODIC`/`SALINE_SODIC`) | `riskEngine.js`, `LandReclamationAgent` | `VERIFIED (Test Passed)` — gypsum only when sodic |
| Language barrier | Advisories only in technical English | Farmers ignore or misread guidance | EN/HI/GU chat, localized fallbacks, Web Speech STT/TTS, UI i18n | `chatAdvisor.js`, `useT.js`, `AIChatAdvisor.jsx` | `IMPLEMENTED` — EN/HI/GU UI & classifier `30/30` tested |
| Unverified LLM math hallucinations | Using LLMs to compute risk or doses | Unsafe/inconsistent recommendations | **Deterministic Truth Principle** + grounded top-3 RAG citations | `riskEngine.js`, `agriKnowledgeBase.js` | `VERIFIED (Test Passed)` — LLM only explains deterministic results |
| Neighboring aquifer surge | Upstream saline plume migration | Unprepared downstream farms | 5 km Haversine `RegionalPlumeAlert` + ETA | `readingPipeline.js`, `Dashboard.jsx` | `VERIFIED (Test Passed)` — tested with 4th seeded neighbor farm |
| False sensor spikes / pump burnouts | Sensor drift, flatlines, or dry-run | False actuation or pump damage | 2-of-2 spike check, flatline/TDS check, `SAFETY_FAULT` pump cutoff | `antiFalseTrigger` (`readingPipeline.js`), `actionPolicyEngine.js` | `VERIFIED (Test Passed)` — software-verified |

---

# PART 3 — COMPLETE TECHNOLOGY STACK

## 3.1 Programming, Markup, Query & Scripting Languages Actually Used
1. **JavaScript (ES Modules, `.js` / `.mjs`)** — Core backend (`server/src/**`), Prisma seed/scripts (`server/prisma/seed.js`, `server/scripts/*.mjs`), root utilities (`scripts/count-stats.mjs`), client hooks/API/libs (`client/src/lib/*.js`, `client/src/hooks/*.js`), Playwright tests (`client/e2e/smoke.spec.mjs`).
2. **JSX (React 18, `.jsx`)** — All `16` frontend pages (`client/src/pages/*.jsx`), UI components (`client/src/components/**/*.jsx`), `AuthContext.jsx`, and `App.jsx`.
3. **SQL & Prisma Schema Language (`.prisma`, `.sql`)** — PostgreSQL 16 schema (`server/prisma/schema.prisma`, `25` Prisma models) and `16` tracked migration SQL files (`server/prisma/migrations/*/migration.sql`).
4. **C++ / Arduino (`.ino`)** — ESP32 edge node firmware template (`firmware/esp32_salinity_node/esp32_salinity_node.ino`).
5. **HTML5 & CSS3 / Tailwind CSS** — `client/index.html`, `client/src/index.css`, `client/tailwind.config.js`, `client/postcss.config.js`.
6. **JSON** — Package manifests (`package.json`, `server/package.json`, `client/package.json`), i18n dictionaries (`client/src/i18n/{en,hi,gu}.json`), eval fixtures (`server/src/tests/fixtures/gu_hi_eval.json`).
7. **YAML & Docker / Nginx Config** — `.github/workflows/ci.yml`, `docker-compose.yml`, `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `mosquitto/config/mosquitto.conf`.
8. **PowerShell (`.ps1`), Windows Batch (`.bat`), Shell** — `scripts/backup-task.ps1`, `scripts/backup-cron.example`, `install.bat`, `run.bat`.
- **Not Used in Active Code:** Python, TypeScript (`.ts`/`.tsx` — JSDoc + JSX is used instead; `@types/react` is in `client` devDependencies only for IDE typing).

## 3.2 Complete Technology Stack Table

| Category | Technology | Purpose | Actual Usage & Main Files | Status |
|---|---|---|---|---|
| **Frontend Core** | React `^18.3.1`, Vite `^6.4.6` | SPA & build bundler | `client/src/App.jsx` (`React.lazy` + `Suspense`), `client/vite.config.js` | `VERIFIED (Build Passed)` |
| **Styling** | Tailwind CSS `^3.4.11`, CSS vars | Dark/Light coastal UI | `client/tailwind.config.js`, `client/src/index.css` | `VERIFIED` |
| **State & Routing** | TanStack Query `^5.56.2`, React Router `^7.18.8` | Server cache & `18` React Router v7 routes | `client/src/App.jsx`, `client/src/hooks/useFarm.js` | `VERIFIED` |
| **Maps & Charts** | Leaflet `^1.9.4`, Recharts `^2.12.7` | Live Risk Map, Heatmap, Charts | `LeafletRiskMap.jsx`, `SalinityCharts.jsx` | `VERIFIED` |
| **Offline PWA & Voice** | `vite-plugin-pwa` `^2.0.0`, Web Speech API | Offline queue + EN/HI/GU voice | `client/vite.config.js`, `offlineQueue.js`, `AIChatAdvisor.jsx` | `IMPLEMENTED` |
| **Backend Server** | Node.js 24, Fastify `^5.12.10`, `@fastify/cors` `^11.4.3` | `87` Fastify REST endpoints + security headers | `server/src/server.js`, `server/src/routes/*.js` | `VERIFIED (Test Passed)` |
| **Real-Time** | Socket.IO `^4.7.5` (`socket.io` + `socket.io-client`) | `23` live events (`tv` cookie auth) | `server/src/server.js`, `client/src/lib/socket.js` | `VERIFIED` |
| **Validation** | Zod `^4.6.7` | Request, OpenAPI (`z.toJSONSchema`), & AI output validation | `server/src/validation/schemas.js`, `server/src/observability/openapi.js` | `VERIFIED (Test Passed)` |
| **Database & ORM** | PostgreSQL 16, Prisma `^5.22.0` | `25` Prisma models, `16` tracked migrations (incl. `20261127000000_init_base_schema` baseline) | `server/prisma/schema.prisma`, `server/src/db/client.js` | `VERIFIED` |
| **AI Inference** | Ollama (`qwen2.5:3b` default), `AIProvider` | Local LLM + deterministic fallback | `server/src/ai/providers/*.js`, `server/src/ai/agents/*.js` | `IMPLEMENTED (Offline Fallback Tested)` |
| **OCR & PDF** | `tesseract.js` `^7.0.0`, `pdfkit` `^0.21.0` | Soil Health Card OCR & Salinity Evidence Report PDF | `shcScannerService.js`, `auditReportService.js` | `IMPLEMENTED (Software Tested)` |
| **IoT & Messaging** | `mqtt` `^5.16.1`, Mosquitto, ChirpStack | HTTP, MQTT, LoRaWAN ingestion | `mqttAdapter.js`, `lorawanAdapter.js`, `iotService.js` | `IMPLEMENTED (Software Tested)` |
| **Auth & Security** | `node:crypto` (`scrypt` `N=131072`), `jose` HS256 JWT, `ioredis` (optional) | Password hashing, rotating JWT cookies, rate limit | `authService.js`, `rateLimiter.js` | `VERIFIED (Test Passed)` |
| **Notifications** | `NotificationProvider` (`Mock` / `Twilio` via `fetch`) | Alert SMS / WhatsApp dispatch | `server/src/notifications/*.js` | `IMPLEMENTED (Mock Verified)` |
| **CI / Testing** | Node test scripts, Playwright config, GitHub Actions | `26` server test files (`22` suites in `npm run test:all`), 4 E2E specs | `server/src/tests/**`, `client/e2e/smoke.spec.mjs`, `.github/workflows/ci.yml` | `VERIFIED (Server Tests)` |

---

# PART 4 — COMPLETE PROJECT ARCHITECTURE

## 4.1 Layered Architecture
1. **Presentation Layer (`client/src/`):** React 18 SPA with `React.lazy` code-split routes, `AuthContext` cookie session + silent `/api/auth/refresh`, TanStack Query caching, `offlineQueue.js` IndexedDB/localStorage sync, Socket.IO live listeners, and `useT()` EN/HI/GU UI translation.
2. **API & Security Gateway (`server/src/server.js`, `routes/`):** Fastify 5 server with `@fastify/cors`, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, HSTS in prod), per-route rate limiters (`authLimiter`, `chatLimiter`, `readingLimiter`, `telemetryLimiter`, `aiTestLimiter`), Zod 4 schema validation, and `authenticate()` + `canAccessFarm()` + `requireRole()` RBAC.
3. **Deterministic Agronomic & Safety Layer (`server/src/engine/`, `pipeline/`):** Pure arithmetic calculations (`riskEngine`, `riskExplainer`, `forecastEngine`, `whatIfEngine`, `waterQualityEngine`, `measurementMethodology`, `geospatialEngine`, `economicsEngine`, `schemeMatcherEngine`, `actionPolicyEngine`) and `readingPipeline.js` (anti-false-trigger, Haversine plume check, salt-removed drainage logs).
4. **AI & Experimental ML Layer (`server/src/ai/`, `ml/`, `knowledge/`):** Provider-independent `AIProvider` (`OllamaProvider` / `MockAIProvider` + optional `AI_FALLBACK_PROVIDER`), `orchestrator.js` bounded-concurrency agent runner, `supervisor.js` contradiction detector, `domainClassifier.js`, `agriKnowledgeBase.js` RAG search, and `mlPipeline.js` (experimental synthetic-data models).
5. **Persistence & Real-Time Layer (`server/prisma/`, `Socket.IO`):** PostgreSQL 16 via Prisma 5 (`25` Prisma models, `16` migrations), `AuditLog`, `NotificationLog`, `RefreshToken`, `MlModelArtifact`, and Socket.IO event broadcast (`23` Socket.IO events).
6. **Edge / IoT Layer (`firmware/`, `iot/`):** ESP32 C++ template with RS485/Modbus/analog placeholders, 12-slot ring buffer, `esp_task_wdt.h` watchdog, `MAX_PUMP_ON_SECONDS = 1800`, HTTP `/api/iot/telemetry`, Mosquitto MQTT, and ChirpStack LoRaWAN webhook.

```mermaid
flowchart TB
  subgraph Edge["Edge & Ingestion (Hardware-Ready / Simulated)"]
    ESP["ESP32 Node (.ino Template)"] -->|"HTTP / MQTT / LoRaWAN"| IoT["iotService + mqttAdapter + lorawanAdapter"]
    Sim["Virtual Sensor Simulator / Manual UI / CSV / OCR"] --> Pipeline
  end

  subgraph Backend["Fastify 5 Backend (Node.js 24)"]
    IoT --> Pipeline["readingPipeline.js (Anti-False-Trigger + Plume 5km)"]
    Pipeline --> Det["Deterministic Engines (BIS IS 11624 / ICAR-CSSRI / FAO-29 / Policy)"]
    Det --> Orch["Orchestrator (6+2 AI Agents + Supervisor)"]
    Orch --> Ollama["OllamaProvider (qwen2.5:3b) / Deterministic Fallback"]
    Det --> Notif["NotificationService (Mock / Twilio SMS & WhatsApp)"]
    Det --> DB[("PostgreSQL 16 + Prisma 5 (25 Models)")]
    Orch --> DB
  end

  subgraph Frontend["React 18 + Vite PWA"]
    DB -->|"87 REST Routes (77 Paths) + 23 Socket.IO Events"| UI["16 Lazy-Loaded Pages + Leaflet + Recharts + EN/HI/GU"]
  end
```

### 4.2 AI Request & Deterministic Fallback Lifecycle
```mermaid
sequenceDiagram
  participant User as Farmer (EN/HI/GU)
  participant UI as AIChatAdvisor.jsx
  participant API as POST /api/chat
  participant Guard as domainClassifier.js
  participant RAG as agriKnowledgeBase.js
  participant LLM as OllamaProvider (qwen2.5:3b)
  participant FB as Deterministic Fallback

  User->>UI: Question + Language
  UI->>API: Cookie/JWT Auth Request
  API->>Guard: classifyQuestion(query)
  alt NON_FARM
    Guard-->>UI: Localized domain refusal (no farm data leaked)
  else FARM_RELATED / AMBIGUOUS
    API->>RAG: searchKnowledge(query, lang, 3)
    API->>LLM: Prompt + Farm Facts + Top-3 Citations
    alt Ollama reachable
      LLM-->>API: Grounded NL response
    else Ollama unreachable / timeout
      API->>FB: Structured localized fallback
      FB-->>API: Deterministic summary (isFallback=true)
    end
    API-->>UI: Answer + sources[] + provider + isFallback
  end
```

### 4.3 ML Processing & Non-Circular Labeling Pipeline (`mlPipeline.js`)
```mermaid
flowchart LR
  Raw["SalinityReading (excl. INVALID) + optional LabSample"] --> Build["buildMlDataset()"]
  Build --> Label["buildFutureRiskLabels(horizonDays=7) — default FUTURE_OUTCOME"]
  Label --> Prep["preprocessDataset() — dedup + IQR outliers + 70/15/15 chronological split"]
  Prep --> Train["OLS Regressor / Quantile Classifier / Bagged Decision Stumps"]
  Train --> Eval["MAE, RMSE, R2, Accuracy, Macro-F1, Confusion Matrix"]
  Eval --> Store[("MlModelArtifact (CANDIDATE_NOT_DEPLOYED)")]
```

### 4.4 Automation Approval & Fail-Safe Phase 0 Lifecycle
```mermaid
flowchart TD
  Reading["Reading Ingested (readingPipeline.js)"] --> P0["orchestrate() Phase 0"]
  P0 --> Policy["evaluateAutonomousActions() — deterministic"]
  Policy -->|"Throws error"| FailSafe["Log FAILED AgentRun + AuditLog + emit agent:failed + FULL_AUTO->APPROVE_TO_ACT"]
  Policy -->|"Proposals"| Verify["verifyForAutonomousActuation() (2-of-2, flatline, TDS/EC)"]
  Verify --> Mode{"farm.autonomyMode"}
  Mode -->|"ADVISORY_ONLY"| Adv["No ActionExecution"]
  Mode -->|"APPROVE_TO_ACT or downgrade"| Pending["PENDING_APPROVAL + action:approval_required"]
  Mode -->|"FULL_AUTO + fullAutoEnabled + verified"| Exec["AUTO_EXECUTED + MQTT HMAC + actuator:command"]
```

### 4.5 IoT Ingestion & Replay-Protection Flow
```mermaid
flowchart LR
  HTTP["POST /api/iot/telemetry (x-device-key)"] --> Ingest["iotService.ingestDeviceTelemetry()"]
  MQTT["Mosquitto MQTT (mqttAdapter.js)"] --> Ingest
  LoRa["POST /api/iot/lorawan/uplink (x-lorawan-secret)"] --> FCnt["Atomic DB fCnt > lastFrameCounter"]
  FCnt --> Ingest
  Ingest --> Pipe["readingPipeline.js -> riskEngine -> trackOrchestration()"]
```

---

# PART 5 — COMPLETE FEATURE-BY-FEATURE DOCUMENTATION

| # | Feature | Frontend | Backend / Engine | DB Models | Status |
|---|---|---|---|---|---|
| 1 | **Multi-Farm Dashboard & Situation Hero** | `Dashboard.jsx`, `AddFarmModal.jsx` | `farm.routes.js`, `insightService.js` | `Farm`, `RiskAssessment`, `Alert` | `IMPLEMENTED AND TESTED` *(insightService + Playwright `4/4`)* |
| 2 | **My Farms & Farm Detail + Economics** | `FarmsList.jsx`, `FarmDetail.jsx` | `farm.routes.js`, `economicsEngine.js` | `Farm`, `SalinityReading`, `LabSample` | `IMPLEMENTED AND TESTED` *(backend + expanded smoke-test)* |
| 3 | **Live Monitoring & Manual Entry** | `LiveMonitoring.jsx`, `ReadingForm.jsx`, `offlineQueue.js` | `reading.routes.js`, `readingPipeline.js` | `SalinityReading` | `IMPLEMENTED AND TESTED` *(Playwright `4/4` + smoke-test)* |
| 4 | **6+2 AI Agent Orchestration & Trace** | `DecisionTracePage.jsx`, `AIAdvisoryPage.jsx` | `orchestrator.js`, `agents/*.js` | `AgentRun`, `Advisory` | `IMPLEMENTED AND TESTED (Partial LLM)` *(fallback & Phase 0 tests pass; live Ollama `3b`/`7b` tested)* |
| 5 | **Multilingual Voice-First AI Chatbot + RAG** | `AIChatAdvisor.jsx` | `chatAdvisor.js`, `domainClassifier.js`, `agriKnowledgeBase.js` | `ChatMessage` | `IMPLEMENTED — PARTIALLY TESTED` *(classifier `30/30` + KB search tested; end-to-end RAG fidelity unasserted)* |
| 6 | **Salinity Forecast & What-If Simulator** | `ForecastPage.jsx`, `WhatIfPage.jsx` | `forecastEngine.js`, `whatIfEngine.js` | `SalinityReading`, `RiskAssessment` | `IMPLEMENTED AND TESTED` *(engine unit tests + smoke-test)* |
| 7 | **Coastal Risk Heatmap & Satellite Overlay** | `HeatmapPage.jsx`, `LeafletRiskMap.jsx` | `analytics.routes.js`, `geospatialEngine.js` | `Farm`, `RiskAssessment` | `IMPLEMENTED (BUILD VERIFIED)` (`SIMULATED` offline NDSI/NDVI) |
| 8 | **Closed-Loop Digital Twin & Actuators** | `SimulatorPage.jsx`, `SensorSimulator.jsx` | `autonomousActionAgent.js`, `actionPolicyEngine.js`, `automation.routes.js` | `FieldZone`, `Actuator`, `ActionExecution`, `AutomationRule`, `AuditLog` | `SIMULATED` *(software policy tests passed; no physical relays)* |
| 9 | **5 km Regional Proximity Alert** | `Dashboard.jsx` banner + Acknowledge | `readingPipeline.js` (`haversineKm`) | `RegionalPlumeAlert` | `IMPLEMENTED AND TESTED` *(backend proximity test passed; UI build verified)* |
| 10 | **2026–27 MSP Economics & Scheme Matcher** | `Dashboard.jsx`, `FarmDetail.jsx` | `economicsEngine.js`, `schemeMatcherEngine.js` | `Farm`, `ActionExecution` | `IMPLEMENTED AND TESTED` *(backend economics tests passed; UI build verified)* |
| 11 | **Soil Health Card OCR & Salinity Evidence Report** | `FarmDetail.jsx`, `Dashboard.jsx` | `shcScannerService.js`, `auditReportService.js` | `SoilHealthCardScan`, `DrainageSaltLog` | `PARTIALLY IMPLEMENTED` *(PDF tested; real Gujarat SHC OCR `NOT TESTED`)* |
| 12 | **Lab-Sample CSV Import & Standards Validation** | `FarmDetail.jsx`, `ExplainableRiskScore.jsx` | `v2.routes.js` | `LabSample`, `StandardsValidation` | `REQUIRES VALIDATION` *(7 `StandardsValidation` rows `PENDING` agronomist sign-off)* |
| 13 | **Predictive Sensor Health & IoT Devices** | `IotDevicesPage.jsx`, `Dashboard.jsx` | `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js` | `IotDevice`, `DeviceCalibration`, `SensorMaintenanceAlert` | `IMPLEMENTED AND TESTED (Local)` *(LoRaWAN replay + Mosquitto `2.1.4` `22/22` + ESP32 compile; physical hardware `NOT TESTED`)* |
| 14 | **SMS / WhatsApp Farmer Alert Notifications** | `App.jsx` (`SidebarUserFooter` modal) | `notificationService.js`, `TwilioProvider.js`, `MockNotificationProvider.js` | `User`, `NotificationLog` | `PARTIALLY IMPLEMENTED` *(`MockNotificationProvider` tested; live Twilio/DLT `PENDING`)* |
| 15 | **Auth, RBAC, Session Revocation & UI i18n** | `LoginPage.jsx`, `RegisterPage.jsx`, `App.jsx`, `useT.js` | `authService.js`, `auth.routes.js`, `rateLimiter.js` | `User`, `RefreshToken`, `AuditLog` | `IMPLEMENTED AND TESTED` *(`authSession.test.mjs` 7/7; 63-key EN/HI/GU parity verified)* |

---

# PART 6 — COMPLETE AI AND MACHINE LEARNING EXPLANATION

## 6.1 AI Architecture (`server/src/ai/`)
- **Provider Abstraction:** `AIProvider` base class (`AIProvider.js`), `OllamaProvider` (`OLLAMA_BASE_URL=http://localhost:11434`, `OLLAMA_MODEL=qwen2.5:3b` default, `qwen2.5:7b` recommended for stronger HI/GU), `MockAIProvider`, and optional `AI_FALLBACK_PROVIDER` (`none` default) in `providerFactory.js`.
- **What AI Does vs. Does NOT Do:** AI generates natural-language explanations, localized farmer summaries, and conversational Q&A grounded in deterministic facts + top-3 `AGRI_KNOWLEDGE_BASE` citations. **AI NEVER computes risk scores, yield-loss math, INR economics, or raw hardware commands.**

### 6.1.1 LLM Inventory & Active Configuration (`aiConfig.js`, `providerFactory.js`)
| LLM / Provider | Model Identifier | Local / Cloud | Config Keys & Defaults | Source Files | Status |
|---|---|---|---|---|---|
| **Qwen 2.5 3B** | `qwen2.5:3b` (default) | Local (Ollama) | `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://localhost:11434`, `OLLAMA_MODEL=qwen2.5:3b`, `AI_REQUEST_TIMEOUT_MS=60000`, `AI_MAX_RETRIES=2`, `AI_MAX_CONCURRENT=2`, `AI_ENABLE_FALLBACK=true` | `aiConfig.js`, `OllamaProvider.js`, `providerFactory.js` | `CONFIGURED BUT NOT VERIFIED` (Ollama offline at audit; deterministic fallback active) |
| **Qwen 2.5 7B** | `qwen2.5:7b` (recommended option) | Local (Ollama) | Set `OLLAMA_MODEL=qwen2.5:7b` | `server/.env.example`, `docs/AI_MODEL_RUNBOOK.md` | `CONFIGURED BUT NOT VERIFIED` (optional higher-quality HI/GU option) |
| **MockAIProvider** | `mock` | In-process (tests) | `AI_PROVIDER=mock` or `AI_FALLBACK_PROVIDER=mock` | `MockAIProvider.js`, `providerFactory.js` | `IMPLEMENTED AND TESTED` (automated test suites only) |
| **IBM Granite (`watsonx.ai`)** | Legacy reference only | Removed | `graniteExplanation` deprecated alias in `analytics.routes.js` (target removal `v2.1` / `2027-03-01`) | `analytics.routes.js` | `DEPRECATED` (no IBM runtime dependency in active execution path) |

## 6.2 AI Agents (`8` Modules in `server/src/ai/agents/`)
1. `monitoringAgent.js` — Interprets soil/GW EC & trend velocity into urgency (`IMMEDIATE` / `SOON` / `MONITOR`).
2. `cropAdvisoryAgent.js` — Recommends salt-tolerant Gujarat crops aligned with `FAO_CROP_SALT_TOLERANCE`.
3. `irrigationAgent.js` — Advises drip/conjunctive irrigation and monitoring priorities.
4. `landReclamationAgent.js` — Advises leaching vs gypsum precautions based on `ICAR-CSSRI` soil class.
5. `farmerAlertAgent.js` — Generates localized EN/HI/GU farmer alert summaries.
6. `coastalFarmlandHealthAgent.js` — Holistic `HEALTH_SUMMARY` across all metrics.
7. `chatAdvisor.js` — Multi-turn contextual chat with `domainClassifier.js` gate + `searchKnowledge(query, lang, 3)` RAG citations (`sources: [{ id, title, standard }]`).
8. `autonomousActionAgent.js` — Phase 0 closed-loop coordinator: runs `verifyForAutonomousActuation` -> `evaluateAutomationPolicy` -> enforces `ADVISORY_ONLY` / `APPROVE_TO_ACT` / opt-in `FULL_AUTO` (`fullAutoEnabled === true`) -> executes or queues `ActionExecution`.

## 6.3 Machine Learning Pipeline (`server/src/ml/mlPipeline.js`) — `EXPERIMENTAL (Synthetic Data)`
- **Dataset Builder (`buildMlDataset`):** Filters out `INVALID` readings, sorts chronologically, optionally merges `LabSample` rows (`includeLabSamples = false` default).
- **Preprocessing (`preprocessDataset`):** Deduplicates timestamps, counts missing numeric fields, flags IQR outliers (`[Q1 - 1.5·IQR, Q3 + 1.5·IQR]`), splits chronologically **70% train / 15% validation / 15% test** (no random shuffling -> zero temporal leakage).
- **Implemented Models:**
  - Multivariate **OLS Linear Regressor** (`soilEC_next` prediction).
  - **Quantile Risk Classifier** + **bagged decision stumps (experimental)** (`trainBaggedStumpEnsemble`).
  - **Z-Score / Jump Sensor Anomaly Detector** (`detectSensorAnomalies`) and **Model Drift Monitor** (`evaluateModelDrift`).
- **Evaluation Metrics Computed:** `MAE`, `RMSE`, `R²`, `Accuracy`, `Precision`, `Recall`, `F1`, and Confusion Matrix.
- **NOT IMPLEMENTED:** `XGBoost`, `Isolation Forest` library, `LSTM` / Deep Learning, or production ML deployment (all ML models remain `CANDIDATE_NOT_DEPLOYED` until trained on real labeled field datasets).

### AI Taxonomy Mapping (What Is vs. Is Not Implemented)
| Category | Implemented in Salinity Shield AI? | Actual Module / Evidence |
|---|---|---|
| **Rule-Based / Deterministic Systems** | **Yes (`IMPLEMENTED AND TESTED`)** | `riskEngine.js`, `riskExplainer.js`, `waterQualityEngine.js`, `actionPolicyEngine.js`, `economicsEngine.js`, `schemeMatcherEngine.js` |
| **Statistical / Classical ML** | **Yes (`EXPERIMENTAL`, synthetic data)** | `forecastEngine.js` (OLS), `mlPipeline.js` (OLS next-step, quantile classifier, bagged decision stumps, IQR/Z-score anomaly, drift monitor) |
| **Generative AI / Local LLM** | **Yes (`IMPLEMENTED`, fallback tested)** | `OllamaProvider` (`qwen2.5:3b` default) via `AIProvider`; live `langEval.mjs` `SKIPPED` when Ollama offline |
| **Retrieval-Augmented Generation (RAG)** | **Yes (`IMPLEMENTED AND TESTED`)** | `agriKnowledgeBase.js` (`searchKnowledge(query, lang, 3)`) keyword-grounded top-3 citations |
| **Deep Learning / Neural Nets / LSTM** | **No (`NOT IMPLEMENTED`)** | None in repository |
| **XGBoost / scikit-learn / Python ML** | **No (`NOT IMPLEMENTED`)** | Pure Node.js ESM; no Python code |

---

# PART 7 — COMPLETE ALGORITHMS AND MATHEMATICAL FORMULAS

1. **Deterministic Risk Score (`server/src/engine/riskEngine.js`):**
   - Each individual metric (`soilEC`, `groundwaterEC`, `tds`) is first mapped by `calcECScore()` onto a `0–100` sub-score using `THRESHOLDS` (`soilEC`: `2.0/4.0/8.0`; `groundwaterEC`: `1.5/3.0/6.0`; `tds`: `1000/2000/4000`).
   - Weighted composite: `Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)` — maximum base contributions are **45** (`soilEC`), **35** (`groundwaterEC`), and **20** (`tds`).
   - `BIS IS 11624:2019` modifiers: Note (a) Summer/Kharif `ECiw >= 4.0 dS/m` escalates risk to at least `HIGH`; Note (b) shallow water table `<= 1.5 m` adds `+10` (`BIS_SHALLOW_WATER_TABLE_PENALTY`); `soilTexture === 'FINE'` with `ECiw > 2.25` or `RSC > 2.5` adds `+5` (`BIS_FINE_TEXTURE_TIGHTENED_LIMIT`).
   - Levels: `LOW` (`< 25`), `MEDIUM` (`25–49`), `HIGH` (`50–74`), `CRITICAL` (`>= 75`).
2. **Explainable Risk Attribution (`server/src/engine/riskExplainer.js`):**
   - Computes exact additive contributions: `soilContrib + gwContrib + tdsContrib + bisPenaltyTotal = riskScore` (capped at `100`), with qualitative modifiers (`Trend`, `Soil pH`) marked `contribution: 0`.
3. **FAO-29 Maas-Hoffman Yield Loss (`riskEngine.js`):**
   $$\text{YieldLoss}(\%) = \min\Big(100,\ \max\big(0,\ (EC_e - EC_t) \times s\big)\Big)$$
   where $(EC_t, s)$ are crop-specific constants (e.g., Groundnut `3.2 / 29.0`, Rice `3.0 / 12.0`, Bajra `4.5 / 10.0`, Wheat `6.0 / 7.1`, Cotton `7.7 / 5.2`, Barley `8.0 / 5.0`).
4. **Water Quality (`server/src/engine/waterQualityEngine.js`):**
   $$\text{SAR} = \frac{\text{Na}^+}{\sqrt{\frac{\text{Ca}^{2+} + \text{Mg}^{2+}}{2}}}, \qquad \text{RSC} = (\text{CO}_3^{2-} + \text{HCO}_3^-) - (\text{Ca}^{2+} + \text{Mg}^{2+})$$
   Returns `null` if any required ion is missing (never fabricated).
5. **25°C EC Temperature Compensation (`server/src/engine/measurementMethodology.js`):**
   $$EC_{25} = \frac{EC_{\text{raw}}}{1 + 0.02 \times (T - 25)}$$
6. **Geospatial IDW Interpolation (`server/src/engine/geospatialEngine.js`) & Haversine (`readingPipeline.js`):**
   $$\hat{z}(x_0) = \frac{\sum_{i=1}^k w_i z_i}{\sum_{i=1}^k w_i}, \quad w_i = \frac{1}{\max(0.05,\ d_i)^2}, \quad d_i \le 25\text{ km}$$
   Haversine distance $d$ triggers `RegionalPlumeAlert` when $d \le 5.0\text{ km}$ and `groundwaterEC >= 4.0 dS/m`.
7. **Forecast OLS Linear Regression with Horizon Gating & 95% Prediction Intervals (`server/src/engine/forecastEngine.js`):**
   - Requires `MIN_READINGS_FOR_FORECAST = 5`. Uses actual timestamp deltas in days when `rawDaySpan >= 1` day (else bounded step index with `stepsPerDay = 1`).
   - Fits $y = mx + b$ (`linearRegression`) and computes $R^2$, residual standard error `rse`, `meanX`, and `sxx`.
   - **EWMA Surge Detector (`detectEwmaSurge`):** $\alpha = 0.35$; flags `surgeDetected: true` when $(\text{latest} - \text{EWMA}) / \text{EWMA} \ge 0.20$.
   - **Horizon Gating:**
     - `7`-day projection: always computed when `n >= 5`.
     - `30`-day projection: gated (`value: null, gated: true`) unless `rawDaySpan >= 14` days **and** `soilReg.r2 >= 0.5`.
     - `90`-day projection: gated (`value: null, gated: true`) unless `rawDaySpan >= 60` days **and** `soilReg.r2 >= 0.6`.
   - **95% Prediction Intervals (not confidence intervals):** For a single future observation at $x_{\text{target}}$,
     $$\text{SE} = \text{RSE} \sqrt{1 + \frac{1}{n} + \frac{(x_{\text{target}} - \bar{x})^2}{S_{xx}}}, \qquad \text{margin} = 1.96 \times \text{SE}$$
     returning `[max(0, yPred - margin), yPred + margin]`. Output explicitly sets `seasonalityModeled: false` (monsoon leaching and tidal effects are not modeled).
8. **3-Stage Closed-Loop Policy (`server/src/engine/actionPolicyEngine.js`):**
   - Priority order: `SAFETY_FAULT` (dry-run pump cutoff) -> `PREEMPT` (heavy rain rainwater inlet) -> `CONTAIN` (stop borewell pump *before* closing intake sluice; coastal edge isolation) -> `EVACUATE` (SSD gate + sump pump + `saltRemovedKg`) -> `RECOVER` (Leaching Requirement `LR`, Gypsum bypass for sodic soil, Conjunctive Blending `freshFraction`).
   - Interlocks: `manualOverride` blocks automated commands; intake valve close is blocked if borewell pump remains `ON`.
9. **Security Algorithms (`server/src/auth/authService.js`, `iotService.js`):**
   - `crypto.scrypt` (`N=131072, r=8, p=1`, 64-byte derived key, timing-safe comparison; transparent rehash on login for legacy `N=16384` hashes), `jose` HS256 JWT signing/verification with `tokenVersion` (`tv`) and rotating `RefreshToken` reuse detection, and SHA-256 device API key hashing + `MQTT_COMMAND_SECRET` HMAC signing.

---

# PART 8 — AGRICULTURAL SCIENCE AND DOMAIN KNOWLEDGE

- **BIS IS 11624:2019:** `C1` (`<= 0.25`), `C2` (`0.25–0.75`), `C3` (`0.75–2.25`), `C4` (`> 2.25 dS/m`); seasonal `RABI` vs `SUMMER`/`KHARIF` restriction; shallow water table (`<= 1.5 m`) and fine clay texture tightening.
- **ICAR-CSSRI 4-Class Soil Logic:** `NORMAL` (`EC < 4, pH < 8.5`), `SALINE` (`EC >= 4, pH < 8.5` -> leaching + drainage, **no gypsum**), `SODIC` (`EC < 4, pH >= 8.5` or `ESP >= 15` -> gypsum + organic matter), `SALINE_SODIC` (`EC >= 4` and sodic -> gypsum first, then leaching).
- **ECa vs ECe Discipline:** Sensor bulk `ECa` is explicitly distinguished from lab saturated-paste `ECe` (`measurementMethodology.js`) and never silently equated without calibration.
- **Validation Status:** All standards records are seeded as `PENDING` in `StandardsValidation` until reviewed by an `AGRONOMIST` or `ADMIN`.

---

# PART 9 — DATABASE AND DATA MODEL DOCUMENTATION

## 9.1 All `25` Prisma Models (`server/prisma/schema.prisma`)
*Counting convention:* **Total fields = scalar fields + relation fields** (explicit `@@index`/`@@unique` directives counted separately).

| # | Model | Total | Scalar | Relations | Extra Indexes | Primary Purpose |
|---:|---|---:|---:|---:|---:|---|
| 1 | `User` | `19` | `15` | `4` | `0` | Auth credentials, `role`, `preferredLanguage`, `phone`, `notifyChannel`, `notifyMinSeverity`, `tokenVersion`, `consentAt`, `consentVersion`, `deletedAt` |
| 2 | `Farm` | `48` | `29` | `19` | `0` | Farm profile, GPS, `autonomyMode`, `fullAutoEnabled/At/By`, `soilTexture`, `season`, pond capacity/level/EC, ECa-to-ECe calibration |
| 3 | `SalinityReading` | `36` | `33` | `3` | `2` | Soil/GW EC, TDS, pH, moisture, water level, `source`, `qualityStatus`, `validationFlags`, optional NPK/SAR/RSC/Cl/sump/flow metrics |
| 4 | `RiskAssessment` | `13` | `10` | `3` | `0` | Deterministic `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `reasoningSummary` |
| 5 | `AgentRun` | `11` | `9` | `2` | `0` | Per-agent execution audit, status, latency, input/output summaries |
| 6 | `Advisory` | `9` | `7` | `2` | `0` | Stored JSON advisories per type and language |
| 7 | `Alert` | `9` | `8` | `1` | `0` | Active/Resolved alerts (`severity`, `title`, `message`, `resolvedAt`) |
| 8 | `ChatMessage` | `12` | `10` | `2` | `1` | Persistent EN/HI/GU multi-turn chat history (`provider`, `model`, `isFallback`) |
| 9 | `IotDevice` | `22` | `20` | `2` | `1` | Registered devices, `apiKeyHash`, `protocol`, `status`, `batteryLevel`, `signalRssi`, `lastHeartbeatAt`, `lastFrameCounter` |
| 10 | `DeviceCalibration` | `12` | `11` | `1` | `1` | Calibration logs, `referenceStandard`, `nextReviewAt` |
| 11 | `FieldZone` | `9` | `7` | `2` | `1` | `INTAKE`, `COASTAL_EDGE`, `CENTER`, `INLAND` |
| 12 | `Actuator` | `14` | `11` | `3` | `1` | Pump/valve types with `manualOverride` and `blendRatioFresh` |
| 13 | `AutomationRule` | `11` | `10` | `1` | `1` | Custom farmer threshold rules (`metric`, `operator`, `threshold`, `consecutiveRequired`, `actionCommand`) |
| 14 | `ActionExecution` | `15` | `13` | `2` | `2` | Closed-loop command audit (`defenseStage`, `approvalStatus`, `sentAt`, `confirmedAt`) |
| 15 | `DrainageSaltLog` | `7` | `6` | `1` | `1` | `sumpEC`, `drainedVolumeLiters`, `saltRemovedKg` |
| 16 | `RegionalPlumeAlert` | `10` | `8` | `2` | `1` | `sourceFarmId`, `targetFarmId`, `distanceKm`, `sourceECiw`, `etaMinutes` |
| 17 | `SoilHealthCardScan` | `8` | `7` | `1` | `1` | OCR text, extracted JSON, confidence, `appliedToFarm` |
| 18 | `SensorMaintenanceAlert` | `9` | `8` | `1` | `1` | Predictive maintenance issues (`FLATLINE`, `CALIBRATION_EXPIRED`, `LOW_BATTERY`) |
| 19 | `FieldTrial` | `13` | `12` | `1` | `1` | Agronomic trial tracking (`initialSoilEC`, `targetSoilEC`, `expertReviewed`) |
| 20 | `AuditLog` | `6` | `6` | `0` | `2` | Security, `AUTONOMOUS_AGENT_FAILED`, & `FULL_AUTO` opt-in audit trail |
| 21 | `StandardsValidation` | `9` | `9` | `0` | `0` | Expert validation status (`PENDING`/`APPROVED`) per agronomic standard (standalone) |
| 22 | `LabSample` | `15` | `14` | `1` | `1` | Imported laboratory soil/water samples (`method`, `soilEC`, `sar`, `rsc`, `labelRiskLevel`) |
| 23 | `NotificationLog` | `15` | `14` | `1` | `2` | SMS/WhatsApp dispatch history (`channel`, `recipient`, `status`, `provider`, `externalId`) |
| 24 | `RefreshToken` | `11` | `10` | `1` | `2` | Rotating refresh token storage (`familyId`, `jtiHash`, `expiresAt`, `revokedAt`, `replacedById`, `userAgent`, `ip`) |
| 25 | `MlModelArtifact` | `13` | `13` | `0` | `1` | Persisted experimental ML model artifacts (`modelId`, `name`, `version`, `status`, `labelSource`, `circular`, `trainingDataHash`, `realSampleCount`, `metrics`, `artifact`, `trainedAt`, standalone) |

## 9.2 Tracked Prisma Migrations (`16` Total)
1. `20261127000000_init_base_schema` *(baseline initial 7 tables — fixes `MIG-A01`)*
2. `20261128000001_open_source_ai_auth_iot`
3. `20261128000002_data_quality_iot_calibration`
4. `20261220000001_add_autonomous_actuation_and_standards`
5. `20261220000002_full_closed_loop_upgrade`
6. `20261220000003_v2_field_trial_model`
7. `20261221_000001_user_token_version`
8. `20261221_000002_full_auto_opt_in_and_audit_log`
9. `20261221_000003_validation_and_lab_samples`
10. `20261221_000004_notifications`
11. `20261221_000005_refresh_tokens`
12. `20261221_000006_eca_calibration_fields`
13. `20261221_000007_privacy_consent_and_deletion`
14. `20261221_000008_lorawan_fcnt_and_ml_artifacts`
15. `20261222_000001_ml_training_provenance` *(nullable `trainingDataHash` + `realSampleCount` on `MlModelArtifact`)*
16. `20261222_000002_iot_discovery_and_remote_config` *(nullable `IotDevice.apiKeyHash` + remote config fields)*

```mermaid
erDiagram
  User ||--o{ Farm : owns
  User ||--o{ ChatMessage : writes
  User ||--o{ NotificationLog : receives
  User ||--o{ RefreshToken : holds
  Farm ||--o{ SalinityReading : records
  Farm ||--o{ RiskAssessment : has
  Farm ||--o{ AgentRun : executes
  Farm ||--o{ Advisory : receives
  Farm ||--o{ Alert : raises
  Farm ||--o{ ChatMessage : scopes
  Farm ||--o{ IotDevice : registers
  Farm ||--o{ FieldZone : divides
  Farm ||--o{ Actuator : controls
  Farm ||--o{ AutomationRule : configures
  Farm ||--o{ ActionExecution : logs
  Farm ||--o{ DrainageSaltLog : tracks
  Farm ||--o{ RegionalPlumeAlert : emits_and_receives
  Farm ||--o{ SoilHealthCardScan : scans
  Farm ||--o{ SensorMaintenanceAlert : monitors
  Farm ||--o{ FieldTrial : runs
  Farm ||--o{ LabSample : stores
  SalinityReading ||--o| RiskAssessment : produces
  SalinityReading ||--o{ AgentRun : triggers
  RiskAssessment ||--o{ Advisory : informs
  IotDevice ||--o{ DeviceCalibration : calibrates
  FieldZone ||--o{ Actuator : contains
  Actuator ||--o{ ActionExecution : executes
  AuditLog }o--o| User : records_actor
  StandardsValidation["StandardsValidation (standalone governance table)"]
  MlModelArtifact["MlModelArtifact (standalone ML artifact store)"]
```

---

# PART 10 — COMPLETE BACKEND API & REAL-TIME SPECIFICATION

- **Total Fastify REST Routes:** `87` (`docs/openapi.json` regenerated: `77` paths, `87` operations including `PUT /api/iot/devices/:deviceId/reset-frame-counter`, `GET /api/iot/mqtt-health`, `GET/PUT /api/iot/devices/:deviceId/config`, `GET /api/validation/export`).
- **Total Unique Socket.IO Events (`23`):** `action:approval_required`, `action:executed`, `action:rejected`, `actuator:command`, `actuator:command_failed`, `actuator:updated`, `agent:completed`, `agent:failed`, `agent:started`, `alert:created`, `device:discovered`, `device:status`, `error`, `farm:autonomy_updated`, `farm:calibration_updated`, `orchestrator:completed`, `orchestrator:started`, `plume:acknowledged`, `plume:warning`, `reading:received`, `risk:assessed`, `sensor_health:alert`, `sensor_health:resolved`.

## 10.1 Complete REST API Reference (`77` Paths, `87` Operations — from `docs/openapi.json`)

| Method | Path | Tag | Auth Scheme |
|---|---|---|---|
| `POST` | `/api/chat` | AI Chat | cookieAuth / bearerAuth |
| `DELETE` | `/api/chat/{farmId}/history` | AI Chat | cookieAuth / bearerAuth |
| `GET` | `/api/chat/{farmId}/history` | AI Chat | cookieAuth / bearerAuth |
| `GET` | `/api/ai/health` | AI Health | cookieAuth / bearerAuth |
| `GET` | `/api/ai/test` | AI Health | cookieAuth / bearerAuth (`ADMIN`) |
| `POST` | `/api/auth/login` | Auth | Public |
| `POST` | `/api/auth/logout` | Auth | cookieAuth / bearerAuth |
| `POST` | `/api/auth/logout-all` | Auth | cookieAuth / bearerAuth |
| `DELETE` | `/api/auth/me` | Auth | cookieAuth / bearerAuth |
| `GET` | `/api/auth/me` | Auth | cookieAuth / bearerAuth |
| `GET` | `/api/auth/me/export` | Auth | cookieAuth / bearerAuth |
| `PUT` | `/api/auth/me/notifications` | Auth | cookieAuth / bearerAuth |
| `POST` | `/api/auth/refresh` | Auth | Refresh cookie |
| `POST` | `/api/auth/register` | Auth | Public |
| `POST` | `/api/actions/{executionId}/approve` | Automation & Knowledge | cookieAuth / bearerAuth |
| `POST` | `/api/actions/{executionId}/reject` | Automation & Knowledge | cookieAuth / bearerAuth |
| `PUT` | `/api/actuators/{id}/override` | Automation & Knowledge | cookieAuth / bearerAuth |
| `PUT` | `/api/advisories/{id}/review` | Automation & Knowledge | cookieAuth / bearerAuth |
| `GET` | `/api/knowledge` | Automation & Knowledge | Public |
| `PUT` | `/api/plume-alerts/{id}/acknowledge` | Automation & Knowledge | cookieAuth / bearerAuth |
| `PUT` | `/api/sensor-health/{id}/resolve` | Automation & Knowledge | cookieAuth / bearerAuth |
| `POST` | `/api/demo/reset` | Demo | cookieAuth / bearerAuth (`ADMIN`) |
| `POST` | `/api/demo/virtual-device-status` | Demo | cookieAuth / bearerAuth |
| `GET` | `/api/alerts` | Farms & Alerts | cookieAuth / bearerAuth |
| `PUT` | `/api/alerts/{id}/resolve` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms` | Farms & Alerts | cookieAuth / bearerAuth |
| `DELETE` | `/api/farms/{id}` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}` | Farms & Alerts | cookieAuth / bearerAuth |
| `PUT` | `/api/farms/{id}` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/actuators` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/advisories` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/agent-runs` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/alerts` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/audit-report.pdf` *(deprecated alias → sends `Deprecation: true`, `Link: </api/farms/{id}/evidence-report.pdf>; rel="successor-version"`, OpenAPI `deprecated: true`)* | Farms & Alerts | cookieAuth / bearerAuth |
| `PUT` | `/api/farms/{id}/autonomy-mode` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/decision-trace` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/devices` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/eca-calibration` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/economics` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/evidence-report.pdf` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/forecast` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/health-summary` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/insight` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/lab-samples` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/lab-samples/import` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/plume-alerts` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/readings` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/risk/explanation` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/rules` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/rules` | Farms & Alerts | cookieAuth / bearerAuth |
| `DELETE` | `/api/farms/{id}/rules/{ruleId}` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/scan-shc` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/schemes` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/sensor-health` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/farms/{id}/trials` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/trials` | Farms & Alerts | cookieAuth / bearerAuth |
| `POST` | `/api/farms/{id}/what-if` | Farms & Alerts | cookieAuth / bearerAuth |
| `GET` | `/api/iot/devices` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/devices` | IoT | cookieAuth / bearerAuth |
| `GET` | `/api/iot/devices/{deviceId}/calibrations` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/devices/{deviceId}/calibrations` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/devices/{deviceId}/heartbeat` | IoT | deviceKey |
| `PUT` | `/api/iot/devices/{deviceId}/reset-frame-counter` | IoT | cookieAuth / bearerAuth (`ADMIN`) |
| `PUT` | `/api/iot/devices/{deviceId}/revoke` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/devices/{deviceId}/rotate-key` | IoT | cookieAuth / bearerAuth |
| `PUT` | `/api/iot/devices/{deviceId}/status` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/lorawan/uplink` | IoT | Webhook secret (`x-lorawan-secret`) |
| `GET` | `/api/iot/sensor-registry` | IoT | Public |
| `GET` | `/api/iot/status` | IoT | cookieAuth / bearerAuth |
| `POST` | `/api/iot/telemetry` | IoT | deviceKey |
| `GET` | `/api/metrics` | Observability | `METRICS_TOKEN` / `ADMIN` |
| `POST` | `/api/readings` | Readings | cookieAuth / bearerAuth |
| `GET` | `/api/health` | System | Public |
| `GET` | `/api/map/risk` | System | cookieAuth / bearerAuth |
| `GET` | `/api/notifications` | System | cookieAuth / bearerAuth |
| `GET` | `/api/validation` | System | cookieAuth / bearerAuth |
| `PUT` | `/api/validation/{id}` | System | cookieAuth / bearerAuth (`AGRONOMIST`/`ADMIN`) |
| `GET` | `/api/what-if/scenarios` | System | Public |
| `GET` | `/api/v2/measurement-methodology` | V2 Scientific & ML | Public |
| `GET` | `/api/v2/ml/status` | V2 Scientific & ML | cookieAuth / bearerAuth |
| `GET` | `/api/v2/regional/interpolate` | V2 Scientific & ML | cookieAuth / bearerAuth |
| `POST` | `/api/v2/water-quality/assess` | V2 Scientific & ML | cookieAuth / bearerAuth |

---

# PART 11 — FRONTEND PAGES AND USER WORKFLOWS

- **16 Lazy-Loaded Pages (`client/src/pages/`):** `LandingPage` (`/landing`), `PrivacyPage` (`/privacy`), `LoginPage` (`/login`), `RegisterPage` (`/register`), `Dashboard` (`/`), `FarmsList` (`/farms`), `FarmDetail` (`/farms/:id`), `LiveMonitoring` (`/monitoring`), `AlertsPage` (`/alerts`), `AIAdvisoryPage` (`/advisory` + `/ai-advisory` redirect), `DecisionTracePage` (`/decision-trace`), `ForecastPage` (`/forecast`), `WhatIfPage` (`/what-if`), `HeatmapPage` (`/heatmap`), `IotDevicesPage` (`/iot-devices`), `SimulatorPage` (`/simulator`).
- **Typical Farmer Journey:** Register/Login -> View Dashboard KPIs & Live Risk Map -> Submit manual reading (or offline queued reading) or run Virtual Simulator -> Deterministic Risk Engine scores & creates Alert -> 6+2 AI Agents + NotificationService dispatch advice/SMS -> Farmer views Explainable Risk Score, asks AI Farm Advisor in EN/HI/GU (voice or text) with grounded KB citations, and approves/rejects actuation in Digital Twin.

## 11.1 Multilingual Architecture (`en` / `hi` / `gu`)
- **Centralized State & Event Bus (`client/src/hooks/useT.js`):** Single source of truth backed by `localStorage` (`salinity-shield-lang`). Switching language updates all subscribed components reactively via `salinity-shield-lang-change` (and keeps `advisory-language-change` bridged for compatibility across `Dashboard.jsx`, `AIChatAdvisor.jsx`, `AIAdvisoryPage.jsx`, and `App.jsx`).
- **Translation Dictionaries (`client/src/i18n/{en,hi,gu}.json`):** Equal key parity (`63` keys each, `0` missing in `hi`/`gu`).
- **Backend AI Insight Localization (`server/src/ai/insightService.js`):** Cache keys include `language` (`farmId:readingId:riskId:activeAlertsCount:lang`); system prompt instructs the LLM to respond entirely in `English`, `Hindi`, or `Gujarati`; deterministic fallbacks localize `title`, `whatHappened`, `whyItMatters`, `actions`, `riskLevel` (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`), and `qualityStatus` (`STALE`/`SUSPECT`/`INVALID`).
- **Alert Notifications Popup Fix (`client/src/App.jsx`):** `SidebarUserFooter` renders the Alert Notifications (SMS / WhatsApp) modal via `createPortal(..., document.body)` to escape `.sidebar`'s `backdrop-filter: blur(12px)` containing block, and uses `.form-input` controls for dark-theme full-width alignment across desktop and mobile viewports.

### 11.2 Language Switching & Translation Flow
```mermaid
flowchart LR
  Switch["Language Selector (TopBar / AIChatAdvisor)"] --> Store["useT.setStoredLang(lang)"]
  Store --> LS["localStorage ('salinity-shield-lang')"]
  Store --> Bus["Dispatch 'salinity-shield-lang-change' + 'advisory-language-change'"]
  Bus --> UI["Dashboard, Sidebar, AIAdvisoryPage, AIChatAdvisor, App Modal"]
  UI --> Dict["client/src/i18n/{en,hi,gu}.json (63 keys each, 0 missing)"]
  UI --> API["GET /api/farms/:id/insight?lang=... & POST /api/chat"]
  API --> Cache["Language-scoped cache key (..:lang)"]
  Cache --> LLM["OllamaProvider / Localized Deterministic Fallback"]
```

---

# PART 12 — IOT, HARDWARE AND AUTOMATION

- **Implemented Software:** Device key hashing, rotation, revocation, calibration logging, HTTP telemetry (`POST /api/iot/telemetry`), Mosquitto MQTT v5 adapter (`server/src/iot/mqttAdapter.js`), ChirpStack LoRaWAN webhook (`lorawanAdapter.js`), HMAC-SHA256 command signing + verification (`verifyCommandPayload`, `MQTT_COMMAND_SECRET`), and Prometheus MQTT metrics (`salinity_mqtt_connected`, `salinity_mqtt_messages_total`, `salinity_mqtt_reconnects_total`).
- **Eclipse Mosquitto `2.1.4` Real Integration (`2026-12-22`, `docs/results/mqtt-integration-2026-12-22.txt`):**
  - **Config:** `mosquitto/config/mosquitto.conf` (`allow_anonymous false`, `password_file`, `acl_file`, `persistence true`, `max_connections 100`, `message_size_limit 65536`, stderr logging). `mosquitto/config/password.txt` is gitignored.
  - **ACL Isolation (`mosquitto/config/acl`):** `backend` has `readwrite salinity-shield/devices/#`; devices (`%u`) may ONLY `write` their own `telemetry`/`status`/`ack` and `read` their own `command`.
  - **Topics (QoS 1, MQTT v5):**
    | Topic | Direction | Publisher | Subscriber | QoS | Purpose |
    |---|---|---|---|---:|---|
    | `salinity-shield/devices/{deviceId}/telemetry` | Device → Backend | Edge device | Backend (`mqttAdapter.js`) | `1` | Soil/GW EC, TDS, pH, moisture, water level |
    | `salinity-shield/devices/{deviceId}/command` | Backend → Device | Backend (`publishActuatorCommand`) | Edge device | `1` | HMAC-SHA256 signed command + MQTT 5 `messageExpiryInterval: 120` |
    | `salinity-shield/devices/{deviceId}/ack` | Device → Backend | Edge device | Backend (`mqttAdapter.js`) | `1` | Updates `ActionExecution.confirmedAt` & `Actuator.state` |
  - **Verified Live Results (`server/src/tests/mqttIntegration.test.mjs`):** **`22 passed, 0 failed, 0 skipped`** (`MQTT-001`–`MQTT-022`: broker startup, MQTT v5 auth, invalid/anonymous rejection reason `135`, QoS 1 publish/PUBACK/subscribe/PostgreSQL persistence, malformed JSON rejection, invalid/out-of-range flagged `INVALID`, ACL cross-device command/spoof isolation, duplicate `messageId` deduplication, HMAC command + ack round-trip, 120s TTL expiry rejection, invalid HMAC/tamper rejection, cross-device replay rejection, broker shutdown/restart/reconnect/subscription restoration, graceful shutdown).
  - **Data Flow:**
    ```mermaid
    flowchart LR
      ESP["ESP32 / Simulated Device"] -->|"MQTT v5 QoS 1 /telemetry"| MQ["Eclipse Mosquitto 2.1.4 (auth + ACL)"]
      MQ --> Adapter["mqttAdapter.js (deviceId + API key check)"]
      Adapter --> Pipeline["iotService.js -> readingPipeline.js"]
      Pipeline --> DB["PostgreSQL 16 (SalinityReading)"]
      Pipeline --> Risk["Risk Engine / AI Agents / Alerts"]
      Risk --> Cmd["publishActuatorCommand (HMAC-SHA256 + TTL 120s)"]
      Cmd -->|"MQTT v5 /command (QoS 1)"| MQ
      MQ -->|"ACL-isolated delivery"| ESP
      ESP -->|"MQTT /ack"| MQ
    ```
  - **Env vars (`server/src/config/env.js`):** `MQTT_ENABLED`, `MQTT_BROKER_URL`, `MQTT_USERNAME`, `MQTT_PASSWORD`, `MQTT_TOPIC_PREFIX`, `MQTT_CLIENT_ID`, `MQTT_KEEPALIVE`, `MQTT_RECONNECT_PERIOD`, `MQTT_CONNECT_TIMEOUT`, `MQTT_TLS_ENABLED`, `MQTT_PROTOCOL_VERSION` (default `5`), `MQTT_COMMAND_SECRET`.
- **Firmware (`firmware/esp32_salinity_node/esp32_salinity_node.ino`):** `TEMPLATE - NOT HIL TESTED`. Includes 12-slot offline ring buffer, `esp_task_wdt.h` hardware watchdog (IDF 4.x/5.x guarded), `MAX_PUMP_ON_SECONDS = 1800` firmware cutoff, and `firmware/HARDWARE_SAFETY.md` physical relay interlock checklist.
- **Physical Status & Production Requirements:** **NOT physically connected, NOT HIL-tested, NOT field-tested, and NOT TLS-configured locally** (production requires TLS certificates / `mqtts://`, unique per-device credentials, and rotated `MQTT_COMMAND_SECRET`).

## 12.1 External Services & Integrations Reference

| Service | Purpose | Config Env Keys | Fallback / Status |
|---|---|---|---|
| **Ollama** | Local/self-hosted LLM (`qwen2.5:3b` default) | `OLLAMA_BASE_URL`, `OLLAMA_MODEL` | Deterministic localized fallback (`langEval.mjs` `SKIPPED` when offline) |
| **Open-Meteo** | Rainfall & max temp forecast | None (public HTTPS API) | 30-min single-process cache + `OFFLINE_FALLBACK` |
| **Tide Provider** | Optional tidal surge surge-check | `TIDE_API_URL`, `TIDE_API_KEY` | `NullTideProvider` (`available: false`, tidal `PREEMPT` disabled) |
| **Sentinel-2 WMS** | Optional satellite NDSI/NDVI layer | `VITE_SENTINEL_WMS_URL` | `SIMULATED` offline overlay |
| **OpenStreetMap / Leaflet** | Coastal risk map tiles | None | Client-side tile rendering |
| **Mosquitto MQTT** | IoT telemetry & HMAC commands | `MQTT_ENABLED`, `MQTT_BROKER_URL`, `MQTT_USERNAME`, `MQTT_PASSWORD`, `MQTT_COMMAND_SECRET`, `MQTT_PROTOCOL_VERSION` | **`22/22` real Mosquitto `2.1.4` tests PASSED** (`docs/results/mqtt-integration-2026-12-22.txt`; no local TLS) |
| **ChirpStack LoRaWAN** | Uplink webhook (`fCnt` replay guard) | `LORAWAN_WEBHOOK_SECRET`, `LORAWAN_ALLOW_UNAUTHENTICATED` | DB-backed replay protection verified |
| **Twilio SMS / WhatsApp** | Alert notifications | `NOTIFICATION_PROVIDER`, `TWILIO_*` | `MockNotificationProvider` tested; live DLT/credentials pending |
| **Tesseract.js** | Soil Health Card OCR | `TESSERACT_LANGS` | Editable UI present; real Gujarat card eval pending |
| **Redis (optional)** | Multi-instance rate limiter | `REDIS_URL` | Single-process in-memory Map fallback |
| **Sentry (optional)** | Error tracking | `SENTRY_DSN` | Lazy-loaded only if configured |

---

# PART 13 — SECURITY AND RELIABILITY

- **Authentication & Sessions:** Fail-safe `REQUIRE_AUTH=true` default (bypassable only when `NODE_ENV=development` AND `REQUIRE_AUTH=false`), `scrypt` password hashing, HTTP-only `ss_token` (`1h`) + `ss_refresh` (`7d`) cookies with `tokenVersion` (`tv`) revocation on `/api/auth/logout-all`, Socket.IO handshake `tv` check, and silent client 401 refresh-and-retry.
- **RBAC & Audit:** `FARMER`, `AGRONOMIST`, `ADMIN` roles; `ADMIN` required for `POST /api/demo/reset`; `AGRONOMIST`/`ADMIN` required for `PUT /api/validation/:id`; `AuditLog` records `FULL_AUTO` opt-ins and security events.
- **Rate Limiting & Backups:** In-memory + optional `REDIS_URL` (`ioredis`) rate limiters; `server/scripts/backup-db.mjs`, `restore-db.mjs`, `scripts/backup-cron.example`, and `scripts/backup-task.ps1`.

---

# PART 14 — TESTING AND PERFORMANCE

- **Verified Server Test Suite (`cd server ; npm run test:all` — `22` suites in `npm run test:all`, 0 failures):**
  - `riskEngine.test.js` (`21` passed)
  - `migrationRegression.test.mjs` (`9` passed)
  - `insightService.test.mjs` (`7` passed)
  - `chatAdvisorDomain.test.mjs` (`33` passed with live Ollama; `32` passed / `1` skipped offline)
  - `gujaratiChatRegression.test.mjs` (`18` passed, `1` skipped offline / `23` passed with live Ollama)
  - `ragE2E.test.mjs` (`8` passed — top-3 KB sources, offline `isFallback`, Deterministic Truth guardrail)
  - `automation.test.mjs` (`13` passed)
  - `fullAutomation.test.mjs` (`14` passed)
  - `mlAndSupervisor.test.mjs` (`7` passed)
  - `v2Engines.test.mjs` (`8` passed)
  - `authSession.test.mjs` (`7` passed)
  - `notifications.test.mjs` (`3` passed)
  - `staleData.test.mjs` (`2` passed)
  - `privacyRetention.test.mjs` (`2` passed)
  - `privacyHttp.test.mjs` (`8` passed — HTTP register consent, export, delete, & PDF deprecation)
  - `metricsAuth.test.mjs` (`4` passed)
  - `persistenceHardening.test.mjs` (`8` passed)
  - `iotPlugAndPlay.test.mjs` (`5` passed — auto-discovery, key provisioning, MQTT health, 12-reading ring-buffer sync, remote config RBAC)
  - `tideProvider.test.mjs` (`4` passed)
  - `phase0Failure.test.mjs` (`4` passed)
  - `e2e/pipelineSmoke.e2e.mjs` (`1` passed)
  - `e2e/socketIsolation.e2e.mjs` (`1` passed)
- **Remaining `4` Standalone Server Test Files (`26` total in `server/src/tests/` vs `22` in `npm run test:all`):**
  - `node server/src/tests/aiProviderTest.mjs`: `PASS` with live Ollama `qwen2.5:3b` (`437 ms` response, `49 ms` health latency; `docs/results/ollama-d2-2026-12-22.txt`).
  - `node server/src/tests/domainClassifier.eval.mjs`: `30/30` domain classification passed (**classifier accuracy only, NOT language generation quality**).
  - `node server/src/tests/langEval.mjs`: `PASS` with live Ollama `qwen2.5:3b` (`30/30` chat script checks EN/HI/GU, `fallbackRate: 0`; structured `FarmerAlertAgent` JSON check: `gu` fell back, `validFields: false` on EN/HI/GU; `docs/results/langEval-qwen2.5-3b-2026-12-22.json`) and with live Ollama `qwen2.5:7b` on `2026-12-22T08:39:41.999Z` (`30/30` chat script checks EN/HI/GU, `fallbackRate: 0`; structured `FarmerAlertAgent` JSON check: `en`/`hi`/`gu` all `isFallback: false`, `validFields: true`; `docs/results/langEval-qwen2.5-7b-2026-12-22.json`).
  - `server/src/tests/mqttIntegration.test.mjs`: **`PASS` (`22/22` live against Eclipse Mosquitto `2.1.4`, `docs/results/mqtt-integration-2026-12-22.txt`)**; skips gracefully if Mosquitto binary is unavailable.
  - `client/e2e/smoke.spec.mjs`: **`PASS` (`4/4` in `5.8s`)** via Playwright `1.66.1` Chromium (`docs/results/playwright-2026-12-22.txt`; fixed `E2E-A01` consent checkbox & `E2E-A02` `exact: true` locator).
- **Load Test (`k6 v2.4.0` — `perf/k6-readings.js`, single local machine):** **`PASS` (`150/150` checks `100%`, `9.86 req/s`, `avg=6.63ms`, `p95=16.79ms`, `0.00%` error rate; `5` VUs, `15s`)** — *not production sizing* (`docs/PERFORMANCE.md`, `docs/results/k6-2026-12-22.txt`).
- **Encrypted Backup & Restore Verification (`2026-12-22`):** `backup-db.mjs` (`AES-256-GCM`) → `restore-db.mjs` into separate temp DB passed with **`26/26` tables and `0` row-count differences** (temp DB dropped & throwaway dump deleted).
- **Frontend Production Build (`cd client ; npm run build` — final canonical run, `2026-12-22`):** `2319 modules transformed`, built in `3.23s`, entry JS chunk `331.79 kB` (`104.44 kB` gzip), PWA precache `46` entries (`1225.74 KiB`). *Known time-varying numbers:* build time and test durations vary by machine and load.

---

# PART 15 — COMPLETE PROJECT DIRECTORY EXPLANATION

- `server/src/` — Backend source (`server.js`, `config/env.js`, `db/client.js`, `auth/authService.js`, `security/rateLimiter.js`, `validation/schemas.js`, `engine/*.js`, `pipeline/readingPipeline.js`, `ai/**`, `ml/mlPipeline.js`, `knowledge/agriKnowledgeBase.js`, `iot/*.js`, `notifications/*.js`, `services/*.js`, `routes/*.js`, `tests/**`).
- `server/prisma/` — `schema.prisma` (`25` Prisma models), `seed.js` (`4` Gujarat farms + `StandardsValidation`), `migrations/` (`16` migrations).
- `server/scripts/` — `backup-db.mjs`, `create-admin.mjs`, `eval-shc-ocr.mjs`, `export-openapi.mjs`, `pilot-analysis.mjs`, `restore-db.mjs`, `retention-cleanup.mjs`, `run-all-tests.mjs`.
- `client/src/` — Frontend SPA (`App.jsx`, `main.jsx`, `index.css`, `pages/*.jsx` (`16` lazy-loaded pages), `components/**`, `context/AuthContext.jsx`, `hooks/*.js`, `i18n/{en,hi,gu}.json`, `lib/*.js`, `utils/offlineQueue.js`).
- `firmware/` — `esp32_salinity_node/esp32_salinity_node.ino`, `README.md`, `HARDWARE_SAFETY.md`.
- `scripts/` — `backup-cron.example`, `backup-task.ps1`, `check-doc-counts.mjs`, `count-stats.mjs`, `export-validation-packet.mjs`, `gen-secrets.mjs`, `preflight.mjs`, `smoke-test.mjs`.
- `docs/` — `AGRONOMIST_REVIEW_PACKET.md`, `AI_MODEL_RUNBOOK.md`, `AUDIT_FINDINGS.md`, `BACKUP_RECOVERY.md`, `DEMO.md`, `DEMO_SCRIPT.md`, `DEPLOY_VPS.md`, `DOC_CLEANUP_REPORT.md`, `FAQ_JUDGES.md`, `FINAL_FIX_REPORT.md`, `FINAL_RELEASE_REPORT.md`, `FINISHING_PASS_REPORT.md`, `HYGIENE_PASS_REPORT.md`, `MODEL_LICENSES.md`, `NOTIFICATIONS.md`, `OWNER_ACTION_CHECKLIST.md`, `PERFORMANCE.md`, `PILOT_RUNBOOK.md`, `PITCH.md`, `SECURITY_UPGRADE_PLAN.md`, `openapi.json`, `results/`, `archive/`.
- `docs/templates/` — `lab_samples_template.csv`, `outreach_email_agronomist.md`, `shc_ground_truth_template.json`.
- `perf/` — `k6-readings.js`.
- `.github/workflows/ci.yml` — Automated CI (`doc-counts`, `server` incl. `client npm ci` + `prisma seed`, `client`, `firmware`, `integration`, non-blocking `client-e2e`, `npm-audit`).
- `.gitattributes` — Cross-platform LF normalization (`*.ps1`/`*.bat` CRLF, binary assets tagged).

---

# PART 16 — DEPENDENCIES AND LIBRARIES

*Regenerated directly from `package.json`, `server/package.json`, and `client/package.json` (`2026-12-21`).*

- **Root (`package.json`):** Dev: `concurrently` `^10.0.5`.
- **Server (`server/package.json`):**
  - Runtime (`13`): `@fastify/cors` `^11.4.3`, `@fastify/swagger` `^9.10.0` *(lazy-loaded behind `ENABLE_API_DOCS`)*, `@fastify/swagger-ui` `^6.1.5` *(lazy-loaded behind `ENABLE_API_DOCS`)*, `@prisma/client` `^5.22.0`, `@prometheus-io/client` `^0.16.1`, `dotenv` `^16.4.5`, `fastify` `^5.12.10`, `jose` `^6.3.1`, `mqtt` `^5.16.1`, `pdfkit` `^0.21.0`, `socket.io` `^4.7.5`, `tesseract.js` `^7.0.0`, `zod` `^4.6.7`.
  - Dev (`2`): `nodemon` `^3.1.9`, `prisma` `^5.22.0`.
  - Optional lazy import (not in `dependencies`): `ioredis` (only when `REDIS_URL` is set), `@sentry/node` (only when `SENTRY_DSN` is set).
- **Client (`client/package.json`):**
  - Runtime (`8`): `@tanstack/react-query` `^5.56.2`, `leaflet` `^1.9.4`, `lucide-react` `^0.441.0`, `react` `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^7.18.8`, `recharts` `^2.12.7`, `socket.io-client` `^4.7.5`.
  - Dev (`9`): `@playwright/test` `^1.49.1` *(declared; not installed in `client/node_modules/@playwright/test`)*, `@types/react` `^18.3.5`, `@types/react-dom` `^18.3.0`, `@vitejs/plugin-react` `^4.3.1`, `autoprefixer` `^10.4.20`, `postcss` `^8.4.45`, `tailwindcss` `^3.4.11`, `vite` `^6.4.6`, `vite-plugin-pwa` `^2.0.0`.
- **Python / Firmware package manifests:** None (pure Node.js ESM + standalone ESP32 `.ino` Arduino template).

---

# PART 17 — HOW THE COMPLETE PROJECT WORKS

```mermaid
flowchart LR
  Input["Sensor / Simulator / Manual / Lab CSV / SHC OCR"] --> Gate["antiFalseTrigger + Validation"]
  Gate --> Engine["riskEngine + riskExplainer + waterQuality + economics"]
  Engine --> Policy["actionPolicyEngine (CONTAIN / EVACUATE / RECOVER / PREEMPT)"]
  Engine --> Agents["Orchestrator (6+2 Agents) + Ollama / Fallback"]
  Agents --> Alert["Alert + NotificationService (SMS/WhatsApp)"]
  Policy --> Twin["ActionExecution (APPROVE_TO_ACT / Opt-In FULL_AUTO)"]
  Engine --> UI["Dashboard + Socket.IO + ChatAdvisor (EN/HI/GU + RAG)"]
```

---

# PART 18 — WHAT THIS PROJECT ACTUALLY ACHIEVES

| Problem | Capability | Technology | Actual Result & Validation Status |
|---|---|---|---|
| Real-time salinity risk | Deterministic scoring & explanation | `riskEngine.js`, `riskExplainer.js` | `VERIFIED (Test Passed)` — `21` risk tests |
| Multilingual farmer advisory | EN/HI/GU chat + voice + keyword KB retrieval | `chatAdvisor.js`, `agriKnowledgeBase.js` | `DOMAIN CLASSIFICATION TESTED (30/30) + KB SEARCH TESTED` — *end-to-end RAG grounded generation not separately asserted* |
| Closed-loop safety policy | 3-stage defense & interlocks | `actionPolicyEngine.js`, `autonomousActionAgent.js` | `VERIFIED (Software)` — `27` automation tests |
| Neighbor plume warning | 5 km Haversine early warning | `readingPipeline.js` | `VERIFIED (Test Passed)` — tested with 4th farm |
| Agronomic & hardware deployment | Physical sensors, HIL, lab sign-off | `esp32_salinity_node.ino`, `StandardsValidation` | `TEMPLATE / PENDING` — not field-validated |

---

# PART 19 — LIMITATIONS AND FUTURE SCOPE

- **Current Limitations:** No physical ESP32/RS485 hardware connected or HIL-tested; Ollama offline during automated CI/local test runs (fallback verified); Twilio live SMS/WhatsApp unverified without credentials; ML models trained only on synthetic/seeded data; `StandardsValidation` rows await Gujarat agronomist sign-off; offline satellite NDSI/NDVI overlay is `SIMULATED` unless `VITE_SENTINEL_WMS_URL` is configured.
- **Future Scope:** Field pilot in Bhavnagar/Jamnagar/Kutch with calibrated EC/pH/water-table probes; agronomist approval of `StandardsValidation`; training ML models on real labeled `LabSample` + field datasets; remote VPS/TLS Mosquitto + ChirpStack LoRaWAN gateway deployment (local Mosquitto `2.1.4` `22/22` already verified); TLS/HTTPS production hardening.

---

# PART 20 — FINAL PROJECT STATUS AND TECHNOLOGY SUMMARY

- **Summary:** Salinity Shield AI is a **funding/showcase-ready software prototype with hardware-ready architecture** (`87` Fastify routes, `25` Prisma models, `16` migrations, `8` AI agent modules, `23` Socket.IO events, `16` lazy-loaded React pages / `18` routes, `26` server test files).

## 2026-12-20 Hardening Update (Phases 0–7)
*(Historical commit date verified via `git log`: `2026-12-20`; subsequent finishing/fix passes dated `2026-12-21`.)*

| Area | Status | Notes |
|---|---|---|
| **Security** | `IMPLEMENTED AND TESTED` | `jose` HS256 JWT, `RefreshToken` rotation + family reuse detection (`REFRESH_REUSE_DETECTED`), `scrypt$131072$8$1` + transparent legacy rehash, CSRF origin check, `/api/ai/test` (`ADMIN`), `/api/ai/health` & `/api/iot/status` authenticated, `/api/health` stripped to `{ status, time }`. |
| **Real-time Isolation** | `IMPLEMENTED AND TESTED` | Room-scoped `emitToFarm(io, farmId, ...)` (`farm:<id>` + `staff`), auto-join rooms on connect, `plume:warning` scoped to source & target farms, verified by `socketIsolation.e2e.mjs`. |
| **Privacy & Consent** | `IMPLEMENTED AND TESTED (HTTP + Retention)` | `privacyRetention.test.mjs` (`2/2`) covers retention cleanup; `privacyHttp.test.mjs` (`8/8`) covers HTTP register `consent=true` (400/201), `GET /api/auth/me/export`, `DELETE /api/auth/me` (confirm/anonymize/cascade/token revoke); `/privacy` pending legal review. |
| **Observability & OpenAPI** | `METRICS + LOCAL k6 TESTED` | `@fastify/swagger` + `/api/docs` lazy-loaded behind `ENABLE_API_DOCS`; `docs/openapi.json` (`74` paths, `83` operations); metrics auth tested (`metricsAuth.test.mjs`); `k6 v2.4.0` local 5-VU baseline (`150/150` `100%`, `p95=16.79ms`, `0.00%` err — *not prod sizing*). |
| **Deployment** | `PREPARED / DOCKER & VPS BLOCKED` | `docker-compose.prod.yml`, `Caddyfile`, `docs/DEPLOY_VPS.md`, `docs/VPS_DEPLOYMENT_AND_SMOKE_TEST_REPORT.md` (`NOT DEPLOYED`, `docker` absent locally); `scripts/smoke-test.mjs` expanded (`21/21` local prod-mode PASS); `.github/workflows/ci.yml` (Run `51139388864` on `5aa5069`: `doc-counts`/`client`/`npm-audit`/`firmware` PASS, `server` `test:all` & `client-e2e` FAIL, `integration` skipped; remote job logs require auth/user paste). |
| **AI Language Quality** | `PARTIALLY VERIFIED` | `domainClassifier.eval.mjs` (`30/30` intent only); `qwen2.5:3b` (`30/30` chat, `en`/`hi` JSON valid, `gu` fell back); `qwen2.5:7b` (`30/30` chat, `en`/`hi`/`gu` all `isFallback=false validFields=true`). |
| **ML Validity** | `EXPERIMENTAL` | `FUTURE_OUTCOME` non-circular default (`buildFutureRiskLabels`), circular `RISK_ENGINE` blocked by default (`evaluationValid: false`), `CANDIDATE_NOT_DEPLOYED`. |
| **Scientific Validation** | `IMPLEMENTED / PENDING` | `POST /api/farms/:id/eca-calibration` (min 10 pairs), forecast 30d/90d horizon gating + 95% PI (`seasonalityModeled: false`), reference citations + `StandardsValidation` (`PENDING` expert sign-off), Salinity Evidence Report PDF. |
| **IoT & Firmware** | `LOCAL MOSQUITTO 22/22 / FW COMPILED` | HTTP/LoRaWAN + real Eclipse Mosquitto `2.1.4` (`22/22` PASS); `esp32_salinity_node.ino` compiles via `arduino-cli` (`83%` flash / `15%` RAM, `TEMPLATE — NOT HIL TESTED`); encrypted backup/restore verified (`26/26` tables exact match). |

## Remaining Real-World Work

| Work Item | Owner | Status |
|---|---|---|
| Real single-borewell 14-day sensor pilot (`docs/PILOT_RUNBOOK.md`) | TBD | `PENDING` |
| Agronomist sign-off of `StandardsValidation` (`icar_sodic_ph_cutoff`, `bis_c1_c4_wording`, etc.) | TBD | `PENDING` |
| Paired lab-sample collection (`docs/templates/lab_samples_template.csv`) | TBD | `PENDING` |
| SHC OCR evaluation on real Gujarat Soil Health Card images (`eval-shc-ocr.mjs`) | TBD | `PENDING` |
| Live Ollama `qwen2.5:3b` & `qwen2.5:7b` generation-quality evaluation (`langEval.mjs`) | `2026-12-22` | **`DONE` (`3b`: `30/30` script, `gu` struct fallback; `7b`: `30/30` script, `0` struct fallback)** |
| Live Twilio credentials & India TRAI DLT sender/template approval (`docs/NOTIFICATIONS.md`) | TBD | `PENDING` |
| Live VPS deployment (`docker-compose.prod.yml` + `Caddyfile` + `docs/DEPLOY_VPS.md`) | TBD | `PENDING` |
| Hardware-in-the-loop (HIL) ESP32 + relay interlock test (`firmware/HARDWARE_SAFETY.md`) | TBD | `PENDING` |
| Legal review of the EN/HI/GU `/privacy` notice | TBD | `PENDING` |
- **Status Labels:**
  - **Deterministic Risk, Policy, Economics, Plume, OCR, PDF, Auth/RBAC:** `IMPLEMENTED AND TESTED`
  - **AI Chatbot, Domain Classifier & KB Search:** `DOMAIN CLASSIFICATION TESTED (30/30)` + `KB SEARCH TESTED` + live Ollama chat script (`30/30`); end-to-end grounded RAG fidelity not separately asserted.
  - **ML Pipeline (OLS, Quantile, Bagged Decision Stumps, Anomaly, Drift):** `EXPERIMENTAL` (`SYNTHETIC DATA — REAL-WORLD VALIDATION PENDING`)
  - **SMS/WhatsApp Notifications:** `IMPLEMENTED` (`MockNotificationProvider` tested; `TwilioProvider` `REQUIRES CREDENTIALS`)
  - **Satellite NDSI/NDVI Offline Overlay & Digital Twin Actuators:** `SIMULATED`
  - **ESP32 Firmware & Physical Hardware Control:** `TEMPLATE — NOT HIL TESTED`
  - **Agronomic Threshold Sign-Off (`StandardsValidation`):** `REQUIRES VALIDATION` (`PENDING`)

---

# CURRENT PROJECT STATUS AUDIT

## 1. Audit Header
- **Audit Date / Time:** `2026-12-22`
- **Branch / HEAD:** `main` (see `git rev-parse --short HEAD`; full VPS report in [VPS_DEPLOYMENT_AND_SMOKE_TEST_REPORT.md](./docs/VPS_DEPLOYMENT_AND_SMOKE_TEST_REPORT.md))
- **Mode:** Complete live source + evidence reconciliation (no application source code modified in this documentation update).
- **Superseded History:** Older audit snapshots (`f4944ff` and `ab818cf`) are preserved verbatim in [AUDIT_SNAPSHOTS_2026-12-21.md](./docs/archive/AUDIT_SNAPSHOTS_2026-12-21.md).

## 2. Executive Summary & Metrics (`scripts/count-stats.mjs`)

Salinity Shield AI is a **software-verified, hackathon/showcase-ready prototype with hardware-ready architecture**. All `22` backend suites in `npm run test:all` pass (`186` passed, `0` failed, `2` skipped in offline `AI_PROVIDER=mock` mode; `0` FK errors), Prisma baseline migration `20261127000000_init_base_schema` (`16/16` migrations, `0` drift) passes on fresh empty DBs, expanded `smoke-test.mjs` passes **`21/21`** locally in production mode, Playwright E2E passes **`4/4` (`5.8s`)**, real Eclipse Mosquitto `2.1.4` passes **`22/22`**, live Ollama `qwen2.5:3b` & `qwen2.5:7b` pass **`30/30` chat script checks**, `k6 v2.4.0` passes **`150/150` (`p95=16.79ms`, local single machine)**, `arduino-cli v1.6.1` compiles `esp32_salinity_node.ino` (`83%` flash / `15%` RAM), `docs/openapi.json` is synced (`77` paths, `87` operations), encrypted backup/restore verified (`26/26` tables exact match), and the client Vite PWA production build passes (`3.23s`). It is **not** physically hardware-tested, HIL-tested, field-validated, scientifically signed off, Docker-container executed locally, or remotely VPS-deployed.

| Repository Metric (`node scripts/count-stats.mjs`) | Verified Value (`2026-12-22`) |
|---|---:|
| Fastify REST Routes | `87` |
| Prisma Models (`server/prisma/schema.prisma`) | `25` |
| Tracked Prisma Migrations (`server/prisma/migrations/`) | `16` |
| AI Agent Modules (`server/src/ai/agents/`) | `8` |
| Unique Socket.IO Events | `23` |
| Frontend Pages (`client/src/pages/`) | `16` |
| Frontend React Router Routes (`client/src/App.jsx`) | `18` |
| Server Test Files (`server/src/tests/`) | `26` |
| Server Test Suites (`npm run test:all`) | `22` |

## 3. Dependency & Languages Audit
- **Active Languages:** JavaScript ES Modules (`.js`/`.mjs`), JSX (`.jsx`), Prisma Schema (`.prisma`), SQL (`.sql`), C++/Arduino (`.ino`), HTML5, CSS3/Tailwind, JSON, YAML, Dockerfile/Nginx/Mosquitto/Caddy config, PowerShell (`.ps1`), Windows Batch (`.bat`). Not used: Python, TypeScript (`.ts`/`.tsx`).
- **`npm audit --omit=dev` (Post-Upgrade `feat/software-hardening`):**
  - **Root (`package.json`):** `0` vulnerabilities.
  - **Server (`server/package.json`):** `0` vulnerabilities (upgraded `fastify@5`, `@fastify/cors@11`, `@fastify/swagger@9`, `@fastify/swagger-ui@6`, `zod@4`, and replaced `prom-client` with `@prometheus-io/client`).
  - **Client (`client/package.json`):** `0` vulnerabilities (upgraded `react-router-dom@7`).
- **Deprecated Package (`prom-client`):** Replaced with `@prometheus-io/client` (`^0.16.1`) in `server/src/observability/metrics.js`.

## 4. Subsystem Status Matrix (`16` Rows)

| No. | Subsystem / Feature | Exists | Integrated | Working | Tested | Real Data | Production Ready | Status & Key Limitations |
|---:|---|---|---|---|---|---|---|---|
| 1 | Frontend SPA (`16` pages, `18` routes) | Yes | Yes | Yes | Yes | Seed/API | Partial | `vite build` passes (`3.23s`, `2319` modules, `46` precache entries); Playwright `1.66.1` Chromium E2E **`4/4` PASS (`5.8s`)** |
| 2 | Backend REST API (`87` routes) & OpenAPI | Yes | Yes | Yes | Yes | DB | Partial | `87` routes; lazy-loaded Swagger/UI; `docs/openapi.json` synced (`77` paths, `87` ops); `smoke-test.mjs` `21/21` local prod-mode PASS |
| 3 | PostgreSQL + Prisma (`25` models, `16` migrations) | Yes | Yes | Yes | Yes | Seeded | Partial | Baseline `20261127000000_init_base_schema` fixes `MIG-A01` (`16/16` from empty DB, `0` drift); encrypted backup/restore `26/26` exact match |
| 4 | Real-Time Socket.IO (`23` events) | Yes | Yes | Yes | Yes | Live DB | Partial | Room-scoped `emitToFarm` tested (`socketIsolation.e2e.mjs`: Farmer A=1, Farmer B=0, ADMIN=1) + `smoke-test.mjs` connect/disconnect |
| 5 | Auth, Sessions, RBAC & CSRF | Yes | Yes | Yes | Yes | DB | Partial | `jose` HS256 JWT, `RefreshToken` rotation/reuse, `scrypt` `N=131072`, CSRF origin check (`authSession.test.mjs` `7/7`) |
| 6 | Privacy, Consent & Retention | Yes | Yes | Yes | Yes | DB | Partial | `privacyRetention.test.mjs` (`2/2`) + `privacyHttp.test.mjs` (`8/8`: consent/export/delete); `/privacy` pending legal review |
| 7 | AI Provider & `8` Agent Modules | Yes | Yes | Yes | Partial | Seed/Sim | No | Live Ollama `qwen2.5:3b` (`30/30` chat script; `FarmerAlertAgent` `en`/`hi` valid, `gu` fallback); `chatAdvisorDomain` `33/33` |
| 8 | ML Pipeline (`mlPipeline.js`) | Yes | Yes | Yes (SW) | Unit | Synthetic | No | `EXPERIMENTAL` / `CANDIDATE_NOT_DEPLOYED`; circular labels blocked; persisted in `MlModelArtifact` |
| 9 | Deterministic Agronomic Engines | Yes | Yes | Yes | Yes | Formulas | No | `riskEngine`, `riskExplainer`, `waterQuality`, `economics`, `forecast` tested; `StandardsValidation` `PENDING` |
| 10 | Regional Intelligence & Proximity Alert | Yes | Yes | Yes | Yes | Seeded | Partial | Haversine `<= 5 km` proximity + IDW; UI states proximity does not confirm hydraulic connection |
| 11 | Satellite NDSI/NDVI & Weather/Tide | Yes | Partial | Partial | Unit | Offline | No | Open-Meteo 30-min single-process cache; satellite overlay `SIMULATED`; `NullTideProvider` default (`tideProvider.test.mjs`) |
| 12 | Digital Twin & Closed-Loop Automation | Yes | Yes | Yes (SW) | Yes (SW) | Simulated | No | `CONTAIN`/`EVACUATE`/`RECOVER`/`PREEMPT`/`SAFETY_FAULT`, fail-safe Phase 0 (`phase0Failure.test.mjs`); no physical relays |
| 13 | IoT, MQTT, LoRaWAN & ESP32 Firmware | Yes | Yes (SW) | Yes (SW) | Yes (SW) | Simulated | No | Real Mosquitto `2.1.4` **`22/22` PASS** (ACL, MQTT v5, HMAC/TTL, reconnect), LoRaWAN `fCnt`, ESP32 compiles (`83%` flash); no physical hardware/TLS |
| 14 | Soil Health Card OCR (`tesseract.js`) | Yes | Yes | Partial | No real card | None | No | Editable review UI present; `eval-shc-ocr.mjs` `NOT RUN` (no real card images) |
| 15 | Notifications (`Mock` / `Twilio`) | Yes | Yes | Mock only | Mock only | Mock | No | `MockNotificationProvider` tested (`notifications.test.mjs`); live Twilio & India TRAI DLT pending |
| 16 | CI, Preflight & Deployment Assets | Yes | Config | Static only | Local | N/A | No | `.github/workflows/ci.yml` Run `51139388864` (`5aa5069`): `doc-counts`/`client`/`npm-audit`/`firmware` PASS, `server`/`client-e2e` FAIL (remote logs require auth/user paste); `docker-compose.prod.yml` `NOT DEPLOYED` |

## 5. Verification Results Table (`22` Suites in `npm run test:all`)

*Source:* `2026-12-22` `server npm run test:all` (`server/scripts/run-all-tests.mjs`, `AI_PROVIDER=mock`, `0` failures).

| Suite | Status | Passed | Failed | Skipped |
|---|---|---:|---:|---:|
| `riskEngine.test.js` | `PASS` | `21` | `0` | `0` |
| `migrationRegression.test.mjs` | `PASS` | `9` | `0` | `0` |
| `insightService.test.mjs` | `PASS` | `7` | `0` | `0` |
| `chatAdvisorDomain.test.mjs` | `PASS` | `32` | `0` | `1` |
| `gujaratiChatRegression.test.mjs` | `PASS` | `18` | `0` | `1` |
| `ragE2E.test.mjs` | `PASS` | `8` | `0` | `0` |
| `automation.test.mjs` | `PASS` | `13` | `0` | `0` |
| `fullAutomation.test.mjs` | `PASS` | `14` | `0` | `0` |
| `mlAndSupervisor.test.mjs` | `PASS` | `7` | `0` | `0` |
| `v2Engines.test.mjs` | `PASS` | `8` | `0` | `0` |
| `authSession.test.mjs` | `PASS` | `7` | `0` | `0` |
| `notifications.test.mjs` | `PASS` | `3` | `0` | `0` |
| `staleData.test.mjs` | `PASS` | `2` | `0` | `0` |
| `privacyRetention.test.mjs` | `PASS` | `2` | `0` | `0` |
| `privacyHttp.test.mjs` | `PASS` | `8` | `0` | `0` |
| `metricsAuth.test.mjs` | `PASS` | `4` | `0` | `0` |
| `persistenceHardening.test.mjs` | `PASS` | `8` | `0` | `0` |
| `iotPlugAndPlay.test.mjs` | `PASS` | `5` | `0` | `0` |
| `tideProvider.test.mjs` | `PASS` | `4` | `0` | `0` |
| `phase0Failure.test.mjs` | `PASS` | `4` | `0` | `0` |
| `e2e/pipelineSmoke.e2e.mjs` | `PASS` | `1` | `0` | `0` |
| `e2e/socketIsolation.e2e.mjs` | `PASS` | `1` | `0` | `0` |
| **TOTAL (`22` suites)** | **`PASS`** | **`186`** | **`0`** | **`2`** |

**Standalone & External Checks:**
- `client` `npm run build` (final canonical run, `2026-12-22`): `PASS` — `2319 modules transformed`, built in `3.23s`, entry JS `331.79 kB` (`104.44 kB` gzip), PWA precache `46` entries (`1225.74 KiB`). *Build time and test durations vary by machine and load.*
- `eval-shc-ocr.mjs` (synthetic 5-card PNG run, `2026-12-22`): `EXECUTED` without crashing (`docs/results/shc-ocr-2026-12-22.json`, `0/5` on pixelated synthetic templates; real Gujarat SHC photos still required for field accuracy validation).
- `domainClassifier.eval.mjs`: `PASS` (`30/30` classifier accuracy only, not generation quality; `docs/results/local-checks-2026-12-21.txt`).
- `langEval.mjs` (`qwen2.5:3b` & `qwen2.5:7b` live on `2026-12-22`): `PASS` — `qwen2.5:3b` (`30/30` chat script checks EN/HI/GU, `fallbackRate: 0`; structured JSON `gu` fell back; `docs/results/langEval-qwen2.5-3b-2026-12-22.json`) and `qwen2.5:7b` (`2026-12-22T08:39:41.999Z`: `30/30` chat script checks EN/HI/GU, `fallbackRate: 0`; structured JSON `en`/`hi`/`gu` all `isFallback: false`, `validFields: true`; `docs/results/langEval-qwen2.5-7b-2026-12-22.json`).
- `chatAdvisorDomain.test.mjs` (live Ollama `qwen2.5:3b`): **`PASS` (`33/33, 0 skipped`; `docs/results/ollama-d2-2026-12-22.txt`)**.
- `aiProviderTest.mjs` (live Ollama `qwen2.5:3b`): **`PASS` (`437 ms` response, `49 ms` health latency)**.
- Playwright (`client/e2e/smoke.spec.mjs`, Chromium `1.66.1`): **`PASS` (`4/4` in `5.8s`; `docs/results/playwright-2026-12-22.txt`)**.
- `k6 v2.4.0` (`perf/k6-readings.js`, 5 VUs / 15s, single local machine): **`PASS` (`150/150` checks `100%`, `9.86 req/s`, `p95=16.79ms`, `0.00%` error rate; `docs/results/k6-2026-12-22.txt`)**.
- `mqttIntegration.test.mjs`: **`PASS` (`22/22` live against Eclipse Mosquitto `2.1.4`; `docs/results/mqtt-integration-2026-12-22.txt`)**.
- `docker compose config`: `NOT RUN` (`docker` not installed locally).
- `arduino-cli` (`v1.6.1`, `esp32:esp32@4.0.0`): **`PASS` (`COMPILE_EXIT=0` after `FW-A01` fix — flash `1095289 B` `83%`, RAM `52160 B` `15%`; `docs/results/firmware-compile-2026-12-22.txt`)**. *Label stays `TEMPLATE — NOT HIL TESTED`.*

## 6. Bug & Issue Register (Current Status)

| ID | Issue | Status | Affected Module | Evidence |
|---|---|---|---|---|
| **BUG-A01** | `AutonomousActionAgent` failed with undefined `findMany` during LoRaWAN uplink ingestion | `RESOLVED` | `server/src/ai/orchestrator.js:191` | `docs/results/bug-a01-stack-2026-12-21.txt`; fixed `prisma.sensorReading` → `prismaClient.salinityReading`; `phase0Failure.test.mjs` (`4/4` pass) |
| **BUG-A02** | Async orchestrator FK teardown race (`AgentRun_readingId_fkey`) | `RESOLVED` | `server/src/ai/orchestrator.js`, `readingPipeline.js`, `persistenceHardening.test.mjs` | `waitForOrchestratorIdle()` added; 3 consecutive clean runs in `docs/results/hygiene-final-2026-12-22/` (`0` FK errors) |
| **BUG-A03** | `chatAdvisorDomain.test.mjs` printed `[PASS]` after skipping live Ollama assertion | `RESOLVED` | `server/src/tests/helpers/testReport.mjs`, `chatAdvisorDomain.test.mjs`, `server/scripts/run-all-tests.mjs` | Verified with live Ollama (`33/33, 0 skip`) and offline (`32/0/1 skip`) |
| **PRIV-A01** | Missing HTTP tests for DPDP privacy consent, export & deletion | `RESOLVED` | `server/src/tests/privacyHttp.test.mjs` | `8/8` passing in `npm run test:all` (`19` suites) |
| **CI-A01/A02** | Missing `client npm ci` & `prisma/seed.js` in CI `server` job | `RESOLVED` | `.github/workflows/ci.yml:48-54` | Fixed in commit `67e2984` |
| **EVAL-A01** | `langEval.mjs` passed `risk` instead of `riskResult` to `runFarmerAlertAgent` | `RESOLVED` | `server/src/tests/langEval.mjs:93` | Fixed & verified (`docs/results/langEval-qwen2.5-3b-2026-12-22.json`) |
| **E2E-A01/A02** | Playwright Test 1 missed consent checkbox; Test 4 ambiguous `EN` locator | `RESOLVED` | `client/e2e/smoke.spec.mjs:11,41` | Fixed & verified (`4/4` pass in `5.8s`; `docs/results/playwright-2026-12-22.txt`) |
| **PW-A01** | Playwright dependency declared in `client/package.json` but not installed locally | `RESOLVED` | `client/node_modules/@playwright/test` | Installed `1.66.1` + Chromium; `4/4` smoke flows passing |
| **FW-A01** | ESP32 sketch failed to compile on ESP-IDF 5.x (`esp_task_wdt_init`) | `RESOLVED` | `firmware/esp32_salinity_node/esp32_salinity_node.ino:89` | Fixed with `ESP_IDF_VERSION` guard; `COMPILE_EXIT=0` (`83%` flash, `15%` RAM); `TEMPLATE — NOT HIL TESTED` |
| **MIG-A01** | Empty fresh DB `prisma migrate deploy` fails (`42P01: "SalinityReading" does not exist`) | `RESOLVED` | `server/prisma/migrations/20261127000000_init_base_schema/` | Baseline migration added; `14/14` migrations apply from empty DB (`0` drift) & `migrate resolve` verified on existing DB |
| **DOC-A01** | `docs/openapi.json` snapshot out of sync with Fastify routes | `RESOLVED` | `docs/openapi.json`, `scripts/check-doc-counts.mjs` | Regenerated (`74` paths, `83` operations; `/audit-report.pdf` `deprecated: true`) |
| **CFG-A01** | Weak/placeholder `JWT_SECRET` hygiene | `HARDENED` | `server/.env.example`, `scripts/gen-secrets.mjs`, `scripts/preflight.mjs` | `.env` gitignored; `preflight.mjs` exits `1` in `NODE_ENV=production` on weak/placeholder `JWT_SECRET` without printing value |
| **DEP-A01** | `npm audit --omit=dev` advisories requiring major upgrades | `RESOLVED` | `server/package.json`, `client/package.json` | Upgraded to `fastify@5`, `zod@4`, `@fastify/swagger-ui@6`, `react-router-dom@7`; `npm audit --omit=dev` reports `0` vulnerabilities in both `server/` and `client/` |
| **DEP-A02** | `prom-client` deprecated | `RESOLVED` | `server/package.json`, `server/src/observability/metrics.js` | Replaced with `@prometheus-io/client` (`^0.16.1`); `metricsAuth.test.mjs` passes |
| **DEPLOY-A01/A02** | `docker-compose.prod.yml` missed Mosquitto ACL/password/data mounts & `server` MQTT env vars | `RESOLVED` | `docker-compose.prod.yml` | Fixed in commit `49d4eff` |
| **DEPLOY-A03** | `server/Dockerfile:14` runs `migrate deploy` on startup (previously blocked by `MIG-A01`) | `UNBLOCKED (Docker NOT RUN)` | `server/Dockerfile:14` | Unblocked by `MIG-A01` fix; actual `docker compose` build/run `BLOCKED` (`docker` absent locally) |
| **SCI-A01** | `7` `StandardsValidation` rows remain `PENDING` expert sign-off | `OPEN (HIGH scientific)` | `StandardsValidation` table | `docs/AGRONOMIST_REVIEW_PACKET.md` (`source=POSTGRESQL_LIVE`, `7` rows) |

## 7. Prioritized Roadmap (Remaining Work Only)
- **Phase A (Owner Actions):** Push latest commits to GitHub and inspect CI; resolve `MIG-A01` / `DEPLOY-A03`; provision VPS, run `docker compose config`, deploy stack, verify HTTPS & remote `smoke-test.mjs`; schedule recurring backups + off-site copy hook.
- **Phase B (Scientific Validation):** Obtain Gujarat agronomist sign-off on `docs/AGRONOMIST_REVIEW_PACKET.md` (`7` `StandardsValidation` rows); collect `10+` paired lab `ECe` samples; run `eval-shc-ocr.mjs` on real Soil Health Cards.
- **Phase C (Hardware Pilot):** Order one ESP32 + EC/TDS probe and execute the 14-day pilot (`docs/PILOT_RUNBOOK.md`) plus physical relay HIL tests (`firmware/HARDWARE_SAFETY.md`).
- **Phase D (Compliance & Messaging):** Obtain legal review of `/privacy`; configure live Twilio SMS/WhatsApp + India TRAI DLT approval.
- **Phase E (Dependency Majors):** `fastify@5`, `zod@4`, `@fastify/swagger-ui@6`, `react-router-dom@7`, and `prom-client` → `@prometheus-io/client` completed on `feat/software-hardening` (`0` prod audit vulnerabilities). Remaining optional dev upgrade: `vite@6`.
- **Phase F (Future Enhancements):** Connect live tide API (`TIDE_API_URL`), Sentinel-2 WMS (`VITE_SENTINEL_WMS_URL`), and seasonal forecasting once real field datasets exist.

## 8. Engineering Health Scores & Final Readiness Assessment

| # | Dimension | Score | Reason, Evidence & Main Weakness |
|---:|---|---:|---|
| 1 | Frontend functionality | `8.5/10` | `16` lazy pages build cleanly (`3.23s`, `46` precache entries); Playwright `4/4` (`5.8s`) PASS. |
| 2 | Backend functionality | `9.0/10` | `87` routes, Zod 4, lazy OpenAPI, fail-safe Phase 0 failure handling (`phase0Failure.test.mjs`), strict LoRaWAN webhook, local prod smoke-test `6/6`. |
| 3 | Database reliability | `9.0/10` | `25` models, `16` migrations (`20261127000000_init_base_schema` verified from empty DB, `0` drift), encrypted backup/restore `26/26` exact match. |
| 4 | API integration | `8.5/10` | Consistent RBAC + synced `docs/openapi.json` (`77` paths, `87` operations). |
| 5 | AI implementation | `7.0/10` | *(Provisional self-assessment)* Weights: provider/fallback architecture (25%), domain/safety guardrails (25%), EN/HI/GU chat script (`30/30` on `3b`/`7b`, 25%), structured JSON reliability (`3b` EN/HI valid, GU fell back; RAG end-to-end fidelity unasserted, 25%). |
| 6 | ML implementation | `5.5/10` | Non-circular default + DB artifact persistence; synthetic-data-only / `CANDIDATE_NOT_DEPLOYED`. |
| 7 | Algorithm correctness | `7.5/10` | Unit-tested deterministic formulas & BIS reconciliation; uncalibrated against lab data. |
| 8 | Agricultural scientific reliability | `5.0/10` | Transparent citations & governance; `7` `StandardsValidation` rows await agronomist sign-off. |
| 9 | Regional intelligence | `7.0/10` | Proximity wording fixed & hydraulic disclaimer explicit; not a groundwater flow model. |
| 10 | Satellite & weather integration | `5.0/10` | Open-Meteo w/ fallback + `NullTideProvider`; satellite overlay `SIMULATED`, no tide API. |
| 11 | Digital Twin | `6.0/10` | Rule-based simulation UI & 4-flow demo path; not physically calibrated. |
| 12 | IoT readiness | `8.0/10` | Live Mosquitto `2.1.4` **`22/22` PASS** (ACL, MQTT v5, HMAC/TTL, reconnect), ESP32 `.ino` compiles (`83%` flash); no physical hardware/TLS. |
| 13 | Automation safety | `8.0/10` | Opt-in `FULL_AUTO`, interlocks, tidal `PREEMPT` guard, Phase 0 fail-safe downgrade; no physical relay test. |
| 14 | Security | `8.0/10` | `jose`, refresh reuse, `scrypt` `131072`, CSRF, lazy Swagger, hardened prod `JWT_SECRET` preflight; `npm audit --omit=dev: 0 vulnerabilities` (root, `server`, `client`). |
| 15 | Performance | `7.0/10` | Code splitting; `k6 v2.4.0` local 5-VU baseline **`p95=16.79ms`, `0.00%` error** (*not production sizing*). |
| 16 | Testing quality | `9.0/10` | `22/22` suites (`186/0/2`), Playwright `4/4`, Mosquitto `22/22`, `k6` `150/150`, live Ollama `3b`/`7b`, local smoke `6/6`. |
| 17 | Documentation accuracy | `9.5/10` | Single current master doc + `VPS_DEPLOYMENT_AND_SMOKE_TEST_REPORT.md`, automated `check-doc-counts.mjs` (`169/169 OK`). |
| 18 | **Overall software prototype maturity** | **`8.0/10`** | *(self-assessment, not computed by formula)* Strongly verified showcase-ready prototype; `MIG-A01` resolved (`16/16` migrations verified on fresh empty DB); needs remote CI green, VPS deploy, expert sign-off & HIL. |

*Note: Scores above are an engineering self-assessment, not computed by formula and not an independent certification.*

### Showcase Preparation (Demo-Ready vs Pending External)
- **Demo-Ready Today (Localhost / Showcase):** 4-farm coastal Gujarat seed (including 2.5 km Bhavnagar plume pair), deterministic BIS/ICAR/FAO risk + explainability, EN/HI/GU AI Farm Advisor (`qwen2.5:3b`/`7b` + deterministic fallbacks + top-3 RAG citations + Truth guardrail), Digital Twin closed-loop actuator approvals, Salinity Evidence Report PDF, Mosquitto `2.1.4` (`22/22`), Sentinel-2 WMS toggle (`VITE_SENTINEL_WMS_URL` or offline demo), and live AI Provider Health indicator.
- **Pending External Sign-Off / Hardware / Infra:** Gujarat agronomist review of `7` `PENDING` `StandardsValidation` rows (`AGRONOMIST_REVIEW_PACKET.md`), 14-day physical ESP32 + EC/TDS pilot (`HARDWARE_PROCUREMENT_PROPOSAL.md`), real consented Gujarat SHC photos for `eval-shc-ocr.mjs`, live Twilio/DLT credentials, and remote VPS + Docker + TLS deployment.

### Final Readiness Assessment
- **Academic project readiness:** **READY** — well-architected, honest, `22/22` suites + Playwright `4/4` + Mosquitto `22/22` passing, automated doc checks (`169/169`).
- **Hackathon / showcase readiness:** **READY** — polished UI, 4-flow demo script, pitch summary, judges FAQ, verified live Ollama `3b`/`7b` & offline fallback.
- **Demonstration readiness:** **READY** — seeded 4-farm Gujarat demo with proximity alert and multilingual EN/HI/GU chat.
- **Software prototype readiness:** **READY** — auth, RBAC, Socket.IO isolation, privacy HTTP, metrics auth, encrypted backups, persistent LoRaWAN/ML storage, fail-safe Phase 0, and real Mosquitto `2.1.4` verified.
- **Scientific validation readiness:** **PENDING** — `7` `StandardsValidation` rows await agronomist sign-off (`docs/AGRONOMIST_REVIEW_PACKET.md`).
- **Hardware integration readiness:** **ARCHITECTURE & COMPILE VERIFIED / NOT HIL TESTED** — ESP32 `.ino` compiles cleanly (`83%` flash, `15%` RAM); pending physical procurement & HIL testing.
- **Real farm pilot readiness:** **NOT READY** — needs live calibrated sensors, Twilio/DLT, legal privacy review, and VPS deployment.
- **Production deployment readiness:** **NOT READY** — needs remote CI green, remote VPS/HTTPS deploy (`DEPLOY-A03`), and MQTT TLS.

---

## 9. Glossary & Abbreviations
| Term | Definition |
|---|---|
| **BIS IS 11624:2019** | Indian Standard guidelines for irrigation water quality (`C1`–`C4`, seasonal/texture/water-table modifiers). |
| **ECa / ECe / ECiw** | Apparent bulk soil EC (`ECa`), saturated-paste lab extract EC (`ECe`), and irrigation-water EC (`ECiw`), measured in `dS/m`. |
| **FAO-29 Maas-Hoffman** | Crop salt-tolerance threshold (`EC_t`) and yield-loss slope model (`%` per `dS/m`). |
| **HIL** | Hardware-in-the-Loop testing using physical ESP32 boards, probes, and relay interlocks. |
| **ICAR-CSSRI** | Indian Council of Agricultural Research — Central Soil Salinity Research Institute 4-class soil separation (`NORMAL`, `SALINE`, `SODIC`, `SALINE_SODIC`). |
| **IDW** | Inverse Distance Weighting spatial interpolation (`geospatialEngine.js`, indicative only). |
| **LR** | Leaching Requirement — extra irrigation fraction needed to flush root-zone salts. |
| **MSP** | Minimum Support Price (GoI 2026–27 crop rates in `economicsEngine.js`). |
| **OLS** | Ordinary Least Squares linear regression (`forecastEngine.js`, `mlPipeline.js`). |
| **PMFBY** | Pradhan Mantri Fasal Bima Yojana crop insurance scheme (`schemeMatcherEngine.js`; PDF export is named **Salinity Evidence Report**). |
| **PWA** | Progressive Web App (`vite-plugin-pwa`, offline reading queue). |
| **RAG** | Retrieval-Augmented Generation (`agriKnowledgeBase.js` top-3 grounded citations). |
| **RSC / SAR** | Residual Sodium Carbonate and Sodium Adsorption Ratio (`waterQualityEngine.js`). |
| **SHC** | Soil Health Card OCR scanner (`tesseract.js`, `shcScannerService.js`). |
| **SSD** | Sub-Surface Drainage gate/sump pump (`EVACUATE` policy stage). |
| **TDS** | Total Dissolved Solids (`ppm`). |


---

# VPS DEPLOYMENT AND PRODUCTION SMOKE TEST REPORT (`2026-12-22`)

> **Deployment Status:** **`NOT DEPLOYED`** — No VPS host, domain, SSH key, or credentials exist on this machine (`~/.ssh` absent; `docker` not installed locally). No remote deployment was simulated.

## 1. Deployment Readiness & Fixes Applied
- **Fixed `DEPLOY-A01` (`docker-compose.prod.yml`):** Added read-only mounts for `./mosquitto/config/acl`, `./mosquitto/config/password.txt`, and persistent volume `mosquitto_data_prod` to the `mosquitto` service profile.
- **Fixed `DEPLOY-A02` (`docker-compose.prod.yml`):** Forwarded `MQTT_ENABLED`, `MQTT_BROKER_URL`, `MQTT_USERNAME`, `MQTT_PASSWORD`, and `MQTT_PROTOCOL_VERSION` to the `server` service.
- **Known fresh-DB blocker (`MIG-A01`):** `prisma migrate deploy` fails on a brand-new empty PostgreSQL DB (`42P01: relation "SalinityReading" does not exist`) because there is no initial base migration. On a fresh VPS DB, run `npx prisma db push` (or add a baseline `init` migration) before subsequent `migrate deploy` runs.

## 2. Local Production-Mode `smoke-test.mjs` Verification
- **Command:** `NODE_ENV=production REQUIRE_AUTH=true PORT=5001 node scripts/smoke-test.mjs http://127.0.0.1:5001`
- **Evidence:** `docs/results/smoke-test-local-2026-12-22.txt`
- **Result:** **`6/6 passed` (`SMOKE_EXIT=0`)**

| Check | Endpoint | Status | Result |
|---|---|---|---|
| Public health minimal (no internals leaked) | `/api/health` | `HTTP 200` | `PASS` |
| Public sensor registry | `/api/iot/sensor-registry` | `HTTP 200` | `PASS` |
| Public what-if scenarios | `/api/what-if/scenarios` | `HTTP 200` | `PASS` |
| Protected AI health rejects anon | `/api/ai/health` | `HTTP 401` | `PASS` |
| Protected farms list rejects anon | `/api/farms` | `HTTP 401` | `PASS` |
| Protected metrics rejects anon | `/api/metrics` | `HTTP 401` | `PASS` |

*(Remote VPS smoke test, Caddy TLS/HTTPS certificate validation, and `docker compose -f docker-compose.prod.yml config` remain **NOT RUN** until a VPS with Docker is provided.)*


---

- **Gujarati AI Farm Advisory Pipeline (`server/src/ai/chatIntentAndValidator.js`, `chatAdvisor.js`, `chat.routes.js`, `OllamaProvider.js`):**
  - **Root Causes Fixed:** Missing output degeneration/relevance validation, missing `repeat_penalty`/`repeat_last_n`/`top_p` in `OllamaProvider`, cross-language `ChatMessage` history contamination, `મારો` first-person mirroring in Gujarati, and missing Gujarati immediate-action phrasing in `domainClassifier.js`.
  - **Implemented Controls:** 10-intent farm classifier (`CROP_CONTINUATION`, `CROP_SELECTION`, `IMMEDIATE_ACTION`, `GROUNDWATER_QUALITY`, `IRRIGATION_ADVICE`, `SOIL_SALINITY`, `SOIL_RECLAMATION`, `RISK_EXPLANATION`, `YIELD_PROTECTION`, `GENERAL_FARM_QUERY`), verified farm-context builder, `validateChatResponse` (degeneration loop, 2/3-word phrase loops, mid-word & `doneReason="length"` truncation, script ratio, Gujarati perspective, intent relevance, Deterministic Truth guardrail), language-isolated + corrupted-history filtering, `qwen2.5:7b` routing for `gu`/`hi` when installed, bounded 1× regeneration, and intent-specific EN/HI/GU deterministic fallbacks (`gujaratiChatRegression.test.mjs`: `23/23` PASS with live Ollama; `18` pass / `1` skip offline).

## 3. Corrective Resolution Execution Record (`2026-12-22`)

| ID | Problem | Fix Implemented | Test Executed | Result | Evidence |
|---|---|---|---|---|---|
| **MIG-A01** | Missing baseline migration | Added `20261127000000_init_base_schema` (7 base tables); `migrate resolve --applied` on existing DB | Fresh empty DB `migrate deploy` + `seed` + `migrate diff`; existing DB `migrate status` | **`14/14` PASS, `0` drift** *(Historical, 2026-12-22 earlier pass)*; **Current: `16/16` PASS** on fresh empty test DB | `server/prisma/migrations/20261127000000_init_base_schema/` |
| **AI-EVAL-01** | Qwen 7B contradiction, `validFields: false`, AI score | Fixed `topActions` → `topThreeActions` in `langEval.mjs:95`; verified `3b` & `7b`; separated chat vs JSON; score `7.0/10` | `langEval.mjs` (`qwen2.5:3b` & `qwen2.5:7b`) | **`3b`: `30/30` chat (`gu` JSON fallback); `7b`: `30/30` chat & `3/3` JSON valid (`0` fallback)** | `docs/results/langEval-qwen2.5-3b-2026-12-22.json`, `docs/results/langEval-qwen2.5-7b-2026-12-22.json` |
| **SMOKE-A01** | Incomplete 6-check smoke test | Expanded `scripts/smoke-test.mjs` (`SMOKE_FULL=true`: auth, farm, reading, risk, forecast, AI, Socket.IO, cleanup) | `SMOKE_FULL=true node scripts/smoke-test.mjs http://127.0.0.1:5001` | **`21/21` PASS** | `docs/results/smoke-test-full-2026-12-22.txt` |
| **DOCKER-A01** | Docker never executed | Fixed `docker-compose.prod.yml` (`DEPLOY-A01`/`A02`); `docker` absent locally | `Get-Command docker` | **BLOCKED (`docker` not installed)** | Local workstation tool check |
| **CI-A01** | GitHub CI never executed | Fixed `.github/workflows/ci.yml` (`client npm ci` + `seed.js` + `migrate diff`); pushed `8ad3fa6` to `main` | GitHub Actions Run `51101353483` | **Triggered (`in_progress` on `origin/main`)** | `.github/workflows/ci.yml` |
| **DOC-A01** | Subsystem matrix contradictions | Reconciled Rows 1, 7, 13 from live evidence | `node scripts/check-doc-counts.mjs` | **PASS** | `COMPLETE_PROJECT_DOCUMENTATION.md` |
| **DOC-A02** | Hardening table outdated | Updated Privacy (`8/8` HTTP), `k6` (`150/150`), AI language quality | Doc audit | **PASS** | `COMPLETE_PROJECT_DOCUMENTATION.md` (Part 20) |
| **DOC-A03** | Playwright status outdated | Updated to `EXECUTED — PASSED` (`4/4` in `5.8s`, Chromium `1.66.1`) | `npx playwright test` | **`4/4` PASS** | `docs/results/playwright-2026-12-22.txt` |
| **DOC-A04** | RAG verification overstated | Changed Part 18 to `DOMAIN CLASSIFICATION TESTED (30/30) + KB SEARCH TESTED` | Code audit (`agriKnowledgeBase.js`, `chatAdvisor.js`) | **PASS** | `COMPLETE_PROJECT_DOCUMENTATION.md` (Part 18) |
| **DOC-A05** | Commit hash & build time inconsistent | Removed stale `c8f5599` & reconciled canonical build time (`3.47s`) | `cd client && npm run build` | **`3.47s` (`2499` modules)** | Canonical build output |
| **DOC-A06** | Ollama & Mosquitto status outdated | Distinguished local Mosquitto `2.1.4` (`22/22`) & local Ollama from remote VPS/TLS | `mqttIntegration.test.mjs` | **`22/22` PASS** | `docs/results/mqtt-integration-2026-12-22.txt` |

## 4. Software Hardening Pass (Phases 1–5 — `feat/software-hardening`, `2026-12-22`)

| Task | Scope | Key Changes Implemented | Verification & Evidence |
|---|---|---|---|
| **1.1 (`DEP-A01`)** | `server/package.json`, `client/package.json`, `openapi.js`, `schemas.js` | Upgraded `fastify@5`, `@fastify/cors@11`, `@fastify/swagger@9`, `@fastify/swagger-ui@6`, `zod@4` (`z.toJSONSchema`), `react-router-dom@7` | `npm audit --omit=dev`: **`0` vulnerabilities** (server & client); `test:all` **`21/21` PASS**; `client` build **`3.47s`** |
| **1.2 (`DEP-A02`)** | `server/package.json`, `server/src/observability/metrics.js` | Replaced deprecated `prom-client` with `@prometheus-io/client` (`^0.16.1`) | `metricsAuth.test.mjs`: **`4/4` PASS** |
| **1.3** | `COMPLETE_PROJECT_DOCUMENTATION.md` | Reconciled migration count (`15`), REST routes (`84`), OpenAPI (`75` paths / `84` ops), test suites (`21`), and upgraded package versions | `node scripts/check-doc-counts.mjs`: **`164/164` PASS** |
| **1.4 (`SCI-A01`)** | `server/src/routes/v2.routes.js`, `server/scripts/export-agronomist-validation.mjs`, `docs/AGRONOMIST_REVIEW_PACKET.md` | Added `GET /api/validation/export?format=csv\|json` and CLI `--csv` / `--apply <reviewed.json>` workflow | Exported all `7` `PENDING` `StandardsValidation` rows cleanly |
| **2.1–2.3** | `chatAdvisor.js`, `chatIntentAndValidator.js`, `chat.routes.js`, `ragE2E.test.mjs` | Routed `gu`/`hi` to `qwen2.5:7b` when available; added `checkDeterministicTruthViolation` + `AI_DETERMINISTIC_TRUTH_BLOCKED` `AuditLog` + `sources[]` in `POST /api/chat` | `ragE2E.test.mjs`: **`8/8` PASS** |
| **3.1** | `mlPipeline.js`, `schema.prisma`, `20261222_000001_ml_training_provenance`, `mlAndSupervisor.test.mjs` | Added `trainingDataHash` (SHA-256), `realSampleCount`, `ALLOW_SYNTHETIC_TRAINING` guard, and `assertModelDeployable` | `mlAndSupervisor.test.mjs`: **`7/7` PASS**; migration applied (`0` drift) |
| **4.1–4.4** | `mqttAdapter.js`, `env.js`, `docker-compose.prod.yml`, `scripts/preflight.mjs` | Added `MQTT_TLS_ENABLED` (`mqtts://` + CA/client certs), forwarded TLS & Twilio env vars in Compose, enforced prod secret/TLS/Twilio checks in `preflight.mjs` | `node scripts/preflight.mjs`: **PASS** |
| **5.1–5.2** | `.github/workflows/ci.yml`, `scripts/generate-shc-samples.mjs`, `eval-shc-ocr.mjs` | Added `prisma migrate diff --from-empty --exit-code` and `feat/**`/`fix/**` triggers to CI; ran `eval-shc-ocr.mjs` on 5 synthetic PNGs | `docs/results/shc-ocr-2026-12-22.json` (`0/5` on pixelated templates; real SHC photos still required) |

## 5. Final 5 Remaining Tasks Execution Record (`2026-12-22`)

| Task | Deliverable / File | Verification & Current Status |
|---|---|---|
| **Task 1 — Agronomist Sign-Off Prep** | `docs/AGRONOMIST_REVIEW_PACKET.md`, `server/scripts/export-agronomist-validation.mjs`, `server/src/routes/v2.routes.js` | Verified `--csv` (8 lines) & `--json` (7 rows), `GET /api/validation/export` (`200`), `PUT /api/validation/:id` (`403` FARMER / `200` AGRONOMIST); all `7` rows remain `PENDING` |
| **Task 2 — GitHub Push & CI** | `main` (`8ad3fa6`), `.github/workflows/ci.yml` | Pushed `9e8afda..8ad3fa6` to `origin/main`; GitHub Actions Run `51101353483` triggered (`doc-counts`, `server`, `client`, `firmware`, `integration`, `client-e2e`, `npm-audit`) |
| **Task 3 — Docker Local Validation** | `docker-compose.prod.yml`, `docs/DEPLOY_VPS.md` | **BLOCKED locally:** `docker` not installed & non-elevated Windows shell (`IsAdmin=False`); static Compose review + `MIG-A01` fresh-DB note updated in `docs/DEPLOY_VPS.md` |
| **Task 4 — Hardware Procurement & Pilot Plan** | `docs/HARDWARE_PROCUREMENT_PROPOSAL.md` | Summarized `docs/PILOT_RUNBOOK.md` & `firmware/HARDWARE_SAFETY.md` + BOM (`₹7,150–₹14,250` / `\$87–\$171`) + 14-day schedule (**no purchase made**) |
| **Task 5 — SHC OCR Validation** | `docs/results/shc-ocr-real-validation-2026-12-22.md`, `docs/results/shc-ocr-2026-12-22.json` | Ran `eval-shc-ocr.mjs` on 5 synthetic PNGs (`0/5` on pixelated bitmaps); real consented Gujarat SHC photos still required for field validation |

## 6. Showcase-Ready Software Polish Record (`2026-12-22`)

| Item | Scope | Outcome & Evidence |
|---|---|---|
| **CI Run & Schema Check** | `.github/workflows/ci.yml`, `docs/results/ci-run-2026-12-22.txt` | Run `51104789678` (`2f3d54d`): `doc-counts`, `client`, `npm-audit`, and `prisma migrate deploy && prisma migrate status && prisma generate && node prisma/seed.js` **PASS**; remote `server` `test:all` failed (`local NODE_ENV=test npm run test:all` passes `21/21`, `181/0/2`) |
| **Sentinel-2 WMS** | `LeafletRiskMap.jsx`, `HeatmapPage.jsx`, `client/.env.example` | Added real `L.tileLayer.wms(wmsUrl, { layers: wmsLayer })` when `VITE_SENTINEL_WMS_URL` is set, with graceful fallback to offline simulated NDSI/NDVI overlay |
| **Vite 6 Upgrade** | `client/package.json` | Upgraded `vite@^6.4.6`; `npm run build` passes (`3.36s`, `2319` modules, `45` precache entries, `0` prod audit vulnerabilities) |
| **Redis & `requestId`** | `rateLimiter.js`, `scripts/preflight.mjs`, `server.js`, `reading.routes.js`, `readingPipeline.js` | Enforced `REDIS_URL` in production preflight; added `requestId` to Fastify error responses and `reading:received` / `risk:assessed` Socket.IO payloads |
| **External Prep Docs** | `docs/MODEL_LICENSES.md`, `docs/NOTIFICATIONS.md`, `docs/AGRONOMIST_REVIEW_PACKET.md`, `docs/templates/outreach_email_agronomist.md`, `server/scripts/apply-agronomist-reviews.mjs` | Documented `CANDIDATE_NOT_DEPLOYED` ML provenance policy, TRAI DLT steps, full 7-threshold agronomist review packet + ICAR-CSSRI Bharuch email, and `apply-agronomist-reviews.mjs` (`PUT /api/validation/:id`) |

## 7. Hardware Connection Readiness Record (`2026-12-22`)

| Capability | Implementation & Verification |
|---|---|
| **Auto-Discovery (`iotService.js`, `IotDevicesPage.jsx`)** | Unknown `deviceId` auto-creates `PENDING_APPROVAL` record (`apiKeyHash: null`), logs `DEVICE_AUTO_DISCOVERED`, emits `device:discovered`, and UI provides **"Approve & Provision Key"** (`PUT /api/iot/devices/:deviceId/status` -> `ACTIVE` + key generation) — **Verified (`iotPlugAndPlay.test.mjs`)** |
| **MQTT Reconnect & Health (`mqttAdapter.js`, `iot.routes.js`)** | Exponential backoff up to `60s`, re-subscribes on reconnect, emits `device:status` (`RECONNECTED`) for active devices, and exposes `GET /api/iot/mqtt-health` — **Verified (`iotPlugAndPlay.test.mjs`)** |
| **Sensor Health Auto-Resolve (`readingPipeline.js`)** | Emits `sensor_health:alert` on new flatline/battery/calibration breaches and auto-resolves + emits `sensor_health:resolved` when cleared |
| **ECa → ECe Auto-Calibration (`v2.routes.js`, `readingPipeline.js`)** | `POST /api/farms/:id/lab-samples/import` auto-runs `fitEcaToEceCalibration` when `>= 10` paired `LAB_EC_E` samples exist, emits `farm:calibration_updated`, and applies `ecaToEceSlope`/`ecaToEceIntercept` to future `SENSOR` readings |
| **Actuator Ack Verification & Retry (`mqttAdapter.js`)** | Sets `ActionExecution.approvalStatus = 'SENT'`, cancels timer on `/ack`, retries up to 3× (`30s`/`10s`), and marks `FAILED` + logs `ACTUATOR_COMMAND_FAILED` + emits `actuator:command_failed` |
| **Offline Ring-Buffer Sync (`iotService.js`)** | Batched `readings[]` ingestion processes up to 50 buffered readings per burst with timestamp deduplication — **Verified (`iotPlugAndPlay.test.mjs`: 12 readings + 12 deduplicated)** |
| **Remote Config Push (`iot.routes.js`, `mqttAdapter.js`, `schema.prisma`)** | `GET/PUT /api/iot/devices/:deviceId/config` (`ADMIN` RBAC) persists `samplingIntervalSeconds`, `ecThresholdHigh`, `ecThresholdCritical`, `batteryLowThreshold`, `maxPumpOnSeconds` and publishes to `salinity-shield/devices/{deviceId}/config` — **Verified (`iotPlugAndPlay.test.mjs`)** |
