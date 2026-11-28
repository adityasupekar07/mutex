import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  getPlanAmountSubunits,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay-utils";

describe("Razorpay payment helpers", () => {
  it("verifies a valid HMAC-SHA256 payment signature", () => {
    const keySecret = "rzp_test_secret_123456";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const signature = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature,
        keySecret,
      })
    ).toBe(true);
  });

  it("rejects tampered signatures, payment IDs, or secrets", () => {
    const keySecret = "rzp_test_secret_123456";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId: "pay_TAMPERED",
        signature: validSig,
        keySecret,
      })
    ).toBe(false);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: "0".repeat(validSig.length),
        keySecret,
      })
    ).toBe(false);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig,
        keySecret: "wrong_secret",
      })
    ).toBe(false);
  });

  it("computes plan amounts in INR paise and USD cents", () => {
    expect(getPlanAmountSubunits("pro", "INR")).toBe(49900);
    expect(getPlanAmountSubunits("studio", "INR")).toBe(149900);
    expect(getPlanAmountSubunits("pro", "USD")).toBe(1900);
    expect(getPlanAmountSubunits("studio", "USD")).toBe(4900);
  });
});
