import "server-only";
import Redis from "ioredis";
import { getServerEnv } from "@/lib/env";
import { getLogger } from "@/lib/logger";

declare global {
  var __captionStudioRedisClient: Redis | null | undefined;
  var __captionStudioRedisFailedAt: number | undefined;
}

const RECONNECT_COOLDOWN_MS = 30_000;

/**
 * Returns a shared Redis client when `REDIS_URL` is configured, or `null` if unavailable.
 * Uses lazyConnect + short timeouts so Redis outages gracefully fall back to in-memory cache.
 */
export function getRedisClient(): Redis | null {
  const redisUrl = getServerEnv().REDIS_URL?.trim();
  if (!redisUrl) return null;

  if (
    globalThis.__captionStudioRedisFailedAt &&
    Date.now() - globalThis.__captionStudioRedisFailedAt < RECONNECT_COOLDOWN_MS
  ) {
    return null;
  }

  if (!globalThis.__captionStudioRedisClient) {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      enableOfflineQueue: false,
    });

    client.on("error", (err) => {
      globalThis.__captionStudioRedisFailedAt = Date.now();
      getLogger().warn(
        { err: err instanceof Error ? err.message : String(err) },
        "Redis error; falling back to in-memory cache"
      );
    });

    client.on("ready", () => {
      globalThis.__captionStudioRedisFailedAt = undefined;
    });

    globalThis.__captionStudioRedisClient = client;
  }

  return globalThis.__captionStudioRedisClient;
}
