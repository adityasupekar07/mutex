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
let ffmpegBinPromise: Promise<string> | null = null;
let ffprobeBinPromise: Promise<string> | null = null;
let pythonPillowBinPromise: Promise<string> | null = null;

async function resolveExecutable(candidates: string[]): Promise<string> {
  for (const bin of candidates) {
    if (!bin) continue;
    try {
      await execFileAsync(bin, ["-version"], { timeout: 5_000 });
      return bin;
    } catch {
      // Try next candidate
    }
  }
  return candidates[candidates.length - 1] ?? "ffmpeg";
}

async function getFfmpegBin(): Promise<string> {
  if (!ffmpegBinPromise) {
    ffmpegBinPromise = resolveExecutable([
      process.env.FFMPEG_BIN ?? "",
      "/opt/homebrew/bin/ffmpeg",
      "/usr/local/bin/ffmpeg",
      "ffmpeg",
    ]);
  }
  return ffmpegBinPromise;
}

async function getFfprobeBin(): Promise<string> {
  if (!ffprobeBinPromise) {
    ffprobeBinPromise = resolveExecutable([
      process.env.FFPROBE_BIN ?? "",
      "/opt/homebrew/bin/ffprobe",
      "/usr/local/bin/ffprobe",
      "ffprobe",
    ]);
  }
  return ffprobeBinPromise;
}

async function getPythonWithPillow(): Promise<string> {
  if (!pythonPillowBinPromise) {
    pythonPillowBinPromise = (async () => {
      const candidates = [
        process.env.PYTHON_BIN ?? "",
        "/opt/anaconda3/bin/python3",
        "/opt/homebrew/bin/python3",
        "/usr/local/bin/python3",
        "python3",
        "/usr/bin/python3",
      ].filter(Boolean);

      for (const bin of candidates) {
        try {
          await execFileAsync(bin, ["-c", "import PIL"], { timeout: 5_000 });
          return bin;
        } catch {
          // Try next Python binary
        }
      }
      throw new Error(
        "No Python 3 environment with Pillow (PIL) found for caption rendering."
      );
    })();
  }
  return pythonPillowBinPromise;
}

/**
 * Detects once whether the local FFmpeg binary includes the libass `ass` filter.
 */
async function hasAssFilter(): Promise<boolean> {
  if (!assFilterSupportPromise) {
    assFilterSupportPromise = (async () => {
      try {
        const ffmpeg = await getFfmpegBin();
        const { stdout } = await execFileAsync(
          ffmpeg,
          ["-hide_banner", "-filters"],
          { timeout: 10_000 }
        );
        return /\bass\b/.test(stdout);
      } catch {
        return false;
      }
    })();
  }
  return assFilterSupportPromise;
}

interface VideoStreamInfo {
  width: number;
  height: number;
}

/**
 * Probes the input video's display dimensions (accounting for rotation) via ffprobe.
 */
