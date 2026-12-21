# SALINITY SHIELD AI — COMPLETE PROJECT DOCUMENTATION

> **Single Canonical Master Project Encyclopedia** — Updated `2026-12-21` (`main` branch, base commit `f4944ff` + Phase 1 housekeeping).  
> **Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
> **Target Classification:** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE**  
> **Verification Principle:** Counts, routes, models, and event inventories are generated from the repository by `scripts/count-stats.mjs` plus manual review; see [AUDIT_FINDINGS.md](./docs/AUDIT_FINDINGS.md). Historical `2026-11-28` (`migration/open-source-ai-iot`) and earlier snapshots are explicitly marked as superseded where applicable.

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
- **Secondary Objectives:** Offline-first PWA synchronization, Soil Health Card OCR digitization, PMFBY audit PDF export, 5 km neighboring-farm plume warning, and experimental ML forecasting.
- **Target Users & Beneficiaries:** Coastal farmers (`FARMER`), agricultural extension officers/agronomists (`AGRONOMIST`), and system administrators (`ADMIN`).
- **Expected Real-World Impact:** *Note:* Crop-yield recovery, groundwater restoration, and farm-level INR savings are currently **model-estimated** (`economicsEngine.js` using 2026–27 GoI MSP rates and FAO Maas-Hoffman curves), **not field-measured**.

