# SALINITY SHIELD AI — DEFINITIVE PROJECT DOCUMENTATION

**Project Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor for Gujarat  
**Authority:** Verified line-by-line from the live repository (`server/`, `client/`, `firmware/`, `server/prisma/`, root configuration, and test suites)  
**Agronomic & Policy Standards:** `BIS IS 11624:2019` · `ICAR-CSSRI` · `FAO` Maas-Hoffman Crop Salt Tolerance · GoI 2026–27 MSP

---

## Verification Status Legend

Every subsystem, module, and capability in this document is explicitly tagged with one of four verification statuses:

- `Implemented & Verified (Test Passed)` — Implemented in live source code and directly verified by passing automated test suites or production build in this repository.
- `Implemented (Static/Offline Verified Only)` — Implemented in live source code; external live network/hardware/service dependencies (e.g., live Ollama daemon, live Mosquitto broker, live Open-Meteo HTTP call, live Sentinel-2 WMS, live browser STT/TTS) are optional and degrade gracefully offline.
- `Template / Hardware-Pending` — Firmware/hardware integration template present in repository; physical field hardware (ESP32, RS485/Modbus probes, relays, solenoids) is not yet field-validated.
- `Not Implemented (Future Roadmap)` — Not present in the current codebase (e.g., trained ML/deep learning models, live WhatsApp/SMS gateway, live field deployment).

---

## PART 1 — EXECUTIVE OVERVIEW, ARCHITECTURE PHILOSOPHY & COMPLETE REPOSITORY MAP

### 1.1 Project Identity & Architectural Philosophy
Coastal agricultural belts of Gujarat (Bhavnagar, Jamnagar, Kutch) face acute **saline groundwater ingress**, **tidal canal salinity surges**, **shallow saline water tables**, and **soil sodicity/salinity**. Passive monitoring dashboards only report damage after crop stress occurs.

**Salinity Shield AI** implements **Deterministic Agronomic Truth + Closed-Loop Autonomous Control + Local LLM Explanation**:
1. **Deterministic Truth Principle:** All risk scoring, Indian government standards (`BIS IS 11624:2019`, `ICAR-CSSRI`), FAO Maas-Hoffman yield loss, leaching requirements, conjunctive blending ratios, 2026–27 MSP INR (`₹`) economics, subsidy matching, and hardware allowlists/interlocks execute deterministically in `server/src/engine/`. The LLM never computes math or raw hardware commands.
2. **Closed-Loop 3-Stage Defense:** Telemetry passes anti-false-trigger verification and immediately triggers Phase 0 priority actuation (`SAFETY_FAULT` -> `CONTAIN` -> `EVACUATE` -> `RECOVER` -> `PREEMPT`) under farmer-selected autonomy (`ADVISORY_ONLY`, `APPROVE_TO_ACT`, `FULL_AUTO`).
3. **Local Open-Source AI & Multilingual Accessibility:** Uses local `Ollama` (`qwen2.5:3b` default) with Zod schema validation, 1-shot JSON repair, deterministic localized fallbacks (`en`, `hi`, `gu`), and Web Speech API voice input/output.

### 1.2 Complete Technology Stack Inventory

| Layer | Technology / Package | Exact Version / Spec | Verification Status |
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
| **AI / LLM Runtime** | `OllamaProvider` / `MockAIProvider` | Default `qwen2.5:3b` (`http://localhost:11434`) | `Implemented & Verified (Test Passed)` *(Mock verified; live Ollama optional)* |
| **OCR & PDF Generation** | `tesseract.js` + `pdfkit` | `^7.0.0` / `^0.15.0` (`server/package.json`) | `Implemented & Verified (Test Passed)` *(PDF & regex verified)* |
| **IoT & Hardware** | `mqtt` + HTTP + ChirpStack LoRaWAN + ESP32 `.ino` | `mqtt ^5.16.1` | `Template / Hardware-Pending` |
| **DevOps / Containers** | Dockerfiles + `docker-compose.yml` + `nginx.conf` | `client/Dockerfile`, `server/Dockerfile` | `Implemented (Static/Offline Verified Only)` |

### 1.3 Complete Repository Directory Tree

- **Root:** `.gitignore`, `package.json`, `package-lock.json`, `docker-compose.yml`, `install.bat`, `run.bat`, `README.md`, `SALINITY_SHIELD_AI_DEFINITIVE_PROJECT_DOCUMENTATION.md`, plus historical audit/report `.md` files and `PROJECT_DOCUMENTATION/01..13/*`.
- **`firmware/` (2 files):**
  - `firmware/esp32_salinity_node/esp32_salinity_node.ino` — ESP32/ESP32-S3 telemetry, 12-slot offline ring buffer, 60s offline salinity fail-safe, 15s dry-run cut-off, MQTT `/command` + `/ack` template.
  - `firmware/esp32_salinity_node/README.md` — ESP32 node wiring, pinout, and setup instructions.
