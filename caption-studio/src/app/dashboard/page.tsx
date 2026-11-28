import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import BlueprintBg from "@/components/BlueprintBg";
import HowItWorksCarousel from "@/components/HowItWorksCarousel";
import SignOutButton from "@/components/SignOutButton";
import VideoUploader from "@/components/VideoUploader";

async function AuthenticatedWorkspace() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <main className="studio-grid relative min-h-screen overflow-x-hidden text-[#111111]">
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

        <div className="mt-10 drop-shadow-[0_18px_40px_rgba(0,0,0,0.08)]">
          <div className="torn-card-c bg-white/95 p-6 sm:p-8">
            <VideoUploader />
          </div>
        </div>

        <h2 className="mt-14 text-sm font-semibold tracking-wider text-neutral-500 uppercase">
          How it works
        </h2>

        <HowItWorksCarousel />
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
