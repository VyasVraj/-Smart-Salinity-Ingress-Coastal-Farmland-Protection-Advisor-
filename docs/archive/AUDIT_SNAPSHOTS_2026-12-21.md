# Archived Audit Snapshots (2026-12-21)

> Superseded audit snapshots (f4944ff and ab818cf). Kept for history. Counts and bug statuses here are outdated; see [COMPLETE_PROJECT_DOCUMENTATION.md](../../COMPLETE_PROJECT_DOCUMENTATION.md) for the current audit.

---

## Snapshot 1 — f4944ff

> **Superseded by the current audit in [COMPLETE_PROJECT_DOCUMENTATION.md](../../COMPLETE_PROJECT_DOCUMENTATION.md).**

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

---

## Snapshot 2 — ab818cf

# COMPLETE PROJECT STATUS AUDIT

> **Audit Execution Date:** `2026-12-21 18:22 +05:30` (Post-Finishing Pass Snapshot)  
> **Branch / HEAD:** `main` @ `ab818cf` (`phase-10: final verification results, release report, and production env template`)  
> **Audit Mode:** **AUDIT-ONLY (READ-ONLY)** — No application source code, database contents, dependencies, or configurations were modified.  
> **Note:** Supersedes the earlier `2026-12-21 18:05 +05:30` (`f4944ff`) audit snapshot above, which is preserved for history.

---

## 1. Executive Summary & Current Verified Project Status

Salinity Shield AI is a **software-verified, hackathon/showcase-ready prototype with hardware-ready architecture**. Between `f4944ff` and `ab818cf`, the 10-phase finishing pass resolved housekeeping issues, removed unused Google Maps/script residue, archived superseded docs under `docs/archive/`, added automated doc-count checking (`39/39` passing), persisted LoRaWAN frame-counter replay protection and ML model artifacts in PostgreSQL, tightened LoRaWAN webhook secret policy, lazy-loaded Swagger/UI behind `ENABLE_API_DOCS`, added a pluggable `TideProvider` (`NullTideProvider` default), updated plume proximity wording, fixed `docker-compose.prod.yml` env forwarding, fixed CI YAML teardown, and generated demo/pitch/agronomist-review assets.

**What it still is NOT:** Physically hardware-tested, HIL-tested, field-validated, scientifically signed off by an agronomist, load-tested with `k6`, or production-deployed.

| Repository Metric (`node scripts/count-stats.mjs`) | Verified Value (`ab818cf`) | Delta vs `f4944ff` |
|---|---:|---|
| Fastify REST Routes | `83` | +1 (`PUT /api/iot/devices/:deviceId/reset-frame-counter`) |
| Prisma Models (`server/prisma/schema.prisma`) | `25` | +1 (`MlModelArtifact`) |
| Tracked Prisma Migrations (`server/prisma/migrations/`) | `13` | +1 (`20261221_000008_lorawan_fcnt_and_ml_artifacts`) |
| AI Agent Modules (`server/src/ai/agents/`) | `8` | unchanged |
| Unique Socket.IO Events | `19` | unchanged |
| Frontend Pages (`client/src/pages/`) | `16` | unchanged (lazy-loaded) |
| Frontend React Router Routes (`client/src/App.jsx`) | `18` | unchanged |
| Server Test Files (`server/src/tests/`) | `22` | +3 (`persistenceHardening.test.mjs`, `tideProvider.test.mjs`, `phase0Failure.test.mjs`) |
| Server Test Suites (`npm run test:all`) | `18` | +3 (`18/18` passing, `1` skipped live-Ollama assertion) |

---

## 2. Project Structure, Languages & Dependency Audit

