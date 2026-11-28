# 38 – COMPLETE TEST INVENTORY

**Audit Date:** 2026-11-28  
**Sources:** `server/src/tests/*.{js,mjs}` + Audit Verification Scripts

---

1. `server/src/tests/riskEngine.test.js` — **14 unit tests** (LOW/MEDIUM/HIGH/CRITICAL risk, trend detection, agent selection, `triggerAgents`). **EXISTS & EXECUTED**.
2. `server/src/tests/migrationRegression.test.mjs` — **9 regression tests** (`aiConfig`, `promptToMessages`, all 6 agents via `MockAIProvider`, `FarmerAlertAgent` `hi`/`gu` Devanagari/Gujarati fallbacks, `ChatAdvisor` multi-turn, `scrypt`+JWT auth, IoT key hash & telemetry validation, `BUG-014` forecast burst cap, `BUG-015` explainer sum). **EXISTS & EXECUTED**.
3. `server/src/tests/aiProviderTest.mjs` — **Live AI provider E2E test** (Ollama `/api/tags` + `/api/chat` with `qwen2.5:3b`). **EXISTS & EXECUTED**.
4. Ad-hoc E2E & Browser Audits (`audit_v2.mjs`, `verify_security.mjs`, headless Playwright browser audit) — **EXECUTED** during migration verification.
