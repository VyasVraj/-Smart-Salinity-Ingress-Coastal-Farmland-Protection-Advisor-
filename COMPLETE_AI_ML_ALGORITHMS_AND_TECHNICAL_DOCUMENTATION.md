# Salinity Shield AI — Complete AI, Machine Learning & Technical Implementation Documentation

**Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
**Audit Date:** 2026-12-20  
**Primary Source Authority:** Live repository source code (`server/src/`, `client/src/`, `server/prisma/`, `firmware/`)  
**Honesty & Classification Statement:** Salinity Shield AI is a **deterministic agricultural analytics + local LLM (Ollama) multi-agent software prototype**. It does **not** perform machine learning model training, neural network fine-tuning, RAG vector retrieval, or physical hardware sensor collection in its current state.

---

## Table of Contents

- **PART A — COMPLETE AI/ML ARCHITECTURE** (`Sections 4–5`)
- **PART B — COMPLETE ALGORITHM DOCUMENTATION** (`Sections 6–10`)
- **PART C — LARGE LANGUAGE MODELS** (`Sections 11–14`)
- **PART D — MULTI-AGENT AI SYSTEM** (`Sections 15–17`)
- **PART E — AI FARM ADVISOR AND MULTILINGUAL INTELLIGENCE** (`Sections 18–19`)
- **PART F — AI INSIGHTS, ALERTS AND DECISION SUPPORT** (`Sections 20–22`)
- **PART G — DATASET AND MACHINE LEARNING READINESS** (`Sections 23–25`)
- **PART H — IOT, SENSOR INTELLIGENCE AND REAL-TIME PROCESSING** (`Sections 26–28`)
- **PART I — COMPLETE TECHNICAL REFERENCE** (`Sections 29–34`)
- **PART J — LIMITATIONS, RESEARCH AND FUTURE DEVELOPMENT** (`Sections 35–36`)
- **PART K — VISUAL DOCUMENTATION (18 MANDATORY DIAGRAMS)** (`Section 37`)
- **PART L — DOCUMENTATION QUALITY AND VALIDATION** (`Sections 38–41`)

---

# PART A — COMPLETE AI/ML ARCHITECTURE

### 4. Overall AI/ML Architecture

