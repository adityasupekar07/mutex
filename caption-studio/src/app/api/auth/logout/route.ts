import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { incrementUserTokenVersion } from "@/lib/db";
import { verifyTrustedOrigin } from "@/lib/security/origin";

export async function POST(req: Request) {
  const originErr = verifyTrustedOrigin(req);
  if (originErr) return originErr;

  const user = await getCurrentUser();
  if (user) {
    await incrementUserTokenVersion(user.id);
  }

  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
