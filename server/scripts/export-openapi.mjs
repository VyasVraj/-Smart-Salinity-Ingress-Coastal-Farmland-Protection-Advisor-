import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Fastify from 'fastify'
import dotenv from 'dotenv'

dotenv.config()

import { registerOpenApi } from '../src/observability/openapi.js'
import { authRoutes } from '../src/routes/auth.routes.js'
import { farmRoutes } from '../src/routes/farm.routes.js'
import { readingRoutes } from '../src/routes/reading.routes.js'
import { chatRoutes } from '../src/routes/chat.routes.js'
import { analyticsRoutes } from '../src/routes/analytics.routes.js'
import { iotRoutes } from '../src/routes/iot.routes.js'
import { demoRoutes } from '../src/routes/demo.routes.js'
import { automationRoutes } from '../src/routes/automation.routes.js'
import { v2Routes } from '../src/routes/v2.routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(__dirname, '../../docs/openapi.json')

const app = Fastify({ logger: false })
await registerOpenApi(app, { enableUi: false })

await app.register(authRoutes)
await app.register(farmRoutes)
await app.register(readingRoutes)
await app.register(chatRoutes)
await app.register(analyticsRoutes)
await app.register(iotRoutes)
await app.register(demoRoutes)
await app.register(automationRoutes)
await app.register(v2Routes)

app.get('/api/health', async () => ({ status: 'ok', time: new Date().toISOString() }))
app.get('/api/ai/health', async () => ({ ok: true }))
app.get('/api/ai/test', async () => ({ success: true }))
app.get('/api/metrics', async () => '')

await app.ready()
const spec = app.swagger()
fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(spec, null, 2), 'utf8')

const pathCount = Object.keys(spec.paths || {}).length
let opCount = 0
for (const p of Object.values(spec.paths || {})) opCount += Object.keys(p).length
console.log(`Exported OpenAPI spec to ${outPath} (${pathCount} paths, ${opCount} operations)`)
process.exit(0)
