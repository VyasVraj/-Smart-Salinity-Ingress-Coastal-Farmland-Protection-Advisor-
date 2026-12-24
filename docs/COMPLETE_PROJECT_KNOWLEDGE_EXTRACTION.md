# Salinity Shield AI — Complete Project Knowledge Extraction

> **Full Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
> **Category:** Agricultural Decision-Support System (DSS), Precision Irrigation & Closed-Loop Farm Automation Prototype  
> **Domain:** Coastal Soil & Groundwater Salinity Management, Agronomic Risk Scoring, Multilingual Farmer Advisory  
> **Target Geography:** Coastal Gujarat, India (Bhavnagar, Jamnagar, Kutch)  
> **Classification:** **FUNDING / SHOWCASE-READY SOFTWARE PROTOTYPE WITH HARDWARE-READY ARCHITECTURE**  
> **Last Verified:** `2026-12-22` (`main` branch)

### Critical Principle: Deterministic Truth Principle
- AI **NEVER** computes risk scores, yield-loss math, INR economics, or raw hardware commands.
- AI generates natural-language explanations grounded in deterministic facts + top-3 `AGRI_KNOWLEDGE_BASE` citations.
- All numeric risk scores, yield-loss percentages, and INR economics calculations are **100% deterministic** (formula-based, guarded by `checkDeterministicTruthViolation`).

---

## 1. Complete Technology Stack

### 1.1 Programming & Markup Languages
| Language / Format | File Extensions | Actual Usage |
|---|---|---|
| JavaScript (ES Modules) | `.js`, `.mjs` | Core backend, Prisma seed/scripts, root utilities, client hooks/libs, Playwright tests |
| JSX (React 18) | `.jsx` | All `16` frontend pages, UI components, `AuthContext`, `App.jsx` |
| SQL & Prisma Schema | `.prisma`, `.sql` | PostgreSQL 16 schema, `25` models, `16` migrations |
| C++ / Arduino | `.ino` | ESP32 edge node firmware template (`TEMPLATE — NOT HIL TESTED`) |
| HTML5 & CSS3 / Tailwind | `.html`, `.css` | `client/index.html`, `tailwind.config.js`, `postcss.config.js`, `index.css` |
| JSON | `.json` | Package manifests, EN/HI/GU i18n dictionaries (`63` keys each), eval fixtures |
| YAML & Docker / Nginx / Caddy / Mosquitto | `.yml`, `.conf`, `Caddyfile` | `.github/workflows/ci.yml`, `docker-compose*.yml`, Dockerfiles, Mosquitto config |
| PowerShell / Batch | `.ps1`, `.bat` | `scripts/backup-task.ps1`, `install.bat`, `run.bat` |
| **Not Used:** Python, TypeScript (`.ts`/`.tsx`) | — | JSDoc + JSX used instead (`@types/react` in devDependencies only for IDE typing) |