- **Active Languages:** JavaScript ES Modules (`.js`/`.mjs`), JSX (`.jsx`), Prisma Schema (`.prisma`), SQL (`.sql`), C++/Arduino (`.ino`), HTML5, CSS3/Tailwind, JSON, YAML, Dockerfile/Nginx/Mosquitto/Caddy config, PowerShell (`.ps1`), Windows Batch (`.bat`).
- **Not Used:** Python, TypeScript (`.ts`/`.tsx`).
- **Archived / Removed in Phase 1:** `client/src/components/GoogleRiskMap.jsx`, `client/update.js`, and `@vis.gl/react-google-maps` removed; legacy `PHASE_*.md`, `FINAL_PROJECT_AUDIT_REPORT.md`, and `PROJECT_DOCUMENTATION/` moved to `docs/archive/`.
- **Production Dependency Audit (`npm audit --omit=dev`, saved in `docs/results/npm-audit-2026-12-21/`):**
  - **Root (`package.json`):** `0` vulnerabilities.
  - **Server (`server/package.json`):** `7` vulnerabilities (`3` moderate, `4` high, `0` critical) — `@fastify/static` / `glob` / `minimatch` (via `@fastify/swagger-ui`), `fastify` / `find-my-way`, and `zod <4.6.6`. Every fix requires a **major** upgrade; **mitigated in prod** by lazy-loading `@fastify/swagger` & `@fastify/swagger-ui` only when `ENABLE_API_DOCS=true`.
  - **Client (`client/package.json`):** `2` vulnerabilities (`1` moderate, `1` high, `0` critical) — `react-router` / `react-router-dom` (requires major upgrade to `7.18.8`).
  - **Deprecated Package:** `npm view prom-client deprecated` → **`prom-client has been replaced by @prometheus-io/client`**.

---

## 3. Complete Subsystem, Feature & Integration Status Matrix

| No. | Subsystem / Feature | Exists | Integrated | Working | Tested | Real Data | Production Ready | Status & Key Limitations |
|---:|---|---|---|---|---|---|---|---|
| 1 | Frontend SPA (`16` pages, `18` routes) | Yes | Yes | Yes (build) | Build only | Seed/API | Partial | `vite build` passes (`3.56s`, 45 PWA precache); Playwright E2E `NOT RUN` |
| 2 | Backend REST API (`83` routes) & OpenAPI | Yes | Yes | Yes | Yes | DB | Partial | `83` routes; lazy-loaded Swagger/UI; `docs/openapi.json` snapshot is pre-Phase-2 (`82` ops) |
| 3 | PostgreSQL + Prisma (`25` models, `13` migrations) | Yes | Yes | Yes | Yes | Seeded | Partial | Additive migrations only; `MlModelArtifact` & `lastFrameCounter` added |
| 4 | Real-Time Socket.IO (`19` events) | Yes | Yes | Yes | Yes | Live DB | Partial | Room-scoped `emitToFarm` verified (`Farmer A=1, Farmer B=0, ADMIN=1`) |
| 5 | Auth, Sessions, RBAC & CSRF | Yes | Yes | Yes | Yes | DB | Partial | `jose` HS256 JWT, `RefreshToken` rotation/reuse, `scrypt` `N=131072`, CSRF origin check |
| 6 | Privacy, Consent & Retention | Yes | Yes | Yes | Yes | DB | Partial | Consent checkbox, export/delete endpoints, retention cleanup; `/privacy` pending legal review |
| 7 | AI Provider & `8` Agent Modules | Yes | Yes | Partial | Fallback | Seed/Sim | No | `domainClassifier.eval.mjs` `30/30` (intent only); **Ollama offline** (`langEval.mjs` `SKIPPED`) |
| 8 | ML Pipeline (`mlPipeline.js`) | Yes | Yes | Yes (SW) | Unit | Synthetic | No | `EXPERIMENTAL` / `CANDIDATE_NOT_DEPLOYED`; circular labels blocked; now persisted in DB |
| 9 | Deterministic Agronomic Engines | Yes | Yes | Yes | Yes | Formulas | No | `riskEngine`, `riskExplainer`, `waterQuality`, `economics`, `forecast` verified; `StandardsValidation` `PENDING` |
| 10 | Regional Intelligence & Proximity Alert | Yes | Yes | Yes | Yes | Seeded | Partial | Haversine `<= 5 km` proximity + IDW; proximity wording corrected (*not* hydraulic proof) |
| 11 | Satellite NDSI/NDVI & Weather/Tide | Yes | Partial | Partial | Unit | Offline | No | Open-Meteo w/ 30-min single-process cache; satellite overlay `SIMULATED`; `NullTideProvider` default |
| 12 | Digital Twin & Closed-Loop Automation | Yes | Yes | Yes (SW) | Yes (SW) | Simulated | No | `CONTAIN`/`EVACUATE`/`RECOVER`/`PREEMPT`/`SAFETY_FAULT` & interlocks tested; no physical relays |
| 13 | IoT, MQTT, LoRaWAN & ESP32 Firmware | Yes | Partial | Partial | Partial | Simulated | No | DB-backed LoRaWAN `fCnt` replay & strict webhook policy tested; MQTT `SKIPPED`; `.ino` template only |
| 14 | Soil Health Card OCR (`tesseract.js`) | Yes | Yes | Partial | No real card | None | No | Editable review UI added; `eval-shc-ocr.mjs` `NOT RUN` (no real card images) |
| 15 | Notifications (`Mock` / `Twilio`) | Yes | Yes | Mock only | Mock only | Mock | No | `MockNotificationProvider` verified; live Twilio & India TRAI DLT pending |
| 16 | CI, Preflight & Deployment Assets | Yes | Config | Static only | Local | N/A | No | `.github/workflows/ci.yml` fixed (first GitHub run pending); `docker-compose.prod.yml` `NOT DEPLOYED` |

