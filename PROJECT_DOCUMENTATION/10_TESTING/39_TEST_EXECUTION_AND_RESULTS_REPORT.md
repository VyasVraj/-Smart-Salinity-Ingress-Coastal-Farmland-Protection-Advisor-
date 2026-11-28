# 39 – TEST EXECUTION AND RESULTS REPORT

**Audit Date:** 2026-11-28  

---

| Test Suite / Check | Result | Details | Status |
|---|---|---|---|
| `node src/tests/riskEngine.test.js` | **14 passed, 0 failed** | Deterministic risk, trends, agent selection | **VERIFIED** |
| `node src/tests/migrationRegression.test.mjs` | **9 passed, 0 failed** | Provider, 6 agents (`MockAIProvider`), auth, IoT, `BUG-002`, `BUG-014`, `BUG-015` | **VERIFIED** |
| `node src/tests/aiProviderTest.mjs` | **PASS** | Live `qwen2.5:3b` on `:11434` (62 ms health, 57.2 s cold load) | **VERIFIED** |
| Live 6 Agents + `ChatAdvisor` (`qwen2.5:3b`) | **10/11 real LLM, 1/11 fallback** | 5 agents + `FarmerAlert(en,hi)` + `ChatAdvisor(en,hi,gu)` real; `FarmerAlert(gu)` fell back safely | **PARTIAL** |
| Live E2E API + IoT + Socket.IO (`audit_v2.mjs`) | **14/14 passed** | Auth, Farm CRUD, IoT key/dedup, 17 unique Socket.IO events (0 dupes), `/api/alerts`, chat DB | **VERIFIED** |
| RBAC & Chat Reset (`verify_security.mjs`) | **4/4 passed** | `403 Forbidden` cross-user farm access/delete, `DELETE /api/chat/:farmId/history` | **VERIFIED** |
| `cd client && npm run build` | **PASS** (3.15s) | 0 CSS warnings | **VERIFIED** |
| Live Browser Audit (`/`, `/farms/:id`, `/alerts`, `/advisory`, `375x812`) | **PASS** | 0 console errors, mojibake fixed, `HEALTH_SUMMARY` rendered, mobile `/advisory` usable | **VERIFIED** |
| Docker Compose & Physical Hardware | **NOT TESTED** | `docker` CLI & physical ESP32/LoRaWAN hardware absent | **NOT VERIFIED** |
