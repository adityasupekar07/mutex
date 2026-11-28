"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BackButton from "@/components/BackButton";
import {
  getFirebaseRedirectIdToken,
  signInWithFirebaseGoogle,
} from "@/lib/firebase-client";

type AuthFormProps = {
  mode: "login" | "register";
  isModal?: boolean;
};

export default function AuthForm({ mode, isModal = false }: AuthFormProps) {
  const router = useRouter();
  const isLogin = mode === "login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [forgotStep, setForgotStep] = useState<"none" | "request" | "reset">(
    "none"
  );
  const [newPassword, setNewPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [resendingOtp, setResendingOtp] = useState(false);
  const [error, setError] = useState(() => {
    if (typeof window === "undefined") return "";
    const oauthErr = new URLSearchParams(window.location.search).get("error");
    if (oauthErr === "google_not_configured") {
      return "Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local.";
    }
    if (oauthErr === "google_auth_failed") {
      return "Google Sign-In failed or was cancelled. Please try again.";
    }
    return "";
  });
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function completeFirebaseLogin(idToken: string) {
    const res = await fetch("/api/auth/firebase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Google Sign-In failed. Please try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  // Complete mobile Firebase redirect sign-in if returning from Google
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const idToken = await getFirebaseRedirectIdToken();
        if (!active || !idToken) return;
        setGoogleLoading(true);
        await completeFirebaseLogin(idToken);
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error
            ? err.message
            : "Google Sign-In failed. Please try again.";
        setError(
          msg.includes("auth/unauthorized-domain")
            ? "This domain/IP is not authorized in Firebase Console → Authentication → Settings → Authorized domains."
            : msg
        );
      } finally {
        if (active) setGoogleLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGoogleSignIn() {
    if (googleLoading || submitting) return;
    setError("");
    setGoogleLoading(true);
    try {
      const idToken = await signInWithFirebaseGoogle();
      if (!idToken) {
        // Redirect flow started for mobile browser
        return;
      }
      await completeFirebaseLogin(idToken);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Google Sign-In failed. Please try again.";
      if (msg.includes("auth/popup-closed-by-user")) {
        setError("Google Sign-In popup was closed before completing.");
      } else if (msg.includes("auth/unauthorized-domain")) {
        setError(
          "This domain/IP is not authorized in Firebase Console → Authentication → Settings → Authorized domains."
        );
      } else {
        setError(msg);
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  // Prevent background page scrolling while the auth modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  function handleClose() {
    if (isModal) {
      router.back();
    } else {
      router.push("/");
    }
  }

  async function requestRegisterOtp() {
    const res = await fetch("/api/auth/register/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      devPreview?: boolean;
      devOtp?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(data.error ?? "Unable to send verification code.");
      return false;
    }
    setOtpSent(true);
    setOtp("");
    setInfoMessage(
      data.devPreview && data.devOtp
        ? `Dev mode (no SMTP set): your verification code is ${data.devOtp}`
        : `We sent a 6-digit verification code to ${email.trim().toLowerCase()}.`
    );
    return true;
  }

  async function requestForgotOtp() {
    const res = await fetch("/api/auth/forgot-password/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      devPreview?: boolean;
      devOtp?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(data.error ?? "Unable to send password reset code.");
      return false;
    }
    setForgotStep("reset");
    setOtp("");
    setNewPassword("");
    setInfoMessage(
      data.devPreview && data.devOtp
        ? `Dev mode (no SMTP set): your reset code is ${data.devOtp}`
        : `We sent a 6-digit password reset code to ${email.trim().toLowerCase()}.`
    );
    return true;
  }

  async function handleResendOtp() {
    if (resendingOtp || submitting) return;
    setError("");
    setInfoMessage("");
    setResendingOtp(true);
    try {
      if (forgotStep === "reset") {
        await requestForgotOtp();
      } else {
        await requestRegisterOtp();
      }
    } catch {
      setError("Network error while resending verification code.");
    } finally {
      setResendingOtp(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setInfoMessage("");

    if (isLogin && forgotStep === "request") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Please enter a valid email address.");
        return;
      }
      setSubmitting(true);
      try {
        await requestForgotOtp();
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (isLogin && forgotStep === "reset") {
      if (!/^\d{6}$/.test(otp.trim())) {
        setError("Please enter the 6-digit reset code.");
        return;
      }
      if (newPassword.length < 6) {
        setError("New password must contain at least 6 characters.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await fetch("/api/auth/forgot-password/reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            otp: otp.trim(),
            newPassword,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Unable to reset password. Please try again.");
          return;
        }
        setForgotStep("none");
        setOtp("");
        setNewPassword("");
        setPassword("");
        setInfoMessage(
          "Password reset successfully! Sign in with your new password."
        );
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!isLogin && otpSent) {
      if (!/^\d{6}$/.test(otp.trim())) {
        setError("Please enter the 6-digit verification code.");
        return;
      }
      setSubmitting(true);
      try {
        const res = await fetch("/api/auth/register/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp: otp.trim() }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Verification failed. Please try again.");
          return;
        }
        router.push("/dashboard");
        router.refresh();
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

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

    setSubmitting(true);
    try {
      if (!isLogin) {
        await requestRegisterOtp();
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Authentication failed. Please try again.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const card = (
    <section className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-200 bg-white/95 p-5 shadow-[0_20px_60px_rgba(17,17,17,0.14)] backdrop-blur-xs sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BackButton fallbackHref="/" />
          <Link
            href="/"
            aria-label="Caption Studio Home"
            className="inline-flex items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-wordmark.png"
              alt="Caption Studio"
              className="h-12 w-auto object-contain"
            />
          </Link>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close authentication modal"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-sm font-medium text-neutral-500 transition hover:border-[#111111] hover:text-[#111111]"
        >
          ✕
        </button>
      </div>

      <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
        {isLogin ? "Welcome back" : "Create your account"}
      </h1>

      <p className="mt-1.5 text-sm text-neutral-600">
        {isLogin
          ? "Sign in to continue to your captioning studio."
          : "Get started with your AI video captioning studio."}
      </p>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading || submitting}
        className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#111111] shadow-2xs transition hover:border-neutral-400 hover:bg-neutral-50 disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.96H1.28v3.12A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.29 14.26A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.26V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4.01-3.12Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.78c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.62l4.01 3.12c.94-2.85 3.59-4.96 6.71-4.96Z"
          />
        </svg>
        {googleLoading ? "Connecting Google..." : "Continue with Google"}
      </button>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-neutral-200" />
        <span className="font-mono text-[10px] tracking-wider text-neutral-400 uppercase">
          or with email
        </span>
        <div className="h-px flex-1 bg-neutral-200" />
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {isLogin && forgotStep !== "none" ? (
          <div className="space-y-3">
            {forgotStep === "request" ? (
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1.5 block text-xs font-semibold text-neutral-700"
                >
                  Account email address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
                />
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="reset-otp"
                    className="mb-1.5 block text-xs font-semibold text-neutral-700"
                  >
                    6-digit reset code
                  </label>
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="123456"
                    className="w-full rounded-xl border border-neutral-300 bg-neutral-50/60 px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.35em] text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1.5 block text-xs font-semibold text-neutral-700"
                  >
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
                  />
                </div>
              </>
            )}

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setForgotStep("none");
                  setOtp("");
                  setNewPassword("");
                  setInfoMessage("");
                  setError("");
                }}
                className="font-medium text-neutral-500 hover:text-[#111111] hover:underline"
              >
                ← Back to sign in
              </button>
              {forgotStep === "reset" && (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendingOtp}
                  className="font-semibold text-[#111111] hover:underline disabled:opacity-50"
                >
                  {resendingOtp ? "Sending..." : "Resend code"}
                </button>
              )}
            </div>
          </div>
        ) : !isLogin && otpSent ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="otp"
                className="mb-1.5 block text-xs font-semibold text-neutral-700"
              >
                6-digit verification code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="w-full rounded-xl border border-neutral-300 bg-neutral-50/60 px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.35em] text-[#111111] outline-none transition focus:border-[#111111] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtp("");
                  setInfoMessage("");
                  setError("");
                }}
                className="font-medium text-neutral-500 hover:text-[#111111] hover:underline"
              >
                ← Change email
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendingOtp}
                className="font-semibold text-[#111111] hover:underline disabled:opacity-50"
              >
                {resendingOtp ? "Sending..." : "Resend code"}
              </button>
            </div>
          </div>
        ) : (
          <>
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
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Password
                </label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep("request");
                      setError("");
                      setInfoMessage("");
                    }}
                    className="text-xs font-medium text-neutral-600 hover:text-[#111111] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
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
          </>
        )}

        {infoMessage && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
            {infoMessage}
          </p>
        )}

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
          disabled={submitting}
          className="w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? forgotStep === "request"
              ? "Sending reset code..."
              : forgotStep === "reset"
                ? "Resetting password..."
                : isLogin
                  ? "Signing in..."
                  : otpSent
                    ? "Verifying..."
                    : "Sending verification code..."
            : forgotStep === "request"
              ? "Send reset code"
              : forgotStep === "reset"
                ? "Verify & reset password"
                : isLogin
                  ? "Sign in"
                  : otpSent
                    ? "Verify & create account"
                    : "Send verification code"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-neutral-600">
        {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
        <Link
          href={isLogin ? "/register" : "/login"}
          replace={isModal}
          className="font-semibold text-[#111111] underline underline-offset-4"
        >
          {isLogin ? "Create one" : "Sign in"}
        </Link>
      </p>
    </section>
  );

  // When intercepted over an existing page, blur the live page behind the card
  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isLogin ? "Sign in" : "Create account"}
        className="fixed inset-0 z-50 flex items-center justify-center bg-white/45 px-4 backdrop-blur-md"
      >
        {card}
      </div>
    );
  }

  return (
    <main className="fixed inset-0 flex h-screen w-screen items-center justify-center overflow-hidden bg-white px-4 text-[#111111]">
      {/* Visible, Softly Blurred Landing Backdrop for direct /login or /register visits */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 select-none overflow-hidden"
      >
        <div className="studio-grid h-full w-full blur-[4px]">
          <div className="flex items-center justify-between border-b border-neutral-200/80 bg-white/90 px-6 py-4 md:px-12">
            <div className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-wordmark.png"
                alt="Caption Studio"
                className="h-14 w-auto object-contain"
              />
            </div>
            <span className="rounded-full bg-[#111111] px-5 py-2 text-sm font-medium text-white">
              Get started
            </span>
          </div>

          <div className="mx-auto max-w-5xl px-6 pt-16 text-center">
            <div className="inline-block border border-dashed border-neutral-300 bg-white/80 px-10 py-6">
              <p className="text-5xl font-bold tracking-tight text-[#111111] sm:text-6xl">
                Effortless captions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {card}
    </main>
  );
}
