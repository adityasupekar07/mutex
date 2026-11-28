import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import BlueprintBg from "@/components/BlueprintBg";
import HowItWorksCarousel from "@/components/HowItWorksCarousel";
import SignOutButton from "@/components/SignOutButton";
import VideoUploader from "@/components/VideoUploader";

async function AuthenticatedUserBadge() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <Link
      href="/account"
      className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 py-1 pl-1 pr-3 text-xs font-medium text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-100 sm:inline-flex"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={user.avatarUrl || "/profile-logo.jpg"}
        alt={user.name}
        className="h-6 w-6 rounded-full border border-emerald-200 bg-white object-cover"
      />
      <span>
        {user.name} · {user.credits} credits
      </span>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <main className="studio-grid relative min-h-screen overflow-x-hidden text-[#111111]">
      <BlueprintBg />
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-neutral-200 bg-white/90 px-6 py-4 backdrop-blur-md md:px-12">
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
          <Suspense
            fallback={
              <span className="hidden h-6 w-24 animate-pulse rounded-full bg-neutral-100 sm:inline-block" />
            }
          >
            <AuthenticatedUserBadge />
          </Suspense>
          <SignOutButton />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-12 pt-28 md:px-12">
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

        <div className="mt-10">
          <VideoUploader />
        </div>

        <h2 className="mt-14 text-sm font-semibold tracking-wider text-neutral-500 uppercase">
          How it works
        </h2>

        <HowItWorksCarousel />
      </section>
    </main>
  );
}
