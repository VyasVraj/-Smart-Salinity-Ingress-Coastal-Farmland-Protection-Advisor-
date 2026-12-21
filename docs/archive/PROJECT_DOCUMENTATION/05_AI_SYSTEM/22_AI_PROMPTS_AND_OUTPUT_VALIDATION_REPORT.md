# 22 – AI PROMPTS AND OUTPUT VALIDATION REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/prompts/*.js`, `server/src/ai/aiService.js`

---

- **Prompt Templates:** `monitoringPrompt.js`, `cropAdvisoryPrompt.js`, `irrigationPrompt.js`, `reclamationPrompt.js`, `farmerAlertPrompt.js`, plus inline `buildHealthPrompt()` in `coastalFarmlandHealthAgent.js`.
- **Message Normalization:** `promptToMessages()` converts `<|system|>...<|user|>...<|assistant|>` templates into standard `[{ role, content }]` arrays for `OllamaProvider`.
- **Zod Output Validation (`AGENT_OUTPUT_SCHEMAS`):** Every agent's JSON output is validated against its strict Zod schema (types, enums, min lengths). On failure, `generateStructuredAI()` executes **1 bounded repair call** before falling back to `generateFallback()`.
- **Analytics Separation (`BUG-001` Fixed):** `/risk/explanation` and `/what-if` call `generateChatAI()` (prose) instead of `generateStructuredAI()` (JSON).
- **Status:** **VERIFIED**.
