"use client";

import { useEffect, useRef, useState } from "react";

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

export default function HowItWorksCarousel() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    let angle = 0;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!pausedRef.current) {
        angle += dt * 0.28;
      }

      for (let i = 0; i < workflowCards.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const theta = angle + (i / workflowCards.length) * Math.PI * 2;
        const x = 50 + Math.cos(theta) * 39;
        const depth = Math.sin(theta); // -1 (back) to +1 (front)
        const scale = 0.62 + ((depth + 1) / 2) * 0.42;
        const y = 26 + depth * 12;
        const opacity = 0.45 + ((depth + 1) / 2) * 0.55;
        const zIndex = Math.round((depth + 1) * 15);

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
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mt-6 h-[340px] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white/85 backdrop-blur-xs sm:h-[380px]"
    >
      {/* Chrome Overhead Carousel Rail */}
      <svg
        viewBox="0 0 800 130"
        fill="none"
        aria-hidden="true"
        className="mx-auto mt-2 w-[92%] max-w-3xl"
      >
        <defs>
          <linearGradient
            id="howChromeRail"
            x1="0"
            y1="0"
            x2="800"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#52525B" />
            <stop offset="25%" stopColor="#E4E4E7" />
            <stop offset="50%" stopColor="#27272A" />
            <stop offset="75%" stopColor="#D4D4D8" />
            <stop offset="100%" stopColor="#52525B" />
          </linearGradient>
        </defs>
        <path
          d="M180 0V36M620 0V36M400 0V20"
          stroke="#A1A1AA"
          strokeWidth="4"
        />
        <ellipse
          cx="400"
          cy="68"
          rx="340"
          ry="44"
          stroke="url(#howChromeRail)"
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

      {/* 3D Orbiting Hanging Step Cards */}
      <div className="relative -mt-10 h-full w-full">
        {workflowCards.map((card, idx) => {
          const tornClass =
            idx % 3 === 0
              ? "torn-card-a"
              : idx % 3 === 1
                ? "torn-card-b"
                : "torn-card-c";

          return (
            <div
              key={card.number}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="absolute top-[26%] left-1/2 w-44 drop-shadow-[0_14px_26px_rgba(0,0,0,0.12)] will-change-transform sm:w-52"
            >
              {/* Wire hanger */}
              <svg
                viewBox="0 0 80 32"
                aria-hidden="true"
                className="mx-auto -mb-1 h-7 w-16"
                fill="none"
              >
                <path
                  d="M40 2C43 2 45 4 45 7C45 10 40 12 40 15L10 29H70L40 15"
                  stroke="#71717A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Torn-Paper Hanging Step Card */}
              <article
                className={`${tornClass} relative border p-4 ${card.bgClass}`}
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
                <h3 className="relative z-10 mt-2.5 text-sm font-bold text-[#111111]">
                  {card.title}
                </h3>
                <p className="relative z-10 mt-1 text-xs leading-relaxed text-neutral-600">
                  {card.description}
                </p>
              </article>
            </div>
          );
        })}
      </div>

      <p className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] text-neutral-400 uppercase">
        {paused ? "Paused · Hovering" : "Hover card to pause"}
      </p>
    </div>
  );
}