#### 4.1 Architectural Philosophy: Deterministic Truth + Generative Explanation
Salinity Shield AI separates **numerical truth** from **natural-language explanation**:
1. **Deterministic Analytics Layer (`server/src/engine/`):** Computes all risk scores (`0–100`), risk categories (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`, `INSUFFICIENT_DATA`), trend percentages, factor attributions, linear regression forecasts, and what-if intervention deltas using pure, reproducible arithmetic. **The LLM never computes or modifies risk scores.**
2. **Generative AI Layer (`server/src/ai/`):** Uses an open-weight local Large Language Model (`qwen2.5:3b` via Ollama) behind an abstract `AIProvider` interface to translate verified farm metrics and deterministic analytics into structured JSON advisories (via 6 specialist agents), prioritized dashboard insights (`insightService.js`), and multi-turn conversational answers (`chatAdvisor.js`) in English, Hindi, and Gujarati.

#### 4.2 Processing Layers & Lifecycle
1. **Ingestion & Validation Layer (`readingPipeline.js`, `iotService.js`, `schemas.js`):** Accepts manual (`MANUAL`), simulator (`SIMULATOR`), HTTP IoT (`POST /api/iot/telemetry`), MQTT (`mqttAdapter.js`), and LoRaWAN (`lorawanAdapter.js`) payloads; enforces deduplication, numeric/range bounds (`sensorRegistry.js`), timestamp staleness (`>24h`), and calibration checks (`DeviceCalibration`); persists raw data in PostgreSQL (`SalinityReading`).
2. **Quality Gate:** Readings flagged `qualityStatus === 'INVALID'` are preserved for auditability (`rawPayload` + `validationFlags`) but **halted** before risk scoring or AI orchestration.
3. **Deterministic Risk Layer (`riskEngine.js`):** Computes composite score, trend (excluding `SIMULATOR` rows from `SENSOR`/`MANUAL` history), data confidence (`HIGH` vs `LOW_DATA_CONFIDENCE`), and `triggerAgents` boolean. Persists `RiskAssessment`.
4. **Asynchronous Multi-Agent Orchestrator (`orchestrator.js`):** Scheduled via `setImmediate` when `triggerAgents === true`. Executes selected specialist agents in 3 phases with bounded concurrency (`AI_MAX_CONCURRENT=2`), Zod schema validation (`aiService.js`), 1 repair retry, and localized deterministic fallbacks.
5. **Persistence & Real-Time Delivery (`Prisma`, `Socket.IO`):** Persists `AgentRun`, `Advisory`, `Alert` (with 15-minute deduplication), and `ChatMessage` rows, and broadcasts Socket.IO events (`reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`) to update React Query caches in the browser.

*(See Part K, Section 37 for all 18 detailed Mermaid architecture and workflow diagrams, including Complete AI/ML Architecture, End-to-End Intelligent Data Processing, AI Provider Architecture, Multi-Agent Architecture, LLM Inference Workflow, and AI Fallback Workflow.)*

---

### 5. Complete AI and ML Technology Inventory

| Technology / Model / Algorithm | Category | Version | Purpose | Input Data | Output | Implementation Location | Actual Status | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Piecewise Weighted Salinity Risk Scoring** | Deterministic Rule Engine | `2026.1-provisional` | Compute 0–100 composite risk score & level | `soilEC`, `groundwaterEC`, `tds`, `qualityStatus` | `riskScore`, `riskLevel`, `severity`, `dataConfidence` | `server/src/engine/riskEngine.js` (`calculateRisk`) | **Implemented & Verified** (`test:risk` 14/14) | None (pure JS) |
| **Baseline Trend Window Analysis** | Deterministic Time-Window Heuristic | `1.0` | Detect `IMPROVING`, `STABLE`, `WORSENING`, `RAPIDLY_WORSENING` | Current reading + up to 10 prior readings | `trend`, `trendChangePercent`, `triggerAgents` | `server/src/engine/riskEngine.js` (`calcTrend`) | **Implemented & Verified** (`test:risk` 14/14) | None |
| **Factor Contribution Attribution** | Deterministic Explainability | `1.0` | Decompose `riskScore` into Soil EC, GW EC, TDS contributions | `reading`, `history`, `riskResult` | `factors[]`, `scoreBreakdown` | `server/src/engine/riskExplainer.js` (`explainRisk`) | **Implemented & Verified** (`test:migration` BUG-015) | None |
| **Ordinary Least Squares (OLS) Linear Regression** | Statistical Forecasting (Not Trained ML) | `1.0` | Project 7d/30d/90d EC, TDS, risk & time-to-critical | `>= 5` chronological `SalinityReading` rows | `projections[]`, `timeToCriticalDays`, `r2`, `confidence` | `server/src/engine/forecastEngine.js` (`computeForecast`) | **Implemented & Verified** (`test:migration` BUG-014) | `riskEngine.js` |
| **Intervention Multiplier Simulation** | Deterministic Heuristic Simulator | `1.0` | Model 5 agricultural interventions before/after | `farm`, `latestReading`, `latestRisk`, `scenarioId` | `current`, `simulated`, `delta`, `farmHealth` | `server/src/engine/whatIfEngine.js` (`runScenario`) | **Implemented & Software-Tested** | `riskEngine.js` |
| **Ollama Runtime** | Local LLM Inference Server | `0.40.19` (local) / `latest` (Docker) | Serve local open-weight LLMs over HTTP | Chat/Generate JSON payloads | Raw text or JSON completions | `server/src/ai/providers/OllamaProvider.js` | **Implemented & Runtime-Verified** (when daemon running) | Native `fetch`, `AbortController` |
| **`qwen2.5:3b`** | Open-Weight Generative LLM | `3.1B` (`Q4_K_M`, `1.9 GB`) | Multilingual (`en`/`hi`/`gu`) chat, insight & 6-agent JSON | Grounded system + user prompts | Structured JSON or conversational text | `server/src/ai/providers/modelRegistry.js`, `.env.example` | **Implemented & Tested** (active default) | Ollama |
| **`qwen2.5:7b`, `gemma3:4b`, `llama3.2:3b`** | Registered Alternative LLMs | `7B` / `4B` / `3B` | Configurable drop-in model alternatives via `OLLAMA_MODEL` | Chat/Generate prompts | Text/JSON | `server/src/ai/providers/modelRegistry.js` | **Configured in Registry — Not Tested in Repo** | Ollama |
| **`MockAIProvider`** | Deterministic Test Stub | `mock-deterministic-v1` | Offline unit/regression testing without Ollama | Prompts / messages | `[MOCK_AI]` text or fallback delegation | `server/src/ai/providers/MockAIProvider.js` | **Implemented & Verified** (`test:migration`) | None |
| **Zod Schema Validation & Repair** | Output Contract Validator | `^3.23.8` | Enforce strict JSON structure on 6 agent outputs + 1 repair retry | Parsed LLM JSON | Validated agent object or `VALIDATION` fallback | `server/src/ai/aiService.js` (`AGENT_OUTPUT_SCHEMAS`) | **Implemented & Verified** (`test:migration`) | `zod` |
| **Rule-Based Domain Classifier** | Regex Intent & Security Guard | `policy-v1` | Enforce farm-only chat & block prompt injection | User question string | `FARM_RELATED \| NON_FARM \| AMBIGUOUS \| UNSAFE` | `server/src/ai/domainClassifier.js` (`classifyQuestion`) | **Implemented & Verified** (`test:advisor` 32/32) | None |
| **Data Quality & Outlier Detector** | Deterministic Sensor Validation | `v1.0` | Bounds, outlier, staleness (`24h`), duplicate & calibration gating | Telemetry payload + `DeviceCalibration` | `qualityStatus`, `validationFlags[]` | `server/src/iot/iotService.js`, `sensorRegistry.js` | **Implemented & Unit-Tested** (`test:migration`) | `node:crypto`, Prisma |

---

# PART B — COMPLETE ALGORITHM DOCUMENTATION

### 6. Salinity Risk Assessment Algorithm (`server/src/engine/riskEngine.js`)

#### 6.1 Thresholds (`THRESHOLDS`, lines 11–16)
- **`soilEC` (dS/m):** `LOW = 2.0`, `MEDIUM = 4.0`, `HIGH = 8.0` (Critical if `> 8.0`)
- **`groundwaterEC` (dS/m):** `LOW = 1.5`, `MEDIUM = 3.0`, `HIGH = 6.0` (Critical if `> 6.0`)
- **`tds` (ppm):** `LOW = 1000`, `MEDIUM = 2000`, `HIGH = 4000` (Critical if `> 4000`)
- **`soilPH`:** `MIN_OPTIMAL = 5.5`, `MAX_OPTIMAL = 7.5` (qualitative note only; does not alter numeric score)
- **Rule Version:** `provisionalRuleVersion = '2026.1-provisional'` (not agronomically field-validated).

#### 6.2 Piecewise Subscore Formula (`calcECScore(value, type)`, lines 25–32)
For a metric value $v$ and thresholds $(L, M, H)$:
$$S(v) = \begin{cases}
\text{round}\!\left(\dfrac{v}{L} \times 25\right), & v \le L \\[8pt]
\text{round}\!\left(25 + \dfrac{v - L}{M - L} \times 25\right), & L < v \le M \\[8pt]
\text{round}\!\left(50 + \dfrac{v - M}{H - M} \times 25\right), & M < v \le H \\[8pt]
\min\!\left(100,\; \text{round}\!\left(75 + \dfrac{v - H}{H} \times 25\right)\right), & v > H
\end{cases}$$

#### 6.3 Composite Weighted Risk Score & Classification (`calculateRisk`, lines 66–142)
- **Missing/NaN Guard (lines 68–80):** If `soilEC`, `groundwaterEC`, or `tds` is not a finite `number`, returns `{ riskLevel: 'INSUFFICIENT_DATA', riskScore: 0, trend: 'STABLE', trendChangePercent: 0, severity: 'LOW', triggerAgents: false, dataConfidence: 'INSUFFICIENT_DATA' }`.
- **Composite Formula (line 86):**
  $$\text{riskScore} = \text{round}\!\left(0.45 \cdot S_{\text{soilEC}} + 0.35 \cdot S_{\text{gwEC}} + 0.20 \cdot S_{\text{tds}}\right)$$
- **Classification (`scoreToLevel`, lines 34–39):**
  - `riskScore < 25` → `LOW`
  - `25 <= riskScore < 50` → `MEDIUM`
  - `50 <= riskScore < 75` → `HIGH`
  - `riskScore >= 75` → `CRITICAL`

#### 6.4 Trend Window Algorithm (`calcTrend(history, current)`, lines 41–60)
- Requires `history.length >= 2`; otherwise returns `{ trend: 'STABLE', changePercent: 0 }`.
- Compares current average EC against the oldest reading `history[0]` in the 10-reading window (`readingPipeline.js:72`):
  $$\bar{E}_{\text{base}} = \frac{\text{soilEC}_0 + \text{gwEC}_0}{2}, \quad \bar{E}_{\text{curr}} = \frac{\text{soilEC}_{\text{curr}} + \text{gwEC}_{\text{curr}}}{2}, \quad \Delta = \frac{\bar{E}_{\text{curr}} - \bar{E}_{\text{base}}}{\bar{E}_{\text{base}}}$$
- **Trend Rules (`TREND_WINDOWS`, lines 18–22):**
  - $\Delta \ge +0.20$ (`+20%`) → `RAPIDLY_WORSENING`
  - $+0.05 \le \Delta < +0.20$ (`+5%` to `<20%`) → `WORSENING`
  - $\Delta \le -0.05$ (`-5%`) → `IMPROVING`
  - Otherwise → `STABLE`
- `trendChangePercent = Math.round(changePercent * 1000) / 10` (rounded to 1 decimal place).

#### 6.5 Worked Project Example (`soilEC = 9.0 dS/m`, `groundwaterEC = 7.19 dS/m`, `tds = 4600 ppm`)
1. $S_{\text{soil}} = \min(100, \text{round}(75 + \frac{9.0 - 8.0}{8.0} \times 25)) = \text{round}(78.125) = 78$
2. $S_{\text{gw}} = \min(100, \text{round}(75 + \frac{7.19 - 6.0}{6.0} \times 25)) = \text{round}(79.958) = 80$
3. $S_{\text{tds}} = \min(100, \text{round}(75 + \frac{4600 - 4000}{4000} \times 25)) = \text{round}(78.75) = 79$
4. $\text{riskScore} = \text{round}(0.45(78) + 0.35(80) + 0.20(79)) = \text{round}(35.1 + 28.0 + 15.8) = \mathbf{79}$ → `CRITICAL`.

#### 6.6 Agent Triggering & Confidence
- `triggerAgents = (riskLevel !== 'LOW') || (trend === 'WORSENING') || (trend === 'RAPIDLY_WORSENING')` (line 119).
- `dataConfidence`: `'LOW_DATA_CONFIDENCE'` if `qualityStatus` is `'UNCALIBRATED' | 'STALE' | 'SUSPECT'`, else `'HIGH'`.
- **Why Deterministic Instead of LLM:** LLMs are non-deterministic and prone to arithmetic drift; deterministic formulas guarantee identical inputs always yield identical risk scores, reproducible thresholds, and auditable alerts.

---

### 7. Risk Explainability Algorithm (`server/src/engine/riskExplainer.js`)

`explainRisk(reading, history = [], riskResult)` decomposes `riskResult.riskScore` into transparent factor contributions:
1. **Soil EC Contribution:** `soilContrib = Math.round(calcECScore(reading.soilEC, 'soilEC') * 0.45)` (`direction = soilContrib > 11 ? 'negative' : 'positive'`).
2. **Groundwater EC Contribution:** `gwContrib = Math.round(calcECScore(reading.groundwaterEC, 'groundwaterEC') * 0.35)` (`direction = gwContrib > 8 ? 'negative' : 'positive'`).
3. **TDS Contribution:** `tdsContrib = Math.round(calcECScore(reading.tds, 'tds') * 0.20)` (`direction = tdsContrib > 5 ? 'negative' : 'positive'`).
4. **Qualitative Modifiers (`contribution: 0`, `isQualitativeModifier: true`):** `Salinity Trend` (`negative` if worsening, `positive` if improving, `neutral` if stable) and `Soil pH` (`positive` if `5.5 <= soilPH <= 7.5`, else `negative`).
- **Consistency Guarantee:** Using the worked example above ($S_{\text{soil}}=78, S_{\text{gw}}=80, S_{\text{tds}}=79$): $\text{round}(78 \times 0.45) = 35$, $\text{round}(80 \times 0.35) = 28$, $\text{round}(79 \times 0.20) = 16$; $35 + 28 + 16 = 79 = \text{riskScore}$. Verified by `BUG-015` in `migrationRegression.test.mjs`.

---

### 8. Statistical Forecasting Algorithm (`server/src/engine/forecastEngine.js`)

> **Classification:** Classical **statistical Ordinary Least Squares (OLS) linear regression**, NOT a trained machine learning model.

#### 8.1 Data Eligibility & Simulator Exclusion
- `analytics.routes.js` (`GET /api/farms/:id/forecast`, lines 65–75) queries non-`INVALID`, non-`SIMULATOR` readings first; `SIMULATOR` readings are included only when genuine readings `< 5` **and** `?includeSimulator=true`.
- `computeForecast(readings)` requires `readings.length >= 5` (`MIN_READINGS_FOR_FORECAST = 5`); otherwise returns `{ sufficient: false }`.

#### 8.2 Exact OLS & Rate Normalization Formulas (lines 17–39, 98–158)
Given $n$ chronologically sorted readings with sequential index $x_i = i \in \{0, \dots, n-1\}$ and metric values $y_i$:
$$m = \frac{n\sum_{i=0}^{n-1} i y_i - \left(\sum_{i=0}^{n-1} i\right)\left(\sum_{i=0}^{n-1} y_i\right)}{n\sum_{i=0}^{n-1} i^2 - \left(\sum_{i=0}^{n-1} i\right)^2}, \qquad b = \frac{\sum_{i=0}^{n-1} y_i - m \sum_{i=0}^{n-1} i}{n}$$
$$R^2 = \begin{cases} 1, & \text{SS}_{\text{tot}} = 0 \\ \max\!\left(0,\; 1 - \dfrac{\sum (y_i - (mi + b))^2}{\sum (y_i - \bar{y})^2}\right), & \text{otherwise} \end{cases}$$
- **Burst-Capped Reading Rate (`BUG-014` fix, lines 102–104):**
  `rawDaySpan = (lastTs - firstTs) / 86400000`; `readingsPerDay = rawDaySpan < 1 ? 1 : Math.min(4, n / Math.max(1, rawDaySpan))`.
- **Horizons (`[7, 30, 90]` days):** For `steps = days * readingsPerDay`:
  $$\hat{y}(d) = \max\!\left(0,\; m \cdot (n - 1 + \text{steps}) + b\right)$$
- **Confidence (lines 180–181):** $\text{confidence} = \text{round}((0.6 \cdot R^2_{\text{soil}} + 0.4 \cdot R^2_{\text{gw}}) \times 100)$, labeled `MODERATE` (`>=70`), `LOW` (`>=40`), or `VERY_LOW` (`<40`).
- **Time to Critical (lines 72–80, 146–158):** If not `alreadyCritical`, computes $\text{days} = \text{round}((\text{threshold} - y_{\text{curr}}) / (m \cdot \text{readingsPerDay}))$ for `soilEC` (`8.0`) and `groundwaterEC` (`6.0`) whenever daily slope $> 0$, taking the minimum positive candidate.
- **Illustrative Numerical Example:** For 5 daily readings (`readingsPerDay = 1`) with `soilEC = [2.0, 2.5, 3.0, 3.5, 4.0]`: $\bar{x}=2$, $\bar{y}=3.0$, $m = 0.5$/day, $b = 2.0$, $R^2 = 1.0$. At $+7\text{d}$ ($\text{steps}=7$), $\hat{y}(7) = 0.5(4 + 7) + 2.0 = 7.5\text{ dS/m}$; `daysUntilCritical` to `8.0` is $\text{round}((8.0 - 4.0)/0.5) = 8$ days.

---

### 9. What-If Simulation Algorithm (`server/src/engine/whatIfEngine.js`)

`runScenario(farm, latestReading, latestRisk, scenarioId)` applies deterministic multiplicative/additive adjustments to the farm's latest reading to compare `current` vs `simulated` states across **5 scenarios**:

| Scenario Key | Label | `soilEC` Mult | `gwEC` Mult | `tds` Mult | `moisture` Bonus | `soilPH` Adj | Weeks |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `CONTINUE_CURRENT` | Continue Current Practice | `1.00` | `1.00` | `1.00` | `0` | `0` | `4` |
| `SWITCH_CROP` | Switch to Salt-Tolerant Crop | `0.92` | `0.95` | `0.93` | `+3` | `0` | `4` |
| `IMPROVE_IRRIGATION` | Improve Irrigation Management | `0.82` | `0.85` | `0.80` | `+5` | `+0.2` | `6` |
| `IMPROVE_DRAINAGE` | Improve Drainage | `0.78` | `0.75` | `0.76` | `-2` | `+0.1` | `8` |
| `COMBINED` | Combined Intervention | `0.65` | `0.62` | `0.63` | `+4` | `+0.3` | `8` |

- **Clamping:** `simSoilEC = max(0.1, soilEC * ecMult)`, `simGwEC = max(0.1, gwEC * gwMult)`, `simTds = max(50, tds * tdsMult)`, `simPH = clamp(soilPH + phAdj, 3, 11)`, `simMoisture = clamp(moisture + mBonus, 5, 95)`.
- **Farm Health Score (`farmHealth`, lines 84–88):**
  $$\text{farmHealth} = \text{round}\!\left(\text{clamp}\!\left(100 - 0.7 \cdot \text{riskScore} + \min\!\left(20, \max\!\left(0, \frac{\text{moisture} - 20}{3}\right)\right) + \mathbb{I}_{5.5 \le \text{pH} \le 7.5} \cdot 10,\; 0,\; 100\right)\right)$$
- **Water Stress:** `gwEC > 6.0` → `HIGH`, `> 3.0` → `MEDIUM`, else `LOW`.
- **Simulation vs. Prediction vs. ML:** What-If simulation applies fixed policy multipliers to current state; statistical forecasting extrapolates historical linear trends; trained ML learns parameters from labelled training data (not implemented).

---

### 10. Data Processing and Quality Algorithms (`readingPipeline.js`, `iotService.js`, `sensorRegistry.js`)

1. **Payload Normalization (`normalizeTelemetryPayload`, `iotService.js`):** Accepts v1.0 nested `{ measurements: { soilEC: { value, unit }, ... } }` and flat payloads; defaults `soilPH ?? 7.0`, `moisture ?? 40.0`, `waterLevel ?? 5.0`.
2. **Sensor Bounds & Outliers (`SENSOR_REGISTRY`, `sensorRegistry.js`):**
   - `soilEC` & `groundwaterEC`: `[0, 50]` dS/m, `outlierHigh = 25`
   - `tds`: `[0, 50000]` ppm, `outlierHigh = 25000` (adds `TDS_DERIVED_FROM_EC` flag when `isTdsDerived=true`)
   - `soilPH`: `[3, 11]`, `outlierLow = 4.0`, `outlierHigh = 9.5`
   - `moisture`: `[0, 100]` %, `waterLevel`: `[0, 50]` m
3. **Timestamp & Quality Status Assignment:**
   - Unparseable timestamp → HTTP `400` (`INVALID_TIMESTAMP`).
   - Future timestamp `> now + 1h` → `FUTURE_TIMESTAMP` (`INVALID`).
   - Age `> STALE_READING_THRESHOLD_MS` (`24h`) → `STALE_TIMESTAMP` (`STALE`).
   - Out-of-range or non-finite required metric (`soilEC`, `groundwaterEC`, `tds`) → `INVALID` (`422` HTTP).
   - Outlier threshold exceeded → `SUSPECT`.
   - Missing, failed (`FAIL`), or expired (`nextReviewAt < now`) `DeviceCalibration` → `UNCALIBRATED`.
4. **Deduplication:** `readingPipeline.js` checks `(farmId, deviceId)` with `(messageId OR timestamp)` before insert; returns `{ duplicate: true }` (`DUPLICATE`, HTTP `200`).
5. **Pipeline Gating:** `INVALID` readings are saved in PostgreSQL (`rawPayload` preserved) for audit, but risk assessment and AI orchestration are skipped. When processing `SENSOR`/`MANUAL` readings, `SIMULATOR` rows are excluded from the 10-reading trend history window.

---

# PART C — LARGE LANGUAGE MODELS

### 11. Complete LLM Documentation

- **Role in Salinity Shield AI:** The LLM is used strictly for **natural-language interpretation, agricultural advisory synthesis, multilingual explanation (`en`/`hi`/`gu`), and conversational Q&A** grounded in database farm records.
- **Runtime (`OllamaProvider.js`):** Communicates via Node native `fetch` with Ollama HTTP endpoints:
  - `GET ${OLLAMA_BASE_URL}/api/tags` (`5000 ms` timeout) for health and model discovery.
  - `POST ${OLLAMA_BASE_URL}/api/chat` (`stream: false`, `format: 'json'` for structured agents, `temperature` `0.3–0.5`, `num_predict` `320–900`, `60000 ms` timeout, `AI_MAX_RETRIES=2` skipped on `404`).
  - `POST ${OLLAMA_BASE_URL}/api/generate` (`stream: false`, `temperature: 0.4`, `num_predict: 600`).
- **Registered Models (`server/src/ai/providers/modelRegistry.js`):**

| Model ID | Family | License | Context Window | Min RAM / Rec VRAM | Languages | Repo Status |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **`qwen2.5:3b`** | Qwen 2.5 (`3.1B`, `Q4_K_M`, `1.9 GB` on host) | Apache-2.0 | `32,768` | `4 GB` / `3 GB` | `en`, `hi`, `gu` | **Active Default, Installed & Tested** |
| `qwen2.5:7b` | Qwen 2.5 | Apache-2.0 | `32,768` | `8 GB` / `6 GB` | `en`, `hi`, `gu` | Registered alternative — **Not verified installed/tested** |
| `gemma3:4b` | Gemma 3 | Gemma Terms | `128,000` | `6 GB` / `4 GB` | `en`, `hi`, `gu` | Registered alternative — **Not verified installed/tested** |
| `llama3.2:3b` | Llama 3.2 | Llama 3.2 Community | `128,000` | `4 GB` / `3 GB` | `en`, `hi` | Registered alternative — **Not verified installed/tested** |

- **Ollama Failure Classification (`classifyOllamaError`):** Classifies failures into `TIMEOUT`, `UNREACHABLE` (`ollama serve` hint), `MODEL_NOT_FOUND` (`ollama pull <model>` hint), `EMPTY`, `PARSE`, or `PROVIDER_ERROR`.

---

### 12. AI Provider Abstraction

- **`AIProvider` (`AIProvider.js`):** Abstract base class throwing `Not implemented` on `healthCheck()`, `getMetadata()`, `generateText()`, `generateChat()`, `generateStructured()`.
- **`aiConfig` (`aiConfig.js`):** Validates `AI_PROVIDER` (`'ollama' | 'mock'`), `OLLAMA_BASE_URL` (`http://` or `https://`), `OLLAMA_MODEL`, `timeoutMs` (`>= 5000`, default `60000`), `maxRetries` (`0..5`, default `2`), `enableFallback` (default `true`), `maxConcurrent` (`1..6`, default `2`).
- **`providerFactory.js`:** Singleton `_cachedProvider` via `getAIProvider(forceReload)` plus `setAIProviderForTest(provider)` for unit tests.

```mermaid
classDiagram
    class AIProvider {
      +name: string
      +healthCheck()
      +getMetadata()
      +generateText(prompt, options)
      +generateChat(messages, options)
      +generateStructured(messages, options)
    }
    class OllamaProvider {
      -baseUrl: string
      -model: string
      -timeoutMs: number
      -maxRetries: number
      -_fetchWithRetry(path, body, timeoutMs)
    }
    class MockAIProvider {
      -model: string
      -shouldFail: boolean
    }
    AIProvider <|-- OllamaProvider
    AIProvider <|-- MockAIProvider
```

---

### 13. Prompt Engineering Architecture (`server/src/ai/prompts/`)

All specialist prompts use `<|system|>...<|user|>...<|assistant|>` delimiters parsed by `promptToMessages()` (`aiService.js:21-32`) into OpenAI/Ollama `{ role, content }` arrays. Prompt engineering techniques used are **role-based prompting**, **explicit context grounding**, **strict JSON schema templating**, and **language/script constraints**.

| Prompt File & Function | Used By | System Role & Constraints | Grounded Context Injected |
| :--- | :--- | :--- | :--- |
| `monitoringPrompt.js` (`buildMonitoringPrompt`) | `monitoringAgent.js` | Coastal Gujarat salinity expert; factual, concise, "Do not invent data", English JSON only | Current reading (`soilEC`, `groundwaterEC`, `tds`, `soilPH`, `moisture`, `waterLevel`, `source`), deterministic `riskResult`, last 5 historical readings, farm crop/soil/irrigation/location |
| `cropAdvisoryPrompt.js` (`buildCropAdvisoryPrompt`) | `cropAdvisoryAgent.js` | Salt-tolerant crops expert for coastal Gujarat; evidence-based, state uncertainties, JSON only | `currentCrop`, `soilEC` (flagged `ABOVE safe threshold` if `>4`), `groundwaterEC`, `soilPH`, `riskLevel`, `trend`, `soilType`, `irrigationSource`, `district` |
| `irrigationPrompt.js` (`buildIrrigationPrompt`) | `irrigationAgent.js` | Irrigation management expert; forbids unsafe volumes or chemical treatments; JSON only | `groundwaterEC`, `tds`, `moisture`, `waterLevel`, `irrigationSource`, `soilEC`, `currentCrop`, `riskLevel`, `trend` |
| `reclamationPrompt.js` (`buildReclamationPrompt`) | `reclamationAgent.js` | Land reclamation specialist; states AI supports—does not replace—soil testing; JSON only | `soilEC`, `groundwaterEC`, `soilPH`, `riskLevel`, `trend`, `landArea`, `soilType` |
| `farmerAlertPrompt.js` (`buildFarmerAlertPrompt`) | `farmerAlertAgent.js` | Plain-language advisor; avoids jargon; keeps JSON keys in English while localizing values into `en`/`hi`/`gu` | `farmerName`, `farmName`, `district`, `riskLevel`, `riskScore`, `trend`, `trendChangePercent`, `reasoningSummary`, `currentCrop`, `soilEC`, `groundwaterEC` |
| Inline `buildHealthPrompt` | `coastalFarmlandHealthAgent.js` | Coastal farmland health analyst; return ONLY JSON | Farm profile, latest reading (`source`), deterministic `riskAssessment`, top 3 `recentAdvisories`, `activeAlerts` |
| Inline `systemPrompt` | `chatAdvisor.js` | Domain/security rules (farm-only, no fabricated readings, distinguish SIMULATOR vs SENSOR vs MANUAL, respond in `langLabel`) | `DETECTED TOPIC`, authorized farm profile, latest reading + provenance/staleness, deterministic risk, 7-day forecast summary, top 3 non-CHAT advisories |
| Inline `systemPrompt` | `insightService.js` | Agricultural intelligence analyst; return JSON (`title`, `whatHappened`, `whyItMatters`, `actions`) in `LANG_NAMES[lang]` | Selected category, farm profile, reading source/staleness, EC delta %, deterministic risk, active alerts count |

---

### 14. Structured Output and Zod Validation (`server/src/ai/aiService.js`)

1. **JSON Mode & Extraction:** `OllamaProvider.generateStructured()` passes `format: 'json'` to `/api/chat`, extracts the first `/\{[\s\S]*\}/` match, and parses with `JSON.parse`.
2. **Zod Schemas (`AGENT_OUTPUT_SCHEMAS`, lines 35–95):**
   - `MonitoringAgent`: `conditionSummary` (`min 5`), `keyFindings` (`string[] >=1`), `trendInterpretation` (`min 3`), `requiresIntervention` (`boolean`), `interventionUrgency` (`IMMEDIATE|SOON|MONITOR`), `confidenceNote?`.
   - `CropAdvisoryAgent`: `currentCropAssessment` (`min 5`), `stressRisk` (`min 2`), `recommendations` (`[{ crop, suitability, reason, considerations?, confidence? }] >=1`), `immediateActions` (`>=1`), `disclaimer?`.
   - `IrrigationAgent`: `waterQualityAssessment` (`min 5`), `irrigationGuidance` (`>=1`), `monitoringPriorities` (`>=1`), `practicestoAvoid` (`>=1`, exact lowercase `t` spelling), `drainageConsiderations` (`min 3`), `whenToSeekExpert` (`min 3`).
   - `LandReclamationAgent`: `immediateActions` (`>=1`), `shortTermActions` (`>=1`), `longTermMonitoring` (`>=1`), `precautions` (`>=1`), `whenExpertIsNeeded` (`min 3`), `disclaimer?`.
   - `FarmerAlertAgent`: `alertTitle` (`min 2`), `greeting` (`min 2`), `situationExplained` (`min 5`), `riskInPlainLanguage` (`min 5`), `topThreeActions` (`>=1`), `encouragingClose` (`min 2`), `language?`.
   - `CoastalFarmlandHealthAgent`: `overallHealth` (`GOOD|WATCH|AT_RISK|CRITICAL`), `healthScore` (`0..100`), `salinityStatus` (`min 5`), `mainRisk` (`min 3`), `trendSummary?`, `keyFindings?`, `topActions` (`>=1`), `urgency` (`LOW|MEDIUM|HIGH|CRITICAL`), `monitoringRecommendation?`, `confidenceNote?`, `disclaimer?`.
3. **Repair & Fallback:** On Zod failure, `generateStructuredAI()` executes **1 bounded repair prompt** (`aiService.js:128-157`) listing the Zod `path: message` errors. If repair also fails, returns `{ success: false, isFallback: true, errorType: 'VALIDATION' }` and the agent uses deterministic fallback.

---

# PART D — MULTI-AGENT AI SYSTEM

### 15. Complete Six-Agent Architecture

> **Strict Counting:** Salinity Shield AI has **6 specialist agents** (`monitoringAgent.js`, `cropAdvisoryAgent.js`, `irrigationAgent.js`, `landReclamationAgent.js`, `farmerAlertAgent.js`, `coastalFarmlandHealthAgent.js`). `chatAdvisor.js` and `insightService.js` are separate conversational/insight services, not counted among the 6 specialist agents.

1. **Monitoring Agent** (`server/src/ai/agents/monitoringAgent.js`)
   - **Responsibility & Trigger:** Explains current salinity readings and 5-reading trend; runs whenever `triggerAgents === true` (`riskLevel !== 'LOW'` or worsening trend).
   - **Inputs & Processing:** `ctx = { farm, reading, riskResult, history }` → `buildMonitoringPrompt` → `generateStructuredAI('MonitoringAgent', ...)` (`max_new_tokens: 550`) → `generateFallback('MonitoringAgent', ...)` on failure.
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'MONITORING'`, `language: 'en'`).
2. **Crop Advisory Agent** (`server/src/ai/agents/cropAdvisoryAgent.js`)
   - **Responsibility & Trigger:** Assesses current crop stress and recommends salt-tolerant crops for the district; runs on `MEDIUM`, `HIGH`, `CRITICAL`.
   - **Inputs & Processing:** `buildCropAdvisoryPrompt` → `generateStructuredAI('CropAdvisoryAgent', ...)` (`max_new_tokens: 750`) → fallback recommends Barley, Cotton (Desi), Date Palm.
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'CROP'`, `language: 'en'`).
3. **Irrigation Agent** (`server/src/ai/agents/irrigationAgent.js`)
   - **Responsibility & Trigger:** Evaluates groundwater EC, TDS, moisture, water table, and drainage; runs on `HIGH` and `CRITICAL`.
   - **Inputs & Processing:** `buildIrrigationPrompt` → `generateStructuredAI('IrrigationAgent', ...)` (`max_new_tokens: 600`) → fallback advises drip/micro-irrigation and avoiding high-EC borewell flooding.
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'IRRIGATION'`, `language: 'en'`).
4. **Land Reclamation Agent** (`server/src/ai/agents/landReclamationAgent.js`)
   - **Responsibility & Trigger:** Generates immediate (1 week), short-term (1–3 months), and long-term soil reclamation plans; runs on `HIGH` and `CRITICAL`.
   - **Inputs & Processing:** `buildReclamationPrompt` → `generateStructuredAI('LandReclamationAgent', ...)` (`max_new_tokens: 650`) → fallback advises halting `>4 dS/m` irrigation, clearing drainage, and lab testing before gypsum.
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'RECLAMATION'`, `language: 'en'`).
5. **Farmer Alert Agent** (`server/src/ai/agents/farmerAlertAgent.js`)
   - **Responsibility & Trigger:** Translates technical risk into plain-language `en`/`hi`/`gu` alerts; runs on `HIGH`, `CRITICAL`, or `MEDIUM` with `WORSENING`/`RAPIDLY_WORSENING`.
   - **Inputs & Processing:** `buildFarmerAlertPrompt` → `generateStructuredAI('FarmerAlertAgent', ...)` (`max_new_tokens: 900` for Unicode scripts), enforces `output.language = lang`; localized EN/HI/GU fallback templates (`aiService.js:211-262`).
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'ALERT'`, `language: lang`) + triggers `createAlert()` (`Alert` table).
6. **Coastal Farmland Health Agent** (`server/src/ai/agents/coastalFarmlandHealthAgent.js`)
   - **Responsibility & Trigger:** Synthesizes reading, deterministic risk, top 3 recent advisories, and active alerts into holistic dashboard health; **always runs in Phase 3** when `triggerAgents === true`.
   - **Inputs & Processing:** Inline `buildHealthPrompt` → `generateStructuredAI('CoastalFarmlandHealthAgent', ...)` (`max_new_tokens: 700`, `temperature: 0.3`) → local `buildDeterministicFallback(ctx)` (`GOOD|WATCH|AT_RISK|CRITICAL`).
   - **Persistence:** `AgentRun` + `Advisory` (`type: 'HEALTH_SUMMARY'`, `language: 'en'`).

*(All 6 agents are unit-tested with `MockAIProvider` and deterministic fallbacks in `migrationRegression.test.mjs`; live Ollama structured JSON output across all 6 agents simultaneously is subject to local LLM JSON compliance.)*

---

### 16. Multi-Agent Orchestration (`server/src/ai/orchestrator.js`)

1. **Trigger Gate (lines 110–113):** Returns immediately if `!riskResult.triggerAgents`.
2. **Phase 1 — Bounded-Concurrency Parallel Specialists (lines 127–130):** Filters `selectAgents()` excluding `FarmerAlertAgent`, and runs them via `runWithConcurrency(parallelAgents, aiConfig.maxConcurrent)` (`maxConcurrent = 2`) to protect local Ollama resources. Each agent creates `AgentRun` (`RUNNING` → `COMPLETED` or `FAILED`), saves `Advisory`, and emits `agent:started` / `agent:completed` / `agent:failed`.
3. **Phase 2 — Sequential Farmer Alert (lines 133–144):** If `FarmerAlertAgent` is selected, executes sequentially with `targetLang`, saves `Advisory`, and calls `createAlert()` (suppresses duplicates if an `ACTIVE` alert with the same `farmId` and `severity` exists within the last `15` minutes; emits `alert:created`).
4. **Phase 3 — Holistic Health Summary (lines 147–178):** Queries top 5 `Advisory` and up to 10 `ACTIVE` `Alert` rows, runs `CoastalFarmlandHealthAgent`, saves `HEALTH_SUMMARY` `Advisory`, and updates `AgentRun`.
5. **Completion:** Emits `orchestrator:completed` with `agentsRan`.

---

### 17. AI Decision-Making Workflow

`Sensor / Manual / Simulator Reading` → **Validation & Quality Gate** (`iotService.js` / `schemas.js`; `INVALID` halted) → **Deterministic Risk Engine** (`riskEngine.js`: `0–100` score + `trend` + `triggerAgents`) → **Agent Selection** (`selectAgents`) → **Phase 1 Parallel Specialist Agents** (Monitoring, Crop, Irrigation, Reclamation) → **Phase 2 Farmer Alert Agent + Deduplicated Alert** → **Phase 3 Coastal Farmland Health Agent (`HEALTH_SUMMARY`)** → **PostgreSQL Persistence + Socket.IO Broadcast** → **React Dashboard / FarmDetail / Alerts / Decision Trace**.

---

# PART E — AI FARM ADVISOR AND MULTILINGUAL INTELLIGENCE

### 18. Farm-Only Conversational AI (`chatAdvisor.js`, `domainClassifier.js`, `chat.routes.js`, `AIChatAdvisor.jsx`)

#### 18.1 Server-Side Domain Classification (`server/src/ai/domainClassifier.js`)
Before querying farm readings/risks or invoking Ollama, `POST /api/chat` (`chat.routes.js`) and `runChatAdvisor` (`chatAdvisor.js`) execute `classifyQuestion(question)` (defense-in-depth):
1. **`INJECTION_PATTERNS` → `NON_FARM`:** Blocks prompt-injection/system-extraction (`ignore previous instructions`, `forget your rules`, `reveal system prompt`, `show sql/jwt`, `bypass domain`).
2. **`UNSAFE_PATTERNS` → `UNSAFE`:** Blocks banned/toxic inputs (`ddt`, `endosulfan`, `banned pesticide`, `toxic waste`, `industrial waste`).
3. **`SUGGESTED_FARM_PHRASES` → `FARM_RELATED`:** Recognizes `"What should I do first?"` (EN/HI/GU).
4. **`AMBIGUOUS_PATTERNS` → `AMBIGUOUS`:** Catches underspecified queries (`"What should I do?"`, `"Is this safe?"`, `"Can I use this?"`) and returns a localized clarification prompt.
5. **`NON_FARM_PATTERNS` → `NON_FARM`:** Rejects code generation (`c program`, `addition of 2 numbers`, `calculator`), trivia (`capital of`, `tell me a joke`), personal/relationship advice, and adversarial framing (`"farm game"`, `"joke about a farm"`).
6. **Programming + Agricultural Context Rule:** Queries mentioning programming/tools (`python`, `c++`, `sql`, `algorithm`) are **allowed** only if agricultural/salinity keywords also match (e.g., `"How can I use Python to analyze my farm's salinity readings?"` → `FARM_RELATED`), otherwise rejected (`"What is Python programming?"` → `NON_FARM`).
7. **Topic Tagging (`detectTopic`):** Assigns `CROP_ADVISORY`, `IRRIGATION`, `LAND_RECLAMATION`, `RISK_FORECAST`, `COASTAL_HEALTH`, `SALINITY_MONITORING`, or `GENERAL_AGRI`.

#### 18.2 Context Grounding, Multi-Turn History & Clear Persistence
- **Authorized Context:** `POST /api/chat` enforces `authenticate()` + `canAccessFarm()`, fetches the latest 10 `SalinityReading` rows, latest `RiskAssessment`, 5 `Advisory` rows, 7-day `computeForecast()` summary (if `>= 5` readings), and last 10 `ChatMessage` rows (`user`/`assistant`, trimmed to 1000 chars each).
- **Provenance & Staleness:** `chatAdvisor.js` labels reading sources (`SIMULATOR`, `REAL IOT SENSOR`, `MANUAL ENTRY`), flags readings older than `24 hours` as `STALE`, and prints `Unavailable` rather than `0` for missing fields.
- **Persistent Clear & Race Protection:** Clicking **Clear** in `AIChatAdvisor.jsx` increments `generationRef.current`, aborts any in-flight `fetch` (`AbortController`), calls `DELETE /api/chat/:farmId/history` (omitting `Content-Type: application/json` when body is empty so Fastify accepts it), and shows a Retry banner on failure. On the backend, `lastClearedAt` (`chat.routes.js`) records clear timestamps per `(farmId, userId)` so any in-flight `POST /api/chat` started before Clear returns HTTP `499` instead of persisting stale rows.

---

### 19. Multilingual AI (`en`, `hi`, `gu`)

- **No Separate Translation Model:** Multilingual responses are generated directly by `qwen2.5:3b` (which supports `en`, `hi`, `gu` per `modelRegistry.js`) via language instructions in prompts (`farmerAlertPrompt.js`, `chatAdvisor.js`, `insightService.js`, `analytics.routes.js` What-If), backed by hand-authored localized templates when Ollama is offline or fails JSON validation.
- **Frontend/Backend Synchronization:** `AIChatAdvisor.jsx`, `AIAdvisoryPage.jsx`, and `Dashboard.jsx` share `localStorage['salinity-shield-lang']` and `window` `advisory-language-change` events so the Advisory Language selector, 5 Suggested Questions, Chat replies, and Dashboard AI Insight update in lockstep.
- **Known Multilingual Limitations:** Small 3B quantized models (`qwen2.5:3b`) can occasionally produce awkward phrasing or invalid JSON with Devanagari (`hi`) or Gujarati (`gu`) Unicode strings; `farmerAlertAgent.js` increases `max_new_tokens` to `900` to reduce mid-JSON truncation, and `aiService.js` falls back to verified localized templates if JSON repair fails.

---

# PART F — AI INSIGHTS, ALERTS AND DECISION SUPPORT

### 20. Dashboard AI Insight (`server/src/ai/insightService.js`, `Dashboard.jsx`)

- **Endpoint:** `GET /api/farms/:id/insight?lang=en|hi|gu` (`analytics.routes.js`, guarded by `authenticate()` + `canAccessFarm()`).
- **Priority Category Selection (`selectCategory`):**
  1. No reading & no risk → `INSUFFICIENT_DATA`
  2. Reading `isStale` (`>24h`) or `qualityStatus !== 'VALID'` → `SENSOR_INTELLIGENCE`
  3. `riskLevel === 'CRITICAL'` or `soilEC >= 8` or `trend === 'RAPIDLY_WORSENING'` → `SALINITY_ALERT`
  4. `groundwaterEC >= 3.0` or `tds >= 2000` → `IRRIGATION_INSIGHT`
  5. `soilEC >= 4.0` or `riskLevel === 'HIGH'` → `CROP_HEALTH`
  6. `riskLevel === 'MEDIUM'` → `FARM_RISK`
  7. Otherwise → `PREVENTIVE_HEALTH`
- **Caching & Offline Behavior:** Caches responses in an in-memory `Map` (`CACHE_TTL_MS = 5 * 60 * 1000`) keyed by `${farm.id}:${latestReading?.id}:${latestRisk?.id}:${activeAlertsCount}:${lang}`. Uses `generateChatAI` expecting JSON `{ title, whatHappened, whyItMatters, actions }`; if Ollama is offline or JSON fails, returns localized deterministic insight (`aiAvailable: false`, `provider: 'analytics'`).

---

### 21. Intelligent Alert System (`orchestrator.js`, `AlertsPage.jsx`)

- **Alert Decision Is Deterministic:** Whether an alert is created is decided purely by `selectAgents(riskLevel, trend)` in `riskEngine.js` (`HIGH`, `CRITICAL`, or `WORSENING`/`RAPIDLY_WORSENING` `MEDIUM`). The LLM (`FarmerAlertAgent`) only formats the human-readable title and explanation.
- **Deduplication & Lifecycle:** `createAlert()` suppresses duplicate `ACTIVE` alerts for the same `(farmId, severity)` within `15 minutes`, persists `Alert` (`status: 'ACTIVE'`), emits `alert:created` via Socket.IO, and supports resolution via `PUT /api/alerts/:id/resolve` (`status: 'RESOLVED'`, `resolvedAt`).

---

### 22. AI Decision Trace (`analytics.routes.js`, `DecisionTracePage.jsx`)

`GET /api/farms/:id/decision-trace` merges three PostgreSQL tables chronologically (grouped into 5-minute sessions in `DecisionTracePage.jsx`) for full auditability:
1. **`READING`** (`SalinityReading`): Source (`MANUAL`/`SENSOR`/`SIMULATOR`), metrics, timestamp.
2. **`RISK_ASSESSMENT`** (`RiskAssessment`): Deterministic score, level, trend, `reasoningSummary`.
3. **`AGENT_RUN`** (`AgentRun`): Agent name, trigger reason, status (`RUNNING`/`COMPLETED`/`FAILED`), input/output summaries.

---

# PART G — DATASET AND MACHINE LEARNING READINESS

### 23. Complete Dataset Documentation

- **Available Data Sources in `SalinityReading` (`schema.prisma`):**
  - `SIMULATOR`: Seeded 31-day synthetic histories for 3 Gujarat farms (`seed.js`) + live ticks from `SensorSimulator.jsx` (`11` scenarios).
  - `MANUAL`: Farmer-entered readings via `ReadingForm.jsx` / `POST /api/readings` or `AddFarmModal.jsx`.
  - `SENSOR`: Software ingestion endpoint (`POST /api/iot/telemetry`, MQTT, LoRaWAN) — **no real physical sensor data exists in the repository**.
  - `EXTERNAL`: Enum value supported in schema comments; no external weather/soil API is wired.
- **Core Features & Units:** `soilEC` (`dS/m`), `groundwaterEC` (`dS/m`), `tds` (`ppm`), `soilPH` (`pH`), `moisture` (`%`), `waterLevel` (`m`), `timestamp`, `ingestedAt`, `source`, `qualityStatus`, `validationFlags`, `calibrationRef`, `sequenceNumber`, `messageId`, `isTdsDerived`, `rawPayload`.
- **Training Dataset Audit:** **No labelled machine learning training dataset exists in the repository.** Seeded data and simulator data are synthetic mathematical curves (`seed.js`, `SensorSimulator.jsx`) and must not be represented as empirical field datasets.

---

### 24. Machine Learning Training Audit

| Technique / Paradigm | Implementation Status | Evidence / Source File | Distinction & Missing Components |
| :--- | :---: | :--- | :--- |
| **Supervised Learning** | **Not Implemented** | None | No `fit`/`train` pipeline, feature matrix, or labelled dataset |
| **Unsupervised Learning** | **Not Implemented** | None | No clustering or dimensionality reduction |
| **Classification (ML)** | **Not Implemented** | `riskEngine.js` / `domainClassifier.js` use deterministic thresholds and RegExp rules | Not trained statistical/ML classifiers |
| **Regression (ML vs. OLS)** | **OLS Statistics Only (Not Trained ML)** | `server/src/engine/forecastEngine.js` (`linearRegression`) | Computes closed-form OLS slope/intercept on 1 farm's recent readings at request time; no trained multi-feature weights |
| **Clustering** | **Not Implemented** | None | — |
| **Decision Trees / Random Forests / Gradient Boosting / SVM** | **Not Implemented** | None | No `scikit-learn`, `xgboost`, `lightgbm`, or JS ML libs in `package.json` |
| **Neural Networks / Deep Learning** | **Not Implemented (Local Inference Only)** | `OllamaProvider.js` calls pre-trained `qwen2.5:3b` via HTTP | No neural network training, backprop, PyTorch, or TensorFlow |
| **Time-Series ML (ARIMA/LSTM/Prophet)** | **Not Implemented** | `forecastEngine.js` uses 1D linear OLS | No seasonal decomposition or sequence neural nets |
| **Reinforcement Learning** | **Not Implemented** | None | — |
| **Transfer Learning / Model Fine-Tuning** | **Not Implemented** | None | Uses off-the-shelf pre-trained Ollama weights (`qwen2.5:3b`) |
| **Embedding Generation / Vector DB / RAG** | **Not Implemented** | None | Context injection is direct SQL lookup (`Prisma` → prompt string), not vector similarity search |

---

### 25. Model Evaluation and AI Testing (`server/src/tests/`)

#### Executed & Verified Test Suites (Run `2026-12-04`)
| Suite & File | Command | Actual Result | What Was Verified |
| :--- | :--- | :---: | :--- |
| `riskEngine.test.js` | `npm run test:risk` | **14 passed, 0 failed** | Thresholds (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`), trends, `selectAgents`, `triggerAgents` |
| `migrationRegression.test.mjs` | `npm run test:migration` | **9 passed, 0 failed** | `aiConfig`, `promptToMessages`, 6 agents via `MockAIProvider` + fallbacks, HI/GU `FarmerAlertAgent`, `ChatAdvisor`, `scrypt`/JWT, IoT key/validation, `ForecastEngine` burst cap, `RiskExplainer` sum |
| `insightService.test.mjs` | `npm run test:insight` | **7 passed, 0 failed** | Critical/Normal/Stale/Missing insight categorization, `SIMULATOR` vs `SENSOR` provenance, `en`/`hi`/`gu` |
| `chatAdvisorDomain.test.mjs` | `npm run test:advisor` | **32 passed, 0 failed** | 13 `FARM_RELATED`, 10 `NON_FARM` (incl. prompt injection), 3 `AMBIGUOUS`, no data leakage in EN/HI/GU, `OllamaProvider` error diagnostics *(live Ollama query skipped when daemon offline)* |
| `aiProviderTest.mjs` | `npm run test:ai` | **External-Service Dependent** | Calls live `OllamaProvider.healthCheck()` + `generateChatAI()` (previously verified `363–4029 ms` when `ollama serve` running; exits `2` if Ollama offline) |

