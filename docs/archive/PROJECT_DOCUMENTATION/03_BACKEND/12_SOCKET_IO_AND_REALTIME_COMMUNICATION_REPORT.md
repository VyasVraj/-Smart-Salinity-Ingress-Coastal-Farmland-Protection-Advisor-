# 12 – SOCKET.IO AND REAL-TIME COMMUNICATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/server.js`, `server/src/pipeline/readingPipeline.js`, `server/src/ai/orchestrator.js`, `client/src/lib/socket.js`, `client/src/hooks/{useFarm,useActivityTimeline}.js`

---

## 1. Connection & Security
- **Server:** Socket.IO `4.7.5` attached to Fastify HTTP server.
- **Handshake Auth (`io.use`):** Verifies `socket.handshake.auth.token` or `Authorization: Bearer ...` via `verifyToken()`. Rejects unauthenticated connections when `REQUIRE_AUTH=true`.
- **Room Authorization (`join:farm`):** Verifies `canAccessFarm(farm, socket.user)` before `socket.join('farm:' + farmId)`.

## 2. Events & Single-Delivery Strategy (`BUG-004` Fixed)
Events emitted once via `io.emit(event, data)`:
- `reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`.
- **Verification:** Live `socket.io-client` E2E test received **17 unique events with 0 duplicates** (**VERIFIED**).
