# 23 – SALINITY RISK ENGINE REPORT

**Audit Date:** 2026-11-28  
**Source:** `server/src/engine/riskEngine.js`

---

- **Design Principle:** 100% deterministic arithmetic; zero LLM involvement.
- **Composite Risk Score (`calculateRisk`):**
  - Weighted sum: `Math.round(soilScore * 0.45 + gwScore * 0.35 + tdsScore * 0.20)` (range `0–100`).
  - `scoreToLevel`: `< 25` `LOW`, `< 50` `MEDIUM`, `< 75` `HIGH`, `>= 75` `CRITICAL`.
- **Trend Detection (`calcTrend`):** Compares `(current.soilEC + current.groundwaterEC) / 2` against `history[0]` (oldest of the latest 10 readings):
  - `>= +20%`: `RAPIDLY_WORSENING`
  - `>= +5%`: `WORSENING`
  - `<= -5%`: `IMPROVING`
  - Else: `STABLE`
- **Verification:** `server/src/tests/riskEngine.test.js` passed **14/14** (**VERIFIED**).
