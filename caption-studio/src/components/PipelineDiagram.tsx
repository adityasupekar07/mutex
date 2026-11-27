function CornerBrackets() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 border-l-2 border-t-2 border-neutral-800"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-px -top-px h-2.5 w-2.5 border-r-2 border-t-2 border-neutral-800"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b-2 border-l-2 border-neutral-800"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-neutral-800"
      />
    </>
  );
}

export default function PipelineDiagram() {
  return (
    <section className="studio-grid border-t border-neutral-200 px-6 py-24 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <p className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
            Creative Editing Architecture
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            How every frame gets captioned.
          </h2>
        </div>

        {/* 3-Column Technical Architecture Diagram */}
        <div className="relative grid items-stretch gap-6 lg:grid-cols-[1fr_auto_1fr_auto_1.1fr] lg:gap-0">
          {/* Column 1: Video Sources */}
          <div className="relative flex flex-col justify-between border border-neutral-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <CornerBrackets />

            <div className="space-y-0 divide-y divide-neutral-200">
              <div className="p-5">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Short-form Reels
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Vertical hooks, Shorts &amp; Reels
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-800">
                    9:16
                  </span>
                  <span className="rounded border border-neutral-200 bg-emerald-50 px-2 py-1 font-mono text-[11px] font-medium text-emerald-700">
                    MP4
                  </span>
                  <span className="rounded border border-neutral-200 bg-sky-50 px-2 py-1 font-mono text-[11px] font-medium text-sky-700">
                    MOV
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Long-form &amp; Podcasts
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Interviews, tutorials &amp; talks
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-800">
                    16:9
                  </span>
                  <span className="rounded border border-neutral-200 bg-indigo-50 px-2 py-1 font-mono text-[11px] font-medium text-indigo-700">
                    WEBM
                  </span>
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-800">
                    1080p
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-sm font-semibold text-[#111111]">
                  Creator Clips
                </h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Talking head, B-roll &amp; promos
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-800">
                    1:1
                  </span>
                  <span className="rounded border border-neutral-200 bg-rose-50 px-2 py-1 font-mono text-[11px] font-medium text-rose-700">
                    AUDIO
                  </span>
                  <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] font-medium text-neutral-800">
                    60 FPS
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50/70 px-5 py-3 font-mono text-[11px] text-neutral-600">
              <span>Up to 100 MB upload</span>
              <span>→</span>
            </div>
          </div>

          {/* Orthogonal Connector 1 -> 2 (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden w-12 items-center justify-center lg:flex"
          >
            <svg viewBox="0 0 48 240" className="h-60 w-12" fill="none">
              <path
                d="M0 120H20M20 55V185M20 55H45M20 185H45"
                stroke="#525252"
                strokeWidth="1.4"
              />
              <polygon points="48,55 41,51 41,59" fill="#525252" />
              <polygon points="48,185 41,181 41,189" fill="#525252" />
              <rect x="0" y="117" width="6" height="6" fill="#525252" />
            </svg>
          </div>

          {/* Vertical Connector 1 -> 2 (Mobile) */}
          <div
            aria-hidden="true"
            className="flex justify-center py-1 lg:hidden"
          >
            <svg viewBox="0 0 24 32" className="h-7 w-6" fill="none">
              <path d="M12 0V26" stroke="#525252" strokeWidth="1.5" />
              <polygon points="12,31 8,24 16,24" fill="#525252" />
            </svg>
          </div>

          {/* Column 2: Processing Engines */}
          <div className="flex flex-col justify-between gap-6">
            {/* Top: FFmpeg */}
            <div className="relative flex-1 border border-neutral-200 bg-[#FAFAFA] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <CornerBrackets />
              <p className="font-mono text-[11px] tracking-wider text-neutral-500 uppercase">
                Media Layer
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#111111]">
                FFmpeg Audio &amp; Frame Engine
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                Extracts clean 16 kHz mono MP3 audio, inspects exact frame
                timestamps, and burns styled ASS subtitles into final MP4
                exports.
              </p>
            </div>

            {/* Bottom: Whisper */}
            <div className="relative flex-1 border border-neutral-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
              <CornerBrackets />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#111111] font-mono text-[10px] font-bold text-white">
                    AI
                  </span>
                  <span className="text-sm font-bold tracking-tight text-[#111111]">
                    whisper-1
                  </span>
                </div>
                <span className="rounded bg-amber-300/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                  synced
                </span>
              </div>

              <h3 className="mt-3 text-base font-semibold text-[#111111]">
                Speech-to-Subtitle AI
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-neutral-600">
                Transcribes speech into timestamped caption segments matched to
                every frame, ready for live editing and styling.
              </p>
            </div>
          </div>

          {/* Orthogonal Connector 2 -> 3 (Desktop) */}
          <div
            aria-hidden="true"
            className="hidden w-12 items-center justify-center lg:flex"
          >
            <svg viewBox="0 0 48 240" className="h-60 w-12" fill="none">
              <path
                d="M0 55H24M0 185H24M24 55V185M24 120H45"
                stroke="#525252"
                strokeWidth="1.4"
              />
              <polygon points="48,120 41,116 41,124" fill="#525252" />
            </svg>
          </div>

          {/* Vertical Connector 2 -> 3 (Mobile) */}
          <div
            aria-hidden="true"
            className="flex justify-center py-1 lg:hidden"
          >
            <svg viewBox="0 0 24 32" className="h-7 w-6" fill="none">
              <path d="M12 0V26" stroke="#525252" strokeWidth="1.5" />
              <polygon points="12,31 8,24 16,24" fill="#525252" />
            </svg>
          </div>

          {/* Column 3: Caption Studio Output */}
          <div className="relative flex flex-col justify-between border border-neutral-200 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <CornerBrackets />

            <div className="p-6">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111111] font-mono text-[10px] font-bold text-white">
                  CS
                </span>
                <span className="text-lg font-bold tracking-tight text-[#111111]">
                  captionstudio
                </span>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="font-mono text-[11px] text-neutral-500">
                    sync &amp; edit
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Frame Sync
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Click-to-Seek
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Inline Edit
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] text-neutral-500">
                    customize
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Fonts &amp; Size
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Placement
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Colors &amp; Outline
                    </span>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] text-neutral-500">
                    export
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      Burned-in MP4
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      .SRT File
                    </span>
                    <span className="border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-[#111111]">
                      9:16 Safe Zone
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-200 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded border border-amber-200 bg-amber-100/80 px-2 py-0.5 font-mono font-semibold text-[#111111]">
                  Live Preview
                </span>
                <span className="text-neutral-500">
                  Real-time frame overlay
                </span>
              </div>
            </div>

            <div className="border-t border-neutral-200 bg-neutral-50/70 px-6 py-4">
              <p className="font-mono text-[11px] text-neutral-500">
                publish &amp; download via
              </p>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                <span className="bg-[#1E1E1E] py-2 text-center font-mono text-[11px] font-semibold text-white">
                  YT
                </span>
                <span className="bg-[#1E1E1E] py-2 text-center font-mono text-[11px] font-semibold text-white">
                  REELS
                </span>
                <span className="bg-[#1E1E1E] py-2 text-center font-mono text-[11px] font-semibold text-white">
                  MP4
                </span>
                <span className="bg-[#1E1E1E] py-2 text-center font-mono text-[11px] font-semibold text-white">
                  SRT
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
