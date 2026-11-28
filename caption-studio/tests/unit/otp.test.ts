import { describe, expect, it } from "vitest";
import {
  generateNumericOtp,
  hashEmailOtp,
  verifyEmailOtpHash,
} from "@/lib/otp";

describe("Email OTP security helpers", () => {
  it("generates a 6-digit numeric OTP", () => {
    for (let i = 0; i < 20; i++) {
      const otp = generateNumericOtp();
      expect(otp).toMatch(/^\d{6}$/);
    }
  });

  it("verifies valid OTPs case-insensitively on email and rejects invalid ones", () => {
    const secret = "test-session-secret-123456";
    const otp = "482913";
    const hash = hashEmailOtp("User@Example.com", otp, secret);

    expect(
      verifyEmailOtpHash({
        email: "user@example.com",
        otp: "482913",
        expectedHash: hash,
        secret,
      })
    ).toBe(true);

    expect(
      verifyEmailOtpHash({
        email: "user@example.com",
        otp: "000000",
        expectedHash: hash,
        secret,
      })
    ).toBe(false);

    expect(
      verifyEmailOtpHash({
        email: "other@example.com",
        otp: "482913",
        expectedHash: hash,
        secret,
      })
    ).toBe(false);
  });
});
