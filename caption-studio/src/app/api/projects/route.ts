import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listProjectsByUser, saveProject } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { saveProjectSchema } from "@/lib/validation/schemas";
import { DEFAULT_CAPTION_STYLE } from "@/types/captions";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await listProjectsByUser(user.id);
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("List projects error:", error);
    return NextResponse.json(
      { error: "Unable to load projects." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const originErr = verifyTrustedOrigin(req);
    if (originErr) return originErr;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit(`projects:${user.id}`, 60, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many project save requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const parsed = saveProjectSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project payload." },
        { status: 400 }
      );
    }

    const project = await saveProject({
      id: parsed.data.id,
      userId: user.id,
      title: parsed.data.title || "Untitled Project",
      segments: parsed.data.segments,
      style: { ...DEFAULT_CAPTION_STYLE, ...(parsed.data.style ?? {}) },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Save project error:", error);
    return NextResponse.json(
      { error: "Unable to save project." },
      { status: 500 }
    );
  }
}
