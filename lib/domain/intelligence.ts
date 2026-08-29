import { cache } from "react";
import type { DomainIntelligence, DomainState, ParsedDomain, RegistrationLookup } from "@/types/domain";
import { normalizeDomain } from "./normalize";
import { lookupRegistration } from "@/providers/rdap";
import { resolveAvailability } from "@/providers/availability";
import { lookupMarketData } from "@/providers/market-data";
import { extractFeatures } from "./features";
import { scoreDomain } from "./scoring";
import { valueDomain } from "./valuation";
import { explainDomain, type DomainExplanation } from "./explanation";
import { yearsSince } from "@/lib/format";
import { findComparableSales, findReportedSale } from "@/data/reported-sales";
import { assessLifecycle } from "./lifecycle";
import { lookupDomainHistory } from "@/providers/wayback";

/**
 * The single entry point the UI uses. Providers are called here and mapped into
 * the internal model; no component ever sees a third-party response.
 */
export async function getDomainIntelligence(parsed: ParsedDomain): Promise<DomainIntelligence> {
  const registration = await lookupRegistration(parsed);

  const [availability, market, history] = await Promise.all([
    resolveAvailability(parsed, registration),
    lookupMarketData(parsed),
    lookupDomainHistory(parsed.domain),
  ]);


  const features = extractFeatures(parsed);
  const score = scoreDomain(parsed, features);
  const ageYears = registration.state === "registered" ? yearsSince(registration.record.createdAt) : null;

  const state: DomainState = availability?.state ?? registrationToState(registration);

  const valuation = valueDomain({
    parsed,
    features,
    score,
    ageYears,
    isAvailable: state === "available",
    reportedSale: market?.lastSale
      ? {
          price: market.lastSale.price,
          currency: market.lastSale.currency,
          year: Number.parseInt(market.lastSale.date, 10),
        }
      : null,
    comparables: market?.comparables ?? [],
    externalAppraisal: market?.appraisal ?? null,
  });

  return {
    parsed,
    registration,
    availability,
    market,
    score,
    valuation,
    features,
    state,
    ageYears,
    lifecycle: assessLifecycle(registration),
    history,
  };
}

/**
 * The part of the analysis that needs no network at all. Used for instant
 * first paint and for page metadata, so a shared link previews correctly
 * without waiting on a registry.
 */
export function getStaticAnalysis(parsed: ParsedDomain) {
  const features = extractFeatures(parsed);
  const score = scoreDomain(parsed, features);
  // The curated sales dataset ships with the app, so metadata rendered before
  // any network call already reflects the same anchoring the page will show.
  const sale = findReportedSale(parsed.domain);
  const comparables = findComparableSales(parsed, features);
  const valuation = valueDomain({
    parsed,
    features,
    score,
    ageYears: null,
    isAvailable: false,
    reportedSale: sale ? { price: sale.price, currency: sale.currency, year: sale.year } : null,
    comparables: comparables.map((item) => ({
      domain: item.domain,
      price: item.price,
      currency: item.currency,
      date: String(item.year),
      sourceLabel: "publicly reported",
    })),
  });
  return { features, score, valuation };
}

export function explainIntelligence(intelligence: DomainIntelligence): DomainExplanation {
  return explainDomain({
    parsed: intelligence.parsed,
    features: intelligence.features,
    score: intelligence.score,
    registration: intelligence.registration,
  });
}

function registrationToState(registration: RegistrationLookup): DomainState {
  if (registration.state === "registered") return "registered";
  if (registration.state === "not-registered") return "available";
  return "unknown";
}

/**
 * Per-request memoized loader. Every streamed section of the analysis page
 * awaits this, so the registry is queried once no matter how many components
 * need the data.
 */
export const loadIntelligence = cache(async (domain: string): Promise<DomainIntelligence | null> => {
  const result = normalizeDomain(domain);
  if (!result.ok) return null;
  return getDomainIntelligence(result.parsed);
});
