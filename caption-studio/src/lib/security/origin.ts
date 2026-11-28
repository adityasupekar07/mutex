import "server-only";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";

function extractOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

function getTrustedOrigins(req: Request): Set<string> {
  const env = getServerEnv();
  const trusted = new Set<string>(env.allowedOrigins);

  const host =
    (env.trustProxy ? req.headers.get("x-forwarded-host") : null) ??
    req.headers.get("host");
  const proto =
    (env.trustProxy ? req.headers.get("x-forwarded-proto") : null) ??
    (req.url.startsWith("https://") ? "https" : "http");

  if (host) {
    trusted.add(`${proto}://${host}`);
  }

  const reqOrigin = extractOrigin(req.url);
  if (reqOrigin) {
    trusted.add(reqOrigin);
  }

  return trusted;
}

/**
 * Validates Origin/Referer on cookie-authenticated state-changing requests.
 * Returns a 403 NextResponse if the request originates from an untrusted origin.
 */
export function verifyTrustedOrigin(req: Request): NextResponse | null {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    return NextResponse.json(
      { error: "Cross-origin request forbidden." },
      { status: 403 }
    );
  }

  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");
  const trusted = getTrustedOrigins(req);

  if (originHeader) {
    const origin = extractOrigin(originHeader);
    if (!origin || !trusted.has(origin)) {
      return NextResponse.json(
        { error: "Cross-origin request forbidden." },
        { status: 403 }
      );
    }
    return null;
  }

  if (refererHeader) {
    const refererOrigin = extractOrigin(refererHeader);
    if (!refererOrigin || !trusted.has(refererOrigin)) {
      return NextResponse.json(
        { error: "Cross-origin request forbidden." },
        { status: 403 }
      );
    }
  }

  return null;
}
