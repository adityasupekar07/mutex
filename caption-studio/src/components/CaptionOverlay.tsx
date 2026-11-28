"use client";

import { useRef, useState } from "react";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

type CaptionOverlayProps = {
  segment: CaptionSegment | null;
  style: CaptionStyle;
  onPositionChange?: (pos: {
    horizontalOffset: number;
    verticalOffset: number;
  }) => void;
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

export default function CaptionOverlay({
  segment,
  style,
  onPositionChange,
}: CaptionOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  if (!segment || !segment.text.trim()) return null;

  const fontClass = FONT_CLASS_MAP[style.fontFamily] ?? "font-caption-sans";

  const weightClass =
    style.fontWeight === "extrabold"
      ? "font-extrabold"
      : style.fontWeight === "bold"
        ? "font-bold"
        : "font-normal";

  const topPercent =
    style.position === "center" && style.verticalOffset === 84
      ? 50
      : style.verticalOffset;
  const leftPercent = style.horizontalOffset ?? 50;

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!onPositionChange || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;

    onPositionChange({
      horizontalOffset: Math.round(Math.max(8, Math.min(92, rawX))),
      verticalOffset: Math.round(Math.max(8, Math.min(92, rawY))),
    });
  };

  return (
    <div
      ref={containerRef}
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <div
        onPointerDown={(event) => {
          if (!onPositionChange) return;
          event.stopPropagation();
          event.currentTarget.setPointerCapture(event.pointerId);
          setIsDragging(true);
          updateFromPointer(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (!isDragging || !onPositionChange) return;
          event.stopPropagation();
          updateFromPointer(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (!isDragging) return;
          event.stopPropagation();
          event.currentTarget.releasePointerCapture(event.pointerId);
          setIsDragging(false);
        }}
        onPointerCancel={() => setIsDragging(false)}
        style={{
          left: `${leftPercent}%`,
          top: `${topPercent}%`,
          transform: "translate(-50%, -50%)",
        }}
        title={onPositionChange ? "Drag anywhere on video to position captions" : undefined}
        className={`group absolute max-w-[88%] ${
          onPositionChange
            ? "pointer-events-auto cursor-grab select-none active:cursor-grabbing"
            : "pointer-events-none"
        }`}
      >
        {onPositionChange && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-1.5 rounded-xl border border-dashed transition ${
              isDragging
                ? "border-sky-400 bg-sky-400/10 opacity-100"
                : "border-white/70 opacity-0 group-hover:opacity-100"
            }`}
          />
        )}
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
          className={`relative rounded-lg px-4 py-1.5 leading-snug shadow-lg transition-shadow duration-100 ${fontClass} ${weightClass} ${
            style.italic ? "italic" : ""
          } ${style.uppercase ? "uppercase" : ""}`}
        >
          {segment.text}
        </p>
      </div>
    </div>
  );
}
