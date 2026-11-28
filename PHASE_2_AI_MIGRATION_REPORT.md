# PHASE 2 AI MIGRATION REPORT — OPEN-SOURCE AI & MULTILINGUAL ORCHESTRATION

**Phase:** Phase 2 (BUG-001, BUG-002, IBM Removal, 6-Agent Migration, Multi-Turn Chatbot)  
**Date:** 2026-11-28  
**Status:** **PARTIAL** (English/Hindi live `qwen2.5:3b` PASS; Gujarati `FarmerAlertAgent` fell back to localized Gujarati fallback)

---

## 1. IBM Removal & Replacement Architecture
- **Removed:** `watsonxClient.js`, `graniteService.js`, `graniteTest.mjs`, `IBM_*` env vars, IBM IAM token exchange.
- **Replacement:** `server/src/ai/providers/{AIProvider,OllamaProvider,MockAIProvider,providerFactory,modelRegistry,aiConfig}.js` + `server/src/ai/aiService.js`.
- **Selected Default Model:** `qwen2.5:3b` (Apache-2.0, 32K context, ~3 GB VRAM on RTX 5060 Laptop GPU). Configurable via `OLLAMA_MODEL`.
- **Remaining IBM References:** `graniteExplanation` JSON key alias alongside `aiExplanation` for backward compatibility; historical note in `README.md`.

## 2. Six-Agent & Multilingual Verification (`qwen2.5:3b`)
| Agent / Component | Live `qwen2.5:3b` Result | Latency | Fallback Test (`MockAIProvider`) | Status |
|---|---|---|---|---|
| `MonitoringAgent` | `isFallback=false` | 2,391 ms | PASS | **PASS** |
| `CropAdvisoryAgent` | `isFallback=false` | 5,732 ms | PASS | **PASS** |
| `IrrigationAgent` | `isFallback=false` | 3,563 ms | PASS | **PASS** |
| `LandReclamationAgent` | `isFallback=false` | 2,417 ms | PASS | **PASS** |
| `CoastalFarmlandHealthAgent` | `isFallback=false` | 2,291 ms | PASS | **PASS** |
| `FarmerAlertAgent` (`en` / `hi`) | `isFallback=false` | 1,513 / 4,074 ms | PASS | **PASS** |
| `FarmerAlertAgent` (`gu`) | `isFallback=true` (schema fallback) | 8,878 ms | PASS (Gujarati script) | **PARTIAL** |
| `ChatAdvisor` (`en` / `hi` / `gu`) | `isFallback=false` | 892–5,939 ms | PASS | **PASS** |
| Multi-turn History + Reset | Persisted `ChatMessage` + `DELETE /api/chat/:farmId/history` | — | — | **PASS** |
| Analytics (`BUG-001`) | Switched to `generateChatAI()` | — | — | **PASS** |
