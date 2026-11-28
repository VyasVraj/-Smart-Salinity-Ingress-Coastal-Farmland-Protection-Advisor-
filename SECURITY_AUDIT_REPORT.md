# SECURITY AUDIT REPORT

**Date:** 2026-11-28  
**Branch:** `migration/open-source-ai-iot`  
**Status:** **PARTIAL** (Core auth/RBAC/rate-limiting/Socket.IO protections implemented; 9 major-version `npm audit` CVEs documented below)

---

## 1. Security Controls Implemented
- **Authentication:** `scryptSync` + random 16-byte salt + `timingSafeEqual` password hashing; HMAC-SHA256 JWT (`authService.js`, `/api/auth/{register,login,logout,me}`).
- **Authorization (RBAC & Ownership):** `canAccessFarm()` enforces farm ownership (`FARMER` vs `ADMIN`/`AGRONOMIST`) on farm CRUD, chat history/reset, and Socket.IO `join:farm` rooms.
- **API Protection:** In-memory rate limiting (`auth`: 20/15m, `chat`: 20/m, `readings`: 60/m, `iot`: 120/m, `ai-test`: 10/m), `bodyLimit: 1 MiB`, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- **AI Prompt Injection Guard:** `chatAdvisor.js` system prompt explicitly rejects instruction overrides, secret/prompt extraction, and code/SQL execution.
- **IoT Security:** SHA-256 hashed per-device API keys (`x-device-key`), device revocation (`/api/iot/devices/:id/revoke`), Mosquitto `allow_anonymous false`.

## 2. Dependency Audit (`npm audit fix` Applied)
- **Server:** Reduced from 12 vulnerabilities (1 critical, 9 high, 2 moderate) to **5** (3 high, 2 moderate).
  - *Remaining:* `fastify <=5.12.4` + `find-my-way <=9.6.0` (high; requires Fastify 5.x major upgrade), `zod <4.6.6` (high; requires Zod 4.x major upgrade), `minimatch`/`nodemon` (moderate; devDependency only).
- **Client:** Reduced from 6 vulnerabilities (2 high, 4 moderate) to **4** (1 high, 3 moderate).
  - *Remaining:* `esbuild`/`vite` (moderate; dev server only, requires Vite 8.x), `react-router-dom` (moderate/high; requires React Router 7.x major upgrade).
