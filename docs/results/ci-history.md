# Salinity Shield AI — CI Run History & Root-Cause Log

## 1. Historical Failing Runs
- **Run `51104789678`:** Referenced in earlier audit notes as a `server` job failure. `gh` CLI is not installed in this local environment and GitHub Actions log endpoints require authentication, so raw logs for `51104789678` could not be fetched directly (`BLOCKED: gh CLI unavailable`).
- **Run `51108349483` (commit `b620d1b`) & Run `51139388864` (commit `5aa5069`):**
  - URL: `https://github.com/VyasVraj/-Smart-Salinity-Ingress-Coastal-Farmland-Protection-Advisor-/actions/runs/51139388864`
  - **Root cause (`server` job):** `ragE2E.test.mjs` failed `3` assertions (`POST /api/chat (en)`, `POST /api/chat (hi)`, and hostile `PUMP_ON` / `₹50000` guardrail) because CI sets `AI_PROVIDER=mock`, causing `chatAdvisor.js` to use `MockAIProvider` instead of `OllamaProvider` and bypass the `globalThis.fetch` mocks.
  - **Root cause (`client-e2e` job):** `client/e2e/smoke.spec.mjs` failed `3` tests (`Manual reading -> risk badge`, `Resolve alert`, `Switch UI language`) because Playwright isolates each `test(...)` in a fresh unauthenticated browser context, redirecting Tests 2–4 to `/login`.
  - **Fix (`5be5071`):**
    1. Updated `server/src/tests/ragE2E.test.mjs` to temporarily set `aiConfig.provider = 'ollama'` and `setAIProviderForTest(new OllamaProvider(aiConfig))` around the `/api/chat` mock tests (restoring in `finally`).
    2. Updated `client/e2e/smoke.spec.mjs` to run serially, log in before Tests 2–4, and seed a farm + reading via cookie auth.

## 2. Verified Green Run (`51149350348`)
- **Commit:** `5be50710b34fed7d5841c8f04cbf47e0874a44c6` (`5be5071`)
- **URL:** `https://github.com/VyasVraj/-Smart-Salinity-Ingress-Coastal-Farmland-Protection-Advisor-/actions/runs/51149350348`
- **Overall Conclusion:** `success` (`7/7` jobs passed)
  - `firmware`: `completed` / `success`
  - `server`: `completed` / `success`
  - `doc-counts`: `completed` / `success`
  - `npm-audit`: `completed` / `success`
  - `client`: `completed` / `success`
  - `client-e2e`: `completed` / `success`
  - `integration`: `completed` / `success`
