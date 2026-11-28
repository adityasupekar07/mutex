import crypto from "node:crypto";
import { PLANS } from "@/lib/plans";

/**
 * Verifies the HMAC-SHA256 signature returned by Razorpay Checkout using timing-safe comparison.
 */
export function verifyRazorpayPaymentSignature(input: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const payload = `${input.orderId}|${input.paymentId}`;
  const expected = crypto
    .createHmac("sha256", input.keySecret)
    .update(payload)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(input.signature.trim(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function getPlanAmountSubunits(
  planId: "pro" | "studio",
  currency: "INR" | "USD"
): number {
  const plan = PLANS[planId];
  return currency === "USD" ? plan.priceCents : plan.priceInrPaise;
}
