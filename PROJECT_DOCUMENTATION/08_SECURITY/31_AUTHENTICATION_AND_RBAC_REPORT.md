# 31 – AUTHENTICATION AND RBAC REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/auth/authService.js`, `server/src/routes/auth.routes.js`, `server/src/server.js`

---

- **Endpoints:** `POST /api/auth/register` (`201`), `POST /api/auth/login` (`200`/`401`), `POST /api/auth/logout` (`200`), `GET /api/auth/me` (`200`/`401`).
- **Roles:** `FARMER` (default; accesses own farms + unowned demo farms), `AGRONOMIST` (all farms), `ADMIN` (all farms).
- **Farm & Room Access (`canAccessFarm`):** Verified via `verify_security.mjs`: User B attempting `GET` or `DELETE` on User A's farm receives `403 Forbidden` (**VERIFIED**).
- **Socket.IO Auth (`io.use`):** Verifies JWT from `handshake.auth.token` or `Authorization` header; checks `canAccessFarm` on `join:farm` (**IMPLEMENTED**).
- **Known Limitation:** Frontend has no `/login` or `/register` UI screen yet; `REQUIRE_AUTH` defaults to `false` for local dev convenience.
