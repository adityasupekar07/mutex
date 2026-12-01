"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

type CaptionOverlayProps = {
  segment: CaptionSegment | null;
  style: CaptionStyle;
  videoRef?: RefObject<HTMLVideoElement | null>;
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
  anton: "font-caption-anton",
  oswald: "font-caption-oswald",
  montserrat: "font-caption-montserrat",
  poppins: "font-caption-poppins",
  cinzel: "font-caption-cinzel",
  lora: "font-caption-lora",
  jetbrains: "font-caption-jetbrains",
  bangers: "font-caption-bangers",
};

export default function CaptionOverlay({
  segment,
  style,
  videoRef,
  onPositionChange,
}: CaptionOverlayProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [frameBox, setFrameBox] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const computeFrameBox = () => {
      const cw = outer.clientWidth;
      const ch = outer.clientHeight;
      if (cw <= 0 || ch <= 0) return;

      const vid = videoRef?.current;
      const vw = vid?.videoWidth ?? 0;
      const vh = vid?.videoHeight ?? 0;

      if (vw > 0 && vh > 0) {
        const containerAspect = cw / ch;
        const videoAspect = vw / vh;
        if (videoAspect > containerAspect) {
          const renderedW = cw;
          const renderedH = cw / videoAspect;
          setFrameBox({
            left: 0,
            top: (ch - renderedH) / 2,
            width: renderedW,
            height: renderedH,
          });
        } else {
          const renderedH = ch;
          const renderedW = ch * videoAspect;
          setFrameBox({
            left: (cw - renderedW) / 2,
            top: 0,
            width: renderedW,
            height: renderedH,
          });
        }
      } else {
        setFrameBox({ left: 0, top: 0, width: cw, height: ch });
      }
    };

    computeFrameBox();
    const ro = new ResizeObserver(computeFrameBox);
    ro.observe(outer);

    const vid = videoRef?.current;
    vid?.addEventListener("loadedmetadata", computeFrameBox);
    window.addEventListener("resize", computeFrameBox);

    return () => {
      ro.disconnect();
      vid?.removeEventListener("loadedmetadata", computeFrameBox);
      window.removeEventListener("resize", computeFrameBox);
    };
  }, [videoRef, segment?.id]);

  if (!segment || !segment.text.trim()) return null;

  const fontScale = frameBox
    ? Math.max(0.55, Math.min(2.6, frameBox.height / 420))
    : 1;
  const scaledFontSize = Math.round(style.fontSize * fontScale);
  const scaledLetterSpacing = Number((style.letterSpacing * fontScale).toFixed(2));

  const fontClass = FONT_CLASS_MAP[style.fontFamily] ?? "font-caption-sans";

  const weightClass =
    style.fontWeight === "extrabold"
      ? "font-extrabold"
      : style.fontWeight === "bold"
        ? "font-bold"
        : "font-normal";

  const topPercent =
    segment.verticalOffset ??
    (style.position === "center" && style.verticalOffset === 84
      ? 50
      : style.verticalOffset);
  const leftPercent = segment.horizontalOffset ?? style.horizontalOffset ?? 50;

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!onPositionChange || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const rawX =
      ((clientX - dragOffsetRef.current.dx - rect.left) / rect.width) * 100;
    const rawY =
      ((clientY - dragOffsetRef.current.dy - rect.top) / rect.height) * 100;

    onPositionChange({
      horizontalOffset: Math.round(Math.max(8, Math.min(92, rawX))),
      verticalOffset: Math.round(Math.max(8, Math.min(92, rawY))),
    });
  };

  return (
    <div
      ref={outerRef}
      aria-live="polite"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      <div
        ref={containerRef}
        style={
          frameBox
            ? {
                left: `${frameBox.left}px`,
                top: `${frameBox.top}px`,
                width: `${frameBox.width}px`,
                height: `${frameBox.height}px`,
              }
            : undefined
        }
        className={frameBox ? "absolute overflow-hidden" : "absolute inset-0 overflow-hidden"}
      >
      <div
        onPointerDown={(event) => {
          if (!onPositionChange || !containerRef.current) return;
          event.preventDefault();
          event.stopPropagation();
          const rect = containerRef.current.getBoundingClientRect();
          const centerX = rect.left + (leftPercent / 100) * rect.width;
          const centerY = rect.top + (topPercent / 100) * rect.height;
          dragOffsetRef.current = {
            dx: event.clientX - centerX,
            dy: event.clientY - centerY,
          };
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Ignore if pointer capture is unsupported
          }
          setIsDragging(true);
        }}
        onPointerMove={(event) => {
          if (!isDragging || !onPositionChange) return;
          event.preventDefault();
          event.stopPropagation();
          updateFromPointer(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (!isDragging) return;
          event.stopPropagation();
          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            // Ignore if already released
          }
          setIsDragging(false);
        }}
        onPointerCancel={() => setIsDragging(false)}
        style={{
          left: `${leftPercent}%`,
          top: `${topPercent}%`,
          transform: "translate(-50%, -50%)",
          touchAction: "none",
        }}
        title={onPositionChange ? "Drag anywhere on video to position captions" : undefined}
        className={`group absolute max-w-[96%] p-1.5 sm:p-0 ${
          onPositionChange
            ? "pointer-events-auto touch-none cursor-grab select-none active:cursor-grabbing"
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
            fontSize: `${scaledFontSize}px`,
            letterSpacing: `${scaledLetterSpacing}px`,
            textAlign: style.textAlign,
            textShadow: style.outline
              ? "0 2px 6px rgba(0, 0, 0, 0.9), 0 0 2px rgba(0, 0, 0, 0.95)"
              : "none",
          }}
          className={`relative whitespace-nowrap rounded-lg px-4 py-1.5 leading-snug shadow-lg transition-shadow duration-100 ${fontClass} ${weightClass} ${
            style.italic ? "italic" : ""
          } ${style.uppercase ? "uppercase" : ""}`}
        >
          {segment.text
            .trim()
            .split(/\s+/)
            .map((word, wIdx, arr) => {
              const wStyle = segment.wordStyles?.[String(wIdx)];
              const wFontClass = wStyle?.fontFamily
                ? FONT_CLASS_MAP[wStyle.fontFamily]
                : "";
              const displayWord =
                style.uppercase || wStyle?.uppercase ? word.toUpperCase() : word;
              const wordScaledSize = wStyle?.fontSize
                ? Math.max(10, Math.round(wStyle.fontSize * fontScale))
                : undefined;

              return (
                <span key={`${segment.id}-ov-${wIdx}`}>
                  <span
                    style={{
                      ...(wordScaledSize ? { fontSize: `${wordScaledSize}px` } : {}),
                      ...(wStyle?.textColor ? { color: wStyle.textColor } : {}),
                      ...(wStyle?.highlightColor
                        ? {
                            backgroundColor: wStyle.highlightColor,
                            padding: "1px 6px",
                            borderRadius: "6px",
                            textShadow: "none",
                          }
                        : {}),
                    }}
                    className={`${wFontClass} ${wStyle?.bold ? "font-extrabold" : ""} ${
                      wStyle?.italic ? "italic" : ""
                    } ${wStyle?.underline ? "underline decoration-2 underline-offset-4" : ""}`}
                  >
                    {displayWord}
                  </span>
                  {wIdx < arr.length - 1 ? " " : ""}
                </span>
              );
            })}
        </p>
      </div>
      </div>
    </div>
  );
}
