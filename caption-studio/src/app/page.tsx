import Link from "next/link";
import Navbar from "@/components/Navbar";

const features = [
  {
    badge: "01 · Whisper AI",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    title: "Frame-accurate AI subtitles",
    description:
      "Upload MP4, WebM, or MOV. FFmpeg extracts crystal-clear audio and OpenAI Whisper generates exact word and segment timestamps.",
  },
  {
    badge: "02 · Style Studio",
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
    title: "Placement, font & size control",
    description:
      "Drag or snap captions to Top, Center, or Bottom. Customize font family, font size, colors, background opacity, and outline live.",
  },
  {
    badge: "03 · Export & Publish",
    badgeColor: "bg-violet-50 text-violet-700 border-violet-200",
    title: "YouTube & Instagram ready",
    description:
      "Download standalone .srt files, render burned-in .mp4 videos, and publish straight to YouTube Shorts or Instagram Reels.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <Navbar />

      {/* Interactive Light Studio Canvas Hero */}
      <section className="studio-grid relative overflow-hidden border-b border-neutral-200 px-6 pb-24 pt-16 md:px-12 md:pb-32 md:pt-24">
        <div className="mx-auto max-w-6xl">
          {/* Top floating pills row */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
            <div className="inline-flex items-center gap-3 rounded-full border border-neutral-200 bg-white px-4 py-2 shadow-[0_6px_24px_rgba(0,0,0,0.05)]">
              <span className="text-xs font-medium text-neutral-700">
                AI Caption Mode
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-5 w-9 items-center justify-end rounded-full bg-sky-500 p-0.5"
              >
                <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
              </span>
            </div>

            <div className="hidden items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white px-4 py-2 text-xs shadow-[0_6px_24px_rgba(0,0,0,0.05)] sm:inline-flex">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-bold text-white">
                CS
              </span>
              <span className="font-medium text-[#111111]">Caption Studio</span>
              <span className="text-neutral-400">just now</span>
              <span className="text-neutral-600">
                &ldquo;Subtitles synced to frame 00:04.20&rdquo;
              </span>
            </div>
          </div>

          {/* Central Bounding-Box Typography */}
          <div className="relative mx-auto max-w-4xl text-center">
            {/* Floating Cursor Pill: Whisper AI */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-4 hidden rounded-md bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md md:block"
            >
              Whisper AI
            </div>

            {/* Floating Cursor Pill: YouTube & IG */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 right-6 hidden rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md md:block"
            >
              YouTube &amp; Reels
            </div>

            {/* Selection Bounding Box */}
            <div className="relative inline-block border border-dashed border-neutral-300 bg-white/70 px-6 py-6 backdrop-blur-[2px] sm:px-12 sm:py-8">
              {/* 4 Corner Handles */}
              <span className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />

              {/* Inner Cursor Pill: Frame Sync */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-6 hidden rounded-md bg-sky-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm sm:inline-block"
              >
                Frame Sync
              </span>

              {/* Inner Cursor Pill: Font Studio */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 right-8 hidden rounded-md bg-indigo-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm sm:inline-block"
              >
                Font &amp; Placement
              </span>

              <h1 className="text-4xl font-bold tracking-tight text-[#111111] sm:text-6xl lg:text-7xl lg:leading-[1.05]">
                Effortless{" "}
                <span className="bg-gradient-to-r from-[#111111] via-neutral-700 to-[#111111] bg-clip-text text-transparent">
                  captions.
                </span>
              </h1>
            </div>

            <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              Upload any video, generate frame-synchronized AI subtitles,
              customize font, size, and placement on screen, then export MP4 or
              publish straight to YouTube and Instagram.
            </p>

            {/* Primary Pill CTAs */}
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/register"
                className="rounded-full bg-[#111111] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-neutral-800"
              >
                Start captioning free
              </Link>
              <Link
                href="/dashboard"
                className="rounded-full border border-neutral-300 bg-white px-7 py-3.5 text-sm font-semibold text-[#111111] shadow-xs transition hover:border-[#111111]"
              >
                Open studio
              </Link>
            </div>
          </div>

          {/* Floating Studio Preview Cards */}
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span className="font-mono uppercase">01 · Audio &amp; Sync</span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                  Whisper-1
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-[#111111]">
                &ldquo;Sync every word to the exact video frame.&rdquo;
              </p>
              <p className="mt-1 font-mono text-xs text-neutral-400">
                00:01.20 → 00:04.85
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span className="font-mono uppercase">02 · Typography</span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                  Live Preview
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-medium text-neutral-800">
                  Geist Sans · 28px
                </span>
                <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-medium text-neutral-800">
                  Bottom 12%
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span className="font-mono uppercase">03 · Export &amp; Share</span>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 font-medium text-rose-700">
                  YT + IG
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                <span className="rounded-full bg-[#111111] px-3 py-1 text-white">
                  MP4 Burn-in
                </span>
                <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-neutral-700">
                  .SRT
                </span>
                <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-neutral-700">
                  Reels
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features & Workflow */}
      <section id="features" className="bg-neutral-50/70 px-6 py-20 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              End-to-End SaaS Workflow
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              From raw upload to published reel.
            </h2>
          </div>

          <div id="workflow" className="mt-10 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.badge}
                className="rounded-2xl border border-neutral-200 bg-white p-7 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
              >
                <span
                  className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${feature.badgeColor}`}
                >
                  {feature.badge}
                </span>
                <h3 className="mt-5 text-xl font-semibold text-[#111111]">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-neutral-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