### 1.2 Complete Technology Stack Table
| Category | Technology | Purpose | Actual Usage & Main Files | Status |
|---|---|---|---|---|
| **Frontend Core** | React `^18.3.1`, Vite `^6.4.6` | SPA & build bundler | `client/src/App.jsx`, `client/vite.config.js` | `VERIFIED (Build Passed)` |
| **Styling** | Tailwind CSS `^3.4.11`, CSS vars | Dark/Light coastal UI | `client/tailwind.config.js`, `client/src/index.css` | `VERIFIED` |
| **State & Routing** | TanStack Query `^5.56.2`, React Router `^7.18.8` | Server cache & `18` React Router v7 routes | `client/src/App.jsx`, `client/src/hooks/useFarm.js` | `VERIFIED` |
| **Maps & Charts** | Leaflet `^1.9.4`, Recharts `^2.12.7` | Live Risk Map, Heatmap + Sentinel-2 WMS, Charts | `LeafletRiskMap.jsx`, `SalinityCharts.jsx` | `VERIFIED` |
| **Offline PWA & Voice** | `vite-plugin-pwa` `^2.0.0`, Web Speech API | Offline queue + EN/HI/GU voice | `client/vite.config.js`, `offlineQueue.js`, `AIChatAdvisor.jsx` | `IMPLEMENTED` |
| **Backend Server** | Node.js 24, Fastify `^5.12.10`, `@fastify/cors` `^11.4.3` | `87` Fastify REST endpoints + security headers | `server/src/server.js`, `server/src/routes/*.js` | `VERIFIED (Test Passed)` |
| **Real-Time** | Socket.IO `^4.7.5` | `23` live events (`tv` cookie auth + `requestId`) | `server/src/server.js`, `client/src/lib/socket.js` | `VERIFIED` |
| **Validation** | Zod `^4.6.7` | Request, OpenAPI (`z.toJSONSchema`), AI output validation | `server/src/validation/schemas.js`, `openapi.js` | `VERIFIED (Test Passed)` |
| **Database & ORM** | PostgreSQL 16, Prisma `^5.22.0` | `25` Prisma models, `16` tracked migrations | `server/prisma/schema.prisma`, `server/src/db/client.js` | `VERIFIED` |
| **Metrics & Docs** | `@prometheus-io/client` `^0.16.1`, `@fastify/swagger` `^9.10.0`, `@fastify/swagger-ui` `^6.1.5` | `/api/metrics` & lazy-loaded `/api/docs` | `metrics.js`, `openapi.js` | `VERIFIED` |
| **AI Inference** | Ollama (`qwen2.5:3b` default, `qwen2.5:7b` for `gu`/`hi`), `AIProvider` | Local LLM + deterministic fallback | `server/src/ai/providers/*.js`, `server/src/ai/agents/*.js` | `IMPLEMENTED (Tested)` |
| **OCR & PDF** | `tesseract.js` `^7.0.0`, `pdfkit` `^0.21.0` | Soil Health Card OCR & Salinity Evidence Report PDF | `shcScannerService.js`, `auditReportService.js` | `IMPLEMENTED (Software Tested)` |
| **IoT & Messaging** | `mqtt` `^5.16.1`, Mosquitto `2.1.4`, ChirpStack | HTTP, MQTT v5, LoRaWAN ingestion + TLS readiness | `mqttAdapter.js`, `lorawanAdapter.js`, `iotService.js` | `IMPLEMENTED (Software Tested)` |
| **Auth & Security** | `node:crypto` (`scrypt` `N=131072`), `jose` HS256 JWT, `ioredis` | Password hashing, JWT cookies, rate limit | `authService.js`, `rateLimiter.js` | `VERIFIED (Test Passed)` |
| **Notifications** | `NotificationProvider` (`Mock` / `Twilio`) | Alert SMS / WhatsApp dispatch | `server/src/notifications/*.js` | `IMPLEMENTED (Mock Verified)` |
| **CI / Testing** | Node test scripts, Playwright, GitHub Actions | `26` server test files (`22` suites in `npm run test:all`), 4 E2E specs | `server/src/tests/**`, `client/e2e/smoke.spec.mjs`, `.github/workflows/ci.yml` | `VERIFIED (Server Tests)` |

---

## 2. Complete AI & Machine Learning Architecture

### 2.1 AI Provider & Models (`server/src/ai/`)
| LLM / Provider | Model Identifier | Local / Cloud | Config Keys & Defaults | Status |
|---|---|---|---|---|
| **Qwen 2.5 3B** | `qwen2.5:3b` (default) | Local (Ollama) | `AI_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://localhost:11434`, `OLLAMA_MODEL=qwen2.5:3b` | `VERIFIED` (`30/30` chat script; `gu` struct fallback) |
| **Qwen 2.5 7B** | `qwen2.5:7b` (`gu`/`hi` routing) | Local (Ollama) | Routed when pulled in `/api/tags` | `VERIFIED` (`30/30` chat, `3/3` JSON, `5/5` Gujarati turns) |
| **MockAIProvider** | `mock` | In-process (tests) | `AI_PROVIDER=mock` | `IMPLEMENTED AND TESTED` |
| **IBM Granite** | Legacy reference only | Removed | `graniteExplanation` deprecated alias | `DEPRECATED` |

