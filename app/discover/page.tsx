import { Suspense } from "react";
import type { Metadata } from "next";
import { DiscoverForm } from "@/components/discover/discover-form";
import { DiscoveryResults, DiscoveryResultsSkeleton } from "@/components/discover/discovery-results";
import { parseDiscoveryParams } from "@/lib/domain/discover";
import { Panel } from "@/components/ui/panel";

interface DiscoverPageProps {
  searchParams: Promise<{
    q?: string;
    tld?: string | string[];
    max?: string;
    mode?: string;
    min?: string;
  }>;
}

const discoverDescription =
  "Find available domain names from a seed word. Generate short brand ideas, screen real DNS availability, confirm with registry RDAP and compare registration costs.";

export async function generateMetadata({ searchParams }: DiscoverPageProps): Promise<Metadata> {
  const params = await searchParams;
  const hasSearch = Object.values(params).some((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()),
  );

  return {
    title: "Find Available Domain Names — Free Domain Name Generator",
    description: discoverDescription,
    alternates: { canonical: "/discover" },
    robots: hasSearch ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      url: "/discover",
      title: "Find Available Domain Names",
      description: discoverDescription,
    },
  };
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const params = await searchParams;
  const tldParam = Array.isArray(params.tld) ? params.tld.join(",") : params.tld;
  const { seed, tlds, maxLength, mode, minScore } = parseDiscoveryParams({
    q: params.q,
    tld: tldParam,
    max: params.max,
    mode: params.mode,
    min: params.min,
  });

  return (
    <main className="mx-auto w-full max-w-4xl px-5 pt-10 pb-4 sm:px-8 sm:pt-14">
      <header className="max-w-xl">
        <p className="label">Discover</p>
        <h1 className="mt-3 text-[28px] leading-tight font-medium tracking-[-0.035em] sm:text-[34px]">
          find a domain nobody has taken.
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
          three ways in: build names around a concept, sweep one exact name across every extension,
          or find the closest openings to a name that is already gone. everything is screened for
          real availability, confirmed at the registry, and checked against the internet archive —
          because an unregistered name with ten years of history is a dropped domain, not a blank one.
        </p>
      </header>

      <div className="mt-8">
        <DiscoverForm seed={seed} tlds={tlds} maxLength={maxLength} mode={mode} minScore={minScore} />
      </div>

      <section className="mt-8">
        {seed ? (
          <>
            <div className="mb-3 flex items-end justify-between gap-4">
              <h2 className="text-[15px] font-medium tracking-[-0.01em]">
                {mode === "sweep"
                  ? `“${seed}” across every extension`
                  : mode === "variations"
                    ? `openings close to “${seed}”`
                    : `available around “${seed}”`}
              </h2>
              <span className="text-[12px] text-ink-3">
                {mode === "sweep" ? "registry order" : "ranked for domain investors"}
              </span>
            </div>
            <Suspense
              key={`${mode}-${seed}-${tlds.join()}-${maxLength}-${minScore}`}
              fallback={<DiscoveryResultsSkeleton />}
            >
              <DiscoveryResults
                seed={seed}
                tlds={tlds}
                maxLength={maxLength}
                mode={mode}
                minScore={minScore}
              />
            </Suspense>
          </>
        ) : (
          <Panel className="px-5 py-10 text-center">
            <p className="text-[14px] font-medium text-ink">Start with a word</p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-ink-3">
              A noun you&apos;d want a brand built around works best — a category term, a material,
              a place. Everything shown is checked for real availability before it appears.
            </p>
          </Panel>
        )}
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "real availability evidence",
            body: "every candidate is screened over dns, then re-checked against registry rdap. anything the registry knows about is dropped, and confirmed rows carry a mark.",
          },
          {
            title: "history is the signal",
            body: "each opening is checked against the internet archive. a free name with a decade of captures is a dropped domain that once had a real site on it.",
          },
          {
            title: "cost against potential",
            body: "ranking blends name quality, resale depth and the real registrar carrying cost, so a $83/year .ai has to earn its place against an $11 .com.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-line/90 bg-surface/80 px-4 py-4 shadow-[0_8px_24px_rgba(35,29,18,0.035)]">
            <p className="text-[13px] font-medium text-ink">{item.title}</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">{item.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
