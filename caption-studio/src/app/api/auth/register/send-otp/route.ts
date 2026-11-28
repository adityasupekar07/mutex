import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { findUserByEmail } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { toErrorResponse } from "@/lib/errors/http";
import { getLogger, runWithRequestContext } from "@/lib/logger";
import { isEmailDeliveryConfigured, sendOtpEmail } from "@/lib/mailer";
import { getEmailOtpsCollection } from "@/lib/mongodb";
import {
  generateNumericOtp,
  hashEmailOtp,
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MS,
} from "@/lib/otp";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const ip = getClientIp(req);
      const ipRl = await checkDistributedRateLimit(
        `register-otp-ip:${ip}`,
        10,
        15 * 60 * 1000
      );
      if (!ipRl.allowed) {
        return NextResponse.json(
          { error: "Too many verification requests. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(ipRl.retryAfterSeconds) },
          }
        );
      }

      const parsed = registerSchema.safeParse(await req.json().catch(() => null));
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid registration data." },
          { status: 400 }
        );
      }

      const name = parsed.data.name;
      const email = parsed.data.email.toLowerCase();
      const password = parsed.data.password;

      const emailRl = await checkDistributedRateLimit(
        `register-otp-email:${email}`,
        5,
        15 * 60 * 1000
      );
      if (!emailRl.allowed) {
        return NextResponse.json(
          { error: "Too many codes sent to this email. Please wait a few minutes." },
          {
            status: 429,
            headers: { "Retry-After": String(emailRl.retryAfterSeconds) },
          }
        );
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }

      const env = getServerEnv();
      const deliveryConfigured = isEmailDeliveryConfigured();
      if (!deliveryConfigured && env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            error:
              "Email delivery is not configured. Please set SMTP_USER/SMTP_PASS or RESEND_API_KEY.",
          },
          { status: 503 }
        );
      }

      const otp = generateNumericOtp();
      const otpHash = hashEmailOtp(email, otp, env.resolvedSessionSecret);
      const otps = await getEmailOtpsCollection();

      await otps.updateOne(
        { email },
        {
          $set: {
            email,
            name,
            passwordHash: hashPassword(password),
            otpHash,
            attempts: 0,
            maxAttempts: OTP_MAX_ATTEMPTS,
            expiresAt: Date.now() + OTP_TTL_MS,
            expireAt: new Date(Date.now() + OTP_TTL_MS),
            createdAt: new Date().toISOString(),
          },
        },
        { upsert: true }
      );

      if (deliveryConfigured) {
        await sendOtpEmail({ to: email, name, otp });
        return NextResponse.json({
          ok: true,
          expiresInSeconds: OTP_TTL_MS / 1000,
        });
      }

      // Development fallback when SMTP/Resend isn't configured yet
      getLogger().info({ email, otp }, "Development Email OTP generated");
      return NextResponse.json({
        ok: true,
        devPreview: true,
        devOtp: otp,
        expiresInSeconds: OTP_TTL_MS / 1000,
      });
    } catch (error) {
      return toErrorResponse(
        error,
        "Unable to send verification code. Please try again."
      );
    }
  });
}
