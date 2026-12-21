# 11 – BACKEND BUSINESS LOGIC REPORT

**Audit Date:** 2026-11-28  

---

## Core Business Flows
1. **Farm Management (`farm.routes.js`):** Prevents duplicate `(farmName, district)` case-insensitively (`409`). Supports optional `initialReading` on creation. Enforces `canAccessFarm()` when authenticated. Hard-deletes with Prisma `onDelete: Cascade` (`DELETE /api/farms/:id`).
2. **Reading Pipeline (`readingPipeline.js`):** Deduplicates `(farmId, deviceId, timestamp)` for offline-buffered IoT retries. Persists `SalinityReading`, fetches the **latest 10** prior readings descending and reverses to chronological order (`BUG-003` fixed), runs `calculateRisk()`, persists `RiskAssessment`, and schedules `orchestrate()` asynchronously.
3. **Alert Management (`orchestrator.js`, `farm.routes.js`):** `FarmerAlertAgent` triggers `createAlert()` for `MEDIUM+WORSENING`, `HIGH`, and `CRITICAL` risks, with a 15-minute deduplication window per `(farmId, severity, ACTIVE)`. `GET /api/alerts` returns both `ACTIVE` and `RESOLVED` alerts.
4. **Analytics (`analytics.routes.js`):** Combines deterministic engines (`riskExplainer`, `forecastEngine`, `whatIfEngine`) with `generateChatAI()` prose explanations (`BUG-001` fixed).
