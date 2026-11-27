import type { ReactNode } from "react";

type OrbitItem = {
  id: string;
  angleDeg: number;
  icon: ReactNode;
};

const outerRing: OrbitItem[] = [
  {
    id: "youtube",
    angleDeg: 0,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#EF4444]">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    ),
  },
  {
    id: "instagram",
    angleDeg: 45,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#EC4899]">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" />
      </svg>
    ),
  },
  {
    id: "mp4",
    angleDeg: 90,
    icon: (
      <span className="rounded bg-[#0EA5E9] px-2 py-0.5 font-mono text-xs font-bold text-white">
        MP4
      </span>
    ),
  },
  {
    id: "whisper",
    angleDeg: 135,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#8B5CF6]" fill="none" strokeWidth="1.9">
        <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
        <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3M8 21h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "srt",
    angleDeg: 180,
    icon: (
      <span className="rounded bg-[#111111] px-2 py-0.5 font-mono text-xs font-bold text-white">
        .SRT
      </span>
    ),
  },
  {
    id: "ffmpeg",
    angleDeg: 225,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#10B981]" fill="none" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 7h6l-6 6v4h6l8-8V5l-8 8" />
        <path d="M14 19l6-6" />
      </svg>
    ),
  },
  {
    id: "cc",
    angleDeg: 270,
    icon: (
      <span className="rounded border-2 border-[#3B82F6] px-1.5 py-0.5 font-mono text-xs font-extrabold text-[#3B82F6]">
        CC
      </span>
    ),
  },
  {
    id: "waveform",
    angleDeg: 315,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#F97316]" fill="none" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
      </svg>
    ),
  },
];

const innerRing: OrbitItem[] = [
  {
    id: "font",
    angleDeg: 30,
    icon: (
      <span className="font-serif text-2xl font-black text-[#6366F1]">Aa</span>
    ),
  },
  {
    id: "play",
    angleDeg: 120,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#14B8A6]">
        <path d="M6 4l14 8-14 8V4z" />
      </svg>
    ),
  },
  {
    id: "ts",
    angleDeg: 210,
    icon: (
      <span className="rounded bg-[#3178C6] px-1.5 py-0.5 font-mono text-xs font-bold text-white">
        TS
      </span>
    ),
  },
  {
    id: "spark",
    angleDeg: 300,
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#F59E0B]">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
];

export default function OrbitingIcons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative mx-auto mb-12 flex h-[300px] w-[300px] select-none items-center justify-center sm:h-[340px] sm:w-[340px]"
    >
      {/* Outer clockwise orbit (no background) */}
      <div
        style={{ animation: "orbit-cw 22s linear infinite" }}
        className="absolute inset-0 will-change-transform"
      >
        {outerRing.map((item) => (
          <div
            key={item.id}
            style={{
              transform: `rotate(${item.angleDeg}deg) translateY(-132px) rotate(-${item.angleDeg}deg)`,
            }}
            className="absolute left-1/2 top-1/2 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center"
          >
            <div
              style={{ animation: "orbit-ccw 22s linear infinite" }}
              className="flex items-center justify-center will-change-transform"
            >
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Inner counter-clockwise orbit (no background) */}
      <div
        style={{ animation: "orbit-ccw 16s linear infinite" }}
        className="absolute inset-14 will-change-transform"
      >
        {innerRing.map((item) => (
          <div
            key={item.id}
            style={{
              transform: `rotate(${item.angleDeg}deg) translateY(-72px) rotate(-${item.angleDeg}deg)`,
            }}
            className="absolute left-1/2 top-1/2 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center"
          >
            <div
              style={{ animation: "orbit-cw 16s linear infinite" }}
              className="flex items-center justify-center will-change-transform"
            >
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Center focal icon */}
      <div className="relative z-10 flex h-12 w-12 items-center justify-center">
        <svg
          viewBox="0 0 24 24"
          className="h-8 w-8 stroke-[#111111]"
          fill="none"
          strokeWidth="2"
        >
          <rect x="2" y="5" width="20" height="14" rx="3" />
          <path d="M7 15h4M13 15h4M7 11h10" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
