/**
 * Domain history from the Internet Archive.
 *
 * Free, no key, no quota worth worrying about. For a name that is available
 * today this is the single most valuable signal in the product: an unregistered
 * domain with fifteen years of archived pages is a dropped domain that once had
 * a real site behind it, which is a completely different asset from a name that
 * has never existed.
 *
 * Uses the lightweight availability endpoint rather than a CDX scan. CDX can
 * return a full capture index, but it takes anywhere from 2 to 25 seconds per
 * domain, which is far too slow to sit in front of a page render. Two
 * availability probes — one anchored at the beginning of the archive, one at
 * the end — answer the question that matters in about a second.
 */

const AVAILABILITY_ENDPOINT = "https://archive.org/wayback/available";
const TTL_SECONDS = 60 * 60 * 24 * 7; // archive history barely moves
const REQUEST_TIMEOUT_MS = 7000;

export interface DomainHistory {
  hasHistory: boolean;
  /** Four-digit years, or null when nothing was archived. */
  firstYear: number | null;
  lastYear: number | null;
  sourceLabel: string;
  sourceUrl: string;
}

interface AvailabilityResponse {
  archived_snapshots?: {
    closest?: { available?: boolean; timestamp?: string };
  };
}

async function probe(domain: string, timestamp: string): Promise<number | null> {
  const url = `${AVAILABILITY_ENDPOINT}?url=${encodeURIComponent(domain)}&timestamp=${timestamp}`;
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: TTL_SECONDS, tags: [`wayback:${domain}`] },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as AvailabilityResponse;
    const closest = payload.archived_snapshots?.closest;
    if (!closest?.available || typeof closest.timestamp !== "string") return null;

    const year = Number.parseInt(closest.timestamp.slice(0, 4), 10);
    return Number.isFinite(year) && year >= 1995 && year <= new Date().getUTCFullYear() + 1 ? year : null;
  } catch {
    return null;
  }
}

export async function lookupDomainHistory(domain: string): Promise<DomainHistory | null> {
  const sourceUrl = `https://web.archive.org/web/*/${domain}`;
  const [firstYear, lastYear] = await Promise.all([
    probe(domain, "19960101"),
    probe(domain, "20991231"),
  ]);

  if (firstYear === null && lastYear === null) {
    return { hasHistory: false, firstYear: null, lastYear: null, sourceLabel: "Internet Archive", sourceUrl };
  }

  const first = firstYear ?? lastYear;
  const last = lastYear ?? firstYear;
  return {
    hasHistory: true,
    firstYear: first,
    lastYear: last,
    sourceLabel: "Internet Archive",
    sourceUrl,
  };
}

/** Batch lookup with bounded concurrency, for discovery result lists. */
export async function lookupDomainHistories(
  domains: string[],
  concurrency = 10,
): Promise<Map<string, DomainHistory>> {
  const results = new Map<string, DomainHistory>();
  const queue = [...domains];

  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    for (;;) {
      const domain = queue.shift();
      if (!domain) return;
      const history = await lookupDomainHistory(domain);
      if (history) results.set(domain, history);
    }
  });

  await Promise.all(workers);
  return results;
}

/** Short human summary, e.g. "archived 2005–2021". */
export function describeHistory(history: DomainHistory): string {
  if (!history.hasHistory || history.firstYear === null) return "No archived history";
  if (history.lastYear && history.lastYear !== history.firstYear) {
    return `Archived ${history.firstYear}–${history.lastYear}`;
  }
  return `Archived ${history.firstYear}`;
}
