# 20 – AI ORCHESTRATION AND EXECUTION REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/ai/orchestrator.js`

---

## Execution Flow
1. **Risk-Based Gate:** Skips orchestration when `riskResult.triggerAgents === false` (`LOW` risk + `STABLE`/`IMPROVING` trend).
2. **Agent Selection (`selectAgents`):**
   - `LOW` (worsening): `MonitoringAgent`
   - `MEDIUM`: `MonitoringAgent`, `CropAdvisoryAgent` (+ `FarmerAlertAgent` if worsening)
   - `HIGH` / `CRITICAL`: All 5 specialist agents
3. **Bounded Concurrency:** Runs independent specialist agents concurrently via `runWithConcurrency(parallelAgents, aiConfig.maxConcurrent)` (`AI_MAX_CONCURRENT=2` default), then runs `FarmerAlertAgent` (passing `targetLang`), then runs `CoastalFarmlandHealthAgent` with fresh DB advisories & active alerts.
4. **Lifecycle Safety (`BUG-011` Fixed):** Creates `AgentRun` (`RUNNING`) and updates to `COMPLETED` (with `provider`, `model`, `isFallback`, `latencyMs`) or `FAILED` in `catch`, preventing permanent `RUNNING` rows.
5. **Real-Time Events (`BUG-004` Fixed):** Emits single `orchestrator:started`, `agent:started`, `agent:completed`/`agent:failed`, `alert:created`, `orchestrator:completed` events.
- **Status:** **VERIFIED**.
