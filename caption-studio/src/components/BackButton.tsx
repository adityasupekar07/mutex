"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BackButton({
  href,
  fallbackHref = "/",
  className = "",
}: {
  href?: string;
  fallbackHref?: string;
  className?: string;
}) {
  const router = useRouter();

  const icon = (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path
        d="M12.5 5L7.5 10L12.5 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const classes = `inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white/80 text-[#111111] shadow-2xs transition hover:border-[#111111] ${className}`;

  if (href) {
    return (
      <Link href={href} aria-label="Go back" title="Go back" className={classes}>
        {icon}
      </Link>
    );
  }

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      title="Go back"
      className={classes}
    >
      {icon}
    </button>
  );
}
