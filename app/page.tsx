import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { domainHref } from "@/lib/domain/normalize";

const EXAMPLES = ["cursor.com", "stripe.com", "chat.com"];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <section className="relative mx-auto flex min-h-[calc(100svh-7rem)] w-full max-w-6xl flex-col items-center justify-center px-5 py-14 text-center sm:px-8 sm:py-20">
        <div className="pointer-events-none absolute top-[8%] left-1/2 -z-10 h-72 w-[min(110vw,64rem)] -translate-x-1/2 rounded-full bg-accent/8 blur-[80px]" aria-hidden />
        <div className="pointer-events-none absolute inset-x-[12%] top-[18%] -z-10 h-px bg-gradient-to-r from-transparent via-line-strong/45 to-transparent" aria-hidden />

        <p className="label flex items-center gap-3 rounded-full border border-line-strong/80 bg-surface/68 px-4 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_30px_rgba(35,29,18,0.025)] backdrop-blur-sm">
          <span className="h-px w-4 bg-accent/75" aria-hidden />
          the domain valuation desk
          <span className="h-px w-4 bg-accent/75" aria-hidden />
        </p>

        <h1 className="mt-8 max-w-4xl text-[40px] leading-[0.98] font-medium tracking-[-0.062em] text-balance min-[390px]:text-[47px] sm:mt-10 sm:text-[66px] lg:text-[74px]">
          what is your domain really worth?
        </h1>

        <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-ink-2 text-balance sm:text-[17px] sm:leading-[1.75]">
          a considered valuation, transparent scoring and live registration intelligence for any domain.
        </p>

        <div className="mt-9 w-full max-w-3xl sm:mt-11">
          <SearchForm autoFocus />
        </div>

        <p className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12.5px] text-ink-3 sm:text-[13px]">
          <span>try</span>
          {EXAMPLES.map((example, index) => (
            <span key={example} className="flex items-center gap-2">
              <Link
                href={domainHref(example)}
                className="text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-accent-ink hover:decoration-accent/50"
              >
                {example}
              </Link>
              {index < EXAMPLES.length - 1 ? <span className="text-line-strong">·</span> : null}
            </span>
          ))}
        </p>

        <p className="mt-7 flex max-w-lg flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12.5px] leading-relaxed text-ink-3 sm:mt-8 sm:text-[13px]">
          <span>hunting for something unregistered?</span>
          <Link
            href="/discover"
            className="text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-accent-ink hover:decoration-accent/50"
          >
            open the sniper
          </Link>
        </p>
      </section>
    </main>
  );
}
