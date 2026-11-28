# API DOCUMENTATION — SALINITY SHIELD AI

Base URL: `http://localhost:5000` (proxied at `/api` by Vite/Nginx).

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & AI provider readiness |
| `GET` | `/api/ai/health` | Public | Detailed AI provider & installed models |
| `GET` | `/api/ai/test` | Rate-limited | Live AI connectivity test |
| `POST` | `/api/auth/register` | Rate-limited | Register user (`scrypt` + JWT cookie/token) |
| `POST` | `/api/auth/login` | Rate-limited | Login & receive JWT |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Required | Current authenticated user |
| `GET` | `/api/farms` | Optional/Auth | List farms with latest reading/risk/active alerts |
| `GET` | `/api/farms/:id` | Optional/Owner | Single farm detail |
| `POST` | `/api/farms` | Optional/Auth | Create farm (+ optional `initialReading`) |
| `PUT` | `/api/farms/:id` | Optional/Owner | Update farm (`404` if missing, `403` if unauthorized) |
| `DELETE` | `/api/farms/:id` | Optional/Owner | Delete farm & cascade (`404` if missing, `403` if unauthorized) |
| `GET` | `/api/farms/:id/readings` | Optional/Owner | Latest `limit` readings in chronological order |
| `GET` | `/api/farms/:id/health-summary` | Optional/Owner | Latest `HEALTH_SUMMARY` advisory |
| `GET` | `/api/farms/:id/advisories` | Optional/Owner | Farm advisories |
| `GET` | `/api/farms/:id/alerts` | Optional/Owner | Farm alerts |
| `GET` | `/api/alerts` | Optional/Auth | All alerts across farms (`?farmId=&status=ACTIVE|RESOLVED|all`) |
| `PUT` | `/api/alerts/:id/resolve` | Optional/Auth | Mark alert `RESOLVED` |
| `GET` | `/api/farms/:id/agent-runs` | Optional/Owner | Agent execution history |
| `POST` | `/api/readings` | Optional/Auth | Ingest reading & trigger pipeline |
| `POST` | `/api/chat` | Optional/Owner | Multi-turn contextual AI chat (`en`, `hi`, `gu`) |
| `GET` | `/api/chat/:farmId/history` | Optional/Owner | Retrieve persisted chat history |
| `DELETE` | `/api/chat/:farmId/history` | Optional/Owner | Clear conversation history |
| `GET` | `/api/farms/:id/risk/explanation` | Optional/Owner | Deterministic breakdown + AI prose |
| `GET` | `/api/farms/:id/forecast` | Optional/Owner | Linear regression forecast (7/30/90d) |
| `GET` | `/api/farms/:id/decision-trace` | Optional/Owner | Unified reading/risk/agent timeline |
| `POST` | `/api/farms/:id/what-if` | Optional/Owner | Deterministic what-if simulation + AI prose |
| `GET` | `/api/map/risk` | Public | Geospatial farm risk summary |
| `GET` | `/api/iot/status` | Public | MQTT & telemetry endpoint status |
| `POST` | `/api/iot/devices` | Optional/Auth | Register IoT device (returns one-time `apiKey`) |
| `POST` | `/api/iot/telemetry` | `x-device-key` | Ingest authenticated sensor telemetry |
| `PUT` | `/api/iot/devices/:deviceId/revoke` | Optional/Auth | Revoke device API key |
