# AI Model Licenses (`server/src/ai/providers/modelRegistry.js`)

Generated `2026-12-20`.

## Important Notice
- Different sizes and variants in the `qwen2.5` family (and other open-weight model families such as Gemma 3 and Llama 3.2) carry **different upstream licenses and terms of use** (for example, some `qwen2.5` sizes are Apache-2.0 while certain other sizes or derivatives carry custom Qwen Research/Community licenses).
- Because this offline environment cannot query live Hugging Face / Ollama model cards, all entries in `server/src/ai/providers/modelRegistry.js` have `licenseVerified: false`.
- **Before commercial or production deployment:** Verify the exact upstream `LICENSE` file for the chosen `OLLAMA_MODEL` tag (`qwen2.5:3b`, `qwen2.5:7b`, etc.) and update `licenseVerified: true` in `modelRegistry.js`.
- Default model remains `qwen2.5:3b` (unchanged).

## Experimental ML Pipeline (`server/src/ml/mlPipeline.js`)
- All baseline ML models (`OLS_NEXT_STEP_REGRESSOR + QUANTILE_RISK_CLASSIFIER`, bagged decision stumps) remain **`CANDIDATE_NOT_DEPLOYED`** until trained on real labeled field/lab datasets (`realSampleCount > 0`, non-circular `labelSource`, and SHA-256 `trainingDataHash` verified by `assertModelDeployable`).
