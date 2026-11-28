# 08 – BACKEND ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/`

---

## 1. Runtime & Framework
- **Runtime:** Node.js `v24.18.0` (ES Modules `"type": "module"`).
- **HTTP Framework:** Fastify `4.28.1` (`server/src/server.js`) with `bodyLimit: 1048576` (1 MiB) and `@fastify/cors` (`credentials: true`, origins `CLIENT_URL`, `:5173`, `:5174`).
- **Security Hooks:** `onSend` hook injects `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.
- **Plugins & Route Groups:** Registered in order: `authRoutes`, `farmRoutes`, `readingRoutes`, `chatRoutes`, `analyticsRoutes`, `iotRoutes`.
- **Validation:** Zod `3.23.8` (`server/src/validation/schemas.js`).
- **Real-Time:** Socket.IO `4.7.5` attached to `fastify.server` (`fastify.decorate('io', null)` updated after `startListening()`).
- **Background Processing:** `readingPipeline.js` schedules `orchestrate(...)` asynchronously via `setImmediate()` after HTTP `201` response so sensor ingestion is non-blocking.
- **Graceful Shutdown:** `SIGINT`/`SIGTERM` stops `mqttAdapter` and calls `prisma.$disconnect()`.
