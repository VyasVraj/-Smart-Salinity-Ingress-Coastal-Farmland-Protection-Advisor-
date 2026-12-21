# 10 – BACKEND MODULES AND SERVICES REPORT

**Audit Date:** 2026-11-28  
**Scope:** All non-route backend modules in `server/src/`.

---

| Module | File | Responsibility | Status |
|---|---|---|---|
| Env Config | `config/env.js` | Loads `.env`, validates `aiConfig` & `DATABASE_URL` via `validateStartupConfig()`, configures `auth` and `mqtt` | **VERIFIED** |
| Prisma Client | `db/client.js` | Exports singleton `PrismaClient` | **VERIFIED** |
| Validation | `validation/schemas.js` | Zod schemas (`readingSchema`, `farmSchema`, `chatSchema`, `registerSchema`, `loginSchema`, `iotDeviceSchema`, `iotTelemetrySchema`) | **VERIFIED** |
| Auth Service | `auth/authService.js` | `scryptSync` hashing, HMAC-SHA256 JWT sign/verify, `authenticate`, `requireRole`, `canAccessFarm` | **VERIFIED** |
| Rate Limiter | `security/rateLimiter.js` | Sliding-window in-memory IP/user rate limiter returning `429` | **VERIFIED** |
| Pipeline | `pipeline/readingPipeline.js` | `processReading()` — dedup, persist reading, fetch latest 10 history, compute risk, persist assessment, schedule orchestrator | **VERIFIED** |
| Risk Engine | `engine/riskEngine.js` | `calculateRisk()`, `selectAgents()`, `THRESHOLDS` | **VERIFIED** |
| Forecast Engine | `engine/forecastEngine.js` | `computeForecast()` — linear regression + 7/30/90d projections + burst cap | **VERIFIED** |
| What-If Engine | `engine/whatIfEngine.js` | `runScenario()` — 5 deterministic intervention scenarios | **VERIFIED** |
| Risk Explainer | `engine/riskExplainer.js` | `explainRisk()` — weighted factor breakdown + qualitative trend/pH modifiers | **VERIFIED** |
| IoT Service | `iot/iotService.js` | `registerIotDevice()`, `validateTelemetryPayload()`, `ingestDeviceTelemetry()` | **VERIFIED** |
| MQTT Adapter | `iot/mqttAdapter.js` | Optional `mqtt` broker client (`startMqttAdapter`, `stopMqttAdapter`) | **IMPLEMENTED** (`NOT VERIFIED` live broker) |
