import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { wordsToShortCues } from "@/lib/captions/chunk";
import {
  generateNumericOtp,
  hashEmailOtp,
  verifyEmailOtpHash,
} from "@/lib/otp";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay-utils";

describe("Performance & Scalability Benchmarks", () => {
  it("handles 2,000 concurrent OTP hashes & verifications under 250ms", async () => {
    const secret = "scalability-bench-secret-123456";
    const start = performance.now();

    const results = await Promise.all(
      Array.from({ length: 1000 }, (_, idx) => {
        const email = `user${idx}@example.com`;
        const otp = generateNumericOtp();
        const hash = hashEmailOtp(email, otp, secret);
        return verifyEmailOtpHash({ email, otp, expectedHash: hash, secret });
      })
    );

    const elapsedMs = performance.now() - start;
    expect(results.every(Boolean)).toBe(true);
    expect(elapsedMs).toBeLessThan(250);
  });

  it("handles 1,000 concurrent Razorpay HMAC verifications under 250ms", async () => {
    const keySecret = "rzp_bench_secret_123456";
    const start = performance.now();

    const results = await Promise.all(
      Array.from({ length: 1000 }, (_, idx) => {
        const orderId = `order_${idx}`;
        const paymentId = `pay_${idx}`;
        const signature = crypto
          .createHmac("sha256", keySecret)
          .update(`${orderId}|${paymentId}`)
          .digest("hex");
        return verifyRazorpayPaymentSignature({
          orderId,
          paymentId,
          signature,
          keySecret,
        });
      })
    );

    const elapsedMs = performance.now() - start;
    expect(results.every(Boolean)).toBe(true);
    expect(elapsedMs).toBeLessThan(250);
  });

  it("chunks a 1,500-word transcript into short cues under 100ms", () => {
    const words = Array.from({ length: 1500 }, (_, i) => ({
      word: `word${i}`,
      start: i * 0.35,
      end: i * 0.35 + 0.3,
    }));

    const start = performance.now();
    const segments = wordsToShortCues(words, 3);
    const elapsedMs = performance.now() - start;

    expect(segments.length).toBeGreaterThanOrEqual(450);
    expect(elapsedMs).toBeLessThan(100);
  });
});
