# 01 – PROJECT STRUCTURE REPORT

**Audit Date:** 2026-11-28  
**Branch / Baseline Commit:** `migration/open-source-ai-iot` (from `3d1ab1f`)  
**Scope:** Complete directory and file inventory of `d:\project\salinity-shield` (excluding `node_modules`, `dist`, `.git`).

---

## 1. Repository Directory Tree

```text
salinity-shield/
├── README.md, package.json, install.bat, run.bat, app.json, docker-compose.yml
├── problem_statement.pdf, Smart Salinity Ingress...pptx, 3-MINUTES VIDEO
├── mosquitto/config/mosquitto.conf
├── coastal-advisor-flow-main/          # [UNUSED] Leftover TanStack Start / shadcn template
├── client/                             # React 18 + Vite Frontend SPA
│   ├── Dockerfile, nginx.conf, vite.config.js, tailwind.config.js, postcss.config.js, update.js
│   ├── public/                         # agri-bg.jpg, salinity-farmland-bg.jpg
│   └── src/
│       ├── App.jsx, main.jsx, index.css
│       ├── assets/                     # field-aerial.jpg, hero-coast.jpg
│       ├── components/                 # Core UI, charts/, landing/, ui/
│       ├── hooks/                      # useFarm.js, useActivityTimeline.js, useLanding.js
│       ├── lib/                        # api.js, socket.js, demoData.js, utils.js
│       └── pages/                      # 12 route pages
└── server/                             # Node.js + Fastify Backend
    ├── Dockerfile, package.json, .env.example
    ├── prisma/
    │   ├── schema.prisma, seed.js
    │   └── migrations/20261128000001_open_source_ai_auth_iot/migration.sql
    └── src/
        ├── server.js, config/env.js, db/client.js, validation/schemas.js
        ├── ai/                         # aiService.js, orchestrator.js, agents/ (7), prompts/ (5), providers/ (6)
        ├── auth/authService.js, security/rateLimiter.js
        ├── engine/                     # riskEngine.js, forecastEngine.js, whatIfEngine.js, riskExplainer.js
        ├── iot/                        # iotService.js, mqttAdapter.js
        ├── pipeline/readingPipeline.js
        ├── routes/                     # farm, reading, chat, analytics, auth, iot
        └── tests/                      # riskEngine.test.js, migrationRegression.test.mjs, aiProviderTest.mjs
```

## 2. Directory & File Responsibility Matrix

| Path | Purpose | Key Exports / Symbols | Status |
|---|---|---|---|
| `server/src/server.js` | Fastify HTTP + Socket.IO entrypoint | `fastify`, `io`, `startListening`, `shutdown` | **VERIFIED** |
| `server/src/config/env.js` | Centralized config & startup validation | `config`, `validateStartupConfig`, `logAIDiagnostics` | **VERIFIED** |
| `server/src/db/client.js` | Singleton Prisma ORM client | `prisma` | **VERIFIED** |
| `server/src/pipeline/readingPipeline.js` | Reading ingestion, history window, risk, orchestration | `processReading` | **VERIFIED** |
| `server/src/engine/*.js` | Deterministic risk, forecast, what-if, explainer | `calculateRisk`, `selectAgents`, `computeForecast`, `runScenario`, `explainRisk` | **VERIFIED** |
| `server/src/ai/providers/*.js` | Provider-independent AI abstraction | `AIProvider`, `OllamaProvider`, `MockAIProvider`, `getAIProvider` | **VERIFIED** |
| `server/src/ai/aiService.js` | Structured Zod validation, repair, localized fallbacks | `generateStructuredAI`, `generateChatAI`, `generateFallback` | **VERIFIED** |
| `server/src/ai/orchestrator.js` | 6-agent parallel/sequential coordinator | `orchestrate` | **VERIFIED** |
| `server/src/ai/agents/*.js` | 6 specialist agents + `chatAdvisor.js` | `run*Agent`, `runChatAdvisor` | **VERIFIED** (`FarmerAlertAgent(gu)` **PARTIAL**) |
| `server/src/auth/authService.js` | `scrypt` password hashing, HMAC-SHA256 JWT, RBAC | `hashPassword`, `verifyPassword`, `signToken`, `authenticate`, `canAccessFarm` | **VERIFIED** |
| `server/src/iot/*.js` | Device registry, telemetry validation, Mosquitto MQTT | `registerIotDevice`, `ingestDeviceTelemetry`, `startMqttAdapter` | **IMPLEMENTED** (`iotService` **VERIFIED**, MQTT **NOT VERIFIED**) |
| `client/src/App.jsx` | App shell, sidebar, topbar, `CommandBar`, router | `App`, `AppShell`, `ErrorBoundary` | **VERIFIED** |
| `client/src/lib/api.js` | Fetch wrapper + automatic demo fallback | `api` | **VERIFIED** |
| `client/update.js` | One-off CSS refactor utility script | — | **UNUSED** |
| `coastal-advisor-flow-main/` | Unused TanStack Start / shadcn-ui template | — | **UNUSED** |

**Related Reports:** [02_PROJECT_OVERVIEW.md](./02_PROJECT_OVERVIEW.md), [49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md](../12_PROJECT_STATUS/49_UNUSED_LEGACY_AND_DEPRECATED_COMPONENTS_REPORT.md)
