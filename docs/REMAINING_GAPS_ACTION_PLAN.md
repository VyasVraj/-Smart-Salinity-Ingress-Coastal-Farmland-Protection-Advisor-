# Salinity Shield AI — Comprehensive Action Plan for Remaining Gaps

> **Date:** `2026-12-23`  
> **Project Status:** Software-verified prototype (`22/22` server test suites, `186` passed, `0` failed; `client` Vite `6.4.6` build passing; Mosquitto `2.1.4` `22/22`; Playwright `4/4`; `k6` `150/150`).  
> **Architecture Constraint:** Preserves existing deterministic engines (`riskEngine.js`, `actionPolicyEngine.js`, `economicsEngine.js`, `measurementMethodology.js`), **Deterministic Truth Principle**, and existing `Mock` / fallback infrastructure.

---

## 1. Executive Summary

| Gap | Priority | Summary & Scope | Est. Effort |
|---|---|---|---|
| **1. Agronomist Sign-Off (`7` `StandardsValidation` Rows)** | **HIGH** | All `7` deterministic agronomic threshold groups (`KB-BIS-11624-2019`, `KB-ICAR-CSSRI-SALINE`, `KB-ICAR-CSSRI-SODIC`, `KB-FAO-29-MAAS-HOFFMAN`, `KB-ECA-ECE-CONVERSION`, `ECa_to_ECe_conversion`, `risk_thresholds_2026`) remain `PENDING` expert review. Software export/apply tooling is ready; only human ICAR-CSSRI / Gujarat agronomist sign-off is needed to unlock scientific validation and PMFBY-aligned evidence credibility. | **1–2 weeks** (1 hr review + outreach) |
| **2. Physical Hardware Testing (ESP32 + Relay Interlocks)** | **HIGH** | `firmware/esp32_salinity_node/esp32_salinity_node.ino` compiles cleanly (`83%` flash / `15%` RAM) and backend plug-and-play IoT routes are verified, but no physical ESP32, EC/TDS probe, or relay interlock has been Hardware-in-the-Loop (HIL) tested. Requires bench assembly, dry-run/power-fail/watchdog HIL tests, and a 14-day single-borewell pilot. | **2–3 weeks** (incl. 4–10d shipping + 14d pilot) |
| **3. Production Deployment (VPS + Docker + TLS)** | **MEDIUM** | Localhost production-mode smoke tests pass (`21/21`), and `docker-compose.prod.yml` + `Caddyfile` + `scripts/preflight.mjs` are ready, but `docker` is absent locally and no VPS/domain/TLS cert exists. Requires provisioning an Ubuntu 22.04/24.04 VPS, configuring DNS + `.env` + MQTT TLS, and running remote `smoke-test.mjs`. | **2–4 days** |
| **4. Live External Services (Twilio, TRAI DLT, Real SHC OCR)** | **MEDIUM** | `MockNotificationProvider` and synthetic SHC OCR (`0/5` on pixelated bitmaps) are verified. Live farmer messaging requires Twilio WhatsApp Sandbox (immediate) and India TRAI DLT SMS registration (regulatory), while SHC OCR needs `20+` consented real Gujarat Soil Health Card photos with ground truth. | **1–3 weeks** (Twilio Sandbox: 1 day; DLT + 20 SHCs: 1–3 weeks) |

---

## 2. Step-by-Step Action Plans

### Gap 1: Agronomist Sign-Off on 7 `StandardsValidation` Rows

| Step | Action | Owner | Est. Timeline |
|---:|---|---|---|
| 1.1 | Export live `PENDING` rows: `node server/scripts/export-agronomist-validation.mjs --csv > review.csv` and `--json > review.json`. | Developer | Day 1 (15 min) |
| 1.2 | Send [AGRONOMIST_REVIEW_PACKET.md](./AGRONOMIST_REVIEW_PACKET.md) (contains 7 thresholds, citations, pass/fail verification criteria, and signature block) using [outreach_email_agronomist.md](./templates/outreach_email_agronomist.md) to ICAR-CSSRI Regional Station (Bharuch), AAU (Anand), and JAU (Junagadh). | Developer / PI | Day 1 (1 hr) |
| 1.3 | Conduct 30–60 min walkthrough or collect written review: agronomist marks each row `APPROVED` / `REJECTED` / `MODIFIED` (with corrected value & citation) and signs. | Gujarat Agronomist | Days 2–7 |
| 1.4 | Record decisions in reviewed JSON (`id`, `status`, `reviewedBy`, `reviewedAt`, optional `correctedValue`/`notes`) and run `node server/scripts/apply-agronomist-reviews.mjs --file reviewed.json --url http://localhost:5000 --email <agro> --password <pw>`. | Developer / Agronomist | Day 8 (30 min) |
| 1.5 | Verify `GET /api/validation/export?format=json` shows `pending: 0`; update `COMPLETE_PROJECT_DOCUMENTATION.md` Parts 8, 9, 18, 20 and run `node scripts/check-doc-counts.mjs`. | Developer | Day 8 (30 min) |

