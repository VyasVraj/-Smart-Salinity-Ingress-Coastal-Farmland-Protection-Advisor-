/**
 * Salinity Shield AI — Lightweight In-Memory Rate Limiter
 *
 * Protects auth, AI chat, and test endpoints from abuse without external Redis dependency.
 */

const buckets = new Map()

export function rateLimit({ windowMs = 60_000, max = 30, keyPrefix = 'global' } = {}) {
  return async (req, reply) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown'
    const key = `${keyPrefix}:${req.user?.sub || ip}`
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
