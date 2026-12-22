# Soil Health Card (SHC) OCR Validation Report

> **Date:** `2026-12-22`  
> **Script:** `server/scripts/eval-shc-ocr.mjs`  
> **Ground Truth Template:** `docs/templates/shc_ground_truth_template.json`  
> **Status:** **Synthetic baseline executed (`0/5`); real Gujarat SHC field validation `PENDING` consented farmer cards**

---

## 1. Execution Summary
- **Command Run:**
  ```bash
  node scripts/generate-shc-samples.mjs
  node server/scripts/eval-shc-ocr.mjs --images docs/samples/shc --truth docs/samples/shc/ground_truth.json
  ```
- **Output Artifact:** `docs/results/shc-ocr-2026-12-22.json`
- **Crash / Stability:** Script executed end-to-end without crashing (`exit 0`, `tesseract.js` worker initialized & terminated cleanly).

## 2. Accuracy & Comparison to Synthetic Baseline

| Metric | Synthetic Bitmap Baseline (`2026-12-22`) | Real Gujarat SHC Cards |
|---|---|---|
| Total Cards Evaluated | `5` (`shc_sample_1.png` – `shc_sample_5.png`) | `0` *(no consented real farmer cards collected yet)* |
| Exact Match Rate | `0%` (`0/5`) | `PENDING` |
| `soilEC` Extraction Accuracy | `0%` (`0/5`, `got: null`) | `PENDING` |
| `soilPH` Extraction Accuracy | `0%` (`0/5`, `got: null`) | `PENDING` |
| `nitrogen` (`N`) Accuracy | `0%` (`0/5`, `got: null`) | `PENDING` |
| `phosphorus` (`P`) Accuracy | `0%` (`0/5`, `got: null`) | `PENDING` |
| `potassium` (`K`) Accuracy | `0%` (`0/5`, `got: null`) | `PENDING` |
| `sar` / `rsc` Accuracy | `N/A` (`null` in synthetic set) | `PENDING` |

## 3. Observed Failure Modes
1. **Pixelated 5×7 Bitmap Glyphs:** `scripts/generate-shc-samples.mjs` renders blocky 3× upscaled 5×7 dot-matrix glyphs rather than anti-aliased print/scanned typography; Tesseract LSTM fails to segment `EC:`, `PH:`, `N:`, `P:`, `K:` labels accurately, returning `null` from `parseSoilHealthCardText()`.
2. **Real-World Variance Gap:** Actual Gujarat Soil Health Cards use printed tabular layouts (often bilingual English + Gujarati `ગુજરાતી` headers, stamps, and smartphone camera lighting/skew).

## 4. Next Steps for Full Field Validation (Privacy-Compliant)
1. Collect **5–10 consented sample/anonymized Gujarat Soil Health Card photos** (scrubbing farmer phone/Aadhaar/personal identifiers before storage).
2. Populate `docs/templates/shc_ground_truth_template.json` with verified lab values (`soilEC`, `soilPH`, `sar`, `rsc`, `nitrogen`, `phosphorus`, `potassium`).
3. Re-run `node server/scripts/eval-shc-ocr.mjs --images <dir> --truth <json>` with `TESSERACT_LANGS=eng+hin+guj` and record per-field accuracy and OCR confidence.

> **Explicit Gap Statement:** Real Gujarat Soil Health Card photos are still required for full field OCR accuracy validation; the current `0/5` synthetic baseline only verifies script execution and parser stability.