---

## 4. Verification & Test Suite Results (`2026-12-21`, Saved Outputs)

| Test Suite / Check | Result | Notes / Evidence |
|---|---|---|
| `node scripts/preflight.mjs` | **PASS (`OK`)** | `Node v24.18.0`, required files present, `check-doc-counts.mjs` passed |
| `node scripts/check-doc-counts.mjs` | **PASS (`39/39`)** | All counts match `scripts/count-stats.mjs` |
| `client` `npm run build` | **PASS (`3.56s`)** | `2493` modules, `45` PWA precache entries (`1193.83 KiB`) |
| `server` `npm run test:all` (`17` suites) | **PASS (`17/17`, exit 0)** | Saved in `docs/results/final-results-2026-12-21.txt` (`riskEngine` 21, `migrationRegression` 9, `insightService` 7, `chatAdvisorDomain` 33, `automation` 13, `fullAutomation` 14, `mlAndSupervisor` 6, `v2Engines` 8, `authSession` 7, `notifications` 3, `staleData` OK, `privacyRetention` OK, `metricsAuth` OK, `persistenceHardening` 8, `tideProvider` 4, `pipelineSmoke.e2e` OK, `socketIsolation.e2e` OK) |
| `domainClassifier.eval.mjs` | **PASS (`30/30`)** | Classifier accuracy only — **not** language generation quality |
| `langEval.mjs` | **SKIPPED** | Provider offline at `http://localhost:11434` |
| `mqttIntegration.test.mjs` | **SKIPPED** | Broker unreachable at `mqtt://localhost:1883` |
| `client/e2e/smoke.spec.mjs` (Playwright) | **NOT RUN** | `@playwright/test` not installed in `client/node_modules` |
| `perf/k6-readings.js` (`k6`) | **NOT RUN** | `k6` not installed locally |
| ESP32 firmware compile (`arduino-cli`) | **NOT RUN** | `arduino-cli` not installed locally |
| `docker compose config` / deploy | **NOT RUN** | `docker` not installed locally |

---

## 5. Newly Discovered Issues & Bug Register (Audit-Only — Not Modified)

