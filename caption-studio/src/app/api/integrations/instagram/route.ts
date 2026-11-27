import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    configured: Boolean(
      process.env.INSTAGRAM_ACCESS_TOKEN?.trim() &&
        process.env.INSTAGRAM_IG_USER_ID?.trim()
    ),
  });
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
    const igUserId = process.env.INSTAGRAM_IG_USER_ID?.trim();

    if (!accessToken || !igUserId) {
      return NextResponse.json(
        {
          error:
            "Instagram Graph API is not configured yet. Add INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_IG_USER_ID to .env.local, or use the 1-click MP4 export + Instagram fallback.",
        },
        { status: 501 }
      );
    }

    const body = (await req.json()) as {
      videoUrl?: string;
      caption?: string;
    };

    const videoUrl = body.videoUrl?.trim();
    if (!videoUrl || !/^https:\/\//.test(videoUrl)) {
      return NextResponse.json(
        {
          error:
            "Instagram Reels API requires a publicly accessible HTTPS videoUrl.",
        },
        { status: 400 }
      );
    }

    const containerRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media_type: "REELS",
          video_url: videoUrl,
          caption: body.caption ?? "",
          access_token: accessToken,
        }),
      }
    );

    const containerData = (await containerRes.json()) as {
      id?: string;
      error?: { message?: string };
    };

    if (!containerRes.ok || !containerData.id) {
      return NextResponse.json(
        {
          error:
            containerData.error?.message ??
            "Failed to create Instagram Reels container.",
        },
        { status: containerRes.status || 502 }
      );
    }

    const publishRes = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/media_publish`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creation_id: containerData.id,
          access_token: accessToken,
        }),
      }
    );

    const publishData = (await publishRes.json()) as {
      id?: string;
      error?: { message?: string };
    };

    if (!publishRes.ok || !publishData.id) {
      return NextResponse.json(
        {
          error:
            publishData.error?.message ?? "Failed to publish Instagram Reel.",
        },
        { status: publishRes.status || 502 }
      );
    }

    return NextResponse.json({ mediaId: publishData.id });
  } catch (error) {
    console.error("Instagram publish error:", error);
    return NextResponse.json(
      { error: "Failed to publish Reel to Instagram." },
      { status: 500 }
    );
  }
}
