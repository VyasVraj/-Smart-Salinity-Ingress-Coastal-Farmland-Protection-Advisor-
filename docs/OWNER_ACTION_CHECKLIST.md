# Owner Action Checklist (External / Hardware / Human Tasks Only)

> **Only external, hardware, and human-signoff items remain below.** Software verification, dependency upgrades, baseline migration (`MIG-A01`), Playwright E2E, Mosquitto `2.1.4` (`22/22`), and CI (`7/7` green on `5be5071`) are complete.

| # | Owner Action | Exact Commands | Expected Outcome | Evidence Target | Status |
|---:|---|---|---|---|---|
| 1 | **Agronomist Sign-Off (`SCI-A01`)** | Email `docs/AGRONOMIST_REVIEW_PACKET.md` via `docs/templates/outreach_email_agronomist.md`; apply decisions: `node server/scripts/apply-agronomist-reviews.mjs <reviewed.json>` | All `7` `StandardsValidation` rows moved from `PENDING` to `APPROVED` / `REVISION_REQUESTED` | `docs/AGRONOMIST_REVIEW_PACKET.md` | `PENDING` |
| 2 | **VPS Docker Deployment (`DEPLOY-A03`)** | On Ubuntu VPS: `docker compose -f docker-compose.prod.yml config && docker compose -f docker-compose.prod.yml up -d --build && node server/scripts/create-admin.mjs && SMOKE_FULL=true node scripts/smoke-test.mjs https://<domain>` | HTTPS live + `21/21` `SMOKE_FULL` pass | `docs/results/smoke-vps-<date>.txt` | `PENDING` |
| 3 | **14-Day Physical Sensor Pilot & HIL** | Follow `docs/PILOT_RUNBOOK.md` and `firmware/HARDWARE_SAFETY.md` with ESP32 + EC/TDS probe + relay interlock | 14-day field telemetry + verified hardware relay safety cutoff | Pilot log archive | `PENDING` |
| 4 | **10+ Paired Lab `ECe` Samples** | Fill `docs/templates/lab_samples_template.csv`, import via `POST /api/farms/:id/lab-samples/import`, then `POST /api/farms/:id/eca-calibration` | Fitted `ECa -> ECe` slope/intercept (`pairsUsed >= 10`) | Farm calibration record | `PENDING` |
| 5 | **Real Gujarat SHC Photos (`OCR`)** | Run `node server/scripts/eval-shc-ocr.mjs` against real anonymized Soil Health Card photos | Field-level OCR accuracy report | `docs/results/shc-ocr-real-<date>.txt` | `PENDING` |
| 6 | **Twilio SMS/WhatsApp & India TRAI DLT** | Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `NOTIFICATION_PROVIDER=twilio` per `docs/NOTIFICATIONS.md` | `SENT` row in `NotificationLog` | `NotificationLog` ID | `PENDING` |
| 7 | **Legal Review of `/privacy`** | Review `client/src/pages/PrivacyPage.jsx` (EN/HI/GU) with legal counsel | Approved DPDP-aligned notice | Legal sign-off note | `PENDING` |
| 8 | **Optional Live `qwen2.5:7b` Re-Run** | On a machine with `>= 10 GB` free RAM: `ollama serve` then `OLLAMA_MODEL=qwen2.5:7b node server/src/tests/langEval.mjs` | Updated `7b` JSON eval on current code | `docs/results/langEval-qwen2.5-7b-<date>.json` | `OPTIONAL` *(already verified `2026-12-22`)* |
