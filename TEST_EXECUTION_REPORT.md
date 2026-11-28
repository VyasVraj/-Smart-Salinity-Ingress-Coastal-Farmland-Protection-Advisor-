# TEST EXECUTION REPORT

**Date:** 2026-11-28  
**Branch:** `migration/open-source-ai-iot`  
**Environment:** Windows 11, Node.js `v24.18.0`, PostgreSQL 16 (`localhost:5432`), Ollama `v0.40.19` (`http://localhost:11434`)

---

| Test Name | Command / Method | Expected Result | Actual Result | Status | Related Bug |
|---|---|---|---|---|---|
| Client Production Build | `cd client && npm run build` | Build succeeds without CSS `@import` warning | Built in 3.30s, 0 CSS warnings | **PASS** | BUG-018 |
| Prisma Schema & Migration | `npx prisma migrate status` | 1 tracked migration applied, schema up to date | `Database schema is up to date!` | **PASS** | — |
| Deterministic Risk Engine | `node server/src/tests/riskEngine.test.js` | 14/14 pass | **14 passed, 0 failed** | **PASS** | — |
| Migration Regression Suite | `node server/src/tests/migrationRegression.test.mjs` | 9/9 pass (Provider, 6 Agents, Auth, IoT, `BUG-002`, `BUG-014`, `BUG-015`) | **9 passed, 0 failed** | **PASS** | BUG-002, BUG-014, BUG-015 |
| Live E2E API + Auth + IoT + Socket.IO | `node audit_v2.mjs` against `:5000` | Auth register/me, Farm CRUD (`POST`, `PUT` 404, `DELETE` 200), IoT telemetry & dedup, 0 duplicate Socket.IO events, `/api/alerts`, multi-turn chat DB persistence | **14/14 assertions passed** (17 unique Socket.IO events, 0 duplicates) | **PASS** | BUG-004, BUG-008, BUG-009, BUG-012 |
| Live Browser Verification (`/`, `/farms/:id`, `/alerts`, `/advisory`, `375x812`) | Headless browser audit on `:5173` | 0 console errors, no IBM branding, no mojibake, rounded moisture, `HEALTH_SUMMARY` rendered, `RESOLVED` filter works, mobile `/advisory` usable | **All 4 checks passed** (`375x812` `/advisory` chat `322x440px`, `main` `371.3px`) | **PASS** | BUG-005, BUG-006, BUG-007, BUG-010, BUG-012, BUG-013, BUG-018 |
| Ollama Service Health | `GET /api/ai/health` | Ollama reachable on `:11434` with `qwen2.5:3b` | HTTP 200, `ok: true`, `installedModels: ['qwen2.5:3b']` (62ms) | **PASS** | — |
| Live `qwen2.5:3b` Inference (`en`/`hi`/`gu`) | `node server/src/tests/aiProviderTest.mjs` + 6 agents + ChatAdvisor | Real local LLM generation across all 6 agents & 3 languages | `aiProviderTest` PASS (57.2s cold); 5/6 agents + `FarmerAlertAgent(en,hi)` PASS (`isFallback=false`, 1.5s–5.7s); `FarmerAlertAgent(gu)` fell back to localized Gujarati fallback (`isFallback=true`, 8.8s); `ChatAdvisor(en,hi,gu)` PASS (`isFallback=false`, 0.89s–5.9s) | **PARTIAL** | — |
| Docker Compose Build & Startup | `docker compose up -d --build` | Containers start cleanly | **NOT TESTED** (`docker` CLI not installed on this Windows host) | **NOT TESTED** | — |
| Physical IoT Hardware (ESP32/LoRaWAN) | Field telemetry | Hardware sends live LoRaWAN/MQTT packets | **NOT TESTED** (no physical hardware connected) | **NOT TESTED** | — |
| Dependency Security Audit | `npm audit` | Review vulnerabilities | Server: 12 vulns (1 critical, 9 high, 2 moderate); Client: 6 vulns (2 high, 4 moderate) | **PARTIAL** | BUG-017 |
