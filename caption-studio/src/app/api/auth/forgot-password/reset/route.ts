import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { resetUserPasswordByEmail } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { getPasswordResetOtpsCollection } from "@/lib/mongodb";
import { verifyEmailOtpHash } from "@/lib/otp";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { resetPasswordSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const ip = getClientIp(req);
      const ipRl = await checkDistributedRateLimit(
        `forgot-reset-ip:${ip}`,
        15,
        15 * 60 * 1000
      );
      if (!ipRl.allowed) {
        return NextResponse.json(
          { error: "Too many reset attempts. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(ipRl.retryAfterSeconds) },
          }
        );
      }

      const parsed = resetPasswordSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ?? "Invalid password reset payload.",
          },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase();
      const { otp, newPassword } = parsed.data;

      const otps = await getPasswordResetOtpsCollection();
      const record = await otps.findOne({ email });
      if (!record) {
        return NextResponse.json(
          { error: "No pending reset code found. Please request a new code." },
          { status: 400 }
        );
      }

      if (Date.now() > record.expiresAt) {
        await otps.deleteOne({ email });
        return NextResponse.json(
          { error: "Reset code expired. Please request a new code." },
          { status: 400 }
        );
      }

      if (record.attempts >= record.maxAttempts) {
        await otps.deleteOne({ email });
        return NextResponse.json(
          { error: "Too many incorrect codes. Please request a new code." },
          { status: 429 }
        );
      }

      const env = getServerEnv();
      const valid = verifyEmailOtpHash({
        email,
        otp,
        expectedHash: record.otpHash,
        secret: env.resolvedSessionSecret,
      });

      if (!valid) {
        await otps.updateOne({ email }, { $inc: { attempts: 1 } });
        const remaining = Math.max(0, record.maxAttempts - (record.attempts + 1));
        return NextResponse.json(
          {
            error:
              remaining > 0
                ? `Invalid reset code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
                : "Invalid reset code. Please request a new code.",
          },
          { status: 400 }
        );
      }

      await otps.deleteOne({ email });

      const updated = await resetUserPasswordByEmail({
        email,
        passwordHash: hashPassword(newPassword),
      });

      if (!updated) {
        return NextResponse.json(
          { error: "No account found with that email address." },
          { status: 404 }
        );
      }

      return NextResponse.json({ ok: true });
    } catch (error) {
      return toErrorResponse(
        error,
        "Unable to reset password. Please try again."
      );
    }
  });
}
