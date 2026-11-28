# AI MODEL EVALUATION REPORT

**Target Hardware:** Windows 11, 15.6 GB System RAM, NVIDIA GeForce RTX 5060 Laptop GPU (8 GB VRAM)  
**Runtime:** Ollama (`v0.40.19` installed locally)  
**Date:** 2026-11-28  

---

## Candidate Open-Weight Models Evaluated

| Model | Family | License | Context Window | Min RAM / VRAM | Multilingual (`en`/`hi`/`gu`) | Structured JSON | Selected |
|---|---|---|---|---|---|---|---|
| **`qwen2.5:3b`** | Qwen 2.5 | **Apache-2.0** (Permissive commercial) | 32,768 | ~4 GB RAM / ~3 GB VRAM | English, Hindi (Devanagari), Gujarati | Strong (`format: "json"`) | **YES (Default)** |
| `qwen2.5:7b` | Qwen 2.5 | Apache-2.0 | 32,768 | ~8 GB RAM / ~6 GB VRAM | Strong `en`, `hi`, `gu` | Strong | Optional (`OLLAMA_MODEL=qwen2.5:7b`) |
| `gemma3:4b` | Gemma 3 | Gemma Terms of Use | 128,000 | ~6 GB RAM / ~4 GB VRAM | `en`, `hi`, `gu` | Good | Optional |
| `llama3.2:3b` | Llama 3.2 | Llama 3.2 Community License | 128,000 | ~4 GB RAM / ~3 GB VRAM | `en`, `hi` (weaker `gu`) | Good | No |

## Selection Rationale
- **`qwen2.5:3b`** fits comfortably inside an 8 GB VRAM GPU alongside PostgreSQL and Node.js, uses a permissive **Apache-2.0** license suitable for commercial/public worldwide deployment, and supports `OLLAMA_MODEL` hot-swapping via `.env` without editing any agent code.
- **Live Test Results (`qwen2.5:3b` on RTX 5060 Laptop GPU):**
  - Cold model load (`aiProviderTest.mjs`): `57.2s`
  - Warm structured JSON agents (`Monitoring`, `CropAdvisory`, `Irrigation`, `LandReclamation`, `CoastalFarmlandHealth`, `FarmerAlert(en)`, `FarmerAlert(hi)`): **PASS** (`isFallback=false`, `1.5s–5.7s`)
  - `FarmerAlertAgent(gu)`: **PARTIAL** (`isFallback=true`, `8.8s` — schema validation fell back safely to localized Gujarati fallback)
  - `ChatAdvisor(en, hi, gu)`: **PASS** (`isFallback=false`, `0.89s–5.9s`; English is strong, Hindi/Gujarati at 3B parameters have occasional phrasing/hallucination artifacts — `OLLAMA_MODEL=qwen2.5:7b` is recommended on 8 GB+ VRAM hosts for production multilingual quality).