- **Proposed Future Evaluation Metrics (Not Currently Calculated in Code):** MAE, MSE, RMSE on held-out field EC logs; Precision/Recall/F1 and confusion matrix on domain classification & alert accuracy; automated JSON schema first-pass rate (without repair); response latency percentiles (`p50`/`p95`); fallback rate; and native-speaker Likert scoring for Hindi/Gujarati agricultural clarity.

---

# PART H — IOT, SENSOR INTELLIGENCE AND REAL-TIME PROCESSING

### 26. IoT-to-AI Pipeline (`server/src/iot/`, `firmware/`)

- **Implemented Software Adapters:**
  - **HTTP Telemetry (`POST /api/iot/telemetry`):** Authenticated via `x-device-key` SHA-256 hash (`ss_dev_*`), `120 req/min` rate limit, calls `ingestDeviceTelemetry()`.
  - **MQTT (`mqttAdapter.js`):** Subscribes to `${MQTT_TOPIC_PREFIX}/+/telemetry` (`QoS 1`), ignores retained packets, validates topic `deviceId` match. Unverified against a live broker (`MQTT_ENABLED=false` by default).
  - **LoRaWAN (`lorawanAdapter.js`):** `POST /api/iot/lorawan/uplink` parses ChirpStack v4 uplinks, checks `LORAWAN_WEBHOOK_SECRET` via `timingSafeEqual`, and prevents `fCnt` replay via an in-memory `Map`. Unverified with physical gateway.