**Validation Criteria Matrix (Pass/Fail per Row):**
- `KB-BIS-11624-2019`: Confirm `C1<=0.25`, `C2<=0.75`, `C3<=2.25`, `C4>2.25 dS/m`, monsoon/summer escalation at `ECiw >= 4.0`, `+10` shallow water-table (`<= 1.5 m`), `+5` fine clay.
- `KB-ICAR-CSSRI-SALINE`: Confirm `ECe >= 4.0 dS/m`, `pH < 8.5`, `ESP < 15`, and strict **no-gypsum** reclamation rule.
- `KB-ICAR-CSSRI-SODIC`: Confirm `pH >= 8.5`, `ESP >= 15`, `RSC > 2.5 meq/L` for Gujarat Vertisols/Inceptisols.
- `KB-FAO-29-MAAS-HOFFMAN`: Confirm `(EC_t, slope)` for Groundnut/Cotton/Wheat/Bajra/Rice/Barley and `2026–27` GoI MSP rates (`economicsEngine.js`).
- `KB-ECA-ECE-CONVERSION` & `ECa_to_ECe_conversion`: Confirm `ECa != ECe` separation, `2%/°C` (`25 °C`) compensation, and `n >= 10` pairs within `+/-24h`.
- `risk_thresholds_2026`: Confirm `45/35/20` weights and `25/50/75` band cutoffs.

---

### Gap 2: Physical Hardware Testing (ESP32 + Relay Interlocks)

| Step | Action | Owner | Est. Timeline |
|---:|---|---|---|
| 2.1 | Approve and procure single-node bench kit per [HARDWARE_PROCUREMENT_PROPOSAL.md](./HARDWARE_PROCUREMENT_PROPOSAL.md) (`₹7,150–₹14,250` / `\$87–\$171`: ESP32 DevKit v1, waterproof RS485 EC/TDS probe + `MAX485`, optional pH probe, 4-ch opto-isolated relay + 1N4007 flyback diodes + contactor, IP65 box, KCl buffers). | Project Owner | Days 1–10 (shipping) |
| 2.2 | Flash `firmware/esp32_salinity_node/esp32_salinity_node.ino`; verify auto-discovery (`PENDING_APPROVAL`) -> UI **"Approve & Provision Key"** -> two-point calibration (`1.413` & `12.88 mS/cm` KCl). | Hardware / IoT Eng | Day 11 |
| 2.3 | Execute **Bench HIL Safety Matrix** (5V relay + LED load first, no mains motor yet) per [HARDWARE_SAFETY.md](../firmware/HARDWARE_SAFETY.md): Normal telemetry, Salinity spike (`CONTAIN` pump stop before valve close), Dry-run (`FLOW_METER_PIN` 15s cutoff), Power failure / `esp_task_wdt` 30s hang (relays default `LOW`), `HAND-OFF-AUTO` manual override block, and 12-slot offline ring-buffer reconnect sync. | Hardware / IoT Eng | Days 12–13 |
| 2.4 | Wire physical interlocks (hardwired sump float switch, thermal overload relay, independent `<= 1800s` run-timer, MOV/TVS surge & DC fuse) and execute 14-day single-borewell pilot per [PILOT_RUNBOOK.md](./PILOT_RUNBOOK.md) with `10–14` paired lab `ECe` samples (`lab_samples_template.csv`). | Field / IoT Eng | Days 14–27 |
| 2.5 | Run `node server/scripts/pilot-analysis.mjs --farm-id <farmId>` and verify auto-calibrated `ECa -> ECe` `R²` and MAE. | Developer / Agronomist | Day 28 |

---

### Gap 3: Production Deployment (VPS + Docker + TLS)

