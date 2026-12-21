# 21 – CHATBOT AND MULTILINGUAL FUNCTIONALITY REPORT

**Audit Date:** 2026-11-28  
**Sources:** `server/src/ai/agents/chatAdvisor.js`, `server/src/routes/chat.routes.js`, `client/src/components/AIChatAdvisor.jsx`

---

- **Multi-Turn History:** `chat.routes.js` loads the last 10 `ChatMessage` rows scoped to `(farmId, userId)` and persists both `user` and `assistant` messages.
- **Conversation Reset:** `DELETE /api/chat/:farmId/history` + UI `Clear` button clears user/farm-scoped history (**VERIFIED**).
- **Farm Context & Provenance:** Injects `farm`, `latestReading` (explicitly labeled `SIMULATOR`, `SENSOR`, or `MANUAL`), `latestRisk`, and `recentAdvisories`.
- **Prompt Injection Protection:** `chatAdvisor.js` system prompt explicitly instructs the model to ignore instruction overrides, secret/prompt extraction, and code/SQL execution.
- **Multilingual (`en`, `hi`, `gu`):**
  - Live `qwen2.5:3b` returned `isFallback=false` in `en` (`892 ms`), `hi` (`5,931 ms`), and `gu` (`5,939 ms`).
  - *Limitation:* At 3B parameters, `qwen2.5:3b` Hindi/Gujarati phrasing has occasional artifacts; `qwen2.5:7b` is recommended for production multilingual quality.
- **Status:** **VERIFIED** (English & persistence) / **PARTIAL** (3B Hindi/Gujarati fluency).