### 2.2 AI Agents (`8` Modules in `server/src/ai/agents/`)
1. `monitoringAgent.js` — Interprets soil/GW EC & trend velocity into urgency (`IMMEDIATE` / `SOON` / `MONITOR`).
2. `cropAdvisoryAgent.js` — Recommends salt-tolerant Gujarat crops aligned with `FAO_CROP_SALT_TOLERANCE`.
3. `irrigationAgent.js` — Advises drip/conjunctive irrigation and monitoring priorities.
4. `landReclamationAgent.js` — Advises leaching vs gypsum precautions based on `ICAR-CSSRI` soil class.
5. `farmerAlertAgent.js` — Generates localized EN/HI/GU farmer alert summaries.
6. `coastalFarmlandHealthAgent.js` — Holistic `HEALTH_SUMMARY` across all metrics.
7. `chatAdvisor.js` — Multi-turn contextual chat with `domainClassifier.js` gate, `validateChatResponse` + `checkDeterministicTruthViolation` guardrails, and `searchKnowledge(query, lang, 3)` RAG citations (`sources: [{ id, title, standard }]`).
8. `autonomousActionAgent.js` — Phase 0 closed-loop coordinator: `verifyForAutonomousActuation` -> `evaluateAutomationPolicy` -> enforces `ADVISORY_ONLY` / `APPROVE_TO_ACT` / opt-in `FULL_AUTO`.

### 2.3 Machine Learning Pipeline (`server/src/ml/mlPipeline.js`) — `EXPERIMENTAL (Synthetic Data)`
- **Dataset Builder (`buildMlDataset`):** Excludes `INVALID` readings, sorts chronologically, optionally merges `LabSample`.
- **Preprocessing (`preprocessDataset`):** Deduplicates timestamps, flags IQR outliers, splits chronologically `70% / 15% / 15%` (zero temporal leakage).
- **Models:** Multivariate OLS Regressor (`soilEC_next`), Quantile Risk Classifier, Bagged Decision Stumps (`trainBaggedStumpEnsemble`), Z-Score/Jump Sensor Anomaly Detector (`detectSensorAnomalies`), Drift Monitor (`evaluateModelDrift`).
- **Provenance Guardrails:** `ALLOW_SYNTHETIC_TRAINING` blocks circular `RISK_ENGINE` labels by default; `assertModelDeployable` blocks deployment unless `realSampleCount > 0`, non-circular `labelSource`, and SHA-256 `trainingDataHash` are recorded (`CANDIDATE_NOT_DEPLOYED`).
- **Not Implemented:** Deep learning, LSTM, XGBoost, scikit-learn, Python ML.

---

## 3. Core Algorithms & Mathematical Formulas

1. **Deterministic Risk Score (`riskEngine.js`):** `Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)` + `BIS IS 11624:2019` modifiers (`SUMMER`/`KHARIF` `ECiw >= 4.0` -> min `HIGH`; `waterLevel <= 1.5 m` -> `+10`; `FINE` clay with `ECiw > 2.25` or `RSC > 2.5` -> `+5`). Bands: `LOW < 25`, `MEDIUM 25–49`, `HIGH 50–74`, `CRITICAL >= 75`.
2. **Explainable Risk Attribution (`riskExplainer.js`):** `soilContrib + gwContrib + tdsContrib + bisPenaltyTotal = riskScore` (capped at `100`).
3. **FAO-29 Maas-Hoffman Yield Loss (`riskEngine.js`):**
   $$\text{YieldLoss}(\%) = \min\Big(100,\ \max\big(0,\ (EC_e - EC_t) \times s\big)\Big)$$
4. **Water Quality (`waterQualityEngine.js`):**
   $$\text{SAR} = \frac{\text{Na}^+}{\sqrt{\frac{\text{Ca}^{2+} + \text{Mg}^{2+}}{2}}}, \qquad \text{RSC} = (\text{CO}_3^{2-} + \text{HCO}_3^-) - (\text{Ca}^{2+} + \text{Mg}^{2+})$$
5. **25°C EC Temperature Compensation (`measurementMethodology.js`):**
   $$EC_{25} = \frac{EC_{\text{raw}}}{1 + 0.02 \times (T - 25)}$$
6. **Geospatial IDW & Haversine (`geospatialEngine.js`, `readingPipeline.js`):**
   $$\hat{z}(x_0) = \frac{\sum_{i=1}^k w_i z_i}{\sum_{i=1}^k w_i}, \quad w_i = \frac{1}{\max(0.05,\ d_i)^2}, \quad d_i \le 25\text{ km}$$
   Haversine `<= 5.0 km` + `groundwaterEC >= 4.0 dS/m` triggers `RegionalPlumeAlert`.