- **ESP32 Firmware (`firmware/esp32_salinity_node/esp32_salinity_node.ino`):** **Template only** (no GPIO/RS485 pin definitions; lines 74–79 hardcode `0.0` / `7.0`; `YOUR_*` Wi-Fi/API placeholders; includes a 12-slot RAM ring buffer `offlineBuffer` for retry).

### 27. Sensor Data Intelligence & 28. Real-Time Intelligence
- Every telemetry/manual/simulator reading updates device health (`lastHeartbeatAt`, `lastSeenAt`, `batteryLevel`, `signalRssi`, 15-min `OFFLINE` threshold), logs `DeviceCalibration` status (`UNCALIBRATED_SENSOR` if missing/failed/overdue), and enters `processReading()`.
- **Socket.IO Events (`server.js`, `readingPipeline.js`, `orchestrator.js`, `iotService.js`):** Emits `reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`, and `device:status`. Frontend hooks (`useFarm.js`, `useActivityTimeline.js`, `DecisionTracePage.jsx`, `HeatmapPage.jsx`) invalidate TanStack Query caches automatically for zero-refresh UI updates.

---

# PART I — COMPLETE TECHNICAL REFERENCE

### 29. Mathematical Formula Reference

| Formula Name | Mathematical Expression | Variables & Units | Source Function | Limitations |
| :--- | :--- | :--- | :--- | :--- |
| **EC/TDS Subscore** | $\text{round}(\frac{v}{L}\cdot 25)$ ($v \le L$); $\text{round}(25+\frac{v-L}{M-L}\cdot 25)$ ($L<v\le M$); $\text{round}(50+\frac{v-M}{H-M}\cdot 25)$ ($M<v\le H$); $\min(100,\text{round}(75+\frac{v-H}{H}\cdot 25))$ ($v>H$) | $v$: reading (`dS/m` or `ppm`), $(L,M,H)$: `THRESHOLDS` | `calcECScore` (`riskEngine.js:25-32`) | Provisional thresholds; crop-agnostic |
| **Composite Risk Score** | $\text{round}(0.45 \cdot S_{\text{soil}} + 0.35 \cdot S_{\text{gw}} + 0.20 \cdot S_{\text{tds}})$ | $S_{\text{soil}}, S_{\text{gw}}, S_{\text{tds}} \in [0,100]$ | `calculateRisk` (`riskEngine.js:86`) | Fixed weights; ignores pH/moisture numerically |
| **Risk Classification** | `<25`: `LOW`, `25–49`: `MEDIUM`, `50–74`: `HIGH`, `>=75`: `CRITICAL` | `score` $\in [0,100]$ | `scoreToLevel` (`riskEngine.js:34-39`) | Hard boundary cutoffs |
| **Trend Percentage** | $\Delta\% = \text{round}\!\left(\frac{\bar{E}_{\text{curr}} - \bar{E}_0}{\bar{E}_0} \times 1000\right)/10$, $\bar{E} = \frac{\text{soilEC} + \text{gwEC}}{2}$ | $\bar{E}_0$: oldest reading in window (`dS/m`) | `calcTrend` (`riskEngine.js:41-60`) | Sensitive to `history[0]` outlier; requires `n>=2` |
| **OLS Slope & Intercept** | $m = \frac{n\sum i y_i - \sum i \sum y_i}{n\sum i^2 - (\sum i)^2}$, $b = \frac{\sum y_i - m\sum i}{n}$ | $i \in [0,n-1]$, $y_i$: EC/TDS | `linearRegression` (`forecastEngine.js:17-39`) | Assumes constant linear rate; no seasonality |
| **Regression Prediction** | $\hat{y}(d) = \max(0,\; m \cdot (n - 1 + d \cdot \text{rpd}) + b)$ | $d \in \{7,30,90\}$ days, $\text{rpd} \in [1,4]$ | `computeForecast` (`forecastEngine.js:126-135`) | Unbounded linear extrapolation over 90d |
| **R-Squared & Confidence** | $R^2 = \max(0, 1 - \frac{\text{SS}_{\text{res}}}{\text{SS}_{\text{tot}}})$, $\text{conf} = \text{round}((0.6 R^2_{\text{soil}} + 0.4 R^2_{\text{gw}})\cdot 100)$ | $R^2 \in [0,1]$, $\text{conf} \in [0,100]\%$ | `linearRegression` / `computeForecast` (`forecastEngine.js:34-37,180`) | High $R^2$ on small $n=5$ can overstate certainty |
| **Time-to-Critical** | $\text{round}\!\left(\frac{T_{\text{crit}} - y_{\text{curr}}}{m \cdot \text{rpd}}\right)$ (if $m \cdot \text{rpd} > 0$) | $T_{\text{crit}}$: `8.0` (soil) / `6.0` (gw) `dS/m` | `daysUntilCritical` (`forecastEngine.js:72-80`) | Returns `null` if slope $\le 0$ |
| **What-If Simulated State** | $x_{\text{sim}} = \max(x_{\min},\; x_{\text{curr}} \cdot \mu_{\text{scenario}})$ | $\mu \in [0.62, 1.00]$ | `runScenario` (`whatIfEngine.js:97-105`) | Static heuristic multipliers |
| **Farm Health Score** | $\text{round}(\text{clamp}(100 - 0.7 \cdot \text{risk} + \min(20,\max(0,\frac{\text{moist}-20}{3})) + 10\cdot\mathbb{I}_{\text{pH}\in[5.5,7.5]}, 0, 100))$ | `risk`, `moist` (`%`), `pH` | `farmHealth` (`whatIfEngine.js:84-88`) | Heuristic composite |
| **TDS Derivation Note** | $\approx 640\text{ ppm per } 1\text{ dS/m}$ (flag `isTdsDerived` only; not auto-computed in pipeline) | `tds` (`ppm`), `soilEC`/`gwEC` (`dS/m`) | `sensorRegistry.js:46-47`, `riskEngine.js:126` | Approximate conversion factor |

