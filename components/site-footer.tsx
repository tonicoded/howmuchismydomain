import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-line/80 bg-surface/35">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-10 text-[12px] text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="max-w-xl leading-relaxed">
          Valuations are experimental model estimates, not appraisals, offers or financial advice.
          Registration data comes from registry RDAP services.
        </p>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:shrink-0 sm:justify-end">
          <Link href="/" className="transition-colors duration-150 hover:text-ink">
            domain value checker
          </Link>
          <Link href="/discover" className="transition-colors duration-150 hover:text-ink">
            find available domains
          </Link>
          <Link href="/about" className="transition-colors duration-150 hover:text-ink">
            valuation methodology
          </Link>
          <Link href="/privacy" className="transition-colors duration-150 hover:text-ink">
            privacy
          </Link>
          <span className="tracking-[-0.02em] text-ink-4">howmuchismydomain.com</span>
        </nav>
      </div>
    </footer>
  );
}