7. **Forecast OLS + Horizon Gating + 95% Prediction Intervals (`forecastEngine.js`):** `MIN_READINGS_FOR_FORECAST = 5`; EWMA surge `alpha = 0.35` (`>= 20%` surge); 30-day gated (`>= 14d` & `R² >= 0.5`); 90-day gated (`>= 60d` & `R² >= 0.6`); `95%` PI with `margin = 1.96 * SE`; `seasonalityModeled: false`.
8. **3-Stage Closed-Loop Policy (`actionPolicyEngine.js`):** `SAFETY_FAULT` -> `PREEMPT` -> `CONTAIN` (stop borewell pump before closing intake sluice) -> `EVACUATE` -> `RECOVER` (`LR`, Gypsum bypass, Conjunctive Blending).
9. **Security Algorithms (`authService.js`, `iotService.js`, `mqttAdapter.js`):** `scrypt` (`N=131072, r=8, p=1`), `jose` HS256 JWT with `tokenVersion` (`tv`) & rotating `RefreshToken`, SHA-256 device API keys, HMAC-SHA256 MQTT command signing.

---

## 4. Database & API Summary (`25` Models, `16` Migrations, `87` Routes, `23` Socket.IO Events)
- **Database (`server/prisma/schema.prisma`):** `User`, `Farm`, `SalinityReading`, `RiskAssessment`, `AgentRun`, `Advisory`, `Alert`, `ChatMessage`, `IotDevice` (with `PENDING_APPROVAL` & remote config fields), `DeviceCalibration`, `FieldZone`, `Actuator`, `AutomationRule`, `ActionExecution`, `DrainageSaltLog`, `RegionalPlumeAlert`, `SoilHealthCardScan`, `SensorMaintenanceAlert`, `FieldTrial`, `AuditLog`, `StandardsValidation`, `LabSample`, `NotificationLog`, `RefreshToken`, `MlModelArtifact` (`trainingDataHash`, `realSampleCount`).
- **REST API (`docs/openapi.json`):** `77` paths, `87` operations across Auth, Farms & Alerts, Readings, AI Chat, AI Health, IoT, V2 Scientific & ML, Automation & Knowledge, Demo, Observability (`/api/metrics`), and System.
- **Socket.IO (`23` Events):** Room-scoped `farm:<id>` + `staff` events including `device:discovered`, `farm:calibration_updated`, `actuator:command_failed`, `sensor_health:alert`, `sensor_health:resolved`.

---

## 5. Frontend (`16` Pages, `18` Routes) & IoT Hardware Readiness
- **16 Pages:** `LandingPage`, `PrivacyPage`, `LoginPage`, `RegisterPage`, `Dashboard`, `FarmsList`, `FarmDetail`, `LiveMonitoring`, `AlertsPage`, `AIAdvisoryPage`, `DecisionTracePage`, `ForecastPage`, `WhatIfPage`, `HeatmapPage` (with `VITE_SENTINEL_WMS_URL`), `IotDevicesPage` (with `PENDING_APPROVAL` approval flow), `SimulatorPage`.
- **Plug-and-Play Hardware Readiness:** Auto-discovery (`PENDING_APPROVAL`), MQTT exponential-backoff reconnect & `/api/iot/mqtt-health`, sensor health auto-resolve, `ECa -> ECe` auto-calibration on CSV lab import, actuator `/ack` 3× retry, 50-reading offline ring-buffer batch sync, and remote config push (`salinity-shield/devices/{deviceId}/config`).
- **ESP32 Firmware (`firmware/esp32_salinity_node/esp32_salinity_node.ino`):** Compiles cleanly (`83%` flash / `15%` RAM via `arduino-cli v1.6.1`); `TEMPLATE — NOT HIL TESTED`.

---

## 6. Verification & Showcase Readiness Summary
- **Server Test Suites (`npm run test:all`):** **22/22 suites PASS** (`186` passed, `0` failed, `2` skipped in offline `AI_PROVIDER=mock` mode).
- **Standalone Checks:** `client` Vite `6.4.6` build (`2319` modules, `3.23s`, `46` precache entries), Playwright E2E (`4/4` in `5.8s`), `k6` (`150/150`, `p95=16.79ms`), Mosquitto `2.1.4` (`22/22`), `npm audit --omit=dev` (`0` vulnerabilities in `server` & `client`), `check-doc-counts.mjs` (**169/169 OK**), encrypted backup/restore (`26/26` tables exact match).
- **Software Verdict:** **100% showcase-ready software prototype** (`8.0/10` overall self-assessment). Remaining 4 items are external governance/hardware/infrastructure steps (Agronomist sign-off on `7` `StandardsValidation` rows, physical ESP32/relay HIL pilot, remote VPS + Docker + TLS deployment, and live Twilio/DLT + consented Gujarat SHC photos).
