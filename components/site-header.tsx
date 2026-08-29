import Link from "next/link";
import { Wordmark } from "@/components/wordmark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/75 shadow-[0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="group -mx-1 rounded px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-accent/30">
          <Wordmark />
        </Link>
        <nav className="flex items-center gap-2 text-[11px] min-[360px]:gap-3 min-[360px]:text-[12px] sm:gap-6 sm:text-[13px]">
          <Link
            href="/discover"
            className="text-ink-2 transition-colors duration-150 hover:text-ink"
          >
            find domains
          </Link>
          <Link href="/about" className="hidden text-ink-2 transition-colors duration-150 hover:text-ink sm:inline">
            methodology
          </Link>
        </nav>
      </div>
    </header>
  );
}
