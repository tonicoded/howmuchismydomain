import type { DomainPricing } from "@/types/domain";

/**
 * Registration pricing from Porkbun's public price list.
 *
 * This endpoint needs no credentials and returns the registrar's real,
 * current list prices per extension. It is a genuine data source, not an
 * estimate — but it is a *list price for the extension*, not a quote for a
 * specific name: registry-premium domains are priced individually and cost
 * more. Every surface that shows this price says so.
 */

const PRICING_URL = "https://api.porkbun.com/api/json/v3/pricing/get";
// The full price list is ~80KB across 900+ extensions and takes several seconds
// upstream, so it is fetched once a day and never on the critical path.
const TTL_SECONDS = 60 * 60 * 24;
const SOURCE_LABEL = "Porkbun list price";

interface PorkbunPricingResponse {
  status?: string;
  pricing?: Record<string, { registration?: string; renewal?: string; transfer?: string }>;
}

async function loadPriceList(): Promise<Record<string, { registration?: string; renewal?: string }> | null> {
  try {
    const response = await fetch(PRICING_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(15000),
      next: { revalidate: TTL_SECONDS, tags: ["tld-pricing"] },
    });
    if (!response.ok) return null;
    const data = (await response.json()) as PorkbunPricingResponse;
    if (data.status !== "SUCCESS" || !data.pricing) return null;
    return data.pricing;
  } catch {
    return null;
  }
}

/** List price for one extension, or null when it isn't offered / lookup failed. */
export async function getTldPricing(tld: string): Promise<DomainPricing | null> {
  const list = await loadPriceList();
  if (!list) return null;

  const entry = list[tld] ?? list[tld.split(".").pop() ?? ""];
  if (!entry) return null;

  const registration = toNumber(entry.registration);
  const renewal = toNumber(entry.renewal);
  if (registration === null && renewal === null) return null;

  return {
    currency: "USD",
    registration,
    renewal,
    periodYears: 1,
    sourceLabel: SOURCE_LABEL,
    kind: "tld-list",
  };
}

/** Batch variant for lists of candidates — one upstream request for all of them. */
export async function getTldPricingMap(tlds: string[]): Promise<Map<string, DomainPricing>> {
  const map = new Map<string, DomainPricing>();
  const list = await loadPriceList();
  if (!list) return map;

  for (const tld of new Set(tlds)) {
    const entry = list[tld] ?? list[tld.split(".").pop() ?? ""];
    if (!entry) continue;
    const registration = toNumber(entry.registration);
    const renewal = toNumber(entry.renewal);
    if (registration === null && renewal === null) continue;
    map.set(tld, {
      currency: "USD",
      registration,
      renewal,
      periodYears: 1,
      sourceLabel: SOURCE_LABEL,
      kind: "tld-list",
    });
  }
  return map;
}

function toNumber(value: string | undefined): number | null {
  if (typeof value !== "string") return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}
