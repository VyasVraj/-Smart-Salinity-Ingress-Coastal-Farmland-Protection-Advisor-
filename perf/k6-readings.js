import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '30s', target: Number(__ENV.K6_VUS || 10) },
    { duration: '1m', target: Number(__ENV.K6_VUS || 10) },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<500'],
  },
}

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000'
const DEVICE_KEY = __ENV.DEVICE_KEY || 'replace-with-device-key'
const DEVICE_ID = __ENV.DEVICE_ID || 'sim-bhavnagar-01'

export default function () {
  const health = http.get(`${BASE_URL}/api/health`)
  check(health, { 'health 200': (r) => r.status === 200 })

  const payload = JSON.stringify({
    deviceId: DEVICE_ID,
    soilEC: 3.4,
    groundwaterEC: 2.1,
    tds: 1344,
    soilPH: 7.4,
    moisture: 42,
    waterLevel: 3.5,
  })
  const res = http.post(`${BASE_URL}/api/iot/telemetry`, payload, {
    headers: { 'Content-Type': 'application/json', 'x-device-key': DEVICE_KEY },
  })
  check(res, { 'telemetry 200/201': (r) => r.status === 200 || r.status === 201 })
  sleep(1)
}
