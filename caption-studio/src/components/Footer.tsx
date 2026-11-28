import Link from "next/link";

const footerColumns = [
  {
    heading: "Products",
    links: [
      { label: "AI Captions", href: "/dashboard", isNew: true },
      { label: "Frame Sync", href: "/#features", isNew: false },
      { label: "Style Studio", href: "/#workflow", isNew: false },
      { label: "MP4 & SRT Export", href: "/#workflow", isNew: true },
      { label: "Changelog", href: "/#features", isNew: false },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Workflow", href: "/#workflow", isNew: false },
      { label: "Architecture", href: "/#features", isNew: false },
      { label: "YouTube Shorts", href: "/dashboard", isNew: false },
      { label: "Instagram Reels", href: "/dashboard", isNew: false },
      { label: "Help center", href: "/register", isNew: false },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/", isNew: false },
      { label: "Open studio", href: "/dashboard", isNew: false },
      { label: "Sign in", href: "/login", isNew: false },
      { label: "Create account", href: "/register", isNew: false },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="sticky bottom-0 z-0 overflow-hidden bg-[#111111] px-6 pt-20 text-white md:px-12 md:pt-24">
      <div className="mx-auto max-w-6xl">
        {/* Top Row: Brand + 3 Columns */}
        <div className="grid gap-12 md:grid-cols-[1.4fr_2fr]">
          <div>
            <Link
              href="/"
              aria-label="Caption Studio"
              className="inline-flex items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-wordmark-light.png"
                alt="Caption Studio"
                className="h-16 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerColumns.map((column) => (
              <div key={column.heading}>
                <h3 className="text-xs font-medium text-neutral-500">
                  {column.heading}
                </h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label} className="flex items-center gap-2">
                      <Link
                        href={link.href}
                        className="text-sm font-medium text-neutral-200 transition hover:text-white"
                      >
                        {link.label}
                      </Link>
                      {link.isNew && (
                        <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                          New
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Copyright & Legal Bar */}
        <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-800/80 pt-8 text-xs text-neutral-400">
          <p>© Caption Studio 2026.</p>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-5">
              <Link href="/" className="transition hover:text-white">
                Privacy
              </Link>
              <Link href="/" className="transition hover:text-white">
                Terms
              </Link>
              <Link href="/" className="transition hover:text-white">
                Security
              </Link>
            </div>

            <div className="flex items-center gap-4 border-l border-neutral-800 pl-5 text-neutral-300">
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="transition hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="transition hover:text-white"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.2 2.25h3.3l-7.2 8.23 8.5 11.27h-6.6l-5.2-6.8-6 6.8H1.7l7.7-8.8L1.2 2.25H8l4.7 6.2 5.5-6.2zm-1.2 17.5h1.8L7.1 4.1H5.2l11.8 15.65z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="transition hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zm9.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Giant Cropped Background Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-10 select-none overflow-hidden text-center leading-none"
      >
        <p className="-mb-6 text-[15vw] font-bold tracking-tighter text-[#1D1D1D] sm:-mb-10">
          CaptionStudio
        </p>
      </div>
    </footer>
  );
}
