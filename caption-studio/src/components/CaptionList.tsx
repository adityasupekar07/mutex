"use client";

import type { CaptionSegment } from "@/types/captions";

type CaptionListProps = {
  segments: CaptionSegment[];
  activeSegmentId: number | null;
  onSeek: (seconds: number) => void;
  onUpdateText: (id: number, text: string) => void;
};

function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
}

export default function CaptionList({
  segments,
  activeSegmentId,
  onSeek,
  onUpdateText,
}: CaptionListProps) {
  if (segments.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        No speech segments were detected in this video.
      </p>
    );
  }

  return (
    <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
      {segments.map((segment) => {
        const isActive = segment.id === activeSegmentId;
        return (
          <div
            key={segment.id}
            className={`flex flex-col gap-2 rounded-xl border px-3.5 py-3 transition sm:flex-row sm:items-center sm:gap-3 ${
              isActive
                ? "border-sky-400 bg-sky-50/70 shadow-2xs"
                : "border-neutral-200/80 bg-neutral-50/40 hover:border-neutral-300"
            }`}
          >
            <button
              type="button"
              onClick={() => onSeek(segment.start)}
              title="Seek video to this caption"
              className={`shrink-0 self-start rounded-md border px-2.5 py-1 font-mono text-xs transition sm:self-center ${
                isActive
                  ? "border-sky-400 bg-sky-500 font-semibold text-white"
                  : "border-neutral-200 bg-white text-neutral-600 hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {formatTimestamp(segment.start)} → {formatTimestamp(segment.end)}
            </button>

            <input
              type="text"
              value={segment.text}
              onChange={(e) => onUpdateText(segment.id, e.target.value)}
              aria-label={`Caption text at ${formatTimestamp(segment.start)}`}
              className="w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1 text-sm text-[#111111] outline-none transition focus:border-neutral-300 focus:bg-white"
            />
          </div>
        );
      })}
    </div>
  );
}
