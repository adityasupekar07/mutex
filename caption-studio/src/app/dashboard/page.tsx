import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import BlueprintBg from "@/components/BlueprintBg";
import SignOutButton from "@/components/SignOutButton";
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

async function AuthenticatedWorkspace() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <main className="studio-grid relative min-h-screen text-[#111111]">
      <BlueprintBg />
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-neutral-200 bg-white/90 px-6 py-4 backdrop-blur-md md:px-12">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-bold tracking-tight text-[#111111]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] font-mono text-xs font-bold text-white">
            CS
          </span>
          <span>captionstudio</span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-block">
            {user.name}
          </span>
          <SignOutButton />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-12 md:px-12">
        <div className="inline-block rounded-full border border-neutral-200 bg-white px-3.5 py-1 text-xs font-semibold text-neutral-600 shadow-2xs">
          Your Studio Workspace
        </div>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#111111] md:text-5xl">
          Turn videos into{" "}
          <span className="underline decoration-sky-400/70 decoration-4 underline-offset-8">
            captioned content.
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-base text-neutral-600">
          Create videos with frame-synchronized captions for YouTube and
          Instagram. Upload, transcribe, customize placement and fonts, and
          export — all in one place.
        </p>

        <div className="mt-10 rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_12px_40px_rgba(0,0,0,0.06)] sm:p-7">
          <VideoUploader />
        </div>

        <h2 className="mt-14 text-sm font-semibold tracking-wider text-neutral-500 uppercase">
          How it works
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
            >
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${feature.badgeClass}`}
              >
                {feature.number}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[#111111]">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="studio-grid flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500">
          Loading studio...
        </main>
      }
    >
      <AuthenticatedWorkspace />
    </Suspense>
  );
}
