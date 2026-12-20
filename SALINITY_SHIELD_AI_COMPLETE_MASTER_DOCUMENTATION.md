# SALINITY SHIELD AI — COMPLETE MASTER PROJECT DOCUMENTATION

**Project Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor for Gujarat  
**Documentation Authority:** Verified directly from the live repository (`server/`, `client/`, `firmware/`, `server/prisma/`, root configuration, and test suites)  
**Standard Alignment:** `BIS IS 11624:2019` (Irrigation Water Quality) + `ICAR-CSSRI` (Soil Classification & Reclamation) + `FAO` Maas-Hoffman Crop Salt Tolerance

---

## Verification Status Legend

Every subsystem and feature in this document is explicitly tagged with one of the following four verification statuses:

- `Implemented & Verified (Test Passed)` — Implemented in live source code and directly verified by automated test suites or production build in this repository.
- `Implemented (Static/Offline Verified Only)` — Implemented in live source code, with external live network/hardware/service dependencies (e.g. live Ollama daemon, live Mosquitto broker, live Open-Meteo call, live Sentinel-2 WMS, live browser STT/TTS) not live-executed in an isolated environment or degrading gracefully to deterministic fallback.
- `Template / Hardware-Pending` — Firmware/hardware integration template present in repository; physical field hardware (ESP32, RS485/Modbus probes, relays, solenoids) is not yet field-validated.
- `Not Implemented (Future Roadmap)` — Not present in the current codebase (e.g., trained ML/deep learning models, live LoRaWAN gateway field deployment).

---

## PART 1 — EXECUTIVE OVERVIEW & PROJECT CLASSIFICATION

### 1.1 Problem Statement & Architectural Philosophy
Coastal districts of Gujarat (Bhavnagar, Jamnagar, Kutch, and surrounding belts) face acute **saline groundwater ingress**, **tidal canal salinity surges**, **shallow saline water tables**, and **soil sodicity/salinity**. Conventional monitoring dashboards only display passive charts after crop damage has already occurred.

**Salinity Shield AI** implements a **Deterministic Agronomic Truth + Closed-Loop Autonomous Control + Local LLM Explanation** architecture:
1. **Deterministic Truth Principle:** All risk scoring, Indian government standards (`BIS IS 11624:2019`, `ICAR-CSSRI`), FAO Maas-Hoffman yield loss, leaching requirements, conjunctive blending fractions, INR (`₹`) economics, subsidy matching, and hardware actuator allowlists/interlocks are computed **100% deterministically** in `server/src/engine/`. The LLM never invents risk scores, math, or raw hardware commands.
2. **Closed-Loop 3-Stage Defense:** Incoming telemetry passes anti-false-trigger verification and immediately triggers Phase 0 priority actuation (`SAFETY_FAULT` -> `CONTAIN` -> `EVACUATE` -> `RECOVER` -> `PREEMPT`) under farmer-selected autonomy (`ADVISORY_ONLY`, `APPROVE_TO_ACT`, `FULL_AUTO`).
3. **Open-Source Local AI & Multilingual Accessibility:** Uses local `Ollama` (`qwen2.5:3b` default) with strict Zod schema validation, automatic JSON repair, deterministic multilingual fallbacks (`en`, `hi`, `gu`), and Web Speech API voice input/output.

### 1.2 Complete Technology Stack Inventory

| Layer | Technology / Package | Exact Version / Spec | Status |
|---|---|---|---|
| **Frontend Core** | React + React DOM | `^18.3.1` (`client/package.json`) | `Implemented & Verified (Test Passed)` |
| **Build & Bundler** | Vite | `^5.4.5` (`client/vite.config.js`) | `Implemented & Verified (Test Passed)` |
| **PWA & Offline Sync** | `vite-plugin-pwa` + Workbox | `^2.0.0` (`client/vite.config.js`, `offlineQueue.js`) | `Implemented & Verified (Test Passed)` |
| **Styling** | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.11` / `^8.4.45` / `^10.4.20` | `Implemented & Verified (Test Passed)` |
| **Routing** | `react-router-dom` | `^6.26.2` | `Implemented & Verified (Test Passed)` |
| **Server State** | `@tanstack/react-query` | `^5.56.2` | `Implemented & Verified (Test Passed)` |
| **Charts & Maps** | `recharts`, `leaflet`, `@vis.gl/react-google-maps` | `^2.12.7`, `^1.9.4`, `^1.9.0` | `Implemented & Verified (Test Passed)` |
| **Icons & Realtime UI** | `lucide-react`, `socket.io-client` | `^0.441.0`, `^4.7.5` | `Implemented & Verified (Test Passed)` |
| **Backend Runtime** | Node.js ESM + Fastify + `@fastify/cors` | `fastify ^4.28.1`, `@fastify/cors ^9.0.1` | `Implemented & Verified (Test Passed)` |
| **Realtime Server** | `socket.io` | `^4.7.5` | `Implemented & Verified (Test Passed)` |
| **Database & ORM** | PostgreSQL 16 + Prisma | `prisma ^5.22.0`, `@prisma/client ^5.22.0` | `Implemented & Verified (Test Passed)` |
| **Validation** | `zod` | `^3.23.8` | `Implemented & Verified (Test Passed)` |
| **AI / LLM Runtime** | Provider Abstraction (`OllamaProvider`, `MockAIProvider`) | Default `qwen2.5:3b` via `http://localhost:11434` | `Implemented & Verified (Test Passed)` *(Mock verified; live Ollama optional)* |
| **OCR & PDF Generation** | `tesseract.js` + `pdfkit` | `^7.0.0` / `^0.15.0` (`server/package.json`) | `Implemented & Verified (Test Passed)` *(PDF verified; OCR regex verified)* |
| **IoT & Hardware** | `mqtt` + HTTP + ChirpStack LoRaWAN + ESP32 `.ino` | `mqtt ^5.16.1` | `Template / Hardware-Pending` |
| **DevOps / Containers** | Dockerfiles + `docker-compose.yml` + `nginx.conf` | `client/Dockerfile`, `server/Dockerfile` | `Implemented (Static/Offline Verified Only)` |

### 1.3 Complete Repository Directory Tree