---

### 30. Complete Algorithm Inventory

| No. | Algorithm / Method | Category | Implementation File | Input | Output | Purpose | Status |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `calculateRisk` | Deterministic Rule Engine | `server/src/engine/riskEngine.js` | Reading + History | Risk score, level, trend | Primary risk scoring | **Verified** |
| 2 | `explainRisk` | Deterministic Attribution | `server/src/engine/riskExplainer.js` | Reading + History + Risk | Factor breakdown | Exact score explainability | **Verified** |
| 3 | `computeForecast` | OLS Linear Regression | `server/src/engine/forecastEngine.js` | `>= 5` Readings | 7/30/90d forecast + TTC | Trend extrapolation | **Verified** |
| 4 | `runScenario` | Policy Simulation | `server/src/engine/whatIfEngine.js` | Farm + Reading + Scenario | Before/after delta | Intervention comparison | **Implemented** |
| 5 | `selectAgents` | Rule-Based Routing | `server/src/engine/riskEngine.js` | `riskLevel` + `trend` | Agent list | Selective orchestration | **Verified** |
| 6 | `classifyQuestion` | Regex Domain Classifier | `server/src/ai/domainClassifier.js` | User question | Category + topic | Farm-only chat guard | **Verified** |
| 7 | `getFarmInsight` | Priority Categorizer + LLM | `server/src/ai/insightService.js` | Farm + Readings + Risk | Cached dashboard insight | Dashboard intelligence | **Verified** |
| 8 | `validateTelemetryPayload` | Bounds & Quality Gate | `server/src/iot/iotService.js` | Raw IoT payload + Calibration | `qualityStatus` + flags | Sensor data hygiene | **Verified** |
| 9 | `generateStructuredAI` | LLM + Zod + Repair | `server/src/ai/aiService.js` | Prompt + Schema | Validated JSON / fallback | Safe structured AI | **Verified** |

