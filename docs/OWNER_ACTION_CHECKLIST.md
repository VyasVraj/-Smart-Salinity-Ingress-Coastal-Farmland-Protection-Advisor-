# Owner Action Checklist (External / Hardware / Human Tasks)

> **All items below remain `PENDING`** — they require external accounts, physical hardware, live services, or human/legal/expert review outside this repository.

| # | Action | Exact Commands | Expected Output | Where to Paste Evidence | Status | Date / Link |
|---:|---|---|---|---|---|---|
| 1 | Push to GitHub & check first CI run | `git push origin main` | All blocking jobs (`doc-counts`, `server`, `client`, `firmware`, `integration`) green | GitHub Actions URL | `PENDING` | TBD |
| 2 | Run Playwright smoke E2E locally | `cd client && npm install && npm run e2e:install && E2E_START_SERVER=true npm run test:e2e` | `4 passed` + HTML report | `docs/results/playwright-2026-12-22.txt` | **`DONE` (`4/4` in `5.8s`)** | `2026-12-22` |
| 3 | Live Ollama `qwen2.5:3b` & `qwen2.5:7b` eval | `ollama serve` then `OLLAMA_MODEL=qwen2.5:3b node server/src/tests/langEval.mjs` (repeat for `qwen2.5:7b` on ≥10 GB free RAM/VRAM) | Non-skipped EN/HI/GU eval report | `docs/results/langEval-qwen2.5-3b-2026-12-22.json` | **`3b DONE` / `7b PENDING` (4.7 GB free RAM)** | `2026-12-22` |
| 4 | Load test with `k6` | `k6 run --vus 5 --duration 15s perf/k6-readings.js` (repeat at higher VUs on staging) | p95 latency & error rate summary | `docs/results/k6-2026-12-22.txt` | **`DONE (local 5 VUs)`** | `2026-12-22` |
| 5 | Compile ESP32 firmware template | `arduino-cli compile --fqbn esp32:esp32:esp32 firmware/esp32_salinity_node/esp32_salinity_node.ino` | Clean compile with 0 errors | `docs/results/firmware-compile-2026-12-22.txt` | **`DONE` (flash `83%`, RAM `15%`; NOT HIL tested)** | `2026-12-22` |
| 6 | Live MQTT broker integration test | `AI_PROVIDER=mock node server/src/tests/mqttIntegration.test.mjs` | `22 passed, 0 failed, 0 skipped` against Eclipse Mosquitto `2.1.4` | `docs/results/mqtt-integration-2026-12-22.txt` | **`DONE` (`22/22`, Mosquitto `2.1.4`)** | `2026-12-22` |
| 7 | Validate Compose & deploy VPS | `docker compose -f docker-compose.prod.yml config` then deploy per `docs/DEPLOY_VPS.md`, run `node server/scripts/create-admin.mjs`, then `node scripts/smoke-test.mjs https://<domain>` | `6/6 passed` | `docs/results/smoke-<date>.txt` | `PENDING` | TBD |
| 8 | Agronomist review & sign-off | Email `docs/AGRONOMIST_REVIEW_PACKET.md` using `docs/templates/outreach_email_agronomist.md`; record via `PUT /api/validation/:id` | `APPROVED` / `REVISION_REQUESTED` rows in `StandardsValidation` | `docs/AGRONOMIST_REVIEW_PACKET.md` | `PENDING` | TBD |
| 9 | Order 1 ESP32 + EC/TDS probe & 14-day pilot | Follow `docs/PILOT_RUNBOOK.md` and `firmware/HARDWARE_SAFETY.md` | 14-day continuous sensor log | Pilot log archive | `PENDING` | TBD |
| 10 | Collect 10+ paired lab `ECe` samples | Fill `docs/templates/lab_samples_template.csv` & POST `/api/farms/:id/lab-samples/import` + `/eca-calibration` | Fitted slope/intercept/R² (`pairsUsed >= 10`) | Farm calibration record | `PENDING` | TBD |
| 11 | Real Gujarat SHC OCR evaluation | Run `node server/scripts/eval-shc-ocr.mjs` on real anonymized cards | Character/field accuracy report | `docs/results/shc-ocr-<date>.txt` | `PENDING` | TBD |
| 12 | Legal review of `/privacy` notice | Share `client/src/pages/PrivacyPage.jsx` with legal counsel | Approved DPDP-aligned notice | Legal sign-off note | `PENDING` | TBD |
| 13 | Live Twilio SMS/WhatsApp & India TRAI DLT | Configure `TWILIO_*` env vars, register DLT sender/template per `docs/NOTIFICATIONS.md` | `SENT` row in `NotificationLog` | `NotificationLog` screenshot/ID | `PENDING` | TBD |
| 14 | Isolated major-version upgrade branch | Follow `docs/SECURITY_UPGRADE_PLAN.md` (`fastify@5`, `zod@4`, `react-router-dom@7`, `vite@6`, `@prometheus-io/client`) | `npm audit --omit=dev` reduced & `npm run test:all` passing | Upgrade PR URL | `PENDING` | TBD |