- **Root Files:**
  - `.gitignore` — Git ignore rules (excludes `.env`, `node_modules`, `dist`).
  - `package.json` / `package-lock.json` — Root workspace metadata.
  - `docker-compose.yml` — Multi-service orchestration (PostgreSQL, server, client).
  - `install.bat` / `run.bat` — Windows installation and startup scripts.
  - `README.md` — Project overview and quickstart.
  - `SALINITY_SHIELD_AI_COMPLETE_MASTER_DOCUMENTATION.md` — This master documentation file.
  - Historical audit/report `.md` files (`AI_ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `COMPLETE_PROJECT_DOCUMENTATION.md`, `PROJECT_DOCUMENTATION/01..13/*`, etc.).
- **`firmware/`:**
  - `firmware/esp32_salinity_node/esp32_salinity_node.ino` — ESP32/ESP32-S3 telemetry, offline ring buffer, 60s offline salinity fail-safe, 15s dry-run pump cut-off, and MQTT `/command` + `/ack` template.
- **`server/`:**
  - `server/.env.example`, `server/Dockerfile`, `server/package.json`, `server/package-lock.json`
  - `server/backups/` — `backup.log` and `.dump` backup snapshots.
  - `server/scripts/backup-db.mjs`, `server/scripts/restore-db.mjs` — PostgreSQL backup/restore utilities.
  - `server/prisma/schema.prisma` — Complete Prisma data model (18 models).
  - `server/prisma/seed.js` — Idempotent/demo Gujarat farms, 30-day history, 3 zones, 11 actuators.
  - `server/prisma/migrations/` — 4 tracked SQL migrations (`20261128000001` through `20261220000002`).
  - `server/src/server.js` — Fastify + Socket.IO entrypoint, CORS, security headers, route registration.
  - `server/src/config/env.js` — Environment validation and startup diagnostics.
  - `server/src/db/client.js` — Shared `PrismaClient` singleton.
  - `server/src/auth/authService.js` — Async `scrypt` hashing, HS256 JWT, `authenticate()`, `canAccessFarm()`.
  - `server/src/security/rateLimiter.js` — In-memory sliding-window rate limiter.
  - `server/src/validation/schemas.js` — Zod schemas for farms, readings, and chat.
  - `server/src/pipeline/readingPipeline.js` — Telemetry persistence, `INVALID` gating, simulator isolation, `DrainageSaltLog`, 5 km Haversine `RegionalPlumeAlert`, `SensorMaintenanceAlert`, and async orchestration trigger.
  - `server/src/engine/` — `riskEngine.js`, `riskExplainer.js`, `actionPolicyEngine.js`, `forecastEngine.js`, `whatIfEngine.js`, `economicsEngine.js`, `schemeMatcherEngine.js`.
  - `server/src/ai/` — `aiService.js`, `domainClassifier.js`, `insightService.js`, `orchestrator.js`, `agents/` (`autonomousActionAgent.js`, `monitoringAgent.js`, `cropAdvisoryAgent.js`, `irrigationAgent.js`, `landReclamationAgent.js`, `farmerAlertAgent.js`, `coastalFarmlandHealthAgent.js`, `chatAdvisor.js`), `prompts/` (5 prompt modules), `providers/` (`AIProvider.js`, `OllamaProvider.js`, `MockAIProvider.js`, `aiConfig.js`, `modelRegistry.js`, `providerFactory.js`).
  - `server/src/iot/` — `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `sensorRegistry.js`.
  - `server/src/services/` — `weatherService.js`, `shcScannerService.js`, `auditReportService.js`.
  - `server/src/routes/` — `auth.routes.js`, `farm.routes.js`, `reading.routes.js`, `analytics.routes.js`, `chat.routes.js`, `iot.routes.js`, `demo.routes.js`, `automation.routes.js`.
  - `server/src/tests/` — `riskEngine.test.js`, `migrationRegression.test.mjs`, `insightService.test.mjs`, `chatAdvisorDomain.test.mjs`, `automation.test.mjs`, `fullAutomation.test.mjs`, `aiProviderTest.mjs`.
- **`client/`:**
  - `client/.env.example`, `client/Dockerfile`, `client/nginx.conf`, `client/index.html`, `client/package.json`, `client/postcss.config.js`, `client/tailwind.config.js`, `client/vite.config.js`.
  - `client/src/App.jsx`, `client/src/main.jsx`, `client/src/index.css`.
  - `client/src/context/AuthContext.jsx` — Auth state & session restore.
  - `client/src/hooks/` — `useFarm.js`, `useActivityTimeline.js`, `useLanding.js`.
  - `client/src/lib/` — `api.js`, `demoData.js`, `socket.js`, `utils.js`.
  - `client/src/utils/offlineQueue.js` — Offline manual reading queue & online sync.
  - `client/src/components/` — `ActivityTimeline.jsx`, `AddFarmModal.jsx`, `AIChatAdvisor.jsx`, `ExplainableRiskScore.jsx`, `GoogleRiskMap.jsx`, `LeafletRiskMap.jsx`, `ReadingForm.jsx`, `SensorSimulator.jsx`, `charts/SalinityCharts.jsx`, `landing/*`, `ui/*`.
  - `client/src/pages/` — `Dashboard.jsx`, `FarmsList.jsx`, `FarmDetail.jsx`, `LiveMonitoring.jsx`, `AlertsPage.jsx`, `SimulatorPage.jsx`, `IotDevicesPage.jsx`, `AIAdvisoryPage.jsx`, `DecisionTracePage.jsx`, `WhatIfPage.jsx`, `HeatmapPage.jsx`, `ForecastPage.jsx`, `LandingPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`.

---

## PART 2 — SYSTEM ARCHITECTURE & DATA FLOWS

### 2.1 Five-Layer Architecture Breakdown
1. **Ingestion, Validation & Anti-False-Trigger Verification Layer (`iotService.js`, `readingPipeline.js`, `schemas.js`):**
   Accepts HTTP IoT telemetry (`POST /api/iot/telemetry`), LoRaWAN webhooks (`POST /api/iot/lorawan/uplink`), MQTT uplinks (`mqttAdapter.js`), manual readings (`POST /api/readings`), simulator ticks, and Soil Health Card OCR (`POST /api/farms/:id/scan-shc`). Deduplicates offline retries (`farmId + deviceId + timestamp/messageId`), enforces `SENSOR_REGISTRY` bounds, isolates `SIMULATOR` data from physical `SENSOR` history, and gates `FULL_AUTO` actuation via `verifyForAutonomousActuation()`.
2. **Deterministic Agronomic & Policy Layer (`server/src/engine/`):**
   Pure arithmetic engines compute `BIS IS 11624:2019` water class, `ICAR-CSSRI` soil class, FAO Maas-Hoffman yield loss, explainable score breakdown, 3-Stage Defense actuation proposals (`actionPolicyEngine.js`), timestamp-delta + EWMA forecasts, What-If scenarios, INR economics, and government scheme eligibility.
3. **Priority Autonomous Actuation (Phase 0) & Multi-Agent Advisory (Phases 1–3) (`orchestrator.js`):**
   - **Phase 0:** Fetches farm actuators, recent readings, latest calibration, and Open-Meteo `weatherContext`; runs `evaluateAutonomousActions()` -> `verifyForAutonomousActuation()` -> `AutonomousActionAgent` immediately before advisory agents.
   - **Phases 1–3:** Runs specialist agents (`MonitoringAgent`, `CropAdvisoryAgent`, `IrrigationAgent`, `LandReclamationAgent`) with bounded concurrency (`AI_MAX_CONCURRENT=2`), followed by `FarmerAlertAgent` (Phase 2) and `CoastalFarmlandHealthAgent` (Phase 3).
4. **Real-Time Event Bus & Persistence Layer (`server.js`, `schema.prisma`):**
   Persists all telemetry, risk assessments, agent runs, advisories, alerts, actuator states, execution logs, drainage salt logs, regional plume alerts, SHC scans, and sensor maintenance alerts to PostgreSQL 16 via Prisma, while broadcasting Socket.IO events (`reading:received`, `risk:assessed`, `actuator:command`, `action:approval_required`, `action:executed`, `plume:warning`, etc.).
5. **Frontend SPA, Digital Twin & Offline-First PWA Layer (`client/src/`):**
   React 18 + TanStack Query + Leaflet + Recharts SPA compiled with `vite-plugin-pwa` (Workbox `NetworkFirst` API cache + `offlineQueue.js` automatic online replay).

### 2.2 End-to-End Reading Lifecycle
1. Reading arrives (ESP32 HTTP/MQTT/LoRaWAN, Simulator, Manual Form, or SHC OCR).
2. `processReading()` persists `SalinityReading` and emits `reading:received`. If `qualityStatus === 'INVALID'`, risk and AI orchestration are skipped.
3. `calculateRisk()` computes `riskScore`, `riskLevel`, `trend`, `soilClassICAR`, `waterClassBIS`, `bisFlags`, and `estimatedYieldLossPercent`, persists `RiskAssessment`, and emits `risk:assessed`.
4. If `sumpEC` & `drainedVolumeLiters` are present, `DrainageSaltLog` records `saltRemovedKg`.
5. `checkAndBroadcastPlumeAlerts()` checks Haversine distance (`<= 5 km`) to neighboring farms on `groundwaterEC >= 4.0` or `>20%` rapid worsening, persisting `RegionalPlumeAlert` and emitting `plume:warning`.
6. `evaluateSensorHealth()` checks battery, RSSI, TDS/EC drift, flatline, and calibration due date, persisting `SensorMaintenanceAlert`.
7. `setImmediate(() => orchestrate(...))` executes **Phase 0** (`AutonomousActionAgent`: `ADVISORY_ONLY`, `APPROVE_TO_ACT` -> `action:approval_required`, or verification-gated `FULL_AUTO` -> MQTT `/command` + `Actuator.state` update + `actuator:command` / `action:executed`), followed by **Phases 1–3** specialist advisory agents.

---

## PART 3 — INDIAN GOVERNMENT STANDARDS & AGRONOMIC REFERENCE

### 3.1 ICAR-CSSRI 4-Class Soil Classification (`server/src/engine/riskEngine.js` lines 57–73)
Implemented in `classifySoilICAR(soilEC, soilPH = 7.0, esp)`:

| ICAR Class | Condition (`soilEC`, `soilPH`, `esp`) | Deterministic Reclamation Rule |
|---|---|---|
| `NORMAL` | `soilEC < 4.0` AND `soilPH < 8.5` AND `(esp < 15 or unset)` | Routine monitoring; no reclamation amendment required. |
| `SALINE` | `soilEC >= 4.0` AND `soilPH < 8.5` AND `(esp < 15 or unset)` | Freshwater leaching (`LR`) + sub-surface drainage (NEVER gypsum alone). |
| `SODIC` | `soilEC < 4.0` AND (`soilPH >= 8.5` OR `esp >= 15`) | Gypsum dissolution bypass (`GYPSUM_BYPASS_VALVE`) + FYM + organic mulch. |
| `SALINE_SODIC` | `soilEC >= 4.0` AND (`soilPH >= 8.5` OR `esp >= 15`) | Combined gypsum amendment + freshwater leaching + sub-surface drainage. |

### 3.2 BIS IS 11624:2019 Irrigation Water Quality (`server/src/engine/riskEngine.js` lines 76–85, 247–278)
Implemented in `classifyWaterBIS(groundwaterEC)` and `calculateRisk()`:

- **ECiw Classification (`classifyWaterBIS`):**
  - `C1_LOW`: `groundwaterEC <= 0.25 dS/m`
  - `C2_MEDIUM`: `0.25 < groundwaterEC <= 0.75 dS/m`
  - `C3_HIGH`: `0.75 < groundwaterEC <= 2.25 dS/m`
  - `C4_VERY_HIGH`: `groundwaterEC > 2.25 dS/m`
- **BIS Note (a) — Seasonal Cap (`ECiw >= 4.0 dS/m`):** Adds `BIS_RABI_ONLY_RESTRICTION` to `bisFlags`. If `farmContext.season` is `SUMMER` or `KHARIF`, escalates `riskLevel` by at least one tier to minimum `HIGH` (`Math.min(3, Math.max(2, idx + 1))`).
- **BIS Note (b) — Shallow Water Table Penalty (`waterLevel <= 1.5 m`):** Adds `BIS_SHALLOW_WATER_TABLE_PENALTY` to `bisFlags` and adds `+10` to `riskScore` (clamped to `100`).
- **BIS Fine-Textured Clay Soil Limit (`soilTexture === 'FINE'`):** When `groundwaterEC > 2.25` or `rsc > 2.5`, adds `BIS_FINE_TEXTURE_TIGHTENED_LIMIT` to `bisFlags` and adds `+5` to `riskScore` (clamped to `100`).
- **Optional Water Chemistry Checks:**
  - `sar > 10` -> `HIGH_SAR`
  - `rsc > 2.5` -> `UNSUITABLE_ALKALI_RSC`; `1.25 <= rsc <= 2.5` -> `MARGINAL_RSC`
  - `chloride > 350` -> `SEVERE_CHLORIDE_TOXICITY`; `75 < chloride <= 350` -> `CHLORIDE_TOXICITY`
- **TDS/EC Ratio Consistency (`iotService.js` lines 319–326):** Validated within `[500, 800]` ppm per dS/m.

### 3.3 FAO Maas-Hoffman Crop Salinity Yield-Loss Table (`server/src/engine/riskEngine.js` lines 44–54, 93–101)
Formula:
$$\text{Yield Loss (\%)} = \begin{cases} 0, & EC_e \le EC_t \\ \min\left(100,\ (EC_e - EC_t) \times s\right), & EC_e > EC_t \end{cases}$$

| Crop | Threshold $EC_t$ (dS/m) | Slope $s$ (% per dS/m) |
|---|---|---|
| Groundnut | `3.2` | `29.0` |
| Rice | `3.0` | `12.0` |
| Wheat | `6.0` | `7.1` |
| Cotton | `7.7` | `5.2` |
| Pearl Millet / Bajra | `4.5` | `10.0` |
| Mustard | `5.0` | `10.0` |
| Barley | `8.0` | `5.0` |
| Date Palm | `4.0` | `3.6` |

---

## PART 4 — COMPLETE ALGORITHMS & MATHEMATICAL FORMULAS

### 4.1 `riskEngine.js` — Composite Risk Score & Trend
- **Piecewise Linear Sub-Score `calcECScore(value, type)`** (breakpoints: `soilEC`: `2.0 / 4.0 / 8.0 / 16.0`; `groundwaterEC`: `1.5 / 3.0 / 6.0 / 12.0`; `tds`: `1000 / 2000 / 4000 / 8000`): maps `[0, LOW] -> [0, 25]`, `(LOW, MEDIUM] -> (25, 50]`, `(MEDIUM, HIGH] -> (50, 75]`, `(HIGH, max] -> (75, 100]`.
- **Weighted Composite Score:**
  $$\text{riskScore} = \text{round}\left(0.45 \cdot S_{\text{soilEC}} + 0.35 \cdot S_{\text{gwEC}} + 0.20 \cdot S_{\text{tds}}\right) + \Delta_{\text{waterTable}} + \Delta_{\text{fineTexture}}$$
  where $\Delta_{\text{waterTable}} = 10$ if `waterLevel <= 1.5 m` and $\Delta_{\text{fineTexture}} = 5$ if `soilTexture === 'FINE'` and (`gwEC > 2.25` or `rsc > 2.5`), clamped to `[0, 100]`.
- **Risk Tiers (`scoreToLevel`):** `< 25` -> `LOW`, `25–49` -> `MEDIUM`, `50–74` -> `HIGH`, `>= 75` -> `CRITICAL`.
- **Trend Window (`calcTrend`):** Compares `reading.soilEC` against mean of prior `<= 5` readings: `>= +20%` -> `RAPIDLY_WORSENING`, `>= +5%` -> `WORSENING`, `<= -5%` -> `IMPROVING`, else `STABLE`.
- **Worked Example:** `soilEC = 6.0, groundwaterEC = 5.0, tds = 3000, waterLevel = 1.2`: $S_{\text{soilEC}} = 62.5$, $S_{\text{gwEC}} = 66.67$, $S_{\text{tds}} = 62.5 \implies \text{round}(28.125 + 23.33 + 12.5) = 64 + 10 = 74$ (`HIGH`).

### 4.2 `riskExplainer.js` — Exact Factor Attribution
- Computes `soilContrib = round(calcECScore(soilEC) * 0.45)`, `gwContrib = round(calcECScore(gwEC) * 0.35)`, `tdsContrib = round(calcECScore(tds) * 0.20)`.
- `Salinity Trend` and `Soil pH` are explicitly flagged `isQualitativeModifier: true` (`contribution: 0`) so additive factor contributions reconcile with the weighted EC score (`BUG-015` verified).

### 4.3 `actionPolicyEngine.js` — 3-Stage Defense & 7-Condition Matrix
Ordered by `priority` (`0` highest -> `7` lowest) with pump-before-valve and `manualOverride` interlocks:

| Condition | Stage | Priority | Trigger Rule | Deterministic Command(s) |
|---|---|---|---|---|
| **Cond. 7** | `SAFETY_FAULT` | `0` | `BOREWELL_PUMP == ON` AND (`flowRateLpm === 0` OR `linePressureBar < 0.2`) | `CUT_PUMP_RELAY_DRY_RUN` -> `LOCK_ZONE_VALVES` |
| **Cond. 1** | `CONTAIN` | `1` | `gwEC >= 4.0` (or `>= 2.25` in `KHARIF`/`SUMMER`) or `CRITICAL` | `STOP_BOREWELL_PUMP` -> `CLOSE_INTAKE_SLUICE_VALVE` |
| **Cond. 2** | `CONTAIN` | `2` | `gwEC` surge `> 20%` over 15-min baseline | `CLOSE_COASTAL_EDGE_VALVES` -> `SWITCH_INTAKE_TO_FRESHWATER_POND` (if `pondLevelPercent > 20 && pondEC < 1.5`) |
| **Cond. 4** | `EVACUATE` | `3` | `soilEC >= 4.0` AND `waterLevel <= 1.5` | `OPEN_SSD_DRAINAGE_GATE` (or `OPEN_DRAINAGE_GATE`) -> `START_SSD_SUMP_PUMP` |
| **Cond. 3** | `RECOVER` | `4` | `soilEC >= 4.0`, `soilPH < 8.5`, `waterLevel > 1.5`, freshwater available | `OPEN_FRESHWATER_LEACHING_VALVE` ($LR$, flush duration) |
| **Cond. 5** | `RECOVER` | `5` | `soilPH >= 8.5` OR `rsc > 2.5` | `ENGAGE_GYPSUM_BYPASS_VALVE` |
| **Cond. 6** | `RECOVER` | `6` | `moisture < 30%`, `pondLevelPercent <= 25%`, `2.0 <= gwEC <= 4.0` | `SET_BLENDING_MIXER_VALVE` (`blendRatioFresh`) |
| **Pre-Empt** | `PREEMPT` | `7` | `rainMm12h >= 20` / `highTideSurge` / `maxTempC >= 40` | `PAUSE_SCHEDULED_LEACHING` + `OPEN_RAINWATER_INLET_GATE` / `PRECLOSE_INTAKE_SLUICE_VALVE` / `TRIGGER_COOLING_FLUSH` |

- **Leaching Requirement ($LR$):**
  $$LR = \text{clamp}\left(\frac{EC_{\text{pond}}}{5 \cdot EC_{\text{soil}} - EC_{\text{pond}}},\ 0.05,\ 0.50\right)$$
- **Conjunctive Blending Fraction ($f_{\text{fresh}}$) for $EC_{\text{target}} = 1.5\text{ dS/m}$:**
  $$f_{\text{fresh}} = \text{clamp}\left(\frac{EC_{\text{gw}} - EC_{\text{target}}}{EC_{\text{gw}} - EC_{\text{pond}}},\ 0.10,\ 0.90\right)$$
- **Drained Salt Load:**
  $$\text{saltRemovedKg} = \frac{EC_{\text{sump}} \times 0.64 \times V_{\text{drained (L)}}}{1000}$$

### 4.4 `forecastEngine.js` — Timestamp-Delta Regression & EWMA Surge
- Uses actual elapsed days $x_i = (t_i - t_0) / 86400000$ for OLS slope when `rawDaySpan >= 1`; falls back to index-based steps with `readingsPerDay` cap (`BUG-014`) for sub-day simulator bursts.
- **EWMA Surge Detector (`detectEwmaSurge`, $\alpha = 0.35$):** Computes $E_t = \alpha y_t + (1 - \alpha) E_{t-1}$ and flags `surgeDetected: true` if latest reading exceeds prior EWMA by `>= 20%`.

### 4.5 `whatIfEngine.js` — Scenario Simulation & Leaching
- Supports `IMPROVE_IRRIGATION`, `SWITCH_CROP`, `IMPROVE_DRAINAGE`, and `COMBINED`.
- Computes `leachingRequirementFraction`, `recommendedExtraWaterPercent = round(lr * 100)`, and `icarReclamationMethod` from `classifySoilICAR`.

### 4.6 `economicsEngine.js` — Live INR (₹) ROI Calculator
- Reference 2026–27 GoI MSP/Mandi table (`GUJARAT_CROP_ECONOMICS`): Groundnut (`₹7,517/q`, `22 q/ha`), Cotton (`₹8,267/q`, `24 q/ha`), Wheat (`₹2,585/q`, `38 q/ha`), Bajra (`₹2,900/q`, `24 q/ha`), Mustard (`₹6,200/q`, `18 q/ha`), Rice (`₹2,441/q`, `40 q/ha`), Barley (`₹2,150/q`, `32 q/ha`), Date Palm (`₹8,500/q`, `65 q/ha`).
- $\text{grossHarvestValueINR} = \text{landArea} \times \text{avgYield} \times \text{MSP}$; $\text{potentialLossINR} = \text{gross} \times \frac{\text{yieldLoss\%}}{100}$; $\text{reclamationCostINR} = \text{landArea} \times (\text{gypsumCost} + 2400)$; $\text{roiPercent} = \text{round}\left(\frac{\text{netBenefitINR}}{\text{reclamationCostINR}} \times 100\right)$.

### 4.7 `schemeMatcherEngine.js` — Gujarat & Central Subsidy Matcher
- Deterministically matches `PMKSY — Per Drop More Crop` (`55%/45%`), `Gujarat i-Khedut — Farm Pond & Rainwater Harvesting` (`50%–75%`), `RKVY — Reclamation of Problematic Soils` (`50% up to ₹60,000/ha`, triggered on `SALINE`/`SODIC`/`SALINE_SODIC` or `HIGH`/`CRITICAL`), and `PMFBY` (`2% Kharif / 1.5% Rabi`).

---

## PART 5 — LARGE LANGUAGE MODELS, PROMPTS & MULTI-AGENT SYSTEM

### 5.1 AI Provider Abstraction & Model Registry
- **Base Contract (`server/src/ai/providers/AIProvider.js`):** Defines `generateStructured()`, `generateChat()`, `healthCheck()`, and `getMetadata()`.
- **Active Providers:** `OllamaProvider.js` (`http://localhost:11434`, classifies `UNREACHABLE`, `MODEL_NOT_FOUND`, `TIMEOUT`, `INVALID_JSON`) and `MockAIProvider.js` (for deterministic CI/tests). Selected by `providerFactory.js` via `aiConfig.js`.
- **Registered Models (`modelRegistry.js`):**
  - `qwen2.5:3b` (Apache-2.0, `32,768` ctx, `4 GB` RAM / `3 GB` VRAM, `en/hi/gu` — **default**)
  - `qwen2.5:7b` (Apache-2.0, `32,768` ctx, `8 GB` RAM / `6 GB` VRAM, `en/hi/gu`)
  - `gemma3:4b` (Gemma Terms, `128,000` ctx, `6 GB` RAM / `4 GB` VRAM, `en/hi/gu`)
  - `llama3.2:3b` (Llama 3.2 Community, `128,000` ctx, `4 GB` RAM / `3 GB` VRAM, `en/hi`)

### 5.2 Prompt Engineering, Zod Validation & Fallbacks (`aiService.js`)
- `generateStructuredAI()` validates every LLM JSON output against `AGENT_OUTPUT_SCHEMAS` (Zod). On validation failure, it performs **1 automatic JSON repair retry** with exact Zod issue paths.
- If Ollama is unreachable or repair fails, `generateFallback(agentName, ctx, language)` returns structured deterministic JSON in `en`, `hi`, or `gu`.

### 5.3 Complete Agent & AI Service Inventory

| Phase | Agent / Service | Source File | Output Schema / Role | Status |
|---|---|---|---|---|
| **Phase 0** | `AutonomousActionAgent` | `agents/autonomousActionAgent.js` | `{ planSummary, urgency, sequencedSteps, farmerExplanation, safetyCheckPassed }`; executes `ADVISORY_ONLY`, `APPROVE_TO_ACT`, or verification-gated `FULL_AUTO` | `Implemented & Verified (Test Passed)` |
| **Phase 1** | `MonitoringAgent` | `agents/monitoringAgent.js` | `{ conditionSummary, keyFindings, trendInterpretation, requiresIntervention, interventionUrgency }` | `Implemented & Verified (Test Passed)` |
| **Phase 1** | `CropAdvisoryAgent` | `agents/cropAdvisoryAgent.js` | `{ currentCropAssessment, stressRisk, recommendations[], immediateActions[] }` | `Implemented & Verified (Test Passed)` |
| **Phase 1** | `IrrigationAgent` | `agents/irrigationAgent.js` | `{ waterQualityAssessment, irrigationGuidance[], monitoringPriorities[], practicestoAvoid[], drainageConsiderations }` | `Implemented & Verified (Test Passed)` |
| **Phase 1** | `LandReclamationAgent` | `agents/landReclamationAgent.js` | `{ immediateActions[], shortTermActions[], longTermMonitoring[], precautions[], whenExpertIsNeeded }` | `Implemented & Verified (Test Passed)` |
| **Phase 2** | `FarmerAlertAgent` | `agents/farmerAlertAgent.js` | Localized `en`/`hi`/`gu` alert `{ alertTitle, greeting, situationExplained, topThreeActions[] }` + 15-min deduplicated `Alert` | `Implemented & Verified (Test Passed)` |
| **Phase 3** | `CoastalFarmlandHealthAgent` | `agents/coastalFarmlandHealthAgent.js` | `{ overallHealth, healthScore, salinityStatus, mainRisk, trendSummary, topActions[] }` (`HEALTH_SUMMARY`) | `Implemented & Verified (Test Passed)` |
| **Service** | `ChatAdvisor` | `agents/chatAdvisor.js` + `domainClassifier.js` | Farm-only domain gate (`FARM_RELATED`, `NON_FARM`, `AMBIGUOUS`, `UNSAFE`), injection blocking, multi-turn DB history, EN/HI/GU | `Implemented & Verified (Test Passed)` |
| **Service** | `InsightService` | `insightService.js` | 6-category prioritized Dashboard card (`SALINITY_ALERT`, `IRRIGATION_INSIGHT`, `CROP_HEALTH`, `SENSOR_INTELLIGENCE`, `FARM_RISK`, `PREVENTIVE_HEALTH`), 5-min cache | `Implemented & Verified (Test Passed)` |

### 5.4 Multilingual & Voice-First Intelligence
- Advisory language is synchronized across Dashboard, AI Farm Advisor, Suggested Questions, and Chat via `localStorage['salinity-shield-lang']` and `advisory-language-change` custom events.
- `AIChatAdvisor.jsx` integrates browser `SpeechRecognition` (`gu-IN`, `hi-IN`, `en-IN`) for farmer voice input and `SpeechSynthesis` for spoken AI replies (gracefully hidden when unsupported).

---

## PART 6 — IOT, SENSOR INTELLIGENCE, BI-DIRECTIONAL CONTROL & FIRMWARE

### 6.1 Telemetry Ingestion & Quality Gating
- **Ingest Paths:** `POST /api/iot/telemetry` (`x-device-key` SHA-256 auth), `POST /api/iot/lorawan/uplink` (`lorawanAdapter.js` ChirpStack decoder), `mqttAdapter.js` (`${MQTT_TOPIC_PREFIX}/+/telemetry`), and `POST /api/readings`.
- **Bounds (`sensorRegistry.js`):** `soilEC` (`0–50`, outlier `>25`), `groundwaterEC` (`0–50`, outlier `>25`), `tds` (`0–50000`, outlier `>25000`), `soilPH` (`3–11`, outlier `<4.0` or `>9.5`), `moisture` (`0–100`), `waterLevel` (`0–50`).
- **Quality States:** `VALID`, `SUSPECT`, `INVALID` (stored for audit, excluded from risk & AI), `UNCALIBRATED`, `STALE`, `DUPLICATE`.

### 6.2 Anti-False-Trigger Verification Gate (`iotService.js` lines 301–354)
`verifyForAutonomousActuation(reading, recentReadings, calibration)` blocks `FULL_AUTO` and downgrades to `APPROVE_TO_ACT` if **any** check fails:
1. Quality status is `INVALID`, `UNCALIBRATED`, `STALE`, or `SUSPECT`.
2. Calibration `result === 'FAIL'` or `nextReviewAt < now` (`CALIBRATION_EXPIRED`).
3. `TDS / EC` ratio outside `[500, 800]` (`SENSOR_TDS_EC_MISMATCH`).
4. 6 consecutive identical `soilEC` & `groundwaterEC` readings (`SENSOR_FLATLINE_SUSPECT`).
5. Sudden high spike (`gwEC >= 2.25` or `soilEC >= 4.0`) without prior high reading (`SINGLE_SPIKE_UNCONFIRMED` — enforces **2-of-2 confirmation**).

### 6.3 Bi-Directional MQTT Downlink (`mqttAdapter.js`)
- `publishActuatorCommand(deviceId, { executionId, command, ttlSeconds = 120 })` signs payload with HMAC-SHA256 (`JWT_SECRET`) and publishes with QoS `1` to `${MQTT_TOPIC_PREFIX}/${deviceId}/command`.
- Subscribes to `${MQTT_TOPIC_PREFIX}/+/ack`, updating `Actuator.state`, `Actuator.lastAckAt`, `ActionExecution.confirmedAt`, and emitting Socket.IO `actuator:updated`.

### 6.4 Predictive Sensor Maintenance (`iotService.js` lines 360–442)
`evaluateSensorHealth()` detects `BATTERY_LOW` (`<20%`), `RSSI_WEAK` (`<-105 dBm`), `TDS_EC_DRIFT`, `FLATLINE`, and `CALIBRATION_DUE` (`<= 7 days`), creating `SensorMaintenanceAlert` records with step-by-step field checklists.

### 6.5 ESP32 Firmware Template (`firmware/esp32_salinity_node/esp32_salinity_node.ino`)
- **Status:** `Template / Hardware-Pending`
- **Pin Definitions:** `PUMP_RELAY_PIN = 26`, `INTAKE_VALVE_PIN = 27`, `SSD_SUMP_RELAY_PIN = 25`, `FLOW_METER_PIN = 34` (interrupt `onFlowPulse`), `MANUAL_OVERRIDE_SW_PIN = 35`.
- **Fail-Safes:** 12-slot offline ring buffer; `60,000 ms` offline high-salinity (`gwEC >= 4.0`) relay shutoff; `15,000 ms` zero-flow dry-run pump cut-off (`evaluateDryRunFailSafe()`); `onMqttCommand()` respecting physical override switch.

---

## PART 7 — COMPLETE DATABASE SCHEMA & DATA MODEL (`server/prisma/schema.prisma`)

### 7.1 Prisma Models (18 Models Total)

1. **`User`:** `id` (cuid PK), `name`, `email` (unique), `passwordHash?`, `role` (`FARMER`|`AGRONOMIST`|`ADMIN`, default `FARMER`), `preferredLanguage` (default `en`), `createdAt`, `updatedAt`. Relations: `farms[]`, `chatMessages[]`.
2. **`Farm`:** `id` (cuid PK), `userId?`, `farmName`, `farmerName`, `district`, `location`, `landArea`, `currentCrop`, `soilType`, `irrigationSource`, `latitude`, `longitude`, `autonomyMode` (default `ADVISORY_ONLY`), `soilTexture` (default `MODERATE`), `season` (default `RABI`), `pondCapacityLiters` (default `50000`), `pondLevelPercent` (default `65`), `pondEC` (default `0.8`), `archivedAt?`, `createdAt`, `updatedAt`.
3. **`SalinityReading`:** `id` (cuid PK), `farmId`, `deviceId?`, `timestamp`, `ingestedAt`, `soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source` (default `MANUAL`), `qualityStatus` (default `VALID`), `validationFlags?`, `calibrationRef?`, `sequenceNumber?`, `messageId?`, `isTdsDerived` (default `false`), `rawPayload?`, `zoneId?`, `flowRateLpm?`, `pumpCurrentAmps?`, `linePressureBar?`, `nitrogen?`, `phosphorus?`, `potassium?`, `sar?`, `rsc?`, `chloride?`, `sumpWaterLevelM?`, `sumpEC?`, `drainedVolumeLiters?`, `createdAt`.
4. **`RiskAssessment`:** `id`, `farmId`, `readingId` (unique FK), `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `severity`, `reasoningSummary`, `createdAt`.
5. **`AgentRun`:** `id`, `farmId`, `readingId`, `agentName`, `triggerReason`, `status` (`RUNNING`|`COMPLETED`|`FAILED`), `inputSummary`, `outputSummary?`, `createdAt`.
6. **`Advisory`:** `id`, `farmId`, `riskAssessmentId?`, `type`, `language` (default `en`), `content`, `createdAt`.
7. **`Alert`:** `id`, `farmId`, `severity`, `title`, `message`, `status` (default `ACTIVE`), `createdAt`, `resolvedAt?`.
8. **`ChatMessage`:** `id`, `farmId`, `userId?`, `role` (`user`|`assistant`), `content`, `language`, `provider?`, `model?`, `isFallback` (default `false`), `createdAt`.
9. **`IotDevice`:** `id`, `deviceId` (unique), `farmId`, `name`, `deviceType` (default `ESP32_LORAWAN`), `protocol` (default `HTTP`), `sensorType` (default `SOIL_GW_EC_TDS`), `supportedSensors?`, `firmwareVersion?`, `calibrationMeta?`, `apiKeyHash`, `status` (default `PENDING`), `batteryLevel?`, `signalRssi?`, `failureCount` (default `0`), `lastHeartbeatAt?`, `lastSeenAt?`, `createdAt`, `updatedAt`.
10. **`DeviceCalibration`:** `id`, `deviceId`, `sensorField`, `calibratedAt`, `method`, `referenceStandard`, `result` (`PASS`|`ADJUSTED`|`FAIL`), `nextReviewAt?`, `operatorName`, `notes?`, `createdAt`.
11. **`FieldZone`:** `id`, `farmId`, `name`, `zoneType` (`INTAKE`|`COASTAL_EDGE`|`CENTER`|`INLAND`), `areaHectares?`, `cropMinMoisture` (default `30`), `createdAt`.
12. **`Actuator`:** `id`, `farmId`, `zoneId?`, `name`, `type` (11 types), `state` (`ON`|`OFF`|`OPEN`|`CLOSED`), `blendRatioFresh?`, `manualOverride` (default `false`), `deviceId?`, `lastAckAt?`, `updatedAt`.
13. **`AutomationRule`:** `id`, `farmId`, `name`, `enabled` (default `true`), `metric`, `operator`, `threshold`, `consecutiveRequired` (default `2`), `actionCommand`, `createdAt`.
14. **`ActionExecution`:** `id`, `farmId`, `actuatorId`, `triggerReadingId?`, `agentRunId?`, `defenseStage?`, `command`, `reason`, `approvalStatus`, `commandPayload` (Json), `sentAt?`, `confirmedAt?`, `createdAt`.
15. **`DrainageSaltLog`:** `id`, `farmId`, `sumpEC`, `drainedVolumeLiters`, `saltRemovedKg`, `recordedAt`.
16. **`RegionalPlumeAlert`:** `id`, `sourceFarmId`, `targetFarmId`, `distanceKm`, `sourceECiw`, `etaMinutes`, `status` (default `ACTIVE`), `createdAt`.
17. **`SoilHealthCardScan`:** `id`, `farmId`, `rawOcrText`, `extractedJson` (Json), `confidence`, `appliedToFarm` (default `false`), `createdAt`.
18. **`SensorMaintenanceAlert`:** `id`, `farmId`, `deviceId`, `issueType`, `severity`, `checklist` (Json), `resolved` (default `false`), `createdAt`.

*(Note: Total = **18 Prisma models** in `schema.prisma`.)*

### 7.2 Seed Script (`server/prisma/seed.js`)
Seeds 4 coastal Gujarat farms (`Coastal Farm — Bhavnagar A` [`21.7645, 72.1519`], `Delta Farm — Jamnagar B` [`22.4707, 70.0577`], `Rann Farm — Kutch C` [`22.8329, 69.3534`], and `Bhavnagar Inland Neighbor — D` [`21.7820, 72.1680`, ~2.5 km from Bhavnagar A for live 5 km Regional Plume demonstrations]), 30 days of synthetic `SIMULATOR` readings, 3 `FieldZone`s (`Coastal Edge Zone`, `Center Crop Plot`, `Inland Buffer Zone`), and 11 `Actuator`s per farm.

### 7.3 Dataset & ML Readiness Audit

| Paradigm | Status in Repository | Notes |
|---|---|---|
| Deterministic Agronomic & Policy Rules | `Implemented & Verified (Test Passed)` | `BIS IS 11624:2019`, `ICAR-CSSRI`, FAO Maas-Hoffman, 7-Condition Matrix |
| Statistical Time-Series (OLS + EWMA) | `Implemented & Verified (Test Passed)` | `forecastEngine.js` |
| Local LLM Inference (Zero-Shot / Prompted) | `Implemented & Verified (Test Passed)` | `OllamaProvider` (`qwen2.5:3b`) + `MockAIProvider` |
| OCR (Tesseract.js) | `Implemented (Static/Offline Verified Only)` | `shcScannerService.js` |
| Supervised ML / Deep Learning / RL Training | `Not Implemented (Future Roadmap)` | No training scripts, labeled agronomic datasets, or Python ML pipelines |

---

## PART 8 — COMPLETE BACKEND API & REAL-TIME EVENT REFERENCE

### 8.1 Complete REST API Endpoint Inventory (61 Endpoints)

| Method | Path | Auth / Guard | Source File | Purpose |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | `server.js` | Server, DB, AI provider, and auth status |
| `GET` | `/api/ai/health` | Public | `server.js` | Active AI provider metadata and health check |
| `GET` | `/api/ai/test` | `aiTestLimiter` | `server.js` | Live diagnostic inference test |
| `POST` | `/api/auth/register` | `authLimiter` | `auth.routes.js` | Register user (`scrypt` hash + JWT cookie) |
| `POST` | `/api/auth/login` | `authLimiter` | `auth.routes.js` | Login user (`scrypt` verify + JWT cookie) |
| `POST` | `/api/auth/logout` | Public | `auth.routes.js` | Clear auth cookie |
| `GET` | `/api/auth/me` | `authenticate({ strict: true })` | `auth.routes.js` | Return current authenticated user |
| `GET` | `/api/farms` | `authenticate()` | `farm.routes.js` | List farms (scoped by `FARMER` ownership) |
| `GET` | `/api/alerts` | `authenticate()` | `farm.routes.js` | List active alerts across authorized farms |
| `GET` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Farm detail with readings, risks, alerts, runs |
| `POST` | `/api/farms` | `authenticate()` | `farm.routes.js` | Create new farm (validated via `farmSchema`) |
| `PUT` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Update farm metadata |
| `DELETE` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Archive or delete farm |
| `GET` | `/api/farms/:id/readings` | `authenticate()` | `farm.routes.js` | Chronological sensor/simulator readings |
| `GET` | `/api/farms/:id/health-summary` | `authenticate()` | `farm.routes.js` | Latest `HEALTH_SUMMARY` advisory |
| `GET` | `/api/farms/:id/advisories` | `authenticate()` | `farm.routes.js` | Farm advisory history |
| `GET` | `/api/farms/:id/alerts` | `authenticate()` | `farm.routes.js` | Farm-specific alerts |
| `PUT` | `/api/alerts/:id/resolve` | `authenticate()` | `farm.routes.js` | Resolve alert (`status = RESOLVED`) |
| `GET` | `/api/farms/:id/agent-runs` | `authenticate()` | `farm.routes.js` | Agent execution audit log |
| `POST` | `/api/readings` | `authenticate()`, `readingLimiter` | `reading.routes.js` | Submit manual or simulator reading |
| `GET` | `/api/farms/:id/risk/explanation` | `authenticate()` | `analytics.routes.js` | Deterministic `explainRisk` factor breakdown |
| `GET` | `/api/farms/:id/forecast` | `authenticate()` | `analytics.routes.js` | 30-day OLS + EWMA salinity forecast |
| `GET` | `/api/farms/:id/decision-trace` | `authenticate()` | `analytics.routes.js` | Full pipeline trace for reading/risk/agents |
| `POST` | `/api/farms/:id/what-if` | `authenticate()` | `analytics.routes.js` | Run What-If scenario + Leaching Requirement |
| `GET` | `/api/what-if/scenarios` | Public | `analytics.routes.js` | List available What-If scenario definitions |
| `GET` | `/api/map/risk` | `authenticate()` | `analytics.routes.js` | GeoJSON-ready farm risk features & district summary |
| `GET` | `/api/farms/:id/insight` | `authenticate()` | `analytics.routes.js` | Dynamic Dashboard `InsightService` card (`?lang=`) |
| `GET` | `/api/chat/:farmId/history` | `authenticate()` | `chat.routes.js` | Retrieve persistent chat history (`?language=`) |
| `DELETE` | `/api/chat/:farmId/history` | `authenticate()` | `chat.routes.js` | Permanently clear chat history in DB |
| `POST` | `/api/chat` | `authenticate()`, `chatLimiter` | `chat.routes.js` | Domain-gated multilingual AI Farm Advisor |
| `GET` | `/api/iot/status` | Public | `iot.routes.js` | IoT / MQTT / LoRaWAN transport status |
| `GET` | `/api/iot/sensor-registry` | Public | `iot.routes.js` | `SENSOR_REGISTRY` bounds & calibration metadata |
| `GET` | `/api/iot/devices` | `authenticate()` | `iot.routes.js` | List registered IoT devices |
| `GET` | `/api/farms/:id/devices` | `authenticate()` | `iot.routes.js` | List devices for a specific farm |
| `POST` | `/api/iot/devices` | `authenticate()` | `iot.routes.js` | Register IoT device & issue one-time `apiKey` |
| `POST` | `/api/iot/devices/:deviceId/rotate-key` | `authenticate()` | `iot.routes.js` | Rotate device API key (`SHA-256` stored) |
| `PUT` | `/api/iot/devices/:deviceId/revoke` | `authenticate()` | `iot.routes.js` | Revoke device credentials |
| `PUT` | `/api/iot/devices/:deviceId/status` | `authenticate()` | `iot.routes.js` | Update device status (`ACTIVE`/`DISABLED`/etc.) |
| `GET` | `/api/iot/devices/:deviceId/calibrations` | `authenticate()` | `iot.routes.js` | List calibration records |
| `POST` | `/api/iot/devices/:deviceId/calibrations` | `authenticate()` | `iot.routes.js` | Log new `DeviceCalibration` record |
| `POST` | `/api/iot/devices/:deviceId/heartbeat` | `telemetryLimiter` + `x-device-key` | `iot.routes.js` | Device heartbeat & battery/RSSI update |
| `POST` | `/api/iot/telemetry` | `telemetryLimiter` + `x-device-key` | `iot.routes.js` | Ingest physical sensor telemetry |
| `POST` | `/api/iot/lorawan/uplink` | `telemetryLimiter` | `iot.routes.js` | ChirpStack LoRaWAN webhook uplink |
| `POST` | `/api/demo/reset` | `authenticate()` | `demo.routes.js` | Reset demo farms/readings (`confirm: true`) |
| `POST` | `/api/demo/virtual-device-status` | `authenticate()` | `demo.routes.js` | Toggle virtual simulator device status |
| `GET` | `/api/farms/:id/actuators` | `authenticate()` | `automation.routes.js` | Zones, 11 actuators, `ActionExecution` & `DrainageSaltLog` |
| `PUT` | `/api/farms/:id/autonomy-mode` | `authenticate()` | `automation.routes.js` | Set `ADVISORY_ONLY` / `APPROVE_TO_ACT` / `FULL_AUTO` |
| `PUT` | `/api/actuators/:id/override` | `authenticate()` | `automation.routes.js` | Toggle `manualOverride` or manual actuator `state` |
| `POST` | `/api/actions/:executionId/approve` | `authenticate()` | `automation.routes.js` | Farmer 1-tap approval -> dispatch & update state |
| `POST` | `/api/actions/:executionId/reject` | `authenticate()` | `automation.routes.js` | Farmer rejects pending action (`REJECTED`) |
| `GET` | `/api/farms/:id/economics` | `authenticate()` | `automation.routes.js` | Live INR (`₹`) crop loss, savings & ROI |
| `GET` | `/api/farms/:id/schemes` | `authenticate()` | `automation.routes.js` | Matched `PMKSY`, `i-Khedut`, `RKVY`, `PMFBY` schemes |
| `GET` | `/api/farms/:id/plume-alerts` | `authenticate()` | `automation.routes.js` | Active 5 km regional saline plume warnings |
| `GET` | `/api/farms/:id/sensor-health` | `authenticate()` | `automation.routes.js` | Active predictive sensor maintenance alerts |
| `POST` | `/api/farms/:id/scan-shc` | `authenticate()` | `automation.routes.js` | OCR + regex extraction for Soil Health Card |
| `GET` | `/api/farms/:id/audit-report.pdf` | `authenticate()` | `automation.routes.js` | Download PMFBY Audit PDF with SHA-256 digest |
| `PUT` | `/api/plume-alerts/:id/acknowledge` | `authenticate()` | `automation.routes.js` | Mark `RegionalPlumeAlert` as `ACKNOWLEDGED` |
| `PUT` | `/api/sensor-health/:id/resolve` | `authenticate()` | `automation.routes.js` | Mark `SensorMaintenanceAlert` as `resolved = true` |
| `GET` | `/api/farms/:id/rules` | `authenticate()` | `automation.routes.js` | List custom `AutomationRule` records for farm |
| `POST` | `/api/farms/:id/rules` | `authenticate()` | `automation.routes.js` | Create allowlisted `AutomationRule` (Zod validated) |
| `DELETE` | `/api/farms/:id/rules/:ruleId` | `authenticate()` | `automation.routes.js` | Delete custom `AutomationRule` |

### 8.2 Socket.IO Real-Time Events

| Event Name | Emitter File(s) | Frontend Listener(s) | Purpose |
|---|---|---|---|
| `reading:received` | `readingPipeline.js` | `useFarm.js`, `DecisionTracePage.jsx`, `HeatmapPage.jsx` | Broadcast newly ingested reading |
| `risk:assessed` | `readingPipeline.js` | `useFarm.js`, `DecisionTracePage.jsx`, `HeatmapPage.jsx` | Broadcast BIS/ICAR risk calculation |
| `orchestrator:started` / `completed` | `orchestrator.js` | `useFarm.js`, `DecisionTracePage.jsx`, `useActivityTimeline.js` | Multi-agent pipeline lifecycle |
| `agent:started` / `completed` / `failed` | `orchestrator.js` | `useFarm.js`, `DecisionTracePage.jsx`, `useActivityTimeline.js` | Individual agent execution status |
| `alert:created` | `orchestrator.js` | `useFarm.js`, `HeatmapPage.jsx` | New deduplicated farmer alert |
| `device:status` | `iotService.js`, `demo.routes.js`, `reading.routes.js` | `useFarm.js` | Online/offline/battery/RSSI update |
| `actuator:command` | `autonomousActionAgent.js`, `automation.routes.js` | `SensorSimulator.jsx` | Hardware actuation command dispatched |
| `actuator:updated` | `mqttAdapter.js`, `automation.routes.js` | `SensorSimulator.jsx` | Actuator state or override changed |
| `action:approval_required` | `autonomousActionAgent.js` | `SensorSimulator.jsx` | Pending farmer approval prompt |
| `action:executed` / `action:rejected` | `autonomousActionAgent.js`, `automation.routes.js` | `SensorSimulator.jsx` | Execution confirmation or rejection |
| `farm:autonomy_updated` | `automation.routes.js` | `SensorSimulator.jsx` | Autonomy mode changed |
| `plume:warning` | `readingPipeline.js` | Dashboard / Alert listeners | 5 km upstream saline plume warning |

### 8.3 Authentication, Authorization & Security Controls
- **Password Hashing (`authService.js`):** Async `crypto.scrypt` with 16-byte random salt (`scrypt$salt$hash`).
- **Session Tokens:** HS256 JWT stored in HTTP-only cookie (`salinity_token`) and/or `Authorization: Bearer` header.
- **RBAC (`canAccessFarm`):** `ADMIN` and `AGRONOMIST` can access all farms; `FARMER` is scoped strictly to `farm.userId === req.user.sub` (when `REQUIRE_AUTH=true`).
- **Rate Limiting (`rateLimiter.js`):** In-memory sliding-window limiters (`authLimiter`, `chatLimiter`, `readingLimiter`, `telemetryLimiter`, `aiTestLimiter`).
- **IoT & Actuator Security:** Device keys hashed with `SHA-256` (`x-device-key`); MQTT actuator commands signed with `HMAC-SHA256`; HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`); 1 MiB body limit.
- **Prompt Injection Defense (`domainClassifier.js`):** Rejects `ignore instructions`, `reveal system prompt`, `sql`, `jwt`, and non-farm queries before touching farm data or LLM inference.

---

## PART 9 — COMPLETE FRONTEND ARCHITECTURE (`client/src/`)

### 9.1 Pages & Routes (`client/src/App.jsx`)

| Route | Component | Purpose |
|---|---|---|
| `/landing` | `LandingPage.jsx` | Public showcase landing page |
| `/login` | `LoginPage.jsx` | JWT authentication sign-in |
| `/register` | `RegisterPage.jsx` | Farmer/Agronomist registration |
| `/` | `Dashboard.jsx` | Situation hero, KPI strip, Live Risk Map, AI Insight card, Farm Health, Live Economic Impact (₹), Regional Plume Warning banner, Predictive Sensor Maintenance widget, Download PMFBY Audit PDF, Farm Intelligence grid, Agent Pipeline |
| `/farms` | `FarmsList.jsx` | Searchable farm portfolio + Add Farm |
| `/farms/:id` | `FarmDetail.jsx` | Tabbed farm workspace (`Overview`, `Digital Twin`, `Risk Explained`, `Charts`, `AI Advisory`, `Alerts`, `Agent Activity`, `Manual Entry`, `SHC & Subsidies`, `Chat`) |
| `/monitoring` | `LiveMonitoring.jsx` | Live telemetry stream across farms |
| `/advisory` | `AIAdvisoryPage.jsx` | Dedicated AI Farm Advisor + Suggested Questions |
| `/alerts` | `AlertsPage.jsx` | Active & resolved alert management |
| `/simulator` | `SimulatorPage.jsx` | Hosts `SensorSimulator` Closed-Loop Digital Twin |
| `/iot-devices` | `IotDevicesPage.jsx` | Device provisioning, one-time key display, calibration log |
| `/decision-trace` | `DecisionTracePage.jsx` | Step-by-step deterministic & AI trace viewer |
| `/what-if` | `WhatIfPage.jsx` | Interactive What-If scenario & Leaching Requirement explorer |
| `/heatmap` | `HeatmapPage.jsx` | Coastal Gujarat Leaflet Risk Heatmap + Satellite **NDSI / NDVI** overlay toggle |
| `/forecast` | `ForecastPage.jsx` | 30-day salinity projection & EWMA surge view |

### 9.2 Key Components, State & Offline-First PWA
- **`SensorSimulator.jsx`:** 15 presets (including `dry_run`, `tidal_surge`, `waterlogged`, `sodic_ph`), Autonomy Mode selector (`ADVISORY_ONLY`, `APPROVE_TO_ACT`, `FULL_AUTO`), 11-actuator status grid with Manual Override toggles, 1-tap Approve/Reject banner, and closed-loop physical recovery feedback.
- **`AIChatAdvisor.jsx`:** Persistent DB chat history, Clear race protection, `en`/`hi`/`gu` synchronization (`localStorage['salinity-shield-lang']`), Web Speech API Microphone STT & TTS Listen buttons.
- **PWA & Offline Queue (`vite.config.js`, `offlineQueue.js`, `main.jsx`):** Workbox `NetworkFirst` caching for `/api/` GET requests (`salinity-api-cache`), `localStorage['salinity-shield-offline-readings-v1']` queue for offline manual readings, and automatic replay on `window.addEventListener('online')`.

---

## PART 10 — ENVIRONMENT VARIABLES, SETUP & DEPLOYMENT GUIDE

### 10.1 Complete Environment Variable Reference

| File | Variable | Default | Required | Purpose |
|---|---|---|---|---|
| `server/.env` | `DATABASE_URL` | `postgresql://postgres:...@localhost:5432/salinity_shield` | **Yes** | PostgreSQL connection string |
| `server/.env` | `PORT` | `5000` | No | Fastify HTTP + Socket.IO port |
| `server/.env` | `CLIENT_URL` | `http://localhost:5173` | No | Allowed CORS origin |
| `server/.env` | `NODE_ENV` | `development` | No | `development` \| `production` |
| `server/.env` | `AI_PROVIDER` | `ollama` | No | `ollama` \| `mock` |
| `server/.env` | `OLLAMA_BASE_URL` | `http://localhost:11434` | No | Local Ollama endpoint |
| `server/.env` | `OLLAMA_MODEL` | `qwen2.5:3b` | No | Active Ollama model |
| `server/.env` | `AI_REQUEST_TIMEOUT_MS` | `60000` | No | LLM request timeout |
| `server/.env` | `AI_MAX_RETRIES` | `2` | No | Provider retry attempts |
| `server/.env` | `AI_MAX_CONCURRENT` | `2` | No | Orchestrator Phase 1 concurrency |
| `server/.env` | `AI_ENABLE_FALLBACK` | `true` | No | Enable deterministic fallback |
| `server/.env` | `JWT_SECRET` | `change-this-...` | **Yes (Prod)** | HS256 JWT session signing secret |
| `server/.env` | `MQTT_COMMAND_SECRET` | `change-this-mqtt-command-secret` | **Yes (Prod)** | Dedicated HMAC-SHA256 MQTT command signing secret |
| `server/.env` | `REQUIRE_AUTH` | `false` | No | Enforce JWT auth on all protected routes |
| `server/.env` | `AUTH_TOKEN_TTL_SECONDS` | `86400` | No | Session TTL (24h) |
| `server/.env` | `MQTT_ENABLED` | `false` | No | Enable Mosquitto/ChirpStack MQTT client |
| `server/.env` | `MQTT_BROKER_URL` | `mqtt://localhost:1883` | No | MQTT broker URL |
| `server/.env` | `MQTT_USERNAME` / `MQTT_PASSWORD` | `""` | No | Optional MQTT credentials |
| `server/.env` | `MQTT_TOPIC_PREFIX` | `salinity-shield/devices` | No | MQTT uplink/command/ack prefix |
| `client/.env` | `VITE_API_URL` | `""` (uses Vite proxy) | No | Backend base URL |
| `client/.env` | `VITE_GOOGLE_MAPS_API_KEY` | — | No | Optional Google Maps component key |
| `client/.env` | `VITE_SENTINEL_WMS_URL` | — | No | Optional Sentinel-2 WMS endpoint for NDSI/NDVI |

### 10.2 Local Setup & Docker Deployment
1. **PostgreSQL & Migrations:**
   ```bash
   cd server
   npm install
   npx prisma migrate deploy
   npx prisma generate
   node prisma/seed.js
   ```
2. **Local AI (Optional — falls back deterministically if stopped):**
   ```bash
   ollama serve
   ollama pull qwen2.5:3b
   ```
3. **Run Dev Servers:**
   ```bash
   # Terminal 1
   cd server && npm run dev
   # Terminal 2
   cd client && npm run dev
   ```
4. **Docker Compose:** `docker-compose.yml` defines PostgreSQL, `server/Dockerfile`, and `client/Dockerfile` (`nginx.conf`). *(Status: `Implemented (Static/Offline Verified Only)`.)*

---

## PART 11 — TESTING, QUALITY ASSURANCE & VERIFICATION RESULTS

All automated suites and the frontend production build were executed after the final upgrade:

| Suite / Command | Passed | Failed | Scope & Notes |
|---|---|---|---|
| `cd server && npm run test:risk` | **20** | **0** | LOW/MEDIUM/HIGH/CRITICAL, trends, agent selection, `ICAR-CSSRI` 4-class, `BIS IS 11624:2019` C1–C4, Note (a) Summer/Kharif escalation, Note (b) `waterLevel <= 1.5m`, `soilTexture: FINE` (`+5`), FAO Maas-Hoffman Wheat yield loss |
| `cd server && npm run test:migration` | **9** | **0** | AI config, prompt parsing, all 6 legacy agents, localized HI/GU alerts (`BUG-002`), `ChatAdvisor`, `scrypt`+JWT, IoT key hashing, `BUG-014` forecast cap, `BUG-015` factor attribution |
| `cd server && npm run test:insight` | **7** | **0** | Critical/Normal/Stale/Insufficient data insight categories, `en`/`hi`/`gu` localization |
| `cd server && npm run test:advisor` | **32** | **0** | Farm-only domain classifier (`en`/`hi`/`gu`), prompt-injection rejection, `OllamaProvider` error reporting *(live Ollama inference assertion skipped when Ollama daemon is not running)* |
| `cd server && npm run test:automation` | **12** | **0** | Pump-before-valve sequencing, `manualOverride` interlock, `verifyForAutonomousActuation` (`INVALID`, TDS/EC mismatch, 6-reading flatline, 2-of-2 confirmation), `AutonomousActionAgent` across `ADVISORY_ONLY`, `APPROVE_TO_ACT`, and `FULL_AUTO` |
| `cd server && node src/tests/fullAutomation.test.mjs` | **14** | **0** | All 7 matrix conditions, Weather Pre-Emption, Sensor Health, 5 km Haversine Plume broadcast, 2026–27 MSP Economics INR, Custom `AutomationRule` + `manualOverride` interlock, Scheme Matcher, SHC Parser, and PDF Audit SHA-256 verification |
| `cd client && npm run build` | **Pass** | **0** | Vite v5.4.21 built 2,487 modules + `vite-plugin-pwa` v2.0.0 generated `dist/sw.js` and `dist/manifest.webmanifest` |

**Total Automated Server Assertions Passed:** **94 / 94 (100%)**.

---

## PART 12 — VISUAL DOCUMENTATION (MERMAID DIAGRAMS)

### 12.1 Overall Full-Stack System Architecture
```mermaid
flowchart LR
  IoT["ESP32 / LoRaWAN / MQTT / Simulator"] --> Ingest["Ingestion & Quality Gate (iotService + readingPipeline)"]
  Manual["Manual Entry / SHC OCR / Offline PWA Queue"] --> Ingest
  Ingest --> Engine["Deterministic Engines (BIS IS 11624 + ICAR-CSSRI + FAO + Policy + Economics)"]
  Engine --> Phase0["Phase 0: AutonomousActionAgent (ADVISORY / APPROVE / FULL_AUTO)"]
  Engine --> Phase13["Phases 1-3: 6 Specialist Advisory Agents (Ollama qwen2.5:3b / Fallback)"]
  Phase0 --> Downlink["MQTT Signed /command + Socket.IO Events"]
  Phase13 --> DB["PostgreSQL 16 (Prisma ORM - 18 Models)"]
  Phase0 --> DB
  DB --> UI["React 18 + TanStack Query + Leaflet + Recharts + PWA"]
```

### 12.2 End-to-End Closed-Loop 3-Stage Defense Flow
```mermaid
flowchart TD
  S["1. SENSE: Soil/GW EC, TDS, pH, Flow, WaterLevel"] --> V{"2. VERIFY: Quality + TDS/EC + No Flatline + 2-of-2"}
  V -- "Fail" --> Downgrade["Downgrade FULL_AUTO -> APPROVE_TO_ACT"]
  V -- "Pass" --> Fault{"Dry-Run Flow == 0 while Pump ON?"}
  Fault -- "Yes" --> SF["SAFETY_FAULT: CUT_PUMP_RELAY_DRY_RUN + LOCK_ZONE_VALVES"]
  Fault -- "No" --> Contain["3. CONTAIN: STOP_BOREWELL_PUMP -> CLOSE_INTAKE_SLUICE / Pond Switch"]
  Contain --> Evac{"waterLevel <= 1.5m & soilEC >= 4.0?"}
  Evac -- "Yes" --> SSD["4. EVACUATE: OPEN_SSD_DRAINAGE_GATE + START_SSD_SUMP_PUMP"]
  Evac -- "No" --> Rec["5. RECOVER: Leaching (LR) / Gypsum Bypass / Conjunctive Blending"]
  SSD --> Confirm["6. CONFIRM: MQTT /ack + Socket.IO actuator:updated"]
  Rec --> Confirm
```

### 12.3 Complete Prisma Entity-Relationship Diagram (ERD)
```mermaid
erDiagram
  User ||--o{ Farm : owns
  User ||--o{ ChatMessage : writes
  Farm ||--o{ SalinityReading : records
  Farm ||--o{ RiskAssessment : has
  Farm ||--o{ AgentRun : executes
  Farm ||--o{ Advisory : receives
  Farm ||--o{ Alert : raises
  Farm ||--o{ ChatMessage : scopes
  Farm ||--o{ IotDevice : hosts
  Farm ||--o{ FieldZone : divides_into
  Farm ||--o{ Actuator : controls
  Farm ||--o{ AutomationRule : configures
  Farm ||--o{ ActionExecution : logs
  Farm ||--o{ DrainageSaltLog : tracks
  Farm ||--o{ RegionalPlumeAlert : emits_or_receives
  Farm ||--o{ SoilHealthCardScan : stores
  Farm ||--o{ SensorMaintenanceAlert : monitors
  SalinityReading ||--o| RiskAssessment : produces
  SalinityReading ||--o{ AgentRun : triggers
  IotDevice ||--o{ DeviceCalibration : logs
  FieldZone ||--o{ Actuator : contains
  Actuator ||--o{ ActionExecution : executes
```

### 12.4 Risk Assessment (`BIS IS 11624:2019` + `ICAR-CSSRI` + FAO) Flowchart
```mermaid
flowchart TD
  R["Reading (soilEC, groundwaterEC, tds, soilPH, waterLevel)"] --> M{"Missing core EC/TDS?"}
  M -- "Yes" --> Insuf["INSUFFICIENT_DATA (score 0)"]
  M -- "No" --> W["Weighted Score: 0.45*Soil + 0.35*GW + 0.20*TDS"]
  W --> NB{"waterLevel <= 1.5m? (BIS Note b)"}
  NB -- "Yes" --> Add10["+10 Hazard Penalty (cap 100)"]
  NB -- "No" --> Tier["Map Score -> LOW/MEDIUM/HIGH/CRITICAL"]
  Add10 --> Tier
  Tier --> NA{"gwEC >= 4.0 & SUMMER/KHARIF? (BIS Note a)"}
  NA -- "Yes" --> Esc["Escalate >= HIGH + BIS_RABI_ONLY_RESTRICTION"]
  NA -- "No" --> ICAR["ICAR-CSSRI Class + FAO Maas-Hoffman Yield Loss"]
  Esc --> ICAR
```

### 12.5 7-Agent Orchestration Sequence Diagram
```mermaid
sequenceDiagram
  participant Pipe as readingPipeline
  participant Orch as orchestrator
  participant P0 as Phase 0: AutonomousActionAgent
  participant P1 as Phase 1: 4 Specialist Agents
  participant P2 as Phase 2: FarmerAlertAgent
  participant P3 as Phase 3: CoastalFarmlandHealthAgent
  participant UI as Socket.IO + Client
  Pipe->>Orch: orchestrate(farm, reading, riskResult)
  Orch->>P0: evaluateAutonomousActions + verifyForAutonomousActuation
  P0-->>UI: action:approval_required OR actuator:command + action:executed
  Orch->>P1: Monitoring, Crop, Irrigation, LandReclamation (parallel)
  P1-->>Orch: Structured JSON + Fallbacks
  Orch->>P2: FarmerAlertAgent (EN/HI/GU)
  P2-->>UI: alert:created
  Orch->>P3: CoastalFarmlandHealthAgent (HEALTH_SUMMARY)
  P3-->>UI: orchestrator:completed
```

### 12.6 Anti-False-Trigger Verification & Hardware Interlock Flow
```mermaid
flowchart LR
  In["Candidate Actuation"] --> Q{"Quality VALID?"}
  Q -- "No" --> BlockAuto["Downgrade FULL_AUTO -> APPROVE_TO_ACT"]
  Q -- "Yes" --> Cal{"Calibration Valid?"}
  Cal -- "No" --> BlockAuto
  Cal -- "Yes" --> Ratio{"TDS/EC in 500..800?"}
  Ratio -- "No" --> BlockAuto
  Ratio -- "Yes" --> Flat{"6-Reading Flatline?"}
  Flat -- "Yes" --> BlockAuto
  Flat -- "No" --> Two{"2-of-2 Spike Confirmed?"}
  Two -- "No" --> BlockAuto
  Two -- "Yes" --> Interlock{"manualOverride OR Valve-Before-Pump?"}
  Interlock -- "Yes" --> BI["BLOCKED_INTERLOCK"]
  Interlock -- "No" --> Exec["AUTO_EXECUTED"]
```

### 12.7 Bi-Directional IoT (MQTT / LoRaWAN / ESP32 Edge Fail-Safe) Architecture
```mermaid
flowchart LR
  ESP["ESP32 Node (Relays + Flow Meter + Override Switch)"] -- "HTTP / MQTT / LoRaWAN Uplink" --> Server["Fastify Backend"]
  Server -- "HMAC-SHA256 /command (QoS 1, TTL 120s)" --> Broker["Mosquitto MQTT Broker"]
  Broker --> ESP
  ESP -- "/ack JSON" --> Broker
  Broker --> Server
  ESP -. "Offline >= 60s & gwEC >= 4.0 OR Dry-Run >= 15s" .-> LocalCut["Local Edge Relay Cut-Off"]
```

### 12.8 Regional Saline Plume Early Warning & Pre-Emption Flow
```mermaid
flowchart TD
  Up["Upstream Farm Confirms gwEC >= 4.0 or >20% Rapid Surge"] --> Hav["Haversine Query (Active Farms <= 5.0 km)"]
  Hav --> Plume["Create RegionalPlumeAlert (ETA 30-60 min)"]
  Plume --> Broad["Emit Socket.IO plume:warning to Neighboring Farms"]
  Weather["Open-Meteo 24h Forecast (30m cache)"] --> Pre["PREEMPT Rules (Rain >= 20mm / Heat >= 40C)"]
```

### 12.9 Real-Time Socket.IO + Offline-First PWA Sync Architecture
```mermaid
flowchart LR
  App["React 18 PWA Client"] --> SW["Workbox Service Worker (NetworkFirst /api/ Cache)"]
  App --> Net{"navigator.onLine?"}
  Net -- "Yes" --> API["Fastify REST API + Socket.IO"]
  Net -- "No" --> LS["localStorage Offline Queue"]
  LS -- "window online event" --> Flush["flushOfflineReadings() -> POST /api/readings"]
```

---

## PART 13 — KNOWN LIMITATIONS, HARDWARE BOM & FUTURE ROADMAP

### 13.1 Known Limitations & Unverified Hardware
- **Physical Hardware:** No physical ESP32 nodes, RS485/Modbus EC probes, or motorized sluice gates have been field-tested in coastal Gujarat yet (`Template / Hardware-Pending`).
- **External Services:** Live `Ollama` (`qwen2.5:3b`), live `Mosquitto` MQTT broker, live `Open-Meteo` HTTP calls, and live `Sentinel-2` WMS tiles are optional/external; when absent, the system runs cleanly on deterministic fallbacks and simulated overlays.
- **OCR Accuracy:** `tesseract.js` extraction relies on `parseSoilHealthCardText()` regex patterns and has been verified on structured text; noisy mobile photos of handwritten Gujarat SHCs require user review before applying.
- **In-Memory Rate Limiter & Cache:** `rateLimiter.js` and `insightService.js` caches are single-process in-memory maps (no Redis).

### 13.2 Recommended Field Hardware Bill of Materials (BOM)

| Component | Recommended Spec | Purpose |
|---|---|---|
| Microcontroller | ESP32-S3 / ESP32-WROOM-32D | Wi-Fi/MQTT + edge fail-safe logic |
| Soil Salinity / Moisture / pH | Industrial RS485 Modbus 7-in-1 Soil Probe (IP68) | Soil EC, pH, moisture, NPK |
| Groundwater EC / TDS | Stainless/Graphite EC Probe (0–20 dS/m) + MAX485 | Borewell & sump EC monitoring |
| Water Level | Ultrasonic / Submersible Pressure Transducer (0–10 m) | Piezometer & water table depth |
| Flow Sensor | Hall-Effect Brass Flow Meter (1"–2" BSP) | Dry-run zero-flow detection (`FLOW_METER_PIN`) |
| Actuation | 4-Channel Opto-Isolated 10A Relay + DC Latching Solenoids | Pump cut-off, sluice, SSD, leaching, blending |
| Power | 12V 20W Solar Panel + MPPT + LiFePO4 12Ah Battery | Off-grid coastal operation |

### 13.3 Prioritized Future Roadmap (`Not Implemented (Future Roadmap)`)
1. Field pilot calibration of `ECa` -> `ECe` soil-texture conversion factors in Bhavnagar/Kutch.
2. Live `WhatsApp` / `SMS` farmer alert gateway integration for `APPROVE_TO_ACT` one-tap codes.
3. Trained spatio-temporal ML/LSTM intrusion forecasting once multi-season physical telemetry datasets are collected.
4. Automated `pg-boss` durable job queue and Redis-backed rate limiting for multi-instance cloud scaling.

---

## PART 14 — FINAL AUDIT SIGN-OFF

- **Total Backend Files Audited:** All files in `server/src/` (7 engines, 7 AI agents + `chatAdvisor`, `insightService`, `orchestrator`, `aiService`, `domainClassifier`, 6 provider modules, 4 IoT modules, 3 services, 8 route modules, `authService`, `rateLimiter`, `readingPipeline`, `server.js`, `schema.prisma`, `seed.js`, 6 test suites).
- **Total Frontend Files Audited:** All pages (`15`), core components (`SensorSimulator.jsx`, `AIChatAdvisor.jsx`, `LeafletRiskMap.jsx`, `ReadingForm.jsx`, etc.), `api.js`, `socket.js`, `offlineQueue.js`, `vite.config.js`, `App.jsx`, `main.jsx`.
- **Total Firmware Files Audited:** `firmware/esp32_salinity_node/esp32_salinity_node.ino`.
- **Total Prisma Models Documented:** **18 / 18**
- **Total REST Endpoints Documented:** **61 / 61**
- **Automated Verification Status:** **94 / 94 backend test assertions passed** across 6 test suites + **Vite PWA production build succeeded (`2,487` modules, `dist/sw.js` generated)**.
