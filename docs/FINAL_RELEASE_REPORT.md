# Salinity Shield AI — Final Release Report (`2026-12-21`)

> **Classification:** Software-verified, competition/funding-ready prototype with hardware-ready architecture.  
> **NOT** physically hardware-tested, HIL-tested, field-validated, agronomist-signed-off, or production-deployed.

## 1. Repository State & Verified Counts (`scripts/count-stats.mjs`)
- **Base Commit:** `f4944ff` (`main`)
- **Fastify REST Routes:** `83` (`+1` added in Phase 2: `PUT /api/iot/devices/:deviceId/reset-frame-counter`)
- **Prisma Models:** `25` (`+1` added in Phase 2: `MlModelArtifact`)
- **Prisma Migrations:** `13` (`+1` added in Phase 2: `20261221_000008_lorawan_fcnt_and_ml_artifacts`)
- **AI Agent Modules:** `8`
- **Unique Socket.IO Events:** `19`
- **Client Pages / Routes:** `16` lazy-loaded pages / `18` React Router routes
- **Server Test Files / `test:all` Suites:** `21` files / `17` suites in `npm run test:all`

## 2. Phase Commits Completed (`2026-12-21`)
| Phase | Commit | Summary |
|---|---|---|
| Phase 1 | `d4ea578` | Housekeeping (deleted `GoogleRiskMap.jsx` & `update.js`), renamed `GraniteStatusBadge` -> `AIStatusBadge`, deprecated `graniteExplanation`, archived old reports under `docs/archive/`, enhanced `count-stats.mjs`, added `check-doc-counts.mjs`, reconciled `COMPLETE_PROJECT_DOCUMENTATION.md`. |
| Phase 2 | `350bc45` | Additive migration `20261221_000008_lorawan_fcnt_and_ml_artifacts`, DB-backed atomic LoRaWAN frame-counter replay protection, strict `LORAWAN_WEBHOOK_SECRET` policy, ADMIN `reset-frame-counter` endpoint with audit log, `MlModelArtifact` persistence, single-instance cache notes, `persistenceHardening.test.mjs` (`8/8`). |
| Phase 3 | `c35da2c` | Confirmed `prom-client` deprecation (`@prometheus-io/client`), saved `npm audit --omit=dev` outputs, lazy-loaded `@fastify/swagger` & `@fastify/swagger-ui` behind `ENABLE_API_DOCS`, updated `AUDIT_FINDINGS.md` & `SECURITY_UPGRADE_PLAN.md`, added CI audit artifact upload. |
| Phase 4 | `92119a0` | Pluggable `TideProvider` (`NullTideProvider` default + optional `TIDE_API_URL` adapter), guarded tidal `PREEMPT` on `tide.available === true`, proximity-accurate plume wording + tooltip, Heatmap IDW disclaimer, `tideProvider.test.mjs` (`4/4`). |
| Phase 5 | `d3c3a9e` | Added blocking `doc-counts` CI job, fixed `if: always()` teardown in `ci.yml`, created `scripts/preflight.mjs`, synced `COMPLETE_PROJECT_DOCUMENTATION.md` (`39/39` checks). |
| Phase 6 | `77adbb9` | Saved honest local eval & tool checks (`docs/results/local-checks-2026-12-21.txt`). |
| Phase 7 | `aac7853` | Fixed `docker-compose.prod.yml` env forwarding, created `.env.production.example`, `scripts/smoke-test.mjs`, `server/scripts/create-admin.mjs`, updated `docs/DEPLOY_VPS.md` (`NOT DEPLOYED`). |
| Phase 8 | `b7116ad` | Created `docs/DEMO.md`, `docs/DEMO_SCRIPT.md`, `docs/PITCH.md`, `docs/FAQ_JUDGES.md`, updated `README.md`. |
| Phase 9 | `353a7d3` | Created `scripts/export-validation-packet.mjs`, generated `docs/AGRONOMIST_REVIEW_PACKET.md` (`7` live DB rows), created `docs/templates/outreach_email_agronomist.md` and `docs/OWNER_ACTION_CHECKLIST.md`. |
| Phase 10 | *(this commit)* | Final verification suite (`17` server suites + `client` build + `preflight.mjs` + `check-doc-counts.mjs`) saved to `docs/results/final-results-2026-12-21.txt`. |

## 3. Verification Matrix (Honest Labels)
- `server` `npm run test:all` (`17` suites): see `docs/results/final-results-2026-12-21.txt`.
- `domainClassifier.eval.mjs`: **`30/30` passed** (classifier accuracy only, NOT generation quality).
- `client` `vite build`: **passed** (45 PWA precache entries).
- `scripts/preflight.mjs` & `scripts/check-doc-counts.mjs`: **passed (`39/39` doc checks)**.
- `langEval.mjs` (Ollama generation quality): **`SKIPPED`** (Ollama offline at `http://localhost:11434`).
- `mqttIntegration.test.mjs`: **`SKIPPED`** (no MQTT broker at `mqtt://localhost:1883`).
- Playwright `client/e2e/smoke.spec.mjs`: **`NOT RUN`** (`@playwright/test` not installed locally).
- `k6`, `docker`, `mosquitto`, `arduino-cli`: **`NOT INSTALLED`** locally.
- VPS deployment (`docker-compose.prod.yml`): **`NOT DEPLOYED`**.

## 4. `npm audit --omit=dev` Summary (No `--force` Upgrades Run)
- **Root:** `0` vulnerabilities.
- **Server:** `7` vulnerabilities (`3` moderate, `4` high, `0` critical) — all require major upgrades (`@fastify/swagger-ui@6`, `fastify@5`, `zod@4`). Mitigated in prod by lazy-loading Swagger/UI only when `ENABLE_API_DOCS=true`.
- **Client:** `2` vulnerabilities (`1` moderate, `1` high, `0` critical) — requires `react-router-dom@7`.
- **Deprecated package:** `prom-client` -> `@prometheus-io/client`.

## 5. Next Actions for the Project Owner
See [OWNER_ACTION_CHECKLIST.md](./OWNER_ACTION_CHECKLIST.md) for external, hardware, deployment, legal, and agronomist sign-off tasks.
