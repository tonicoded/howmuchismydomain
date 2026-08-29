import type { DomainFeatures, ParsedDomain } from "@/types/domain";

/**
 * Aggregate benchmarks from Escrow.com's Q2 2025 Domain Investment Index.
 * These are transaction aggregates, not price guarantees for an individual
 * domain. The exact statistic and period are carried into every explanation.
 */
export interface MarketBenchmark {
  id: string;
  label: string;
  value: number;
  statistic: "mean" | "median";
  period: string;
  sourceLabel: string;
  sourceUrl: string;
}

const SOURCE_URL = "https://www.escrow.com/news/articles/ai_domains_soar_in_escrow_com_domain_investment_index";

export function findMarketBenchmark(
  parsed: ParsedDomain,
  features: DomainFeatures,
): MarketBenchmark | null {
  if (parsed.tld !== "com") return null;

  if (/^[a-z]{2}$/.test(parsed.sld)) {
    return {
      id: "ll-com-q2-2025",
      label: "two-letter .com",
      value: 775_000,
      statistic: "median",
      period: "q2 2025",
      sourceLabel: "Escrow.com Domain Investment Index",
      sourceUrl: SOURCE_URL,
    };
  }

  if (/^\d{4}$/.test(parsed.sld)) {
    return {
      id: "nnnn-com-q2-2025",
      label: "four-number .com",
      value: 92_500,
      statistic: "median",
      period: "q2 2025",
      sourceLabel: "Escrow.com Domain Investment Index",
      sourceUrl: SOURCE_URL,
    };
  }

  if (features.isDictionaryWord) {
    return {
      id: "dictionary-com-q2-2025",
      label: "single English-word .com",
      value: 259_325,
      statistic: "mean",
      period: "q2 2025",
      sourceLabel: "Escrow.com Domain Investment Index",
      sourceUrl: SOURCE_URL,
    };
  }

  return null;
}
