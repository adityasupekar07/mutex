import "server-only";
import { getServerEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

/**
 * Extracts client IP only from trusted proxy headers when TRUST_PROXY=true.
 */
export function getClientIp(req: Request): string {
  if (!getServerEnv().trustProxy) {
    return "direct";
  }

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Fixed-window rate limiter with bounded map cleanup.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();

  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      if (now > b.resetAt) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Distributed fixed-window rate limiter backed by Redis when `REDIS_URL` is configured,
 * with automatic fallback to the bounded in-memory limiter.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const redis = getRedisClient();
  if (!redis) {
    return checkRateLimit(key, limit, windowMs);
  }

  const redisKey = `cs:rl:${key}`;
  try {
    const count = await redis.incr(redisKey);
    if (count === 1) {
      await redis.pexpire(redisKey, windowMs);
    }
    if (count > limit) {
      const pttl = await redis.pttl(redisKey);
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((pttl > 0 ? pttl : windowMs) / 1000)
      );
      return { allowed: false, retryAfterSeconds };
    }
    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return checkRateLimit(key, limit, windowMs);
  }
}
