import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8')
}

function listFiles(relDir) {
  const dir = path.join(root, relDir)
  return fs.readdirSync(dir).map(name => path.join(dir, name))
}

// 1. Fastify routes
const routeFiles = listFiles('server/src/routes').filter(f => f.endsWith('.js'))
let routeCount = 0
for (const f of routeFiles) {
  const src = fs.readFileSync(f, 'utf8')
  const matches = src.match(/fastify\.(get|post|put|patch|delete)\s*\(/g)
  routeCount += matches ? matches.length : 0
}
const serverSrc = read('server/src/server.js')
const rootRoutes = serverSrc.match(/fastify\.(get|post|put|patch|delete)\s*\(/g)
routeCount += rootRoutes ? rootRoutes.length : 0

// 2. Prisma models & migrations
const schema = read('server/prisma/schema.prisma')
const modelMatches = schema.match(/^model\s+\w+\s*\{/gm)
const prismaModels = modelMatches ? modelMatches.length : 0

const migrationsDir = path.join(root, 'server/prisma/migrations')
const prismaMigrations = fs.readdirSync(migrationsDir).filter(name =>
  fs.statSync(path.join(migrationsDir, name)).isDirectory()
).length

// 3. AI agents
const agentFiles = listFiles('server/src/ai/agents').filter(f => f.endsWith('.js'))

// 4. Socket.IO events (unique emitted event names in server/src)
function walkJs(dir) {
  let out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out = out.concat(walkJs(full))
    else if (entry.name.endsWith('.js')) out.push(full)
  }
  return out
}
const serverJs = walkJs(path.join(root, 'server/src'))
const socketEvents = new Set()
for (const f of serverJs) {
  const content = fs.readFileSync(f, 'utf8')
  const patterns = [
    /(?:\.emit\s*\(|emit\s*\(\s*io\s*,[^,]+,\s*)['"]([a-zA-Z0-9:_-]+)['"]/g,
    /emitEvent\s*\(\s*io\s*,\s*['"]([a-zA-Z0-9:_-]+)['"]/g,
    /emitToFarm\s*\(\s*io\s*,[^,]+,\s*['"]([a-zA-Z0-9:_-]+)['"]/g,
  ]
  for (const re of patterns) {
    for (const m of content.matchAll(re)) {
      socketEvents.add(m[1])
    }
  }
}

// 5. Client pages & routes
const pageFiles = listFiles('client/src/pages').filter(f => f.endsWith('.jsx'))
const appSrc = read('client/src/App.jsx')
const clientRoutes = (appSrc.match(/<Route\s+path=/g) || []).length

// 6. Test files
const testFiles = walkJs(path.join(root, 'server/src/tests'))
const mjsTests = fs.readdirSync(path.join(root, 'server/src/tests')).filter(n => n.endsWith('.mjs'))
const e2eTests = fs.readdirSync(path.join(root, 'server/src/tests/e2e')).filter(n => n.endsWith('.mjs'))

console.log(JSON.stringify({
  fastifyRoutes: routeCount,
  prismaModels,
  prismaMigrations,
  agentFiles: agentFiles.length,
  socketEvents: Array.from(socketEvents).sort(),
  socketEventCount: socketEvents.size,
  clientPages: pageFiles.length,
  clientRoutes,
  serverTestFiles: testFiles.length + mjsTests.length + e2eTests.length,
}, null, 2))
