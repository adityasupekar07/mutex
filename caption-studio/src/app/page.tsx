import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import BlueprintBg from "@/components/BlueprintBg";
import ShowcaseCollage from "@/components/ShowcaseCollage";
import ShareShowcase from "@/components/ShareShowcase";
import PipelineDiagram from "@/components/PipelineDiagram";
import MonumentalBanner from "@/components/MonumentalBanner";
import OrbitingIcons from "@/components/OrbitingIcons";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#111111] text-[#111111]">
      {/* Main Light Page Curtain (slides up to reveal dark Footer) */}
      <div className="relative z-10 rounded-b-[32px] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
        <Navbar />

      {/* Interactive Light Studio Canvas Hero */}
      <section className="studio-grid relative overflow-hidden border-b border-neutral-200 px-6 pb-24 pt-16 md:px-12 md:pb-32 md:pt-24">
        <BlueprintBg positioning="absolute" />
        <div className="relative z-10 mx-auto max-w-6xl">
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
            <div className="mb-4 flex flex-wrap justify-center gap-2 md:hidden">
              <span className="rounded-md bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white">
                Whisper AI
              </span>
              <span className="rounded-md bg-sky-500 px-2.5 py-1 text-[11px] font-semibold text-white">
                Frame Sync
              </span>
              <span className="rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white">
                YouTube &amp; Reels
              </span>
            </div>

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

            <div className="group/box relative inline-block cursor-default border border-dashed border-neutral-200 bg-white/95 px-6 py-6 shadow-[0_2px_20px_rgba(0,0,0,0.02)] transition-all duration-500 ease-out hover:scale-[1.06] hover:border-neutral-400 hover:shadow-[0_18px_50px_rgba(0,0,0,0.07)] sm:px-12 sm:py-8">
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

      {/* Scroll-Driven Editorial Video Reel Collage */}
      <ShowcaseCollage />

      {/* Monumental CAPTION STUDIO Banner (placed below visuals) */}
      <MonumentalBanner />

      {/* Share It With Anyone Section */}
      <ShareShowcase />

      {/* Features & Workflow — Gallery Exhibition Staggered Cards */}
      <section id="features" className="bg-[#F4F3EF] px-6 py-24 md:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              End-to-End SaaS Workflow
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              From raw upload to published reel.
            </h2>
          </div>

          <div
            id="workflow"
            className="mt-14 grid items-start gap-10 md:grid-cols-3 md:gap-12"
          >
            {/* Card 1: Torn poster frame (left) */}
            <article className="group md:mt-20">
              <div className="drop-shadow-[0_18px_35px_rgba(0,0,0,0.12)] transition duration-500 group-hover:-translate-y-1.5">
                <div className="torn-card-a relative overflow-hidden bg-white p-2">
                  <Image
                    src="/showcase/frame-6.jpg"
                    alt="Upload and AI transcription"
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="paper-crease pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
              <div className="mt-5 text-center font-mono text-[11px] tracking-widest text-neutral-700 uppercase">
                <span className="inline-block rounded-full border border-neutral-400 px-3 py-0.5 text-[10px] font-semibold text-[#111111]">
                  01 · SYNC
                </span>
                <p className="mt-2.5 font-semibold text-[#111111]">
                  TRANSCRIBE — WHISPER AI
                </p>
              </div>
              <p className="mt-2 text-center text-xs leading-5 text-neutral-600">
                Upload MP4, WebM, or MOV. FFmpeg extracts audio and Whisper
                generates frame-accurate timestamps.
              </p>
            </article>

            {/* Card 2: Torn poster frame (center) */}
            <article className="group mx-auto w-full max-w-[290px] md:-mt-2">
              <div className="drop-shadow-[0_22px_45px_rgba(0,0,0,0.15)] transition duration-500 group-hover:-translate-y-1.5">
                <div className="torn-card-b relative overflow-hidden bg-white p-2">
                  <Image
                    src="/showcase/frame-3.jpg"
                    alt="Customize caption font, size, and placement"
                    width={600}
                    height={800}
                    className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="paper-crease pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
              <div className="mt-5 text-center font-mono text-[11px] tracking-widest text-neutral-700 uppercase">
                <span className="inline-block rounded-full border border-neutral-400 px-3 py-0.5 text-[10px] font-semibold text-[#111111]">
                  02 · LIVE
                </span>
                <p className="mt-2.5 font-semibold text-[#111111]">
                  STYLE STUDIO (FONTS)
                </p>
                <p className="mt-1 text-neutral-500">
                  SIZE · PLACEMENT · COLOR
                </p>
              </div>
              <p className="mt-2 text-center text-xs leading-5 text-neutral-600">
                Position captions at Top, Center, or Bottom and customize font,
                size, opacity, and outline live.
              </p>
            </article>

            {/* Card 3: Torn poster frame (right) */}
            <article className="group md:mt-14">
              <div className="drop-shadow-[0_18px_35px_rgba(0,0,0,0.12)] transition duration-500 group-hover:-translate-y-1.5">
                <div className="torn-card-c relative overflow-hidden bg-white p-2">
                  <Image
                    src="/showcase/frame-8.jpg"
                    alt="Export MP4 and publish to YouTube and Instagram"
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="paper-crease pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
              <div className="mt-5 text-center font-mono text-[11px] tracking-widest text-neutral-700 uppercase">
                <span className="inline-block rounded-full border border-neutral-400 px-3 py-0.5 text-[10px] font-semibold text-[#111111]">
                  03 · YT + IG
                </span>
                <p className="mt-2.5 font-semibold text-[#111111]">
                  EXPORT &amp; PUBLISH
                </p>
              </div>
              <p className="mt-2 text-center text-xs leading-5 text-neutral-600">
                Download .SRT files, burn styled captions into .MP4, and publish
                to YouTube or Instagram.
              </p>
            </article>
          </div>
        </div>
      </section>

        <PipelineDiagram />

        {/* Pre-Footer Centered CTA (matches Mobbin curtain-reveal transition) */}
        <section className="relative overflow-hidden rounded-b-[32px] bg-white px-6 py-32 text-center md:px-12 md:py-44">
          <OrbitingIcons />
          <div className="relative z-10 mx-auto max-w-xl">
            <h2 className="text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl">
              Find your frame.
              <br />
              Caption what&apos;s next.
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-neutral-500 sm:text-base">
              Upload any video, match subtitles to every frame, and export
              ready-to-publish reels in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                Start for free
              </Link>
              <Link
                href="/dashboard"
                className="rounded-full bg-neutral-100 px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-neutral-200"
              >
                Open studio →
              </Link>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
