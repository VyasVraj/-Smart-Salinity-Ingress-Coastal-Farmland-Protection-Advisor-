# Salinity Shield AI — Hardware Procurement Proposal & 14-Day Pilot Plan

> **Status:** **PROPOSAL ONLY — DO NOT PURCHASE WITHOUT EXPLICIT AUTHORIZATION**  
> **Scope:** Single-borewell 14-day pilot (`docs/PILOT_RUNBOOK.md`) + hardware safety interlock compliance (`firmware/HARDWARE_SAFETY.md`)  
> **Prepared:** `2026-12-22`

---

## 1. Summary of 14-Day Pilot Requirements (`docs/PILOT_RUNBOOK.md`)
- **Controller:** 1× ESP32 DevKit v1 running `firmware/esp32_salinity_node/esp32_salinity_node.ino` (`TEMPLATE — NOT HIL TESTED`).
- **Sensors:** Industrial RS485/Modbus waterproof soil/water EC + temperature probe (with `MAX485` transceiver), optional pH & water-level probe.
- **Two-Point Probe Calibration:**
  1. Rinse probe in distilled water and blot dry.
  2. Calibrate at **1.413 mS/cm** (`1.413 dS/m`) KCl standard (25 °C) and **12.88 mS/cm** (`12.88 dS/m`) KCl standard (25 °C).
  3. Record calibration via `POST /api/iot/devices/:deviceId/calibrations`.
- **Paired Lab Sampling (`10–14` samples):** Collect ≥ 1 paired soil/water sample per day across irrigation & dry-down cycles (`docs/templates/lab_samples_template.csv`), analyze via GAU / ICAR-CSSRI saturated-paste `ECe`, `pH`, `SAR`, `RSC`, import CSV via Farm Detail, and run `node server/scripts/pilot-analysis.mjs --farm-id <farmId>`.

---

## 2. Summary of Mandatory Hardware Safety Interlocks (`firmware/HARDWARE_SAFETY.md`)
1. **Hardwired Sump Float Switch:** Wired in series with `SSD_SUMP_RELAY_PIN` contactor coil to prevent dry-run/overflow regardless of ESP32 state.
2. **Pump Dry-Run & Overload Relay:** Hardware current-sensing / thermal overload relay on borewell starter in addition to software `FLOW_METER_PIN` 15 s cut-off (`DRY_RUN_FAILSAFE_MS`).
3. **Independent Hardware Timer & `HAND-OFF-AUTO` Selector:** Physical 3-position selector and independent run-timer relay capping continuous pump runtime (`<= 1800 s`, matching `MAX_PUMP_ON_SECONDS`).
4. **Fused Power & Surge Protection:** DC fuse on 12V/24V solenoid rail, flyback diodes across inductive coils, and MOV/TVS surge arrestors on RS485 & mains lines.
5. **Hardware Watchdog (`esp_task_wdt`):** 30-second watchdog resets hung ESP32, defaulting relay pins to safe de-energized `LOW` state on boot.

---

## 3. Bill of Materials (BOM), Estimated Cost, Vendors & Lead Time

| # | Item | Qty | Specification | Suggested Vendors (India / Global) | Est. Cost (INR) | Est. Cost (USD) | Lead Time |
|---|---|---:|---|---|---:|---:|---|
| 1 | **ESP32 Development Board** | 1 | ESP32-WROOM-32 DevKit v1 (38-pin, USB-C/Micro-USB, Wi-Fi/BLE) | Robu.in, Evelta, ElectronicsComp, Mouser | ₹450 – ₹650 | \$6 – \$8 | 2–4 days |
| 2 | **Waterproof EC/TDS Probe + Converter** | 1 | Industrial RS485/Modbus waterproof EC/TDS + temp probe (0–20 mS/cm) + `MAX485` TTL-to-RS485 module (or Gravity TDS/EC v1.0 ADC for bench test) | DFRobot, Robu.in, IndiaMART (industrial RS485 soil/water EC) | ₹2,800 – ₹6,500 | \$34 – \$78 | 4–10 days |
| 3 | **pH Probe (Optional Expansion)** | 1 | Analog/RS485 waterproof pH electrode + BNC signal board (0–14 pH) | DFRobot / Robu.in | ₹1,600 – ₹2,500 | \$19 – \$30 | 3–7 days |
| 4 | **Relay Module & Safety Contactor** | 1 | 4-channel 5V opto-isolated relay module + 1N4007 flyback diodes + 230V AC contactor/overload relay | Robu.in, local electrical distributor (L&T / Schneider) | ₹900 – ₹2,200 | \$11 – \$26 | 2–5 days |
| 5 | **Prototyping & Waterproof Enclosure** | 1 set | Breadboard, M-M/M-F jumper wires, IP65 ABS junction box, cable glands, 5V/12V PSU | Robu.in, Amazon.in, local hardware store | ₹800 – ₹1,400 | \$10 – \$17 | 2–4 days |
| 6 | **KCl Calibration Standards & Distilled Water** | 1 set | `1.413 mS/cm` and `12.88 mS/cm` KCl buffer bottles + distilled rinse water | Hanna Instruments India, Labochema, Amazon.in | ₹600 – ₹1,000 | \$7 – \$12 | 3–5 days |
| **Total** | **Bench + Single-Borewell Pilot Kit** | — | *(Excluding optional pH probe: ₹5,550 – ₹11,750 / \$68 – \$141)* | — | **₹7,150 – ₹14,250** | **\$87 – \$171** | **4–10 days** |

---

## 4. 14-Day Pilot Execution Schedule

| Day | Phase | Daily Checkpoints & Acceptance Criteria |
|---|---|---|
| **Day 1** | Bench Assembly & HIL Safety | Wire ESP32 + `MAX485` + relay + flyback diodes + `HAND-OFF-AUTO` switch; verify `esp_task_wdt` reboot defaults relays `LOW`; run `POST /api/iot/devices` key provisioning. |
| **Day 2** | Two-Point Calibration | Perform 1.413 & 12.88 mS/cm KCl calibration (`25 °C`); log via `POST /api/iot/devices/:deviceId/calibrations`; verify telemetry reaches `POST /api/iot/telemetry` and MQTT broker. |
| **Day 3** | Field Installation & Baseline | Mount IP65 enclosure at pilot borewell/root zone (Bhavnagar/Jamnagar/Kutch); collect Lab Sample #1; verify `SensorMaintenanceAlert` is clear. |
| **Days 4–7** | Irrigation Cycle Monitoring | Collect paired lab samples #2–#5 daily (`lab_samples_template.csv`); verify `readingPipeline.js` anti-false-trigger, `riskEngine.js` scoring, and `Alert` / Socket.IO delivery. |
| **Days 8–10** | Dry-Down & Alert Validation | Collect paired lab samples #6–#8; validate `ADVISORY_ONLY` / `APPROVE_TO_ACT` notifications (EN/HI/GU) and `5 km` plume checks if neighbor node active. |
| **Days 11–13** | Calibration Drift & Farmer UX | Collect paired lab samples #9–#11; re-check probe against 1.413 mS/cm standard; collect farmer usability feedback on EN/HI/GU chat & advisories. |
| **Day 14** | Pilot Analysis & Sign-Off | Import all lab CSV rows; run `node server/scripts/pilot-analysis.mjs --farm-id <farmId>`; review `ECa -> ECe` regression fit (`R²`, MAE) and present findings to agronomist. |
