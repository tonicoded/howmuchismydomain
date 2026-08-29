import type {
  DomainMarketDataProvider,
  ExternalAppraisal,
  MarketData,
  ParsedDomain,
} from "@/types/domain";
import { findComparableSales, findReportedSale, REPORTED_SALES } from "@/data/reported-sales";
import { extractFeatures } from "@/lib/domain/features";

/**
 * Market data (verified sales, marketplace listings, comparable sales).
 *
 * The app ships with curated publicly reported sales and can add GoDaddy's
 * GoValue output when API credentials are configured. GoValue is trained on
 * more than 65 million market data points and reports retail, wholesale,
 * listing and sell-probability signals separately.
 *
 * To add a licensed feed (NameBio, Estibot, a marketplace API), implement
 * `DomainMarketDataProvider` and put it ahead of the curated one in `PROVIDERS`.
 * Nothing else in the app has to change.
 *
 * Do not add a provider that scrapes a site whose terms prohibit it, and never
 * add one that generates comparables it cannot source.
 */

const curatedSalesProvider: DomainMarketDataProvider = {
  id: "curated-reported-sales",
  label: "Curated reported sales",

  isConfigured() {
    return REPORTED_SALES.length > 0;
  },

  async lookup(domain: ParsedDomain): Promise<MarketData | null> {
    const features = extractFeatures(domain);
    const sale = findReportedSale(domain.domain);
    const comparables = findComparableSales(domain, features);

    if (!sale && comparables.length === 0) return null;

    return {
      lastSale: sale
        ? {
            price: sale.price,
            currency: sale.currency,
            date: String(sale.year),
            venue: null,
            sourceLabel: "publicly reported, not independently verified",
          }
        : null,
      // We hold no listings, and will not infer one.
      listing: null,
      comparables: comparables.map((item) => ({
        domain: item.domain,
        price: item.price,
        currency: item.currency,
        date: String(item.year),
        sourceLabel: "publicly reported",
      })),
      appraisal: null,
      providerLabel: "Curated reported sales",
    };
  },
};

interface GoValueResponse {
  status?: string;
  domainName?: string;
  goValue?: number;
  listPrice?: number;
  goValueWholesale?: number;
  minPrice?: number;
  maxPrice?: number;
  salesProbability?: number;
}

const goValueProvider: DomainMarketDataProvider = {
  id: "godaddy-govalue",
  label: "GoDaddy GoValue",

  isConfigured() {
    return Boolean(process.env.GODADDY_API_KEY && process.env.GODADDY_API_SECRET);
  },

  async lookup(domain: ParsedDomain): Promise<MarketData | null> {
    if (!this.isConfigured()) return null;
    const base = process.env.GODADDY_API_BASE ?? "https://api.godaddy.com";
    const url = `${base}/v1/domains/govalues?domainName=${encodeURIComponent(domain.domain)}`;

    try {
      const response = await fetch(url, {
        headers: {
          accept: "application/json",
          authorization: `sso-key ${process.env.GODADDY_API_KEY}:${process.env.GODADDY_API_SECRET}`,
        },
        signal: AbortSignal.timeout(7000),
        next: { revalidate: 60 * 60 * 6, tags: [`govalue:${domain.domain}`] },
      });
      if (!response.ok) return null;

      const data = (await response.json()) as GoValueResponse;
      if (data.status !== "OK" || !positive(data.goValue)) return null;

      const appraisal: ExternalAppraisal = {
        retailValue: data.goValue,
        wholesaleValue: positive(data.goValueWholesale) ? data.goValueWholesale : null,
        listPrice: positive(data.listPrice) ? data.listPrice : null,
        minPrice: positive(data.minPrice) ? data.minPrice : null,
        maxPrice: positive(data.maxPrice) ? data.maxPrice : null,
        salesProbability: normalizeProbability(data.salesProbability),
        providerLabel: "GoDaddy GoValue",
        sourceUrl: "https://www.godaddy.com/domain-value-appraisal",
      };

      return {
        lastSale: null,
        listing: null,
        comparables: [],
        appraisal,
        providerLabel: "GoDaddy GoValue",
      };
    } catch {
      return null;
    }
  },
};

const PROVIDERS: DomainMarketDataProvider[] = [goValueProvider, curatedSalesProvider];

export function configuredMarketDataProvider(): DomainMarketDataProvider | null {
  const active = PROVIDERS.filter((provider) => provider.isConfigured());
  if (active.length === 0) return null;
  return {
    id: "market-consensus",
    label: active.map((provider) => provider.label).join(" + "),
    isConfigured: () => true,
    lookup: lookupMarketData,
  };
}

export async function lookupMarketData(parsed: ParsedDomain): Promise<MarketData | null> {
  const active = PROVIDERS.filter((provider) => provider.isConfigured());
  const results = await Promise.all(
    active.map(async (provider) => {
      try {
        return await provider.lookup(parsed);
      } catch {
        return null;
      }
    }),
  );
  const usable = results.filter((result): result is MarketData => result !== null);
  if (usable.length === 0) return null;

  return {
    lastSale: usable.find((result) => result.lastSale)?.lastSale ?? null,
    listing: usable.find((result) => result.listing)?.listing ?? null,
    comparables: dedupeComparables(usable.flatMap((result) => result.comparables)),
    appraisal: usable.find((result) => result.appraisal)?.appraisal ?? null,
    providerLabel: usable.map((result) => result.providerLabel).join(" + "),
  };
}

function positive(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function normalizeProbability(value: number | undefined): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.min(1, value > 1 ? value / 100 : value);
}

function dedupeComparables(items: MarketData["comparables"]): MarketData["comparables"] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.domain}:${item.price}:${item.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
