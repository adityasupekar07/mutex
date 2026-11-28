import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class NoAudioStreamError extends Error {
  constructor(message = "The uploaded video does not contain an audio track.") {
    super(message);
    this.name = "NoAudioStreamError";
  }
}

/**
 * Runs a callback inside an isolated temporary directory and guarantees cleanup.
 */
export async function withTempDir<T>(
  fn: (dir: string) => Promise<T>
): Promise<T> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "caption-studio-"));
  try {
    return await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

/**
 * Extracts a compact 16 kHz mono MP3 audio track from a video file using FFmpeg.
 */
export async function extractAudioToMp3(
  inputPath: string,
  outputPath: string
): Promise<void> {
  try {
    await execFileAsync(
      "ffmpeg",
      [
        "-y",
        "-i",
        inputPath,
        "-vn",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-b:a",
        "64k",
        outputPath,
      ],
      { timeout: 120_000, maxBuffer: 1024 * 1024 * 4 }
    );
  } catch (err) {
    const stderr =
      typeof err === "object" && err !== null && "stderr" in err
        ? String((err as { stderr?: unknown }).stderr ?? "")
        : "";

    if (
      stderr.includes("Output file does not contain any stream") ||
      stderr.includes("does not contain any stream") ||
      stderr.includes("matches no streams")
    ) {
      throw new NoAudioStreamError();
    }

    throw new Error("FFmpeg failed to extract audio from the video.");
  }
}

/**
 * Burns an ASS subtitle file into a video using FFmpeg and outputs an MP4.
 */
export async function burnSubtitlesIntoVideo(
  videoPath: string,
  assPath: string,
  outputPath: string
): Promise<void> {
  const escapedAssPath = assPath
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'");

  await execFileAsync(
    "ffmpeg",
    [
      "-y",
      "-i",
      videoPath,
      "-vf",
      `ass='${escapedAssPath}'`,
      "-c:v",
      "libx264",
      "-preset",
      "medium",
      "-crf",
      "14",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "320k",
      "-movflags",
      "+faststart",
      outputPath,
    ],
    { timeout: 300_000, maxBuffer: 1024 * 1024 * 8 }
  );
}
