# 25 – RISK FORMULAS AND THRESHOLDS DICTIONARY

**Audit Date:** 2026-11-28  
**Source:** `server/src/engine/riskEngine.js`

---

| Parameter | Unit | LOW (`0–25`) | MEDIUM (`25–50`) | HIGH (`50–75`) | CRITICAL (`75–100`) | Weight |
|---|---|---|---|---|---|---|
| `soilEC` | `dS/m` | `<= 2.0` | `2.0 – 4.0` | `4.0 – 8.0` | `> 8.0` | `0.45` |
| `groundwaterEC` | `dS/m` | `<= 1.5` | `1.5 – 3.0` | `3.0 – 6.0` | `> 6.0` | `0.35` |
| `tds` | `ppm` | `<= 1000` | `1000 – 2000` | `2000 – 4000` | `> 4000` | `0.20` |
| `soilPH` | `pH` | Optimal: `5.5 – 7.5` | — | — | — | Qualitative |

**Piecewise Linear Sub-Score (`calcECScore(v, type)`):**
- `v <= LOW`: `round((v / LOW) * 25)`
- `v <= MEDIUM`: `round(25 + ((v - LOW) / (MEDIUM - LOW)) * 25)`
- `v <= HIGH`: `round(50 + ((v - MEDIUM) / (HIGH - MEDIUM)) * 25)`
- `v > HIGH`: `min(100, round(75 + ((v - HIGH) / HIGH) * 25))`
