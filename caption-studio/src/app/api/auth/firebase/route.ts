import { NextResponse } from "next/server";
import { z } from "zod";
import { setSessionCookie } from "@/lib/auth";
import { upsertGoogleUser } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { getLogger, runWithRequestContext } from "@/lib/logger";
import { checkDistributedRateLimit, getClientIp } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";

const firebaseTokenSchema = z
  .object({
    idToken: z.string().trim().min(20, "Invalid Firebase ID token."),
  })
  .strict();

type IdentityToolkitLookupResponse = {
  users?: Array<{
    localId?: string;
    email?: string;
    emailVerified?: boolean;
    displayName?: string;
    photoUrl?: string;
  }>;
};

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const ip = getClientIp(req);
      const rl = await checkDistributedRateLimit(
        `firebase-auth:${ip}`,
        20,
        10 * 60 * 1000
      );
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many sign-in attempts. Please wait a moment." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      const env = getServerEnv();
      const apiKey = env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "";
      if (!apiKey) {
        return NextResponse.json(
          {
            error:
              "Firebase API key is not configured. Set NEXT_PUBLIC_FIREBASE_API_KEY in .env.local.",
          },
          { status: 503 }
        );
      }

      const parsed = firebaseTokenSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid sign-in payload." },
          { status: 400 }
        );
      }

      const verifyRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: parsed.data.idToken }),
        }
      );

      if (!verifyRes.ok) {
        getLogger().warn(
          { status: verifyRes.status },
          "Firebase ID token verification failed"
        );
        return NextResponse.json(
          { error: "Google Sign-In verification failed. Please try again." },
          { status: 401 }
        );
      }

      const lookup = (await verifyRes.json()) as IdentityToolkitLookupResponse;
      const fbUser = lookup.users?.[0];

      if (!fbUser?.localId || !fbUser.email || !fbUser.emailVerified) {
        return NextResponse.json(
          { error: "Your Google email must be verified before signing in." },
          { status: 401 }
        );
      }

      const user = await upsertGoogleUser({
        googleId: fbUser.localId,
        email: fbUser.email,
        name:
          fbUser.displayName?.trim() ||
          fbUser.email.split("@")[0] ||
          "Creator",
        avatarUrl: fbUser.photoUrl,
      });

      await setSessionCookie(user.id, user.tokenVersion ?? 0);
      return NextResponse.json({
        ok: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          plan: user.plan,
          credits: user.credits,
          avatarUrl: user.avatarUrl,
        },
      });
    } catch (error) {
      getLogger().error(
        { err: error instanceof Error ? error.message : String(error) },
        "Firebase auth route error"
      );
      return NextResponse.json(
        { error: "Unable to complete Google Sign-In." },
        { status: 500 }
      );
    }
  });
}
