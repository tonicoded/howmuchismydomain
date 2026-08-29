import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { SearchForm } from "@/components/search-form";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { DataList, DataRow } from "@/components/domain/data-list";
import { OverviewBand, OverviewCells, OverviewCellsSkeleton, ScoreCell } from "@/components/domain/overview-band";
import { RegistrationRows, RegistrationRowsSkeleton } from "@/components/domain/registration-panel";
import { ScorePanel } from "@/components/domain/score-panel";
import { WhyPanel } from "@/components/domain/why-panel";
import { ValuationPanel, ValuationPanelSkeleton } from "@/components/domain/valuation-panel";
import { AvailabilityPanel } from "@/components/domain/availability-panel";
import { MarketPanel } from "@/components/domain/market-panel";
import { DropWatchPanel } from "@/components/domain/drop-watch-panel";
import { SourcesPanel, SourcesPanelSkeleton } from "@/components/domain/sources-panel";
import { ShareButton } from "@/components/domain/share-button";
import { StatusChip } from "@/components/domain/status-chip";
import { WhyPanelStatic } from "@/components/domain/why-panel-static";
import { JsonLd } from "@/components/seo/json-ld";

import { domainHref, normalizeDomain } from "@/lib/domain/normalize";
import { explainIntelligence, getStaticAnalysis, loadIntelligence } from "@/lib/domain/intelligence";
import { estimateText } from "@/components/domain/estimate";
import { getTldProfile } from "@/lib/domain/tld";
import { absoluteUrl } from "@/lib/site";

interface DomainPageProps {
  params: Promise<{ domain: string }>;
}

function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

export async function generateMetadata({ params }: DomainPageProps): Promise<Metadata> {
  const { domain } = await params;
  const input = decodeParam(domain);
  const result = normalizeDomain(input);

  if (!result.ok) {
    return { title: "Domain not recognised", robots: { index: false } };
  }

  // Metadata is built from the network-free analysis so shared links preview
  // instantly and never block on a registry.
  const { score, valuation } = getStaticAnalysis(result.parsed);
  const name = result.parsed.domain;
  const description = `How much is ${name} worth? See an estimated domain value of ${estimateText(valuation)}, a ${score.total}/100 domain score, registration data and the full appraisal breakdown.`;

  return {
    title: `${name} Value — Domain Appraisal & Worth Estimate`,
    description,
    alternates: { canonical: domainHref(name) },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title: `${name} Value — Domain Appraisal`,
      description,
      url: domainHref(name),
    },
    twitter: { card: "summary_large_image", title: `${name} Value — Domain Appraisal`, description },
  };
}

