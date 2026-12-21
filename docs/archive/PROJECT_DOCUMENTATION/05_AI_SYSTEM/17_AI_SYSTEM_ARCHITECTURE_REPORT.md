# 17 – AI SYSTEM ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/providers/*`, `server/src/ai/aiService.js`, `server/src/ai/orchestrator.js`

---

- **Provider Abstraction:** `AIProvider` base class (`AIProvider.js`), `OllamaProvider` (`OllamaProvider.js`), `MockAIProvider` (`MockAIProvider.js`), `providerFactory.js`.
- **Configuration & Validation:** `aiConfig.js` validates `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `AI_REQUEST_TIMEOUT_MS` (`60000`), `AI_MAX_RETRIES` (`2`), `AI_MAX_CONCURRENT` (`2`), `AI_ENABLE_FALLBACK` (`true`) at server startup via `validateStartupConfig()`.
- **Structured Output Pipeline:** `generateStructuredAI()` converts prompts to chat messages, calls `provider.generateStructured()`, validates against Zod schemas (`AGENT_OUTPUT_SCHEMAS`), performs **1 bounded repair retry** on schema failure, and falls back deterministically via `generateFallback()` if needed.
- **Health Monitoring:** `GET /api/ai/health` and `GET /api/ai/test` report live provider, model, latency, and installed models (**VERIFIED**).
