"use client";

import { useEffect, useRef } from "react";

type HangingCard = {
  id: string;
  code: string;
  tag: string;
  status: string;
  bgClass: string;
  accentClass: string;
};

const cards: HangingCard[] = [
  {
    id: "c1",
    code: "MP4 · 01",
    tag: "REELS",
    status: "SYNCED",
    bgClass: "bg-sky-50 border-sky-200",
    accentClass: "text-sky-700",
  },
  {
    id: "c2",
    code: "MOV · 02",
    tag: "SHORTS",
    status: "WHISPER",
    bgClass: "bg-emerald-50 border-emerald-200",
    accentClass: "text-emerald-700",
  },
  {
    id: "c3",
    code: "WEBM · 03",
    tag: "16:9",
    status: "READY",
    bgClass: "bg-amber-50 border-amber-200",
    accentClass: "text-amber-700",
  },
  {
    id: "c4",
    code: "SRT · 04",
    tag: "TIMED",
    status: "EXPORT",
    bgClass: "bg-violet-50 border-violet-200",
    accentClass: "text-violet-700",
  },
  {
    id: "c5",
    code: "MP4 · 05",
    tag: "4K HDR",
    status: "CRF 14",
    bgClass: "bg-rose-50 border-rose-200",
    accentClass: "text-rose-700",
  },
  {
    id: "c6",
    code: "MOV · 06",
    tag: "PODCAST",
    status: "98% DONE",
    bgClass: "bg-indigo-50 border-indigo-200",
    accentClass: "text-indigo-700",
  },
  {
    id: "c7",
    code: "CLIPS · 07",
    tag: "FONTS",
    status: "CUSTOM",
    bgClass: "bg-orange-50 border-orange-200",
    accentClass: "text-orange-700",
  },
  {
    id: "c8",
    code: "REEL · 08",
    tag: "YT + IG",
    status: "PUBLISH",
    bgClass: "bg-teal-50 border-teal-200",
    accentClass: "text-teal-700",
  },
];

export default function UploadCarouselBg() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let angle = 0;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      angle += dt * 0.28;

      for (let i = 0; i < cards.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = angle + (i / cards.length) * Math.PI * 2;
        const x = 50 + Math.cos(theta) * 41;
        const depth = Math.sin(theta); // -1 (back) to +1 (front)
        const scale = 0.56 + ((depth + 1) / 2) * 0.44;
        const y = 30 + depth * 11;
        const opacity = 0.25 + ((depth + 1) / 2) * 0.55;
        const zIndex = Math.round((depth + 1) * 10);

        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${zIndex}`;
        el.style.transform = `translate(-50%, 0) scale(${scale})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      {/* Chrome Overhead Carousel Rail */}
      <svg
        viewBox="0 0 800 130"
        fill="none"
        className="mx-auto mt-2 w-[92%] max-w-3xl opacity-55"
      >
        <defs>
          <linearGradient id="chromeRail" x1="0" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52525B" />
            <stop offset="25%" stopColor="#E4E4E7" />
            <stop offset="50%" stopColor="#27272A" />
            <stop offset="75%" stopColor="#D4D4D8" />
            <stop offset="100%" stopColor="#52525B" />
          </linearGradient>
        </defs>
        {/* Ceiling rods */}
        <path d="M180 0V36M620 0V36M400 0V20" stroke="#A1A1AA" strokeWidth="4" />
        {/* Outer chrome oval track */}
        <ellipse
          cx="400"
          cy="68"
          rx="340"
          ry="44"
          stroke="url(#chromeRail)"
          strokeWidth="10"
        />
        <ellipse
          cx="400"
          cy="72"
          rx="336"
          ry="40"
          stroke="#18181B"
          strokeWidth="3"
          opacity="0.7"
        />
      </svg>

      {/* 3D Orbiting Hanging Cards */}
      <div className="relative -mt-12 h-full w-full">
        {cards.map((card, idx) => (
          <div
            key={card.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="absolute top-[30%] left-1/2 w-28 will-change-transform sm:w-32"
          >
            {/* Wire hanger */}
            <svg viewBox="0 0 80 32" className="mx-auto -mb-1 h-7 w-16" fill="none">
              <path
                d="M40 2C43 2 45 4 45 7C45 10 40 12 40 15L10 29H70L40 15"
                stroke="#71717A"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Hanging project/video card */}
            <div
              className={`rounded-md border p-2.5 shadow-md ${card.bgClass}`}
            >
              <div className="flex items-center justify-between font-mono text-[8px] text-neutral-500">
                <span>{card.tag}</span>
                <span>{card.status}</span>
              </div>
              <p className={`mt-2 font-mono text-xs font-bold ${card.accentClass}`}>
                {card.code}
              </p>
              <div className="mt-2 space-y-1 border-t border-black/10 pt-1.5">
                <div className="h-1 w-full rounded bg-black/10" />
                <div className="h-1 w-3/4 rounded bg-black/10" />
                <div className="h-1 w-1/2 rounded bg-black/10" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Soft center veil so Upload controls stay crisp and legible */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.68)_52%,rgba(255,255,255,0.2)_100%)]" />
    </div>
  );
}
