# AI ARCHITECTURE — SALINITY SHIELD AI

- **Deterministic Authority:** `riskEngine.js`, `forecastEngine.js`, `whatIfEngine.js`, and `riskExplainer.js` perform all numerical calculations deterministically without LLMs.
- **Provider Abstraction (`server/src/ai/providers/`):**
  - `AIProvider.js` — Base interface (`healthCheck`, `getMetadata`, `generateText`, `generateChat`, `generateStructured`).
  - `OllamaProvider.js` — Connects to local/self-hosted Ollama (`/api/chat`, `/api/generate`, `/api/tags`) with `AbortController` timeouts and bounded retries.
  - `MockAIProvider.js` — Isolated unit-test provider.
  - `aiService.js` — Zod schema validation (`AGENT_OUTPUT_SCHEMAS`), one bounded JSON repair retry, and localized (`en`/`hi`/`gu`) deterministic fallbacks.
- **Six-Agent Orchestrator (`orchestrator.js`):**
  1. `MonitoringAgent`
  2. `CropAdvisoryAgent`
  3. `IrrigationAgent`
  4. `LandReclamationAgent`
  5. `FarmerAlertAgent` (multilingual `en`/`hi`/`gu`)
  6. `CoastalFarmlandHealthAgent` (`HEALTH_SUMMARY`)
