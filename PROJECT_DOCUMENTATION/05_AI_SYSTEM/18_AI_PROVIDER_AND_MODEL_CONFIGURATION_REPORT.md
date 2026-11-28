# 18 – AI PROVIDER AND MODEL CONFIGURATION REPORT

**Audit Date:** 2026-11-28  

---

- **Active Provider:** `ollama` (`http://localhost:11434`, Ollama `v0.40.19` installed locally).
- **Configured Model:** `qwen2.5:3b` (`OLLAMA_MODEL=qwen2.5:3b`, Apache-2.0, 32,768 context, ~1.9 GB disk, ~3 GB VRAM).
- **Model Registry (`modelRegistry.js`):** Documents `qwen2.5:3b` (default), `qwen2.5:7b` (recommended for production Gujarati/Hindi), `gemma3:4b`, and `llama3.2:3b`.
- **Verification Evidence:**
  - `GET /api/ai/health`: `ok: true`, `installedModels: ['qwen2.5:3b']`, `latencyMs: 35` (**VERIFIED**).
  - `aiProviderTest.mjs`: Real `qwen2.5:3b` response received (`57.2s` cold load, `0.89s–5.9s` warm) (**VERIFIED**).
- **IBM Removal:** Zero IBM Granite, watsonx.ai, or IBM IAM calls remain in the active AI path (**VERIFIED**).
