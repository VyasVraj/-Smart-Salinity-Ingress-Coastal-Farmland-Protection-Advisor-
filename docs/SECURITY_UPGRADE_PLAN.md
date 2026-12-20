# Salinity Shield AI — Security Dependency Upgrade Plan

Per Phase 1.5, major-version framework/validator upgrades (`fastify`, `zod`, `react-router-dom`, `vite`) are deferred to avoid breaking changes during the hardening pass. Below is the planned upgrade roadmap for production advisories.

| Package | Workspace | Current Version | Target Version | Breaking Changes to Check | Target Date |
|---|---|---|---|---|---|
| `fastify` + `@fastify/cors` | `server` | `^4.28.1` / `^9.0.1` | `^5.x` / `^10.x` | Route hook signatures, `fastify.decorate` strictness, `@fastify/cors` v10 | TBD by owner |
| `zod` | `server` | `^3.23.8` | `^3.24.x+` / `^4.x` | Error formatting (`flatten()` vs `treeifyError` in v4) | TBD by owner |
| `react-router-dom` | `client` | `^6.26.2` | `^7.x` | Future flags, `Navigate` & `useNavigate` data router APIs | TBD by owner |
| `vite` + `vite-plugin-pwa` | `client` | `^5.4.5` / `^2.0.0` | `^6.x` | Rollup/Workbox plugin compatibility | TBD by owner |
