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

export default function CaptionOverlay({ segment, style }: CaptionOverlayProps) {
  if (!segment || !segment.text.trim()) return null;

  const positionClass =
    style.position === "top"
      ? "top-5"
      : style.position === "center"
        ? "top-1/2 -translate-y-1/2"
        : "bottom-14";

  const fontClass =
    style.fontFamily === "serif"
      ? "font-serif"
      : style.fontFamily === "mono"
        ? "font-mono"
        : "font-sans";

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none absolute inset-x-4 z-10 flex justify-center ${positionClass}`}
    >
      <p
        style={{
          color: style.textColor,
          backgroundColor: hexToRgba(
            style.backgroundColor,
            style.backgroundOpacity
          ),
          fontSize: `${style.fontSize}px`,
          textShadow: style.outline
            ? "0 2px 6px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95)"
            : "none",
        }}
        className={`max-w-[90%] rounded-lg px-4 py-1.5 text-center font-semibold leading-snug shadow-lg transition-all duration-100 ${fontClass}`}
      >
        {segment.text}
      </p>
    </div>
  );
}