| Step | Action | Owner | Est. Timeline |
|---:|---|---|---|
| 3.1 | Provision Ubuntu 22.04/24.04 VPS (DigitalOcean/AWS/GCP/Azure, `2 vCPU / 4 GB RAM / 40 GB SSD`), configure DNS `A` record, and open UFW ports `80/tcp`, `443/tcp` (and `8883/tcp` if remote MQTT TLS devices connect). | DevOps / Owner | Day 1 |
| 3.2 | Install Docker Engine + Compose v2; clone repo; copy `.env.production.example` to `.env`; generate strong secrets via `node scripts/gen-secrets.mjs` (`JWT_SECRET`, `MQTT_COMMAND_SECRET`, `REDIS_URL`, `POSTGRES_PASSWORD`). | DevOps | Day 1 |
| 3.3 | Provision MQTT TLS certificates (Let's Encrypt or private CA) in `mosquitto/certs/`, enable `listener 8883` + `cafile`/`certfile`/`keyfile` in `mosquitto/config/mosquitto.conf`, and set `MQTT_TLS_ENABLED=true`. | DevOps | Day 2 |
| 3.4 | Validate `docker compose -f docker-compose.prod.yml config`, run `NODE_ENV=production node scripts/preflight.mjs`, then start stack: `docker compose -f docker-compose.prod.yml up -d --build` (Caddy handles HTTPS auto-TLS via `Caddyfile`). | DevOps | Day 2 |
| 3.5 | Run `docker compose -f docker-compose.prod.yml exec server npx prisma migrate deploy`, bootstrap admin via `create-admin.mjs`, run `SMOKE_FULL=true node scripts/smoke-test.mjs https://your-domain`, and configure `backup-db.mjs` cron + off-site copy. | DevOps | Day 3 |

*(Rollback: Keep previous image tag + encrypted `backup-db.mjs` dump before upgrade; restore via `restore-db.mjs` into target DB and `docker compose up -d --no-build`.)*

---

### Gap 4: Live External Services (Twilio, TRAI DLT, Real SHC OCR)

| Step | Action | Owner | Est. Timeline |
|---:|---|---|---|
| 4.1 | **Immediate (Day 1):** Set up free Twilio trial + WhatsApp Sandbox (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `NOTIFICATION_PROVIDER=twilio`) for live phone alert demos without waiting for DLT. | Developer | Day 1 (1 hr) |
| 4.2 | **Regulatory (Days 2–14):** Register Principal Entity on Indian telecom DLT portal (Jio/Airtel/VI), approve 6-char Sender ID, submit EN/HI/GU salinity alert templates per [NOTIFICATIONS.md](./NOTIFICATIONS.md), and configure Twilio India / DLT Template IDs. | Owner / Compliance | Weeks 1–2 |
| 4.3 | **SHC OCR (Weeks 1–3):** Collect `20+` consented, anonymized real Gujarat Soil Health Card photos (covering `EC`, `pH`, `N`, `P`, `K`, `OC`, survey/farm fields; personal phone/Aadhaar redacted), record ground truth per `docs/templates/shc_ground_truth_template.json`, and run `TESSERACT_LANGS=eng+hin+guj node server/scripts/eval-shc-ocr.mjs`. | Developer / Field Partner | Weeks 1–3 |
| 4.4 | Enforce 90-day secret rotation (`JWT_SECRET`, `MQTT_COMMAND_SECRET`, `TWILIO_AUTH_TOKEN`, `BACKUP_ENCRYPTION_KEY`) and verify fallback chain (`Twilio WhatsApp` -> `Twilio SMS` -> `MockNotificationProvider` / in-app Alert Center). | DevOps | Ongoing |

---

## 3. Required Resources

| Gap | Personnel | Tools / Credentials / Equipment | Estimated Cost |
|---|---|---|---|
| **Gap 1 (Agronomist)** | Developer (2h), 1 Gujarat Agronomist (1h) | `AGRONOMIST_REVIEW_PACKET.md`, `apply-agronomist-reviews.mjs`, `AGRONOMIST` login | **₹0** |
| **Gap 2 (Hardware HIL)** | IoT/Firmware Eng (15h), Farmer/Technician (14d check-ins) | ESP32, RS485 EC/TDS probe, `MAX485`, relay/contactor, float switch, KCl buffers, multimeter/flow meter, 10–14 lab tests | **₹7,150–₹14,250** kit + ~₹3,000–₹6,000 lab tests |
| **Gap 3 (VPS + TLS)** | DevOps / Full-Stack Eng (8h) | Ubuntu VPS (2 vCPU/4 GB), domain name, Docker Compose, Caddy, Redis | **\$12–\$24/month** + ~\$12/yr domain |
| **Gap 4 (Twilio/DLT/OCR)** | Developer (6h), Field collector (4h) | Twilio account, TRAI DLT portal fee, 20+ consented Gujarat SHC photos, `tesseract.js` | **₹5,000–₹6,000** DLT registration + Twilio usage (~₹0.20–₹0.60/msg) |

---

## 4. Risk Assessment

| Gap | Key Risk / Blocker | Likelihood | Impact | Mitigation / Contingency Plan |
|---|---|---|---|---|
| **Gap 1** | Agronomist requests threshold edits (`MODIFIED`) or delays reply | Medium | High | Contact 3 institutions in parallel (ICAR-CSSRI Bharuch, AAU, JAU); packet includes `MODIFIED` + corrected value column so edits are cleanly tracked in `StandardsValidation.notes`. |
| **Gap 2** | Probe drift/fouling, inductive relay EMF reset on ESP32, or shipping delay | Medium | High | Use RS485 isolated probe + 1N4007 flyback diodes + TVS surge arrestors + `esp_task_wdt`; run bench LED/virtual-ESP32 Mosquitto tests while awaiting shipping. |
| **Gap 3** | Port/firewall block or `MIG-A01` fresh-DB issue on VPS | Low | Medium | `20261127000000_init_base_schema` baseline is already verified (`0` drift); keep `preflight.mjs` + `backup-db.mjs` pre-deploy checks mandatory. |
| **Gap 4** | TRAI DLT approval delay (7–14 days) or low OCR accuracy on creased Gujarati SHCs | High | Medium | Use Twilio WhatsApp Sandbox immediately for demos; keep `FarmDetail.jsx` editable OCR review UI mandatory so farmers confirm extracted SHC values before saving. |

---

## 5. Success Criteria (Measurable Completion Indicators)

- **Gap 1:** `7/7` `StandardsValidation` rows transition from `PENDING` to `APPROVED` (with reviewer name, institution, and date) via `PUT /api/validation/:id`; `node scripts/check-doc-counts.mjs` passes.
- **Gap 2:** Bench HIL passes 100% of safety matrix (normal, salinity spike `CONTAIN` ordering, 15s dry-run cutoff, watchdog `LOW` recovery, manual override block, 12-reading offline sync); 14-day pilot logs `>= 10` paired lab samples with calibrated `ECa -> ECe` `R² >= 0.75`.
- **Gap 3:** `docker compose -f docker-compose.prod.yml config` exits `0`; `NODE_ENV=production node scripts/preflight.mjs` exits `0`; `SMOKE_FULL=true node scripts/smoke-test.mjs https://<domain>` passes `21/21` over HTTPS + TLS Mosquitto `8883`.
- **Gap 4:** Live WhatsApp/SMS alert received on test phone (`NotificationLog.status = 'SENT'`); `eval-shc-ocr.mjs` executed on `>= 20` consented Gujarat SHCs with documented per-field accuracy and confidence metrics.

---

## 6. Integration Dependencies

- **Gap 1 → Core Advisory & Evidence:** Agronomist sign-off directly validates `riskEngine.js` weights, `landReclamationAgent.js` no-gypsum logic, `economicsEngine.js` MSP ROI, and PMFBY-aligned `evidence-report.pdf`.
- **Gap 2 → Calibration & ML Pipeline:** Physical ESP32 + 14-day paired lab samples feed `LabSample` -> `fitEcaToEceCalibration` -> `readingPipeline.js` calibrated `SENSOR` readings -> real `realSampleCount > 0` data needed to unlock `MlModelArtifact` deployment (`assertModelDeployable`).
- **Gap 3 → Gap 2 & Gap 4:** Remote ESP32 field units and live Twilio webhooks/HTTPS APIs require the public TLS endpoint (`Caddyfile` + `mosquitto` TLS `8883` + `REDIS_URL` rate limiter).
- **Gap 4 → Farmer Loop:** Live Twilio closes the alert loop from `readingPipeline.js` / `Alert`; validated SHC OCR populates `Farm` baseline soil nutrients cleanly.

---

## 7. Timeline Estimate & Critical Path (`4 Weeks` Total)

```
Week 1: [Gap 1] Export & email ICAR-CSSRI Bharuch + AAU/JAU | [Gap 2] Order BOM | [Gap 3] Provision VPS + DNS | [Gap 4] Twilio WhatsApp Sandbox + DLT application
Week 2: [Gap 1] Agronomist walkthrough & apply-agronomist-reviews.mjs | [Gap 2] Bench HIL safety matrix | [Gap 3] Docker + TLS + remote smoke-test.mjs | [Gap 4] Collect 20+ consented SHCs
Week 3: [Gap 2] 14-Day Single-Borewell Pilot (Days 1–7) | [Gap 4] DLT template approval + eval-shc-ocr.mjs on 20+ real SHCs
Week 4: [Gap 2] 14-Day Pilot (Days 8–14) + pilot-analysis.mjs + ECa->ECe calibration | Final audit & COMPLETE_PROJECT_DOCUMENTATION.md sign-off update
```

- **Critical Path:** `BOM Procurement (4–10d)` → `Bench HIL Safety Tests (2d)` → `14-Day Field Pilot + Paired Lab Sampling (14d)` → `ECa->ECe Calibration & Real-Data ML Validation` (~`4 weeks` total). Gaps 1, 3, and 4 run in parallel during Weeks 1–2.
