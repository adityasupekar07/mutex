import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listProjectsByUser, saveProject } from "@/lib/db";
import {
  DEFAULT_CAPTION_STYLE,
  type CaptionSegment,
  type CaptionStyle,
} from "@/types/captions";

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
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      id?: string;
      title?: string;
      segments?: CaptionSegment[];
      style?: Partial<CaptionStyle>;
    };

    if (!Array.isArray(body.segments) || body.segments.length === 0) {
      return NextResponse.json(
        { error: "Cannot save an empty caption project." },
        { status: 400 }
      );
    }

    const project = await saveProject({
      id: body.id,
      userId: user.id,
      title: body.title?.trim() || "Untitled Project",
      segments: body.segments,
      style: { ...DEFAULT_CAPTION_STYLE, ...(body.style ?? {}) },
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
