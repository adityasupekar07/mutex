import Image from "next/image";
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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-4 hidden rounded-md bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md md:block"
            >
              Whisper AI
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 right-6 hidden rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-md md:block"
            >
              YouTube &amp; Reels
            </div>

            <div className="relative inline-block border border-dashed border-neutral-300 bg-white/70 px-6 py-6 backdrop-blur-[2px] sm:px-12 sm:py-8">
              <span className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />
              <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 border border-neutral-400 bg-white" />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-6 hidden rounded-md bg-sky-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm sm:inline-block"
              >
                Frame Sync
              </span>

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

      {/* Editorial Video Reel Showcase (Dedicated Section Below) */}
      <section className="studio-grid border-t border-neutral-200 px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              Creator Showcase
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              Built for every frame, font, and format.
            </h2>
          </div>

          <div className="relative mx-auto mt-16 max-w-5xl py-10">
            {/* Giant spaced editorial watermark behind the frames */}
            <p
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-serif text-5xl tracking-[0.42em] text-neutral-900/10 uppercase sm:text-7xl md:text-8xl"
            >
              STUDIO©
            </p>

            {/* Staggered overlapping vertical video frames */}
            <div className="relative z-10 grid grid-cols-2 items-center gap-4 sm:grid-cols-4 sm:gap-6">
              {/* Frame 1 */}
              <div className="group relative -translate-y-3 overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.12)] transition duration-300 hover:-translate-y-5">
                <Image
                  src="/showcase/frame-1.jpg"
                  alt="Creator filming in minimalist studio"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#111111] backdrop-blur-xs">
                  00:02.14 · 9:16
                </div>
                <div className="absolute inset-x-3 bottom-4 rounded-lg bg-black/75 px-3 py-1.5 text-center backdrop-blur-xs">
                  <p className="text-xs font-semibold text-white">
                    &ldquo;Every frame stays in sync.&rdquo;
                  </p>
                </div>
              </div>

              {/* Frame 2 */}
              <div className="group relative translate-y-6 overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-[0_24px_60px_rgba(0,0,0,0.14)] transition duration-300 hover:translate-y-4">
                <Image
                  src="/showcase/frame-2.jpg"
                  alt="Podcaster in clean studio with microphone"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#111111] backdrop-blur-xs">
                  PODCAST · WHISPER
                </div>
                <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 rounded-lg bg-white/90 px-3 py-1.5 text-center shadow-md backdrop-blur-xs">
                  <p className="font-mono text-xs font-bold tracking-tight text-[#111111]">
                    CENTER · 24PX
                  </p>
                </div>
              </div>

              {/* Frame 3 */}
              <div className="group relative -translate-y-4 overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-[0_24px_60px_rgba(0,0,0,0.14)] transition duration-300 hover:-translate-y-6">
                <Image
                  src="/showcase/frame-3.jpg"
                  alt="Editorial lifestyle reel shoot"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#111111] backdrop-blur-xs">
                  IG REELS
                </div>
                <div className="absolute inset-x-3 bottom-5 text-center">
                  <span className="inline-block rounded-md bg-sky-500/95 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
                    Style &amp; Export
                  </span>
                </div>
              </div>

              {/* Frame 4 */}
              <div className="group relative translate-y-4 overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.12)] transition duration-300 hover:translate-y-2">
                <Image
                  src="/showcase/frame-4.jpg"
                  alt="Minimalist creator camera lens desk"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#111111] backdrop-blur-xs">
                  YT SHORTS · MP4
                </div>
                <div className="absolute inset-x-3 bottom-4 rounded-lg bg-black/75 px-3 py-1.5 text-center backdrop-blur-xs">
                  <p className="font-serif text-xs italic text-white">
                    &ldquo;Ready to publish.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
