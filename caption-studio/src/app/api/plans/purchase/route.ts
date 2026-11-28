import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { purchasePlanWithIdempotency } from "@/lib/db";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { purchasePlanSchema } from "@/lib/validation/schemas";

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

      const parsed = purchasePlanSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid plan payload." },
          { status: 400 }
        );
      }

      const result = await purchasePlanWithIdempotency({
        userId: user.id,
        planId: parsed.data.planId,
        idempotencyKey: parsed.data.idempotencyKey,
      });

      return NextResponse.json(result, { status: result.replayed ? 200 : 201 });
    } catch (error) {
      return toErrorResponse(error, "Unable to process plan purchase.");
    }
  });
}
