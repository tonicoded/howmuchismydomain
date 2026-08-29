import type { ParsedDomain } from "@/types/domain";
import { extractFeatures } from "@/lib/domain/features";
import { normalizeDomain } from "@/lib/domain/normalize";

/**
 * Publicly reported domain sales.
 *
 * These are real transactions as reported by the press and industry trackers at
 * the time. They are hand-entered and have NOT been independently verified by
 * howmuchismydomain, which every surface that shows them states.
 *
 * They are a VERIFIED-SALE-class number: a fact about the past. They are never
 * rendered in the same column as an estimate, and never presented as a current
 * price or an offer.
 *
 * Replace this file with a licensed feed (NameBio or similar) by implementing
 * DomainMarketDataProvider — the shape below is all the app depends on.
 */

export interface ReportedSale {
  domain: string;
  price: number;
  currency: string;
  year: number;
  note: string;
}

export const REPORTED_SALES: ReportedSale[] = [
  { domain: "carinsurance.com", price: 49_700_000, currency: "USD", year: 2010, note: "Exact-match phrase in the highest-spend advertising category" },
  { domain: "insurance.com", price: 35_600_000, currency: "USD", year: 2010, note: "Category-defining term in the highest-spend vertical" },
  { domain: "vacationrentals.com", price: 35_000_000, currency: "USD", year: 2007, note: "Bought defensively rather than for the traffic" },
  { domain: "privatejet.com", price: 30_180_000, currency: "USD", year: 2012, note: "Two-word exact match in a luxury category" },
  { domain: "voice.com", price: 30_000_000, currency: "USD", year: 2019, note: "One of the largest publicly reported one-word .com sales" },
  { domain: "internet.com", price: 18_000_000, currency: "USD", year: 2009, note: "Sold as part of a wider media transaction" },
  { domain: "360.com", price: 17_000_000, currency: "USD", year: 2015, note: "Numeric .com bought by a Chinese security company" },
  { domain: "insure.com", price: 16_000_000, currency: "USD", year: 2009, note: "Five-letter exact match in insurance" },
  { domain: "chat.com", price: 15_500_000, currency: "USD", year: 2023, note: "Reported private sale ahead of the assistant boom" },
  { domain: "sex.com", price: 13_000_000, currency: "USD", year: 2010, note: "Sold out of bankruptcy proceedings" },
  { domain: "hotels.com", price: 11_000_000, currency: "USD", year: 2001, note: "An early demonstration of exact-match category value" },
  { domain: "tesla.com", price: 11_000_000, currency: "USD", year: 2014, note: "Acquired years after the company launched on teslamotors.com" },
  { domain: "fund.com", price: 9_990_000, currency: "USD", year: 2008, note: "Four-letter finance term" },
  { domain: "porn.com", price: 9_500_000, currency: "USD", year: 2007, note: "Category term in adult entertainment" },
  { domain: "fb.com", price: 8_500_000, currency: "USD", year: 2010, note: "Two-letter .com bought as a brand shortcut" },
  { domain: "we.com", price: 8_000_000, currency: "USD", year: 2015, note: "Two-letter .com sold to a Chinese buyer" },
  { domain: "diamond.com", price: 7_500_000, currency: "USD", year: 2006, note: "Single word in a high-margin retail category" },
  { domain: "beer.com", price: 7_000_000, currency: "USD", year: 2004, note: "Category-defining single word" },
  { domain: "z.com", price: 6_800_000, currency: "USD", year: 2014, note: "Single-letter .com, an extremely thin market" },
  { domain: "casino.com", price: 5_500_000, currency: "USD", year: 2003, note: "Category term in gaming" },
  { domain: "slots.com", price: 5_500_000, currency: "USD", year: 2010, note: "Category term in gaming" },
  { domain: "toys.com", price: 5_100_000, currency: "USD", year: 2009, note: "Retail category term sold in bankruptcy" },
  { domain: "clothes.com", price: 4_900_000, currency: "USD", year: 2008, note: "Retail category term" },
  { domain: "medicare.com", price: 4_800_000, currency: "USD", year: 2014, note: "Health term with high advertising value" },
  { domain: "ice.com", price: 3_500_000, currency: "USD", year: 2008, note: "Three-letter dictionary word" },
  { domain: "whisky.com", price: 3_100_000, currency: "USD", year: 2014, note: "Product category term" },
  { domain: "candy.com", price: 3_000_000, currency: "USD", year: 2009, note: "Everyday consumer term" },
  { domain: "vodka.com", price: 3_000_000, currency: "USD", year: 2006, note: "Product category term" },
  { domain: "loans.com", price: 3_000_000, currency: "USD", year: 2000, note: "Finance category term, an early large sale" },
  { domain: "wine.com", price: 3_000_000, currency: "USD", year: 1999, note: "One of the first large domain transactions" },
  { domain: "creditcards.com", price: 2_750_000, currency: "USD", year: 2004, note: "Exact-match phrase in consumer finance" },
  { domain: "pizza.com", price: 2_600_000, currency: "USD", year: 2008, note: "Everyday consumer term" },
  { domain: "computer.com", price: 2_100_000, currency: "USD", year: 2007, note: "Broad technology term" },
  { domain: "friend.com", price: 1_800_000, currency: "USD", year: 2024, note: "Single dictionary word bought for a consumer AI product" },
];

