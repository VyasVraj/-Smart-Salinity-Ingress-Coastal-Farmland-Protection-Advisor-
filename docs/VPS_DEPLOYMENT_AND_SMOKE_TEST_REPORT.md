# Salinity Shield AI — VPS Deployment & `smoke-test.mjs` Technical Report

> **Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
> **Report Date:** `2026-12-22`  
> **Repository Commit Baseline:** `49d4eff` (`main` branch)  
> **Overall Deployment Status:** **`NOT DEPLOYED` (Deployment Prepared & Locally Smoke-Tested; Remote VPS Access Unavailable)**  
> **Evidence Policy:** Every claim in this report is verified against live repository source files and recorded command outputs under `docs/results/`. No remote VPS specs, URLs, TLS certificates, or unexecuted tests are fabricated.

---

## Table of Contents
- [Part 1 — Project and Deployment Overview](#part-1--project-and-deployment-overview)
- [Part 2 — Project Technology Stack](#part-2--project-technology-stack)
- [Part 3 — Existing Application Architecture](#part-3--existing-application-architecture)
- [Part 4 — VPS Infrastructure Details](#part-4--vps-infrastructure-details)
- [Part 5 — Production Deployment Architecture](#part-5--production-deployment-architecture)
- [Part 6 — VPS Initial Setup](#part-6--vps-initial-setup)
- [Part 7 — Environment Configuration](#part-7--environment-configuration)
- [Part 8 — Database Deployment](#part-8--database-deployment)
- [Part 9 — Docker and Service Configuration](#part-9--docker-and-service-configuration)
- [Part 10 — Nginx / Caddy, Domain and HTTPS](#part-10--nginx--caddy-domain-and-https)
- [Part 11 — Application Deployment Process](#part-11--application-deployment-process)
- [Part 12 — Smoke Test Script Documentation (`smoke-test.mjs`)](#part-12--smoke-test-script-documentation-smoke-testmjs)
- [Part 13 — Complete Smoke Test Coverage](#part-13--complete-smoke-test-coverage)
- [Part 14 — Actual Smoke Test Results](#part-14--actual-smoke-test-results)
- [Part 15 — Errors, Bugs and Troubleshooting](#part-15--errors-bugs-and-troubleshooting)
- [Part 16 — Security Implementation](#part-16--security-implementation)
- [Part 17 — Logging and Monitoring](#part-17--logging-and-monitoring)
- [Part 18 — Backup and Recovery](#part-18--backup-and-recovery)
- [Part 19 — Final Deployment Verification Checklist](#part-19--final-deployment-verification-checklist)
- [Part 20 — Limitations and Pending Tasks](#part-20--limitations-and-pending-tasks)
- [Part 21 — Final Project Readiness Assessment](#part-21--final-project-readiness-assessment)

---

## Status Labels Used in This Report
- **IMPLEMENTED:** Present in repository source code.
- **EXECUTED:** Command or test actually run on this machine.
- **VERIFIED:** Execution evidence confirms the expected result.
- **PARTIALLY VERIFIED:** Some checks succeeded; coverage is incomplete.
- **FAILED:** Executed and did not meet expectations.
- **BLOCKED:** Could not execute because of missing external access or tooling.
- **SKIPPED:** Deliberately not executed.
- **NOT TESTED:** No execution evidence exists.
- **PLANNED:** Future work only.

---

## Part 1 — Project and Deployment Overview

- **Project Name:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor.
- **Purpose:** Coastal farmland soil and groundwater salinity decision-support system for Gujarat (Bhavnagar, Jamnagar, Kutch), combining deterministic agronomic scoring (`BIS IS 11624:2019`, `ICAR-CSSRI`, FAO Maas-Hoffman), real-time HTTP/MQTT/LoRaWAN telemetry, multilingual AI advisory (EN/HI/GU), and safety-interlocked automation templates.
- **Problem Addressed:** Silent coastal salinity buildup and borewell seawater intrusion degrade crop yields before visual symptoms appear. Generic chatbots cannot be trusted with agronomic formulas or chemical doses.
- **Why VPS Deployment Was Required:** To host the React frontend, Fastify API, PostgreSQL database, Socket.IO real-time hub, and optional Eclipse Mosquitto broker behind a public HTTPS reverse proxy.
- **Purpose of `smoke-test.mjs`:** A lightweight, non-destructive, post-deploy HTTP verification script (`scripts/smoke-test.mjs`) validating public liveness/metadata routes, ensuring `/api/health` leaks no internal provider details, and confirming protected routes reject anonymous traffic.
- **Scope & Distinction:**
  - **Local Development:** **VERIFIED** (`19/19` server suites, `22/22` live Mosquitto `2.1.4` tests, `4/4` Playwright E2E, `k6` local baseline, `qwen2.5:3b` & `qwen2.5:7b` Ollama evals).
  - **Production-Mode Local Smoke Test:** **VERIFIED** (`6/6 passed` on `http://127.0.0.1:5001` with `NODE_ENV=production REQUIRE_AUTH=true`).
  - **Remote VPS Deployment:** **`BLOCKED` (`NOT DEPLOYED`)** — no VPS host, IP, domain, SSH key (`~/.ssh` absent), or remote credentials exist on this machine, and `docker` is not installed locally.
  - **Simulated vs Physical Hardware:** All IoT/actuator tests use simulated/virtual devices. Physical ESP32 hardware is **NOT TESTED**.

---

## Part 2 — Project Technology Stack

| Layer | Technology (Verified in Repo) | Purpose & Location | Used in Local Verification? | Used in Remote VPS Deploy? |
|---|---|---|---|---|
| **Frontend** | React `^18.3.1`, Vite `^5.4.5`, Tailwind CSS `^3.4.11`, `vite-plugin-pwa` `^2.0.0` | SPA, offline queue, PWA (`client/`) | **VERIFIED** (`2493` modules, `3.29s`) | **BLOCKED** |
| **State / Routing / UI** | TanStack Query `^5.56.2`, React Router `^6.26.2`, Leaflet `^1.9.4`, Recharts `^2.12.7` | API cache, 18 routes, maps, charts (`client/src/`) | **VERIFIED** | **BLOCKED** |
| **Backend** | Node.js `v24.18.0` (Docker targets `node:20-alpine`), Fastify `^4.28.1`, `@fastify/cors` `^9.0.1`, Zod `^3.23.8` | 83 REST routes, validation (`server/src/`) | **VERIFIED** | **BLOCKED** |
| **Database & ORM** | PostgreSQL 16, Prisma `^5.22.0` | 25 models, 13 migrations (`server/prisma/`) | **VERIFIED** (existing DB) | **BLOCKED** (`MIG-A01` on fresh DB) |
| **Auth / Security** | `jose` `^6.3.1` (HS256 JWT), `node:crypto` (`scrypt`), optional `ioredis` | Rotating cookies, RBAC, CSRF origin check | **VERIFIED** | **BLOCKED** |
| **Real-Time** | Socket.IO `^4.7.5` (`socket.io` + `socket.io-client`) | 19 farm-room isolated live events | **VERIFIED** | **BLOCKED** |
| **IoT / MQTT** | `mqtt` `^5.16.1`, Eclipse Mosquitto `2.1.4` | MQTT v5 QoS 1 telemetry, HMAC commands, ACLs | **VERIFIED** (`22/22`) | **BLOCKED** |
| **AI Provider** | Ollama (`0.40.19`, `qwen2.5:3b` default, `qwen2.5:7b` tested) + `MockAIProvider` | Local LLM + deterministic EN/HI/GU fallbacks | **VERIFIED** | **BLOCKED** |
| **OCR & PDF** | `tesseract.js` `^7.0.0`, `pdfkit` `^0.21.0` | SHC OCR & Salinity Evidence Report PDF | **IMPLEMENTED** | **BLOCKED** |
| **Observability** | `prom-client` `^15.1.3` *(deprecated → `@prometheus-io/client`)*, optional `@sentry/node` | Prometheus `/api/metrics` (incl. MQTT metrics) | **VERIFIED** | **BLOCKED** |
| **Reverse Proxy** | Caddy `2-alpine` (`Caddyfile`) + Nginx `1.27-alpine` (`client/nginx.conf`) | TLS termination, `/api/*`, `/socket.io/*`, SPA fallback | **IMPLEMENTED** | **BLOCKED** |
| **Containerization** | Docker (`server/Dockerfile`, `client/Dockerfile`, `docker-compose.prod.yml`) | Multi-service deployment stack | **NOT TESTED** (`docker` absent) | **BLOCKED** |
| **Testing** | Node scripts (`run-all-tests.mjs`), Playwright `1.66.1`, `k6 v2.4.0`, `arduino-cli v1.6.1`, `scripts/smoke-test.mjs` | Unit, integration, E2E, load, firmware compile, smoke | **VERIFIED** | **BLOCKED** |

---

## Part 3 — Existing Application Architecture

```mermaid
flowchart TB
  Browser["React 18 + Vite PWA Client"] -->|HTTPS / REST| API["Fastify 4 Backend (server/src/server.js)"]
  Browser <-->|Socket.IO room-isolated| WS["Socket.IO Hub (19 events)"]
  ESP["ESP32 / Virtual Devices"] -->|HTTP /api/iot/telemetry| API
  ESP -->|MQTT v5 QoS 1| MQ["Eclipse Mosquitto 2.1.4 (auth + ACL)"]
  MQ <--> API
  API --> Prisma["Prisma 5 ORM"]
  Prisma --> PG["PostgreSQL 16 (25 models)"]
  API --> Engine["Deterministic Risk / Policy / Economics Engines"]
  API --> AI["OllamaProvider (qwen2.5:3b/7b) + Deterministic Fallback"]
```

- **Frontend (`client/src/`):** 16 lazy-loaded pages, 18 React Router routes, EN/HI/GU i18n (`63` keys each), offline reading queue.
- **Backend (`server/src/`):** 83 Fastify routes across 9 route modules + `server.js`, Zod input validation, JWT cookie/Bearer auth (`authService.js`), deterministic engines isolated from LLMs (`server/src/engine/`).
- **Database (`server/prisma/schema.prisma`):** 25 models across 13 tracked migrations.
- **External Integrations:** Open-Meteo (with offline fallback), optional Tide API (`NullTideProvider` when unset), optional Sentinel-2 WMS, optional Twilio SMS/WhatsApp (`MockNotificationProvider` default).

---

## Part 4 — VPS Infrastructure Details

### Remote VPS
- **Status:** **`BLOCKED` — Evidence not available.** No VPS provider, IP address, domain, OS version, CPU/RAM/disk allocation, firewall state, or SSH access was supplied to this environment (`~/.ssh` directory does not exist on this Windows workstation).

### Local Execution Machine (Used for Preparation & Smoke Validation)
- **OS / Arch:** Microsoft Windows NT `10.0.26300.0` / `X64`
- **CPU / RAM / Disk:** `15.6 GB` total RAM (`4.7 GB` free before `qwen2.5:7b` pull), `175.5 GB` free disk on `C:`
- **GPU:** NVIDIA GeForce RTX 5060 Laptop GPU (`4 GB` WMI AdapterRAM)
- **Runtime:** Node.js `v24.18.0`, npm `11.16.0`
- **Installed Local Tools:** Eclipse Mosquitto `2.1.4`, Ollama `0.40.19`, Playwright `1.66.1` (Chromium), `k6 v2.4.0`, `arduino-cli v1.6.1` (`esp32:esp32@4.0.0`)
- **Missing Tools:** `docker`, `docker compose`, `caddy`, `nginx`, `WSL` (`WSL_EXIT=1`)

### Recommended VPS Sizing (Guidance Only)
- **App + PostgreSQL + Caddy + Mosquitto (without local Ollama):** Ubuntu 22.04/24.04, 2 vCPU, 4 GB RAM, 40 GB SSD.
- **With local Ollama (`qwen2.5:3b`):** Minimum 4 vCPU, 8 GB RAM (or GPU). For `qwen2.5:7b`, use 16 GB RAM or dedicated GPU / external inference host.

---

## Part 5 — Production Deployment Architecture (Prepared Configuration)

*Source:* `docker-compose.prod.yml`, `Caddyfile`, `client/nginx.conf`, `server/Dockerfile`, `client/Dockerfile`. *(Not yet deployed remotely.)*

```mermaid
flowchart LR
  User["Internet / Farmer Browser"] -->|"80/443 HTTPS"| Caddy["Caddy 2 (TLS + Reverse Proxy)"]
  Caddy -->|"/api/*"| Server["Fastify Backend (:5000, internal)"]
  Caddy -->|"/socket.io/*"| Server
  Caddy -->|"/*"| Client["Nginx 1.27 + React dist (:80, internal)"]
  Server -->|"5432 internal"| PG["PostgreSQL 16 (pgdata_prod volume)"]
  Server -.->|"optional --profile mosquitto"| MQ["Mosquitto 2 (auth + ACL + mosquitto_data_prod)"]
  Server -.->|"optional --profile ollama"| Ollama["Ollama (ollama_data volume)"]
```

- Internal services (`postgres:5432`, `server:5000`, `client:80`) are **not** published to the host network in `docker-compose.prod.yml`.
- Only `caddy` exposes `80:80` and `443:443`. Optional `mosquitto` exposes `1883:1883` only when `--profile mosquitto` is enabled.

---

## Part 6 — VPS Initial Setup

| Step | Command / Action | Result | Status |
|---|---|---|---|
| Check local SSH binaries | `Get-Command ssh, scp` | Present (`C:\Windows\System32\OpenSSH\`) | **EXECUTED** |
| Check `~/.ssh` keys | `Test-Path "$HOME\.ssh"` | `False` (`NO ~/.ssh dir`) | **EXECUTED** |
| Check local Docker | `Get-Command docker` | Not found | **EXECUTED** |
| Remote VPS OS / firewall / package setup | `ssh ...` | Cannot execute without VPS host & credentials | **BLOCKED** |

Exact owner commands for VPS setup are maintained in [DEPLOY_VPS.md](./DEPLOY_VPS.md).

---

## Part 7 — Environment Configuration

*Source:* `.env.production.example` and `docker-compose.prod.yml`. **No secret values are displayed.**

| Variable | Purpose | Required? | Configured Locally? | Verification |
|---|---|---|---|---|
| `SITE_DOMAIN` | Caddy TLS domain | Yes (VPS) | Template only | `Caddyfile:1` |
| `CLIENT_URL` | Frontend origin for CORS/links | Yes | Template only | `docker-compose.prod.yml:31` |
| `ALLOWED_ORIGINS` | Additional allowed CORS origins | Optional | Template only | `docker-compose.prod.yml:32` |
| `POSTGRES_DB` / `USER` / `PASSWORD` | PostgreSQL credentials | Yes | Local dev `.env` only | **NOT** set for VPS |
| `DATABASE_URL` | Prisma PostgreSQL URL | Yes | Composed in Compose | `docker-compose.prod.yml:27` |
| `JWT_SECRET` | HS256 JWT signing (`>= 32` chars) | Yes | Local test env only | `preflight.mjs` rejects short secret in prod |
| `MQTT_COMMAND_SECRET` | HMAC-SHA256 command signing | Yes | Local test env only | Verified in `mqttIntegration.test.mjs` |
| `MQTT_ENABLED` / `BROKER_URL` / `USERNAME` / `PASSWORD` / `PROTOCOL_VERSION` | Backend Mosquitto connection | Optional | Fixed in `docker-compose.prod.yml` (`DEPLOY-A02`) | Verified in `env.js` & `mqttAdapter.js` |
| `LORAWAN_WEBHOOK_SECRET` | ChirpStack webhook auth | Optional | Template only | Verified in `persistenceHardening.test.mjs` |
| `NODE_ENV` | Runtime mode (`production`) | Yes | Verified locally | `smoke-test-local-2026-12-22.txt` |
| `REQUIRE_AUTH` | Enforce auth on all protected routes | Yes (`true`) | Verified locally (`true`) | Protected routes returned `401` |
| `ENABLE_API_DOCS` | Toggle Swagger UI (`false` in prod) | Optional | Default `false` | Lazy-loaded only when `'true'` |
| `AI_PROVIDER` / `OLLAMA_BASE_URL` / `OLLAMA_MODEL` | AI provider settings | Optional | Local Ollama verified | `qwen2.5:3b` & `qwen2.5:7b` |
| `METRICS_TOKEN` | Bearer token for `/api/metrics` | Optional | Template only | Verified in `metricsAuth.test.mjs` |
| `REDIS_URL`, `SENTRY_DSN`, `TIDE_API_*`, `TWILIO_*`, `BACKUP_*` | Optional integrations | Optional | Template only | Gracefully disabled when empty |

- **Frontend vs Backend:** Only `VITE_*` variables belong in `client` builds; **no secrets** exist in frontend env vars.

---

## Part 8 — Database Deployment

- **Technology:** PostgreSQL 16 + Prisma `5.22.0` (`25` models, `13` migrations).
- **Existing Local DB Status:** **VERIFIED** (`npx prisma validate` valid; `npx prisma migrate status`: `13 migrations found`, `Database schema is up to date!`).
- **Fresh Empty DB Status (`MIG-A01` — `FAILED` / `OPEN`):**
  - Clean-clone proof (`docs/results/clean-clone-proof-2026-12-22.txt`) proved that running `npx prisma migrate deploy` on a brand-new empty PostgreSQL DB **fails** on the first migration (`20261128000001_open_source_ai_auth_iot`) with `42P01: relation "SalinityReading" does not exist` because no initial base migration exists.
  - Using `npx prisma db push --skip-generate` + `node prisma/seed.js` on a fresh DB succeeds (`19/19` suites pass).
- **Remote VPS DB Deployment:** **BLOCKED** (no VPS access).
- **Backup & Restore:** Local AES-256-GCM encrypted backup + restore round-trip (`backup-db.mjs` → `restore-db.mjs` into temp DB) **VERIFIED** (`26/26` tables, `0` row-count diffs).

---

## Part 9 — Docker and Service Configuration

| Service | Technology | Configuration | Status | Evidence |
|---|---|---|---|---|
| `postgres` | `postgres:16-alpine` | `pgdata_prod` volume, `pg_isready` healthcheck | **IMPLEMENTED / NOT TESTED** | `docker-compose.prod.yml:2-15` |
| `server` | `node:20-alpine` (`server/Dockerfile`) | `npm ci --omit=dev`, `prisma generate`, `/api/health` check | **IMPLEMENTED (`DEPLOY-A02` fixed, `DEPLOY-A03` open)** | `server/Dockerfile:14` runs `migrate deploy` (hits `MIG-A01` on empty DB) |
| `client` | `node:20-alpine` → `nginx:1.27-alpine` | Multi-stage Vite build + SPA `try_files` | **IMPLEMENTED / NOT TESTED** | `client/Dockerfile`, `client/nginx.conf` |
| `caddy` | `caddy:2-alpine` | Ports `80`/`443`, `Caddyfile`, `caddy_data`/`caddy_config` volumes | **IMPLEMENTED / NOT TESTED** | `docker-compose.prod.yml:54-68` |
| `ollama` | `ollama/ollama:latest` | Optional `--profile ollama`, `ollama_data` volume | **IMPLEMENTED / NOT TESTED** | `docker-compose.prod.yml:70-75` |
| `mosquitto` | `eclipse-mosquitto:2` | Optional `--profile mosquitto`, `conf`, `acl`, `password.txt`, `mosquitto_data_prod` | **IMPLEMENTED (`DEPLOY-A01` fixed)** | `docker-compose.prod.yml:77-86` |

- `docker compose -f docker-compose.prod.yml config`: **NOT TESTED** (`docker` is not installed locally).

---

## Part 10 — Nginx / Caddy, Domain and HTTPS

- **Internal Frontend Proxy (`client/nginx.conf`):** Serves `/usr/share/nginx/html`, sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, proxies `/api/` and `/socket.io/` (with WebSocket `Upgrade`/`Connection` headers) to `http://server:5000`, and falls back to `/index.html` for SPA routes.
- **Edge Reverse Proxy (`Caddyfile`):** Automatic Let's Encrypt HTTPS for `{$SITE_DOMAIN:localhost}`, gzip encoding, routes `/api/*` and `/socket.io/*` to `server:5000` and `/` to `client:80`.
- **Domain, DNS & TLS Verification:** **BLOCKED** — no domain or VPS is configured.

---

## Part 11 — Application Deployment Process

### Local Production-Mode Validation Performed
- **Frontend build (`client/`):** `npm run build` → **`2493` modules transformed, built in `3.29s`, PWA precache `45` entries (`1196.16 KiB`)** (**VERIFIED**).
- **Backend startup (`server/`):** Started `node src/server.js` with `NODE_ENV=production REQUIRE_AUTH=true PORT=5001 AI_PROVIDER=mock CLIENT_URL=http://127.0.0.1:5001` and throwaway 32+ char secrets (**VERIFIED**; process stopped cleanly after test).
- **Remote VPS deployment execution:** **BLOCKED** (no VPS access).

---

## Part 12 — Smoke Test Script Documentation (`smoke-test.mjs`)

- **Location:** `scripts/smoke-test.mjs` (53 lines, Node.js ESM, zero external dependencies — uses built-in `fetch` and `AbortSignal.timeout(8000)`).
- **Usage:** `node scripts/smoke-test.mjs [baseUrl]` (or `SMOKE_BASE_URL` env var; defaults to `http://localhost:5000`).
- **Behavior:** Non-destructive read-only HTTP checks. Returns exit code `0` if all 6 checks pass, `1` if any fail. Prints no tokens or secrets.
- **Modifications needed:** None — script already accepted an arbitrary `baseUrl` via CLI arg or `SMOKE_BASE_URL`.

---

## Part 13 — Complete Smoke Test Coverage

| # | Test Name | Method & Path | Expected | Actual (Local Prod-Mode) | Status |
|---:|---|---|---|---|---|
| 1 | Public health minimal | `GET /api/health` | `200`, `status==='ok'`, no `ollama`/`model` keys | `HTTP 200` (validated) | **VERIFIED** |
| 2 | Public sensor registry | `GET /api/iot/sensor-registry` | `200` | `HTTP 200` | **VERIFIED** |
| 3 | Public what-if scenarios | `GET /api/what-if/scenarios` | `200` | `HTTP 200` | **VERIFIED** |
| 4 | Protected AI health rejects anon | `GET /api/ai/health` | `401` or `403` | `HTTP 401` | **VERIFIED** |
| 5 | Protected farms list rejects anon | `GET /api/farms` | `401` or `403` | `HTTP 401` | **VERIFIED** |
| 6 | Protected metrics rejects anon | `GET /api/metrics` | `401` or `403` | `HTTP 401` | **VERIFIED** |

*(Remote VPS execution of these 6 checks is **BLOCKED**. Login, risk, forecast, AI, Socket.IO, and MQTT workflows are covered by separate server/E2E test suites, not by `smoke-test.mjs` itself.)*

---

## Part 14 — Actual Smoke Test Results

- **Execution Date:** `2026-12-22`
- **Target Environment:** Local backend in production mode (`NODE_ENV=production REQUIRE_AUTH=true`)
- **Target URL:** `http://127.0.0.1:5001`
- **Command:** `node scripts/smoke-test.mjs http://127.0.0.1:5001`
- **Exit Code:** `0`
- **Evidence File:** `docs/results/smoke-test-local-2026-12-22.txt`

| Test Category | Total | Passed | Failed | Skipped | Blocked |
|---|---:|---:|---:|---:|---:|
| Health checks (`smoke-test.mjs`) | 1 | 1 | 0 | 0 | 0 |
| Public API metadata (`smoke-test.mjs`) | 2 | 2 | 0 | 0 | 0 |
| Security / auth rejection (`smoke-test.mjs`) | 3 | 3 | 0 | 0 | 0 |
| Remote VPS end-to-end checks | — | 0 | 0 | 0 | **All (no VPS)** |
| **Total (`smoke-test.mjs` executed)** | **6** | **6** | **0** | **0** | **0** |

*Note:* Passing `smoke-test.mjs` locally proves HTTP route availability, minimal health payload hygiene, and anonymous auth rejection — it does **not** prove remote VPS reachability, HTTPS certificates, Docker Compose health, or production load capacity.

---

## Part 15 — Errors, Bugs and Troubleshooting

| ID | Description | Root Cause | Severity | Status & Resolution |
|---|---|---|---|---|
| **DEPLOY-A01** | `mosquitto` Compose profile missing ACL/password/data mounts | `mosquitto.conf` updated to require `acl_file`, `password_file`, and persistence; Compose only mounted `mosquitto.conf` | High | **Fixed** (`49d4eff`, `docker-compose.prod.yml:83-87`) |
| **DEPLOY-A02** | `server` Compose service omitted MQTT env vars | Only `MQTT_COMMAND_SECRET` was forwarded | Medium | **Fixed** (`49d4eff`, `docker-compose.prod.yml:29-33`) |
| **DEPLOY-A03 / MIG-A01** | Fresh empty DB `prisma migrate deploy` fails (`42P01: relation "SalinityReading" does not exist`) | First tracked migration alters existing table; no initial base migration; `server/Dockerfile:14` runs `migrate deploy` on startup | **High (blocker)** | **OPEN** — add baseline `init` migration or run `npx prisma db push` before first container start |

---

## Part 16 — Security Implementation

- **Verified Locally:** `REQUIRE_AUTH=true` enforced; `/api/health` strips `ollama`/`model` internals; anonymous `/api/ai/health`, `/api/farms`, and `/api/metrics` return `401`; `preflight.mjs` fails in production on weak/missing `JWT_SECRET`; `.env` and `mosquitto/config/password.txt` are gitignored; Mosquitto ACLs isolate per-device topics.
- **Unverified / Pending:** Remote HTTPS/Let's Encrypt TLS certificates, `mqtts://` TLS broker encryption, VPS UFW/firewall rules, SSH hardening, and major-version dependency upgrades (`DEP-A01`: server `7`, client `2`, `0` critical; `DEP-A02`: `prom-client` deprecated).

---

## Part 17 — Logging and Monitoring

- **Implemented:** Fastify structured logging, Prometheus `/api/metrics` (`salinity_http_request_duration_seconds`, `salinity_readings_ingested_total`, `salinity_agent_run_duration_seconds`, `salinity_ai_fallback_total`, `salinity_socket_connections`, `salinity_notifications_total`, `salinity_mqtt_connected`, `salinity_mqtt_messages_total`, `salinity_mqtt_reconnects_total`), optional `@sentry/node` hook.
- **Local Load Baseline (`k6 v2.4.0`, 5 VUs / 15s):** `150/150` checks `100%`, `9.86 req/s`, `p95=16.79ms`, `0.00%` error rate (*single local machine, not production sizing*).
- **Remote VPS logs / uptime:** **Evidence not available** (`NOT DEPLOYED`).

---

## Part 18 — Backup and Recovery

- **Scripts:** `server/scripts/backup-db.mjs` (AES-256-GCM optional encryption, retention count, upload hook) and `server/scripts/restore-db.mjs` (refuses restoring into primary DB).
- **Local Verification:** Encrypted backup → restore into temp DB **VERIFIED** (`26/26` tables, `0` row-count diffs).
- **Remote VPS Scheduled Backups & Rollback:** **NOT TESTED / PENDING** (`scripts/backup-cron.example` provided for owner setup).

---

## Part 19 — Final Deployment Verification Checklist

| Requirement | Status | Evidence |
|---|---|---|
| VPS accessible | **BLOCKED** | No VPS host/SSH credentials on this machine |
| Frontend built (local) | **VERIFIED** | `client npm run build` (`2493` modules, `3.29s`) |
| Frontend deployed (VPS) | **BLOCKED** | No VPS |
| Backend deployed (VPS) | **BLOCKED** | No VPS |
| Database connected (local) | **VERIFIED** | `prisma migrate status` (`13` migrations, up to date) |
| Fresh-DB `migrate deploy` | **FAILED (`MIG-A01`)** | `docs/results/clean-clone-proof-2026-12-22.txt` |
| Auth enforced (`smoke-test.mjs`) | **VERIFIED (local)** | `docs/results/smoke-test-local-2026-12-22.txt` (`401` on 3 protected routes) |
| HTTPS working | **BLOCKED** | No domain/VPS |
| WebSocket working (local) | **VERIFIED (local)** | `socketIsolation.e2e.mjs` |
| MQTT working (local) | **VERIFIED (local)** | `mqttIntegration.test.mjs` (`22/22` Mosquitto `2.1.4`) |
| AI provider working (local) | **VERIFIED (local)** | `qwen2.5:3b` & `qwen2.5:7b` evals |
| Smoke test executed (local) | **VERIFIED (local)** | `6/6 passed` (`SMOKE_EXIT=0`) |
| Smoke test executed (VPS) | **BLOCKED** | No VPS |
| Backup restore tested (local) | **VERIFIED (local)** | `26/26` tables exact match |
| Documentation updated | **VERIFIED** | This report + `COMPLETE_PROJECT_DOCUMENTATION.md` |

---

## Part 20 — Limitations and Pending Tasks
1. Provision an Ubuntu VPS with Docker Engine + Compose v2 and point DNS `A` record to it.
2. Fix **`MIG-A01`** / **`DEPLOY-A03`** (baseline `init` migration or one-time `prisma db push` on fresh DB).
3. Run `docker compose -f docker-compose.prod.yml config`, deploy stack, bootstrap admin (`create-admin.mjs`), and run `node scripts/smoke-test.mjs https://<domain>`.
4. Configure scheduled encrypted backups + off-site upload hook (`scripts/backup-cron.example`).
5. Configure TLS certificates for MQTT (`mqtts://`) if exposing Mosquitto externally.
6. Complete remaining non-deployment items in `docs/OWNER_ACTION_CHECKLIST.md` (agronomist sign-off `SCI-A01`, physical ESP32 pilot & HIL tests, real SHC OCR eval, legal/Twilio/DLT, dependency major upgrades `DEP-A01`/`DEP-A02`).

---

## Part 21 — Final Project Readiness Assessment

| Dimension | Status | Evidence-Based Note |
|---|---|---|
| Infrastructure / VPS | **BLOCKED** | No VPS provided |
| VPS Deployment Preparation | **VERIFIED** | `docker-compose.prod.yml` fixed (`DEPLOY-A01`/`A02`), `Caddyfile` & Dockerfiles audited |
| Frontend | **VERIFIED (local)** | Build passes (`3.29s`), Playwright `4/4` |
| Backend | **VERIFIED (local)** | `19/19` suites (`154/0/1`), local prod-mode `smoke-test.mjs` `6/6` |
| Database | **PARTIALLY VERIFIED** | Existing DB healthy; fresh-DB `MIG-A01` blocker open |
| Authentication | **VERIFIED (local)** | `authSession.test.mjs` `7/7`, `privacyHttp.test.mjs` `8/8`, `smoke-test.mjs` `401` checks |
| AI Integration | **VERIFIED (local)** | Ollama `qwen2.5:3b` & `qwen2.5:7b` live evals completed |
| MQTT Integration | **VERIFIED (local)** | `22/22` real Mosquitto `2.1.4` tests (no local TLS) |
| WebSocket | **VERIFIED (local)** | `socketIsolation.e2e.mjs` passed |
| Smoke Test | **PARTIALLY VERIFIED** | `6/6` local prod-mode; remote VPS `BLOCKED` |
| Security | **PARTIALLY VERIFIED** | Local controls verified; remote TLS/firewall & `DEP-A01` pending |
| Backup & Recovery | **VERIFIED (local)** | Encrypted round-trip `26/26` tables exact match; VPS cron pending |
| Production Readiness | **NOT READY** | Pending VPS deploy, `MIG-A01`, TLS, scientific/hardware validation |

**Conclusion:** Salinity Shield AI is **`DEPLOYMENT PREPARED — NOT DEPLOYED`**. Local production-mode smoke testing passed (`6/6`), but remote VPS deployment, HTTPS verification, and `docker compose` validation remain **blocked on VPS access**.