---

### 31. Complete AI Model Inventory

| No. | Model | Type | Runtime | Parameters | Purpose | Active / Registered | Verification |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| 1 | `qwen2.5:3b` | Causal LLM (`Q4_K_M`) | Ollama | `3.1B` | Chat, insight, 6-agent JSON (`en`/`hi`/`gu`) | **Active Default** | **Tested** (live inference & unit tests) |
| 2 | `qwen2.5:7b` | Causal LLM | Ollama | `7B` | Higher-capacity multilingual alternative | Registered | **Not Verified** |
| 3 | `gemma3:4b` | Causal LLM | Ollama | `4B` | 128K-context multilingual alternative | Registered | **Not Verified** |
| 4 | `llama3.2:3b` | Causal LLM | Ollama | `3B` | `en`/`hi` lightweight alternative | Registered | **Not Verified** |
| 5 | `mock-deterministic-v1` | Deterministic Stub | Node.js | N/A | Offline automated regression testing | Test-only | **Verified** (`test:migration`) |

---

### 32. Complete AI Agent Inventory & 33. Dependency Inventory

- **6 Specialist Agents:** `MonitoringAgent` (`monitoringAgent.js`), `CropAdvisoryAgent` (`cropAdvisoryAgent.js`), `IrrigationAgent` (`irrigationAgent.js`), `LandReclamationAgent` (`landReclamationAgent.js`), `FarmerAlertAgent` (`farmerAlertAgent.js`), `CoastalFarmlandHealthAgent` (`coastalFarmlandHealthAgent.js`).
- **2 Additional AI Services:** `ChatAdvisor` (`chatAdvisor.js`), `InsightService` (`insightService.js`).
- **AI/ML Dependencies (`server/package.json`):** `zod` (`^3.23.8` — output schema validation), `dotenv` (`^16.4.5` — provider env config), `@prisma/client` (`^5.22.0` — context & history persistence), Node built-in `fetch` + `AbortController` (Ollama HTTP transport; **zero** Python/PyTorch/TensorFlow/LangChain/VectorDB dependencies).

