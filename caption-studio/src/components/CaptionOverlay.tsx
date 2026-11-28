"use client";

import type { CaptionSegment, CaptionStyle } from "@/types/captions";

type CaptionOverlayProps = {
  segment: CaptionSegment | null;
  style: CaptionStyle;
};

function hexToRgba(hex: string, opacity: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) {
    return `rgba(0, 0, 0, ${opacity})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

const FONT_CLASS_MAP: Record<CaptionStyle["fontFamily"], string> = {
  sans: "font-caption-sans",
  serif: "font-caption-serif",
  mono: "font-caption-mono",
  display: "font-caption-display",
  modern: "font-caption-modern",
  hand: "font-caption-hand",
};

export default function CaptionOverlay({ segment, style }: CaptionOverlayProps) {
  if (!segment || !segment.text.trim()) return null;

  const fontClass = FONT_CLASS_MAP[style.fontFamily] ?? "font-caption-sans";

  const justifyClass =
    style.textAlign === "left"
      ? "justify-start"
      : style.textAlign === "right"
        ? "justify-end"
        : "justify-center";

  const weightClass =
    style.fontWeight === "extrabold"
      ? "font-extrabold"
      : style.fontWeight === "bold"
        ? "font-bold"
        : "font-normal";

  const topPercent =
    style.position === "center" ? 50 : style.verticalOffset;

  return (
    <div
      aria-live="polite"
      style={{ top: `${topPercent}%` }}
      className={`pointer-events-none absolute inset-x-4 z-10 flex -translate-y-1/2 ${justifyClass}`}
    >
      <p
        style={{
          color: style.textColor,
          backgroundColor: hexToRgba(
            style.backgroundColor,
            style.backgroundOpacity
          ),
          fontSize: `${style.fontSize}px`,
          letterSpacing: `${style.letterSpacing}px`,
          textAlign: style.textAlign,
          textShadow: style.outline
            ? "0 2px 6px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95)"
            : "none",
        }}
        className={`max-w-[90%] rounded-lg px-4 py-1.5 leading-snug shadow-lg transition-all duration-100 ${fontClass} ${weightClass} ${
          style.italic ? "italic" : ""
        } ${style.uppercase ? "uppercase" : ""}`}
      >
        {segment.text}
      </p>
    </div>
  );
}
