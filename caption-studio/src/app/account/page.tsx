import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AccountDashboard from "@/components/AccountDashboard";
import BackButton from "@/components/BackButton";
import BlueprintBg from "@/components/BlueprintBg";
import SignOutButton from "@/components/SignOutButton";

async function AuthenticatedAccountBadge() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <Link
      href="/account"
      title={`${user.name} · ${user.credits} credits`}
      aria-label="Account & Profile"
      className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-neutral-300 bg-white shadow-2xs transition hover:border-[#111111]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={user.avatarUrl || "/profile-logo.jpg"}
        alt={user.name}
        className="h-full w-full object-cover"
      />
    </Link>
  );
}

export default function AccountPage() {
  return (
    <main className="studio-grid relative min-h-screen overflow-x-hidden text-[#111111]">
      <BlueprintBg />
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-neutral-200 bg-white/90 px-6 py-4 backdrop-blur-md md:px-12">
        <div className="flex items-center gap-3">
          <BackButton fallbackHref="/dashboard" />
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold tracking-tight text-[#111111]"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] font-mono text-xs font-bold text-white">
              CS
            </span>
            <span>captionstudio</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden rounded-full border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition hover:border-[#111111] sm:inline-block"
          >
            Studio
          </Link>
          <Suspense
            fallback={
              <span className="hidden h-6 w-24 animate-pulse rounded-full bg-neutral-100 sm:inline-block" />
            }
          >
            <AuthenticatedAccountBadge />
          </Suspense>
          <SignOutButton />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-28 md:px-12">
        <div className="inline-block rounded-full border border-neutral-200 bg-white px-3.5 py-1 text-xs font-semibold text-neutral-600 shadow-2xs">
          Account, History &amp; Plans
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] md:text-4xl">
          Your profile, credits &amp; task history.
        </h1>

        <div className="mt-8">
          <AccountDashboard />
        </div>
      </section>
    </main>
  );
}
