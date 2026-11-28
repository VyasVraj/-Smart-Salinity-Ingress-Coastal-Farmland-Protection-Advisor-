/**
 * Salinity Shield AI — Sensor Capability & Calibration Registry
 *
 * Defines supported sensor types, measurement units, physical bounds,
 * outlier thresholds, and calibration reference standards for coastal Gujarat pilots.
 */

export const TELEMETRY_CONTRACT_VERSION = '1.0'

export const SUPPORTED_PROTOCOLS = ['HTTP', 'MQTT', 'LORAWAN', 'SIMULATOR']

export const DEVICE_TYPES = [
  { id: 'ESP32_WIFI_HTTP', label: 'ESP32 / ESP32-S3 (Wi-Fi HTTP)', protocols: ['HTTP', 'MQTT'] },
  { id: 'ESP32_LORAWAN', label: 'ESP32 + LoRaWAN Node (IN865)', protocols: ['LORAWAN', 'HTTP'] },
  { id: 'RS485_GATEWAY', label: 'Industrial RS485 / Modbus Gateway', protocols: ['MQTT', 'HTTP'] },
  { id: 'VIRTUAL_SIMULATOR', label: 'Virtual Simulator Node (Demo Only)', protocols: ['SIMULATOR'] },
]

export const SENSOR_REGISTRY = {
  soilEC: {
    id: 'soilEC',
    label: 'Soil Electrical Conductivity',
    unit: 'dS/m',
    min: 0,
    max: 50,
    outlierHigh: 25,
    methodNote: 'Apparent bulk soil EC (ECa) or saturated paste extract (ECe); not directly interchangeable without soil-texture factor.',
    calibrationStandards: ['1.413 mS/cm (1.413 dS/m) KCl', '12.88 mS/cm (12.88 dS/m) KCl'],
  },
  groundwaterEC: {
    id: 'groundwaterEC',
    label: 'Groundwater / Borewell EC',
    unit: 'dS/m',
    min: 0,
    max: 50,
    outlierHigh: 25,
    methodNote: 'Direct water electrical conductivity (ECw) compensated to 25°C.',
    calibrationStandards: ['1.413 mS/cm (1.413 dS/m) KCl', '12.88 mS/cm (12.88 dS/m) KCl'],
  },
  tds: {
    id: 'tds',
    label: 'Total Dissolved Solids',
    unit: 'ppm',
    min: 0,
    max: 50000,
    outlierHigh: 25000,
    methodNote: 'Often derived from ECw (~640 ppm per dS/m). Flag isTdsDerived=true when computed rather than gravimetric.',
    calibrationStandards: ['NaCl / 442 standard corresponding to ECw'],
  },
  soilPH: {
    id: 'soilPH',
    label: 'Soil pH',
    unit: 'pH',
    min: 3,
    max: 11,
    outlierLow: 4.0,
    outlierHigh: 9.5,
    methodNote: '1:2 or 1:5 soil-water suspension pH or in-situ solid-state probe.',
    calibrationStandards: ['pH 4.01', 'pH 7.00', 'pH 10.01 buffer solutions'],
  },
  moisture: {
    id: 'moisture',
    label: 'Volumetric Soil Moisture',
    unit: '%',
    min: 0,
    max: 100,
    methodNote: 'Dielectric/FDR volumetric water content.',
    calibrationStandards: ['Air (0%) & saturated soil reference'],
  },
  waterLevel: {
    id: 'waterLevel',
    label: 'Borewell / Piezometer Water Level',
    unit: 'm',
    min: 0,
    max: 50,
    methodNote: 'Depth to water table from ground surface (ultrasonic or pressure transducer).',
    calibrationStandards: ['Manual dip-meter zero-offset check'],
  },
}
