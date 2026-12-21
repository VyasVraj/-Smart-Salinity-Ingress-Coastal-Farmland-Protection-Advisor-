# Owner Action Checklist (External / Hardware / Human Tasks)

Items that **cannot** be completed automatically inside the repository alone:

## A. Security & Dependencies
- [ ] Schedule isolated upgrade branches for major versions in `docs/SECURITY_UPGRADE_PLAN.md` (`fastify@5`, `zod@4`, `react-router-dom@7`, `vite@6`, `@prometheus-io/client`).
- [ ] Generate unique 64-hex-char production secrets for `JWT_SECRET`, `MQTT_COMMAND_SECRET`, `LORAWAN_WEBHOOK_SECRET`, and `BACKUP_ENCRYPTION_KEY`.
- [ ] Replace placeholder values in `server/.env` / VPS `.env` (never commit `.env`).

## B. Local / Cloud Verification Not Run Yet
- [ ] Run Playwright smoke E2E (`cd client && npm run test:e2e`) in an environment with Chromium installed.
- [ ] Pull and run live Ollama (`qwen2.5:3b` and/or `qwen2.5:7b`) and run `node server/src/tests/langEval.mjs` to measure real EN/HI/GU generation quality.
- [ ] Start Mosquitto broker (`docker compose up mosquitto`) and run `node server/src/tests/mqttIntegration.test.mjs`.
- [ ] Run `k6 run perf/k6-readings.js` against a staging instance.
- [ ] Push to GitHub and confirm `.github/workflows/ci.yml` passes (including `doc-counts`, `server`, `client`, `firmware`, `integration`).

## C. Deployment & Ops
- [ ] Provision Linux VPS + DNS `A` record, configure `.env` from `.env.production.example`, deploy `docker-compose.prod.yml` + `Caddyfile`.
- [ ] Run `node server/scripts/create-admin.mjs` and `node scripts/smoke-test.mjs https://<your-domain>`.
- [ ] Configure daily cron for `server/scripts/backup-db.mjs` and test restore on a staging DB.

## D. Scientific, Legal & Hardware Validation
- [ ] Send `docs/AGRONOMIST_REVIEW_PACKET.md` (using `docs/templates/outreach_email_agronomist.md`) to a coastal Gujarat agronomist and record sign-off via `PUT /api/validation/:id`.
- [ ] Run the 14-day single-borewell pilot (`docs/PILOT_RUNBOOK.md`) with paired lab ECe samples (`docs/templates/lab_samples_template.csv`).
- [ ] Evaluate `shcScannerService.js` on real Gujarat Soil Health Card images (`eval-shc-ocr.mjs`).
- [ ] Compile and HIL-test `firmware/esp32_salinity_node/esp32_salinity_node.ino` with physical relays and interlocks (`firmware/HARDWARE_SAFETY.md`).
- [ ] Obtain legal review of the draft `/privacy` notice and India TRAI DLT registration for live Twilio SMS/WhatsApp.
