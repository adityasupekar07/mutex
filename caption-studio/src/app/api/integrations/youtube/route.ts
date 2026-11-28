import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyVideoUpload } from "@/lib/security/file-signature";
import { verifyTrustedOrigin } from "@/lib/security/origin";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    configured: Boolean(process.env.YOUTUBE_ACCESS_TOKEN?.trim()),
  });
}

export async function POST(req: Request) {
  try {
    const originErr = verifyTrustedOrigin(req);
    if (originErr) return originErr;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rl = checkRateLimit(`youtube:${user.id}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "YouTube upload rate limit reached. Please try again later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const accessToken = process.env.YOUTUBE_ACCESS_TOKEN?.trim();
    if (!accessToken) {
      return NextResponse.json(
        {
          error:
            "YouTube OAuth is not configured yet. Add YOUTUBE_ACCESS_TOKEN to .env.local or use the 1-click MP4 export + YouTube Studio fallback.",
        },
        { status: 501 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") ?? "Captioned Video").slice(0, 100);
    const description = String(formData.get("description") ?? "");
    const privacyStatus = String(formData.get("privacyStatus") ?? "private");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "No video file was provided for upload." },
        { status: 400 }
      );
    }

    const sig = await verifyVideoUpload(file);
    if (!sig.ok) {
      return NextResponse.json({ error: sig.error }, { status: 400 });
    }

    const metadata = {
      snippet: { title, description },
      status: {
        privacyStatus: ["private", "unlisted", "public"].includes(privacyStatus)
          ? privacyStatus
          : "private",
      },
    };

    const ytForm = new FormData();
    ytForm.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    ytForm.append("video", file, file.name || "captioned-video.mp4");

    const ytRes = await fetch(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=multipart&part=snippet,status",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: ytForm,
      }
    );

    const data = (await ytRes.json()) as { id?: string; error?: { message?: string } };
    if (!ytRes.ok || !data.id) {
      return NextResponse.json(
        { error: data.error?.message ?? "YouTube upload failed." },
        { status: ytRes.status || 502 }
      );
    }

    return NextResponse.json({
      videoId: data.id,
      url: `https://youtube.com/watch?v=${data.id}`,
    });
  } catch (error) {
    console.error("YouTube publish error:", error);
    return NextResponse.json(
      { error: "Failed to publish video to YouTube." },
      { status: 500 }
    );
  }
}