- **`server/` (`server/src/` = 62 files + Prisma/scripts/Docker):**
  - `server/.env.example`, `server/Dockerfile`, `server/package.json`, `server/package-lock.json`
  - `server/backups/` — `backup.log` and `.dump` snapshots.
  - `server/scripts/` — `backup-db.mjs`, `restore-db.mjs`.
  - `server/prisma/` — `schema.prisma` (**18 models**), `seed.js` (**4 Gujarat farms**), `migrations/` (4 SQL migrations: `20261128000001`, `20261128000002`, `20261220000001`, `20261220000002`).
  - `server/src/server.js` — Fastify + Socket.IO entrypoint, CORS, security headers, route registration.
  - `server/src/config/env.js` — Environment config & startup validation.
  - `server/src/db/client.js` — Shared `PrismaClient` singleton.
  - `server/src/auth/authService.js` — Async `scrypt` hashing, HS256 JWT, `authenticate()`, `canAccessFarm()`.
  - `server/src/security/rateLimiter.js` — In-memory sliding-window rate limiter.
  - `server/src/validation/schemas.js` — Zod schemas for farms, readings, chat.
  - `server/src/pipeline/readingPipeline.js` — Persistence, `INVALID` gating, simulator isolation, `DrainageSaltLog`, 5 km Haversine `RegionalPlumeAlert`, `SensorMaintenanceAlert`, async orchestration trigger.
  - `server/src/engine/` (7 files) — `riskEngine.js`, `riskExplainer.js`, `actionPolicyEngine.js`, `forecastEngine.js`, `whatIfEngine.js`, `economicsEngine.js`, `schemeMatcherEngine.js`.
  - `server/src/ai/` — `aiService.js`, `domainClassifier.js`, `insightService.js`, `orchestrator.js`; `agents/` (`autonomousActionAgent.js`, `monitoringAgent.js`, `cropAdvisoryAgent.js`, `irrigationAgent.js`, `landReclamationAgent.js`, `farmerAlertAgent.js`, `coastalFarmlandHealthAgent.js`, `chatAdvisor.js`); `prompts/` (`monitoringPrompt.js`, `cropAdvisoryPrompt.js`, `irrigationPrompt.js`, `reclamationPrompt.js`, `farmerAlertPrompt.js`); `providers/` (`AIProvider.js`, `OllamaProvider.js`, `MockAIProvider.js`, `aiConfig.js`, `modelRegistry.js`, `providerFactory.js`).
  - `server/src/iot/` (4 files) — `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `sensorRegistry.js`.
  - `server/src/services/` (3 files) — `weatherService.js`, `shcScannerService.js`, `auditReportService.js`.
  - `server/src/ml/` (1 file) — `mlPipeline.js` (chronological dataset, leakage-free 70/15/15 split, baseline OLS + quantile classifier, MAE/RMSE/R²/F1/Confusion Matrix, versioning & rollback).
  - `server/src/knowledge/` (1 file) — `agriKnowledgeBase.js` (5 cited BIS/ICAR-CSSRI/FAO/USDA records with `expertReviewRequired` flags).
  - `server/src/routes/` (8 files) — `auth.routes.js`, `farm.routes.js`, `reading.routes.js`, `analytics.routes.js`, `chat.routes.js`, `iot.routes.js`, `demo.routes.js`, `automation.routes.js`.
  - `server/src/tests/` (8 files) — `riskEngine.test.js`, `migrationRegression.test.mjs`, `insightService.test.mjs`, `chatAdvisorDomain.test.mjs`, `automation.test.mjs`, `fullAutomation.test.mjs`, `mlAndSupervisor.test.mjs`, `aiProviderTest.mjs`.
- **`client/` (`client/src/` = 49 files + Docker/Vite/Tailwind):**
  - `client/.env.example`, `client/Dockerfile`, `client/nginx.conf`, `client/index.html`, `client/package.json`, `client/postcss.config.js`, `client/tailwind.config.js`, `client/vite.config.js`.
  - `client/src/App.jsx`, `client/src/main.jsx`, `client/src/index.css`.
  - `client/src/context/AuthContext.jsx`, `client/src/hooks/` (`useFarm.js`, `useActivityTimeline.js`, `useLanding.js`).
  - `client/src/lib/` (`api.js`, `demoData.js`, `socket.js`, `utils.js`), `client/src/utils/offlineQueue.js`.
  - `client/src/components/` (`ActivityTimeline.jsx`, `AddFarmModal.jsx`, `AIChatAdvisor.jsx`, `ExplainableRiskScore.jsx`, `GoogleRiskMap.jsx`, `LeafletRiskMap.jsx`, `ReadingForm.jsx`, `SensorSimulator.jsx`, `charts/SalinityCharts.jsx`, `landing/*`, `ui/*`).
  - `client/src/pages/` (15 pages: `Dashboard.jsx`, `FarmsList.jsx`, `FarmDetail.jsx`, `LiveMonitoring.jsx`, `AlertsPage.jsx`, `SimulatorPage.jsx`, `IotDevicesPage.jsx`, `AIAdvisoryPage.jsx`, `DecisionTracePage.jsx`, `WhatIfPage.jsx`, `HeatmapPage.jsx`, `ForecastPage.jsx`, `LandingPage.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`).

---

## PART 2 — END-TO-END SYSTEM ARCHITECTURE & DATA FLOWS

### 2.1 Five-Layer Architecture Breakdown
1. **Ingestion, Validation & Anti-False-Trigger Verification Layer (`iotService.js`, `readingPipeline.js`, `schemas.js`):** Accepts HTTP telemetry, MQTT uplinks, ChirpStack LoRaWAN webhooks, manual entries, simulator ticks, and SHC OCR scans. Deduplicates offline retries, enforces `SENSOR_REGISTRY` bounds, isolates `SIMULATOR` data from physical `SENSOR` history, and gates `FULL_AUTO` actuation via `verifyForAutonomousActuation()`.
2. **Deterministic Agronomic, Policy & Economic Layer (`server/src/engine/`):** Computes `BIS IS 11624:2019` water class, `ICAR-CSSRI` soil class, FAO Maas-Hoffman yield loss, explainable score attribution, 3-Stage Defense + 7-Condition Matrix + `AutomationRule` proposals, timestamp-delta + EWMA forecasts, What-If scenarios, 2026–27 MSP INR economics, and government scheme eligibility.
3. **Priority Autonomous Actuation (Phase 0) & Multi-Agent Advisory (Phases 1–3) (`orchestrator.js`):**
   - **Phase 0:** Loads `actuators`, `recentReadings`, `deviceCalibration`, `weatherContext` (Open-Meteo), and enabled `AutomationRule` rows; runs `evaluateAutonomousActions()` -> `verifyForAutonomousActuation()` -> `AutonomousActionAgent`.
   - **Phases 1–3:** Runs `MonitoringAgent`, `CropAdvisoryAgent`, `IrrigationAgent`, `LandReclamationAgent` (`AI_MAX_CONCURRENT=2`), followed by `FarmerAlertAgent` (Phase 2) and `CoastalFarmlandHealthAgent` (Phase 3).
4. **Real-Time Event Bus & Persistence Layer (`server.js`, `schema.prisma`):** Persists all records across **18 Prisma models** in PostgreSQL 16 and emits **18** Socket.IO events.
5. **Frontend SPA, Closed-Loop Digital Twin & Offline-First PWA Layer (`client/src/`):** React 18 + TanStack Query + Leaflet + Recharts + `vite-plugin-pwa` (Workbox `NetworkFirst` `/api/` cache + `offlineQueue.js` automatic online replay).

### 2.2 Step-by-Step Reading Lifecycle
1. Reading enters `processReading()` -> saved to `SalinityReading` -> `reading:received` emitted. `INVALID` readings stop here.
2. `calculateRisk()` computes `riskScore`, `riskLevel`, `trend`, `soilClassICAR`, `waterClassBIS`, `bisFlags`, `estimatedYieldLossPercent` -> saved to `RiskAssessment` -> `risk:assessed` emitted.
3. If `sumpEC` & `drainedVolumeLiters` are present, `DrainageSaltLog` records `saltRemovedKg`.
4. `checkAndBroadcastPlumeAlerts()` runs Haversine `<= 5.0 km` query on `gwEC >= 4.0` or `>20%` rapid worsening -> creates `RegionalPlumeAlert` -> emits `plume:warning`.
5. `evaluateSensorHealth()` checks battery, RSSI, TDS/EC drift, flatline, and calibration -> creates `SensorMaintenanceAlert`.
6. `setImmediate(() => orchestrate(...))` executes **Phase 0** (`AutonomousActionAgent`) and **Phases 1–3** specialist agents.

---

## PART 3 — INDIAN GOVERNMENT STANDARDS & AGRONOMIC REFERENCE

### 3.1 ICAR-CSSRI 4-Class Soil Classification (`server/src/engine/riskEngine.js` lines 57–73)
`classifySoilICAR(soilEC, soilPH = 7.0, esp)`:

| ICAR Class | Condition | Deterministic Reclamation Rule |
|---|---|---|
| `NORMAL` | `soilEC < 4.0`, `soilPH < 8.5`, `(esp < 15 or unset)` | Routine monitoring; no amendment required. |
| `SALINE` | `soilEC >= 4.0`, `soilPH < 8.5`, `(esp < 15 or unset)` | Freshwater leaching (`LR`) + sub-surface drainage (never gypsum alone). |
| `SODIC` | `soilEC < 4.0`, (`soilPH >= 8.5` OR `esp >= 15`) | Gypsum bypass (`GYPSUM_BYPASS_VALVE`) + FYM + organic mulch. |
| `SALINE_SODIC` | `soilEC >= 4.0`, (`soilPH >= 8.5` OR `esp >= 15`) | Combined gypsum + freshwater leaching + sub-surface drainage. |

### 3.2 BIS IS 11624:2019 Irrigation Water Quality (`server/src/engine/riskEngine.js` lines 76–85, 247–288)
- **`classifyWaterBIS(groundwaterEC)`:** `C1_LOW` (`<= 0.25`), `C2_MEDIUM` (`<= 0.75`), `C3_HIGH` (`<= 2.25`), `C4_VERY_HIGH` (`> 2.25` dS/m).
- **Note (a) Seasonal Cap (`gwEC >= 4.0 dS/m`):** Pushes `BIS_RABI_ONLY_RESTRICTION`; if `season` is `SUMMER` or `KHARIF`, escalates `riskLevel` to at least `HIGH`.
- **Note (b) Shallow Water Table (`waterLevel <= 1.5 m`):** Pushes `BIS_SHALLOW_WATER_TABLE_PENALTY` and adds `+10` to `riskScore` (clamped to `100`).
- **Fine-Textured Clay Soil (`soilTexture === 'FINE'`):** When `gwEC > 2.25` or `rsc > 2.5`, pushes `BIS_FINE_TEXTURE_TIGHTENED_LIMIT` and adds `+5` to `riskScore` (clamped to `100`).
- **Water Chemistry & TDS/EC:** `sar > 10` (`HIGH_SAR`), `rsc > 2.5` (`UNSUITABLE_ALKALI_RSC`), `1.25 <= rsc <= 2.5` (`MARGINAL_RSC`), `chloride > 350` (`SEVERE_CHLORIDE_TOXICITY`), `75 < chloride <= 350` (`CHLORIDE_TOXICITY`), `TDS/EC` ratio `[500, 800]` (`iotService.js`).

### 3.3 FAO Maas-Hoffman Crop Yield-Loss Table (`server/src/engine/riskEngine.js` lines 44–54, 93–101)
$$\text{Yield Loss (\%)} = \begin{cases} 0, & EC_e \le EC_t \\ \min\left(100,\ (EC_e - EC_t) \times s\right), & EC_e > EC_t \end{cases}$$

| Crop | $EC_t$ (dS/m) | Slope $s$ (% per dS/m) |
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

## PART 4 — COMPLETE ALGORITHMS & MATHEMATICAL FORMULAS (`server/src/engine/`)

1. **`riskEngine.js`:**
   $$\text{riskScore} = \min\left(100,\ \text{round}(0.45 S_{\text{soilEC}} + 0.35 S_{\text{gwEC}} + 0.20 S_{\text{tds}}) + \Delta_{\text{waterTable}} + \Delta_{\text{fineTexture}}\right)$$
   where $\Delta_{\text{waterTable}} = 10$ (`waterLevel <= 1.5 m`) and $\Delta_{\text{fineTexture}} = 5$ (`soilTexture === 'FINE'` and `gwEC > 2.25` or `rsc > 2.5`).
   - Tiers: `<25` `LOW`, `25–49` `MEDIUM`, `50–74` `HIGH`, `>=75` `CRITICAL`.
   - Trend: `>=+20%` `RAPIDLY_WORSENING`, `>=+5%` `WORSENING`, `<=-5%` `IMPROVING`, else `STABLE`.
2. **`riskExplainer.js`:** Additive `soilContrib`, `gwContrib`, `tdsContrib` summing to weighted EC score; active `BIS_SHALLOW_WATER_TABLE_PENALTY` (`+10`) and `BIS_FINE_TEXTURE_TIGHTENED_LIMIT` (`+5`) flags are included as additive factors (`bisPenaltyTotal`) so the breakdown reconciles with `riskScore`; `Salinity Trend` and `Soil pH` are flagged `isQualitativeModifier: true` (`contribution: 0`).
3. **`actionPolicyEngine.js` (3-Stage Defense + 7-Condition Matrix + Custom `AutomationRule`):**
   - **Cond. 7 (`SAFETY_FAULT`, P0):** `flowRateLpm === 0` or `linePressureBar < 0.2` while pump `ON` -> `CUT_PUMP_RELAY_DRY_RUN` + `LOCK_ZONE_VALVES`.
   - **Cond. 1 (`CONTAIN`, P1):** `gwEC >= 4.0` (or `>= 2.25` in `KHARIF`/`SUMMER`) or `CRITICAL` -> `STOP_BOREWELL_PUMP` -> `CLOSE_INTAKE_SLUICE_VALVE`.
   - **Cond. 2 (`CONTAIN`, P2):** `>20%` `gwEC` surge over 15-min baseline -> `CLOSE_COASTAL_EDGE_VALVES` -> `SWITCH_INTAKE_TO_FRESHWATER_POND`.
   - **Cond. 4 (`EVACUATE`, P3):** `soilEC >= 4.0 && waterLevel <= 1.5` -> `OPEN_SSD_DRAINAGE_GATE` -> `START_SSD_SUMP_PUMP`; $\text{saltRemovedKg} = \frac{EC_{\text{sump}} \times 0.64 \times V_{\text{drained}}}{1000}$.
   - **Cond. 3 (`RECOVER`, P4):** `soilEC >= 4.0 && soilPH < 8.5 && waterLevel > 1.5` -> `OPEN_FRESHWATER_LEACHING_VALVE`, $LR = \text{clamp}\left(\frac{EC_{\text{pond}}}{5 EC_{\text{soil}} - EC_{\text{pond}}},\ 0.05,\ 0.50\right)$.
   - **Cond. 5 (`RECOVER`, P5):** `soilPH >= 8.5 || rsc > 2.5` -> `ENGAGE_GYPSUM_BYPASS_VALVE`.
   - **Cond. 6 (`RECOVER`, P6):** `moisture < 30 && pondLevelPercent <= 25 && 2.0 <= gwEC <= 4.0` -> `SET_BLENDING_MIXER_VALVE`, $f_{\text{fresh}} = \text{clamp}\left(\frac{EC_{\text{gw}} - 1.5}{EC_{\text{gw}} - EC_{\text{pond}}},\ 0.10,\ 0.90\right)$.
   - **Pre-Emption (`PREEMPT`, P7):** `rainMm12h >= 20` -> `PAUSE_SCHEDULED_LEACHING` + `OPEN_RAINWATER_INLET_GATE`; `highTideSurge` -> `PRECLOSE_INTAKE_SLUICE_VALVE`; `maxTempC >= 40` -> `TRIGGER_COOLING_FLUSH`.
   - **Custom `AutomationRule` (P6):** Evaluates enabled rules across `consecutiveRequired` (`1..5`) readings; strictly enforced by `manualOverride` and pump-before-valve interlocks.
4. **`forecastEngine.js`:** Timestamp-delta OLS ($x_i = (t_i - t_0)/86400000$) when `rawDaySpan >= 1`, `BUG-014` burst cap for sub-day data, and EWMA ($\alpha = 0.35$) surge detection (`>= 20%`).
5. **`whatIfEngine.js`:** Scenarios `IMPROVE_IRRIGATION`, `SWITCH_CROP`, `IMPROVE_DRAINAGE`, `COMBINED` + `LR` + `icarReclamationMethod`.
6. **`economicsEngine.js` (Official 2026–27 GoI MSP Table):**

| Crop | 2026–27 MSP (₹/quintal) | Avg Yield (q/ha) |
|---|---|---|
| Groundnut | `₹7,517` | `22` |
| Cotton | `₹8,267` | `24` |
| Wheat | `₹2,585` | `38` |
| Pearl Millet / Bajra | `₹2,900` | `24` |
| Mustard | `₹6,200` | `18` |
| Rice | `₹2,441` | `40` |
| Barley | `₹2,150` | `32` |
| Date Palm | `₹8,500` *(mandi ref)* | `65` |

7. **`schemeMatcherEngine.js`:** Matches `PMKSY` (`55%/45%`), `Gujarat i-Khedut` (`50%–75%`), `RKVY` (`50% up to ₹60,000/ha`), and `PMFBY` (`2% Kharif / 1.5% Rabi`).

---

## PART 5 — LARGE LANGUAGE MODELS, PROMPTS, MULTILINGUAL & MULTI-AGENT SYSTEM (`server/src/ai/`)

- **Provider Abstraction:** `AIProvider.js`, `OllamaProvider.js` (`UNREACHABLE`, `MODEL_NOT_FOUND`, `TIMEOUT`, `INVALID_JSON`), `MockAIProvider.js`, `providerFactory.js`, `aiConfig.js`, `modelRegistry.js` (`qwen2.5:3b`, `qwen2.5:7b`, `gemma3:4b`, `llama3.2:3b`).
- **Zod Validation & Repair (`aiService.js`):** Every agent output validated against `AGENT_OUTPUT_SCHEMAS`; 1 automatic JSON repair retry; deterministic localized (`en`, `hi`, `gu`) fallback via `generateFallback()`.
- **7 Agents + 2 Services:**
  - **Phase 0:** `AutonomousActionAgent` (`ADVISORY_ONLY`, `APPROVE_TO_ACT`, verification-gated `FULL_AUTO`).
  - **Phase 1:** `MonitoringAgent`, `CropAdvisoryAgent`, `IrrigationAgent`, `LandReclamationAgent`.
  - **Phase 2:** `FarmerAlertAgent` (EN/HI/GU + 15-min deduplicated `Alert`).
  - **Phase 3:** `CoastalFarmlandHealthAgent` (`HEALTH_SUMMARY`).
  - **Services:** `ChatAdvisor` (`domainClassifier.js` prompt-injection & farm-only guard + multi-turn history + clear race guard) and `InsightService` (6-category priority card + 5-min cache).
- **Multilingual & Voice-First:** `localStorage['salinity-shield-lang']` + `advisory-language-change` sync; Web Speech API `SpeechRecognition` (`gu-IN`/`hi-IN`/`en-IN`) + `SpeechSynthesis`.

---

## PART 6 — IOT, SENSOR INTELLIGENCE, BI-DIRECTIONAL CONTROL & FIRMWARE

- **Ingestion:** `POST /api/iot/telemetry` (`x-device-key` SHA-256), `POST /api/iot/lorawan/uplink` (`lorawanAdapter.js`), `mqttAdapter.js`, `POST /api/readings`; `sensorRegistry.js` bounds (`soilEC 0–50`, `gwEC 0–50`, `tds 0–50000`, `soilPH 3–11`, `moisture 0–100`, `waterLevel 0–50`).
- **Anti-False-Trigger (`verifyForAutonomousActuation`, `iotService.js`):** Rejects non-`VALID` quality, `FAIL`/expired calibration, `TDS/EC` outside `[500, 800]`, 6-reading flatline, and unconfirmed single spikes (`2-of-2` required).
- **Bi-Directional MQTT (`mqttAdapter.js`):** Signed with dedicated `MQTT_COMMAND_SECRET` (HMAC-SHA256, QoS 1, `ttlSeconds: 120`) on `${topicPrefix}/${deviceId}/command`; `/ack` updates `Actuator.state`, `lastAckAt`, `ActionExecution.confirmedAt`, and emits `actuator:updated`.
- **Predictive Maintenance (`evaluateSensorHealth`, `iotService.js`):** Battery `<20%`, RSSI `<-105 dBm`, `TDS/EC` drift, flatline, calibration due `<= 7 days` -> `SensorMaintenanceAlert`.
- **ESP32 Firmware (`esp32_salinity_node.ino`, `Template / Hardware-Pending`):** `PUMP_RELAY_PIN=26`, `INTAKE_VALVE_PIN=27`, `SSD_SUMP_RELAY_PIN=25`, `FLOW_METER_PIN=34`, `MANUAL_OVERRIDE_SW_PIN=35`; 12-slot ring buffer; 60s offline high-salinity cut-off; 15s dry-run cut-off; `onMqttCommand()` stub.

---

## PART 7 — COMPLETE DATABASE SCHEMA & DATA MODEL (`server/prisma/schema.prisma` & `seed.js`)

### 7.1 All 18 Prisma Models
1. **`User`**: `id`, `name`, `email` (unique), `passwordHash?`, `role` (`FARMER`), `preferredLanguage` (`en`), `createdAt`, `updatedAt`.
2. **`Farm`**: `id`, `userId?`, `farmName`, `farmerName`, `district`, `location`, `landArea`, `currentCrop`, `soilType`, `irrigationSource`, `latitude`, `longitude`, `autonomyMode` (`ADVISORY_ONLY`), `soilTexture` (`MODERATE`), `season` (`RABI`), `pondCapacityLiters` (`50000`), `pondLevelPercent` (`65`), `pondEC` (`0.8`), `archivedAt?`, `createdAt`, `updatedAt`.
3. **`SalinityReading`**: `id`, `farmId`, `deviceId?`, `timestamp`, `ingestedAt`, `soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source` (`MANUAL`), `qualityStatus` (`VALID`), `validationFlags?`, `calibrationRef?`, `sequenceNumber?`, `messageId?`, `isTdsDerived` (`false`), `rawPayload?`, `zoneId?`, `flowRateLpm?`, `pumpCurrentAmps?`, `linePressureBar?`, `nitrogen?`, `phosphorus?`, `potassium?`, `sar?`, `rsc?`, `chloride?`, `sumpWaterLevelM?`, `sumpEC?`, `drainedVolumeLiters?`, `createdAt`.
4. **`RiskAssessment`**: `id`, `farmId`, `readingId` (unique), `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `severity`, `reasoningSummary`, `createdAt`.
5. **`AgentRun`**: `id`, `farmId`, `readingId`, `agentName`, `triggerReason`, `status`, `inputSummary`, `outputSummary?`, `createdAt`.
6. **`Advisory`**: `id`, `farmId`, `riskAssessmentId?`, `type`, `language` (`en`), `content`, `createdAt`.
7. **`Alert`**: `id`, `farmId`, `severity`, `title`, `message`, `status` (`ACTIVE`), `createdAt`, `resolvedAt?`.
8. **`ChatMessage`**: `id`, `farmId`, `userId?`, `role`, `content`, `language`, `provider?`, `model?`, `isFallback` (`false`), `createdAt`.
9. **`IotDevice`**: `id`, `deviceId` (unique), `farmId`, `name`, `deviceType`, `protocol`, `sensorType`, `supportedSensors?`, `firmwareVersion?`, `calibrationMeta?`, `apiKeyHash`, `status` (`PENDING`), `batteryLevel?`, `signalRssi?`, `failureCount` (`0`), `lastHeartbeatAt?`, `lastSeenAt?`, `createdAt`, `updatedAt`.
10. **`DeviceCalibration`**: `id`, `deviceId`, `sensorField`, `calibratedAt`, `method`, `referenceStandard`, `result`, `nextReviewAt?`, `operatorName`, `notes?`, `createdAt`.
11. **`FieldZone`**: `id`, `farmId`, `name`, `zoneType`, `areaHectares?`, `cropMinMoisture` (`30`), `createdAt`.
12. **`Actuator`**: `id`, `farmId`, `zoneId?`, `name`, `type` (11 types), `state`, `blendRatioFresh?`, `manualOverride` (`false`), `deviceId?`, `lastAckAt?`, `updatedAt`.
13. **`AutomationRule`**: `id`, `farmId`, `name`, `enabled` (`true`), `metric`, `operator`, `threshold`, `consecutiveRequired` (`2`), `actionCommand`, `createdAt`.
14. **`ActionExecution`**: `id`, `farmId`, `actuatorId`, `triggerReadingId?`, `agentRunId?`, `defenseStage?`, `command`, `reason`, `approvalStatus`, `commandPayload` (`Json`), `sentAt?`, `confirmedAt?`, `createdAt`.
15. **`DrainageSaltLog`**: `id`, `farmId`, `sumpEC`, `drainedVolumeLiters`, `saltRemovedKg`, `recordedAt`.
16. **`RegionalPlumeAlert`**: `id`, `sourceFarmId`, `targetFarmId`, `distanceKm`, `sourceECiw`, `etaMinutes`, `status` (`ACTIVE`), `createdAt`.
17. **`SoilHealthCardScan`**: `id`, `farmId`, `rawOcrText`, `extractedJson` (`Json`), `confidence`, `appliedToFarm` (`false`), `createdAt`.
18. **`SensorMaintenanceAlert`**: `id`, `farmId`, `deviceId`, `issueType`, `severity`, `checklist` (`Json`), `resolved` (`false`), `createdAt`.

### 7.2 Seed Script (`server/prisma/seed.js`) & ML Readiness
- Seeds **4 Gujarat farms**: `Coastal Farm — Bhavnagar A` (`21.7645, 72.1519`), `Delta Farm — Jamnagar B` (`22.4707, 70.0577`), `Rann Farm — Kutch C` (`22.8329, 69.3534`), and `Bhavnagar Inland Neighbor — D` (`21.7820, 72.1680`, ~2.5 km from Bhavnagar A), each with 3 `FieldZone`s, 11 `Actuator`s, and 30 days of `SIMULATOR` readings.
- **ML Readiness:** Deterministic rules, OLS+EWMA, prompted Ollama LLM, and Tesseract.js OCR are implemented; supervised ML/DL training is `Not Implemented (Future Roadmap)`.

---

## PART 8 — COMPLETE BACKEND API, SERVICES & REAL-TIME EVENT REFERENCE

### 8.1 Complete REST API Endpoint Inventory (63 Endpoints)

| # | Method | Path | Auth / Guard | Source File | Purpose |
|---|---|---|---|---|---|
| 1 | `GET` | `/api/health` | Public | `server.js` | Server, DB, AI provider & auth status |
| 2 | `GET` | `/api/ai/health` | Public | `server.js` | Active AI provider metadata & health |
| 3 | `GET` | `/api/ai/test` | `aiTestLimiter` | `server.js` | Live diagnostic inference test |
| 4 | `POST` | `/api/auth/register` | `authLimiter` | `auth.routes.js` | Register user (`scrypt` + JWT cookie) |
| 5 | `POST` | `/api/auth/login` | `authLimiter` | `auth.routes.js` | Login user (`scrypt` verify + JWT cookie) |
| 6 | `POST` | `/api/auth/logout` | Public | `auth.routes.js` | Clear auth cookie |
| 7 | `GET` | `/api/auth/me` | `authenticate({ strict: true })` | `auth.routes.js` | Return current authenticated user |
| 8 | `GET` | `/api/farms` | `authenticate()` | `farm.routes.js` | List farms (scoped by `FARMER` role) |
| 9 | `GET` | `/api/alerts` | `authenticate()` | `farm.routes.js` | List active alerts across authorized farms |
| 10 | `GET` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Farm detail with readings, risks, alerts, runs |
| 11 | `POST` | `/api/farms` | `authenticate()` | `farm.routes.js` | Create farm (`farmSchema` Zod) |
| 12 | `PUT` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Update farm metadata |
| 13 | `DELETE` | `/api/farms/:id` | `authenticate()` | `farm.routes.js` | Archive or delete farm |
| 14 | `GET` | `/api/farms/:id/readings` | `authenticate()` | `farm.routes.js` | Chronological readings |
| 15 | `GET` | `/api/farms/:id/health-summary` | `authenticate()` | `farm.routes.js` | Latest `HEALTH_SUMMARY` advisory |
| 16 | `GET` | `/api/farms/:id/advisories` | `authenticate()` | `farm.routes.js` | Farm advisory history |
| 17 | `GET` | `/api/farms/:id/alerts` | `authenticate()` | `farm.routes.js` | Farm-specific alerts |
| 18 | `PUT` | `/api/alerts/:id/resolve` | `authenticate()` | `farm.routes.js` | Resolve alert (`RESOLVED`) |
| 19 | `GET` | `/api/farms/:id/agent-runs` | `authenticate()` | `farm.routes.js` | Agent execution audit log |
| 20 | `POST` | `/api/readings` | `authenticate()`, `readingLimiter` | `reading.routes.js` | Submit manual or simulator reading |
| 21 | `GET` | `/api/farms/:id/risk/explanation` | `authenticate()` | `analytics.routes.js` | Deterministic `explainRisk` breakdown |
| 22 | `GET` | `/api/farms/:id/forecast` | `authenticate()` | `analytics.routes.js` | 30-day OLS + EWMA forecast |
| 23 | `GET` | `/api/farms/:id/decision-trace` | `authenticate()` | `analytics.routes.js` | Full pipeline decision trace |
| 24 | `POST` | `/api/farms/:id/what-if` | `authenticate()` | `analytics.routes.js` | Run What-If scenario + Leaching Req |
| 25 | `GET` | `/api/what-if/scenarios` | Public | `analytics.routes.js` | List What-If scenario definitions |
| 26 | `GET` | `/api/map/risk` | `authenticate()` | `analytics.routes.js` | GeoJSON farm risk features & district summary |
| 27 | `GET` | `/api/farms/:id/insight` | `authenticate()` | `analytics.routes.js` | Dynamic Dashboard `InsightService` (`?lang=`) |
| 28 | `GET` | `/api/chat/:farmId/history` | `authenticate()` | `chat.routes.js` | Persistent chat history (`?language=`) |
| 29 | `DELETE` | `/api/chat/:farmId/history` | `authenticate()` | `chat.routes.js` | Permanently clear chat history |
| 30 | `POST` | `/api/chat` | `authenticate()`, `chatLimiter` | `chat.routes.js` | Domain-gated multilingual AI advisor |
| 31 | `GET` | `/api/iot/status` | Public | `iot.routes.js` | IoT / MQTT / LoRaWAN transport status |
| 32 | `GET` | `/api/iot/sensor-registry` | Public | `iot.routes.js` | `SENSOR_REGISTRY` bounds & standards |
| 33 | `GET` | `/api/iot/devices` | `authenticate()` | `iot.routes.js` | List registered IoT devices |
| 34 | `GET` | `/api/farms/:id/devices` | `authenticate()` | `iot.routes.js` | List devices for farm |
| 35 | `POST` | `/api/iot/devices` | `authenticate()` | `iot.routes.js` | Register IoT device & issue one-time key |
| 36 | `POST` | `/api/iot/devices/:deviceId/rotate-key` | `authenticate()` | `iot.routes.js` | Rotate device API key (`SHA-256`) |
| 37 | `PUT` | `/api/iot/devices/:deviceId/revoke` | `authenticate()` | `iot.routes.js` | Revoke device credentials |
| 38 | `PUT` | `/api/iot/devices/:deviceId/status` | `authenticate()` | `iot.routes.js` | Update device status |
| 39 | `GET` | `/api/iot/devices/:deviceId/calibrations` | `authenticate()` | `iot.routes.js` | List device calibration logs |
| 40 | `POST` | `/api/iot/devices/:deviceId/calibrations` | `authenticate()` | `iot.routes.js` | Log `DeviceCalibration` record |
| 41 | `POST` | `/api/iot/devices/:deviceId/heartbeat` | `telemetryLimiter` + `x-device-key` | `iot.routes.js` | Device heartbeat, battery & RSSI |
| 42 | `POST` | `/api/iot/telemetry` | `telemetryLimiter` + `x-device-key` | `iot.routes.js` | Ingest physical sensor telemetry |
| 43 | `POST` | `/api/iot/lorawan/uplink` | `telemetryLimiter` | `iot.routes.js` | ChirpStack LoRaWAN webhook uplink |
| 44 | `POST` | `/api/demo/reset` | `authenticate()` | `demo.routes.js` | Reset demo farms/readings (`confirm: true`) |
| 45 | `POST` | `/api/demo/virtual-device-status` | `authenticate()` | `demo.routes.js` | Toggle virtual simulator device status |
| 46 | `GET` | `/api/farms/:id/actuators` | `authenticate()` | `automation.routes.js` | Zones, 11 actuators, executions, drainage logs |
| 47 | `PUT` | `/api/farms/:id/autonomy-mode` | `authenticate()` | `automation.routes.js` | Set `ADVISORY_ONLY` / `APPROVE_TO_ACT` / `FULL_AUTO` |
| 48 | `PUT` | `/api/actuators/:id/override` | `authenticate()` | `automation.routes.js` | Toggle `manualOverride` or manual `state` |
| 49 | `POST` | `/api/actions/:executionId/approve` | `authenticate()` | `automation.routes.js` | Farmer 1-tap approval -> dispatch & update |
| 50 | `POST` | `/api/actions/:executionId/reject` | `authenticate()` | `automation.routes.js` | Reject pending action (`REJECTED`) |
| 51 | `GET` | `/api/farms/:id/economics` | `authenticate()` | `automation.routes.js` | Live 2026–27 MSP INR savings & ROI |
| 52 | `GET` | `/api/farms/:id/schemes` | `authenticate()` | `automation.routes.js` | Matched `PMKSY`, `i-Khedut`, `RKVY`, `PMFBY` |
| 53 | `GET` | `/api/farms/:id/plume-alerts` | `authenticate()` | `automation.routes.js` | Active 5 km regional plume warnings |
| 54 | `GET` | `/api/farms/:id/sensor-health` | `authenticate()` | `automation.routes.js` | Active predictive sensor maintenance alerts |
| 55 | `POST` | `/api/farms/:id/scan-shc` | `authenticate()` | `automation.routes.js` | OCR + regex Soil Health Card extractor |
| 56 | `GET` | `/api/farms/:id/audit-report.pdf` | `authenticate()` | `automation.routes.js` | Download PMFBY Audit PDF + `X-Audit-SHA256` |
| 57 | `PUT` | `/api/plume-alerts/:id/acknowledge` | `authenticate()` | `automation.routes.js` | Mark `RegionalPlumeAlert` as `ACKNOWLEDGED` |
| 58 | `PUT` | `/api/sensor-health/:id/resolve` | `authenticate()` | `automation.routes.js` | Mark `SensorMaintenanceAlert` as `resolved` |
| 59 | `GET` | `/api/farms/:id/rules` | `authenticate()` | `automation.routes.js` | List farm `AutomationRule` records |
| 60 | `POST` | `/api/farms/:id/rules` | `authenticate()` | `automation.routes.js` | Create allowlisted `AutomationRule` |
| 61 | `DELETE` | `/api/farms/:id/rules/:ruleId` | `authenticate()` | `automation.routes.js` | Delete `AutomationRule` |
| 62 | `GET` | `/api/knowledge` | Public | `automation.routes.js` | Query cited `AGRI_KNOWLEDGE_BASE` records |
| 63 | `PUT` | `/api/advisories/:id/review` | `authenticate()` (`AGRONOMIST`/`ADMIN`) | `automation.routes.js` | Expert review approval/rejection & comments |

### 8.2 Supporting Services & Socket.IO Events (18 Events)
- **`weatherService.js`:** Fetches free Open-Meteo 24h precipitation & temperature forecast (`3.5s` timeout, 30-min cache, `OFFLINE_FALLBACK`).
- **`shcScannerService.js`:** Runs `tesseract.js` OCR (or `rawTextOverride`) + `parseSoilHealthCardText()` regex for `soilEC`, `soilPH`, `sar`, `rsc`, `nitrogen`, `phosphorus`, `potassium`, persisted to `SoilHealthCardScan`.
- **`auditReportService.js`:** Uses `pdfkit` to generate PMFBY Audit PDF with `SHA-256` tamper-evident digest (`X-Audit-SHA256`).
- **Socket.IO Events (18):** `reading:received`, `risk:assessed`, `orchestrator:started`, `orchestrator:completed`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `device:status`, `actuator:command`, `actuator:updated`, `action:approval_required`, `action:executed`, `action:rejected`, `farm:autonomy_updated`, `plume:warning`, `plume:acknowledged`, `sensor_health:resolved`.

### 8.3 Security & Auth Architecture
- `crypto.scrypt` password hashing, HS256 JWT HTTP-only cookie (`salinity_token`), `canAccessFarm` RBAC, in-memory `rateLimiter.js`, `SHA-256` `x-device-key` auth, dedicated `MQTT_COMMAND_SECRET` HMAC-SHA256 command signing, HTTP security headers, 1 MiB body limit, and `domainClassifier.js` prompt-injection blocking.

---

## PART 9 — COMPLETE FRONTEND ARCHITECTURE (`client/src/`)

### 9.1 All 15 Pages & Routes (`client/src/App.jsx`)
`/landing` (`LandingPage`), `/login` (`LoginPage`), `/register` (`RegisterPage`), `/` (`Dashboard`), `/farms` (`FarmsList`), `/farms/:id` (`FarmDetail`), `/monitoring` (`LiveMonitoring`), `/advisory` (`AIAdvisoryPage`), `/alerts` (`AlertsPage`), `/simulator` (`SimulatorPage`), `/iot-devices` (`IotDevicesPage`), `/decision-trace` (`DecisionTracePage`), `/what-if` (`WhatIfPage`), `/heatmap` (`HeatmapPage`), `/forecast` (`ForecastPage`).

### 9.2 Core Components & Offline-First PWA
- **`SensorSimulator.jsx`:** 15 scenarios (`dry_run`, `tidal_surge`, `waterlogged`, `sodic_ph`, etc.), Autonomy Mode selector, 11-actuator grid with Manual Override toggles, 1-tap Approve/Reject banner, closed-loop salinity recovery curves, and collapsible **Custom Automation Rules** builder.
- **`Dashboard.jsx`:** Live Economic Impact (₹) card, Regional Saline Plume Warning banner + **Acknowledge** button, Predictive Sensor Maintenance widget + **Mark Resolved** button, and **Download PMFBY Audit PDF** button.
- **`HeatmapPage.jsx`:** Leaflet risk heatmap + **Satellite NDSI / NDVI** overlay toggle (`VITE_SENTINEL_WMS_URL` or offline demo polygon overlay).
- **`FarmDetail.jsx`:** 10 tabs including **SHC & Subsidies** (Soil Health Card OCR scanner + Government Subsidy Matcher).
- **`AIChatAdvisor.jsx`:** Persistent DB chat, Clear race protection, `en`/`hi`/`gu` sync, Web Speech API STT Mic + TTS Listen buttons.
- **PWA (`vite.config.js`, `offlineQueue.js`, `main.jsx`):** `vite-plugin-pwa` Workbox `NetworkFirst` `/api/` cache + `localStorage['salinity-shield-offline-readings-v1']` auto-sync on `online`.

---

## PART 10 — ENVIRONMENT VARIABLES, SETUP, SCRIPTS & DEPLOYMENT GUIDE

| File | Variable | Default | Required | Purpose |
|---|---|---|---|---|
| `server/.env` | `DATABASE_URL` | `postgresql://postgres:...@localhost:5432/salinity_shield` | **Yes** | PostgreSQL connection |
| `server/.env` | `PORT` | `5000` | No | Fastify + Socket.IO port |
| `server/.env` | `CLIENT_URL` | `http://localhost:5173` | No | CORS origin |
| `server/.env` | `NODE_ENV` | `development` | No | `development` \| `production` |
| `server/.env` | `AI_PROVIDER` | `ollama` | No | `ollama` \| `mock` |
| `server/.env` | `OLLAMA_BASE_URL` | `http://localhost:11434` | No | Local Ollama endpoint |
| `server/.env` | `OLLAMA_MODEL` | `qwen2.5:3b` | No | Active Ollama model |
| `server/.env` | `AI_REQUEST_TIMEOUT_MS` | `60000` | No | LLM timeout |
| `server/.env` | `AI_MAX_RETRIES` | `2` | No | Retry count |
| `server/.env` | `AI_MAX_CONCURRENT` | `2` | No | Agent concurrency |
| `server/.env` | `AI_ENABLE_FALLBACK` | `true` | No | Enable deterministic fallback |
| `server/.env` | `JWT_SECRET` | `change-this-...` | **Yes (Prod)** | HS256 JWT signing secret |
| `server/.env` | `MQTT_COMMAND_SECRET` | `change-this-mqtt-command-secret` | **Yes (Prod)** | Dedicated HMAC-SHA256 MQTT signing secret |
| `server/.env` | `REQUIRE_AUTH` | `false` | No | Enforce JWT auth |
| `server/.env` | `AUTH_TOKEN_TTL_SECONDS` | `86400` | No | Session TTL (24h) |
| `server/.env` | `MQTT_ENABLED` | `false` | No | Enable MQTT adapter |
| `server/.env` | `MQTT_BROKER_URL` | `mqtt://localhost:1883` | No | MQTT broker URL |
| `server/.env` | `MQTT_USERNAME` / `MQTT_PASSWORD` | `""` | No | Optional MQTT credentials |
| `server/.env` | `MQTT_TOPIC_PREFIX` | `salinity-shield/devices` | No | MQTT topic prefix |
| `client/.env` | `VITE_API_URL` | `""` | No | Backend base URL |
| `client/.env` | `VITE_GOOGLE_MAPS_API_KEY` | — | No | Optional Google Maps key |
| `client/.env` | `VITE_SENTINEL_WMS_URL` | — | No | Optional Sentinel-2 WMS endpoint |

- **Scripts:** `server/scripts/backup-db.mjs`, `server/scripts/restore-db.mjs`, `npx prisma migrate deploy`, `node prisma/seed.js`, `docker-compose.yml` (`client/Dockerfile`, `server/Dockerfile`).

---

## PART 11 — LIVE TESTING, BUILD & QA VERIFICATION RESULTS

| Suite / Command | Passed | Failed | Notes |
|---|---|---|---|
| `cd server && npm run test:risk` | **21** | **0** | Core risk, ICAR-CSSRI, BIS C1–C4, Note (a), Note (b), `soilTexture: FINE`, `explainRisk` BIS reconciliation, FAO Maas-Hoffman |
| `cd server && npm run test:migration` | **9** | **0** | Config, prompts, 6 agents, HI/GU `BUG-002`, ChatAdvisor, `scrypt`+JWT, IoT, `BUG-014`, `BUG-015` |
| `cd server && npm run test:insight` | **7** | **0** | Insight categories & `en`/`hi`/`gu` localization |
| `cd server && npm run test:advisor` | **32** | **0** | Domain classifier (`en`/`hi`/`gu`), injection guard, Ollama errors *(live Ollama skipped offline)* |
| `cd server && npm run test:automation` | **12** | **0** | Sequencing, interlocks, anti-false-trigger, `AutonomousActionAgent` 3 modes |
| `cd server && node src/tests/fullAutomation.test.mjs` | **14** | **0** | 7-Condition Matrix, Weather Pre-Emption, Sensor Health, 5 km Plume, 2026–27 MSP, Custom `AutomationRule`, Schemes, SHC Parser, PDF SHA-256 |
| `cd server && node src/tests/mlAndSupervisor.test.mjs` | **5** | **0** | ML dataset builder, leakage-free 70/15/15 split, baseline training/eval/rollback, `detectAgentContradictions`, `AGRI_KNOWLEDGE_BASE` |
| `cd client && npm run build` | **Pass** | **0** | Vite v5.4.21 (`2,487` modules) + `vite-plugin-pwa` v2.0.0 (`dist/sw.js` generated) |

**Total Automated Server Assertions Passed:** **100 / 100 (100%)**.

---

## PART 12 — VISUAL DOCUMENTATION (10 SOURCE-VERIFIED MERMAID DIAGRAMS)

### 12.1 Overall Full-Stack System Architecture
```mermaid
flowchart LR
  IoT["ESP32 / LoRaWAN / MQTT / Simulator"] --> Ingest["Ingestion & Quality Gate"]
  Manual["Manual / SHC OCR / Offline PWA Queue"] --> Ingest
  Ingest --> Engine["Deterministic Engines (BIS + ICAR + FAO + Policy + MSP)"]
  Engine --> Phase0["Phase 0: AutonomousActionAgent"]
  Engine --> Phase13["Phases 1-3: 6 Specialist Agents"]
  Phase0 --> Downlink["MQTT Signed /command + Socket.IO"]
  Phase13 --> DB["PostgreSQL 16 (Prisma - 18 Models)"]
  Phase0 --> DB
  DB --> UI["React 18 + TanStack Query + Leaflet + PWA"]
```

### 12.2 End-to-End Closed-Loop 3-Stage Defense Flow
```mermaid
flowchart TD
  S["1. SENSE: EC, TDS, pH, Flow, WaterLevel"] --> V{"2. VERIFY: Quality + TDS/EC + Flatline + 2-of-2"}
  V -- "Fail" --> DG["Downgrade FULL_AUTO -> APPROVE_TO_ACT"]
  V -- "Pass" --> SF{"Dry-Run Flow == 0 while Pump ON?"}
  SF -- "Yes" --> Fault["SAFETY_FAULT: CUT_PUMP_RELAY_DRY_RUN + LOCK_ZONE_VALVES"]
  SF -- "No" --> Contain["3. CONTAIN: STOP_BOREWELL_PUMP -> CLOSE_INTAKE_SLUICE"]
  Contain --> Evac{"waterLevel <= 1.5m & soilEC >= 4.0?"}
  Evac -- "Yes" --> SSD["4. EVACUATE: OPEN_SSD_DRAINAGE_GATE + START_SSD_SUMP_PUMP"]
  Evac -- "No" --> Rec["5. RECOVER: Leaching (LR) / Gypsum / Blending"]
  SSD --> Ack["6. CONFIRM: MQTT /ack + Socket.IO actuator:updated"]
  Rec --> Ack
```

### 12.3 Complete Prisma Entity-Relationship Diagram (All 18 Models)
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

### 12.4 Risk Assessment (`BIS IS 11624:2019` + `ICAR-CSSRI` + `soilTexture` + FAO) Flowchart
```mermaid
flowchart TD
  R["Reading + farmContext"] --> M{"Missing core EC/TDS?"}
  M -- "Yes" --> Insuf["INSUFFICIENT_DATA"]
  M -- "No" --> Base["0.45*Soil + 0.35*GW + 0.20*TDS"]
  Base --> WT{"waterLevel <= 1.5m?"}
  WT -- "Yes" --> P10["+10 Penalty"]
  WT -- "No" --> FT{"soilTexture == FINE & (gwEC > 2.25 or rsc > 2.5)?"}
  P10 --> FT
  FT -- "Yes" --> P5["+5 BIS_FINE_TEXTURE_TIGHTENED_LIMIT"]
  FT -- "No" --> NA{"gwEC >= 4.0 & SUMMER/KHARIF?"}
  P5 --> NA
  NA -- "Yes" --> Esc["Escalate >= HIGH + BIS_RABI_ONLY_RESTRICTION"]
  NA -- "No" --> Out["ICAR-CSSRI Class + FAO Yield Loss"]
  Esc --> Out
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
  Orch->>P0: evaluateAutonomousActions(weather, customRules)
  P0-->>UI: action:approval_required OR actuator:command + action:executed
  Orch->>P1: Monitoring, Crop, Irrigation, LandReclamation
  Orch->>P2: FarmerAlertAgent (EN/HI/GU)
  P2-->>UI: alert:created
  Orch->>P3: CoastalFarmlandHealthAgent
  P3-->>UI: orchestrator:completed
```

### 12.6 Anti-False-Trigger Verification & Hardware Interlock Flow
```mermaid
flowchart LR
  In["Candidate Actuation"] --> Q{"Quality VALID?"}
  Q -- "No" --> DG["Downgrade to APPROVE_TO_ACT"]
  Q -- "Yes" --> Cal{"Calibration Valid?"}
  Cal -- "No" --> DG
  Cal -- "Yes" --> Ratio{"TDS/EC in 500..800?"}
  Ratio -- "No" --> DG
  Ratio -- "Yes" --> Flat{"6-Reading Flatline?"}
  Flat -- "Yes" --> DG
  Flat -- "No" --> Two{"2-of-2 Spike Confirmed?"}
  Two -- "No" --> DG
  Two -- "Yes" --> Int{"manualOverride OR Valve-Before-Pump?"}
  Int -- "Yes" --> BI["BLOCKED_INTERLOCK"]
  Int -- "No" --> Exec["AUTO_EXECUTED"]
```

### 12.7 Bi-Directional IoT (MQTT `MQTT_COMMAND_SECRET` HMAC `/command` + `/ack` + ESP32 Edge Fail-Safe) Architecture
```mermaid
flowchart LR
  ESP["ESP32 Node"] -- "HTTP / MQTT / LoRaWAN Uplink" --> Server["Fastify Backend"]
  Server -- "MQTT_COMMAND_SECRET HMAC /command" --> Broker["Mosquitto Broker"]
  Broker --> ESP
  ESP -- "/ack JSON" --> Broker
  Broker --> Server
  ESP -. "Offline >= 60s & gwEC >= 4.0 OR Dry-Run >= 15s" .-> LocalCut["Local Relay Cut-Off"]
```

### 12.8 Regional 5 km Saline Plume Early Warning & Weather Pre-Emption Flow
```mermaid
flowchart TD
  Up["Upstream Farm gwEC >= 4.0 or >20% Rapid Surge"] --> Hav["Haversine <= 5.0 km"]
  Hav --> Plume["RegionalPlumeAlert (ACTIVE -> ACKNOWLEDGED)"]
  Plume --> Broad["Socket.IO plume:warning"]
  Weather["Open-Meteo 24h Forecast"] --> Pre["PREEMPT Rules (Rain >= 20mm / Heat >= 40C)"]
```

### 12.9 Custom `AutomationRule` + 2026–27 MSP Economic ROI + PMFBY PDF Pipeline
```mermaid
flowchart LR
  Rule["AutomationRule (consecutiveRequired 1..5)"] --> Policy["actionPolicyEngine (Interlocked)"]
  Policy --> Exec["ActionExecution Log"]
  Risk["FAO Yield Loss + 2026-27 MSP"] --> Econ["economicsEngine (INR ROI)"]
  Exec --> PDF["auditReportService (PMFBY PDF + SHA-256)"]
  Econ --> PDF
```

### 12.10 Real-Time Socket.IO + Offline-First PWA Sync Architecture
```mermaid
flowchart LR
  App["React 18 PWA Client"] --> SW["Workbox Service Worker (NetworkFirst /api/)"]
  App --> Net{"navigator.onLine?"}
  Net -- "Yes" --> API["Fastify + Socket.IO"]
  Net -- "No" --> LS["localStorage Offline Queue"]
  LS -- "online event" --> Flush["flushOfflineReadings() -> POST /api/readings"]
```

---

## PART 13 — KNOWN LIMITATIONS, HARDWARE BOM & FUTURE ROADMAP

- **Limitations:** Physical ESP32/RS485 probes and motorized gates are not yet field-tested (`Template / Hardware-Pending`); live Ollama, Mosquitto, Open-Meteo, and Sentinel-2 WMS are optional external services; `rateLimiter.js` and `insightService.js` caches are single-process in-memory maps.
- **Hardware BOM:** ESP32-S3/WROOM-32D, IP68 RS485 Modbus 7-in-1 Soil Probe, Stainless/Graphite EC Probe + MAX485, Ultrasonic/Submersible Piezometer Water-Level Sensor, Hall-Effect Brass Flow Meter, 4-Ch Opto-Isolated 10A Relay + DC Latching Solenoids, 12V 20W Solar + MPPT + LiFePO4 12Ah Battery.
- **Future Roadmap (`Not Implemented (Future Roadmap)`):** Coastal Gujarat `ECa`->`ECe` calibration, WhatsApp/SMS `APPROVE_TO_ACT` gateway, trained spatio-temporal LSTM forecasting on multi-season field data, and `pg-boss`/Redis distributed queuing.

---

## PART 14 — COMPLETE SOURCE CODE MAPPING

- **`server/src/engine/riskEngine.js`:** `THRESHOLDS` (`L9`), `STANDARD_VERSION` (`L38`), `FAO_CROP_SALT_TOLERANCE` (`L44`), `classifySoilICAR` (`L63`), `classifyWaterBIS` (`L80`), `calculateCropYieldLoss` (`L93`), `calcECScore` (`L109`), `scoreToLevel` (`L122`), `calcTrend` (`L135`), `calculateRisk` (`L215`), `selectAgents` (`L339`).
- **`server/src/engine/riskExplainer.js`:** `explainRisk` (`L13`).
- **`server/src/engine/actionPolicyEngine.js`:** `ALLOWED_COMMANDS` (`L9`), `COMMAND_TARGET_ACTUATOR` (`L31`), `computeLeachingRequirement` (`L60`), `computeBlendingFraction` (`L70`), `evaluateAutonomousActions` (`L88`).
- **`server/src/engine/forecastEngine.js`:** `computeForecast` (`L106`).
- **`server/src/engine/whatIfEngine.js`:** `SCENARIOS` (`L12`), `runScenario` (`L103`).
- **`server/src/engine/economicsEngine.js`:** `GUJARAT_CROP_ECONOMICS` (`L8`), `calculateEconomicImpact` (`L29`).
- **`server/src/engine/schemeMatcherEngine.js`:** `matchGovernmentSchemes` (`L8`).
- **`server/src/iot/iotService.js`:** `hashDeviceKey` (`L19`), `computeDeviceOnlineStatus` (`L23`), `registerIotDevice` (`L33`), `rotateDeviceKey` (`L67`), `normalizeTelemetryPayload` (`L80`), `validateTelemetryPayload` (`L107`), `recordDeviceHeartbeat` (`L172`), `recordCalibration` (`L197`), `ingestDeviceTelemetry` (`L214`), `verifyForAutonomousActuation` (`L301`), `evaluateSensorHealth` (`L360`).
- **`server/src/iot/mqttAdapter.js`:** `getMqttStatus` (`L31`), `publishActuatorCommand` (`L46`), `startMqttAdapter` (`L73`), `stopMqttAdapter` (`L168`).
- **`server/src/iot/lorawanAdapter.js`:** `verifyLorawanWebhookSecret` (`L14`), `handleLorawanUplink` (`L23`).
- **`server/src/iot/sensorRegistry.js`:** `TELEMETRY_CONTRACT_VERSION` (`L8`), `SUPPORTED_PROTOCOLS` (`L10`), `DEVICE_TYPES` (`L12`), `SENSOR_REGISTRY` (`L19`).
- **`server/src/services/weatherService.js`:** `getWeatherContext` (`L9`).
- **`server/src/services/shcScannerService.js`:** `parseSoilHealthCardText` (`L7`), `scanSoilHealthCard` (`L35`).
- **`server/src/services/auditReportService.js`:** `generateAuditPdf` (`L8`).
- **`server/src/pipeline/readingPipeline.js`:** `haversineKm` (`L14`), `checkAndBroadcastPlumeAlerts` (`L25`), `processReading` (`L64`).

---

## PART 15 — FINAL AUDIT SIGN-OFF

- **Total Backend Source Files (`server/src/`):** **62**
- **Total Frontend Source Files (`client/src/`):** **49**
- **Total Firmware Files (`firmware/`):** **2** (`esp32_salinity_node.ino`, `README.md`)
- **Total Prisma Models (`schema.prisma`):** **18 / 18**
- **Total Seeded Demo Farms (`seed.js`):** **4**
- **Total REST Endpoints:** **63 / 63**
- **Total Socket.IO Events:** **18**
- **Automated Test Assertions Passed:** **100 / 100 (100%)** across `test:risk` (21), `test:migration` (9), `test:insight` (7), `test:advisor` (32), `test:automation` (12), `fullAutomation.test.mjs` (14), and `mlAndSupervisor.test.mjs` (5)
- **Frontend Production Build:** **Passed** (`vite build` 2,487 modules + `vite-plugin-pwa` `dist/sw.js`)
