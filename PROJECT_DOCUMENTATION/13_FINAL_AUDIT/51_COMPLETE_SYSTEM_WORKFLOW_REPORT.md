# 51 – COMPLETE SYSTEM WORKFLOW REPORT

**Audit Date:** 2026-11-28  

---

1. **App Launch & Auth:** User opens `http://localhost:5173/` (`App.jsx`); API calls go via Vite proxy to Fastify `:5000`. Backend supports JWT/cookie auth (`auth.routes.js`) and `canAccessFarm()` RBAC (**VERIFIED**; frontend login UI **NOT IMPLEMENTED**).
2. **Reading Ingestion:** User submits `ReadingForm`, runs `SensorSimulator`, or device posts `POST /api/iot/telemetry` (`x-device-key`). `readingPipeline.js` validates via Zod, deduplicates offline retries, and stores `SalinityReading` (**VERIFIED**).
3. **Deterministic Risk & History:** Pipeline fetches **latest 10** readings descending, reverses to chronological order, runs `calculateRisk()`, and stores `RiskAssessment` (**VERIFIED**).
4. **6-Agent Orchestration:** `orchestrate()` runs independent agents concurrently (`AI_MAX_CONCURRENT=2`), runs `FarmerAlertAgent` in target language, runs `CoastalFarmlandHealthAgent`, persists `AgentRun` + `Advisory` + `Alert` (**VERIFIED**).
5. **Real-Time & Chatbot:** Socket.IO emits single non-duplicated events (`io.emit`) to update `Dashboard`, `FarmDetail`, and `LiveMonitoring`. Users ask multi-turn contextual questions in `AIChatAdvisor` (`POST /api/chat`, `DELETE /api/chat/:farmId/history`) (**VERIFIED**).
