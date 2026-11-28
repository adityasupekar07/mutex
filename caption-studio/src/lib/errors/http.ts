import "server-only";
import { NextResponse } from "next/server";
import { normalizeError } from "@/lib/errors";
import { getLogger, getRequestId } from "@/lib/logger";

/**
 * Logs diagnostic details server-side via Pino and returns a safe JSON error response.
 */
export function toErrorResponse(
  error: unknown,
  fallbackMessage: string,
  context?: Record<string, unknown>
): NextResponse {
  const normalized = normalizeError(error, fallbackMessage);
  const requestId = getRequestId();
  const logger = getLogger();

  const logPayload = {
    code: normalized.code,
    statusCode: normalized.statusCode,
    err: error instanceof Error ? { name: error.name, message: error.message } : error,
    ...context,
  };

  if (normalized.statusCode >= 500) {
    logger.error(logPayload, fallbackMessage);
  } else {
    logger.warn(logPayload, normalized.publicMessage);
  }

  const headers: Record<string, string> = {};
  if (requestId) {
    headers["x-request-id"] = requestId;
  }
  if (normalized.retryAfterSeconds) {
    headers["Retry-After"] = String(normalized.retryAfterSeconds);
  }

  return NextResponse.json(
    {
      error: normalized.publicMessage,
      code: normalized.code,
      ...(requestId ? { requestId } : {}),
    },
    { status: normalized.statusCode, headers }
  );
}