## 1.4 Explanations in Simple Language
- **One-Line Description:** Salinity Shield AI monitors coastal soil and groundwater salinity, calculates deterministic agronomic risk, and delivers multilingual AI farming advice and safe irrigation control.
- **100-Word Description:** Salinity Shield AI is a smart coastal farmland protection platform built for Gujarat farmers. It ingests soil EC, groundwater EC, TDS, pH, moisture, and water-table readings from IoT sensors, virtual simulators, or manual entries. A deterministic agronomic engine calculates salinity risk and crop yield impact without AI hallucination, while eight AI modules generate localized advisories and voice-enabled chat in English, Hindi, and Gujarati. The system also provides 5 km neighbor saline-plume warnings, Soil Health Card OCR, PMFBY audit PDFs, and a safety-interlocked closed-loop actuator controller ready for future field hardware.
- **Non-Technical Explanation (for Farmers):** Think of Salinity Shield AI as a 24/7 digital crop doctor for coastal farms. It watches the salt level in your soil and borewell water, warns you in English, Hindi, or Gujarati before salt damages your harvest, tells you whether to mix canal water or pause borewell pumping, and lets you approve pump/valve actions from your phone.
- **Technical Explanation (for Developers):** Full-stack event-driven platform (`React 18` + `Vite` + `Tailwind` + `TanStack Query` + `Leaflet` + `Recharts` + `Socket.IO` client; `Node.js 24` + `Fastify 4` + `Prisma 5` + `PostgreSQL 16` + `Zod 3` backend) separating deterministic agronomic engines (`server/src/engine/`) from local LLM inference (`OllamaProvider`) and an experimental ML pipeline (`server/src/ml/mlPipeline.js`).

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
3. **SQL & Prisma Schema Language (`.prisma`, `.sql`)** — PostgreSQL 16 schema (`server/prisma/schema.prisma`, `25` Prisma models) and `13` tracked migration SQL files (`server/prisma/migrations/*/migration.sql`).
4. **C++ / Arduino (`.ino`)** — ESP32 edge node firmware template (`firmware/esp32_salinity_node/esp32_salinity_node.ino`).
5. **HTML5 & CSS3 / Tailwind CSS** — `client/index.html`, `client/src/index.css`, `client/tailwind.config.js`, `client/postcss.config.js`.
6. **JSON** — Package manifests (`package.json`, `server/package.json`, `client/package.json`), i18n dictionaries (`client/src/i18n/{en,hi,gu}.json`), eval fixtures (`server/src/tests/fixtures/gu_hi_eval.json`).
7. **YAML & Docker / Nginx Config** — `.github/workflows/ci.yml`, `docker-compose.yml`, `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `mosquitto/config/mosquitto.conf`.
8. **PowerShell (`.ps1`), Windows Batch (`.bat`), Shell** — `scripts/backup-task.ps1`, `scripts/backup-cron.example`, `install.bat`, `run.bat`.
- **Not Used in Active Code:** Python, TypeScript (`.ts`/`.tsx` — JSDoc + JSX is used instead; `@types/react` is in `client` devDependencies only for IDE typing).

## 3.2 Complete Technology Stack Table

| Category | Technology | Purpose | Actual Usage & Main Files | Status |
|---|---|---|---|---|
| **Frontend Core** | React `^18.3.1`, Vite `^5.4.5` | SPA & build bundler | `client/src/App.jsx` (`React.lazy` + `Suspense`), `client/vite.config.js` | `VERIFIED (Build Passed)` |
| **Styling** | Tailwind CSS `^3.4.11`, CSS vars | Dark/Light coastal UI | `client/tailwind.config.js`, `client/src/index.css` | `VERIFIED` |
| **State & Routing** | TanStack Query `^5.56.2`, React Router `^6.26.2` | Server cache & `18` React Router routes | `client/src/App.jsx`, `client/src/hooks/useFarm.js` | `VERIFIED` |
| **Maps & Charts** | Leaflet `^1.9.4`, Recharts `^2.12.7` | Live Risk Map, Heatmap, Charts | `LeafletRiskMap.jsx`, `SalinityCharts.jsx` | `VERIFIED` |
| **Offline PWA & Voice** | `vite-plugin-pwa` `^2.0.0`, Web Speech API | Offline queue + EN/HI/GU voice | `client/vite.config.js`, `offlineQueue.js`, `AIChatAdvisor.jsx` | `IMPLEMENTED` |
| **Backend Server** | Node.js 24, Fastify `^4.28.1`, `@fastify/cors` `^9.0.1` | `83` Fastify REST endpoints + security headers | `server/src/server.js`, `server/src/routes/*.js` | `VERIFIED (Test Passed)` |
| **Real-Time** | Socket.IO `^4.7.5` (`socket.io` + `socket.io-client`) | `19` live events (`tv` cookie auth) | `server/src/server.js`, `client/src/lib/socket.js` | `VERIFIED` |
| **Validation** | Zod `^3.23.8` | Request & AI output validation | `server/src/validation/schemas.js`, `server/src/ai/aiService.js` | `VERIFIED (Test Passed)` |
| **Database & ORM** | PostgreSQL 16, Prisma `^5.22.0` | `25` Prisma models, `13` tracked migrations | `server/prisma/schema.prisma`, `server/src/db/client.js` | `VERIFIED` |
| **AI Inference** | Ollama (`qwen2.5:3b` default), `AIProvider` | Local LLM + deterministic fallback | `server/src/ai/providers/*.js`, `server/src/ai/agents/*.js` | `IMPLEMENTED (Offline Fallback Tested)` |
| **OCR & PDF** | `tesseract.js` `^7.0.0`, `pdfkit` `^0.21.0` | Soil Health Card OCR & PMFBY PDF | `shcScannerService.js`, `auditReportService.js` | `VERIFIED (Test Passed)` |
| **IoT & Messaging** | `mqtt` `^5.16.1`, Mosquitto, ChirpStack | HTTP, MQTT, LoRaWAN ingestion | `mqttAdapter.js`, `lorawanAdapter.js`, `iotService.js` | `IMPLEMENTED (Software Tested)` |
| **Auth & Security** | `node:crypto` (`scrypt` `N=131072`), `jose` HS256 JWT, `ioredis` (optional) | Password hashing, rotating JWT cookies, rate limit | `authService.js`, `rateLimiter.js` | `VERIFIED (Test Passed)` |
| **Notifications** | `NotificationProvider` (`Mock` / `Twilio` via `fetch`) | Alert SMS / WhatsApp dispatch | `server/src/notifications/*.js` | `IMPLEMENTED (Mock Verified)` |
| **CI / Testing** | Node test scripts, Playwright config, GitHub Actions | `21` server test files (`17` suites in `npm run test:all`), 4 E2E specs | `server/src/tests/**`, `client/e2e/smoke.spec.mjs`, `.github/workflows/ci.yml` | `VERIFIED (Server Tests)` |

---

# PART 4 — COMPLETE PROJECT ARCHITECTURE

## 4.1 Layered Architecture
1. **Presentation Layer (`client/src/`):** React 18 SPA with `React.lazy` code-split routes, `AuthContext` cookie session + silent `/api/auth/refresh`, TanStack Query caching, `offlineQueue.js` IndexedDB/localStorage sync, Socket.IO live listeners, and `useT()` EN/HI/GU UI translation.
2. **API & Security Gateway (`server/src/server.js`, `routes/`):** Fastify 4 server with `@fastify/cors`, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, HSTS in prod), per-route rate limiters (`authLimiter`, `chatLimiter`, `readingLimiter`, `telemetryLimiter`, `aiTestLimiter`), Zod schema validation, and `authenticate()` + `canAccessFarm()` + `requireRole()` RBAC.
3. **Deterministic Agronomic & Safety Layer (`server/src/engine/`, `pipeline/`):** Pure arithmetic calculations (`riskEngine`, `riskExplainer`, `forecastEngine`, `whatIfEngine`, `waterQualityEngine`, `measurementMethodology`, `geospatialEngine`, `economicsEngine`, `schemeMatcherEngine`, `actionPolicyEngine`) and `readingPipeline.js` (anti-false-trigger, Haversine plume check, salt-removed drainage logs).
4. **AI & Experimental ML Layer (`server/src/ai/`, `ml/`, `knowledge/`):** Provider-independent `AIProvider` (`OllamaProvider` / `MockAIProvider` + optional `AI_FALLBACK_PROVIDER`), `orchestrator.js` bounded-concurrency agent runner, `supervisor.js` contradiction detector, `domainClassifier.js`, `agriKnowledgeBase.js` RAG search, and `mlPipeline.js` (experimental synthetic-data models).
5. **Persistence & Real-Time Layer (`server/prisma/`, `Socket.IO`):** PostgreSQL 16 via Prisma 5 (`25` Prisma models, `13` migrations), `AuditLog`, `NotificationLog`, `RefreshToken`, `MlModelArtifact`, and Socket.IO event broadcast (`19` Socket.IO events).
6. **Edge / IoT Layer (`firmware/`, `iot/`):** ESP32 C++ template with RS485/Modbus/analog placeholders, 12-slot ring buffer, `esp_task_wdt.h` watchdog, `MAX_PUMP_ON_SECONDS = 1800`, HTTP `/api/iot/telemetry`, Mosquitto MQTT, and ChirpStack LoRaWAN webhook.

```mermaid
flowchart TB
  subgraph Edge["Edge & Ingestion (Hardware-Ready / Simulated)"]
    ESP["ESP32 Node (.ino Template)"] -->|"HTTP / MQTT / LoRaWAN"| IoT["iotService + mqttAdapter + lorawanAdapter"]
    Sim["Virtual Sensor Simulator / Manual UI / CSV / OCR"] --> Pipeline
  end

  subgraph Backend["Fastify 4 Backend (Node.js 24)"]
    IoT --> Pipeline["readingPipeline.js (Anti-False-Trigger + Plume 5km)"]
    Pipeline --> Det["Deterministic Engines (BIS IS 11624 / ICAR-CSSRI / FAO-29 / Policy)"]
    Det --> Orch["Orchestrator (6+2 AI Agents + Supervisor)"]
    Orch --> Ollama["OllamaProvider (qwen2.5:3b) / Deterministic Fallback"]
    Det --> Notif["NotificationService (Mock / Twilio SMS & WhatsApp)"]
    Det --> DB[("PostgreSQL 16 + Prisma 5 (25 Models)")]
    Orch --> DB
  end

  subgraph Frontend["React 18 + Vite PWA"]
    DB -->|"83 REST Endpoints + 19 Socket.IO Events"| UI["16 Lazy-Loaded Pages + Leaflet + Recharts + EN/HI/GU"]
  end
```

---

# PART 5 — COMPLETE FEATURE-BY-FEATURE DOCUMENTATION

| # | Feature | Frontend | Backend / Engine | DB Models | Status |
|---|---|---|---|---|---|
| 1 | **Multi-Farm Dashboard & Situation Hero** | `Dashboard.jsx`, `AddFarmModal.jsx` | `farm.routes.js`, `insightService.js` | `Farm`, `RiskAssessment`, `Alert` | `VERIFIED (Test Passed)` |
| 2 | **Salinity Risk Scoring & Explanation** | `ExplainableRiskScore.jsx` | `riskEngine.js`, `riskExplainer.js` | `RiskAssessment`, `StandardsValidation` | `VERIFIED (Test Passed)` |
| 3 | **Live Monitoring & Manual Entry** | `LiveMonitoring.jsx`, `ReadingForm.jsx`, `offlineQueue.js` | `reading.routes.js`, `readingPipeline.js` | `SalinityReading` | `VERIFIED (Test Passed)` |
| 4 | **6+2 AI Agent Orchestration & Trace** | `DecisionTracePage.jsx`, `AIAdvisoryPage.jsx` | `orchestrator.js`, `agents/*.js` | `AgentRun`, `Advisory` | `VERIFIED (Test Passed)` |
| 5 | **Multilingual Voice-First AI Chatbot + RAG** | `AIChatAdvisor.jsx` | `chatAdvisor.js`, `domainClassifier.js`, `agriKnowledgeBase.js` | `ChatMessage` | `VERIFIED (Domain & RAG)` |
| 6 | **Salinity Forecast & What-If Simulator** | `ForecastPage.jsx`, `WhatIfPage.jsx` | `forecastEngine.js`, `whatIfEngine.js` | `SalinityReading`, `RiskAssessment` | `VERIFIED (Test Passed)` |
| 7 | **Coastal Risk Heatmap & Satellite Overlay** | `HeatmapPage.jsx`, `LeafletRiskMap.jsx` | `analytics.routes.js`, `geospatialEngine.js` | `Farm`, `RiskAssessment` | `VERIFIED` (`SIMULATED` offline NDSI/NDVI) |
| 8 | **Closed-Loop Digital Twin & Actuators** | `SimulatorPage.jsx`, `SensorSimulator.jsx` | `autonomousActionAgent.js`, `actionPolicyEngine.js`, `automation.routes.js` | `FieldZone`, `Actuator`, `ActionExecution`, `AutomationRule`, `AuditLog` | `VERIFIED (Software)` / `SIMULATED` UI |
| 9 | **5 km Regional Plume Early Warning** | `Dashboard.jsx` banner + Acknowledge | `readingPipeline.js` (`haversineKm`) | `RegionalPlumeAlert` | `VERIFIED (Test Passed)` |
| 10 | **2026–27 MSP Economics & Scheme Matcher** | `Dashboard.jsx`, `FarmDetail.jsx` | `economicsEngine.js`, `schemeMatcherEngine.js` | `Farm`, `ActionExecution` | `VERIFIED (Test Passed)` |
| 11 | **Soil Health Card OCR & PMFBY Audit PDF** | `FarmDetail.jsx`, `Dashboard.jsx` | `shcScannerService.js`, `auditReportService.js` | `SoilHealthCardScan`, `DrainageSaltLog` | `VERIFIED (Test Passed)` |
| 12 | **Lab-Sample CSV Import & Standards Validation** | `FarmDetail.jsx`, `ExplainableRiskScore.jsx` | `v2.routes.js` | `LabSample`, `StandardsValidation` | `VERIFIED (Test Passed)` |
| 13 | **Predictive Sensor Health & IoT Devices** | `IotDevicesPage.jsx`, `Dashboard.jsx` | `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js` | `IotDevice`, `DeviceCalibration`, `SensorMaintenanceAlert` | `IMPLEMENTED (Software Tested)` |
| 14 | **SMS / WhatsApp Farmer Alert Notifications** | `App.jsx` (`SidebarUserFooter` modal) | `notificationService.js`, `TwilioProvider.js`, `MockNotificationProvider.js` | `User`, `NotificationLog` | `IMPLEMENTED (Mock Verified)` |
| 15 | **Auth, RBAC, Session Revocation & UI i18n** | `LoginPage.jsx`, `RegisterPage.jsx`, `App.jsx`, `useT.js` | `authService.js`, `auth.routes.js`, `rateLimiter.js` | `User`, `AuditLog` | `VERIFIED (Test Passed)` |

---

# PART 6 — COMPLETE AI AND MACHINE LEARNING EXPLANATION

## 6.1 AI Architecture (`server/src/ai/`)
- **Provider Abstraction:** `AIProvider` base class (`AIProvider.js`), `OllamaProvider` (`OLLAMA_BASE_URL=http://localhost:11434`, `OLLAMA_MODEL=qwen2.5:3b` default, `qwen2.5:7b` recommended for stronger HI/GU), `MockAIProvider`, and optional `AI_FALLBACK_PROVIDER` (`none` default) in `providerFactory.js`.
- **What AI Does vs. Does NOT Do:** AI generates natural-language explanations, localized farmer summaries, and conversational Q&A grounded in deterministic facts + top-3 `AGRI_KNOWLEDGE_BASE` citations. **AI NEVER computes risk scores, yield-loss math, INR economics, or raw hardware commands.**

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
7. **Forecast OLS Linear Regression (`server/src/engine/forecastEngine.js`):**
   Fits $y = mx + b$ over recent readings with `readingsPerDay` capped for `< 1 day` simulator bursts.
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
1. `User` (15 fields) — Auth credentials, `role`, `preferredLanguage`, `phone`, `notifyChannel`, `notifyMinSeverity`, `tokenVersion`.
2. `Farm` (43 fields) — Farm profile, GPS, `autonomyMode`, `fullAutoEnabled/At/By`, `soilTexture`, `season`, pond capacity/level/EC.
3. `SalinityReading` (36 fields) — Soil/GW EC, TDS, pH, moisture, water level, `source` (`SENSOR`/`SIMULATOR`/`MANUAL`), `qualityStatus`, `validationFlags`, optional NPK/SAR/RSC/Cl/sump/flow metrics.
4. `RiskAssessment` (13 fields) — Deterministic `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `reasoningSummary`.
5. `AgentRun` (11 fields) — Per-agent execution audit, status, latency, input/output summaries.
6. `Advisory` (9 fields) — Stored JSON advisories per type and language.
7. `Alert` (9 fields) — Active/Resolved alerts (`severity`, `title`, `message`, `resolvedAt`).
8. `ChatMessage` (12 fields) — Persistent EN/HI/GU multi-turn chat history (`provider`, `model`, `isFallback`).
9. `IotDevice` (21 fields) — Registered devices, `apiKeyHash`, `protocol`, `status`, `batteryLevel`, `signalRssi`, `lastHeartbeatAt`.
10. `DeviceCalibration` (12 fields) — Calibration logs, `referenceStandard`, `nextReviewAt`.
11. `FieldZone` (9 fields) — `INTAKE`, `COASTAL_EDGE`, `CENTER`, `INLAND`.
12. `Actuator` (14 fields) — `BOREWELL_PUMP`, `INTAKE_SLUICE_VALVE`, `SSD_SUMP_PUMP`, `LEACHING_VALVE`, `GYPSUM_BYPASS_VALVE`, etc., with `manualOverride` and `blendRatioFresh`.
13. `AutomationRule` (11 fields) — Custom farmer threshold rules (`metric`, `operator`, `threshold`, `consecutiveRequired`, `actionCommand`).
14. `ActionExecution` (15 fields) — Closed-loop command audit (`defenseStage`, `approvalStatus`, `sentAt`, `confirmedAt`).
15. `DrainageSaltLog` (7 fields) — `sumpEC`, `drainedVolumeLiters`, `saltRemovedKg`.
16. `RegionalPlumeAlert` (10 fields) — `sourceFarmId`, `targetFarmId`, `distanceKm`, `sourceECiw`, `etaMinutes`.
17. `SoilHealthCardScan` (8 fields) — OCR text, extracted JSON, confidence, `appliedToFarm`.
18. `SensorMaintenanceAlert` (9 fields) — Predictive maintenance issues (`FLATLINE`, `CALIBRATION_EXPIRED`, `LOW_BATTERY`).
19. `FieldTrial` (13 fields) — Agronomic trial tracking (`initialSoilEC`, `targetSoilEC`, `expertReviewed`).
20. `AuditLog` (6 fields) — Security & `FULL_AUTO` opt-in audit trail.
21. `StandardsValidation` (9 fields) — Expert validation status (`PENDING`/`APPROVED`) per agronomic standard.
22. `LabSample` (15 fields) — Imported laboratory soil/water samples (`method`, `soilEC`, `sar`, `rsc`, `labelRiskLevel`).
23. `NotificationLog` (15 fields) — SMS/WhatsApp dispatch history (`channel`, `recipient`, `status`, `provider`, `externalId`).
24. `RefreshToken` (9 fields) — Rotating refresh token storage (`familyId`, `tokenHash`, `expiresAt`, `revokedAt`, `replacedById`) for reuse detection.
25. `MlModelArtifact` (11 fields) — Persisted experimental ML model artifacts (`modelId`, `name`, `version`, `status`, `labelSource`, `circular`, `metrics`, `artifact`, `trainedAt`).

## 9.2 Tracked Prisma Migrations (`13` Total)
1. `20261128000001_open_source_ai_auth_iot`
2. `20261128000002_data_quality_iot_calibration`
3. `20261220000001_add_autonomous_actuation_and_standards`
4. `20261220000002_full_closed_loop_upgrade`
5. `20261220000003_v2_field_trial_model`
6. `20261221_000001_user_token_version`
7. `20261221_000002_full_auto_opt_in_and_audit_log`
8. `20261221_000003_validation_and_lab_samples`
9. `20261221_000004_notifications`
10. `20261221_000005_refresh_tokens`
11. `20261221_000006_eca_calibration_fields`
12. `20261221_000007_privacy_consent_and_deletion`
13. `20261221_000008_lorawan_fcnt_and_ml_artifacts`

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
```

---

# PART 10 — COMPLETE BACKEND API & REAL-TIME SPECIFICATION

- **Total Fastify REST Routes:** `83` (`82` in `docs/openapi.json` snapshot pre-Phase-2 + `PUT /api/iot/devices/:deviceId/reset-frame-counter` added in Phase 2).
- **Total Unique Socket.IO Events (`19`):** `action:approval_required`, `action:executed`, `action:rejected`, `actuator:command`, `actuator:updated`, `agent:completed`, `agent:failed`, `agent:started`, `alert:created`, `device:status`, `error`, `farm:autonomy_updated`, `orchestrator:completed`, `orchestrator:started`, `plume:acknowledged`, `plume:warning`, `reading:received`, `risk:assessed`, `sensor_health:resolved`.

---

# PART 11 — FRONTEND PAGES AND USER WORKFLOWS

- **16 Lazy-Loaded Pages (`client/src/pages/`):** `LandingPage` (`/landing`), `PrivacyPage` (`/privacy`), `LoginPage` (`/login`), `RegisterPage` (`/register`), `Dashboard` (`/`), `FarmsList` (`/farms`), `FarmDetail` (`/farms/:id`), `LiveMonitoring` (`/monitoring`), `AlertsPage` (`/alerts`), `AIAdvisoryPage` (`/advisory` + `/ai-advisory` redirect), `DecisionTracePage` (`/decision-trace`), `ForecastPage` (`/forecast`), `WhatIfPage` (`/what-if`), `HeatmapPage` (`/heatmap`), `IotDevicesPage` (`/iot-devices`), `SimulatorPage` (`/simulator`).
- **Typical Farmer Journey:** Register/Login -> View Dashboard KPIs & Live Risk Map -> Submit manual reading (or offline queued reading) or run Virtual Simulator -> Deterministic Risk Engine scores & creates Alert -> 6+2 AI Agents + NotificationService dispatch advice/SMS -> Farmer views Explainable Risk Score, asks AI Farm Advisor in EN/HI/GU (voice or text) with grounded KB citations, and approves/rejects actuation in Digital Twin.

---

# PART 12 — IOT, HARDWARE AND AUTOMATION

- **Implemented Software:** Device key hashing, rotation, revocation, calibration logging, HTTP telemetry (`POST /api/iot/telemetry`), Mosquitto MQTT adapter (`mqttAdapter.js`), ChirpStack LoRaWAN webhook (`lorawanAdapter.js`), HMAC-SHA256 command signing (`MQTT_COMMAND_SECRET`).
- **Firmware (`firmware/esp32_salinity_node/esp32_salinity_node.ino`):** `TEMPLATE - NOT HIL TESTED`. Includes 12-slot offline ring buffer, `esp_task_wdt.h` hardware watchdog, `MAX_PUMP_ON_SECONDS = 1800` firmware cutoff, and `firmware/HARDWARE_SAFETY.md` physical relay interlock checklist.
- **Physical Status:** **NOT physically connected, NOT HIL-tested, and NOT field-tested.**

---

# PART 13 — SECURITY AND RELIABILITY

- **Authentication & Sessions:** Fail-safe `REQUIRE_AUTH=true` default (bypassable only when `NODE_ENV=development` AND `REQUIRE_AUTH=false`), `scrypt` password hashing, HTTP-only `ss_token` (`1h`) + `ss_refresh` (`7d`) cookies with `tokenVersion` (`tv`) revocation on `/api/auth/logout-all`, Socket.IO handshake `tv` check, and silent client 401 refresh-and-retry.
- **RBAC & Audit:** `FARMER`, `AGRONOMIST`, `ADMIN` roles; `ADMIN` required for `POST /api/demo/reset`; `AGRONOMIST`/`ADMIN` required for `PUT /api/validation/:id`; `AuditLog` records `FULL_AUTO` opt-ins and security events.
- **Rate Limiting & Backups:** In-memory + optional `REDIS_URL` (`ioredis`) rate limiters; `server/scripts/backup-db.mjs`, `restore-db.mjs`, `scripts/backup-cron.example`, and `scripts/backup-task.ps1`.

---

# PART 14 — TESTING AND PERFORMANCE

- **Verified Server Test Suite (`cd server ; npm run test:all` — `17` suites in `npm run test:all`, 0 failures):**
  - `riskEngine.test.js` (`21` passed)
  - `migrationRegression.test.mjs` (`9` passed)
  - `insightService.test.mjs` (`7` passed)
  - `chatAdvisorDomain.test.mjs` (`33` passed)
  - `automation.test.mjs` (`13` passed)
  - `fullAutomation.test.mjs` (`14` passed)
  - `mlAndSupervisor.test.mjs` (`6` passed)
  - `v2Engines.test.mjs` (`8` passed)
  - `authSession.test.mjs` (`7` passed)
  - `notifications.test.mjs` (`3` passed)
  - `staleData.test.mjs` (passed)
  - `privacyRetention.test.mjs` (passed)
  - `metricsAuth.test.mjs` (passed)
  - `e2e/pipelineSmoke.e2e.mjs` (passed)
  - `e2e/socketIsolation.e2e.mjs` (passed)
- **Remaining `4` Standalone Server Test Files (`21` total in `server/src/tests/` vs `17` in `npm run test:all`):**
  - `node server/src/tests/aiProviderTest.mjs`: standalone AI provider smoke check (requires live/configured provider).
  - `node server/src/tests/domainClassifier.eval.mjs`: `30/30` domain classification passed (**classifier accuracy only, NOT language generation quality**).
  - `node server/src/tests/langEval.mjs`: generation-quality eval (`SKIPPED` when Ollama is offline).
  - `server/src/tests/mqttIntegration.test.mjs`: skips gracefully when MQTT broker is unreachable.
  - `client/e2e/smoke.spec.mjs`: 4 Playwright smoke specs (`NOT RUN LOCALLY`; wired as a non-blocking CI job).
- **Frontend Production Build (`cd client ; npm run build`):** Succeeded in `3.01s`; entry JS chunk reduced from `1,112.04 kB` (`308.45 kB` gzip) to `298.08 kB` (`93.70 kB` gzip) via `React.lazy` code splitting; PWA precache `42` entries (`1174.56 KiB`).

---

# PART 15 — COMPLETE PROJECT DIRECTORY EXPLANATION

- `server/src/` — Backend source (`server.js`, `config/env.js`, `db/client.js`, `auth/authService.js`, `security/rateLimiter.js`, `validation/schemas.js`, `engine/*.js`, `pipeline/readingPipeline.js`, `ai/**`, `ml/mlPipeline.js`, `knowledge/agriKnowledgeBase.js`, `iot/*.js`, `notifications/*.js`, `services/*.js`, `routes/*.js`, `tests/**`).
- `server/prisma/` — `schema.prisma` (`25` Prisma models), `seed.js` (`4` Gujarat farms + `StandardsValidation`), `migrations/` (`13` migrations).
- `client/src/` — Frontend SPA (`App.jsx`, `main.jsx`, `index.css`, `pages/*.jsx` (`16` lazy-loaded pages), `components/**`, `context/AuthContext.jsx`, `hooks/*.js`, `i18n/{en,hi,gu}.json`, `lib/*.js`, `utils/offlineQueue.js`).
- `firmware/` — `esp32_salinity_node/esp32_salinity_node.ino`, `README.md`, `HARDWARE_SAFETY.md`.
- `scripts/` — `count-stats.mjs`, `check-doc-counts.mjs`, `backup-cron.example`, `backup-task.ps1` (+ `server/scripts/backup-db.mjs`, `restore-db.mjs`).
- `docs/` — `SECURITY_UPGRADE_PLAN.md`, `AUDIT_FINDINGS.md`, `archive/` (superseded historical reports).
- `.github/workflows/ci.yml` — Automated CI (`server`, `client`, `firmware`, `integration`, non-blocking `client-e2e`).

---

# PART 16 — DEPENDENCIES AND LIBRARIES

- **Root (`package.json`):** `concurrently` `^10.0.5` (dev).
- **Server (`server/package.json`):** Runtime: `@fastify/cors` `^9.0.1`, `@prisma/client` `^5.22.0`, `dotenv` `^16.4.5`, `fastify` `^4.28.1`, `mqtt` `^5.16.1`, `pdfkit` `^0.21.0`, `socket.io` `^4.7.5`, `tesseract.js` `^7.0.0`, `zod` `^3.23.8`. Dev: `nodemon` `^3.1.9`, `prisma` `^5.22.0`. Optional lazy import: `ioredis` (only if installed & `REDIS_URL` set).
- **Client (`client/package.json`):** Runtime: `@tanstack/react-query` `^5.56.2`, `leaflet` `^1.9.4`, `lucide-react` `^0.441.0`, `react` `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^6.26.2`, `recharts` `^2.12.7`, `socket.io-client` `^4.7.5`. Dev: `@types/react` `^18.3.5`, `@types/react-dom` `^18.3.0`, `@vitejs/plugin-react` `^4.3.1`, `autoprefixer` `^10.4.20`, `postcss` `^8.4.45`, `tailwindcss` `^3.4.11`, `vite` `^5.4.5`, `vite-plugin-pwa` `^2.0.0`.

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
| Multilingual farmer advisory | EN/HI/GU chat + voice + RAG citations | `chatAdvisor.js`, `agriKnowledgeBase.js` | `VERIFIED (Domain & RAG)` — `30/30` classifier |
| Closed-loop safety policy | 3-stage defense & interlocks | `actionPolicyEngine.js`, `autonomousActionAgent.js` | `VERIFIED (Software)` — `27` automation tests |
| Neighbor plume warning | 5 km Haversine early warning | `readingPipeline.js` | `VERIFIED (Test Passed)` — tested with 4th farm |
| Agronomic & hardware deployment | Physical sensors, HIL, lab sign-off | `esp32_salinity_node.ino`, `StandardsValidation` | `TEMPLATE / PENDING` — not field-validated |

---

# PART 19 — LIMITATIONS AND FUTURE SCOPE

- **Current Limitations:** No physical ESP32/RS485 hardware connected or HIL-tested; Ollama offline during automated CI/local test runs (fallback verified); Twilio live SMS/WhatsApp unverified without credentials; ML models trained only on synthetic/seeded data; `StandardsValidation` rows await Gujarat agronomist sign-off; offline satellite NDSI/NDVI overlay is `SIMULATED` unless `VITE_SENTINEL_WMS_URL` is configured.
- **Future Scope:** Field pilot in Bhavnagar/Jamnagar/Kutch with calibrated EC/pH/water-table probes; agronomist approval of `StandardsValidation`; training ML models on real labeled `LabSample` + field datasets; live Mosquitto + ChirpStack LoRaWAN gateway deployment; TLS/HTTPS production hardening.

---

# PART 20 — FINAL PROJECT STATUS AND TECHNOLOGY SUMMARY

- **Summary:** Salinity Shield AI is a **funding/showcase-ready software prototype with hardware-ready architecture** (`83` Fastify routes, `25` Prisma models, `13` migrations, `8` AI agent modules, `19` Socket.IO events, `16` lazy-loaded React pages / `18` routes, `21` server test files).

## 2026-12-20 Hardening Update (Phases 0–7)

| Area | Status | Notes |
|---|---|---|
| **Security** | `VERIFIED` | `jose` HS256 JWT, `RefreshToken` rotation + family reuse detection (`REFRESH_REUSE_DETECTED`), `scrypt$131072$8$1` + transparent legacy rehash, CSRF origin check, `/api/ai/test` (`ADMIN`), `/api/ai/health` & `/api/iot/status` authenticated, `/api/health` stripped to `{ status, time }`. |
| **Real-time Isolation** | `VERIFIED` | Room-scoped `emitToFarm(io, farmId, ...)` (`farm:<id>` + `staff`), auto-join rooms on connect, `plume:warning` scoped to source & target farms, verified by `socketIsolation.e2e.mjs`. |
| **Privacy & Consent** | `VERIFIED` | `User.consentAt`/`consentVersion`/`deletedAt`, required consent checkbox, `/privacy` notice (EN/HI/GU, draft pending legal review), `GET /api/auth/me/export`, `DELETE /api/auth/me`, retention cleanup (`365d` chat / `180d` logs), WhatsApp template fallback to SMS. |
| **Observability & OpenAPI** | `VERIFIED` | `@fastify/swagger` + `/api/docs` + `docs/openapi.json` (`73` paths, `82` operations), `X-Request-Id` + secret redaction, optional Sentry lazy-load, Prometheus `GET /api/metrics` (`ADMIN` or `METRICS_TOKEN`), `perf/k6-readings.js` (`NOT RUN`). |
| **Deployment** | `IMPLEMENTED / NOT RUN` | `docker-compose.prod.yml`, `Caddyfile`, `docs/DEPLOY_VPS.md` (`NOT DEPLOYED` from this repo); `.github/workflows/ci.yml` (`workflow defined; first run pending`). |
| **AI Language Quality** | `NOT RUN (Live)` | `domainClassifier.eval.mjs` (`30/30` classifier accuracy, NOT generation quality); `langEval.mjs` generation eval `SKIPPED (provider offline)`. |
| **ML Validity** | `EXPERIMENTAL` | `FUTURE_OUTCOME` non-circular default (`buildFutureRiskLabels`), circular `RISK_ENGINE` blocked by default (`evaluationValid: false`), `CANDIDATE_NOT_DEPLOYED`. |
| **Scientific Validation** | `IMPLEMENTED / PENDING` | `POST /api/farms/:id/eca-calibration` (min 10 pairs), forecast 30d/90d horizon gating + 95% PI (`seasonalityModeled: false`), reference citations + `StandardsValidation` (`PENDING` expert sign-off), Salinity Evidence Report PDF. |
| **IoT & Firmware** | `TEMPLATE / NOT RUN` | HTTP/MQTT/LoRaWAN software-tested; `esp32_salinity_node.ino` is `TEMPLATE - NOT HIL TESTED`; encrypted backup/restore verified (`backup-db.mjs` / `restore-db.mjs`). |

## Remaining Real-World Work

| Work Item | Owner | Status |
|---|---|---|
| Real single-borewell 14-day sensor pilot (`docs/PILOT_RUNBOOK.md`) | TBD | `PENDING` |
| Agronomist sign-off of `StandardsValidation` (`icar_sodic_ph_cutoff`, `bis_c1_c4_wording`, etc.) | TBD | `PENDING` |
| Paired lab-sample collection (`docs/templates/lab_samples_template.csv`) | TBD | `PENDING` |
| SHC OCR evaluation on real Gujarat Soil Health Card images (`eval-shc-ocr.mjs`) | TBD | `PENDING` |
| Live Ollama `qwen2.5:7b` generation-quality evaluation (`langEval.mjs`) | TBD | `PENDING` |
| Live Twilio credentials & India TRAI DLT sender/template approval (`docs/NOTIFICATIONS.md`) | TBD | `PENDING` |
| Live VPS deployment (`docker-compose.prod.yml` + `Caddyfile` + `docs/DEPLOY_VPS.md`) | TBD | `PENDING` |
| Hardware-in-the-loop (HIL) ESP32 + relay interlock test (`firmware/HARDWARE_SAFETY.md`) | TBD | `PENDING` |
| Legal review of the EN/HI/GU `/privacy` notice | TBD | `PENDING` |
- **Status Labels:**
  - **Deterministic Risk, Policy, Economics, Plume, OCR, PDF, Auth/RBAC:** `IMPLEMENTED AND TESTED`
  - **AI Chatbot + RAG + EN/HI/GU Classifier & UI i18n:** `IMPLEMENTED AND TESTED` (`30/30` domain classifier accuracy; live Ollama generation quality `NOT RUN` when Ollama daemon offline)
  - **ML Pipeline (OLS, Quantile, Bagged Decision Stumps, Anomaly, Drift):** `EXPERIMENTAL` (`SYNTHETIC DATA — REAL-WORLD VALIDATION PENDING`)
  - **SMS/WhatsApp Notifications:** `IMPLEMENTED` (`MockNotificationProvider` tested; `TwilioProvider` `REQUIRES CREDENTIALS`)
  - **Satellite NDSI/NDVI Offline Overlay & Digital Twin Actuators:** `SIMULATED`
  - **ESP32 Firmware & Physical Hardware Control:** `TEMPLATE — NOT HIL TESTED`
  - **Agronomic Threshold Sign-Off (`StandardsValidation`):** `REQUIRES VALIDATION` (`PENDING`)


---

# COMPLETE PROJECT STATUS AUDIT

**Audit Execution Date:** `2026-12-21 18:05 +05:30`  
**Branch / HEAD:** `main` @ `f4944ff` (`phase-8: final documentation update, verified counts, and remaining real-world work table`)  
**Audit Mode:** **READ-ONLY** (no application source code, database records, dependencies, or configurations were modified).

---

## 1. Executive Summary & Current Project Status

Salinity Shield AI is a **software-verified, funding/showcase-ready prototype with hardware-ready architecture**. All `15` backend test suites in `npm run test:all`, the `30/30` EN/HI/GU domain-classifier check, and the `client` Vite PWA production build (`3.48s`) pass cleanly. However, it is **NOT** physically hardware-tested, field-validated, scientifically signed off, or production-deployed.

| Repository Metric (`node scripts/count-stats.mjs`) | Verified Value |
|---|---:|
| Fastify REST Routes | `83` |
| Prisma Models (`server/prisma/schema.prisma`) | `25` |
| Tracked Prisma Migrations (`server/prisma/migrations/`) | `13` |
| AI Agent Modules (`server/src/ai/agents/`) | `8` |
| Unique Socket.IO Events | `19` |
| Frontend Pages (`client/src/pages/`) | `16` |
| Frontend React Router Routes (`client/src/App.jsx`) | `18` |
| Server Test Files (`server/src/tests/`) | `21` |
| Server Test Suites (`npm run test:all`) | `17` |

---

## 2. Project Structure, Unused & Legacy Audit

| File / Folder | Purpose | Status | Issues Found |
|---|---|---|---|
| `client/src/components/LeafletRiskMap.jsx` | Active coastal salinity map | `WORKING AND TESTED` | None identified in build |
| `client/src/components/GoogleRiskMap.jsx` | Google Maps alternative | `NOT INTEGRATED` (unused) | Never imported anywhere; `@vis.gl/react-google-maps` remains in `client/package.json` |
| `client/update.js` | One-off CSS replacement script | `DEPRECATED` / stray | Leftover utility script inside `client/` |
| `client/src/pages/Dashboard.jsx` (`GraniteStatusBadge`) | AI online/fallback status badge | `WORKING AND TESTED` | Legacy IBM Granite naming residue (`GraniteStatusBadge`) |
| `server/src/routes/analytics.routes.js` (`graniteExplanation`) | Risk & What-If explanation response | `WORKING AND TESTED` | Legacy key `graniteExplanation` still returned and read by `ExplainableRiskScore.jsx` and `WhatIfPage.jsx` |
| `PROJECT_DOCUMENTATION/`, root `PHASE_*.md`, `FINAL_PROJECT_AUDIT_REPORT.md` | Historical audit snapshots | `DEPRECATED` (historical) | Contain older pre-Phase-8 counts (`44`/`69` routes, `12`/`19` models) |
| `firmware/esp32_salinity_node/esp32_salinity_node.ino` | ESP32 edge telemetry/control node | `REQUIRES PHYSICAL HARDWARE TESTING` | Template only — not compiled/HIL-tested locally |

---

## 3. Programming Languages & Dependency Audit

- **Active Languages:** JavaScript (ES Modules `.js`/`.mjs`), JSX (`.jsx`), Prisma Schema (`.prisma`), SQL (`.sql`), C++/Arduino (`.ino`), HTML5, CSS3/Tailwind, JSON, YAML, Dockerfile/Nginx/Mosquitto/Caddy config, PowerShell (`.ps1`), Windows Batch (`.bat`).
- **Not Used in Active Code:** Python, TypeScript (`.ts`/`.tsx`).
- **Production Dependency Audit (`npm audit --omit=dev`):**
  - **Root (`package.json`):** `0` vulnerabilities.
  - **Server (`server/package.json`):** `7` vulnerabilities (`3` moderate, `4` high, `0` critical) — **regression from earlier `3 high` baseline** after adding `@fastify/swagger@^8.15.0`, `@fastify/swagger-ui@^4.2.0`, and `prom-client@15.1.3`. Note: `prom-client@15.1.3` is marked deprecated in favor of `@prometheus-io/client`.
  - **Client (`client/package.json`):** `2` vulnerabilities (`1` moderate, `1` high, `0` critical).
- **Prior-Major Stack Debt:** `fastify ^4.28.1`, `zod ^3.23.8`, `react-router-dom ^6.26.2`, `vite ^5.4.5` (upgrade roadmap documented in `docs/SECURITY_UPGRADE_PLAN.md`).

---

## 4. Complete Subsystem & Feature Status Matrix

| Subsystem | Status | Evidence / Key Limitations |
|---|---|---|
| Frontend (`16` lazy-loaded pages, `18` routes) | `WORKING AND TESTED` (build) | `vite build` passed in `3.48s` (`45` precache entries); Playwright `client/e2e/smoke.spec.mjs` `NOT RUN LOCALLY` |
| Backend REST API (`82` routes) & OpenAPI | `WORKING AND TESTED` | `docs/openapi.json` matches `73` paths / `82` operations; request ID + secret redaction enabled |
| Database & Prisma (`25` models, `13` migrations) | `WORKING AND TESTED` | Additive migrations only; `RefreshToken`, `StandardsValidation`, `LabSample`, `NotificationLog`, `AuditLog`, `MlModelArtifact` present |
| Real-Time Socket.IO (`19` events) | `WORKING AND TESTED` | Room-scoped `emitToFarm(io, farmId, ...)` verified by `socketIsolation.e2e.mjs` (Farmer A=1, Farmer B=0, ADMIN=1) |
| Auth, Sessions & Security | `WORKING AND TESTED` | `jose` HS256 JWT, `RefreshToken` rotation + reuse detection, `scrypt$131072$8$1` + legacy rehash, CSRF origin check, endpoint lockdown |
| AI Provider & `8` Agent Modules | `PARTIALLY WORKING` | Deterministic fallbacks & `domainClassifier.eval.mjs` (`30/30`) pass; **Ollama offline** at `http://localhost:11434` (`langEval.mjs` `SKIPPED`) |
| ML Pipeline (`server/src/ml/mlPipeline.js`) | `EXPERIMENTAL` | `FUTURE_OUTCOME` non-circular default, circular `RISK_ENGINE` blocked (`evaluationValid: false`); **synthetic data only**; in-memory `modelRegistryStore` lost on restart |
| Deterministic Engines (`riskEngine`, `forecastEngine`, `economicsEngine`, etc.) | `WORKING AND TESTED` | Math verified by unit tests; `StandardsValidation` rows remain `PENDING` agronomist sign-off (`REQUIRES SCIENTIFIC VALIDATION`) |
| Regional Intelligence & Heatmap | `PARTIALLY WORKING` | Haversine `<= 5 km` proximity alerts & IDW interpolation implemented; proximity does **not** prove hydraulic connectivity |
| Satellite NDSI/NDVI & Weather (`weatherService.js`) | `SIMULATED` / `PARTIALLY WORKING` | Offline NDSI/NDVI overlay is `SIMULATED`; Open-Meteo has 30-min in-memory cache; **`highTideSurge` hardcoded `false` (no tide source)** |
| Digital Twin & Closed-Loop Actuators | `SIMULATED` | Software policy (`CONTAIN`/`EVACUATE`/`RECOVER`/`PREEMPT`/`SAFETY_FAULT`) & interlocks tested; physical relays not connected |
| IoT, MQTT, LoRaWAN & ESP32 Firmware | `REQUIRES PHYSICAL HARDWARE TESTING` | `lorawanAdapter.js` `lastFrameCounters` is in-memory only; `mqttIntegration.test.mjs` needs live broker; `.ino` is template only |
| Soil Health Card OCR (`shcScannerService.js`) | `WORKING BUT NOT TESTED` (real cards) | Editable review table & `TESSERACT_LANGS` fallback added; `eval-shc-ocr.mjs` `NOT RUN` (no real card images) |

---

## 5. Per-Dimension Readiness Self-Assessment (Replaces Single Composite Score)

| Dimension | Status / Evidence | Honest Caveat |
|---|---|---|
| Software Architecture & Modularity | Strong (`VERIFIED` via tests & build) | Single-instance in-memory fallbacks remain for weather cache and rate limiter without Redis |
| Security & Auth Hygiene | Strong (`VERIFIED` via `authSession.test.mjs` & `socketIsolation.e2e.mjs`) | Prior-major deps (`fastify@4`, `zod@3`, `react-router-dom@6`, `vite@5`) and `npm audit` findings tracked in `docs/SECURITY_UPGRADE_PLAN.md` |
| Automated Testing (Software) | `17` suites in `npm run test:all` pass | Playwright E2E, live MQTT broker, live Ollama `langEval.mjs`, and `k6` not yet executed locally |
| AI / Multilingual Quality | Deterministic fallbacks & `30/30` classifier verified | Live Ollama generation quality (`EN/HI/GU`) `NOT RUN` (Ollama offline) |
| Agronomic & Scientific Validation | Formulas tested against code constants | `StandardsValidation` rows remain `PENDING` agronomist sign-off; no field-lab paired dataset |
| Physical IoT & Field Deployment | ESP32 `.ino` template & adapters present | Not HIL-tested, not deployed to VPS, no physical relays/sensors connected |
| SMS / WhatsApp Notifications | `PARTIALLY WORKING` | `MockNotificationProvider` tested; WhatsApp falls back to SMS without `TWILIO_WHATSAPP_TEMPLATE_SID`; live Twilio/TRAI DLT unverified |
| Privacy, Consent, Retention & Backups | `WORKING AND TESTED` | `/privacy` EN/HI/GU draft notice (needs legal review); export/delete & retention tested; encrypted backup/restore verified |
| CI/CD & Production Deployment | `NOT RUN` / `PENDING OPS` | `.github/workflows/ci.yml` defined (first GitHub run pending); `docker-compose.prod.yml` & `Caddyfile` not deployed |

---

## 5. Testing Execution Summary (`2026-12-21`)

| Test Suite / Check | Result | Notes |
|---|---|---|
| `cd server && npm run test:all` (`15` suites) | **PASS** (exit `0`) | `riskEngine` (`21`), `migrationRegression` (`9`), `insightService` (`7`), `chatAdvisorDomain` (`33`), `automation` (`13`), `fullAutomation` (`14`), `mlAndSupervisor` (`6`), `v2Engines` (`8`), `authSession` (`7`), `notifications` (`3`), `staleData`, `privacyRetention`, `metricsAuth`, `pipelineSmoke.e2e`, `socketIsolation.e2e` |
| `node server/src/tests/domainClassifier.eval.mjs` | **PASS** (`30/30`) | Domain-classifier accuracy only (NOT language generation quality) |
| `node server/src/tests/langEval.mjs` | **SKIPPED** | `SKIPPED (provider offline at http://localhost:11434)` |
| `node server/scripts/eval-shc-ocr.mjs` | **NOT RUN** | No real SHC card images / ground-truth JSON provided |
| `client/e2e/smoke.spec.mjs` (Playwright) | **NOT RUN LOCALLY** | Non-blocking CI job configured |
| `perf/k6-readings.js` (k6 load test) | **NOT RUN** | No live server benchmark executed |
| `server/src/tests/mqttIntegration.test.mjs` | **NOT RUN** | Requires live Mosquitto broker |
| `cd client && npm run build` | **PASS** (`3.48s`) | `2493` modules transformed, `45` PWA precache entries |

---

## 6. Bug & Issue Register (Prioritized)

| ID | Issue | Severity | Affected Module | Evidence | Impact | Recommended Fix |
|---|---|---|---|---|---|---|
| **AUD-001** | `server` prod dependencies have `7` vulnerabilities (`3` mod, `4` high) | `HIGH` | `server/package.json` | `npm audit --omit=dev` | Known CVEs in transitive deps | Plan Fastify 5 / `@fastify/swagger` v9 / `@prometheus-io/client` upgrade |
| **AUD-002** | `prom-client@15.1.3` deprecated upstream | `LOW` | `server/package.json` | npm install warning | Maintenance debt | Migrate to `@prometheus-io/client` |
| **AUD-003** | No real tide data source (`highTideSurge` hardcoded `false`) | `MEDIUM` | `server/src/services/weatherService.js:31,35` | Direct inspection | Coastal tidal pre-emption never fires | Integrate real tide API or document as unsupported |
| **AUD-004** | In-memory-only runtime stores (`weatherService` cache, `lorawanAdapter` `lastFrameCounters`, `mlPipeline` `modelRegistryStore` & `inferenceAuditLog`) | `MEDIUM` | `weatherService.js:6`, `lorawanAdapter.js:12`, `mlPipeline.js:17-18` | Direct inspection | Lost on restart; breaks multi-instance scaling | Move frame counters & ML artifacts to PostgreSQL or Redis |
| **AUD-005** | `lorawanAdapter.js` allows missing `LORAWAN_WEBHOOK_SECRET` outside `production` | `LOW` | `server/src/iot/lorawanAdapter.js:16` | Direct inspection | Unauthenticated webhook in staging/dev | Log loud warning or require explicit opt-out flag |
| **AUD-006** | Unused `GoogleRiskMap.jsx` & unused `@vis.gl/react-google-maps` dep | `LOW` | `client/src/components/GoogleRiskMap.jsx`, `client/package.json` | Zero imports found | Extra bundle/dependency surface | Remove or wire behind feature flag |
| **AUD-007** | Stray patch script `client/update.js` | `LOW` | `client/update.js` | Direct inspection | Repo clutter | Delete after confirming unused |
| **AUD-008** | Legacy IBM Granite naming (`GraniteStatusBadge`, `graniteExplanation`) | `INFORMATIONAL` | `Dashboard.jsx:50-52`, `analytics.routes.js:54,243`, `ExplainableRiskScore.jsx:235`, `WhatIfPage.jsx:218` | Direct inspection | Confusing terminology | Rename to `AIStatusBadge` / keep `aiExplanation` only after deprecation window |
| **AUD-009** | `client` prod dependencies have `2` vulnerabilities (`1` mod, `1` high) | `MEDIUM` | `client/package.json` | `npm audit --omit=dev` | Known client transitive CVEs | Schedule `react-router-dom` / `vite` major upgrades |
| **AUD-010** | Historical root `.md` reports contain outdated counts | `INFORMATIONAL` | `FINAL_PROJECT_AUDIT_REPORT.md`, `PHASE_*.md`, `PROJECT_DOCUMENTATION/` | Repo listing | Confusion for new readers | Keep clearly archived or point to `COMPLETE_PROJECT_DOCUMENTATION.md` |

---

## 7. Prioritized Improvement Roadmap

- **Phase A (Critical / Security):** Resolve `server` (`7`) and `client` (`2`) `npm audit --omit=dev` advisories on an upgrade branch; confirm production secrets & TLS/HTTPS before any live launch.
- **Phase B (Core Functionality):** Persist `lorawanAdapter` frame counters & `mlPipeline` artifacts in PostgreSQL; remove stray `client/update.js` and unused `GoogleRiskMap.jsx` (or wire behind a flag); run Playwright `client/e2e/smoke.spec.mjs` against a live dev server.
- **Phase C (Scientific & AI/ML Validation):** Start Ollama (`qwen2.5:3b` and `qwen2.5:7b`) and run `langEval.mjs`; obtain Gujarat agronomist sign-off for `StandardsValidation` (`icar_sodic_ph_cutoff`, `bis_c1_c4_wording`, crop citations); collect >= 10 paired `LabSample` readings and run `eval-shc-ocr.mjs` on real cards.
- **Phase D (IoT & Hardware Readiness):** Execute `docs/PILOT_RUNBOOK.md` on a single real borewell with ESP32 + calibrated EC/TDS probe and hardware relay interlock HIL tests (`firmware/HARDWARE_SAFETY.md`).
- **Phase E (Scalability & Production Readiness):** Deploy `docker-compose.prod.yml` + `Caddyfile` to a staging VPS, configure Redis for rate limiting, configure live Twilio + India TRAI DLT templates, run `perf/k6-readings.js`, and complete legal review of `/privacy`.
- **Phase F (Future Enhancements):** Replace `highTideSurge: false` with a real coastal tide API; rename legacy `GraniteStatusBadge` / `graniteExplanation` identifiers.

---

## 8. Engineering Health Scores (Out of 10 — Self-Assessment, Not Certification)

| # | Dimension | Score | Main Reason & Weakness |
|---|---|---:|---|
| 1 | Frontend functionality | `7.5/10` | Clean lazy-loaded build & i18n; Playwright E2E not run locally |
| 2 | Backend functionality | `8.0/10` | `82` routes, Zod validation, OpenAPI; some in-memory stores |
| 3 | Database reliability | `8.0/10` | `24` models, `12` additive migrations, encrypted backup/restore tested |
| 4 | API integration | `7.5/10` | Consistent API + OpenAPI; live external integrations mostly untested |
| 5 | AI implementation | `6.5/10` | Strong provider abstraction & RAG; Ollama offline during audit |
| 6 | ML implementation | `4.5/10` | Honest non-circular default; synthetic data only & in-memory registry |
| 7 | Algorithm correctness | `7.5/10` | Unit-tested deterministic formulas & BIS reconciliation |
| 8 | Agricultural scientific reliability | `5.0/10` | Citations tracked, but `StandardsValidation` pending expert sign-off & uncalibrated ECa |
| 9 | Regional intelligence | `6.5/10` | Haversine `<= 5 km` & IDW work; proximity != hydraulic connectivity |
| 10 | Satellite & weather integration | `4.5/10` | Open-Meteo works w/ fallback; satellite overlay `SIMULATED` & no tide API |
| 11 | Digital Twin | `6.0/10` | Good rule-based UI simulation; not physically calibrated |
| 12 | IoT readiness | `6.0/10` | Software pipeline strong; no physical hardware / HIL test |
| 13 | Automation safety | `7.5/10` | Opt-in `FULL_AUTO`, interlocks, watchdog template; no physical relay test |
| 14 | Security | `7.5/10` | `jose`, refresh rotation/reuse, scrypt `131072`, CSRF; `7` server + `2` client prod audit items |
| 15 | Performance | `6.0/10` | Good code-splitting (`305 kB` entry JS); k6 load test `NOT RUN` |
| 16 | Testing quality | `7.5/10` | `15` server suites pass; browser E2E, live LLM & MQTT tests not run |
| 17 | Documentation accuracy | `8.0/10` | `COMPLETE_PROJECT_DOCUMENTATION.md` synced to `count-stats.mjs`; old root `.md` files remain |
| 18 | **Overall software prototype maturity** | **`7.0/10`** | Strong showcase/pilot-software base; requires real data, expert review & hardware HIL |

---

## 9. Final Readiness Assessment

- **Academic project readiness:** **READY** — well-architected, honest, well-documented, `15/15` test suites passing.
- **Hackathon / showcase readiness:** **READY** — polished UI, Digital Twin simulation, EN/HI/GU chat & fallback mode.
- **Demonstration readiness:** **READY** — seeded 4-farm Gujarat demo with 5 km plume warning and offline-resilient AI fallback.
- **Software prototype readiness:** **READY** — auth, RBAC, isolation, privacy, OpenAPI, metrics, backups verified in software.
- **Scientific validation readiness:** **PENDING** — awaiting agronomist `StandardsValidation` sign-off and real paired `ECe` lab samples.
- **Hardware integration readiness:** **ARCHITECTURE READY / NOT TESTED** — firmware is a template pending physical procurement & HIL tests.
- **Real farm pilot readiness:** **NOT READY** — needs live calibrated sensor node, live Ollama/Twilio, legal privacy review, and VPS deployment.
- **Production deployment readiness:** **NOT READY** — needs `npm audit` remediation, persistent stores for LoRaWAN/ML, live VPS/HTTPS deploy, and k6 load test.
