"use client";

import { useState } from "react";
import type {
  CaptionFontFamily,
  CaptionSegment,
  CaptionWordStyle,
} from "@/types/captions";

type CaptionListProps = {
  segments: CaptionSegment[];
  activeSegmentId: number | null;
  onSeek: (seconds: number) => void;
  onUpdateSegment: (
    id: number,
    patch: Partial<
      Pick<
        CaptionSegment,
        "text" | "start" | "end" | "wordStyles" | "horizontalOffset" | "verticalOffset"
      >
    >
  ) => void;
  onAddSegment: () => void;
  onDeleteSegment: (id: number) => void;
};

const WORD_FONT_OPTIONS: Array<{ value: CaptionFontFamily; label: string }> = [
  { value: "sans", label: "Geist Sans" },
  { value: "modern", label: "Grotesk" },
  { value: "display", label: "Bebas" },
  { value: "serif", label: "Playfair" },
  { value: "mono", label: "Mono" },
  { value: "hand", label: "Caveat" },
  { value: "anton", label: "Anton" },
  { value: "oswald", label: "Oswald" },
  { value: "montserrat", label: "Montserrat" },
  { value: "poppins", label: "Poppins" },
  { value: "cinzel", label: "Cinzel" },
  { value: "lora", label: "Lora" },
  { value: "jetbrains", label: "JetBrains" },
  { value: "bangers", label: "Bangers" },
];

const HIGHLIGHT_SWATCHES = ["#FACC15", "#38BDF8", "#FB7185", "#34D399"];
const TEXT_SWATCHES = ["#FFFFFF", "#111111", "#FACC15", "#38BDF8"];

