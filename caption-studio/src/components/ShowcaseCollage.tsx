"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type CollageFrame = {
  src: string;
  alt: string;
  className: string;
  spreadX: number; // px offset when split apart (progress = 0)
  spreadY: number; // px offset when split apart (progress = 0)
  spreadRotate: number; // extra deg tilt when split apart
};

const collageFrames: CollageFrame[] = [
  // Back layer (z-10)
  {
    src: "/showcase/frame-5.jpg",
    alt: "Creator filming talking-head video in concrete loft",
    className:
      "left-[11%] top-[9%] z-10 w-[16%] -rotate-3 rounded-lg border border-neutral-200/80 bg-white p-1 opacity-85 shadow-xl",
    spreadX: -190,
    spreadY: -120,
    spreadRotate: -8,
  },
  {
    src: "/showcase/frame-4.jpg",
    alt: "Minimalist lens setup on travertine desk",
    className:
      "left-[24%] top-[35%] z-10 w-[13%] rotate-2 rounded-md ring-1 ring-black/10 opacity-75 shadow-lg",
    spreadX: -130,
    spreadY: 40,
    spreadRotate: 6,
  },
  {
    src: "/showcase/frame-6.jpg",
    alt: "Filmmaker adjusting cinema camera focus ring",
    className:
      "left-[46%] top-[23%] z-10 w-[14%] -rotate-2 rounded-lg border border-neutral-200/70 bg-white p-1 opacity-80 shadow-lg",
    spreadX: 30,
    spreadY: -130,
    spreadRotate: -5,
  },
  {
    src: "/showcase/frame-7.jpg",
    alt: "Fashion creator walking in architectural courtyard",
    className:
      "left-[58%] top-[47%] z-10 w-[15%] rotate-3 rounded-md ring-1 ring-black/10 opacity-80 shadow-lg",
    spreadX: 160,
    spreadY: 70,
    spreadRotate: 9,
  },

  // Mid layer (z-20)
  {
    src: "/showcase/frame-8.jpg",
    alt: "Creative director reviewing video frames on laptop",
    className:
      "left-[34%] top-[1%] z-20 w-[18%] rotate-1 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-2xl",
    spreadX: -40,
    spreadY: -180,
    spreadRotate: 5,
  },
  {
    src: "/showcase/frame-9.jpg",
    alt: "Sound designer in minimalist acoustic studio",
    className:
      "left-[16%] bottom-[3%] z-20 w-[16%] -rotate-2 rounded-lg ring-1 ring-black/10 shadow-2xl",
    spreadX: -180,
    spreadY: 160,
    spreadRotate: -7,
  },
  {
    src: "/showcase/frame-10.jpg",
    alt: "Minimalist studio softbox lighting setup",
    className:
      "left-[50%] bottom-[1%] z-20 w-[16%] rotate-2 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-2xl",
    spreadX: 90,
    spreadY: 180,
    spreadRotate: 8,
  },
  {
    src: "/showcase/frame-11.jpg",
    alt: "Creator with mirrorless camera in sunlit gallery",
    className:
      "right-[3%] top-[31%] z-20 w-[17%] -rotate-1 rounded-lg ring-1 ring-black/10 shadow-2xl",
    spreadX: 230,
    spreadY: -30,
    spreadRotate: 10,
  },

  // Front layer (z-30)
  {
    src: "/showcase/frame-1.jpg",
    alt: "Creator filming in minimalist sunlit studio",
    className:
      "left-[2%] top-[21%] z-30 w-[19%] -rotate-2 rounded-xl border border-neutral-200/90 bg-white p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.2)]",
    spreadX: -240,
    spreadY: -40,
    spreadRotate: -10,
  },
  {
    src: "/showcase/frame-2.jpg",
    alt: "Podcaster in minimalist studio with microphone",
    className:
      "left-[37%] bottom-[9%] z-30 w-[21%] rotate-1 rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_32px_85px_rgba(0,0,0,0.24)]",
    spreadX: 0,
    spreadY: 150,
    spreadRotate: -4,
  },
  {
    src: "/showcase/frame-3.jpg",
    alt: "Editorial lifestyle reel shoot",
    className:
      "right-[17%] top-[6%] z-30 w-[21%] rotate-2 rounded-xl ring-1 ring-black/10 shadow-[0_28px_70px_rgba(0,0,0,0.2)]",
    spreadX: 210,
    spreadY: -140,
    spreadRotate: 9,
  },
];