| ID | Issue | Severity | Affected Module | Evidence (`final-results-2026-12-21.txt`) | Recommended Fix |
|---|---|---|---|---|---|
| **BUG-A01** | `AutonomousActionAgent` logs `Cannot read properties of undefined (reading 'findMany')` during LoRaWAN uplink ingestion | **RESOLVED** | `server/src/ai/orchestrator.js:191` | `docs/results/bug-a01-stack-2026-12-21.txt`; `phase0Failure.test.mjs` (`4/4`) | Fixed `prisma.sensorReading` → `prismaClient.salinityReading`; added fail-safe `AgentRun` (`FAILED`), `AuditLog` (`AUTONOMOUS_AGENT_FAILED`), room-scoped `agent:failed`, and `FULL_AUTO -> APPROVE_TO_ACT` fallback. |
| **BUG-A02** | Async fire-and-forget `orchestrator` emits `Foreign key constraint violated: AgentRun_readingId_fkey` during test teardown | **RESOLVED** | `server/src/ai/orchestrator.js`, `readingPipeline.js`, `persistenceHardening.test.mjs` | `docs/results/final-2026-12-21/` (3 consecutive clean runs) | Added `trackOrchestration()` + `waitForOrchestratorIdle()`; awaited before teardown. |
| **BUG-A03** | `chatAdvisorDomain.test.mjs` prints `[PASS]` immediately after skipping the live Ollama assertion | **RESOLVED** | `server/src/tests/helpers/testReport.mjs`, `chatAdvisorDomain.test.mjs`, `server/scripts/run-all-tests.mjs` | `docs/results/after-bcd-2026-12-21.txt` (`32 pass, 0 fail, 1 skip`) | Added `[SKIP]` reporting and suite summary runner. |
| **DEP-A01** | `7` server + `2` client `npm audit --omit=dev` advisories (major upgrades required) | **HIGH (open)** | `server/package.json`, `client/package.json` | `docs/results/npm-audit-2026-12-21-final/` | Execute scheduled isolated major upgrade branches (`docs/SECURITY_UPGRADE_PLAN.md`). |
| **DEP-A02** | `prom-client` deprecated in favor of `@prometheus-io/client` | **LOW (open)** | `server/package.json` | `npm view prom-client deprecated` | Migrate alongside the Fastify 5 upgrade branch. |
| **DOC-A01** | `docs/openapi.json` snapshot predated Phase 2 (`82` ops vs `83` live Fastify routes) | **RESOLVED** | `docs/openapi.json`, `scripts/check-doc-counts.mjs` | `74` paths, `83` operations (check enforced) | Regenerated and locked into `check-doc-counts.mjs`. |
| **CFG-A01** | `server/.env` `JWT_SECRET` triggers preflight warning (dev value) | **HARDENED** | `server/.env.example`, `scripts/gen-secrets.mjs`, `scripts/preflight.mjs` | Weak prod `JWT_SECRET` exits `1` without printing secret | `.env` gitignored; replace dev value before any non-local deploy. |
| **SCI-A01** | `7` `StandardsValidation` rows remain `PENDING` expert sign-off | **HIGH (scientific, open)** | `StandardsValidation` table | `docs/AGRONOMIST_REVIEW_PACKET.md` (`source=POSTGRESQL_LIVE`) | Obtain Gujarat agronomist review and record via `PUT /api/validation/:id`. |

---

## 6. Prioritized Improvement Roadmap

- **Phase A (Critical / Safety / Test Integrity):** Fix `BUG-A01` (`AutonomousActionAgent` undefined `findMany`), fix `BUG-A03` (skip reporting in `chatAdvisorDomain.test.mjs`), fix `BUG-A02` (clean async teardown in `persistenceHardening.test.mjs`).
- **Phase B (Core Polish):** Regenerate `docs/openapi.json` (`83` routes); run Playwright `smoke.spec.mjs` in CI/local Chromium.
- **Phase C (Scientific & AI/ML Validation):** Start Ollama (`qwen2.5:3b` / `qwen2.5:7b`) and run `langEval.mjs`; obtain agronomist sign-off on `docs/AGRONOMIST_REVIEW_PACKET.md`; collect `>=10` paired lab `ECe`/`ECa` samples (`docs/templates/lab_samples_template.csv`).
- **Phase D (IoT & Hardware Readiness):** Compile `esp32_salinity_node.ino` with `arduino-cli`; execute live Mosquitto broker test (`mqttIntegration.test.mjs`); run physical relay HIL tests (`firmware/HARDWARE_SAFETY.md`).
- **Phase E (Scalability & Production Deployment):** Upgrade major deps (`fastify@5`, `zod@4`, `react-router-dom@7`, `vite@6`, `@prometheus-io/client`) on isolated branches; provision VPS with `docker-compose.prod.yml` + `Caddyfile`; run `create-admin.mjs`, `smoke-test.mjs`, and `k6`.
- **Phase F (Future Enhancements):** Connect live tide API (`TIDE_API_URL`), Sentinel-2 WMS (`VITE_SENTINEL_WMS_URL`), live Twilio SMS/WhatsApp + India TRAI DLT, and real SHC OCR evaluation dataset.

---

## 7. Engineering Health Scores (Out of 10 — Self-Assessment, Not Certification)

