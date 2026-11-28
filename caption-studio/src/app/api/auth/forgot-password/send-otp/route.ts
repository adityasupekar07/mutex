import { NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { toErrorResponse } from "@/lib/errors/http";
import { getLogger, runWithRequestContext } from "@/lib/logger";
import { isEmailDeliveryConfigured, sendOtpEmail } from "@/lib/mailer";
import { getPasswordResetOtpsCollection } from "@/lib/mongodb";
import {
  generateNumericOtp,
  hashEmailOtp,
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MS,
} from "@/lib/otp";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { forgotPasswordSendOtpSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const ip = getClientIp(req);
      const ipRl = await checkDistributedRateLimit(
        `forgot-otp-ip:${ip}`,
        10,
        15 * 60 * 1000
      );
      if (!ipRl.allowed) {
        return NextResponse.json(
          { error: "Too many password reset requests. Please try again later." },
          {
            status: 429,
            headers: { "Retry-After": String(ipRl.retryAfterSeconds) },
          }
        );
      }

      const parsed = forgotPasswordSendOtpSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Please enter a valid email." },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase();
      const emailRl = await checkDistributedRateLimit(
        `forgot-otp-email:${email}`,
        5,
        15 * 60 * 1000
      );
      if (!emailRl.allowed) {
        return NextResponse.json(
          { error: "Too many reset codes sent to this email. Please wait." },
          {
            status: 429,
            headers: { "Retry-After": String(emailRl.retryAfterSeconds) },
          }
        );
      }

      const user = await findUserByEmail(email);
      if (!user) {
        return NextResponse.json(
          { error: "No account found with that email address." },
          { status: 404 }
        );
      }

      const env = getServerEnv();
      const deliveryConfigured = isEmailDeliveryConfigured();
      if (!deliveryConfigured && env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            error:
              "Email delivery is not configured. Set SMTP_USER/SMTP_PASS or RESEND_API_KEY.",
          },
          { status: 503 }
        );
      }

      const otp = generateNumericOtp();
      const otpHash = hashEmailOtp(email, otp, env.resolvedSessionSecret);
      const otps = await getPasswordResetOtpsCollection();

      await otps.updateOne(
        { email },
        {
          $set: {
            email,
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
        await sendOtpEmail({
          to: email,
          name: user.name,
          otp,
          purpose: "reset",
        });
        return NextResponse.json({
          ok: true,
          expiresInSeconds: OTP_TTL_MS / 1000,
        });
      }

      getLogger().info({ email, otp }, "Development password reset OTP generated");
      return NextResponse.json({
        ok: true,
        devPreview: true,
        devOtp: otp,
        expiresInSeconds: OTP_TTL_MS / 1000,
      });
    } catch (error) {
      return toErrorResponse(
        error,
        "Unable to send password reset code. Please try again."
      );
    }
  });
}
