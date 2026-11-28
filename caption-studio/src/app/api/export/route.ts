import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { NextResponse } from "next/server";
import { segmentsToAss } from "@/lib/ass";
import { getCurrentUser } from "@/lib/auth";
import { burnSubtitlesIntoVideo, withTempDir } from "@/lib/ffmpeg";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  DEFAULT_CAPTION_STYLE,
  type CaptionSegment,
  type CaptionStyle,
} from "@/types/captions";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const MIME_TO_EXT: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to export videos." },
        { status: 401 }
      );
    }

    const rl = checkRateLimit(`export:${user.id}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Export rate limit reached. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const formData = await req.formData();
    const uploaded = formData.get("file");
    const rawSegments = formData.get("segments");
    const rawStyle = formData.get("style");

    if (!(uploaded instanceof File)) {
      return NextResponse.json(
        { error: "No video file was provided." },
        { status: 400 }
      );
    }

    const ext = MIME_TO_EXT[uploaded.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported video format. Use MP4, WebM, or MOV." },
        { status: 400 }
      );
    }

    if (uploaded.size === 0 || uploaded.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: "Video must be between 1 byte and 100 MB." },
        { status: 400 }
      );
    }

    let segments: CaptionSegment[] = [];
    if (typeof rawSegments === "string") {
      try {
        const parsed = JSON.parse(rawSegments) as unknown;
        if (Array.isArray(parsed)) {
          segments = parsed as CaptionSegment[];
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid captions payload." },
          { status: 400 }
        );
      }
    }

    if (segments.length === 0) {
      return NextResponse.json(
        { error: "Generate captions before exporting a video." },
        { status: 400 }
      );
    }

    let style: CaptionStyle = DEFAULT_CAPTION_STYLE;
    if (typeof rawStyle === "string") {
      try {
        style = {
          ...DEFAULT_CAPTION_STYLE,
          ...(JSON.parse(rawStyle) as Partial<CaptionStyle>),
        };
      } catch {
        style = DEFAULT_CAPTION_STYLE;
      }
    }

    const assContent = segmentsToAss(segments, style);

    const outputBytes = await withTempDir(async (tempDir) => {
      const inputPath = path.join(tempDir, `input${ext}`);
      const assPath = path.join(tempDir, "captions.ass");
      const outputPath = path.join(tempDir, "output.mp4");

      await pipeline(
        Readable.fromWeb(uploaded.stream() as unknown as WebReadableStream),
        fs.createWriteStream(inputPath)
      );

      await fsp.writeFile(assPath, assContent, "utf8");
      await burnSubtitlesIntoVideo(inputPath, assPath, outputPath, {
        segments,
        style,
      });

      return fsp.readFile(outputPath);
    });

    return new NextResponse(outputBytes, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="captioned-video.mp4"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Export route error:", error);
    return NextResponse.json(
      { error: "Failed to render burned-in video. Please try again." },
      { status: 500 }
    );
  }
}
