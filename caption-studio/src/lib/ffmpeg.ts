import "server-only";
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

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

let assFilterSupportPromise: Promise<boolean> | null = null;

/**
 * Detects once whether the local FFmpeg binary includes the libass `ass` filter.
 */
async function hasAssFilter(): Promise<boolean> {
  if (!assFilterSupportPromise) {
    assFilterSupportPromise = execFileAsync("ffmpeg", ["-hide_banner", "-filters"], {
      timeout: 10_000,
    })
      .then(({ stdout }) => /\bass\b/.test(stdout))
      .catch(() => false);
  }
  return assFilterSupportPromise;
}

interface VideoStreamInfo {
  width: number;
  height: number;
}

/**
 * Probes the input video's display dimensions via ffprobe.
 */
async function probeVideoDimensions(videoPath: string): Promise<VideoStreamInfo> {
  try {
    const { stdout } = await execFileAsync(
      "ffprobe",
      [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height",
        "-of",
        "json",
        videoPath,
      ],
      { timeout: 15_000 }
    );
    const parsed = JSON.parse(stdout) as {
      streams?: Array<{ width?: number; height?: number }>;
    };
    const stream = parsed.streams?.[0];
    if (stream?.width && stream?.height) {
      return { width: stream.width, height: stream.height };
    }
  } catch {
    // Fallback to 720p dimensions if ffprobe fails.
  }
  return { width: 1280, height: 720 };
}

const RENDER_CAPTIONS_PY = `
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

def hex_to_rgba(hex_str, opacity=1.0):
    clean = (hex_str or "#ffffff").lstrip("#")
    if len(clean) != 6:
        clean = "ffffff"
    r = int(clean[0:2], 16)
    g = int(clean[2:4], 16)
    b = int(clean[4:6], 16)
    a = max(0, min(255, int(round(opacity * 255))))
    return (r, g, b, a)

def load_font(family, bold, size):
    candidates = {
        "sans": [
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/Helvetica.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ],
        "serif": [
            "/System/Library/Fonts/Supplemental/Georgia Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Georgia.ttf",
            "/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        ],
        "mono": [
            "/System/Library/Fonts/Supplemental/Courier New Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Courier New.ttf",
            "/System/Library/Fonts/Menlo.ttc",
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        ],
        "display": [
            "/System/Library/Fonts/Supplemental/Impact.ttf",
            "/System/Library/Fonts/Supplemental/Arial Black.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ],
        "modern": [
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        ],
        "hand": [
            "/System/Library/Fonts/Supplemental/Comic Sans MS Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Comic Sans MS.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf",
        ],
    }
    for p in candidates.get(family, candidates["sans"]) + candidates["sans"]:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()

def wrap_lines(draw, text, font, max_width, stroke_w):
    lines = []
    for para in text.splitlines() or [""]:
        words = para.split()
        if not words:
            continue
        cur = words[0]
        for w in words[1:]:
            test = cur + " " + w
            bbox = draw.textbbox((0, 0), test, font=font, stroke_width=stroke_w)
            if (bbox[2] - bbox[0]) <= max_width:
                cur = test
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines

def main():
    payload_path = sys.argv[1]
    out_dir = sys.argv[2]
    with open(payload_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    width = int(data["width"])
    height = int(data["height"])
    style = data["style"]
    segments = data["segments"]

    scale = max(0.4, height / 720.0)
    font_size = max(16, int(round(float(style.get("fontSize", 28)) * scale)))
    bold = style.get("fontWeight", "bold") != "normal"
    font = load_font(style.get("fontFamily", "sans"), bold, font_size)

    text_rgba = hex_to_rgba(style.get("textColor", "#ffffff"), 1.0)
    bg_opacity = float(style.get("backgroundOpacity", 0.75))
    bg_rgba = hex_to_rgba(style.get("backgroundColor", "#000000"), bg_opacity)
    outline = bool(style.get("outline", True))
    stroke_w = max(2, int(round(font_size * 0.08))) if outline else 0
    stroke_rgba = (0, 0, 0, 230)

    position = style.get("position", "bottom")
    align = style.get("textAlign", "center")
    v_offset = float(style.get("verticalOffset", 88))

    dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    dummy_draw = ImageDraw.Draw(dummy)
    max_text_w = max(120, int(width * 0.84))
    pad_x = max(10, int(round(font_size * 0.55)))
    pad_y = max(6, int(round(font_size * 0.35)))
    line_gap = max(4, int(round(font_size * 0.25)))

    overlays = []
    for idx, seg in enumerate(segments):
        text = (seg.get("text") or "").strip()
        start = float(seg.get("start", 0))
        end = float(seg.get("end", 0))
        if not text or end <= start:
            continue

        lines = wrap_lines(dummy_draw, text, font, max_text_w, stroke_w)
        if not lines:
            continue

        line_metrics = []
        max_w = 0
        total_h = 0
        for i, line in enumerate(lines):
            bbox = dummy_draw.textbbox((0, 0), line, font=font, stroke_width=stroke_w)
            lw = bbox[2] - bbox[0]
            lh = bbox[3] - bbox[1]
            line_metrics.append((line, lw, lh, bbox[0], bbox[1]))
            max_w = max(max_w, lw)
            total_h += lh + (line_gap if i > 0 else 0)

        box_w = min(width, max_w + pad_x * 2)
        box_h = min(height, total_h + pad_y * 2)
        img = Image.new("RGBA", (box_w, box_h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)

        if bg_opacity > 0.02:
            radius = min(16, int(round(font_size * 0.35)))
            draw.rounded_rectangle([(0, 0), (box_w - 1, box_h - 1)], radius=radius, fill=bg_rgba)

        cur_y = pad_y
        for line, lw, lh, bx0, by0 in line_metrics:
            if align == "left":
                lx = pad_x - bx0
            elif align == "right":
                lx = box_w - pad_x - lw - bx0
            else:
                lx = (box_w - lw) // 2 - bx0
            draw.text(
                (lx, cur_y - by0),
                line,
                font=font,
                fill=text_rgba,
                stroke_width=stroke_w,
                stroke_fill=stroke_rgba if outline else None,
            )
            cur_y += lh + line_gap

        if align == "left":
            x = int(round(width * 0.06))
        elif align == "right":
            x = max(0, width - box_w - int(round(width * 0.06)))
        else:
            x = max(0, (width - box_w) // 2)

        if position == "top":
            y = max(0, min(height - box_h, int(round((v_offset / 100.0) * height))))
        elif position == "center":
            y = max(0, (height - box_h) // 2)
        else:
            y = max(0, min(height - box_h, int(round((v_offset / 100.0) * height)) - box_h))

        out_file = os.path.join(out_dir, f"cap_{idx}.png")
        img.save(out_file, "PNG")
        overlays.append({"file": out_file, "start": round(start, 3), "end": round(end, 3), "x": x, "y": y})

    print(json.dumps(overlays))

if __name__ == "__main__":
    main()
`;

