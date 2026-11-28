import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { upsertGoogleUser } from "@/lib/db";
import { getServerEnv } from "@/lib/env";
import { getLogger, runWithRequestContext } from "@/lib/logger";

const STATE_COOKIE = "cs_google_state";
const VERIFIER_COOKIE = "cs_google_verifier";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(req: Request) {
  return runWithRequestContext(req, async () => {
    const url = new URL(req.url);
    const origin = url.origin;
    const code = url.searchParams.get("code") ?? "";
    const state = url.searchParams.get("state") ?? "";

    const cookieStore = await cookies();
    const expectedState = cookieStore.get(STATE_COOKIE)?.value ?? "";
    const codeVerifier = cookieStore.get(VERIFIER_COOKIE)?.value ?? "";

    cookieStore.delete(STATE_COOKIE);
    cookieStore.delete(VERIFIER_COOKIE);

    if (
      !code ||
      !state ||
      !expectedState ||
      !codeVerifier ||
      !safeEqual(state, expectedState)
    ) {
      return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
    }

    const env = getServerEnv();
    const clientId = env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
    if (!clientId || !clientSecret) {
      return NextResponse.redirect(
        `${origin}/login?error=google_not_configured`
      );
    }

    const redirectUri =
      env.GOOGLE_REDIRECT_URI?.trim() || `${origin}/api/auth/google/callback`;

    try {
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          code_verifier: codeVerifier,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        }),
      });

      if (!tokenRes.ok) {
        getLogger().warn(
          { status: tokenRes.status },
          "Google token exchange failed"
        );
        return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
      }

      const tokenData = (await tokenRes.json()) as { access_token?: string };
      if (!tokenData.access_token) {
        return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
      }

      const profileRes = await fetch(
        "https://openidconnect.googleapis.com/v1/userinfo",
        {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        }
      );

      if (!profileRes.ok) {
        return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
      }

      const profile = (await profileRes.json()) as {
        sub?: string;
        email?: string;
        email_verified?: boolean;
        name?: string;
        picture?: string;
      };

      if (!profile.sub || !profile.email || !profile.email_verified) {
        return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
      }

      const user = await upsertGoogleUser({
        googleId: profile.sub,
        email: profile.email,
        name: profile.name ?? profile.email.split("@")[0] ?? "Creator",
        avatarUrl: profile.picture,
      });

      await setSessionCookie(user.id, user.tokenVersion ?? 0);
      return NextResponse.redirect(`${origin}/dashboard`);
    } catch (error) {
      getLogger().error(
        { err: error instanceof Error ? error.message : String(error) },
        "Google OAuth callback error"
      );
      return NextResponse.redirect(`${origin}/login?error=google_auth_failed`);
    }
  });
}
