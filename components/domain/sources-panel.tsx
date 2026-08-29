import { Panel, PanelHeader } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { configuredMarketDataProvider } from "@/providers/market-data";

/** Where every number on the page came from. */
export async function SourcesPanel({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;

  const { registration, availability, market, score, valuation } = intelligence;
  const marketProvider = configuredMarketDataProvider();

  const rows: Array<{ label: string; value: string }> = [
    {
      label: "Registration",
      value:
        registration.state === "unavailable"
          ? "Unavailable"
          : registration.state === "registered"
            ? `RDAP · ${registration.record.rdapServer ?? "registry"}`
            : `RDAP · ${registration.rdapServer ?? "registry"}`,
    },
    { label: "Availability", value: availability ? availability.providerLabel : "Not verified" },
    {
      label: "Domain-specific market data",
      value: market?.providerLabel ?? (marketProvider ? "No applicable provider result" : "No live market API configured"),
    },
    { label: "Valuation evidence", value: valuation.evidenceLabel },
    { label: "Score model", value: score.model },
    { label: "Valuation model", value: valuation.model },
  ];

  return (
    <Panel>
      <PanelHeader title="Sources" />
      <dl className="divide-y divide-line">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 px-5 py-2.5">
            <dt className="text-[12.5px] text-ink-3">{row.label}</dt>
            <dd className="truncate text-right text-[12.5px] text-ink-2">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function SourcesPanelSkeleton() {
  return (
    <Panel>
      <PanelHeader title="Sources" />
      <div className="divide-y divide-line">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div key={index} className="flex items-center justify-between px-5 py-2.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    </Panel>
  );
}
