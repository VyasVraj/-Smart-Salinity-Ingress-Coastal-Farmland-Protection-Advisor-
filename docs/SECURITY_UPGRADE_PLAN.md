# Security Upgrade Plan (`npm audit` & Major-Version Roadmap)

Generated `2026-12-20`; updated `2026-12-21` with saved audit outputs in `docs/results/npm-audit-2026-12-21/`.

## 1. `npm audit --omit=dev` Snapshot (Before vs Current)
- **Root (`package.json`):** `0` -> `0` production vulnerabilities.
- **Server (`server/package.json`):** `3 high` (`2026-12-20`) -> `7` (`3` moderate, `4` high, `0` critical) (`2026-12-21`):
  - `@fastify/static` (`<=10.1.1`, high) via `@fastify/swagger-ui` (`<=6.1.0`) — fix requires `@fastify/swagger-ui@6.1.5` (major). **Mitigation applied:** `@fastify/swagger` and `@fastify/swagger-ui` are now lazy-loaded via dynamic `import()` ONLY when `ENABLE_API_DOCS=true` (disabled in production by default).
  - `glob` (`<=14.0.5`, moderate) & `minimatch` (`7.0.0–11.0.7`, moderate) via `@fastify/swagger-ui` — fix requires `@fastify/swagger-ui@6.1.5` (major).
  - `fastify` (`<=5.12.4`, high) & `find-my-way` (`<=9.6.0`, high) — fix requires `fastify@5.12.10` (major).
  - `zod` (`<4.6.6`, high) — fix requires `zod@4.6.7` (major).
- **Client (`client/package.json`):** `2` (`1` moderate, `1` high) -> `2` (`1` moderate, `1` high, `0` critical) (`2026-12-21`):
  - `react-router` / `react-router-dom` — fix requires `react-router-dom@7.18.8` (major).
- **No `--force` upgrades run:** Zero non-breaking fixes exist; major upgrades are scheduled below.
- **Deprecated Package Note (`AUD-002`):** `npm view prom-client deprecated` reports `prom-client has been replaced by @prometheus-io/client`. Migrate to `@prometheus-io/client` alongside the Fastify 5 upgrade branch.

## 2. Proposed Major-Version Upgrade Schedule & Checklists

| Package | Current | Target | Proposed Target Date | Breaking-Change Checklist |
|---|---|---|---|---|
| `fastify` + `@fastify/cors` | `^4.28.1` / `^9.0.1` | `5.x` / `10.x` | `2027-01-15` | Verify Fastify 5 plugin registration signatures, async `onRequest`/`onSend` hooks, `@fastify/swagger` v9 & `@fastify/swagger-ui` v6 compatibility, `@prometheus-io/client` migration, and all `82+` routes + Socket.IO attachment. |
| `zod` | `^3.23.8` | `4.x` | `2027-01-22` | Re-test `server/src/validation/schemas.js`, `AGENT_OUTPUT_SCHEMAS` in `aiService.js`, `zod-to-json-schema` compatibility, and error `.issues` shape. |
| `react-router-dom` | `^6.26.2` | `7.x` | `2027-02-01` | Verify `<BrowserRouter>`, `<Routes>`, `<Navigate>`, `useNavigate`, `useLocation`, and `React.lazy` route splits. |
| `vite` + `vite-plugin-pwa` | `^5.4.5` / `^2.0.0` | `6.x` / `7.x` | `2027-02-10` | Verify Tailwind/PostCSS build, `vite-plugin-pwa` service worker generation, dev proxy, and `client/e2e/smoke.spec.mjs`. |

## 3. Rollback Note
Each major upgrade must be performed in an isolated branch with `npm run test:all` and `cd client && npm run build` passing before merge. If a regression occurs in production, revert the upgrade commit (`git revert <sha>`), restore `package-lock.json`, and re-run `npm ci`.

## 4. JWT Migration Note (`jose` HS256)
In Phase 1 (`2026-12-20`), JWT signing/verification migrated from custom HMAC code to `jose` (`HS256` with `iss` and `aud` validation) and `RefreshToken` rotation with family reuse detection. Existing pre-migration session cookies become invalid on deploy and require users to sign in again.
