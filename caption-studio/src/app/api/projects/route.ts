import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  listProjectsByUser,
  recordUserTask,
  saveProject,
} from "@/lib/db";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { saveProjectSchema } from "@/lib/validation/schemas";
import { DEFAULT_CAPTION_STYLE } from "@/types/captions";

export async function GET(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const projects = await listProjectsByUser(user.id);
      return NextResponse.json({ projects });
    } catch (error) {
      return toErrorResponse(error, "Unable to load projects.");
    }
  });
}

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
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

      await recordUserTask({
        userId: user.id,
        type: "project_save",
        title: `Saved project: ${project.title}`,
        segmentsCount: project.segments.length,
        creditsUsed: 0,
        status: "completed",
      }).catch(() => {});

      return NextResponse.json({ project }, { status: 201 });
    } catch (error) {
      return toErrorResponse(error, "Unable to save project.");
    }
  });
}