---

### 34. Complete Source Code Mapping

- `server/src/engine/riskEngine.js`: `THRESHOLDS` (`L11-16`), `TREND_WINDOWS` (`L18-22`), `calcECScore` (`L25-32`), `scoreToLevel` (`L34-39`), `calcTrend` (`L41-60`), `calculateRisk` (`L66-142`), `selectAgents` (`L147-160`).
- `server/src/engine/riskExplainer.js`: `explainRisk` (factor contributions + `scoreBreakdown`).
- `server/src/engine/forecastEngine.js`: `linearRegression` (`L17-40`), `daysUntilCritical` (`L72-80`), `computeForecast` (`L85-203`).
- `server/src/engine/whatIfEngine.js`: `SCENARIOS` (`5` objects), `farmHealth` (`L84-88`), `runScenario`.
- `server/src/ai/aiService.js`: `promptToMessages` (`L21-32`), `AGENT_OUTPUT_SCHEMAS` (`L35-95`), `generateStructuredAI` (`L101+`), `generateChatAI`, `generateFallback`.
- `server/src/ai/orchestrator.js`: `orchestrate` (3-phase runner + `createAlert` 15m dedup).
- `server/src/ai/domainClassifier.js`: `classifyQuestion`, `getDomainResponseMessage`.
- `server/src/ai/insightService.js`: `selectCategory`, `buildDeterministicInsight`, `getFarmInsight`.
- `server/src/ai/providers/OllamaProvider.js`: `classifyOllamaError` (`L12-24`), `healthCheck` (`L44-84`), `_fetchWithRetry` (`L86-115`), `generateText` (`L117-139`), `generateChat` (`L141-163`), `generateStructured` (`L165-190`).
- `server/src/pipeline/readingPipeline.js`: `processReading` (dedup, persist, quality gate, risk, `setImmediate` orchestration).

---

# PART J — LIMITATIONS, RESEARCH AND FUTURE DEVELOPMENT

### 35. Current AI/ML Limitations
1. **Provisional Thresholds (`2026.1-provisional`):** Risk thresholds are not calibrated per crop, soil texture, or local Gujarat agricultural university guidelines.
2. **Synthetic Data Only:** Seeded and simulator readings are synthetic curves; no empirical field dataset exists to validate predictive accuracy.
3. **No Trained ML Models:** Forecasting is 1D OLS linear extrapolation, which cannot capture tidal cycles, rainfall leaching, or non-linear aquifer dynamics.
4. **Local 3B LLM Variability:** `qwen2.5:3b` may generate occasional invalid JSON (requiring repair/fallback) or less natural Hindi/Gujarati phrasing, and CPU-only inference takes multiple seconds.
5. **No Physical Hardware Validation:** `esp32_salinity_node.ino` is a template; physical probes, MQTT brokers, and LoRaWAN gateways are unverified.

### 36. FUTURE PROPOSED DEVELOPMENT — AI/ML Roadmap
> **Note:** Everything in Section 36 describes **proposed future research**, NOT existing implemented functionality.

| Priority | Proposed Technique | Why It Helps | Required Dataset & Features | Training, Metrics & Integration Point | Hardware/SW & Limitations |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1 (High)** | **RAG Agricultural Knowledge Base** | Grounds crop/reclamation advice in verified ICAR/Gujarat Agri Univ bulletins | Curated PDF/Markdown bulletins; chunked text + embeddings | Embedding index + vector store (`pgvector` in PostgreSQL); Recall@k, faithfulness; inject in `chatAdvisor.js` & `cropAdvisoryAgent.js` | `pgvector` + embedding model; risk: stale bulletins |
| **2 (High)** | **Anomaly & Sensor Fault Detection** | Catch probe drift, biofouling, stuck values beyond static min/max | Longitudinal real `SENSOR` logs (`soilEC`, `gwEC`, `battery`, `rssi`) | Unsupervised Isolation Forest / EWMA Z-score; Precision/Recall/FPR; integrate in `iotService.js` before `readingPipeline.js` | Python microservice or ONNX runtime; needs baseline clean sensor data |
| **3 (Med)** | **XGBoost / Random Forest Salinity & Crop Suitability** | Models non-linear interactions (`soilEC × soilType × rainfall × crop`) | Multi-season labelled Gujarat field + weather + yield dataset (`>=1,000` plot-seasons) | Supervised tabular training; RMSE, MAE, F1, SHAP feature importance; replace/augment `whatIfEngine.js` & `riskEngine.js` | Python training + FastAPI/ONNX inference; blocked until field data collected |
| **4 (Med)** | **LSTM / Temporal Fusion Forecasting** | Captures monsoon dilution and tidal periodicity over 7–90 days | Continuous hourly/daily time-series (`>=6–12 months` per site) + rainfall/tide | Sequence training; RMSE, MAPE, Pinball loss; upgrade `forecastEngine.js` | GPU for training; high data-collection lead time |
| **5 (Low)** | **Federated Learning** | Privacy-preserving cross-district model updates | Distributed regional farm nodes with local training logs | FedAvg rounds; convergence & privacy budget; long-term multi-district phase | Requires edge compute & standardized local labels |

---

# PART K — VISUAL DOCUMENTATION

### 37. Mandatory Diagrams (18 Source-Verified Mermaid Diagrams)

#### 1. Overall System Architecture
```mermaid
flowchart TB
    FE["React 18 + Vite SPA (15 Pages, TanStack Query, Leaflet)"] -->|"/api/* REST + JWT Cookie"| API["Fastify 4 Server (:5000)"]
    FE <-->|"Socket.IO WebSockets"| SIO["Socket.IO Server"]
    API --> AUTH["authService (scrypt + HS256 JWT + RBAC)"]
    API --> PIPE["readingPipeline.js + Deterministic Engines"]
    API --> AI["AI Service + 6 Agents + ChatAdvisor + InsightService"]
    API --> IOT["iotService + MQTT + LoRaWAN Adapters"]
    PIPE --> DB[("PostgreSQL 16 (Prisma 5, 10 Models)")]
    AI --> DB
    AI --> OLL["Ollama (:11434, qwen2.5:3b)"]
    PIPE --> SIO
    AI --> SIO
```

#### 2. AI/ML Architecture
```mermaid
flowchart LR
    DATA["Verified Farm & Reading Context"] --> DET["Deterministic Layer (riskEngine, riskExplainer, forecastEngine, whatIfEngine)"]
    DATA --> AI["Generative Layer (aiService.js)"]
    DET -->|"Exact Scores & Trends"| AI
    AI --> PROV["providerFactory -> OllamaProvider / MockAIProvider"]
    PROV --> ZOD["Zod Schema Validator + 1 Repair Retry"]
    ZOD -->|"Valid"| OUT["Structured Advisory / Chat / Insight"]
    ZOD -->|"Invalid / Offline"| FB["Deterministic Localized Fallback"]
```

#### 3. Complete Data Processing Pipeline
```mermaid
flowchart LR
    IN["Reading Input (Manual / Simulator / IoT)"] --> DEDUP{"Duplicate (deviceId + msgId/ts)?"}
    DEDUP -->|"Yes"| RET_D["Return Existing (duplicate: true)"]
    DEDUP -->|"No"| SAVE["Persist SalinityReading (rawPayload)"]
    SAVE --> QGATE{"qualityStatus == INVALID?"}
    QGATE -->|"Yes"| STOP["Halt Risk & AI (Audit Only)"]
    QGATE -->|"No"| RISK["calculateRisk (Isolate SIMULATOR history)"]
    RISK --> ORCH["setImmediate -> orchestrate()"]
```

