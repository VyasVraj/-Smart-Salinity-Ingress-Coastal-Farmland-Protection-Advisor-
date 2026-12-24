# Salinity Shield AI

[![Salinity Shield AI CI](https://github.com/VyasVraj/-Smart-Salinity-Ingress-Coastal-Farmland-Protection-Advisor-/actions/workflows/ci.yml/badge.svg)](https://github.com/VyasVraj/-Smart-Salinity-Ingress-Coastal-Farmland-Protection-Advisor-/actions/workflows/ci.yml)

**Smart Salinity Ingress & Coastal Farmland Protection Advisor**

An event-driven, open-source multi-agent AI and IoT agricultural platform for monitoring soil and groundwater salinity, predicting trends, and delivering localized guidance to coastal farmers (designed for coastal Gujarat — Bhavnagar, Jamnagar, and Kutch — and portable worldwide).

> **Status & Known Limitations:**
> - **Verified (Software & CI):** `23/23` server test suites (`189/0/2` in `AI_PROVIDER=mock`), `5/5` Playwright E2E flows (`smoke` + `demo-flow`), `22/22` Eclipse Mosquitto `2.1.4` integration tests, `16/16` Prisma migrations from empty DB, `0` production `npm audit` vulnerabilities, `arduino-cli` ESP32 compile (`83%` flash / `15%` RAM), and GitHub Actions CI (`Run 51526035684`, `8/8` jobs green including `docker-prod`).
> - **Simulated:** Digital Twin actuators, sensor simulator, offline Sentinel-2 NDSI/NDVI overlay (unless `VITE_SENTINEL_WMS_URL` is configured), and synthetic ML training (`CANDIDATE_NOT_DEPLOYED`).
> - **Pending External:** Gujarat agronomist sign-off on `7` `StandardsValidation` rows, physical 14-day ESP32 + EC/TDS pilot & HIL relay testing, paired lab `ECe` samples, real Gujarat SHC OCR photos, live Twilio/DLT credentials, legal review of `/privacy`, and remote VPS + TLS deployment (`docs/OWNER_ACTION_CHECKLIST.md`).

---

## Key Capabilities & Implementation Status

| Feature | Status | Notes |
|---|---|---|
| Real-time Monitoring & Socket.IO | **Implemented & Tested** | Single-delivery Socket.IO updates without page refresh |
| Persistent PostgreSQL + Prisma | **Implemented & Tested** | Tracked Prisma migrations (`prisma/migrations/`) |
| Deterministic Risk Engine | **Implemented & Tested** | Transparent arithmetic (`riskEngine.js`) aligned with BIS IS 11624:2019 / ICAR-CSSRI / FAO guidance, pending expert validation |
| 6+2 AI Agent Architecture | **Implemented & Tested** | 6 core specialists + `ChatAdvisor` (grounded RAG citations) + `AutonomousActionAgent` |
| Provider-Independent AI (Ollama) | **Implemented & Tested** | Abstracted via `AIProvider` + `OllamaProvider` (`qwen2.5:3b` default) + deterministic fallbacks |
| Contextual Multi-Turn Chatbot | **Implemented & Tested** | English, Hindi (हिंदी), Gujarati (ગુજરાતી) with DB-persisted conversation history |
| Analytics & Experimental ML | **Implemented & Tested** | Forecast, What-If Simulator, Explainable Risk Score, Decision Trace, Risk Heatmap, OLS + bagged decision stumps (experimental) |
| Auth & Security | **Implemented & Tested** | Fail-safe `REQUIRE_AUTH=true` default, `scrypt` (`N=131072`) hashing, `jose` HS256 JWT + rotating `RefreshToken` reuse detection, CSRF origin check, rate limiting |
| Farmer Notifications (SMS/WA) | **Implemented (Mock Tested)** | `NotificationProvider` (`MockNotificationProvider` / `TwilioProvider`) + `NotificationLog` + E.164 preferences |
| IoT & MQTT Ingestion Layer | **Implemented (Software)** | Device registration, hashed API keys, telemetry validation, Mosquitto MQTT adapter; ESP32 firmware is `TEMPLATE - NOT HIL TESTED` |
| Docker Compose Deployment | **Implemented (Config)** | `docker-compose.yml` for PostgreSQL, Ollama, Mosquitto, Fastify, Nginx |

---

## Six-Agent Architecture

1. **Soil & Groundwater Monitoring Agent** (`monitoringAgent.js`)
2. **Salinity-Resistant Crop Advisory Agent** (`cropAdvisoryAgent.js`)
3. **Irrigation Advisory Agent** (`irrigationAgent.js`)
4. **Land Reclamation Agent** (`landReclamationAgent.js`)
5. **Farmer Alert Agent** (`farmerAlertAgent.js` — English, Hindi, Gujarati)
6. **Coastal Farmland Health Agent** (`coastalFarmlandHealthAgent.js` — holistic `HEALTH_SUMMARY`)

Risk-based activation (`selectAgents()`):
- **LOW**: Monitoring Agent (if worsening) + Coastal Farmland Health Agent
- **MEDIUM**: Monitoring + Crop Advisory (+ Farmer Alert if worsening) + Coastal Farmland Health Agent
- **HIGH / CRITICAL**: All 6 agents + Active Alert creation

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, TanStack Query, Recharts, Leaflet, Lucide React, Socket.IO Client
- **Backend:** Node.js, Fastify, Socket.IO, Prisma ORM, Zod, built-in `node:crypto` auth
- **Database:** PostgreSQL 16
- **AI Runtime:** Ollama (open-weight local/self-hosted inference, default `qwen2.5:3b`)
- **IoT / Telemetry:** HTTP `/api/iot/telemetry` + optional Eclipse Mosquitto MQTT adapter (`Sensors -> ESP32 -> LoRaWAN -> ChirpStack -> MQTT -> Fastify -> PostgreSQL`)

---

## Local Setup

### 1. Install Ollama & Pull Model
Install Ollama from https://ollama.com/ and pull the default multilingual model:
```bash
ollama pull qwen2.5:3b
```

### 2. Configure Environment
```bash
cd server
cp .env.example .env
# Edit DATABASE_URL, JWT_SECRET, and OLLAMA_MODEL as needed
```

### 3. Install Dependencies & Apply Migrations
```bash
cd server && npm install
npx prisma migrate deploy
node prisma/seed.js

cd ../client && npm install
```

### 4. Start Development Servers
```bash
# From project root
npm run dev
```
- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`
- AI Health: `http://localhost:5000/api/ai/health`

---

## Docker Deployment
```bash
docker compose up -d --build
# Pull model inside the Ollama container:
docker compose exec ollama ollama pull qwen2.5:3b
```
- Frontend (Nginx): `http://localhost:8080`
- Backend API: `http://localhost:5000`
- MQTT Broker: `localhost:1883` (requires `mosquitto/config/password.txt` for authenticated devices)

---

## Running Tests
```bash
cd server
npm run test:all                    # Full 17-suite backend verification + stale-data + persistence + E2E
node src/tests/domainClassifier.eval.mjs  # 30-prompt EN/HI/GU domain-classifier accuracy check
node src/tests/langEval.mjs         # Live Ollama generation-quality eval (skips if offline)
npm run docs:openapi                # Export OpenAPI 3.0 spec to docs/openapi.json

cd ../client
npm run build                       # Production Vite PWA build
npm run test:e2e                    # Playwright 4-flow smoke suite (NOT RUN locally)
```

## Documentation & Runbooks
- [Complete Project Documentation](./COMPLETE_PROJECT_DOCUMENTATION.md)
- [Audit Findings](./docs/AUDIT_FINDINGS.md)
- [Security Upgrade Plan](./docs/SECURITY_UPGRADE_PLAN.md)
- [AI Model Runbook](./docs/AI_MODEL_RUNBOOK.md) & [Model Licenses](./docs/MODEL_LICENSES.md)
- [14-Day Pilot Runbook](./docs/PILOT_RUNBOOK.md)
- [Backup & Recovery](./docs/BACKUP_RECOVERY.md)
- [Notifications & TRAI DLT](./docs/NOTIFICATIONS.md)
- [VPS Deployment Guide](./docs/DEPLOY_VPS.md)
- [Performance & k6](./docs/PERFORMANCE.md)
- [Demo Guide](./docs/DEMO.md) · [Demo Script](./docs/DEMO_SCRIPT.md) · [Pitch Summary](./docs/PITCH.md) · [Judges FAQ](./docs/FAQ_JUDGES.md)
- [Agronomist Review Packet](./docs/AGRONOMIST_REVIEW_PACKET.md) · [Owner Action Checklist](./docs/OWNER_ACTION_CHECKLIST.md)
- [Final Release Report](./docs/FINAL_RELEASE_REPORT.md)

---

## Historical Note
Originally prototyped during Gujarat Hackathon 2026 using IBM Bob for scaffolding and IBM Granite / watsonx.ai for inference. All runtime dependencies on IBM services have been migrated to open-source Ollama and self-hosted PostgreSQL/MQTT infrastructure.
