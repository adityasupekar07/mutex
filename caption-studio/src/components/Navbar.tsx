import Link from "next/link";

const navItems = [
  { label: "Features", href: "/#features" },
  { label: "Workflow", href: "/#workflow" },
  { label: "Studio", href: "/dashboard" },
  { label: "Sign in", href: "/login" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#EAD2C0]/80 bg-[#FEF6F0]/85 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12"
      >
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#161210]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#161210] font-mono text-xs font-bold text-[#FEF6F0]">
            CS
          </span>
          <span>captionstudio</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-[#665B53] transition hover:text-[#161210]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <Link
          href="/register"
          className="rounded-full bg-[#161210] px-5 py-2.5 text-sm font-medium text-[#FEF6F0] shadow-sm transition hover:bg-[#2C2420]"
        >
          Get started
        </Link>
      </nav>
    </header>
  );
}