#### 4. Risk Assessment Algorithm
```mermaid
flowchart LR
    R["soilEC, groundwaterEC, tds"] --> MISS{"Any Missing / NaN?"}
    MISS -->|"Yes"| INSUF["INSUFFICIENT_DATA (score: 0)"]
    MISS -->|"No"| SUB["Piecewise calcECScore (0-100 each)"]
    SUB --> W["round(0.45*soil + 0.35*gw + 0.20*tds)"]
    W --> LVL["<25 LOW | 25-49 MED | 50-74 HIGH | >=75 CRIT"]
    R --> TR["calcTrend vs history[0] (+20% / +5% / -5%)"]
```

#### 5. Forecasting Algorithm
```mermaid
flowchart LR
    Q["Non-INVALID Readings"] --> CNT{"count >= 5?"}
    CNT -->|"No"| NOF["sufficient: false"]
    CNT -->|"Yes"| RPD["readingsPerDay = rawSpan<1 ? 1 : min(4, n/span)"]
    RPD --> OLS["OLS Slope m, Intercept b, R²"]
    OLS --> PROJ["7d, 30d, 90d Projections + timeToCriticalDays"]
```

#### 6. What-If Simulation Algorithm
```mermaid
flowchart LR
    BASE["Latest Reading & Risk"] --> MULT["Apply Scenario Multipliers (1 of 5)"]
    MULT --> CLAMP["Clamp EC >=0.1, TDS >=50, pH 3-11, Moist 5-95"]
    CLAMP --> RECALC["Recalculate riskScore, farmHealth, waterStress"]
    RECALC --> DELTA["Compute Before/After Delta + AI Summary"]
```

#### 7. Six-Agent Architecture
```mermaid
flowchart TB
    ORCH["orchestrator.js (selectAgents)"] --> A1["1. MonitoringAgent"]
    ORCH --> A2["2. CropAdvisoryAgent"]
    ORCH --> A3["3. IrrigationAgent"]
    ORCH --> A4["4. LandReclamationAgent"]
    ORCH --> A5["5. FarmerAlertAgent (EN/HI/GU)"]
    ORCH --> A6["6. CoastalFarmlandHealthAgent (HEALTH_SUMMARY)"]
```

#### 8. Agent Orchestration Sequence
```mermaid
sequenceDiagram
    participant P as readingPipeline
    participant O as orchestrator
    participant SP as Phase 1 Specialists (<=2 concurrent)
    participant FA as Phase 2 FarmerAlertAgent
    participant CH as Phase 3 CoastalHealthAgent
    participant DB as PostgreSQL
    P->>O: setImmediate(orchestrate)
    O->>SP: Monitoring, Crop, Irrigation, Reclamation
    SP->>DB: Save AgentRun + Advisory
    O->>FA: Run sequentially in targetLang
    FA->>DB: Save Advisory + Alert (15m dedup)
    O->>CH: Synthesize Advisories + Alerts
    CH->>DB: Save HEALTH_SUMMARY Advisory
```

#### 9. Ollama and LLM Inference
```mermaid
flowchart LR
    CALL["generateChat / generateStructured"] --> FETCH["POST /api/chat (stream: false, timeout 60s)"]
    FETCH -->|"HTTP 200"| PARSE["Extract Text or JSON Regex"]
    FETCH -->|"404 Model Missing"| ERR404["Immediate MODEL_NOT_FOUND"]
    FETCH -->|"Timeout / 5xx"| RETRY{"Attempt <= maxRetries (2)?"}
    RETRY -->|"Yes"| FETCH
    RETRY -->|"No"| FAIL["Return Error -> Fallback"]
```

#### 10. Structured Output Validation and Fallback
```mermaid
flowchart LR
    RAW["LLM JSON Output"] --> ZOD{"Zod Schema Valid?"}
    ZOD -->|"Yes"| OK["Return Validated JSON"]
    ZOD -->|"No"| REP["1 Bounded Repair Prompt with Zod Issues"]
    REP --> ZOD2{"Repair Valid?"}
    ZOD2 -->|"Yes"| OK
    ZOD2 -->|"No"| DET["generateFallback() / buildDeterministicFallback()"]
```

#### 11. AI Farm Advisor
```mermaid
flowchart LR
    UI["AIChatAdvisor.jsx (en/hi/gu)"] -->|"POST /api/chat"| AUTH["authenticate + canAccessFarm"]
    AUTH --> GUARD["classifyQuestion()"]
    GUARD -->|"Rejected"| MSG["Localized Domain-Guard Message"]
    GUARD -->|"FARM_RELATED"| CTX["Farm + Readings + Risk + Forecast + 10 History"]
    CTX --> LLM["OllamaProvider -> Persist ChatMessage"]
```

#### 12. Domain Classification
```mermaid
flowchart TB
    Q["User Question"] --> INJ{"Injection Pattern?"}
    INJ -->|"Yes"| NF["NON_FARM"]
    INJ -->|"No"| UNS{"Unsafe / Banned?"}
    UNS -->|"Yes"| UN["UNSAFE"]
    UNS -->|"No"| AMB{"Ambiguous Pattern?"}
    AMB -->|"Yes"| AM["AMBIGUOUS (Clarify)"]
    AMB -->|"No"| KW{"Farm Keyword & No Non-Farm Intent?"}
    KW -->|"Yes"| FR["FARM_RELATED + Topic"]
    KW -->|"No"| NF
```

#### 13. Dashboard Insight Generation
```mermaid
flowchart LR
    REQ["GET /api/farms/:id/insight?lang="] --> CAT["selectCategory (Stale > Critical > GW > Crop > Med > Low)"]
    CAT --> CACHE{"In-Memory 5m Cache Hit?"}
    CACHE -->|"Yes"| RET["Return Cached Insight"]
    CACHE -->|"No"| LLM["generateChatAI JSON"]
    LLM -->|"Success"| RET
    LLM -->|"Offline / Invalid"| FB["Localized Deterministic Insight (aiAvailable: false)"]
```

#### 14. Alert Lifecycle
```mermaid
flowchart LR
    R["Risk HIGH / CRITICAL / Worsening MEDIUM"] --> FA["FarmerAlertAgent"]
    FA --> DUP{"ACTIVE alert < 15m?"}
    DUP -->|"Yes"| SKIP["Suppress Duplicate"]
    DUP -->|"No"| ACT["Create ACTIVE Alert + Socket.IO alert:created"]
    ACT --> RES["PUT /api/alerts/:id/resolve -> RESOLVED"]
```

#### 15. IoT-to-AI Data Pipeline
```mermaid
flowchart LR
    ESP["ESP32 Template (Future HW)"] -.->|"HTTP / MQTT"| IN["iot.routes.js / mqttAdapter.js"]
    GW["LoRaWAN ChirpStack"] -.->|"Webhook"| IN
    IN --> VAL["Auth Key + Calibration + Bounds Quality"]
    VAL --> PIPE["readingPipeline -> Risk Engine -> 6 Agents"]
```

#### 16. Database Relationships Relevant to AI
```mermaid
erDiagram
    Farm ||--o{ SalinityReading : has
    Farm ||--o{ RiskAssessment : has
    Farm ||--o{ AgentRun : tracks
    Farm ||--o{ Advisory : stores
    Farm ||--o{ Alert : raises
    Farm ||--o{ ChatMessage : scopes
    SalinityReading ||--o| RiskAssessment : produces
    RiskAssessment ||--o{ Advisory : backs
```

#### 17. Real-Time Socket.IO Architecture
```mermaid
sequenceDiagram
    participant C as React Client (useFarm)
    participant S as Socket.IO Server
    participant P as Pipeline / Orchestrator
    C->>S: Connect (+ optional JWT) & emit join:farm(farmId)
    P->>S: io.emit(reading:received, risk:assessed, agent:*, alert:created)
    S-->>C: Push Event -> TanStack Query invalidateQueries()
```

#### 18. Complete End-to-End AI Decision-Making Lifecycle
```mermaid
flowchart LR
    S["Sensor / Simulator / Manual"] --> V["Validation & Provenance"]
    V --> R["Deterministic Risk Score"]
    R --> A["Selective 6-Agent Orchestration"]
    A --> D["PostgreSQL Advisories & Alerts"]
    D --> U["Dashboard Insight, Decision Trace & Chat Advisor"]
```

---

# PART L — DOCUMENTATION QUALITY AND VALIDATION

### 38–40. Cross-Verification Summary
- **Verified Directly in Source:** All risk thresholds/weights (`riskEngine.js`), factor attribution (`riskExplainer.js`), OLS formulas (`forecastEngine.js`), all 5 What-If scenarios (`whatIfEngine.js`), all 11 simulator scenarios (`SensorSimulator.jsx`), all 6 specialist agent schemas (`aiService.js`), all 5 external prompt templates (`ai/prompts/*.js`) + 3 inline prompts (`coastalFarmlandHealthAgent.js`, `chatAdvisor.js`, `insightService.js`), `domainClassifier.js`, `OllamaProvider.js`, `modelRegistry.js`, `iotService.js`, `mqttAdapter.js`, `lorawanAdapter.js`, `esp32_salinity_node.ino`, and all 4 executed offline test suites (`62` passing assertions total).
- **Verified Absent:** No ML model training scripts, no labelled datasets, no vector database/RAG, no physical sensor drivers, and no live Docker/MQTT/LoRaWAN hardware runtime evidence exist in the repository.

### 41. Final Completeness Review
- **New File Created:** `COMPLETE_AI_ML_ALGORITHMS_AND_TECHNICAL_DOCUMENTATION.md`
- **Existing Files Preserved:** `SALINITY_SHIELD_AI_COMPLETE_PROJECT_REPORT.md` and all application code remain untouched.
- **Total Sections Written:** All 41 numbered sections across Parts A–L.
- **Algorithms & Formulas Documented:** 9 core algorithms and 11 mathematical formulas with exact variables and worked examples.
- **AI Models & Agents Documented:** 4 registered Ollama models + `MockAIProvider`; all 6 specialist agents + `ChatAdvisor` + `InsightService`.
- **Mermaid Diagrams Included:** All 18 mandatory diagrams in Section 37 (+ class diagram in Section 12).
- **Unverified / External-Dependent Items:** Live `qwen2.5:7b` / `gemma3:4b` / `llama3.2:3b` execution, live `test:ai` in this offline pass (Ollama daemon not running), Docker stack runtime, live Mosquitto/ChirpStack hardware telemetry, and physical field validation.