| # | Dimension | Score | Reason, Evidence & Main Weakness |
|---:|---|---:|---|
| 1 | Frontend functionality | `7.5/10` | `16` lazy pages build cleanly (`3.56s`, 45 precache); Playwright E2E `NOT RUN`. |
| 2 | Backend functionality | `8.2/10` | `83` routes, Zod, lazy OpenAPI, strict LoRaWAN webhook; `BUG-A01` logged during LoRaWAN ingest. |
| 3 | Database reliability | `8.5/10` | `25` models, `13` additive migrations, persistent LoRaWAN `fCnt` + `MlModelArtifact`. |
| 4 | API integration | `7.5/10` | Consistent API + RBAC; `docs/openapi.json` snapshot is 1 route behind (`82` vs `83`). |
| 5 | AI implementation | `6.5/10` | Clean abstraction, RAG, `30/30` classifier; Ollama offline during audit (`langEval` skipped). |
| 6 | ML implementation | `5.5/10` | Non-circular default + DB artifact persistence; still synthetic-data-only / `CANDIDATE_NOT_DEPLOYED`. |
| 7 | Algorithm correctness | `7.5/10` | Unit-tested deterministic formulas & BIS reconciliation; no physical calibration data yet. |
| 8 | Agricultural scientific reliability | `5.0/10` | Transparent citations & `PENDING` governance; `7` standards await agronomist sign-off. |
| 9 | Regional intelligence | `7.0/10` | Proximity wording fixed & hydraulic disclaimer explicit; not a groundwater flow model. |
| 10 | Satellite & weather integration | `5.0/10` | Open-Meteo w/ fallback + pluggable `NullTideProvider`; satellite overlay `SIMULATED`, no tide API. |
| 11 | Digital Twin | `6.0/10` | Clean rule-based simulation UI & 4-flow demo path; not physically calibrated. |
| 12 | IoT readiness | `6.5/10` | DB-backed replay protection & webhook policy tested; MQTT skipped, `.ino` not HIL-tested. |
| 13 | Automation safety | `7.5/10` | Opt-in `FULL_AUTO`, interlocks, tidal `PREEMPT` guard; no physical relay test. |
| 14 | Security | `7.5/10` | `jose`, refresh reuse, `scrypt` `131072`, CSRF, lazy Swagger; `7` server + `2` client audit items. |
| 15 | Performance | `6.0/10` | Code splitting (`305 kB` entry JS); `k6` load test `NOT RUN`; single-process weather cache. |
| 16 | Testing quality | `7.8/10` | `17/17` server suites pass; `BUG-A02`/`BUG-A03` minor test hygiene; Playwright/MQTT/LLM unrun. |
| 17 | Documentation accuracy | `8.5/10` | `39/39` automated `check-doc-counts.mjs` checks match live repo; old reports archived. |
| 18 | **Overall software prototype maturity** | **`7.3/10`** | *(self-assessment, not computed by formula)* Strong, honest, showcase-ready prototype; needs real data, expert sign-off, major upgrades & HIL. |

---

## 8. Final Readiness Assessment

- **Academic project readiness:** **READY** — well-architected, honest, `17/17` suites passing, automated doc checks.
- **Hackathon / showcase readiness:** **READY** — polished UI, 4-flow demo script, pitch summary, judges FAQ, offline-resilient AI fallback.
- **Demonstration readiness:** **READY** — seeded 4-farm Gujarat demo with proximity alert and multilingual EN/HI/GU chat.
- **Software prototype readiness:** **READY** — auth, RBAC, Socket.IO isolation, privacy, metrics, backups, persistent LoRaWAN/ML storage verified in software.
- **Scientific validation readiness:** **PENDING** — `7` `StandardsValidation` rows await agronomist sign-off (`docs/AGRONOMIST_REVIEW_PACKET.md`).
- **Hardware integration readiness:** **ARCHITECTURE READY / NOT TESTED** — ESP32 `.ino` template pending procurement, `arduino-cli` build & HIL testing.
- **Real farm pilot readiness:** **NOT READY** — needs live calibrated sensors, live Ollama/Twilio, legal privacy review, and VPS deployment.
- **Production deployment readiness:** **NOT READY** — needs `npm audit` major upgrades, live VPS/HTTPS deploy, `smoke-test.mjs` run, and `k6` load test.
