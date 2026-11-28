import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getCurrentUser } from "@/lib/auth";
import {
  deductUserCredits,
  recordUserTask,
  refundUserCredits,
} from "@/lib/db";
import { TASK_COSTS } from "@/lib/plans";
import {
  chunkSegmentsToShortCues,
  wordsToShortCues,
  type WhisperWord,
} from "@/lib/captions/chunk";
import {
  extractAudioToMp3,
  NoAudioStreamError,
  withTempDir,
} from "@/lib/ffmpeg";
import { checkDistributedRateLimit } from "@/lib/rate-limit";
import { verifyVideoUpload } from "@/lib/security/file-signature";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import type { CaptionSegment, TranscriptionResponse } from "@/types/captions";

const MAX_WHISPER_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB Whisper limit

function getTranscriptionProvider() {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey && openaiKey !== "your_actual_api_key_here") {
    return { kind: "openai" as const, apiKey: openaiKey };
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    return { kind: "groq" as const, apiKey: groqKey };
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openrouterKey) {
    return { kind: "openrouter" as const, apiKey: openrouterKey };
  }

  return null;
}

async function transcribeWithOpenRouter(
  audioPath: string,
  apiKey: string
): Promise<TranscriptionResponse> {
  const audioBytes = await fsp.readFile(audioPath);
  const b64 = audioBytes.toString("base64");

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: 'Transcribe the speech in this audio accurately. Return ONLY valid JSON in this exact shape: {"text": "full transcript", "language": "en", "segments": [{"id": 0, "start": 0.0, "end": 2.5, "text": "segment text"}]}.',
            },
            {
              type: "input_audio",
              input_audio: { data: b64, format: "mp3" },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(
      errBody.error?.message ??
        `OpenRouter transcription failed with status ${res.status}.`
    );
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawContent = data.choices?.[0]?.message?.content ?? "";
  const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return { text: rawContent.trim(), segments: [] };
  }

  const parsed = JSON.parse(jsonMatch[0]) as {
    text?: string;
    language?: string;
    segments?: Array<{
      id?: number;
      start?: number;
      end?: number;
      text?: string;
    }>;
  };

  return {
    text: parsed.text ?? "",
    language: parsed.language,
    segments: chunkSegmentsToShortCues(
      (parsed.segments ?? [])
        .map((seg, idx) => ({
          id: typeof seg.id === "number" ? seg.id : idx,
          start: Number(seg.start ?? 0),
          end: Number(seg.end ?? 0),
          text: (seg.text ?? "").trim(),
        }))
        .filter((seg) => seg.text.length > 0)
    ),
  };
}

export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const originErr = verifyTrustedOrigin(req);
    if (originErr) return originErr;

    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please sign in to generate captions." },
        { status: 401 }
      );
    }

    const rl = await checkDistributedRateLimit(
      `transcribe:${user.id}`,
      10,
      10 * 60 * 1000
    );
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Transcription rate limit reached. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const provider = getTranscriptionProvider();
    if (!provider) {
      return NextResponse.json(
        {
          error:
            "No transcription API key configured. Add GROQ_API_KEY (free), OPENAI_API_KEY, or OPENROUTER_API_KEY to .env.local and restart the server.",
        },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const uploaded = formData.get("file");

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

    const creditCost = TASK_COSTS.transcribe;
    const creditRes = await deductUserCredits(user.id, creditCost);
    if (!creditRes.ok) {
      return NextResponse.json(
        {
          error: `Not enough credits (need ${creditCost}, have ${creditRes.credits}). Upgrade your plan in Account.`,
        },
        { status: 402 }
      );
    }

    let result: TranscriptionResponse;
    try {
      result = await withTempDir(async (tempDir) => {
      const inputPath = path.join(tempDir, `input${ext}`);
      const audioPath = path.join(tempDir, "audio.mp3");

      await pipeline(
        Readable.fromWeb(uploaded.stream() as unknown as WebReadableStream),
        fs.createWriteStream(inputPath)
      );

      await extractAudioToMp3(inputPath, audioPath);

      const audioStat = await fsp.stat(audioPath);
      if (audioStat.size === 0) {
        throw new NoAudioStreamError();
      }
      if (audioStat.size > MAX_WHISPER_AUDIO_BYTES) {
        return Promise.reject(
          new Error(
            "Extracted audio exceeds Whisper's 25 MB limit. Please upload a shorter video."
          )
        );
      }

      if (provider.kind === "openrouter") {
        return transcribeWithOpenRouter(audioPath, provider.apiKey);
      }

      const openai = new OpenAI({
        apiKey: provider.apiKey,
        baseURL:
          provider.kind === "groq"
            ? "https://api.groq.com/openai/v1"
            : undefined,
      });

      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(audioPath),
        model:
          provider.kind === "groq" ? "whisper-large-v3-turbo" : "whisper-1",
        response_format: "verbose_json",
        timestamp_granularities: ["word", "segment"],
      });

      const verboseResult = transcription as unknown as {
        words?: WhisperWord[];
        segments?: Array<{
          id?: number;
          start?: number;
          end?: number;
          text?: string;
        }>;
      };

      const rawWords = verboseResult.words ?? [];
      const rawSegments = verboseResult.segments ?? [];

      const segments: CaptionSegment[] =
        rawWords.length > 0
          ? wordsToShortCues(rawWords, 3)
          : chunkSegmentsToShortCues(
              rawSegments
                .map((seg, idx) => ({
                  id: typeof seg.id === "number" ? seg.id : idx,
                  start: typeof seg.start === "number" ? seg.start : 0,
                  end: typeof seg.end === "number" ? seg.end : 0,
                  text: (seg.text ?? "").trim(),
                }))
                .filter((seg) => seg.text.length > 0),
              3
            );

      const verboseMeta = transcription as unknown as {
        language?: string;
        duration?: number;
      };

      return {
        text: transcription.text ?? "",
        language: verboseMeta.language,
        duration: verboseMeta.duration,
        segments,
      };
    });
    } catch (innerErr) {
      await refundUserCredits(user.id, creditCost).catch(() => {});
      await recordUserTask({
        userId: user.id,
        type: "transcribe",
        title: `Transcribe: ${uploaded.name}`,
        videoName: uploaded.name,
        creditsUsed: 0,
        status: "failed",
      }).catch(() => {});
      throw innerErr;
    }

    await recordUserTask({
      userId: user.id,
      type: "transcribe",
      title: `Transcribed ${uploaded.name}`,
      videoName: uploaded.name,
      durationSeconds: result.duration,
      segmentsCount: result.segments.length,
      creditsUsed: creditCost,
      status: "completed",
    }).catch(() => {});

    return NextResponse.json({
      ...result,
      creditsRemaining: creditRes.credits,
    });
  } catch (error) {
    if (error instanceof NoAudioStreamError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof OpenAI.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          { error: "Invalid transcription API key configured on the server." },
          { status: 500 }
        );
      }
      if (error.status === 429) {
        return NextResponse.json(
          { error: "Transcription rate limit or quota exceeded. Please try again later." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: "Transcription service returned an error. Please try again." },
        { status: 502 }
      );
    }

    console.error("Transcribe route error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to transcribe the uploaded video.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
