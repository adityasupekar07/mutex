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
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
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
  const fontMap: Record<CaptionStyle["fontFamily"], string> = {
    sans: "Arial",
    serif: "Georgia",
    mono: "Courier New",
    display: "Impact",
    modern: "Helvetica Neue",
    hand: "Comic Sans MS",
    anton: "Impact",
    oswald: "Arial Narrow",
    montserrat: "Helvetica Neue",
    poppins: "Arial",
    cinzel: "Georgia",
    lora: "Georgia",
    jetbrains: "Courier New",
    bangers: "Impact",
  };
  const fontName = fontMap[style.fontFamily] ?? "Arial";

  // ASS Alignment: 1=BL, 2=BC, 3=BR, 4=ML, 5=MC, 6=MR, 7=TL, 8=TC, 9=TR
  const colOffset =
    style.textAlign === "left" ? 0 : style.textAlign === "right" ? 2 : 1;
  const rowBase =
    style.position === "top" ? 7 : style.position === "center" ? 4 : 1;
  const alignment = rowBase + colOffset;

  const playResY = 720;
  const marginV =
    style.position === "top"
      ? Math.round((style.verticalOffset / 100) * playResY)
      : style.position === "bottom"
        ? Math.round(((100 - style.verticalOffset) / 100) * playResY)
        : 0;

  const primaryColour = hexToAssColor(style.textColor, 1);
  const backColour = hexToAssColor(
    style.backgroundColor,
    style.backgroundOpacity
  );
  const outlineColour = hexToAssColor("#000000", style.outline ? 0.9 : 0);

  const boldFlag = style.fontWeight === "normal" ? 0 : -1;
  const italicFlag = style.italic ? -1 : 0;

  // BorderStyle=3 draws a solid/semi-transparent box behind text when opacity > 0
  const useBox = style.backgroundOpacity > 0.02;
  const borderStyle = useBox ? 3 : 1;
  const outlineSize = useBox ? 6 : style.outline ? 2 : 0;
  const shadowSize = style.outline ? 1 : 0;

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: ${playResY}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${Math.round(style.fontSize * 1.4)},${primaryColour},${primaryColour},${outlineColour},${backColour},${boldFlag},${italicFlag},0,0,100,100,${style.letterSpacing},0,${borderStyle},${outlineSize},${shadowSize},${alignment},40,40,${Math.max(0, marginV)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

  const events = segments
    .filter((seg) => seg.text.trim().length > 0)
    .map((seg) => {
      const start = formatAssTime(seg.start);
      const end = formatAssTime(Math.max(seg.end, seg.start + 0.1));
      const segPosX = Math.round(((seg.horizontalOffset ?? style.horizontalOffset ?? 50) / 100) * 1280);
      const segPosY = Math.round(((seg.verticalOffset ?? style.verticalOffset) / 100) * playResY);
      const words = seg.text.trim().split(/\s+/).filter(Boolean);
      const formattedWords = words.map((rawWord, wIdx) => {
        const ws = seg.wordStyles?.[String(wIdx)];
        const wordText = escapeAssText(
          style.uppercase || ws?.uppercase ? rawWord.toUpperCase() : rawWord
        );
        if (!ws) return wordText;

        const tags: string[] = [];
        const resetTags: string[] = [];
        if (ws.bold) {
          tags.push("\\b1");
          resetTags.push(`\\b${boldFlag === -1 ? 1 : 0}`);
        }
        if (ws.italic) {
          tags.push("\\i1");
          resetTags.push(`\\i${italicFlag === -1 ? 1 : 0}`);
        }
        if (ws.underline) {
          tags.push("\\u1");
          resetTags.push("\\u0");
        }
        if (ws.fontFamily) {
          tags.push(`\\fn${fontMap[ws.fontFamily] ?? fontName}`);
          resetTags.push(`\\fn${fontName}`);
        }
        if (ws.fontSize) {
          tags.push(`\\fs${Math.round(ws.fontSize * 1.4)}`);
          resetTags.push(`\\fs${Math.round(style.fontSize * 1.4)}`);
        }
        if (ws.textColor) {
          tags.push(`\\c${hexToAssColor(ws.textColor, 1)}`);
          resetTags.push(`\\c${primaryColour}`);
        }

        if (tags.length === 0) return wordText;
        return `{${tags.join("")}}${wordText}{${resetTags.join("")}}`;
      });
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,{\\an5\\pos(${segPosX},${segPosY})}${formattedWords.join(" ")}`;
    });

  return `${header}\n${events.join("\n")}\n`;
}
