# IBM MIGRATION REPORT

**Date:** 2026-11-28  
**Branch:** `migration/open-source-ai-iot`  

---

## Summary of Migration
- **Removed:** `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs`, all `IBM_*` environment variables, and IBM UI branding.
- **Replaced With:** Provider-independent AI architecture (`AIProvider.js`, `OllamaProvider.js`, `MockAIProvider.js`, `providerFactory.js`, `modelRegistry.js`, `aiConfig.js`, `aiService.js`) targeting local/self-hosted **Ollama** (`qwen2.5:3b` default, Apache-2.0).
- **Files Created:**
  - `server/src/ai/providers/{AIProvider,OllamaProvider,MockAIProvider,providerFactory,modelRegistry,aiConfig}.js`
  - `server/src/ai/aiService.js`
  - `server/src/auth/authService.js`, `server/src/routes/auth.routes.js`, `server/src/security/rateLimiter.js`
  - `server/src/iot/iotService.js`, `server/src/iot/mqttAdapter.js`, `server/src/routes/iot.routes.js`
  - `server/prisma/migrations/20261128000001_open_source_ai_auth_iot/migration.sql`
  - `server/src/tests/{aiProviderTest,migrationRegression.test}.mjs`
  - `server/Dockerfile`, `client/Dockerfile`, `client/nginx.conf`, `docker-compose.yml`, `mosquitto/config/mosquitto.conf`
- **Dependencies Added / Removed:** Zero external npm packages added (auth uses Node.js built-in `node:crypto`; Ollama uses native `fetch`; MQTT adapter uses optional dynamic `import('mqtt')`). Zero IBM SDKs were present in `package.json`.