const BY_DOMAIN = new Map(REPORTED_SALES.map((sale) => [sale.domain, sale]));

/** Exact-domain lookup. Synchronous: this dataset ships with the app. */
export function findReportedSale(domain: string): ReportedSale | null {
  return BY_DOMAIN.get(domain) ?? null;
}

interface IndexedSale {
  sale: ReportedSale;
  tld: string;
  categories: string[];
  demandTier: string;
  wordCount: number;
  length: number;
}

/** Features of every sale, computed once so comparables can be matched. */
const INDEX: IndexedSale[] = REPORTED_SALES.map((sale) => {
  const parsed = normalizeDomain(sale.domain);
  if (!parsed.ok) {
    return { sale, tld: "", categories: [], demandTier: "none", wordCount: 0, length: 0 };
  }
  const features = extractFeatures(parsed.parsed);
  return {
    sale,
    tld: parsed.parsed.tld,
    categories: features.commercialCategories,
    demandTier: features.demandTier,
    wordCount: features.wordCount,
    length: features.length,
  };
});

/**
 * Reported sales with defensible similarity: same extension plus a shared
 * commercial category, or the exact same ultra-short structural class. Broad
 * classes such as "dictionary word" are handled by aggregate benchmarks and
 * are deliberately not treated as direct comparables.
 */
export function findComparableSales(
  parsed: ParsedDomain,
  features: { commercialCategories: string[]; demandTier: string; wordCount: number; length: number },
  limit = 5,
): ReportedSale[] {
  const scored = INDEX.filter((entry) => entry.sale.domain !== parsed.domain && entry.tld === parsed.tld)
    .map((entry) => {
      const sharedCategories = entry.categories.filter((category) =>
        features.commercialCategories.includes(category),
      ).length;

      let relevance = sharedCategories * 5;

      if (sharedCategories > 0) {
        if (entry.demandTier === features.demandTier && entry.demandTier !== "none") relevance += 1;
        if (entry.wordCount === features.wordCount) relevance += 1;
        relevance += Math.max(0, 2 - Math.abs(entry.length - features.length) / 2);
      } else if (features.length <= 4 && entry.length === features.length) {
        // Short letter assets are scarce enough to form a structural market,
        // but still require the same parsed word class to avoid matching a
        // random acronym to a premium dictionary word.
        relevance = 4 + (entry.wordCount === features.wordCount ? 1 : 0);
      }
      return { entry, relevance };
    })
    .filter((item) => item.relevance >= 5)
    .sort((a, b) => b.relevance - a.relevance || b.entry.sale.price - a.entry.sale.price);

  return scored.slice(0, limit).map((item) => item.entry.sale);
}