function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function CaptionList({
  segments,
  activeSegmentId,
  onSeek,
  onUpdateSegment,
  onAddSegment,
  onDeleteSegment,
}: CaptionListProps) {
  const [selectedWord, setSelectedWord] = useState<{
    segmentId: number;
    wordIndex: number;
  } | null>(null);

  function updateWordStyle(
    segment: CaptionSegment,
    wordIndex: number,
    patch: Partial<CaptionWordStyle> | null
  ) {
    const nextStyles: Record<string, CaptionWordStyle> = {
      ...(segment.wordStyles ?? {}),
    };
    const key = String(wordIndex);

    if (patch === null) {
      delete nextStyles[key];
    } else {
      const merged = { ...(nextStyles[key] ?? {}), ...patch };
      if (
        !merged.bold &&
        !merged.italic &&
        !merged.highlightColor &&
        !merged.textColor &&
        !merged.fontFamily
      ) {
        delete nextStyles[key];
      } else {
        nextStyles[key] = merged;
      }
    }

    onUpdateSegment(segment.id, { wordStyles: nextStyles });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
          Cue &amp; Word Inspector ({segments.length})
        </span>
        <button
          type="button"
          onClick={onAddSegment}
          className="rounded-full border border-neutral-300 bg-transparent px-3 py-1 font-mono text-[11px] font-semibold text-[#111111] transition hover:border-[#111111]"
        >
          + Add cue
        </button>
      </div>

      {segments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-200 p-4 text-center text-xs text-neutral-500">
          No cues yet. Generate captions or click &ldquo;+ Add cue&rdquo;.
        </p>
      ) : (
        <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
          {segments.map((segment) => {
            const isActive = segment.id === activeSegmentId;
            const words = segment.text.trim().split(/\s+/).filter(Boolean);
            const activeWordIdx =
              selectedWord?.segmentId === segment.id
                ? selectedWord.wordIndex
                : null;
            const activeWordStyle =
              activeWordIdx !== null
                ? segment.wordStyles?.[String(activeWordIdx)]
                : undefined;

            return (
              <div
                key={segment.id}
                className={`rounded-xl border p-3 transition ${
                  isActive
                    ? "border-sky-400 bg-sky-50/70 shadow-2xs"
                    : "border-neutral-300/70 bg-transparent hover:border-neutral-400"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSeek(segment.start)}
                      title="Jump to start"
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] transition ${
                        isActive
                          ? "bg-sky-500 font-semibold text-white"
                          : "border border-neutral-200 bg-white text-neutral-600 hover:border-[#111111]"
                      }`}
                    >
                      ▶ {formatTimestamp(segment.start)}
                    </button>

                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      value={Number(segment.start.toFixed(1))}
                      onChange={(e) =>
                        onUpdateSegment(segment.id, {
                          start: Math.max(0, Number(e.target.value)),
                        })
                      }
                      aria-label="Cue start time in seconds"
                      className="w-16 rounded border border-neutral-300/70 bg-transparent px-1.5 py-0.5 font-mono text-[11px] text-[#111111]"
                    />
                    <span className="font-mono text-[10px] text-neutral-400">
                      →
                    </span>
                    <input
                      type="number"
                      step={0.1}
                      min={0}
                      value={Number(segment.end.toFixed(1))}
                      onChange={(e) =>
                        onUpdateSegment(segment.id, {
                          end: Math.max(segment.start + 0.1, Number(e.target.value)),
                        })
                      }
                      aria-label="Cue end time in seconds"
                      className="w-16 rounded border border-neutral-300/70 bg-transparent px-1.5 py-0.5 font-mono text-[11px] text-[#111111]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteSegment(segment.id)}
                    aria-label="Delete cue"
                    className="rounded px-1.5 py-0.5 font-mono text-[11px] text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>

                <textarea
                  rows={1}
                  value={segment.text}
                  onChange={(e) =>
                    onUpdateSegment(segment.id, { text: e.target.value })
                  }
                  aria-label={`Caption text at ${formatTimestamp(segment.start)}`}
                  className="mt-2 w-full resize-none rounded-lg border border-neutral-300/70 bg-transparent px-2.5 py-1.5 text-sm text-[#111111] outline-none transition focus:border-[#111111]"
                />

                {/* Clickable Word Chips for Per-Word Styling */}
                {words.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[9px] text-neutral-400 uppercase">
                      Words:
                    </span>
                    {words.map((word, wIdx) => {
                      const wStyle = segment.wordStyles?.[String(wIdx)];
                      const isWordSelected = activeWordIdx === wIdx;
                      const hasStyle = Boolean(
                        wStyle?.bold ||
                          wStyle?.italic ||
                          wStyle?.highlightColor ||
                          wStyle?.textColor ||
                          wStyle?.fontFamily
                      );

                      return (
                        <button
                          key={`${segment.id}-w-${wIdx}`}
                          type="button"
                          onClick={() =>
                            setSelectedWord(
                              isWordSelected
                                ? null
                                : { segmentId: segment.id, wordIndex: wIdx }
                            )
                          }
                          style={
                            wStyle?.highlightColor
                              ? {
                                  backgroundColor: wStyle.highlightColor,
                                  color: wStyle.textColor ?? "#111111",
                                }
                              : undefined
                          }
                          className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                            isWordSelected
                              ? "border-neutral-800 ring-1 ring-neutral-800"
                              : hasStyle
                                ? "border-sky-400"
                                : "border-neutral-300/80 hover:border-neutral-500"
                          } ${wStyle?.bold ? "font-bold" : ""} ${
                            wStyle?.italic ? "italic" : ""
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Inline Word Style Controls */}
                {activeWordIdx !== null && words[activeWordIdx] && (
                  <div className="mt-2.5 space-y-2 rounded-lg border border-neutral-300/80 bg-white/60 p-2.5 backdrop-blur-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-neutral-700">
                        Style &ldquo;{words[activeWordIdx]}&rdquo;
                      </span>
                      <button
                        type="button"
                        onClick={() => updateWordStyle(segment, activeWordIdx, null)}
                        className="font-mono text-[10px] text-neutral-500 underline hover:text-[#111111]"
                      >
                        Reset word
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateWordStyle(segment, activeWordIdx, {
                            bold: !activeWordStyle?.bold,
                          })
                        }
                        className={`rounded border px-2 py-0.5 text-xs font-bold ${
                          activeWordStyle?.bold
                            ? "border-neutral-800 bg-neutral-800 text-white"
                            : "border-neutral-300 text-neutral-700"
                        }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateWordStyle(segment, activeWordIdx, {
                            italic: !activeWordStyle?.italic,
                          })
                        }
                        className={`rounded border px-2 py-0.5 text-xs italic ${
                          activeWordStyle?.italic
                            ? "border-neutral-800 bg-neutral-800 text-white"
                            : "border-neutral-300 text-neutral-700"
                        }`}
                      >
                        I
                      </button>

                      <span className="ml-1 font-mono text-[9px] text-neutral-500">
                        BG:
                      </span>
                      {HIGHLIGHT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            updateWordStyle(segment, activeWordIdx, {
                              highlightColor:
                                activeWordStyle?.highlightColor === hex
                                  ? undefined
                                  : hex,
                              textColor:
                                activeWordStyle?.highlightColor === hex
                                  ? activeWordStyle?.textColor
                                  : "#111111",
                            })
                          }
                          aria-label={`Highlight ${hex}`}
                          style={{ backgroundColor: hex }}
                          className={`h-4 w-4 rounded-full border ${
                            activeWordStyle?.highlightColor === hex
                              ? "border-neutral-900 ring-1 ring-neutral-900"
                              : "border-neutral-300"
                          }`}
                        />
                      ))}

                      <span className="ml-1 font-mono text-[9px] text-neutral-500">
                        Ink:
                      </span>
                      {TEXT_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            updateWordStyle(segment, activeWordIdx, {
                              textColor:
                                activeWordStyle?.textColor === hex
                                  ? undefined
                                  : hex,
                            })
                          }
                          aria-label={`Text color ${hex}`}
                          style={{ backgroundColor: hex }}
                          className={`h-4 w-4 rounded-full border ${
                            activeWordStyle?.textColor === hex
                              ? "border-sky-500 ring-1 ring-sky-500"
                              : "border-neutral-300"
                          }`}
                        />
                      ))}

                      <select
                        aria-label="Word font family"
                        value={activeWordStyle?.fontFamily ?? ""}
                        onChange={(e) =>
                          updateWordStyle(segment, activeWordIdx, {
                            fontFamily: e.target.value
                              ? (e.target.value as CaptionFontFamily)
                              : undefined,
                          })
                        }
                        className="ml-auto rounded border border-neutral-300 bg-white px-1.5 py-0.5 text-[11px] text-[#111111]"
                      >
                        <option value="">Default font</option>
                        {WORD_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
