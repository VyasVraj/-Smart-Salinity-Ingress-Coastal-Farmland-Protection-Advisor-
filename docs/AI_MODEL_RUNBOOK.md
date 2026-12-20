# AI Model Runbook (`qwen2.5:3b` vs `qwen2.5:7b`)

## 1. Pulling and Selecting a Model
Default remains `OLLAMA_MODEL=qwen2.5:3b`. On machines with >= 8 GB RAM / 6 GB VRAM, you can evaluate `qwen2.5:7b` for stronger Gujarati & Hindi script fidelity:
```bash
ollama pull qwen2.5:7b
export OLLAMA_MODEL=qwen2.5:7b
```

## 2. Running the Generation-Quality Evaluation
```bash
cd server
node src/tests/langEval.mjs
```
- When Ollama is running, results are saved to `server/src/tests/results/langEval-<date>.json` with `model`, `scriptPassCount`, `fallbackRate`, and `structuredChecks`.
- When Ollama is offline, `langEval.mjs` prints `SKIPPED (provider offline)` and exits `0`.
- Compare `qwen2.5:3b` vs `qwen2.5:7b` JSON files side-by-side before changing `OLLAMA_MODEL` in production.
