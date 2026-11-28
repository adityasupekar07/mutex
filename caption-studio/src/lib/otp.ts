import crypto from "node:crypto";

export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

/**
 * Generates a cryptographically random 6-digit numeric OTP.
 */
export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

/**
 * Computes an HMAC-SHA256 hash of `(normalizedEmail, otp)` using the server secret.
 */
export function hashEmailOtp(
  email: string,
  otp: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${email.trim().toLowerCase()}:${otp.trim()}`)
    .digest("hex");
}

/**
 * Verifies a 6-digit OTP against a stored HMAC-SHA256 hash using timing-safe comparison.
 */
export function verifyEmailOtpHash(input: {
  email: string;
  otp: string;
  expectedHash: string;
  secret: string;
}): boolean {
  const computed = hashEmailOtp(input.email, input.otp, input.secret);
  const a = Buffer.from(computed, "utf8");
  const b = Buffer.from(input.expectedHash, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
