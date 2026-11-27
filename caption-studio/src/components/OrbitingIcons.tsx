"use client";

import { useEffect, useRef, type ReactNode } from "react";

type FloatingIconDef = {
  id: string;
  startX: number; // % of container width
  startY: number; // % of container height
  vx: number; // % per second
  vy: number; // % per second
  rotSpeed: number; // deg per second
  icon: ReactNode;
};

const iconDefs: FloatingIconDef[] = [
  {
    id: "yt-1",
    startX: 8,
    startY: 16,
    vx: 2.2,
    vy: 1.5,
    rotSpeed: 12,
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 fill-[#EF4444]">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    ),
  },
  {
    id: "ig-1",
    startX: 22,
    startY: 20,
    vx: -1.8,
    vy: 2.1,
    rotSpeed: -15,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#EC4899]">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" />
      </svg>
    ),
  },
  {
    id: "mp4-1",
    startX: 38,
    startY: 12,
    vx: 2.5,
    vy: -1.4,
    rotSpeed: 10,
    icon: (
      <span className="rounded bg-[#0EA5E9] px-2 py-0.5 font-mono text-xs font-bold text-white">
        MP4
      </span>
    ),
  },
  {
    id: "cc-1",
    startX: 62,
    startY: 14,
    vx: -2.1,
    vy: 1.7,
    rotSpeed: -11,
    icon: (
      <span className="rounded border-2 border-[#3B82F6] px-1.5 py-0.5 font-mono text-xs font-extrabold text-[#3B82F6]">
        CC
      </span>
    ),
  },
  {
    id: "whisper-1",
    startX: 78,
    startY: 18,
    vx: 1.7,
    vy: 2.3,
    rotSpeed: 14,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#8B5CF6]" fill="none" strokeWidth="1.9">
        <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
        <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3M8 21h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "spark-1",
    startX: 90,
    startY: 15,
    vx: -2.4,
    vy: 1.9,
    rotSpeed: -18,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#F59E0B]">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
  {
    id: "ffmpeg-1",
    startX: 6,
    startY: 48,
    vx: 1.9,
    vy: -2.2,
    rotSpeed: 13,
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-[#10B981]" fill="none" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 7h6l-6 6v4h6l8-8V5l-8 8" />
        <path d="M14 19l6-6" />
      </svg>
    ),
  },
  {
    id: "font-1",
    startX: 16,
    startY: 40,
    vx: 2.3,
    vy: 1.6,
    rotSpeed: -12,
    icon: (
      <span className="font-serif text-3xl font-black text-[#6366F1]">Aa</span>
    ),
  },
  {
    id: "wave-1",
    startX: 84,
    startY: 50,
    vx: -2.0,
    vy: -1.8,
    rotSpeed: 16,
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-[#F97316]" fill="none" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
      </svg>
    ),
  },
  {
    id: "play-1",
    startX: 93,
    startY: 44,
    vx: -1.6,
    vy: 2.4,
    rotSpeed: -14,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#14B8A6]">
        <path d="M6 4l14 8-14 8V4z" />
      </svg>
    ),
  },
  {
    id: "srt-1",
    startX: 9,
    startY: 78,
    vx: 2.6,
    vy: -1.9,
    rotSpeed: 11,
    icon: (
      <span className="rounded bg-[#111111] px-2 py-0.5 font-mono text-xs font-bold text-white">
        .SRT
      </span>
    ),
  },
  {
    id: "ts-1",
    startX: 25,
    startY: 82,
    vx: -1.9,
    vy: -2.1,
    rotSpeed: -15,
    icon: (
      <span className="rounded bg-[#3178C6] px-1.5 py-0.5 font-mono text-xs font-bold text-white">
        TS
      </span>
    ),
  },
  {
    id: "reels-1",
    startX: 43,
    startY: 86,
    vx: 2.2,
    vy: -1.6,
    rotSpeed: 14,
    icon: (
      <span className="rounded bg-[#EC4899] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
        9:16
      </span>
    ),
  },
  {
    id: "frame-1",
    startX: 60,
    startY: 84,
    vx: -2.3,
    vy: -1.5,
    rotSpeed: -12,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#0EA5E9]" fill="none" strokeWidth="2">
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M7 15h4M13 15h4M7 11h10" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "cloud-1",
    startX: 76,
    startY: 80,
    vx: 1.8,
    vy: -2.3,
    rotSpeed: 15,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#F97316]">
        <path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 8.3 4.5 4.5 0 0 0 6.5 19z" />
      </svg>
    ),
  },
  {
    id: "mov-1",
    startX: 90,
    startY: 76,
    vx: -2.1,
    vy: -1.7,
    rotSpeed: -16,
    icon: (
      <span className="rounded bg-[#8B5CF6] px-2 py-0.5 font-mono text-xs font-bold text-white">
        MOV
      </span>
    ),
  },
];

export default function OrbitingIcons() {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const state = iconDefs.map((def) => ({
      x: def.startX,
      y: def.startY,
      vx: def.vx,
      vy: def.vy,
      rot: 0,
      rotSpeed: def.rotSpeed,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      for (let i = 0; i < state.length; i++) {
        const s = state[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.rotSpeed * dt;

        if (s.x < 4) {
          s.x = 4;
          s.vx = Math.abs(s.vx);
        } else if (s.x > 96) {
          s.x = 96;
          s.vx = -Math.abs(s.vx);
        }

        if (s.y < 8) {
          s.y = 8;
          s.vy = Math.abs(s.vy);
        } else if (s.y > 92) {
          s.y = 92;
          s.vy = -Math.abs(s.vy);
        }

        const el = itemRefs.current[i];
        if (el) {
          el.style.left = `${s.x}%`;
          el.style.top = `${s.y}%`;
          el.style.transform = `translate(-50%, -50%) rotate(${s.rot}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {iconDefs.map((item, idx) => (
        <div
          key={item.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          style={{
            left: `${item.startX}%`,
            top: `${item.startY}%`,
            transform: "translate(-50%, -50%)",
          }}
          className="absolute scale-75 opacity-60 will-change-transform sm:scale-100 sm:opacity-80"
        >
          {item.icon}
        </div>
      ))}
    </div>
  );
}
