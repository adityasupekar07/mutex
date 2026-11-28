import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { createUser, DuplicateEmailError, findUserByEmail } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { getEmailOtpsCollection } from "@/lib/mongodb";
import { verifyEmailOtpHash } from "@/lib/otp";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { verifyOtpRegisterSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const ip = getClientIp(req);
      const ipRl = await checkDistributedRateLimit(
        `register-verify-ip:${ip}`,
        15,
        15 * 60 * 1000
      );
      if (!ipRl.allowed) {
        return NextResponse.json(
          { error: "Too many verification attempts. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(ipRl.retryAfterSeconds) },
          }
        );
      }

      const parsed = verifyOtpRegisterSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          {
            error:
              parsed.error.issues[0]?.message ?? "Invalid verification payload.",
          },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase();
      const otp = parsed.data.otp;

      const otps = await getEmailOtpsCollection();
      const record = await otps.findOne({ email });
      if (!record) {
        return NextResponse.json(
          {
            error:
              "No pending verification code found. Please request a new code.",
          },
          { status: 400 }
        );
      }

      if (Date.now() > record.expiresAt) {
        await otps.deleteOne({ email });
        return NextResponse.json(
          { error: "Verification code expired. Please request a new code." },
          { status: 400 }
        );
      }

      if (record.attempts >= record.maxAttempts) {
        await otps.deleteOne({ email });
        return NextResponse.json(
          {
            error:
              "Too many incorrect attempts. Please request a new verification code.",
          },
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
                ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
                : "Invalid verification code. Please request a new code.",
          },
          { status: 400 }
        );
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        await otps.deleteOne({ email });
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      await otps.deleteOne({ email });

      const user = await createUser({
        id: crypto.randomUUID(),
        name: record.name,
        email: record.email,
        passwordHash: record.passwordHash,
      });

      await setSessionCookie(user.id, user.tokenVersion ?? 0);
      return NextResponse.json({ user }, { status: 201 });
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      return toErrorResponse(
        error,
        "Unable to verify code and create account. Please try again."
      );
    }
  });
}
