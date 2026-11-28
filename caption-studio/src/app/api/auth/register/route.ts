import { NextResponse } from "next/server";
import { verifyTrustedOrigin } from "@/lib/security/origin";

export async function POST(req: Request) {
  const originErr = verifyTrustedOrigin(req);
  if (originErr) return originErr;

  return NextResponse.json(
    {
      error:
        "Email OTP verification is required before registration. Please verify your email code first.",
    },
    { status: 400 }
  );
}
