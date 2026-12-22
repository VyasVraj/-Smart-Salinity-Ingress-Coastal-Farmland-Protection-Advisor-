# Performance & Load Testing (`perf/k6-readings.js`)

Status: **DONE (Single local machine baseline — NOT production sizing)**.

## How to Run
```bash
k6 run --vus 5 --duration 15s -e BASE_URL=http://localhost:5000 -e DEVICE_ID=<deviceId> -e DEVICE_KEY=<key> -e K6_VUS=5 perf/k6-readings.js
```

## Recorded Results

| Date | VUs | Duration | Req/s | Avg | Med | p90 | p95 | Max | Error Rate | Checks | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `2026-12-22` | `5` | `15s` | `9.86/s` | `6.63ms` | `5.63ms` | `15.28ms` | `16.79ms` | `20.26ms` | `0.00%` (`0/150`) | `100.00%` (`150/150`) | **PASS** *(single local machine, Windows X64, Node v24.18.0, 15.6 GB RAM — not production sizing)* |

- **Evidence:** [k6-2026-12-22.txt](./results/k6-2026-12-22.txt), [k6-summary-2026-12-22.json](./results/k6-summary-2026-12-22.json)
- **Endpoints hit:** `GET /api/health` (`200`), `POST /api/iot/telemetry` (`200/201`) with a temporary virtual device key (cleaned up post-run: `74` readings + temp device removed).
