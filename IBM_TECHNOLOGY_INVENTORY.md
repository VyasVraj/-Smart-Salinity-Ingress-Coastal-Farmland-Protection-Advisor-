# IBM TECHNOLOGY INVENTORY

**Project:** Salinity Shield AI — Smart Salinity Ingress & Coastal Farmland Protection Advisor  
**Branch:** `migration/open-source-ai-iot` (branched from `main` at `3d1ab1f`)  
**Inspection Date:** 2026-11-28  

---

## Classification Key
- **A — Runtime Dependency:** Active runtime code, API endpoint, credential, or service required by the running application. Must be replaced.
- **B — Development-Tool Reference:** Tool used during original development (e.g., IBM Bob), not required at runtime.
- **C — Documentation Reference:** README, metadata, or comments describing IBM technologies. Must be updated to reflect the new open-source architecture.
- **D — Historical Reference:** Provenance/hackathon context that may remain if clearly marked historical.

---

## Complete File-by-File IBM Inventory

| # | Component Name | File Path | Current Implementation | Classification | Required Replacement | Recommended Replacement | Migration Risk | Verification Method |
|---|---|---|---|---|---|---|---|---|
| 1 | watsonx.ai HTTP Client & IAM Auth | `server/src/ai/watsonxClient.js` | `getIAMToken()` (`iam.cloud.ibm.com`), `generateText()` (`/ml/v1/text/generation`), `generateChat()` (`/ml/v1/text/chat`) | **A (Runtime)** | Yes | `OllamaProvider.js` + `AIProvider.js` abstraction | Medium | Provider unit & live Ollama tests |
| 2 | Granite Service Wrapper | `server/src/ai/graniteService.js` | `callGranite()`, `callGraniteChat()`, `generateFallback()`, `classifyError()` | **A (Runtime)** | Yes | Provider-agnostic `aiService.js` + `providerFactory.js` | Medium | Agent + chat + fallback tests |
| 3 | Env Configuration | `server/src/config/env.js` | `IBM_PROJECT_ID`, `IBM_WATSON_API_KEY`, `IBM_WATSON_AI_URL`, `IBM_GRANITE_MODEL_ID`, `isIBMConfigured()`, `logIBMDiagnostics()` | **A (Runtime)** | Yes | `AI_PROVIDER`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `AI_REQUEST_TIMEOUT_MS`, `AI_MAX_RETRIES`, `AI_ENABLE_FALLBACK` | Low | Startup config validation test |
| 4 | Env Example | `server/.env.example` | `IBM_*` variables | **C (Docs/Config)** | Yes | Open-source AI + Auth + MQTT env template | Low | Startup with `.env.example` |
| 5 | Fastify Server Health & AI Test | `server/src/server.js` | `/api/health` (`ibmConfigured`), `/api/ai/health` (`IBM watsonx.ai`), `/api/ai/test` (`callGraniteChat`) | **A (Runtime)** | Yes | Provider-agnostic `/api/ai/health` and `/api/ai/test` | Low | HTTP GET checks |
| 6 | Analytics Routes | `server/src/routes/analytics.routes.js` | Imports `callGranite`, `isIBMConfigured`; calls `callGranite` in `/risk/explanation` & `/what-if` | **A (Runtime)** | Yes | Use `aiService.generateChat()` via provider abstraction | Low | HTTP GET/POST tests |
| 7 | Monitoring Agent | `server/src/ai/agents/monitoringAgent.js` | Imports `callGranite`, `generateFallback` from `graniteService.js` | **A (Runtime)** | Yes | Use `aiService.generateStructured()` | Low | Agent unit & live tests |
| 8 | Crop Advisory Agent | `server/src/ai/agents/cropAdvisoryAgent.js` | Imports `callGranite`, `generateFallback` | **A (Runtime)** | Yes | Use `aiService.generateStructured()` | Low | Agent unit & live tests |
| 9 | Irrigation Agent | `server/src/ai/agents/irrigationAgent.js` | Imports `callGranite`, `generateFallback` | **A (Runtime)** | Yes | Use `aiService.generateStructured()` | Low | Agent unit & live tests |
| 10 | Land Reclamation Agent | `server/src/ai/agents/landReclamationAgent.js` | Imports `callGranite`, `generateFallback` | **A (Runtime)** | Yes | Use `aiService.generateStructured()` | Low | Agent unit & live tests |
| 11 | Farmer Alert Agent | `server/src/ai/agents/farmerAlertAgent.js` | Imports `callGranite`, `generateFallback`; `max_new_tokens: 400` | **A (Runtime)** | Yes | Use `aiService.generateStructured()`, raise token limit, localize fallbacks | Medium | `en`/`hi`/`gu` live tests |
| 12 | Coastal Farmland Health Agent | `server/src/ai/agents/coastalFarmlandHealthAgent.js` | Imports `callGranite`, `isIBMConfigured` | **A (Runtime)** | Yes | Use `aiService.generateStructured()` | Low | Agent unit & live tests |
| 13 | Chat Advisor | `server/src/ai/agents/chatAdvisor.js` | Imports `callGraniteChat`, `isIBMConfigured`; IBM-specific error & demo messages | **A (Runtime)** | Yes | Use `aiService.generateChat()` + multi-turn DB history | Medium | `en`/`hi`/`gu` chat tests |
| 14 | Granite E2E Test Script | `server/src/tests/graniteTest.mjs` | Directly tests IBM IAM + watsonx.ai `/ml/v1/text/chat` | **A (Runtime Test)** | Yes | Replace with `aiProviderTest.mjs` for Ollama/provider testing | Low | Run test script |
| 15 | Deterministic Engines | `server/src/engine/{riskEngine,forecastEngine,whatIfEngine,riskExplainer}.js` | Comments noting "IBM Granite is NOT used here" | **C (Comments)** | Yes | Update comments to "AI/LLM is NOT used here" | Low | `riskEngine.test.js` |
| 16 | Database Seeder | `server/prisma/seed.js` | Confidence note mentions "Configure IBM watsonx.ai" | **C (Seed text)** | Yes | Update note to "Configure AI provider (Ollama)" | Low | Code inspection |
| 17 | Frontend UI Branding & Labels | `client/src/App.jsx`, `Dashboard.jsx`, `AIAdvisoryPage.jsx`, `WhatIfPage.jsx`, `ExplainableRiskScore.jsx`, `AIChatAdvisor.jsx`, `useActivityTimeline.js`, `api.js`, `demoData.js` | Labels like `"IBM GRANITE"`, `"IBM Granite Online"`, `"Powered by IBM Granite AI"`, `"Configure IBM credentials"` | **A/C (UI Branding)** | Yes | Replace with provider-neutral AI labels (`"AI System Online"`, `"Local AI / Ollama"`) | Low | Browser visual inspection |
| 18 | Windows Launchers | `install.bat`, `run.bat` | Mentions "Set IBM credentials", "without IBM Granite AI" | **C (Docs/Scripts)** | Yes | Update instructions for Ollama + `.env` | Low | Script inspection |
| 19 | App Metadata & README | `app.json`, `README.md` | IBM Granite, watsonx.ai, IAM, IBM Cloud deployment, IBM Bob | **B/C/D** | Partial | Replace runtime/deployment docs; keep IBM Bob provenance note as historical | Low | Documentation review |
| 20 | Lockfiles | `package-lock.json`, `server/package-lock.json`, `coastal-advisor-flow-main/bun.lock` | `ibm` string matches in unrelated transitive metadata or `coastal-advisor-flow-main` | **D / None** | No | No IBM SDK npm packages are installed in `package.json` | None | `package.json` inspection |
