import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const rl = checkRateLimit(`billing:${user.id}`, 15, 10 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many plan purchase requests. Please wait a moment." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      return NextResponse.json(
        {
          error:
            "Direct plan purchase is disabled. Please complete payment via Razorpay checkout.",
        },
        { status: 400 }
      );
    } catch (error) {
      return toErrorResponse(error, "Unable to process plan purchase.");
    }
  });
}
