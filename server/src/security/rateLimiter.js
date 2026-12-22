/**
 * Salinity Shield AI — Rate Limiter
 *
 * NOTE (single-instance fallback): Uses single-process in-memory sliding buckets by default.
 * For multi-instance deployments, set REDIS_URL so `ioredis` is lazy-loaded and limits are shared.
 */

const buckets = new Map()
let _redisClient = null
let _redisInitAttempted = false

async function getRedisClient() {
  if (!process.env.REDIS_URL) return null
  if (_redisClient) return _redisClient
  if (_redisInitAttempted) return null
  _redisInitAttempted = true
  try {
    const { default: Redis } = await import('ioredis')
    _redisClient = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 })
    await _redisClient.connect()
    return _redisClient
  } catch (err) {
    console.warn('[RateLimiter] Redis unavailable, falling back to in-memory:', err.message)
    _redisClient = null
    return null
  }
}

export function assertRedisRateLimiterReady() {
  if (process.env.NODE_ENV === 'production' && !process.env.REDIS_URL && process.env.ALLOW_IN_MEMORY_RATE_LIMIT !== 'true') {
    throw new Error('REDIS_URL must be configured in production for multi-instance rate limiting (or set ALLOW_IN_MEMORY_RATE_LIMIT=true for single-instance mode).')
  }
}

export function rateLimit({ windowMs = 60_000, max = 30, keyPrefix = 'global' } = {}) {
  return async (req, reply) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown'
    const key = `rl:${keyPrefix}:${req.user?.sub || ip}`

    const redis = await getRedisClient()
    if (redis) {
      try {
        const count = await redis.incr(key)
        if (count === 1) await redis.pexpire(key, windowMs)
        const ttlMs = await redis.pttl(key)
        reply.header('X-RateLimit-Limit', max)
        reply.header('X-RateLimit-Remaining', Math.max(0, max - count))
        if (count > max) {
          return reply.code(429).send({
            error: 'Too many requests — please wait before retrying.',
            retryAfterSeconds: Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : windowMs) / 1000)),
          })
        }
        return
      } catch {
        // Fall back to in-memory bucket
      }
    }

    const now = Date.now()
    let entry = buckets.get(key)
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs }
      buckets.set(key, entry)
    }

    entry.count++
    reply.header('X-RateLimit-Limit', max)
    reply.header('X-RateLimit-Remaining', Math.max(0, max - entry.count))

    if (entry.count > max) {
      return reply.code(429).send({
        error: 'Too many requests — please wait before retrying.',
        retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
      })
    }
  }
}