async function probeVideoDimensions(videoPath: string): Promise<VideoStreamInfo> {
  try {
    const ffprobe = await getFfprobeBin();
    const { stdout } = await execFileAsync(
      ffprobe,
      [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height:stream_side_data=rotation",
        "-of",
        "json",
        videoPath,
      ],
      { timeout: 15_000 }
    );
    const parsed = JSON.parse(stdout) as {
      streams?: Array<{
        width?: number;
        height?: number;
        side_data_list?: Array<{ rotation?: number }>;
      }>;
    };
    const stream = parsed.streams?.[0];
    if (stream?.width && stream?.height) {
      const rotation = Math.abs(stream.side_data_list?.[0]?.rotation ?? 0);
      const isSwapped = rotation === 90 || rotation === 270;
      const rawW = isSwapped ? stream.height : stream.width;
      const rawH = isSwapped ? stream.width : stream.height;
      return {
        width: rawW - (rawW % 2),
        height: rawH - (rawH % 2),
      };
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
        "anton": [
            "/System/Library/Fonts/Supplemental/Impact.ttf",
            "/System/Library/Fonts/Supplemental/Arial Black.ttf",
        ],
        "oswald": [
            "/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial Narrow.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ],
        "montserrat": [
            "/System/Library/Fonts/HelveticaNeue.ttc",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        ],
        "poppins": [
            "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf",
            "/System/Library/Fonts/HelveticaNeue.ttc",
        ],
        "cinzel": [
            "/System/Library/Fonts/Supplemental/Georgia Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Georgia.ttf",
        ],
        "lora": [
            "/System/Library/Fonts/Supplemental/Georgia.ttf",
            "/System/Library/Fonts/Supplemental/Times New Roman.ttf",
        ],
        "jetbrains": [
            "/System/Library/Fonts/Menlo.ttc",
            "/System/Library/Fonts/Supplemental/Courier New Bold.ttf",
        ],
        "bangers": [
            "/System/Library/Fonts/Supplemental/Impact.ttf",
            "/System/Library/Fonts/Supplemental/Comic Sans MS Bold.ttf",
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
    v_offset = float(style.get("verticalOffset", 84))
    h_offset = float(style.get("horizontalOffset", 50))

    dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
    dummy_draw = ImageDraw.Draw(dummy)
    max_text_w = max(120, int(width * 0.84))
    pad_x = max(10, int(round(font_size * 0.55)))
    pad_y = max(6, int(round(font_size * 0.35)))
    line_gap = max(4, int(round(font_size * 0.25)))

    overlays = []
    valid_segs = [
        seg for seg in segments
        if (seg.get("text") or "").strip() and float(seg.get("end", 0)) > float(seg.get("start", 0))
    ]
    valid_segs.sort(key=lambda s: float(s.get("start", 0)))

    blank_file = os.path.join(out_dir, "blank.png")
    Image.new("RGBA", (width, height), (0, 0, 0, 0)).save(blank_file, "PNG")

    concat_lines = ["ffconcat version 1.0"]
    cursor = 0.0

    for idx, seg in enumerate(valid_segs):
        text = (seg.get("text") or "").strip()
        is_upper = bool(style.get("uppercase", False))
        words = text.split()
        if not words:
            continue
        start = max(cursor, float(seg.get("start", 0)))
        end = float(seg.get("end", 0))
        if end - start < 0.04:
            continue

        if start - cursor > 0.02:
            concat_lines.append("file 'blank.png'")
            concat_lines.append(f"duration {start - cursor:.3f}")

        word_styles = seg.get("wordStyles") or {}
        seg_h = float(seg.get("horizontalOffset", h_offset))
        seg_v = float(seg.get("verticalOffset", v_offset))
        base_family = style.get("fontFamily", "sans")
        space_w = max(6, int(round(font_size * 0.28)))

        def measure_words(cur_size):
            total_w = 0
            max_h = 0
            scale_ratio = cur_size / float(font_size) if font_size > 0 else 1.0
            items = []
            for w_idx, raw_w in enumerate(words):
                ws = word_styles.get(str(w_idx)) or {}
                w_text = raw_w.upper() if (is_upper or ws.get("uppercase")) else raw_w
                w_bold = bool(ws.get("bold")) or bold
                w_fam = ws.get("fontFamily") or base_family
                raw_w_size = ws.get("fontSize")
                w_size = max(12, int(round(float(raw_w_size) * scale * scale_ratio))) if raw_w_size else cur_size
                w_font = load_font(w_fam, w_bold, w_size)
                w_stroke = max(1, int(round(w_size * 0.08))) if (outline and not ws.get("highlightColor")) else 0
                bb = dummy_draw.textbbox((0, 0), w_text, font=w_font, stroke_width=w_stroke)
                ww = bb[2] - bb[0]
                wh = bb[3] - bb[1]
                hl_pad_x = max(5, int(round(w_size * 0.2))) if ws.get("highlightColor") else 0
                items.append((w_text, ws, w_font, w_stroke, ww, wh, bb[0], bb[1], hl_pad_x, w_size))
                total_w += ww + hl_pad_x * 2 + (space_w if w_idx > 0 else 0)
                max_h = max(max_h, wh)
            return items, total_w, max_h

        cur_size = font_size
        word_items, lw, lh = measure_words(cur_size)
        max_single_w = max(120, int(width * 0.90))
        if lw > max_single_w and lw > 0:
            cur_size = max(12, int(font_size * (max_single_w / float(lw))))
            word_items, lw, lh = measure_words(cur_size)

        box_w = min(width, lw + pad_x * 2)
        box_h = min(height, lh + pad_y * 2)
        frame = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        draw = ImageDraw.Draw(frame)

        cx = int(round((seg_h / 100.0) * width))
        cy = int(round((seg_v / 100.0) * height))
        x = max(0, min(width - box_w, cx - box_w // 2))
        y = max(0, min(height - box_h, cy - box_h // 2))

        if bg_opacity > 0.02:
            radius = min(16, int(round(cur_size * 0.35)))
            draw.rounded_rectangle([(x, y), (x + box_w - 1, y + box_h - 1)], radius=radius, fill=bg_rgba)

        cur_x = x + pad_x
        cur_y = y + pad_y
        for w_idx, (w_text, ws, w_font, w_stroke, ww, wh, bx0, by0, hl_pad_x, w_size) in enumerate(word_items):
            word_y = cur_y + (lh - wh)
            if ws.get("highlightColor"):
                hl_rgba = hex_to_rgba(ws["highlightColor"], 1.0)
                draw.rounded_rectangle(
                    [(cur_x, word_y - 2), (cur_x + ww + hl_pad_x * 2, cur_y + lh + 2)],
                    radius=6,
                    fill=hl_rgba,
                )
            w_rgba = hex_to_rgba(ws["textColor"], 1.0) if ws.get("textColor") else text_rgba
            draw.text(
                (cur_x + hl_pad_x - bx0, word_y - by0),
                w_text,
                font=w_font,
                fill=w_rgba,
                stroke_width=w_stroke,
                stroke_fill=stroke_rgba if (outline and not ws.get("highlightColor")) else None,
            )
            if ws.get("underline"):
                ul_h = max(2, int(round(w_size * 0.08)))
                draw.rectangle(
                    [(cur_x + hl_pad_x, cur_y + lh + 1), (cur_x + hl_pad_x + ww, cur_y + lh + 1 + ul_h)],
                    fill=w_rgba,
                )
            cur_x += ww + hl_pad_x * 2 + space_w

        out_name = f"cap_{idx}.png"
        frame.save(os.path.join(out_dir, out_name), "PNG")
        concat_lines.append(f"file '{out_name}'")
        concat_lines.append(f"duration {end - start:.3f}")
        cursor = end
        overlays.append({"file": out_name, "start": round(start, 3), "end": round(end, 3), "x": x, "y": y})

    if overlays:
        concat_lines.append("file 'blank.png'")
        with open(os.path.join(out_dir, "captions.ffconcat"), "w", encoding="utf-8") as cf:
            cf.write("\\n".join(concat_lines) + "\\n")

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
  const ffmpeg = await getFfmpegBin();

  if (await hasAssFilter()) {
    const escapedAssPath = assPath
      .replace(/\\/g, "\\\\")
      .replace(/:/g, "\\:")
      .replace(/'/g, "\\'");

    await execFileAsync(
      ffmpeg,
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
  const probed = await probeVideoDimensions(videoPath);
  const segments = options?.segments ?? [];
  const style = options?.style;

  const frameDims: Record<string, VideoStreamInfo> = {
    "9:16": { width: 1080, height: 1920 },
    "16:9": { width: 1920, height: 1080 },
    "1:1": { width: 1080, height: 1080 },
    "4:5": { width: 1080, height: 1350 },
  };
  const ratio = style?.frameRatio ?? "original";
  const targetDims = frameDims[ratio] ?? probed;
  const { width, height } = targetDims;
  const baseFilter =
    ratio !== "original" && frameDims[ratio]
      ? `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}`
      : "scale=trunc(iw/2)*2:trunc(ih/2)*2";

  let overlays: RenderedOverlay[] = [];
  if (segments.length > 0 && style) {
    const pythonBin = await getPythonWithPillow();
    const payloadPath = path.join(workDir, "captions.json");
    const scriptPath = path.join(workDir, "render_captions.py");
    await fs.writeFile(
      payloadPath,
      JSON.stringify({ width, height, segments, style }),
      "utf8"
    );
    await fs.writeFile(scriptPath, RENDER_CAPTIONS_PY, "utf8");

    const { stdout } = await execFileAsync(
      pythonBin,
      [scriptPath, payloadPath, workDir],
      { timeout: 60_000, maxBuffer: 1024 * 1024 * 8 }
    );
    overlays = JSON.parse(stdout) as RenderedOverlay[];
  }

  if (overlays.length === 0) {
    await execFileAsync(
      ffmpeg,
      [
        "-y",
        "-i",
        videoPath,
        "-vf",
        "scale=trunc(iw/2)*2:trunc(ih/2)*2",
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

  const concatPath = path.join(workDir, "captions.ffconcat");

  await execFileAsync(
    ffmpeg,
    [
      "-y",
      "-i",
      videoPath,
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatPath,
      "-filter_complex",
      `[0:v]${baseFilter}[base];[base][1:v]overlay=0:0:eof_action=pass[vout]`,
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
