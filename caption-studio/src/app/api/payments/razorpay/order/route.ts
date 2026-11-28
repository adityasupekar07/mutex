import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { PLANS } from "@/lib/plans";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { createRazorpayOrder, getRazorpayConfig } from "@/lib/razorpay";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { razorpayOrderSchema } from "@/lib/validation/schemas";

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
        `rzp-order:${user.id}`,
        15,
        10 * 60 * 1000
      );
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many checkout attempts. Please wait a moment." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      if (!getRazorpayConfig()) {
        return NextResponse.json(
          {
            error:
              "Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.",
          },
          { status: 503 }
        );
      }

      const parsed = razorpayOrderSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid plan selection." },
          { status: 400 }
        );
      }

      const plan = PLANS[parsed.data.planId];
      const { order, keyId, currency, amount } = await createRazorpayOrder({
        userId: user.id,
        planId: parsed.data.planId,
      });

      return NextResponse.json({
        orderId: order.id,
        amount,
        currency,
        keyId,
        planId: plan.id,
        planName: plan.name,
        creditsAdded: plan.creditsAdded,
        prefill: {
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      return toErrorResponse(error, "Unable to create Razorpay order.");
    }
  });
}