export default async function DomainPage({ params }: DomainPageProps) {
  const { domain } = await params;
  const input = decodeParam(domain);
  const result = normalizeDomain(input);

  if (!result.ok) {
    return <InvalidDomain input={input} message={result.message} suggestion={result.suggestion} />;
  }

  const parsed = result.parsed;
  if (parsed.domain !== input.toLowerCase()) {
    redirect(domainHref(parsed.domain));
  }

  // Available instantly: no network needed for the name-derived analysis.
  const { score, features, valuation } = getStaticAnalysis(parsed);
  const tld = getTldProfile(parsed.tld);
  const pageUrl = absoluteUrl(domainHref(parsed.domain));
  const pageDescription = `How much is ${parsed.domain} worth? See an estimated domain value of ${estimateText(valuation)}, a ${score.total}/100 domain score, registration data and the full appraisal breakdown.`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${parsed.domain} value and domain appraisal`,
        description: pageDescription,
        isPartOf: { "@id": `${absoluteUrl("/")}#website` },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Domain value checker",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `${parsed.domain} appraisal`,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-7 sm:px-8 sm:pt-9">
      <JsonLd data={structuredData} />
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[12.5px] text-ink-3">
        <Link href="/" className="transition-colors duration-150 hover:text-ink">
          Home
        </Link>
        <ChevronRight className="size-3.5 text-ink-4" strokeWidth={1.75} aria-hidden />
        <span className="truncate text-ink-2">{parsed.domain}</span>
      </nav>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="text-[27px] leading-none font-medium tracking-[-0.038em] break-all sm:text-[36px]">
            {parsed.domain}
          </h1>
          <Suspense fallback={<Skeleton className="h-[22px] w-[104px] rounded-full" />}>
            <HeaderStatus domain={parsed.domain} />
          </Suspense>
        </div>
        <ShareButton domain={parsed.domain} />
      </div>

      {parsed.isIdn ? (
        <p className="mt-2 text-[12.5px] text-ink-3">
          Internationalised domain · displayed as {parsed.unicode}
        </p>
      ) : null}

      <div className="mt-6">
        <OverviewBand>
          <ScoreCell score={score} />
          <Suspense fallback={<OverviewCellsSkeleton />}>
            <OverviewCells domain={parsed.domain} />
          </Suspense>
        </OverviewBand>
      </div>

      <div className="mt-6 flex flex-col gap-6 pb-4 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        {/* On small screens the sidebar's children flow into this column via
            `display: contents`, so availability stays near the top. */}
        <div className="contents lg:order-2 lg:flex lg:flex-col lg:gap-6 lg:sticky lg:top-20">
          <div className="order-1 lg:order-none">
            <Suspense fallback={null}>
              <AvailabilityPanel domain={parsed.domain} />
            </Suspense>
          </div>
          <div className="order-3 lg:order-none">
            <Suspense fallback={<SourcesPanelSkeleton />}>
              <SourcesPanel domain={parsed.domain} />
            </Suspense>
          </div>
          <div className="order-4 lg:order-none">
            <Panel className="px-5 py-4">
              <p className="label">Check another domain</p>
              <div className="mt-3">
                <SearchForm size="compact" />
              </div>
            </Panel>
          </div>
        </div>

        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <Suspense fallback={null}>
            <DropWatchPanel domain={parsed.domain} />
          </Suspense>

          <Suspense fallback={null}>
            <MarketPanel domain={parsed.domain} />
          </Suspense>

          <Suspense fallback={<WhyPanelStatic parsed={parsed} features={features} score={score} />}>
            <WhySection domain={parsed.domain} />
          </Suspense>

          <ScorePanel score={score} />

          <Panel>
            <PanelHeader title="Domain data" />
            <DataList>
              <DataRow label="Domain" mono>
                {parsed.domain}
              </DataRow>
              <DataRow label="TLD" mono>
                {tld.label}
              </DataRow>
              <DataRow label="Length" mono>
                {features.length} characters
              </DataRow>
              <DataRow label="Words">
                {features.words.length > 0 ? (
                  features.words.join(" + ")
                ) : (
                  <span className="text-ink-3">No dictionary words detected</span>
                )}
              </DataRow>
              <Suspense fallback={<RegistrationRowsSkeleton />}>
                <RegistrationRows domain={parsed.domain} />
              </Suspense>
            </DataList>
          </Panel>

          <Suspense fallback={<ValuationPanelSkeleton />}>
            <ValuationPanel domain={parsed.domain} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function HeaderStatus({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;
  return <StatusChip state={intelligence.state} />;
}

async function WhySection({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;
  return <WhyPanel explanation={explainIntelligence(intelligence)} />;
}

function InvalidDomain({
  input,
  message,
  suggestion,
}: {
  input: string;
  message: string;
  suggestion: string | null;
}) {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pt-24 pb-16 text-center sm:px-8">
      <p className="label">Not a domain</p>
      <h1 className="mt-4 text-[26px] leading-tight font-medium tracking-[-0.03em]">
        We couldn&apos;t read{" "}
        <span className="break-all text-ink-2">&ldquo;{input.slice(0, 60)}&rdquo;</span> as a domain name.
      </h1>
      <p className="mt-3 text-[15px] text-ink-2">{message}</p>

      {suggestion ? (
        <Link
          href={domainHref(suggestion)}
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-ink"
        >
          Analyze {suggestion}
        </Link>
      ) : null}

      <div className="mt-8 text-left">
        <SearchForm />
      </div>
    </main>
  );
}
