import "server-only";
import { getRedisClient } from "@/lib/redis";

type MemoryEntry = {
  json: string;
  expiresAt: number;
};

const MAX_MEMORY_ENTRIES = 2000;
const memoryCache = new Map<string, MemoryEntry>();

function pruneMemoryCache(now: number) {
  if (memoryCache.size < MAX_MEMORY_ENTRIES) return;
  for (const [key, entry] of memoryCache.entries()) {
    if (now > entry.expiresAt) memoryCache.delete(key);
  }
  while (memoryCache.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (!oldestKey) break;
    memoryCache.delete(oldestKey);
  }
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const raw = await redis.get(key);
      if (raw) {
        return JSON.parse(raw) as T;
      }
      return null;
    } catch {
      // Fall through to in-memory cache on transient Redis error
    }
  }

  const now = Date.now();
  const hit = memoryCache.get(key);
  if (!hit) return null;
  if (now > hit.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return JSON.parse(hit.json) as T;
}

export async function cacheSet<T>(
  key: string,
  value: T,
  ttlSeconds: number
): Promise<void> {
  const serialized = JSON.stringify(value);
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.set(key, serialized, "EX", Math.max(1, Math.floor(ttlSeconds)));
      return;
    } catch {
      // Fall through to in-memory cache
    }
  }

  const now = Date.now();
  pruneMemoryCache(now);
  memoryCache.set(key, {
    json: serialized,
    expiresAt: now + ttlSeconds * 1000,
  });
}

export async function cacheDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  for (const key of keys) {
    memoryCache.delete(key);
  }

  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.del(...keys);
    } catch {
      // Ignore transient Redis error on invalidation
    }
  }
}

/**
 * Cache-aside helper: returns cached value or computes & caches it on miss.
 */
export async function cacheWrap<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = await cacheGet<T>(key);
  if (cached !== null) {
    return cached;
  }

  const fresh = await fetcher();
  if (fresh !== null && fresh !== undefined) {
    await cacheSet(key, fresh, ttlSeconds);
  }
  return fresh;
}
