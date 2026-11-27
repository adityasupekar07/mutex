import Link from "next/link";
import VideoUploader from "@/components/VideoUploader";

const features = [
  {
    number: "01 · Upload",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    title: "Upload video",
    description: "Select an MP4, WebM, or MOV video from your computer.",
  },
  {
    number: "02 · Transcribe",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    title: "Generate captions",
    description:
      "Create frame-synchronized subtitles using FFmpeg and OpenAI Whisper.",
  },
  {
    number: "03 · Publish",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    title: "Customize & export",
    description:
      "Style font, size, and placement, then export MP4/SRT or publish to YouTube and Instagram.",
  },
];

export default function DashboardPage() {
  return (
    <main className="studio-grid min-h-screen text-[#161210]">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#EAD2C0] bg-[#FEF6F0]/90 px-6 py-4 backdrop-blur-md md:px-12">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-bold tracking-tight text-[#161210]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#161210] font-mono text-xs font-bold text-[#FEF6F0]">
            CS
          </span>
          <span>captionstudio</span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-block">
            Studio Ready
          </span>
          <Link
            href="/login"
            className="rounded-full border border-[#DFC1AC] bg-[#FFFBF8] px-4 py-2 text-xs font-semibold text-[#161210] transition hover:border-[#161210]"
          >
            Sign out
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12 md:px-12">
        <div className="inline-block rounded-full border border-[#EAD2C0] bg-[#FFFBF8] px-3.5 py-1 text-xs font-semibold text-[#665B53] shadow-2xs">
          Your Studio Workspace
        </div>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#161210] md:text-5xl">
          Turn videos into{" "}
          <span className="underline decoration-[#DFC1AC] decoration-4 underline-offset-8">
            captioned content.
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-base text-[#665B53]">
          Create videos with frame-synchronized captions for YouTube and
          Instagram. Upload, transcribe, customize placement and fonts, and
          export — all in one place.
        </p>

        <div className="mt-10 rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8] p-5 shadow-[0_12px_40px_rgba(22,18,16,0.06)] sm:p-7">
          <VideoUploader />
        </div>

        <h2 className="mt-14 text-sm font-semibold tracking-wider text-[#665B53] uppercase">
          How it works
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8] p-6 shadow-[0_4px_20px_rgba(22,18,16,0.03)]"
            >
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${feature.badgeClass}`}
              >
                {feature.number}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#161210]">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#665B53]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
