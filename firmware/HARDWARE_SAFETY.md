# Hardware Safety & Interlock Requirements (TEMPLATE — NOT HIL TESTED)

> **CRITICAL NOTICE:** The ESP32 firmware (`esp32_salinity_node.ino`) is a **TEMPLATE — NOT HIL TESTED**. Software interlocks inside `actionPolicyEngine.js` or the ESP32 sketch are **NOT** a substitute for physical electrical and hydraulic safety devices.

## Mandatory Physical Interlocks Before Any Field Actuation
1. **Sump Float Switch (Hardwired):** A physical float switch wired in series with the `SSD_SUMP_RELAY_PIN` contactor coil to prevent dry-running and overflow regardless of microcontroller state.
2. **Pump Dry-Run & Overload Protection:** Hardware current-sensing relay / thermal overload relay on the borewell motor starter in addition to the software `FLOW_METER_PIN` 15-second cut-off (`DRY_RUN_FAILSAFE_MS`).
3. **Independent Hardware Timer & Manual Override Contactor:** A physical 3-position selector (`HAND - OFF - AUTO`) and independent mechanical/electronic run-timer relay capping continuous pump runtime (`<= 1800 s`, matching `MAX_PUMP_ON_SECONDS`).
4. **Fused Power Supply & Surge Protection:** DC fuse on 12V/24V solenoid rail, flyback diodes across all inductive relay/solenoid coils, and MOV/TVS surge arrestors on RS485 and mains lines.
5. **Hardware Watchdog:** `esp_task_wdt` (30-second timeout) resets a hung ESP32, defaulting relay pins to safe de-energized state (`LOW` on boot).
