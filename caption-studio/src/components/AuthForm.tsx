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
    <main className="studio-grid relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-12 text-[#111111]">
      {/* Blurred Light Dashboard Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 select-none overflow-hidden bg-[#fafafa]"
      >
        <div className="studio-grid min-h-screen opacity-55 blur-[10px]">
          <div className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 md:px-12">
            <div className="flex items-center gap-2 text-base font-bold tracking-tight text-[#111111]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] font-mono text-xs font-bold text-white">
                CS
              </span>
              <span>captionstudio</span>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Studio Ready
            </span>
          </div>

          <div className="mx-auto max-w-6xl px-6 py-12 md:px-12">
            <p className="text-4xl font-bold tracking-tight text-neutral-400 md:text-5xl">
              Turn videos into captioned content.
            </p>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <div className="h-36 rounded-2xl border border-neutral-200 bg-white/80 p-6" />
              <div className="h-36 rounded-2xl border border-neutral-200 bg-white/80 p-6" />
              <div className="h-36 rounded-2xl border border-neutral-200 bg-white/80 p-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Centered Auth Card */}
      <section className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-[0_16px_48px_rgba(17,17,17,0.08)]">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-[#111111]"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111111] font-mono text-[10px] font-bold text-white">
              CS
            </span>
            <span>captionstudio</span>
          </Link>

          <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
            AI Video Captioning
          </span>
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#111111]">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>

        <p className="mt-2 text-sm text-neutral-600">
          {isLogin
            ? "Sign in to continue to your captioning studio."
            : "Get started with your AI video captioning studio."}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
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
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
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
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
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
            className="w-full rounded-full bg-[#111111] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800"
          >
            {isLogin ? "Sign in" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <Link
            href={isLogin ? "/register" : "/login"}
            className="font-semibold text-[#111111] underline underline-offset-4"
          >
            {isLogin ? "Create one" : "Sign in"}
          </Link>
        </p>

        <p className="mt-6 text-center font-mono text-[11px] text-neutral-400">
          Prototype auth · Real sessions coming in Day 2
        </p>
      </section>
    </main>
  );
}
