/**
 * Bulk availability screening over DNS-over-HTTPS.
 *
 * RDAP is authoritative but rate-limited, so it cannot be used to check a
 * hundred candidate names at once. A DNS NS lookup can: a registered domain is
 * delegated to nameservers, an unregistered one returns NXDOMAIN.
 *
 * This is a SCREEN, not proof. A registered name that has never been delegated
 * also answers NXDOMAIN, so results are labelled "likely available" until RDAP
 * confirms them. Nothing in the UI claims otherwise.
 */

const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";
const TTL_SECONDS = 60 * 60; // candidate names churn slowly
const REQUEST_TIMEOUT_MS = 5000;

export type DnsScreen = "likely-available" | "in-use" | "unknown";

interface DohResponse {
  Status?: number;
  Answer?: Array<{ data?: string }>;
}

async function screenOne(domain: string): Promise<DnsScreen> {
  try {
    const response = await fetch(`${DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=NS`, {
      headers: { accept: "application/dns-json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: TTL_SECONDS },
    });
    if (!response.ok) return "unknown";

    const data = (await response.json()) as DohResponse;
    if (data.Status === 3) return "likely-available"; // NXDOMAIN
    if (data.Status === 0) return "in-use"; // delegated, or the name otherwise exists
    return "unknown";
  } catch {
    return "unknown";
  }
}

/** Screens many domains with a bounded number of concurrent requests. */
export async function screenDomains(domains: string[], concurrency = 40): Promise<Map<string, DnsScreen>> {
  const results = new Map<string, DnsScreen>();
  const queue = [...domains];

  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    for (;;) {
      const domain = queue.shift();
      if (!domain) return;
      results.set(domain, await screenOne(domain));
    }
  });

  await Promise.all(workers);
  return results;
}
