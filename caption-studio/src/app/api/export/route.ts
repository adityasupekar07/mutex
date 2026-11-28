import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { NextResponse } from "next/server";
import { segmentsToAss } from "@/lib/ass";
import { getCurrentUser } from "@/lib/auth";
import {
  deductUserCredits,
  recordUserTask,
  refundUserCredits,
} from "@/lib/db";
import { toErrorResponse } from "@/lib/errors/http";
import { burnSubtitlesIntoVideo, withTempDir } from "@/lib/ffmpeg";
import { runWithRequestContext } from "@/lib/logger";
import { TASK_COSTS } from "@/lib/plans";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { verifyVideoUpload } from "@/lib/security/file-signature";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import {
  captionSegmentSchema,
  captionStyleSchema,
} from "@/lib/validation/schemas";
import {
  DEFAULT_CAPTION_STYLE,
  type CaptionSegment,
  type CaptionStyle,
} from "@/types/captions";

export const maxDuration = 300;

export async function POST(req: Request) {
  return runWithRequestContext(req, async () => {
  try {
    const originErr = verifyTrustedOrigin(req);
    if (originErr) return originErr;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to export videos." },
        { status: 401 }
      );
    }

    const rl = await checkDistributedRateLimit(
      `export:${user.id}`,
      10,
      10 * 60 * 1000
    );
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

    const sig = await verifyVideoUpload(uploaded);
    if (!sig.ok) {
      return NextResponse.json({ error: sig.error }, { status: 400 });
    }
    const ext = sig.ext;

    let segments: CaptionSegment[] = [];
    if (typeof rawSegments === "string") {
      try {
        const parsedJson = JSON.parse(rawSegments) as unknown;
        const parsedSegs = captionSegmentSchema
          .array()
          .min(1)
          .max(5000)
          .safeParse(parsedJson);
        if (!parsedSegs.success) {
          return NextResponse.json(
            { error: "Invalid captions payload." },
            { status: 400 }
          );
        }
        segments = parsedSegs.data;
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
        const parsedStyle = captionStyleSchema
          .partial()
          .safeParse(JSON.parse(rawStyle));
        if (parsedStyle.success) {
          style = { ...DEFAULT_CAPTION_STYLE, ...parsedStyle.data };
        }
      } catch {
        style = DEFAULT_CAPTION_STYLE;
      }
    }

    const assContent = segmentsToAss(segments, style);
    const creditCost = TASK_COSTS.export;
    const creditRes = await deductUserCredits(user.id, creditCost);
    if (!creditRes.ok) {
      return NextResponse.json(
        {
          error: `Not enough credits to export (need ${creditCost}, have ${creditRes.credits}). Upgrade your plan in Account.`,
        },
        { status: 402 }
      );
    }

    let outputBytes: Buffer;
    try {
      outputBytes = await withTempDir(async (tempDir) => {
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
    } catch (innerErr) {
      await refundUserCredits(user.id, creditCost).catch(() => {});
      await recordUserTask({
        userId: user.id,
        type: "export",
        title: `Export MP4: ${uploaded.name}`,
        videoName: uploaded.name,
        segmentsCount: segments.length,
        creditsUsed: 0,
        status: "failed",
      }).catch(() => {});
      throw innerErr;
    }

    await recordUserTask({
      userId: user.id,
      type: "export",
      title: `Exported MP4: ${uploaded.name}`,
      videoName: uploaded.name,
      segmentsCount: segments.length,
      creditsUsed: creditCost,
      status: "completed",
    }).catch(() => {});

    return new NextResponse(new Uint8Array(outputBytes), {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="captioned-video.mp4"',
        "X-Credits-Remaining": String(creditRes.credits),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return toErrorResponse(
      error,
      "Failed to render burned-in video. Please try again."
    );
  }
  });
}
