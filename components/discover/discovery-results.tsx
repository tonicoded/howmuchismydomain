import Link from "next/link";
import { ArrowUpRight, CircleCheck, History, Lock } from "lucide-react";
import { discoverDomains, type DiscoveryMode, type DiscoveryRow } from "@/lib/domain/discover";
import { domainHref } from "@/lib/domain/normalize";
import { EstimateValue } from "@/components/domain/estimate";
import { Skeleton } from "@/components/ui/skeleton";
import { Panel } from "@/components/ui/panel";
import { describeHistory } from "@/providers/wayback";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const COLUMNS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_8rem_6.5rem_4.75rem]";

export async function DiscoveryResults({
  seed,
  tlds,
  maxLength,
  mode,
  minScore,
}: {
  seed: string;
  tlds: string[];
  maxLength: number;
  mode: DiscoveryMode;
  minScore: number;
}) {
  const outcome = await discoverDomains({ seed, tlds, maxLength, mode, minScore });

  if (outcome.rows.length === 0) {
    return (
      <Panel className="px-5 py-8 text-center">
        <p className="text-[14px] font-medium text-ink">nothing open in that shape</p>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-ink-3">
          we screened {outcome.generated} candidates around &ldquo;{seed}&rdquo; and none of them
          survived the availability checks. try another concept, a longer maximum, a lower score
          floor, or more extensions.
        </p>
      </Panel>
    );
  }

  return (
    <>
      <Panel className="overflow-hidden">
        <div className={cn("hidden border-b border-line px-4 py-2 sm:grid", COLUMNS, "gap-4")}>
          <span className="label">domain</span>
          <span className="label">est. potential</span>
          <span className="label">registration</span>
          <span className="label text-right">fit</span>
        </div>

        <ul>
          {outcome.rows.map((row) => (
            <li key={row.parsed.domain} className="border-b border-line last:border-b-0">
              <ResultRow row={row} />
            </li>
          ))}
        </ul>
      </Panel>

      <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
        {outcome.generated} candidates checked · {outcome.screened} unregistered in the dns screen ·{" "}
        {outcome.confirmed} confirmed at the registry
        {outcome.withHistory > 0 ? ` · ${outcome.withHistory} with archived history` : ""}.
        extensions without an rdap service (.io among them) can only be screened, so those rows say
        &ldquo;likely&rdquo;. registration prices are porkbun list prices for the extension —
        registry-premium names are priced individually and cost more. estimated potential is model
        output, not an offer.
      </p>
    </>
  );
}

function ResultRow({ row }: { row: DiscoveryRow }) {
  const taken = row.availability === "taken";
  const history = row.history?.hasHistory ? row.history : null;

  return (
    <Link
      href={domainHref(row.parsed.domain)}
      className={cn(
        "group grid items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors duration-150 hover:bg-paper-sunk/60",
        COLUMNS,
        taken && "opacity-65",
      )}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "truncate text-[15px] font-medium tracking-[-0.01em]",
              taken ? "text-ink-3 line-through decoration-line-strong" : "text-ink",
            )}
          >
            {row.parsed.domain}
          </span>
          {row.availability === "confirmed" ? (
            <CircleCheck
              className="size-3.5 shrink-0 text-positive"
              strokeWidth={2}
              aria-label="confirmed available at the registry"
            />
          ) : null}
          {taken ? <Lock className="size-3 shrink-0 text-ink-4" strokeWidth={2} aria-hidden /> : null}
          <ArrowUpRight
            className="size-3.5 shrink-0 text-ink-4 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
            strokeWidth={2}
            aria-hidden
          />
        </span>

        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px]">
          <span className={taken ? "text-ink-4" : "text-positive"}>
            {taken
              ? "registered"
              : row.availability === "confirmed"
                ? "confirmed available"
                : "likely available"}
          </span>
          <span className="text-line-strong">·</span>
          <span className="text-ink-4">{row.strategy}</span>
          {history ? (
            <>
              <span className="text-line-strong">·</span>
              <span className="inline-flex items-center gap-1 rounded border border-accent/25 bg-accent-soft px-1.5 py-0.5 font-medium text-accent-ink">
                <History className="size-3" strokeWidth={2} aria-hidden />
                {describeHistory(history).toLowerCase()}
              </span>
            </>
          ) : null}
          <span className="text-ink-3 sm:hidden">· fit {row.investmentScore}/100</span>
        </span>
      </span>

      <span className="text-right text-[14px] text-ink sm:text-left">
        {taken ? (
          <span className="text-ink-4">—</span>
        ) : (
          <EstimateValue valuation={row.valuation} />
        )}
        <span className="mt-0.5 block text-[12px] text-ink-3 sm:hidden">
          {row.pricing?.registration != null
            ? `${formatPrice(row.pricing.registration, row.pricing.currency)}/yr`
            : "price unknown"}
        </span>
      </span>

      <span className="hidden text-[13px] text-ink-2 sm:block">
        {row.pricing?.registration != null ? (
          <span className="numeric">
            {formatPrice(row.pricing.registration, row.pricing.currency)}
            <span className="text-ink-4"> /yr</span>
          </span>
        ) : (
          <span className="text-ink-4">unknown</span>
        )}
      </span>

      <span className="hidden text-right text-[15px] font-medium text-ink tabular-nums sm:block">
        {taken ? <span className="text-ink-4">—</span> : row.investmentScore}
      </span>
    </Link>
  );
}

export function DiscoveryResultsSkeleton() {
  return (
    <Panel className="overflow-hidden">
      <div className={cn("hidden border-b border-line px-4 py-2 sm:grid", COLUMNS, "gap-4")}>
        <span className="label">domain</span>
        <span className="label">est. potential</span>
        <span className="label">registration</span>
        <span className="label text-right">fit</span>
      </div>
      <ul>
        {Array.from({ length: 10 }).map((_, index) => (
          <li key={index} className={cn("grid items-center gap-4 border-b border-line px-4 py-3.5 last:border-b-0", COLUMNS)}>
            <div>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-2 h-3 w-56" />
            </div>
            <Skeleton className="h-4 w-20 justify-self-end sm:justify-self-start" />
            <Skeleton className="hidden h-4 w-14 sm:block" />
            <Skeleton className="hidden h-4 w-7 justify-self-end sm:block" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
