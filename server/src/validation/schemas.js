import { z } from 'zod'

export const ReadingSource = {
  MANUAL: 'MANUAL',
  SENSOR: 'SENSOR',
  SIMULATOR: 'SIMULATOR',
}

export const readingSchema = z.object({
  farmId: z.string().min(1, 'farmId is required'),
  deviceId: z.string().min(1).max(64).optional(),
  soilEC: z.number().min(0, 'soilEC must be >= 0').max(50, 'soilEC too high (max 50 dS/m)'),
  groundwaterEC: z.number().min(0, 'groundwaterEC must be >= 0').max(50, 'groundwaterEC too high'),
  tds: z.number().min(0, 'tds must be >= 0').max(50000, 'tds too high (max 50000 ppm)'),
  soilPH: z.number().min(3, 'soilPH must be >= 3').max(11, 'soilPH must be <= 11'),
  moisture: z.number().min(0, 'moisture must be >= 0%').max(100, 'moisture must be <= 100%'),
  waterLevel: z.number().min(0, 'waterLevel must be >= 0').max(50, 'waterLevel too high'),
  source: z.enum(['MANUAL', 'SENSOR', 'SIMULATOR']).default('MANUAL'),
  qualityStatus: z.enum(['VALID', 'SUSPECT', 'INVALID', 'UNCALIBRATED', 'STALE', 'DUPLICATE']).optional(),
  validationFlags: z.array(z.string()).optional(),
  batteryLevel: z.number().min(0).max(100).optional(),
  signalRssi: z.number().min(-150).max(0).optional(),
  language: z.enum(['en', 'hi', 'gu']).optional(),
  timestamp: z.string().optional(),
})

export const farmSchema = z.object({
  farmName: z.string().min(1).max(120),
  farmerName: z.string().min(1).max(120),
  district: z.string().min(1).max(80),
  location: z.string().min(1).max(160),
  landArea: z.number().positive(),
  currentCrop: z.string().min(1).max(80),
  soilType: z.string().min(1).max(80),
  irrigationSource: z.string().min(1).max(80),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  userId: z.string().optional(),
})

export const chatSchema = z.object({
  farmId: z.string().min(1),
  question: z.string().min(1).max(1000),
  language: z.enum(['en', 'hi', 'gu']).default('en'),
})

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  preferredLanguage: z.enum(['en', 'hi', 'gu']).default('en'),
  consent: z.literal(true, { errorMap: () => ({ message: 'Privacy consent must be accepted' }) }),
  consentVersion: z.string().max(40).default('2026-12-20-draft'),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const iotDeviceSchema = z.object({
  deviceId: z.string().min(3).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  farmId: z.string().min(1),
  name: z.string().min(1).max(100),
  sensorType: z.string().min(1).max(60).default('SOIL_GW_EC_TDS'),
  calibrationMeta: z.string().max(500).optional(),
})

export const iotTelemetrySchema = z.object({
  deviceId: z.string().min(3).max(64),
  timestamp: z.string().optional(),
  soilEC: z.number().min(0).max(50),
  groundwaterEC: z.number().min(0).max(50),
  tds: z.number().min(0).max(50000),
  soilPH: z.number().min(3).max(11).default(7.0),
  moisture: z.number().min(0).max(100).default(40),
  waterLevel: z.number().min(0).max(50).default(5),
  batteryLevel: z.number().min(0).max(100).optional(),
  signalRssi: z.number().min(-150).max(0).optional(),
})
