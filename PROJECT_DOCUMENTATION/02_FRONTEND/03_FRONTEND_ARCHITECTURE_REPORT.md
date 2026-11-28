# 03 – FRONTEND ARCHITECTURE REPORT

**Audit Date:** 2026-11-28  
**Scope:** Architecture of `client/src/` (React 18 + Vite SPA).

---

## 1. Stack & Build Configuration
- **Framework:** React `18.3.1` with `react-router-dom` `6.26.2` (`BrowserRouter`).
- **Build Tool:** Vite `5.4.21` (`client/vite.config.js`), proxying `/api` and `/socket.io` (WebSocket) to `http://localhost:5000`. Production bundle builds to `client/dist/` in ~3.15s (**VERIFIED**).
- **Styling:** Tailwind CSS `3.4.11` + custom CSS variables in `client/src/index.css` supporting dark/light themes (`data-theme`).
- **State & Data Fetching:** `@tanstack/react-query` `5.56.2` for server state (`useFarms`, `useFarm`, `useFarmReadings`, `useAgentRuns`, `useCreateFarm` in `client/src/hooks/useFarm.js`) + Socket.IO invalidation/refetch.
- **API Layer (`client/src/lib/api.js`):** Centralized `fetch('/api/...')` client with `withFallback()` returning static `DEMO_FARMS` / `DEMO_READINGS` (`client/src/lib/demoData.js`) when backend is unreachable.
- **Real-Time (`client/src/lib/socket.js`, `useActivityTimeline.js`):** Auto-connecting `socket.io-client` listening to `reading:received`, `risk:assessed`, `orchestrator:started`, `agent:started`, `agent:completed`, `agent:failed`, `alert:created`, `orchestrator:completed`.
- **Charts & Maps:** `recharts` (`SalinityCharts.jsx`) and `leaflet` (`LeafletRiskMap.jsx`) + `@vis.gl/react-google-maps` (`GoogleRiskMap.jsx`).
- **Error Handling:** `ErrorBoundary` class component wrapping the app and each route in `App.jsx`.

**Related Reports:** [04_FRONTEND_PAGES_AND_ROUTES_REPORT.md](./04_FRONTEND_PAGES_AND_ROUTES_REPORT.md), [05_FRONTEND_COMPONENTS_REPORT.md](./05_FRONTEND_COMPONENTS_REPORT.md)
