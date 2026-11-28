# 45 – COMPLETE BUG TRACKER AND RESOLUTION REPORT

**Audit Date:** 2026-11-28  

---

| Bug ID | Summary | Root Cause | Resolution | Status |
|---|---|---|---|---|
| `BUG-001` | Analytics LLM calls failed JSON parse | Called `callGranite()` on plain-text prompts | Switched to `generateChatAI()` | **VERIFIED** |
| `BUG-002` | `FarmerAlertAgent` truncated `hi`/`gu` at 400 tokens | `max_new_tokens: 400` + English fallback | Raised to `900`, localized `hi`/`gu` fallbacks, passed `language` | **VERIFIED** (`gu` live **PARTIAL**) |
| `BUG-003` | Pipeline fetched 10 oldest readings | `orderBy: { timestamp: 'asc' }, take: 10` | Query `desc` + `.reverse()` | **VERIFIED** |
| `BUG-004` | Duplicate Socket.IO events | Emitted to room + global | Single `io.emit()` broadcast | **VERIFIED** |
| `BUG-005` | `Dashboard.jsx` called `api.health.granite` & `api.analytics.health` | Refactor mismatch with `api.js` | Fixed to `aiHealth` & `healthSummary` | **VERIFIED** |
| `BUG-006` | UTF-8 mojibake in `FarmDetail.jsx` | Double-encoded UTF-8 save | Replaced with clean Unicode | **VERIFIED** |
| `BUG-007` | Mobile overflow & 2px chat on `/advisory` | Fixed inline CSS grids | Responsive Tailwind grids + `overflowX: 'auto'` | **VERIFIED** (`375x812`) |
| `BUG-008` | Missing `DELETE /api/farms/:id` | Route unimplemented | Added `DELETE` + `canAccessFarm` + `404` | **VERIFIED** |
| `BUG-009` | `PUT /api/farms/:id` returned 500 on missing ID | Unhandled Prisma `P2025` | Caught `P2025` -> HTTP `404` | **VERIFIED** |
| `BUG-010` | `HEALTH_SUMMARY` card empty | `AdvisoryCard` lacked fields | Added `HEALTH_SUMMARY` rendering | **VERIFIED** |
| `BUG-011` | `CoastalFarmlandHealthAgent` stuck `RUNNING` on error | Missing `catch` DB update | Updates `AgentRun` to `FAILED` | **VERIFIED** |
| `BUG-012` | Alert Center `RESOLVED` filter always empty | `GET /api/farms` only returned `ACTIVE` | Added `GET /api/alerts` + wired UI | **VERIFIED** |
| `BUG-013` | Suggested questions & `⌘K` didn't trigger chat | `AIChatAdvisor` didn't listen | Added event listener + `externalQuestion` prop | **VERIFIED** |
| `BUG-014` | `ForecastEngine` inflated `readingsPerDay` on bursts | `daySpan = Math.max(1, ...)` | Capped `readingsPerDay` when `rawDaySpan < 1` | **VERIFIED** |
| `BUG-015` | `RiskExplainer` sum didn't match `riskScore` | Added trend/pH numeric points | Marked qualitative (`contribution: 0`) | **VERIFIED** |
| `BUG-016` | `GET /api/farms/:id/readings` returned oldest | `orderBy: { timestamp: 'asc' }` | Query `desc` + `.reverse()` | **VERIFIED** |
| `BUG-017` | Missing auth, RBAC, rate limits, CVEs | Unauthenticated routes & old deps | Auth/RBAC/Socket.IO auth/rate-limits added; `npm audit fix` reduced CVEs | **PARTIAL** |
| `BUG-018` | Unrounded floats & CSS `@import` warning | Raw float & `@import` order | `toFixed(1)` moisture; `@import` at line 1 | **VERIFIED** |
