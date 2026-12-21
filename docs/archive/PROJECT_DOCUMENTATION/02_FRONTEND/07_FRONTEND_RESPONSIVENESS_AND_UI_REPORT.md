# 07 – FRONTEND RESPONSIVENESS AND UI REPORT

**Audit Date:** 2026-11-28  
**Scope:** Desktop & mobile layout verification, UTF-8 encoding, CSS build health.

---

## Findings & Verification
- **Production Build:** `cd client && npm run build` succeeded in `3.15s` with **0 CSS warnings** (`@import` moved to line 1 of `client/src/index.css`; `BUG-018` resolved). Bundle size: `1,039.37 kB` JS (`288.54 kB` gzip) — code-splitting with `React.lazy` is not yet implemented.
- **UTF-8 Encoding (`BUG-006`):** All double-encoded mojibake in `FarmDetail.jsx` was replaced with clean UTF-8 characters (`·`, `—`, `…`, `✓`, emojis), verified in headless browser.
- **Mobile Responsiveness (`BUG-007`):**
  - `AIAdvisoryPage.jsx` uses `grid-cols-1 lg:grid-cols-[1fr_300px]` (`min-w-0` on chat card). Verified at `375x812`: chat area renders at `322x440px` (`main` width `371.3px`), no horizontal overflow.
  - `LiveMonitoring.jsx` uses `grid-cols-2 md:grid-cols-4`.
  - `FarmsList.jsx` table wrapper uses `overflowX: 'auto'`.
  - `Dashboard` (`/`) at `375x812`: stacks cleanly (`main` width `371.3px`), 0 console errors (**VERIFIED**).
- **Remaining Minor UI Notes:** Viewports `320px`, `360px`, `390px`, `430px` were not individually screenshotted (only `375x812` and desktop were browser-tested); Leaflet `+` zoom control on `/` can sit near the `"LIVE RISK MAP"` badge on narrow screens.
