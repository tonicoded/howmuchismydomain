import { ArrowUpRight, CircleCheck, CircleHelp } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { getTldPricing } from "@/providers/pricing";
import { describeHistory } from "@/providers/wayback";
import { formatPrice } from "@/lib/format";

/** External registrar search links. Plain links — no affiliate scheme, no checkout. */
const REGISTRARS = [
  { name: "Namecheap", url: (domain: string) => `https://www.namecheap.com/domains/registration/results/?domain=${encodeURIComponent(domain)}` },
  { name: "Porkbun", url: (domain: string) => `https://porkbun.com/checkout/search?q=${encodeURIComponent(domain)}` },
];

export async function AvailabilityPanel({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;

  const { availability, state, parsed, history } = intelligence;

  // A provider quote for this exact name wins. Otherwise fall back to the
  // registrar's published list price for the extension — fetched here, in this
  // component's own streaming boundary, because the upstream list is slow.
  const pricing = availability?.pricing ?? (state === "available" ? await getTldPricing(parsed.tld) : null);

  if (state === "available") {
    return (
      <Panel className="border-positive/25 bg-positive-soft/50">
        <div className="px-5 py-5">
          <div className="flex items-center gap-2">
            <CircleCheck className="size-4 text-positive" strokeWidth={2} aria-hidden />
            <p className="text-[11px] font-semibold tracking-[0.1em] text-positive uppercase">Available</p>
          </div>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
            No registration record exists for {parsed.domain} at the registry, so it should be
            registrable right now.
          </p>

          {history?.hasHistory ? (
            <div className="mt-4 rounded-lg border border-accent/25 bg-accent-soft/70 px-3 py-2.5">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-accent-ink uppercase">
                previously used
              </p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">
                The Internet Archive has captures of this name — {describeHistory(history).toLowerCase()}.
                A dropped domain that once carried a real site is a different asset from a name that
                has never existed.{" "}
                <a
                  href={history.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline decoration-accent/30 underline-offset-4 hover:text-accent-ink"
                >
                  see the archive
                </a>
                .
              </p>
            </div>
          ) : null}

          {pricing ? (
            <dl className="mt-4 space-y-2 border-t border-positive/20 pt-4">
              {pricing.registration !== null ? (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[13px] text-ink-2">Registration</dt>
                  <dd className="numeric text-[15px] font-medium text-ink">
                    {formatPrice(pricing.registration, pricing.currency)}
                    <span className="ml-1 text-[12px] font-normal text-ink-3">
                      / {pricing.periodYears === 1 ? "year" : `${pricing.periodYears} years`}
                    </span>
                  </dd>
                </div>
              ) : null}
              {pricing.renewal !== null ? (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[13px] text-ink-2">Renewal</dt>
                  <dd className="numeric text-[15px] font-medium text-ink">
                    {formatPrice(pricing.renewal, pricing.currency)}
                    <span className="ml-1 text-[12px] font-normal text-ink-3">/ year</span>
                  </dd>
                </div>
              ) : null}
              <p className="pt-1 text-[11.5px] leading-relaxed text-ink-3">
                {pricing.sourceLabel}.
                {pricing.kind === "tld-list"
                  ? " Standard price for the extension — registry-premium names are priced individually and cost more."
                  : ""}
              </p>
            </dl>
          ) : (
            <p className="mt-4 border-t border-positive/20 pt-4 text-[12px] leading-relaxed text-ink-3">
              Registration pricing isn&apos;t available — no pricing provider is configured, and we
              don&apos;t estimate prices.
            </p>
          )}

          <div className="mt-4 flex flex-col gap-2">
            {REGISTRARS.map((registrar) => (
              <a
                key={registrar.name}
                href={registrar.url(parsed.domain)}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="group flex items-center justify-between rounded-lg border border-positive/25 bg-surface px-3 py-2 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-positive/50"
              >
                View at {registrar.name}
                <ArrowUpRight
                  className="size-3.5 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                  aria-hidden
                />
              </a>
            ))}
          </div>
        </div>
      </Panel>
    );
  }

  // Registered domains say so in the status band, the data list and the sources
  // panel — a fourth restatement would be noise, so this section stands down.
  if (state === "registered") return null;

  return (
    <Panel>
      <PanelHeader title="Availability" />
      <div className="px-5 py-4">
        <div className="flex items-center gap-2">
          <CircleHelp className="size-3.5 text-ink-3" strokeWidth={1.75} aria-hidden />
          <p className="text-[13.5px] font-medium text-ink-2">Availability not verified</p>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">
          No availability provider is configured for this extension and the registry didn&apos;t
          answer, so we can&apos;t confirm whether this name is registrable. We won&apos;t guess.
        </p>
      </div>
    </Panel>
  );
}

export function AvailabilityPanelSkeleton() {
  return (
    <Panel>
      <PanelHeader title="Availability" />
      <div className="px-5 py-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-3 h-3 w-full" />
        <Skeleton className="mt-2 h-3 w-3/4" />
      </div>
    </Panel>
  );
}
