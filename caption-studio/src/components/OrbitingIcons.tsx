import type { ReactNode } from "react";

type FloatingIcon = {
  id: string;
  top: string;
  left: string;
  anim: string;
  icon: ReactNode;
};

const floatingIcons: FloatingIcon[] = [
  {
    id: "yt-1",
    top: "12%",
    left: "7%",
    anim: "float-drift-a 11s ease-in-out -1s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 fill-[#EF4444]">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    ),
  },
  {
    id: "ig-1",
    top: "18%",
    left: "21%",
    anim: "float-drift-b 13s ease-in-out -3s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#EC4899]">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" />
      </svg>
    ),
  },
  {
    id: "mp4-1",
    top: "9%",
    left: "37%",
    anim: "float-drift-c 12s ease-in-out -5s infinite",
    icon: (
      <span className="rounded bg-[#0EA5E9] px-2 py-0.5 font-mono text-xs font-bold text-white">
        MP4
      </span>
    ),
  },
  {
    id: "cc-1",
    top: "10%",
    left: "60%",
    anim: "float-drift-d 14s ease-in-out -2s infinite",
    icon: (
      <span className="rounded border-2 border-[#3B82F6] px-1.5 py-0.5 font-mono text-xs font-extrabold text-[#3B82F6]">
        CC
      </span>
    ),
  },
  {
    id: "whisper-1",
    top: "16%",
    left: "76%",
    anim: "float-drift-a 12.5s ease-in-out -4s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#8B5CF6]" fill="none" strokeWidth="1.9">
        <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" />
        <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v3M8 21h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "spark-1",
    top: "14%",
    left: "90%",
    anim: "float-drift-b 10.5s ease-in-out -6s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#F59E0B]">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    ),
  },
  {
    id: "ffmpeg-1",
    top: "44%",
    left: "5%",
    anim: "float-drift-c 13.5s ease-in-out -2.5s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-[#10B981]" fill="none" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 7h6l-6 6v4h6l8-8V5l-8 8" />
        <path d="M14 19l6-6" />
      </svg>
    ),
  },
  {
    id: "font-1",
    top: "38%",
    left: "16%",
    anim: "float-drift-d 11.5s ease-in-out -7s infinite",
    icon: (
      <span className="font-serif text-3xl font-black text-[#6366F1]">Aa</span>
    ),
  },
  {
    id: "wave-1",
    top: "52%",
    left: "82%",
    anim: "float-drift-a 12s ease-in-out -3.5s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-8 w-8 stroke-[#F97316]" fill="none" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
      </svg>
    ),
  },
  {
    id: "play-1",
    top: "42%",
    left: "92%",
    anim: "float-drift-b 11s ease-in-out -1.5s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#14B8A6]">
        <path d="M6 4l14 8-14 8V4z" />
      </svg>
    ),
  },
  {
    id: "srt-1",
    top: "74%",
    left: "8%",
    anim: "float-drift-d 12.5s ease-in-out -4.5s infinite",
    icon: (
      <span className="rounded bg-[#111111] px-2 py-0.5 font-mono text-xs font-bold text-white">
        .SRT
      </span>
    ),
  },
  {
    id: "ts-1",
    top: "80%",
    left: "23%",
    anim: "float-drift-a 14s ease-in-out -6.5s infinite",
    icon: (
      <span className="rounded bg-[#3178C6] px-1.5 py-0.5 font-mono text-xs font-bold text-white">
        TS
      </span>
    ),
  },
  {
    id: "reels-1",
    top: "84%",
    left: "41%",
    anim: "float-drift-b 11.5s ease-in-out -2s infinite",
    icon: (
      <span className="rounded bg-[#EC4899] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
        9:16
      </span>
    ),
  },
  {
    id: "frame-1",
    top: "83%",
    left: "59%",
    anim: "float-drift-c 13s ease-in-out -5.5s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 stroke-[#0EA5E9]" fill="none" strokeWidth="2">
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M7 15h4M13 15h4M7 11h10" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "cloud-1",
    top: "78%",
    left: "75%",
    anim: "float-drift-d 12s ease-in-out -1s infinite",
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7 fill-[#F97316]">
        <path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 8.3 4.5 4.5 0 0 0 6.5 19z" />
      </svg>
    ),
  },
  {
    id: "mov-1",
    top: "72%",
    left: "89%",
    anim: "float-drift-c 10.5s ease-in-out -3s infinite",
    icon: (
      <span className="rounded bg-[#8B5CF6] px-2 py-0.5 font-mono text-xs font-bold text-white">
        MOV
      </span>
    ),
  },
];

export default function OrbitingIcons() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {floatingIcons.map((item) => (
        <div
          key={item.id}
          style={{
            top: item.top,
            left: item.left,
            animation: item.anim,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 opacity-80 will-change-transform"
        >
          {item.icon}
        </div>
      ))}
    </div>
  );
}
