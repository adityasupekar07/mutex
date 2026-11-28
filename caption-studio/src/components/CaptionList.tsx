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
  { value: "display", label: "Bebas Neue" },
  { value: "serif", label: "Playfair" },
  { value: "mono", label: "Mono" },
  { value: "hand", label: "Caveat" },
  { value: "anton", label: "Anton" },
  { value: "oswald", label: "Oswald" },
  { value: "montserrat", label: "Montserrat" },
  { value: "poppins", label: "Poppins" },
  { value: "cinzel", label: "Cinzel" },
  { value: "lora", label: "Lora" },
  { value: "jetbrains", label: "JetBrains Mono" },
  { value: "bangers", label: "Bangers" },
];

const FONT_CLASS_MAP: Record<CaptionFontFamily, string> = {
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

const HIGHLIGHT_SWATCHES = ["#FACC15", "#38BDF8", "#FB7185", "#34D399", "#A855F7"];
const TEXT_SWATCHES = ["#FFFFFF", "#111111", "#FACC15", "#38BDF8", "#FB7185"];

function formatTimestamp(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

function hasAnyWordStyle(style?: CaptionWordStyle): boolean {
  if (!style) return false;
  return Boolean(
    style.bold ||
      style.italic ||
      style.underline ||
      style.uppercase ||
      style.highlightColor ||
      style.textColor ||
      style.fontFamily ||
      style.fontSize
  );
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
      if (!hasAnyWordStyle(merged)) {
        delete nextStyles[key];
      } else {
        nextStyles[key] = merged;
      }
    }

    onUpdateSegment(segment.id, { wordStyles: nextStyles });
  }

  function applyStyleToAllWords(
    segment: CaptionSegment,
    wordsCount: number,
    sourceStyle?: CaptionWordStyle
  ) {
    if (!sourceStyle || !hasAnyWordStyle(sourceStyle)) {
      onUpdateSegment(segment.id, { wordStyles: {} });
      return;
    }
    const nextStyles: Record<string, CaptionWordStyle> = {};
    for (let i = 0; i < wordsCount; i++) {
      nextStyles[String(i)] = { ...sourceStyle };
    }
    onUpdateSegment(segment.id, { wordStyles: nextStyles });
  }

  function renameWord(
    segment: CaptionSegment,
    words: string[],
    wordIndex: number,
    nextWord: string
  ) {
    const updated = [...words];
    updated[wordIndex] = nextWord;
    onUpdateSegment(segment.id, {
      text: updated.filter((w) => w.length > 0).join(" "),
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center justify-between">
        <div>
          <span className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
            Cue &amp; Word Studio ({segments.length})
          </span>
          <p className="text-[11px] text-neutral-500">
            Edit cue text or tap any word to customize font, size &amp; colors.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddSegment}
          className="shrink-0 rounded-full border border-neutral-300 bg-transparent px-3 py-1 font-mono text-[11px] font-semibold text-[#111111] transition hover:border-[#111111]"
        >
          + Add cue
        </button>
      </div>

      {segments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-200 p-4 text-center text-xs text-neutral-500">
          No cues yet. Generate captions or click &ldquo;+ Add cue&rdquo;.
        </p>
      ) : (
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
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
                    ? "border-sky-400 bg-sky-50/60 shadow-2xs"
                    : "border-neutral-300/70 bg-transparent hover:border-neutral-400"
                }`}
              >
                {/* Cue header: timestamp + start/end + delete */}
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
                      className="w-16 rounded border border-neutral-300/70 bg-white/70 px-1.5 py-0.5 font-mono text-[11px] text-[#111111]"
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
                      className="w-16 rounded border border-neutral-300/70 bg-white/70 px-1.5 py-0.5 font-mono text-[11px] text-[#111111]"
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

                {/* Full cue text editor */}
                <textarea
                  rows={2}
                  value={segment.text}
                  onChange={(e) =>
                    onUpdateSegment(segment.id, { text: e.target.value })
                  }
                  aria-label={`Caption text at ${formatTimestamp(segment.start)}`}
                  placeholder="Type caption text..."
                  className="mt-2 w-full resize-none rounded-lg border border-neutral-300/70 bg-white/75 px-2.5 py-1.5 text-sm text-[#111111] outline-none transition focus:border-[#111111]"
                />

                {/* Clickable word pills */}
                {words.length > 0 && (
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] font-semibold tracking-wider text-neutral-500 uppercase">
                        Tap a word to customize
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {words.map((word, wIdx) => {
                        const wStyle = segment.wordStyles?.[String(wIdx)];
                        const isWordSelected = activeWordIdx === wIdx;
                        const isStyled = hasAnyWordStyle(wStyle);
                        const wFontClass = wStyle?.fontFamily
                          ? FONT_CLASS_MAP[wStyle.fontFamily]
                          : "";
                        const previewText = wStyle?.uppercase
                          ? word.toUpperCase()
                          : word;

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
                            style={{
                              ...(wStyle?.highlightColor
                                ? { backgroundColor: wStyle.highlightColor }
                                : {}),
                              ...(wStyle?.textColor
                                ? { color: wStyle.textColor }
                                : {}),
                            }}
                            className={`rounded-lg border px-2.5 py-1 text-xs transition ${wFontClass} ${
                              isWordSelected
                                ? "border-[#111111] ring-2 ring-[#111111]/25"
                                : isStyled
                                  ? "border-sky-400"
                                  : "border-neutral-300/80 bg-white/80 hover:border-neutral-500"
                            } ${wStyle?.bold ? "font-bold" : ""} ${
                              wStyle?.italic ? "italic" : ""
                            } ${wStyle?.underline ? "underline" : ""}`}
                          >
                            {previewText}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Dedicated Word Studio Panel */}
                {activeWordIdx !== null && words[activeWordIdx] && (
                  <div className="mt-3 space-y-3 rounded-xl border border-neutral-300 bg-white/90 p-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 pb-2">
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-neutral-700 uppercase">
                        Editing Word #{activeWordIdx + 1}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            applyStyleToAllWords(
                              segment,
                              words.length,
                              activeWordStyle
                            )
                          }
                          className="font-mono text-[10px] text-sky-600 hover:underline"
                        >
                          Apply to all
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateWordStyle(segment, activeWordIdx, null)
                          }
                          className="font-mono text-[10px] text-neutral-500 hover:text-[#111111] hover:underline"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedWord(null)}
                          className="rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 hover:bg-neutral-200"
                        >
                          Done
                        </button>
                      </div>
                    </div>

                    {/* 1. Edit word text directly + quick formatting */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                      <label className="block">
                        <span className="mb-1 block font-mono text-[9px] text-neutral-500 uppercase">
                          Word text
                        </span>
                        <input
                          type="text"
                          value={words[activeWordIdx]}
                          onChange={(e) =>
                            renameWord(
                              segment,
                              words,
                              activeWordIdx,
                              e.target.value.replace(/\s+/g, "")
                            )
                          }
                          aria-label="Edit selected word text"
                          className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#111111] outline-none focus:border-[#111111]"
                        />
                      </label>

                      <div>
                        <span className="mb-1 block font-mono text-[9px] text-neutral-500 uppercase">
                          Format
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateWordStyle(segment, activeWordIdx, {
                                bold: !activeWordStyle?.bold,
                              })
                            }
                            title="Bold"
                            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                              activeWordStyle?.bold
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500"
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
                            title="Italic"
                            className={`rounded-lg border px-2.5 py-1 text-xs italic transition ${
                              activeWordStyle?.italic
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500"
                            }`}
                          >
                            I
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateWordStyle(segment, activeWordIdx, {
                                underline: !activeWordStyle?.underline,
                              })
                            }
                            title="Underline"
                            className={`rounded-lg border px-2.5 py-1 text-xs underline transition ${
                              activeWordStyle?.underline
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500"
                            }`}
                          >
                            U
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateWordStyle(segment, activeWordIdx, {
                                uppercase: !activeWordStyle?.uppercase,
                              })
                            }
                            title="Uppercase"
                            className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold transition ${
                              activeWordStyle?.uppercase
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500"
                            }`}
                          >
                            AA
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 2. Font family & custom font size */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1 block font-mono text-[9px] text-neutral-500 uppercase">
                          Font family
                        </span>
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
                          className="w-full rounded-lg border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-[#111111] outline-none focus:border-[#111111]"
                        >
                          <option value="">Default cue font</option>
                          {WORD_FONT_OPTIONS.map((f) => (
                            <option key={f.value} value={f.value}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="font-mono text-[9px] text-neutral-500 uppercase">
                            Word size
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-semibold text-[#111111]">
                              {activeWordStyle?.fontSize
                                ? `${activeWordStyle.fontSize}px`
                                : "Auto"}
                            </span>
                            {activeWordStyle?.fontSize && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateWordStyle(segment, activeWordIdx, {
                                    fontSize: undefined,
                                  })
                                }
                                className="font-mono text-[9px] text-neutral-400 underline hover:text-[#111111]"
                              >
                                Auto
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          type="range"
                          min={12}
                          max={72}
                          step={1}
                          value={activeWordStyle?.fontSize ?? 28}
                          onChange={(e) =>
                            updateWordStyle(segment, activeWordIdx, {
                              fontSize: Number(e.target.value),
                            })
                          }
                          aria-label="Word font size"
                          className="h-2 w-full cursor-pointer accent-[#111111]"
                        />
                      </div>
                    </div>

                    {/* 3. Text Color & Highlight Color Pickers */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="font-mono text-[9px] text-neutral-500 uppercase">
                            Text color
                          </span>
                          {activeWordStyle?.textColor && (
                            <button
                              type="button"
                              onClick={() =>
                                updateWordStyle(segment, activeWordIdx, {
                                  textColor: undefined,
                                })
                              }
                              className="font-mono text-[9px] text-neutral-400 underline hover:text-[#111111]"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <label
                            title="Pick any text color"
                            className="flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-1.5 py-0.5 hover:border-[#111111]"
                          >
                            <input
                              type="color"
                              value={activeWordStyle?.textColor ?? "#FFFFFF"}
                              onChange={(e) =>
                                updateWordStyle(segment, activeWordIdx, {
                                  textColor: e.target.value.toUpperCase(),
                                })
                              }
                              aria-label="Custom word text color picker"
                              className="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
                            />
                            <span className="font-mono text-[9px] text-neutral-600">
                              {activeWordStyle?.textColor ?? "Pick"}
                            </span>
                          </label>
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
                              className={`h-5 w-5 rounded-full border transition ${
                                activeWordStyle?.textColor === hex
                                  ? "border-sky-500 ring-2 ring-sky-500/30"
                                  : "border-neutral-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="font-mono text-[9px] text-neutral-500 uppercase">
                            Highlight BG
                          </span>
                          {activeWordStyle?.highlightColor && (
                            <button
                              type="button"
                              onClick={() =>
                                updateWordStyle(segment, activeWordIdx, {
                                  highlightColor: undefined,
                                })
                              }
                              className="font-mono text-[9px] text-neutral-400 underline hover:text-[#111111]"
                            >
                              None
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <label
                            title="Pick any highlight color"
                            className="flex cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-1.5 py-0.5 hover:border-[#111111]"
                          >
                            <input
                              type="color"
                              value={activeWordStyle?.highlightColor ?? "#FACC15"}
                              onChange={(e) =>
                                updateWordStyle(segment, activeWordIdx, {
                                  highlightColor: e.target.value.toUpperCase(),
                                })
                              }
                              aria-label="Custom word highlight color picker"
                              className="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
                            />
                            <span className="font-mono text-[9px] text-neutral-600">
                              {activeWordStyle?.highlightColor ?? "Pick"}
                            </span>
                          </label>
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
                                      : activeWordStyle?.textColor ?? "#111111",
                                })
                              }
                              aria-label={`Highlight ${hex}`}
                              style={{ backgroundColor: hex }}
                              className={`h-5 w-5 rounded-full border transition ${
                                activeWordStyle?.highlightColor === hex
                                  ? "border-neutral-900 ring-2 ring-neutral-900/30"
                                  : "border-neutral-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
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
