import "server-only"

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()
let lastPrune = Date.now()

function prune(now: number) {
  if (now - lastPrune < 60_000 && buckets.size < 2000) return
  lastPrune = now
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

export interface RateLimitResult {
  ok: boolean
  remaining: number
  retryAfterSeconds: number
}

/**
 * Simple in-memory sliding-window limiter.
 * Good enough for a single Node process; swap for Upstash/Redis when deploying
 * to a multi-instance serverless platform (see README).
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  prune(now)
  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, remaining: limit - 1, retryAfterSeconds: 0 }
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    }
  }
  existing.count += 1
  return { ok: true, remaining: limit - existing.count, retryAfterSeconds: 0 }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]!.trim()
  return req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || "local"
}

export function tooManyRequests(retryAfterSeconds: number): Response {
  return Response.json(
    {
      ok: false,
      error: "Too many requests",
      message: `You're going a little fast. Please try again in ${retryAfterSeconds} seconds.`,
    },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  )
}
