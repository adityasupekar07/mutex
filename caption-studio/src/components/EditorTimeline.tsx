"use client";

import type { CaptionSegment, CaptionStyle } from "@/types/captions";

type EditorTimelineProps = {
  duration: number | null;
  currentTime: number;
  segments: CaptionSegment[];
  activeSegment: CaptionSegment | null;
  captionStyle: CaptionStyle;
  showOverlay: boolean;
  onToggleOverlay: () => void;
  onSeek: (seconds: number) => void;
};

function formatTime(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function EditorTimeline({
  duration,
  currentTime,
  segments,
  activeSegment,
  captionStyle,
  showOverlay,
  onToggleOverlay,
  onSeek,
}: EditorTimelineProps) {
  const total = duration && duration > 0 ? duration : 1;
  const playheadPct = Math.max(0, Math.min(100, (currentTime / total) * 100));

  const nextCue =
    segments.find((s) => s.start > currentTime) ?? segments[0] ?? null;

  function handleTrackClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!duration || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / rect.width)
    );
    onSeek(ratio * duration);
  }

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-neutral-300/70 bg-transparent">
      {/* Top Timecode Ruler */}
      <div className="grid grid-cols-[108px_1fr_44px] items-center border-b border-neutral-300/60 bg-transparent px-2.5 py-2.5 text-xs sm:grid-cols-[170px_1fr_56px] sm:px-4">
        <div className="truncate font-medium text-[#111111]">
          Timeline{" "}
          <span className="hidden font-normal text-neutral-400 sm:inline">
            · {formatTime(duration)}
          </span>
        </div>

        <div className="relative flex items-center justify-between px-1 font-mono text-[10px] text-neutral-400 sm:text-[11px]">
          <span>0:00</span>
          <span className="hidden sm:inline">{formatTime(total * 0.25)}</span>
          <span>{formatTime(total * 0.5)}</span>
          <span className="hidden sm:inline">{formatTime(total * 0.75)}</span>
          <span>{formatTime(duration)}</span>

          {/* Floating Black Playhead Time Pill */}
          <div
            style={{ left: `${playheadPct}%` }}
            className="pointer-events-none absolute -top-0.5 z-20 -translate-x-1/2 rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[10px] font-semibold text-white shadow-sm"
          >
            {formatTime(currentTime)}
          </div>
        </div>

        <div className="text-right font-mono text-[10px] text-neutral-400 uppercase">
          On
        </div>
      </div>

      {/* Multi-Track Lanes */}
      <div className="relative divide-y divide-neutral-300/60 bg-transparent">
        {/* Continuous Vertical Playhead Line across all lanes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[108px] right-[44px] z-10 sm:left-[170px] sm:right-[56px]"
        >
          <div
            style={{ left: `${playheadPct}%` }}
            className="absolute inset-y-0 w-[1.5px] -translate-x-1/2 bg-[#111111]"
          />
        </div>

        {/* Lane 1: AI Captions Track (Clickable cues) */}
        <div className="grid grid-cols-[108px_1fr_44px] items-center px-2.5 py-3 sm:grid-cols-[170px_1fr_56px] sm:px-4">
          <div className="flex items-center gap-2.5 pr-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-600">
              CC
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111111]">
                AI Captions
              </p>
              <p className="truncate text-[11px] font-medium text-violet-600">
                {segments.length > 0
                  ? `${segments.length} synced cues`
                  : "Waiting"}
              </p>
            </div>
          </div>

          <div
            onClick={handleTrackClick}
            className="relative h-8 cursor-pointer"
          >
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-neutral-200" />
            {segments.map((seg) => {
              const left = Math.max(
                0,
                Math.min(99, (seg.start / total) * 100)
              );
              const isActive = seg.id === activeSegment?.id;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(seg.start);
                  }}
                  style={{ left: `${left}%` }}
                  title={`${formatTime(seg.start)} — ${seg.text}`}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition ${
                    isActive
                      ? "z-20 h-4 w-2 bg-violet-600 ring-4 ring-violet-200"
                      : "h-3 w-1.5 bg-violet-300 hover:bg-violet-500"
                  }`}
                />
              );
            })}

            {activeSegment && (
              <div
                style={{ left: `${playheadPct}%` }}
                className="pointer-events-none absolute -bottom-2 z-20 max-w-[180px] -translate-x-1/2 truncate rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-medium text-white shadow-md"
              >
                {activeSegment.text}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              role="switch"
              aria-checked={showOverlay}
              aria-label="Toggle caption overlay"
              onClick={onToggleOverlay}
              className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                showOverlay
                  ? "justify-end bg-sky-500"
                  : "justify-start bg-neutral-300"
              }`}
            >
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </button>
          </div>
        </div>

        {/* Lane 2: Video Stream Track */}
        <div className="grid grid-cols-[108px_1fr_44px] items-center px-2.5 py-3 sm:grid-cols-[170px_1fr_56px] sm:px-4">
          <div className="flex items-center gap-2.5 pr-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-600">
              ▶
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111111]">
                Video Stream
              </p>
              <p className="truncate text-[11px] text-neutral-400">
                Original quality
              </p>
            </div>
          </div>

          <div
            onClick={handleTrackClick}
            className="relative h-7 cursor-pointer"
          >
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-neutral-200" />
            <span className="absolute left-1/4 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-full bg-emerald-300" />
            <span className="absolute left-3/4 top-1/2 h-2.5 w-1.5 -translate-y-1/2 rounded-full bg-emerald-300" />
          </div>

          <div className="flex justify-end">
            <span className="inline-flex h-5 w-9 items-center justify-end rounded-full bg-sky-500 p-0.5 opacity-80">
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </span>
          </div>
        </div>

        {/* Lane 3: Style & Typography Track */}
        <div className="grid grid-cols-[108px_1fr_44px] items-center px-2.5 py-3 sm:grid-cols-[170px_1fr_56px] sm:px-4">
          <div className="flex items-center gap-2.5 pr-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 font-serif text-xs font-bold text-rose-600">
              Aa
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111111]">
                Caption Style
              </p>
              <p className="truncate text-[11px] text-neutral-400">
                {captionStyle.fontFamily} · {captionStyle.fontSize}px
              </p>
            </div>
          </div>

          <div
            onClick={handleTrackClick}
            className="relative flex h-7 cursor-pointer items-center"
          >
            <div className="h-px w-full bg-neutral-200" />
            <span className="absolute right-2 bg-transparent pl-2 font-mono text-[10px] text-neutral-500">
              {captionStyle.position} &gt;
            </span>
          </div>

          <div className="flex justify-end">
            <span className="inline-flex h-5 w-9 items-center justify-end rounded-full bg-sky-500 p-0.5 opacity-80">
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </span>
          </div>
        </div>

        {/* Lane 4: Audio & Export Track */}
        <div className="grid grid-cols-[108px_1fr_44px] items-center px-2.5 py-3 sm:grid-cols-[170px_1fr_56px] sm:px-4">
          <div className="flex items-center gap-2.5 pr-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-600">
              ♪
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#111111]">
                Audio &amp; Export
              </p>
              <p className="truncate text-[11px] text-neutral-400">
                CRF 14 · 320k AAC
              </p>
            </div>
          </div>

          <div
            onClick={handleTrackClick}
            className="relative h-7 cursor-pointer"
          >
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-neutral-200" />
            <span className="absolute left-[42%] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-amber-400" />
            <span className="absolute left-[68%] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-amber-400" />
          </div>

          <div className="flex justify-end">
            <span className="inline-flex h-5 w-9 items-center justify-end rounded-full bg-sky-500 p-0.5 opacity-80">
              <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Summary Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-300/60 bg-transparent px-4 py-2.5 text-xs text-neutral-500">
        <p className="truncate">
          Up next:{" "}
          <span className="font-medium text-[#111111]">
            {nextCue
              ? `${nextCue.text.slice(0, 32)} at ${formatTime(nextCue.start)}`
              : "Generate captions to populate cues"}
          </span>
        </p>

        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span>
            <strong className="text-[#111111]">{segments.length}</strong> cues
          </span>
          <span>
            <strong className="text-[#111111]">
              {formatTime(duration)}
            </strong>{" "}
            total
          </span>
        </div>
      </div>
    </div>
  );
}
