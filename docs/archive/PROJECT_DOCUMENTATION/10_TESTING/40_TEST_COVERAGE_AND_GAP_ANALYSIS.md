# 40 – TEST COVERAGE AND GAP ANALYSIS

**Audit Date:** 2026-11-28  

---

## Covered Areas
- Deterministic risk calculation, boundary values, trends, forecast burst capping, explainer sum reconciliation.
- Provider abstraction (`MockAIProvider` & live `OllamaProvider` `qwen2.5:3b`).
- Auth (`scrypt`, JWT, `canAccessFarm` 403), IoT telemetry validation & offline deduplication, Socket.IO single-delivery, frontend build & core browser flows.

## Coverage Gaps
1. **Live `MQTT` Broker (`mqttAdapter.js`):** Not tested against a running Mosquitto instance.
2. **Docker Compose (`docker-compose.yml`):** Not built or started locally (`docker` CLI unavailable).
3. **Frontend Automated Component Tests:** No Vitest/Jest/Playwright test suite committed in `client/package.json`.
4. **Extra Mobile Breakpoints:** `320px`, `360px`, `390px`, `430px` were not individually browser-screenshotted (`375x812` and desktop were tested).
5. **Load / Stress Testing:** High-concurrency multi-user AI load testing has not been performed.
