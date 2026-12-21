# 46 – PROJECT CHANGE HISTORY

**Audit Date:** 2026-11-28  
**Branch:** `migration/open-source-ai-iot` (from `main` `3d1ab1f`)

---

1. **AI Provider Migration:** Removed `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs`, and `IBM_*` env vars. Added `server/src/ai/providers/*` (`AIProvider`, `OllamaProvider`, `MockAIProvider`, `providerFactory`, `modelRegistry`, `aiConfig`) and `aiService.js`.
2. **Agent & Chatbot Upgrades:** Migrated all 6 agents and `chatAdvisor.js` to provider abstraction; added `ChatMessage` DB table, multi-turn history, `DELETE /api/chat/:farmId/history`, UI `Clear` button, and prompt-injection hardening.
3. **Reliability & Bug Fixes:** Fixed `BUG-001` through `BUG-016` and `BUG-018` across `readingPipeline.js`, `orchestrator.js`, `forecastEngine.js`, `riskExplainer.js`, `farm.routes.js`, `analytics.routes.js`, `Dashboard.jsx`, `FarmDetail.jsx`, `AlertsPage.jsx`, `AIAdvisoryPage.jsx`, `AIChatAdvisor.jsx`, `LiveMonitoring.jsx`, `FarmsList.jsx`, `api.js`, and `index.css`.
4. **Security & IoT:** Added `authService.js`, `auth.routes.js`, `rateLimiter.js`, Socket.IO JWT + room ownership, `iotService.js`, `mqttAdapter.js`, `iot.routes.js`, tracked Prisma migration `20261128000001_open_source_ai_auth_iot`, and Docker Compose files. Ran non-breaking `npm audit fix`.