interface RenderedOverlay {
  file: string;
  start: number;
  end: number;
  x: number;
  y: number;
}

/**
 * Burns captions into a video using FFmpeg's `ass` filter when available, or
 * falls back to Pillow-rendered PNG overlays when FFmpeg lacks `libass`.
 */
export async function burnSubtitlesIntoVideo(
  videoPath: string,
  assPath: string,
  outputPath: string,
  options?: { segments?: CaptionSegment[]; style?: CaptionStyle }
): Promise<void> {
  if (await hasAssFilter()) {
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
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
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
    return;
  }

  const workDir = path.dirname(outputPath);
  const { width, height } = await probeVideoDimensions(videoPath);
  const segments = options?.segments ?? [];
  const style = options?.style;

  let overlays: RenderedOverlay[] = [];
  if (segments.length > 0 && style) {
    const payloadPath = path.join(workDir, "captions.json");
    const scriptPath = path.join(workDir, "render_captions.py");
    await fs.writeFile(
      payloadPath,
      JSON.stringify({ width, height, segments, style }),
      "utf8"
    );
    await fs.writeFile(scriptPath, RENDER_CAPTIONS_PY, "utf8");

    const { stdout } = await execFileAsync(
      "python3",
      [scriptPath, payloadPath, workDir],
      { timeout: 60_000, maxBuffer: 1024 * 1024 * 8 }
    );
    overlays = JSON.parse(stdout) as RenderedOverlay[];
  }

  if (overlays.length === 0) {
    await execFileAsync(
      "ffmpeg",
      [
        "-y",
        "-i",
        videoPath,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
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
    return;
  }

  const inputArgs: string[] = ["-y", "-i", videoPath];
  const filterSteps: string[] = [];
  let prevLabel = "[0:v]";

  overlays.forEach((ov, idx) => {
    inputArgs.push("-i", ov.file);
    const inputIdx = idx + 1;
    const outLabel = idx === overlays.length - 1 ? "[vout]" : `[v${idx}]`;
    filterSteps.push(
      `${prevLabel}[${inputIdx}:v]overlay=x=${ov.x}:y=${ov.y}:enable='between(t,${ov.start},${ov.end})'${outLabel}`
    );
    prevLabel = outLabel;
  });

  await execFileAsync(
    "ffmpeg",
    [
      ...inputArgs,
      "-filter_complex",
      filterSteps.join(";"),
      "-map",
      "[vout]",
      "-map",
      "0:a?",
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
