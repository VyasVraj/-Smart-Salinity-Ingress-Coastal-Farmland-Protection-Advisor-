# Security Upgrade Plan (`npm audit` & Major-Version Roadmap)

Generated `2026-12-20`.

## 1. Current `npm audit --omit=dev` Snapshot
- **Root (`package.json`):** `0` production vulnerabilities.
- **Server (`server/package.json`):** `3` high production vulnerabilities (requires breaking major upgrades evaluated below).
- **Client (`client/package.json`):** `2` production vulnerabilities (`1` moderate, `1` high).

## 2. Proposed Major-Version Upgrade Schedule & Checklists

| Package | Current | Target | Proposed Target Date | Breaking-Change Checklist |
|---|---|---|---|---|
| `fastify` + `@fastify/cors` | `^4.28.1` / `^9.0.1` | `5.x` / `10.x` | `2027-01-15` | Verify Fastify 5 plugin registration signatures, async `onRequest`/`onSend` hooks, `@fastify/swagger` v9 compatibility, and all `77` routes + Socket.IO attachment. |
| `zod` | `^3.23.8` | `4.x` | `2027-01-22` | Re-test `server/src/validation/schemas.js`, `AGENT_OUTPUT_SCHEMAS` in `aiService.js`, `zod-to-json-schema` compatibility, and error `.issues` shape. |
| `react-router-dom` | `^6.26.2` | `7.x` | `2027-02-01` | Verify `<BrowserRouter>`, `<Routes>`, `<Navigate>`, `useNavigate`, `useLocation`, and `React.lazy` route splits. |
| `vite` + `vite-plugin-pwa` | `^5.4.5` / `^2.0.0` | `6.x` / `7.x` | `2027-02-10` | Verify Tailwind/PostCSS build, `vite-plugin-pwa` service worker generation, dev proxy, and `client/e2e/smoke.spec.mjs`. |

## 3. Rollback Note
Each major upgrade must be performed in an isolated branch with `npm run test:all` and `cd client && npm run build` passing before merge. If a regression occurs in production, revert the upgrade commit (`git revert <sha>`), restore `package-lock.json`, and re-run `npm ci`.

## 4. JWT Migration Note (`jose` HS256)
In Phase 1 (`2026-12-20`), JWT signing/verification migrated from custom HMAC code to `jose` (`HS256` with `iss` and `aud` validation) and `RefreshToken` rotation with family reuse detection. Existing pre-migration session cookies become invalid on deploy and require users to sign in again.
