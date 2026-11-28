import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import crypto from "node:crypto";
import pino, { type Logger } from "pino";

type RequestContext = {
  requestId: string;
};

const requestContextStorage = new AsyncLocalStorage<RequestContext>();

const baseLogger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === "production" ? "info" : "debug"),
  redact: {
    paths: [
      "password",
      "password_hash",
      "token",
      "secret",
      "apiKey",
      "cookie",
      "authorization",
      "req.headers.cookie",
      "req.headers.authorization",
      "*.password",
      "*.token",
      "*.apiKey",
    ],
    censor: "[REDACTED]",
  },
});

const REQUEST_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export function resolveRequestId(req?: Request): string {
  const incoming = req?.headers.get("x-request-id")?.trim();
  if (incoming && REQUEST_ID_PATTERN.test(incoming)) {
    return incoming;
  }
  return crypto.randomUUID();
}

export function getRequestId(): string | undefined {
  return requestContextStorage.getStore()?.requestId;
}

export function getLogger(): Logger {
  const requestId = getRequestId();
  return requestId ? baseLogger.child({ requestId }) : baseLogger;
}

/**
 * Runs a route handler inside an isolated AsyncLocalStorage request correlation context
 * and attaches `x-request-id` to the returned Response.
 */
export async function runWithRequestContext<T extends Response>(
  req: Request,
  handler: (requestId: string) => Promise<T>
): Promise<T> {
  const requestId = resolveRequestId(req);
  const res = await requestContextStorage.run({ requestId }, () =>
    handler(requestId)
  );
  try {
    res.headers.set("x-request-id", requestId);
  } catch {
    // Ignore immutable response headers if any.
  }
  return res;
}
