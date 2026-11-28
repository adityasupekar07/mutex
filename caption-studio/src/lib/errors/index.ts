export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly expose: boolean;
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    options: {
      statusCode?: number;
      code?: string;
      expose?: boolean;
      retryAfterSeconds?: number;
    } = {}
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = options.statusCode ?? 500;
    this.code = options.code ?? "INTERNAL_ERROR";
    this.expose = options.expose ?? this.statusCode < 500;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Invalid request payload.") {
    super(message, { statusCode: 400, code: "VALIDATION_ERROR", expose: true });
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super(message, { statusCode: 401, code: "UNAUTHORIZED", expose: true });
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden") {
    super(message, { statusCode: 403, code: "FORBIDDEN", expose: true });
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found.") {
    super(message, { statusCode: 404, code: "NOT_FOUND", expose: true });
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict.") {
    super(message, { statusCode: 409, code: "CONFLICT", expose: true });
    this.name = "ConflictError";
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests.", retryAfterSeconds = 60) {
    super(message, {
      statusCode: 429,
      code: "RATE_LIMITED",
      expose: true,
      retryAfterSeconds,
    });
    this.name = "RateLimitError";
  }
}

export type NormalizedError = {
  statusCode: number;
  code: string;
  publicMessage: string;
  retryAfterSeconds?: number;
};

/**
 * Normalizes any thrown error into a safe HTTP status code, stable error code,
 * and client-safe message without leaking internal stack traces or DB details.
 */
export function normalizeError(
  error: unknown,
  fallbackMessage = "An unexpected error occurred. Please try again."
): NormalizedError {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      code: error.code,
      publicMessage: error.expose ? error.message : fallbackMessage,
      retryAfterSeconds: error.retryAfterSeconds,
    };
  }

  return {
    statusCode: 500,
    code: "INTERNAL_ERROR",
    publicMessage: fallbackMessage,
  };
}
