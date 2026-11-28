"use client";

import type { CaptionSegment } from "@/types/captions";

type CaptionListProps = {
  segments: CaptionSegment[];
  activeSegmentId: number | null;
  onSeek: (seconds: number) => void;
  onUpdateSegment: (
    id: number,
    patch: Partial<Pick<CaptionSegment, "text" | "start" | "end">>
  ) => void;
  onAddSegment: () => void;
  onDeleteSegment: (id: number) => void;
};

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
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-semibold tracking-widest text-neutral-500 uppercase">
          Cue Inspector ({segments.length})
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
                  rows={2}
                  value={segment.text}
                  onChange={(e) =>
                    onUpdateSegment(segment.id, { text: e.target.value })
                  }
                  aria-label={`Caption text at ${formatTimestamp(segment.start)}`}
                  className="mt-2 w-full resize-none rounded-lg border border-neutral-300/70 bg-transparent px-2.5 py-1.5 text-sm text-[#111111] outline-none transition focus:border-[#111111]"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
