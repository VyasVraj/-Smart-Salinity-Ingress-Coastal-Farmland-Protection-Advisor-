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

export function collectStats() {
  // 1. Fastify routes (total and by file)
  const routeFiles = listFiles('server/src/routes').filter(f => f.endsWith('.js')).sort()
  let routeCount = 0
  const routesByFile = {}
  for (const f of routeFiles) {
    const src = fs.readFileSync(f, 'utf8')
    const matches = src.match(/fastify\.(get|post|put|patch|delete)\s*\(/g)
    const count = matches ? matches.length : 0
    routesByFile[path.basename(f)] = count
    routeCount += count
  }
  const serverSrc = read('server/src/server.js')
  const rootRoutes = serverSrc.match(/fastify\.(get|post|put|patch|delete)\s*\(/g)
  const rootCount = rootRoutes ? rootRoutes.length : 0
  routesByFile['server.js'] = rootCount
  routeCount += rootCount

  // 2. Prisma models & migrations
  const schema = read('server/prisma/schema.prisma')
  const modelMatches = [...schema.matchAll(/^model\s+(\w+)\s*\{/gm)].map(m => m[1])
  const prismaModels = modelMatches.length

  const migrationsDir = path.join(root, 'server/prisma/migrations')
  const migrationNames = fs.readdirSync(migrationsDir)
    .filter(name => fs.statSync(path.join(migrationsDir, name)).isDirectory())
    .sort()
  const prismaMigrations = migrationNames.length

  // 3. AI agents
  const agentFiles = listFiles('server/src/ai/agents')
    .filter(f => f.endsWith('.js'))
    .map(f => path.basename(f))
    .sort()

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
      /emitToFarm\s*\([^,]+,[^,]+,\s*['"]([a-zA-Z0-9:_-]+)['"]/g,
    ]
    for (const re of patterns) {
      for (const m of content.matchAll(re)) {
        socketEvents.add(m[1])
      }
    }
  }

  // 5. Client pages & routes
  const clientPageNames = listFiles('client/src/pages')
    .filter(f => f.endsWith('.jsx'))
    .map(f => path.basename(f))
    .sort()
  const appSrc = read('client/src/App.jsx')
  const clientRoutes = (appSrc.match(/<Route\s+path=/g) || []).length

  // 6. Test files vs suites in test:all
  const testsRoot = path.join(root, 'server/src/tests')
  const jsTests = walkJs(testsRoot).map(f => path.relative(testsRoot, f).replace(/\\/g, '/'))
  const mjsTests = fs.readdirSync(testsRoot).filter(n => n.endsWith('.mjs'))
  const e2eTests = fs.readdirSync(path.join(testsRoot, 'e2e'))
    .filter(n => n.endsWith('.mjs'))
    .map(n => `e2e/${n}`)
  const serverTestFileNames = [...new Set([...jsTests, ...mjsTests, ...e2eTests])].sort()

  const serverPkg = JSON.parse(read('server/package.json'))
  const testAllCmd = serverPkg.scripts?.['test:all'] || ''
  let testAllSuites = []
  if (testAllCmd.includes('run-all-tests.mjs')) {
    const runnerSrc = read('server/scripts/run-all-tests.mjs')
    const arrMatch = runnerSrc.match(/export const SUITES\s*=\s*\[([\s\S]*?)\]/)
    if (arrMatch) {
      testAllSuites = [...arrMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1])
    }
  } else {
    testAllSuites = testAllCmd
      .split('&&')
      .map(s => s.trim())
      .filter(Boolean)
      .map(s => s.replace(/^node\s+src\/tests\//, ''))
  }

  return {
    fastifyRoutes: routeCount,
    routesByFile,
    prismaModels,
    modelNames: modelMatches,
    prismaMigrations,
    migrationNames,
    agentFiles: agentFiles.length,
    agentNames: agentFiles,
    socketEvents: Array.from(socketEvents).sort(),
    socketEventCount: socketEvents.size,
    clientPages: clientPageNames.length,
    clientPageNames,
    clientRoutes,
    serverTestFiles: serverTestFileNames.length,
    serverTestFileNames,
    serverTestSuitesInAll: testAllSuites.length,
    testAllSuites,
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))
if (isMain) {
  console.log(JSON.stringify(collectStats(), null, 2))
}
