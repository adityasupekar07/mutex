"use client";

type WorkflowCard = {
  number: string;
  title: string;
  description: string;
  bgClass: string;
  badgeClass: string;
};

const workflowCards: WorkflowCard[] = [
  {
    number: "01 · UPLOAD",
    title: "Upload video",
    description: "Select an MP4, WebM, or MOV video in original quality.",
    bgClass: "bg-sky-50 border-sky-200",
    badgeClass: "bg-sky-100 text-sky-800",
  },
  {
    number: "02 · TRANSCRIBE",
    title: "Generate captions",
    description: "FFmpeg + Whisper create frame-synced subtitles.",
    bgClass: "bg-emerald-50 border-emerald-200",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  {
    number: "03 · STYLE",
    title: "Customize fonts",
    description: "Tune 6 fonts, size, colors, opacity, and placement.",
    bgClass: "bg-violet-50 border-violet-200",
    badgeClass: "bg-violet-100 text-violet-800",
  },
  {
    number: "04 · TIMELINE",
    title: "Edit & seek",
    description: "Scrub the multi-track timeline and edit cues inline.",
    bgClass: "bg-amber-50 border-amber-200",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  {
    number: "05 · EXPORT",
    title: "Burned-in MP4",
    description: "Export .SRT or lossless-grade CRF 14 MP4 video.",
    bgClass: "bg-rose-50 border-rose-200",
    badgeClass: "bg-rose-100 text-rose-800",
  },
  {
    number: "06 · PUBLISH",
    title: "YouTube & Reels",
    description: "Copy tags and publish straight to social platforms.",
    bgClass: "bg-indigo-50 border-indigo-200",
    badgeClass: "bg-indigo-100 text-indigo-800",
  },
];

function MarqueeCardList({ keyPrefix }: { keyPrefix: string }) {
  return (
    <div className="flex shrink-0 items-stretch gap-5 pr-5">
      {workflowCards.map((card, idx) => {
        const tornClass =
          idx % 3 === 0
            ? "torn-card-a"
            : idx % 3 === 1
              ? "torn-card-b"
              : "torn-card-c";

        return (
          <div
            key={`${keyPrefix}-${card.number}`}
            className="w-64 shrink-0 drop-shadow-[0_12px_22px_rgba(0,0,0,0.08)] sm:w-72"
          >
            <article
              className={`${tornClass} relative h-full border p-5 ${card.bgClass}`}
            >
              <div
                aria-hidden="true"
                className="paper-crease pointer-events-none absolute inset-0"
              />
              <span
                className={`relative z-10 inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${card.badgeClass}`}
              >
                {card.number}
              </span>
              <h3 className="relative z-10 mt-3 text-base font-bold text-[#111111]">
                {card.title}
              </h3>
              <p className="relative z-10 mt-1.5 text-xs leading-relaxed text-neutral-600">
                {card.description}
              </p>
            </article>
          </div>
        );
      })}
    </div>
  );
}

export default function HowItWorksCarousel() {
  return (
    <div className="group relative left-1/2 mt-6 w-screen -translate-x-1/2 overflow-hidden py-4">
      <div className="flex w-max animate-marquee will-change-transform group-hover:[animation-play-state:paused]">
        <MarqueeCardList keyPrefix="set-a" />
        <MarqueeCardList keyPrefix="set-b" />
      </div>
    </div>
  );
}
