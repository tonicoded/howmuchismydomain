import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { SearchForm } from "@/components/search-form";
import { domainHref } from "@/lib/domain/normalize";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const EXAMPLES = ["cursor.com", "stripe.com", "chat.com"];

export const metadata: Metadata = {
  title: { absolute: "Free Domain Value Checker — How Much Is My Domain Worth?" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Free Domain Value Checker — How Much Is My Domain Worth?",
    description: SITE_DESCRIPTION,
  },
};

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl("/")}#website`,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        alternateName: "How Much Is My Domain",
        description: SITE_DESCRIPTION,
        inLanguage: "en",
      },
      {
        "@type": "WebApplication",
        "@id": `${absoluteUrl("/")}#application`,
        name: "howmuchismydomain domain value checker",
        url: absoluteUrl("/"),
        description: SITE_DESCRIPTION,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires a modern web browser",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Estimated domain value range",
          "Transparent domain score",
          "Registry RDAP registration data",
          "Wholesale and end-user valuation ranges",
          "Domain availability evidence",
        ],
      },
    ],
  };

  return (
    <main className="relative overflow-hidden">
      <JsonLd data={structuredData} />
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
          <SearchForm />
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

      <section aria-labelledby="domain-value-checker" className="border-y border-line/75 bg-surface/35">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="label">free domain appraisal</p>
          <h2 id="domain-value-checker" className="mt-3 max-w-3xl text-[27px] leading-tight font-medium tracking-[-0.04em] sm:text-[38px]">
            a domain value checker that shows its work.
          </h2>
          <p className="mt-5 max-w-3xl text-[15px] leading-[1.75] text-ink-2 sm:text-[16px]">
            howmuchismydomain is a free domain appraisal tool for owners, buyers and domain investors.
            Enter any domain name to get an estimated wholesale range, a patient end-user range,
            a domain score and the factors that moved the estimate. The result is a transparent
            starting point for research—not a promise that the domain will sell at that price.
          </p>

          <div className="mt-10 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-3">
            {[
              {
                number: "01",
                title: "name quality",
                body: "length, extension, words, memorability, commercial intent and buyer reach are scored separately.",
              },
              {
                number: "02",
                title: "market evidence",
                body: "relevant reported sales and published market benchmarks are kept distinct from the model estimate.",
              },
              {
                number: "03",
                title: "registration facts",
                body: "registry rdap data checks status, age and registrar without exposing registrant contact details.",
              },
            ].map((item) => (
              <article key={item.number} className="bg-surface px-5 py-6 sm:min-h-44 sm:px-6">
                <p className="numeric text-[11px] font-medium text-accent-ink">{item.number}</p>
                <h3 className="mt-5 text-[16px] font-medium tracking-[-0.02em] text-ink">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-domain-valuation-works" className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="label">domain valuation explained</p>
            <h2 id="how-domain-valuation-works" className="mt-3 text-[27px] leading-tight font-medium tracking-[-0.04em] sm:text-[34px]">
              how is a domain name valued?
            </h2>
            <p className="mt-4 text-[14.5px] leading-[1.75] text-ink-2">
              A domain has no fixed book value. Its likely price depends on who is buying, how quickly
              the owner needs to sell and how well the name fits a credible business. That is why the
              calculator returns ranges rather than one false-precision number.
            </p>
            <Link href="/about" className="mt-5 inline-block text-[13px] font-medium text-accent-ink underline decoration-accent/35 underline-offset-4 hover:decoration-accent">
              read the full valuation methodology
            </Link>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {[
              {
                question: "how much is my domain worth?",
                answer: "Your domain is worth what a qualified buyer will pay, but a useful estimate starts with the extension, length, language, commercial relevance, brandability, age and comparable market evidence. The checker combines those signals into separate investor and end-user ranges so a quick wholesale exit is not confused with a patient retail sale.",
              },
              {
                question: "is this domain value calculator free?",
                answer: "Yes. You can check a domain name without creating an account. The result includes the estimated value range, valuation confidence, domain score, liquidity signal and available registration evidence. There is no paid appraisal hidden behind the result.",
              },
              {
                question: "is an automatic domain appraisal exact?",
                answer: "No automated appraisal can know the motivation or budget of a future buyer. Treat the estimate as a research range, not a certified appraisal or guaranteed sale price. Compare it with recent relevant sales, current offers and your own holding costs before buying or selling.",
              },
              {
                question: "what makes a domain name valuable?",
                answer: "Short, memorable, easy-to-spell names in trusted extensions usually have the broadest buyer pool. Clear commercial words, strong brand fit and age can help. Hyphens, confusing spelling, narrow use cases and high renewal costs can reduce liquidity even when a name sounds attractive.",
              },
            ].map((item) => (
              <article key={item.question} className="py-5 first:pt-0 last:pb-0">
                <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">{item.question}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.75] text-ink-2">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line/75 bg-paper-sunk/35">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-5 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="text-[18px] font-medium tracking-[-0.025em]">looking for an unregistered name?</h2>
            <p className="mt-1.5 text-[13.5px] text-ink-3">generate ideas, check availability and compare real registration costs.</p>
          </div>
          <Link href="/discover" className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-[13px] font-medium text-paper shadow-[0_6px_18px_rgba(25,25,20,0.15)] transition-colors hover:bg-accent-ink">
            find available domains
          </Link>
        </div>
      </section>
    </main>
  );
}
