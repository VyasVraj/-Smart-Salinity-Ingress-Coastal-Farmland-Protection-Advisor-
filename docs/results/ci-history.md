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

## 3. Verified Green Run (`51526035684` on `dd1c0ba`)
- **Commit:** `dd1c0baa95d09732c3f22c8cd9d47f9c32724379` (`dd1c0ba`)
- **URL:** `https://github.com/VyasVraj/-Smart-Salinity-Ingress-Coastal-Farmland-Protection-Advisor-/actions/runs/51526035684`
- **Summary:** All `8/8` jobs ran and passed (`success`, `0` skipped jobs): `doc-counts` (`06:23:12Z`–`06:23:21Z`), `npm-audit` (`06:23:12Z`–`06:23:23Z`), `client` (`06:23:12Z`–`06:23:32Z`), `firmware` (`06:23:24Z`–`06:25:03Z`), `server` (`06:23:28Z`–`06:24:42Z`), `client-e2e` (`06:23:38Z`–`06:25:02Z`), `integration` (`06:24:49Z`–`06:26:42Z`), and `docker-prod` (`06:24:50Z`–`06:25:59Z`). Inside `docker-prod`, `Validate and test production Docker Compose stack` (`docker compose config`, `build`, `up -d`, `/api/health` wait, `SMOKE_FULL=true` smoke test, `restart server` + idempotent `migrate deploy` check) and `Tear down Docker Compose stack` both succeeded (`failure`-only log dump/upload steps skipped as expected). Saved raw payload to `docs/results/final-92ab2b6/16-ci-jobs-51526035684.json`.
