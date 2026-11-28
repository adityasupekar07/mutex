import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  createUser,
  DuplicateEmailError,
  findUserByEmail,
} from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
    const originErr = verifyTrustedOrigin(req);
    if (originErr) return originErr;

    const rl = checkRateLimit(
      `register:${getClientIp(req)}`,
      10,
      15 * 60 * 1000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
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

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await createUser({
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: hashPassword(password),
    });

    await setSessionCookie(user.id);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateEmailError) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }
    return toErrorResponse(error, "Unable to create account. Please try again.");
  }
  });
}
