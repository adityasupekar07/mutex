"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type AuthFormProps = {
  mode: "login" | "register";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!isLogin && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    // Temporary prototype only — real authentication is scheduled for Day 2.
    router.push("/dashboard");
  }

  return (
    <main className="fixed inset-0 flex h-screen w-screen items-center justify-center overflow-hidden bg-[#FEF6F0] px-4 text-[#161210]">
      {/* Visible, Softly Blurred Landing & Studio Backdrop (Non-scrollable) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 select-none overflow-hidden"
      >
        <div className="studio-grid h-full w-full blur-[4px]">
          {/* Navbar preview */}
          <div className="flex items-center justify-between border-b border-[#EAD2C0]/80 bg-[#FEF6F0]/90 px-6 py-4 md:px-12">
            <div className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#161210]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#161210] font-mono text-xs font-bold text-[#FEF6F0]">
                CS
              </span>
              <span>captionstudio</span>
            </div>
            <div className="hidden gap-6 text-sm text-[#665B53] md:flex">
              <span>Features</span>
              <span>Workflow</span>
              <span>Studio</span>
            </div>
            <span className="rounded-full bg-[#161210] px-5 py-2 text-sm font-medium text-[#FEF6F0]">
              Get started
            </span>
          </div>

          {/* Hero preview */}
          <div className="mx-auto max-w-5xl px-6 pt-16 text-center">
            <div className="mb-8 flex justify-center gap-3">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Whisper AI
              </span>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                Frame Sync
              </span>
              <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                YouTube &amp; Reels
              </span>
            </div>

            <div className="inline-block border border-dashed border-[#DFC1AC] bg-[#FFFBF8]/80 px-10 py-6">
              <p className="text-5xl font-bold tracking-tight text-[#161210] sm:text-6xl">
                Effortless captions.
              </p>
            </div>

            <div className="mt-14 grid gap-5 text-left md:grid-cols-3">
              <div className="rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8] p-5">
                <span className="text-xs font-medium text-emerald-700">
                  01 · Audio &amp; Sync
                </span>
                <p className="mt-2 text-sm font-semibold text-[#161210]">
                  Sync every word to the exact video frame.
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8] p-5">
                <span className="text-xs font-medium text-indigo-700">
                  02 · Typography
                </span>
                <p className="mt-2 text-sm font-semibold text-[#161210]">
                  Geist Sans · 28px · Bottom 12%
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8] p-5">
                <span className="text-xs font-medium text-rose-700">
                  03 · Export &amp; Share
                </span>
                <p className="mt-2 text-sm font-semibold text-[#161210]">
                  MP4 Burn-in · .SRT · Reels
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered Non-Scrollable Auth Card */}
      <section className="relative z-10 w-full max-w-md rounded-2xl border border-[#EAD2C0] bg-[#FFFBF8]/95 p-7 shadow-[0_20px_60px_rgba(22,18,16,0.12)] backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#111111]"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111111] font-mono text-[10px] font-bold text-white">
              CS
            </span>
            <span>captionstudio</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              AI Video Captioning
            </span>
            <Link
              href="/"
              aria-label="Close authentication modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-500 transition hover:border-[#111111] hover:text-[#111111]"
            >
              ✕
            </Link>
          </div>
        </div>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>

        <p className="mt-1.5 text-sm text-neutral-600">
          {isLogin
            ? "Sign in to continue to your captioning studio."
            : "Get started with your AI video captioning studio."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {!isLogin && (
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-semibold text-neutral-700"
              >
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-neutral-700"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-neutral-700"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800"
          >
            {isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-neutral-600">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-semibold text-[#111111] underline underline-offset-4"
          >
            {isLogin ? "Create one" : "Sign in"}
          </Link>
        </p>

        <p className="mt-4 text-center font-mono text-[11px] text-neutral-400">
          Prototype auth · Real sessions coming in Day 2
        </p>
      </section>
    </main>
  );
}
