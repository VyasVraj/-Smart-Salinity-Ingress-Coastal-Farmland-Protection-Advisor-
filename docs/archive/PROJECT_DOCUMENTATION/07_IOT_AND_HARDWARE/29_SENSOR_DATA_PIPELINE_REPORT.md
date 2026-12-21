# 29 – SENSOR DATA PIPELINE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/iot/iotService.js`, `server/src/pipeline/readingPipeline.js`

---

1. **Ingestion:** `POST /api/iot/telemetry` (with `x-device-key`) or `POST /api/readings` (manual/simulator) or MQTT `salinity-shield/devices/<deviceId>/telemetry`.
2. **Validation:** Zod range checks, future-timestamp rejection (`> 1h`), outlier flags (raw values preserved without silent modification).
3. **Offline Deduplication:** Checks `(farmId, deviceId, timestamp)` in `SalinityReading`; returns `200 { duplicate: true }` if already ingested.
4. **Persistence & Risk:** Saves `SalinityReading` (`source: 'SENSOR'|'MANUAL'|'SIMULATOR'`), fetches **latest 10** prior readings (`BUG-003` fixed), computes deterministic `RiskAssessment`.
5. **Orchestration & Real-Time:** Runs `orchestrate()` via `setImmediate()` and emits single non-duplicated Socket.IO events (`BUG-004` fixed) to the React dashboard.
- **Status:** **VERIFIED** (HTTP & Simulator) / **IMPLEMENTED** (MQTT).