export default function ShowcaseCollage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      const id = window.requestAnimationFrame(() => setProgress(1));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;

    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      // 0 when section top enters bottom of viewport, 1 after scrolling deeper past center
      const start = vh * 1.05;
      const end = vh * 0.02;
      const raw = (start - rect.top) / (start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      // Smoothstep easing for a gentler, more tactile finish
      const eased = clamped * clamped * (3 - 2 * clamped);

      setProgress(eased);
    };

    const handleScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const spreadFactor = 1 - progress;

  return (
    <section
      ref={containerRef}
      className="studio-grid overflow-hidden border-b border-neutral-200 px-6 py-24 md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Desktop layered cluster with scroll-driven convergence */}
        <div className="relative mx-auto hidden h-[580px] w-full max-w-5xl md:block">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-amber-100/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 inset-y-8 rounded-3xl border border-dashed border-neutral-300/70"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-8 top-6 font-mono text-xs text-neutral-400"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-8 top-6 font-mono text-xs text-neutral-400"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 left-8 font-mono text-xs text-neutral-400"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-6 right-8 font-mono text-xs text-neutral-400"
          >
            +
          </span>

          {/* Giant spaced editorial typography sandwiched at z-20 */}
          <p
            aria-hidden="true"
            style={{
              opacity: 0.25 + progress * 0.55,
              transform: `translateY(-50%) scale(${0.92 + progress * 0.08})`,
            }}
            className="pointer-events-none absolute inset-x-0 top-[44%] z-20 select-none text-center font-serif text-7xl tracking-[0.42em] text-[#111111] uppercase transition-opacity duration-150 lg:text-8xl"
          >
            STUDIO©
          </p>

          {collageFrames.map((frame, index) => {
            const tx = frame.spreadX * spreadFactor;
            const ty = frame.spreadY * spreadFactor;
            const rot = frame.spreadRotate * spreadFactor;
            const scale = 0.94 + progress * 0.06;
            const tornClass =
              index % 3 === 0
                ? "torn-card-a"
                : index % 3 === 1
                  ? "torn-card-b"
                  : "torn-card-c";

            return (
              <div
                key={index}
                style={{
                  transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                }}
                className={`absolute transition-[transform,filter,z-index] duration-500 ease-out will-change-transform hover:z-40 ${frame.className.replace("overflow-hidden", "").replace(/rounded-\S+/g, "").replace(/border[^\s]*/g, "").replace(/ring[^\s]*/g, "").replace(/bg-white/g, "").replace(/p-\d+(\.\d+)?/g, "")}`}
              >
                <div className={`${tornClass} relative bg-white p-1.5`}>
                  <Image
                    src={frame.src}
                    alt={frame.alt}
                    width={600}
                    height={800}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="paper-crease pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile staggered collage with STUDIO© watermark, torn edges & scroll motion */}
        <div className="relative mx-auto py-8 md:hidden">
          <p
            aria-hidden="true"
            style={{ opacity: 0.25 + progress * 0.5 }}
            className="pointer-events-none absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 select-none text-center font-serif text-4xl tracking-[0.35em] text-[#111111] uppercase"
          >
            STUDIO©
          </p>

          <div className="relative z-10 grid grid-cols-2 gap-3.5">
            <div
              style={{
                transform: `translate3d(${-24 * spreadFactor}px, ${-18 * spreadFactor}px, 0) rotate(${-3 - 4 * spreadFactor}deg)`,
              }}
              className="drop-shadow-lg transition-transform duration-500 ease-out"
            >
              <div className="torn-card-a relative bg-white p-1">
                <Image
                  src="/showcase/frame-1.jpg"
                  alt="Creator filming in minimalist studio"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div aria-hidden="true" className="paper-crease pointer-events-none absolute inset-0" />
              </div>
            </div>
            <div
              style={{
                transform: `translate3d(${24 * spreadFactor}px, ${-10 * spreadFactor}px, 0) rotate(${2 + 4 * spreadFactor}deg)`,
              }}
              className="mt-6 drop-shadow-lg transition-transform duration-500 ease-out"
            >
              <div className="torn-card-b relative bg-white p-1">
                <Image
                  src="/showcase/frame-2.jpg"
                  alt="Podcaster in clean studio with microphone"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div aria-hidden="true" className="paper-crease pointer-events-none absolute inset-0" />
              </div>
            </div>
            <div
              style={{
                transform: `translate3d(${-20 * spreadFactor}px, ${18 * spreadFactor}px, 0) rotate(${2 + 3 * spreadFactor}deg)`,
              }}
              className="-mt-2 drop-shadow-lg transition-transform duration-500 ease-out"
            >
              <div className="torn-card-c relative bg-white p-1">
                <Image
                  src="/showcase/frame-3.jpg"
                  alt="Editorial lifestyle reel shoot"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div aria-hidden="true" className="paper-crease pointer-events-none absolute inset-0" />
              </div>
            </div>
            <div
              style={{
                transform: `translate3d(${20 * spreadFactor}px, ${22 * spreadFactor}px, 0) rotate(${-2 - 3 * spreadFactor}deg)`,
              }}
              className="mt-4 drop-shadow-lg transition-transform duration-500 ease-out"
            >
              <div className="torn-card-a relative bg-white p-1">
                <Image
                  src="/showcase/frame-8.jpg"
                  alt="Creative director reviewing video frames"
                  width={600}
                  height={800}
                  className="aspect-[3/4] w-full object-cover"
                />
                <div aria-hidden="true" className="paper-crease pointer-events-none absolute inset-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
