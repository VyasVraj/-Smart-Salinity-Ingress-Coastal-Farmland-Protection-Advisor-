# ESP32 Salinity Node Firmware Template

> **Status:** TEMPLATE ONLY — Physical hardware has NOT been connected or field-tested yet.

## Before Flashing
1. Register your device in the **IoT Devices** page (`/iot-devices`) to obtain `DEVICE_ID`, `FARM_ID`, and the one-time `DEVICE_API_KEY`.
2. Replace the placeholder sensor polling in `esp32_salinity_node.ino` with the exact RS485/Modbus register addresses and baud rate from your sensor probe datasheet.
3. Calibrate EC probes using 1.413 mS/cm and 12.88 mS/cm KCl reference solutions (and pH 4.01/7.00/10.01 buffers for pH probes) and record the calibration in `/iot-devices`.
4. Use `115200` baud in Arduino Serial Monitor to verify `[HTTP] POST ... -> 201`.
