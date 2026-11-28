"use client";

export type WorkflowCard = {
  number: string;
  title: string;
  description: string;
  bgClass: string;
  badgeClass: string;
};

const defaultWorkflowCards: WorkflowCard[] = [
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
  {
    number: "07 · HOOKS",
    title: "Win the first 3 seconds",
    description: "Bold 2-word openers stop the scroll before sound even turns on.",
    bgClass: "bg-amber-50 border-amber-200",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  {
    number: "08 · PACING",
    title: "Breathe with the cut",
    description: "Short 2–3 word cues mirror natural speech rhythm and keep eyes locked.",
    bgClass: "bg-teal-50 border-teal-200",
    badgeClass: "bg-teal-100 text-teal-800",
  },
  {
    number: "09 · CANVAS",
    title: "Drag anywhere on screen",
    description: "Place captions above hands, products, or lower-thirds so faces stay clear.",
    bgClass: "bg-sky-50 border-sky-200",
    badgeClass: "bg-sky-100 text-sky-800",
  },
  {
    number: "10 · CONTRAST",
    title: "Legible in bright sun",
    description: "Pair crisp white type with a 75% dark pill and subtle outline shadow.",
    bgClass: "bg-rose-50 border-rose-200",
    badgeClass: "bg-rose-100 text-rose-800",
  },
  {
    number: "11 · VOICE",
    title: "Typography is tone",
    description: "Use Serif for essays, Mono for devlogs, Display for punchy shorts.",
    bgClass: "bg-violet-50 border-violet-200",
    badgeClass: "bg-violet-100 text-violet-800",
  },
  {
    number: "12 · SILENT",
    title: "85% watch muted",
    description: "Commuters and late-night scrollers rely on captions to feel the story.",
    bgClass: "bg-emerald-50 border-emerald-200",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
  {
    number: "13 · RETAIN",
    title: "Micro-reveals boost watch time",
    description: "Revealing phrases beat-by-beat builds curiosity through the payoff.",
    bgClass: "bg-orange-50 border-orange-200",
    badgeClass: "bg-orange-100 text-orange-800",
  },
  {
    number: "14 · SAFE ZONE",
    title: "Dodge platform UI",
    description: "Nudge captions up and left to clear Reels likes, titles, and scrub bars.",
    bgClass: "bg-cyan-50 border-cyan-200",
    badgeClass: "bg-cyan-100 text-cyan-800",
  },
  {
    number: "15 · ITERATE",
    title: "Save every cut",
    description: "Store projects in your studio library to tweak copy without re-uploading.",
    bgClass: "bg-fuchsia-50 border-fuchsia-200",
    badgeClass: "bg-fuchsia-100 text-fuchsia-800",
  },
  {
    number: "16 · CRAFT",
    title: "Clarity beats clutter",
    description: "Every word on screen should earn its frame—trim filler, keep the spark.",
    bgClass: "bg-lime-50 border-lime-200",
    badgeClass: "bg-lime-100 text-lime-800",
  },
];

function MarqueeCardList({
  cards,
  keyPrefix,
}: {
  cards: WorkflowCard[];
  keyPrefix: string;
}) {
  return (
    <div className="flex shrink-0 items-stretch gap-5 pr-5">
      {cards.map((card, idx) => {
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

export default function HowItWorksCarousel({
  cards = defaultWorkflowCards,
}: {
  cards?: WorkflowCard[];
}) {
  return (
    <div className="group relative left-1/2 mt-6 w-screen -translate-x-1/2 overflow-hidden py-4">
      <div className="flex w-max animate-marquee will-change-transform group-hover:[animation-play-state:paused]">
        <MarqueeCardList cards={cards} keyPrefix="set-a" />
        <MarqueeCardList cards={cards} keyPrefix="set-b" />
      </div>
    </div>
  );
}
