import Link from "next/link";

const navItems = [
  { label: "Features", href: "/#features" },
  { label: "Workflow", href: "/#workflow" },
  { label: "Studio", href: "/dashboard" },
  { label: "Sign in", href: "/login" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200/70 bg-white/85 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#111111]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] font-mono text-xs font-bold text-white">
            CS
          </span>
          <span>captionstudio</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-neutral-600 transition hover:text-[#111111]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          href="/register"
          className="rounded-full bg-[#111111] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-neutral-800"
        >
          Get started
        </Link>
      </nav>
    </header>
  );
}
