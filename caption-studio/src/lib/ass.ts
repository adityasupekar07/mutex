import type { CaptionSegment, CaptionStyle } from "@/types/captions";

function formatAssTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = Math.floor(safe % 60);
  const centis = Math.floor((safe % 1) * 100);

  return (
    `${hours}:` +
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}.` +
    `${String(centis).padStart(2, "0")}`
  );
}

/**
 * Converts #RRGGBB + opacity (0..1) into ASS &HAABBGGRR format (00=opaque, FF=transparent).
 */
function hexToAssColor(hex: string, opacity = 1): string {
  const clean = hex.replace("#", "");
  const r = clean.length === 6 ? clean.slice(0, 2) : "FF";
  const g = clean.length === 6 ? clean.slice(2, 4) : "FF";
  const b = clean.length === 6 ? clean.slice(4, 6) : "FF";
  const alphaByte = Math.round((1 - Math.max(0, Math.min(1, opacity))) * 255);
  const aa = alphaByte.toString(16).toUpperCase().padStart(2, "0");
  return `&H${aa}${b.toUpperCase()}${g.toUpperCase()}${r.toUpperCase()}`;
}

function escapeAssText(text: string): string {
  return text
    .replace(/\r?\n/g, "\\N")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}");
}

/**
 * Converts caption segments and style into an ASS subtitle script for FFmpeg burn-in.
 */
export function segmentsToAss(
  segments: CaptionSegment[],
  style: CaptionStyle
): string {
  const fontName =
    style.fontFamily === "serif"
      ? "Georgia"
      : style.fontFamily === "mono"
        ? "Courier New"
        : "Arial";

  const alignment =
    style.position === "top" ? 8 : style.position === "center" ? 5 : 2;
  const marginV = style.position === "center" ? 0 : 42;

  const primaryColour = hexToAssColor(style.textColor, 1);
  const backColour = hexToAssColor(
    style.backgroundColor,
    style.backgroundOpacity
  );
  const outlineColour = hexToAssColor("#000000", style.outline ? 0.9 : 0);

  // BorderStyle=3 draws a solid/semi-transparent box behind text when opacity > 0
  const useBox = style.backgroundOpacity > 0.02;
  const borderStyle = useBox ? 3 : 1;
  const outlineSize = useBox ? 6 : style.outline ? 2 : 0;
  const shadowSize = style.outline ? 1 : 0;

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${Math.round(style.fontSize * 1.4)},${primaryColour},${primaryColour},${outlineColour},${backColour},-1,0,0,0,100,100,0,0,${borderStyle},${outlineSize},${shadowSize},${alignment},40,40,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const events = segments
    .filter((seg) => seg.text.trim().length > 0)
    .map((seg) => {
      const start = formatAssTime(seg.start);
      const end = formatAssTime(Math.max(seg.end, seg.start + 0.1));
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${escapeAssText(seg.text.trim())}`;
    });

  return `${header}\n${events.join("\n")}\n`;
}
