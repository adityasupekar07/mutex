import Link from "next/link";

const footerGroups = [
  {
    heading: "Studio",
    links: [
      { label: "Overview", href: "/" },
      { label: "Workspace", href: "/dashboard" },
      { label: "Caption Editor", href: "/dashboard" },
      { label: "Font & Placement", href: "/#features" },
      { label: "MP4 Burn-in", href: "/#workflow" },
      { label: "SRT Export", href: "/#workflow" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "Whisper AI", href: "/#features" },
      { label: "Frame Sync", href: "/#features" },
      { label: "YouTube Shorts", href: "/#workflow" },
      { label: "Instagram Reels", href: "/#workflow" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Workflow", href: "/#workflow" },
      { label: "Get Started", href: "/register" },
      { label: "Updates", href: "/#features" },
      { label: "FAQs", href: "/#features" },
      { label: "Status", href: "/dashboard" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/" },
      { label: "Contact", href: "/register" },
      { label: "Support", href: "/dashboard" },
      { label: "Brand kit", href: "/" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms", href: "/" },
      { label: "Privacy", href: "/" },
      { label: "Security", href: "/" },
      { label: "Open source", href: "/" },
    ],
  },
  {
    heading: "Socials",
    links: [
      { label: "YouTube", href: "https://youtube.com" },
      { label: "Instagram", href: "https://instagram.com" },
      { label: "X", href: "https://x.com" },
      { label: "GitHub", href: "https://github.com" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          {/* Left Brand Column */}
          <div>
            <Link
              href="/"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] font-mono text-xs font-bold text-white"
              aria-label="Caption Studio Home"
            >
              CS
            </Link>

            <p className="mt-5 text-sm text-neutral-600">
              <span className="font-semibold text-[#111111]">
                Caption Studio
              </span>{" "}
              — AI for video creators
            </p>

            <div className="mt-3 inline-flex items-center gap-2 text-xs text-neutral-500">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-xs bg-orange-500 font-mono text-[10px] font-bold text-white">
                W
              </span>
              <span>Powered by Whisper &amp; FFmpeg</span>
            </div>
          </div>

          {/* Right 3x2 Link Grid */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.heading}>
                <h3 className="text-xs font-medium text-neutral-400">
                  {group.heading}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => {
                    const isExternal = link.href.startsWith("http");
                    return (
                      <li key={link.label}>
                        {isExternal ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm text-[#111111] transition hover:text-neutral-500"
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            className="text-sm text-[#111111] transition hover:text-neutral-500"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
