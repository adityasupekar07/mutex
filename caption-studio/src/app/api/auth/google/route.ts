import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { runWithRequestContext } from "@/lib/logger";

const STATE_COOKIE = "cs_google_state";
const VERIFIER_COOKIE = "cs_google_verifier";

export async function GET(req: Request) {
  return runWithRequestContext(req, async () => {
    const env = getServerEnv();
    const clientId = env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
    const origin = new URL(req.url).origin;

    if (!clientId || !clientSecret) {
      return NextResponse.redirect(
        `${origin}/login?error=google_not_configured`
      );
    }

    const redirectUri =
      env.GOOGLE_REDIRECT_URI?.trim() || `${origin}/api/auth/google/callback`;

    const state = crypto.randomBytes(24).toString("base64url");
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    const cookieStore = await cookies();
    const cookieOpts = {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: env.isCookieSecure,
      path: "/",
      maxAge: 60 * 10,
    };
    cookieStore.set(STATE_COOKIE, state, cookieOpts);
    cookieStore.set(VERIFIER_COOKIE, codeVerifier, cookieOpts);

    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid email profile");
    authUrl.searchParams.set("state", state);
    authUrl.searchParams.set("code_challenge", codeChallenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("prompt", "select_account");

    return NextResponse.redirect(authUrl.toString());
  });
}
