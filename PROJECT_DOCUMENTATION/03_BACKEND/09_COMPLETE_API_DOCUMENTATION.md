# 09 – COMPLETE API DOCUMENTATION

**Audit Date:** 2026-11-28  
**Sources:** `server/src/server.js`, `server/src/routes/*.js`, `server/src/validation/schemas.js`

---

| Method | URL | Auth / Rate Limit | Validation Schema | Status Codes | Verification |
|---|---|---|---|---|---|
| `GET` | `/api/health` | Public | — | `200` | **VERIFIED** |
| `GET` | `/api/ai/health` | Public | — | `200` | **VERIFIED** |
| `GET` | `/api/ai/test` | `ai-test` (10/min) | — | `200` | **VERIFIED** |
| `POST` | `/api/auth/register` | `auth` (20/15m) | `registerSchema` | `201`, `400`, `409` | **VERIFIED** |
| `POST` | `/api/auth/login` | `auth` (20/15m) | `loginSchema` | `200`, `400`, `401` | **IMPLEMENTED** |
| `POST` | `/api/auth/logout` | Public | — | `200` | **IMPLEMENTED** |
| `GET` | `/api/auth/me` | `authenticate({ strict: true })` | — | `200`, `401`, `404` | **VERIFIED** |
| `GET` | `/api/farms` | `authenticate()` | — | `200`, `401` | **VERIFIED** |
| `GET` | `/api/farms/:id` | `authenticate()` + `canAccessFarm` | — | `200`, `401`, `403`, `404` | **VERIFIED** |
| `POST` | `/api/farms` | `authenticate()` | `farmSchema` | `201`, `400`, `409` | **VERIFIED** |
| `PUT` | `/api/farms/:id` | `authenticate()` + `canAccessFarm` | `farmSchema.partial()` | `200`, `400`, `403`, `404` | **VERIFIED** |
| `DELETE` | `/api/farms/:id` | `authenticate()` + `canAccessFarm` | — | `200`, `403`, `404` | **VERIFIED** |
| `GET` | `/api/farms/:id/readings` | `authenticate()` | `?limit` (1–500) | `200` | **VERIFIED** |
| `GET` | `/api/farms/:id/health-summary` | `authenticate()` | — | `200`, `404` | **VERIFIED** |
| `GET` | `/api/farms/:id/advisories` | `authenticate()` | `?limit` | `200` | **VERIFIED** |
| `GET` | `/api/farms/:id/alerts` | `authenticate()` | — | `200` | **VERIFIED** |
| `GET` | `/api/alerts` | `authenticate()` | `?farmId&status` | `200` | **VERIFIED** |
| `PUT` | `/api/alerts/:id/resolve` | `authenticate()` | — | `200`, `404` | **IMPLEMENTED** |
| `GET` | `/api/farms/:id/agent-runs` | `authenticate()` | — | `200` | **VERIFIED** |
| `POST` | `/api/readings` | `authenticate()` + `readings` (60/m) | `readingSchema` | `201`, `400`, `404`, `500` | **VERIFIED** |
| `GET` | `/api/chat/:farmId/history` | `authenticate()` + `canAccessFarm` | — | `200`, `403`, `404` | **VERIFIED** |
| `DELETE` | `/api/chat/:farmId/history` | `authenticate()` + `canAccessFarm` | — | `200`, `403`, `404` | **VERIFIED** |
| `POST` | `/api/chat` | `authenticate()` + `canAccessFarm` + `chat` (20/m) | `chatSchema` | `200`, `400`, `403`, `404` | **VERIFIED** |
| `GET` | `/api/farms/:id/risk/explanation` | Public | — | `200`, `404` | **VERIFIED** |
| `GET` | `/api/farms/:id/forecast` | Public | — | `200`, `404` | **VERIFIED** |
| `GET` | `/api/farms/:id/decision-trace` | Public | `?limit&readingId` | `200`, `404` | **VERIFIED** |
| `POST` | `/api/farms/:id/what-if` | Public | `scenario` in `SCENARIOS` | `200`, `400`, `404`, `422` | **VERIFIED** |
| `GET` | `/api/what-if/scenarios` | Public | — | `200` | **VERIFIED** |
| `GET` | `/api/map/risk` | Public | — | `200` | **VERIFIED** |
| `GET` | `/api/iot/status` | Public | — | `200` | **IMPLEMENTED** |
| `GET` | `/api/farms/:id/devices` | `authenticate()` | — | `200` | **IMPLEMENTED** |
| `POST` | `/api/iot/devices` | `authenticate()` | `iotDeviceSchema` | `201`, `400`, `404`, `409` | **VERIFIED** |
| `PUT` | `/api/iot/devices/:deviceId/revoke` | `authenticate()` | — | `200`, `404` | **IMPLEMENTED** |
| `POST` | `/api/iot/telemetry` | `iot` (120/m) + `x-device-key` | `iotTelemetrySchema` | `200`, `201`, `400`, `401`, `403`, `404` | **VERIFIED** |
