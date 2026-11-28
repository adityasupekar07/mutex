import { NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/db";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const rl = await checkDistributedRateLimit(
        `login:${getClientIp(req)}`,
        15,
        15 * 60 * 1000
      );
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many sign-in attempts. Please try again later." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      const parsed = loginSchema.safeParse(await req.json().catch(() => null));
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid sign-in payload." },
          { status: 400 }
        );
      }

      const email = parsed.data.email.toLowerCase();
      const password = parsed.data.password;

      const user = await findUserByEmail(email);
      if (
        !user ||
        !user.password_hash ||
        !verifyPassword(password, user.password_hash)
      ) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      if (user.emailVerified === false) {
        return NextResponse.json(
          { error: "Please verify your email address before signing in." },
          { status: 403 }
        );
      }

      await setSessionCookie(user.id, user.tokenVersion ?? 0);

      return NextResponse.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      return toErrorResponse(error, "Unable to sign in. Please try again.");
    }
  });
}
