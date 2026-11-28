import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteProject } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { projectIdSchema } from "@/lib/validation/schemas";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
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
        { error: "Too many project requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const { id } = await context.params;
    const parsedId = projectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const deleted = await deleteProject(parsedId.data, user.id);

    if (!deleted) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete project error:", error);
    return NextResponse.json(
      { error: "Unable to delete project." },
      { status: 500 }
    );
  }
}
