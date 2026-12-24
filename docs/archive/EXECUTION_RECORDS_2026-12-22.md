# Historical Execution Records (2026-12-22)

> **HISTORICAL ARCHIVE:** This document preserves the point-in-time execution logs from `2026-12-22` previously embedded in `COMPLETE_PROJECT_DOCUMENTATION.md` (`§3–§7`). Counts, build times, and CI statuses below reflect the repository state at the time those passes ran and are superseded by `docs/results/final-<sha>/` and `docs/FINAL_CLOSURE_REPORT.md`.

## Corrective Resolution Execution Record (`2026-12-22`)
- `MIG-A01`: Added `20261127000000_init_base_schema` (7 base tables); verified `14/14` at that pass (now `16/16`).
- `AI-EVAL-01`: Fixed `topActions` -> `topThreeActions` in `langEval.mjs`; verified `qwen2.5:3b` (`30/30` chat, `gu` structured fallback) and `qwen2.5:7b` (`30/30` chat, `3/3` structured JSON valid).
- `SMOKE-A01`: Expanded `scripts/smoke-test.mjs` (`SMOKE_FULL=true`: `21/21` PASS locally).
- `DOC-A01`–`DOC-A06`: Reconciled matrix, Playwright (`4/4` Chromium `1.66.1`), Mosquitto `2.1.4` (`22/22` PASS).

## Software Hardening Pass (`feat/software-hardening`, `2026-12-22`)
- `DEP-A01` / `DEP-A02`: Upgraded `fastify@5`, `@fastify/cors@11`, `@fastify/swagger@9`, `@fastify/swagger-ui@6`, `zod@4`, `react-router-dom@7`, and `@prometheus-io/client@^0.16.1`.
- `SCI-A01`: Added `GET /api/validation/export` and `export-agronomist-validation.mjs` for the 7 `PENDING` `StandardsValidation` rows.
- Added `checkDeterministicTruthViolation` + `sources[]` in `POST /api/chat` (`ragE2E.test.mjs`: `8/8` PASS).
- Added ML `trainingDataHash` + `realSampleCount` + `ALLOW_SYNTHETIC_TRAINING` guard (`20261222_000001_ml_training_provenance`).
- Added `MQTT_TLS_ENABLED` (`mqtts://`) and `scripts/preflight.mjs` production checks.

## Final 5 Tasks, Showcase Polish & Hardware Readiness Records (`2026-12-22`)
- Prepared `docs/AGRONOMIST_REVIEW_PACKET.md`, `docs/templates/outreach_email_agronomist.md`, `server/scripts/apply-agronomist-reviews.mjs`, `docs/HARDWARE_PROCUREMENT_PROPOSAL.md`, `docs/MODEL_LICENSES.md`, and `docs/NOTIFICATIONS.md`.
- Added Sentinel-2 WMS support (`VITE_SENTINEL_WMS_URL`), upgraded `vite@^6.4.6`, enforced `REDIS_URL` in prod preflight, and added `requestId` correlation.
- Added IoT auto-discovery (`PENDING_APPROVAL` -> `ACTIVE`), MQTT reconnect/health (`GET /api/iot/mqtt-health`), sensor health auto-resolve, `ECa -> ECe` auto-calibration (`>= 10` paired samples), actuator ack/retry, offline ring-buffer sync (`iotPlugAndPlay.test.mjs`), and remote config (`GET/PUT /api/iot/devices/:deviceId/config`).
