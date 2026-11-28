import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const staticNavItems = [
  { label: "Features", href: "/#features" },
  { label: "Workflow", href: "/#workflow" },
  { label: "Studio", href: "/dashboard" },
];

async function DesktopSignInNavLink() {
  const user = await getCurrentUser();
  if (user) return null;

  return (
    <Link
      href="/login"
      className="text-sm font-medium text-neutral-600 transition hover:text-[#111111]"
    >
      Sign in
    </Link>
  );
}

async function NavbarRightActions() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/account"
          title={`${user.name} · Account & Profile`}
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
        <Link
          href="/dashboard"
          className="rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-neutral-800 sm:px-5 sm:py-2.5 sm:text-sm"
        >
          Open studio
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href="/login"
        className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs font-medium text-neutral-700 transition hover:border-[#111111] md:hidden"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-neutral-800 sm:px-5 sm:py-2.5 sm:text-sm"
      >
        Get started
      </Link>
    </div>
  );
}

export default function Navbar() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-200/70 bg-white/85 backdrop-blur-md">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 sm:py-4 md:px-12"
        >
          <Link
            href="/"
            aria-label="Caption Studio Home"
            className="flex items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-wordmark.png"
              alt="Caption Studio"
              className="h-10 w-auto object-contain sm:h-14"
            />
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            {staticNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-neutral-600 transition hover:text-[#111111]"
              >
                {item.label}
              </Link>
            ))}
            <Suspense fallback={null}>
              <DesktopSignInNavLink />
            </Suspense>
          </div>

          <Suspense
            fallback={
              <div className="h-9 w-28 animate-pulse rounded-full bg-neutral-100" />
            }
          >
            <NavbarRightActions />
          </Suspense>
        </nav>
      </header>
      <div aria-hidden="true" className="h-[68px] sm:h-[88px]" />
    </>
  );
}
