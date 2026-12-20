# 14-Day Single-Borewell Field Pilot Runbook

Status: **PENDING** (Not yet executed on physical hardware).

## 1. Hardware & Wiring
- **Controller:** ESP32 DevKit v1 running `firmware/esp32_salinity_node/esp32_salinity_node.ino`
- **Sensors:** Industrial RS485/Modbus soil/water EC + temperature probe (with `MAX485` transceiver), optional pH & ultrasonic/pressure water-level probe.
- **Safety:** Follow `firmware/HARDWARE_SAFETY.md` (watchdog `esp_task_wdt.h`, `MAX_PUMP_ON_SECONDS = 1800`, external hardware E-stop & dry-run relay interlock).

## 2. Two-Point Probe Calibration
1. Rinse probe in distilled water and blot dry.
2. Immerse in **1.413 mS/cm** (`1.413 dS/m`) KCl standard at 25°C; record raw sensor reading.
3. Rinse, dry, and immerse in **12.88 mS/cm** (`12.88 dS/m`) KCl standard at 25°C; record raw reading.
4. Log calibration via `POST /api/iot/devices/:deviceId/calibrations`.

## 3. 14-Day Paired Lab Sampling Schedule
- Collect **10–14 paired samples** (at least 1 per day across irrigation & dry-down cycles) in clean 500 mL bottles / soil bags.
- Send to an accredited soil/water lab (e.g., Gujarat Agricultural University / ICAR-CSSRI protocol) for saturated-paste `ECe` (`dS/m`), `pH`, `SAR`, and `RSC`.
- Import lab results using `docs/templates/lab_samples_template.csv` via Farm Detail -> Lab Samples CSV Import.

## 4. Pilot Analysis
```bash
node server/scripts/pilot-analysis.mjs --farm-id <farmId>
```
*(Requires >= 10 paired sensor/lab points within +/-24h; prints `insufficient pairs` otherwise.)*
