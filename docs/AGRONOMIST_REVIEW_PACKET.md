# Salinity Shield AI — Agronomist Validation Packet

> **Generated:** `2026-12-21`  
> **Source:** `POSTGRESQL_LIVE`  
> **Purpose:** Independent expert review of deterministic agronomic thresholds and formulas before any real-farm advisory deployment.

## 1. Review Status Table (`StandardsValidation`)

| Standard Key | Parameter | Status | Reviewer | Notes |
|---|---|---|---|---|
| `ECa_to_ECe_conversion` | Apparent EC (ECa) to Saturated Paste Extract (ECe) Conversion | `PENDING` | TBD | — |
| `KB-BIS-11624-2019` | Irrigation Water Quality Guidelines (ECiw, SAR, RSC, Soil Texture) | `PENDING` | TBD | — |
| `KB-ECA-ECE-CONVERSION` | Sensor Apparent EC (ECa) vs Laboratory Saturated Paste Extract (ECe) | `PENDING` | TBD | — |
| `KB-FAO-29-MAAS-HOFFMAN` | Crop Salt Tolerance Thresholds (ECt) & Yield-Loss Slopes | `PENDING` | TBD | — |
| `KB-ICAR-CSSRI-SALINE` | Reclamation of Pure Saline Soils (ECe >= 4.0 dS/m, pH < 8.5, ESP < 15) | `PENDING` | TBD | — |
| `KB-ICAR-CSSRI-SODIC` | Reclamation of Sodic & Saline-Sodic Soils (pH >= 8.5 or ESP >= 15 or RSC > 2.5) | `PENDING` | TBD | — |
| `risk_thresholds_2026` | Composite Salinity Risk Weights & Thresholds (2026) | `PENDING` | TBD | — |

## 2. Requested Reviewer Sign-Off Items
1. Confirm `BIS IS 11624:2019` classification cutoffs (`C1 <= 0.25`, `C2 <= 0.75`, `C3 <= 2.25`, `C4 > 2.25 dS/m`) and seasonal escalation rules.
2. Confirm `ICAR-CSSRI` 4-class soil separation (`NORMAL`, `SALINE`, `SODIC`, `SALINE_SODIC`) and gypsum precaution (no gypsum on purely saline soils).
3. Confirm `FAO-29` Maas-Hoffman threshold (`EC_t`) and slope (`s`) values for Gujarat Cotton, Groundnut, Bajra, Wheat, Rice, and Barley.
4. Confirm whether the `+10` shallow water-table (`<= 1.5 m`) and `+5` fine-texture risk-score penalties reflect coastal Gujarat extension guidance.
5. Approve paired lab-sample collection protocol (`docs/templates/lab_samples_template.csv`, minimum 10 ECe/ECa pairs for site calibration).

## 3. Exporting & Recording Expert Sign-Off in the Platform
Export the current rows in JSON or CSV:
- `GET /api/validation/export?format=json` or `GET /api/validation/export?format=csv`
- CLI: `node server/scripts/export-agronomist-validation.mjs [--csv] [--apply <reviewed.json>]`

Authenticated `AGRONOMIST` or `ADMIN` users can record review status via:
```http
PUT /api/validation/:id
Content-Type: application/json

{ "status": "APPROVED", "reviewerName": "Dr. Name", "reviewerOrg": "Organization", "notes": "..." }
```
