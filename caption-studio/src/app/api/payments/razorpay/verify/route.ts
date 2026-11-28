import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { purchasePlanWithIdempotency } from "@/lib/db";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import {
  fetchRazorpayOrder,
  fetchRazorpayPayment,
  getPlanAmountSubunits,
  getRazorpayConfig,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { razorpayVerifySchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const rl = await checkDistributedRateLimit(
        `rzp-verify:${user.id}`,
        20,
        10 * 60 * 1000
      );
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many payment verification attempts. Please wait." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      const config = getRazorpayConfig();
      if (!config) {
        return NextResponse.json(
          {
            error:
              "Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.",
          },
          { status: 503 }
        );
      }

      const parsed = razorpayVerifySchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ?? "Invalid payment verification payload.",
          },
          { status: 400 }
        );
      }

      const {
        planId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = parsed.data;

      const signatureValid = verifyRazorpayPaymentSignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        keySecret: config.keySecret,
      });

      if (!signatureValid) {
        return NextResponse.json(
          { error: "Invalid Razorpay payment signature." },
          { status: 400 }
        );
      }

      // Confirm order ownership, plan, amount, and actual payment completion from Razorpay server-side
      const [remoteOrder, remotePayment] = await Promise.all([
        fetchRazorpayOrder(razorpay_order_id),
        fetchRazorpayPayment(razorpay_payment_id),
      ]);
      const expectedAmount = getPlanAmountSubunits(planId, config.currency);

      if (
        remoteOrder.notes?.userId !== user.id ||
        remoteOrder.notes?.planId !== planId ||
        remoteOrder.amount !== expectedAmount ||
        remotePayment.order_id !== razorpay_order_id ||
        remotePayment.amount !== expectedAmount ||
        remotePayment.currency !== config.currency
      ) {
        return NextResponse.json(
          { error: "Razorpay payment details do not match this user or plan." },
          { status: 403 }
        );
      }

      const isPaid =
        remotePayment.status === "captured" ||
        remotePayment.captured === true ||
        remoteOrder.status === "paid";

      if (!isPaid) {
        return NextResponse.json(
          {
            error:
              "Payment is not completed yet. Credits are only added after payment is captured.",
          },
          { status: 402 }
        );
      }

      const result = await purchasePlanWithIdempotency({
        userId: user.id,
        planId,
        idempotencyKey: `rzp:${razorpay_payment_id}`,
        amountSubunits: remoteOrder.amount,
        currency: remoteOrder.currency,
        paymentProvider: "razorpay",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });

      return NextResponse.json(result, { status: result.replayed ? 200 : 201 });
    } catch (error) {
      return toErrorResponse(error, "Unable to verify Razorpay payment.");
    }
  });
}
