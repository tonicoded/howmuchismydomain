import type { ReactNode } from "react";
import { AnimatedScore } from "./animated-score";
import { StatusChip } from "./status-chip";
import { EstimateValue, UncertaintyTag, confidenceText, estimateText } from "./estimate";
import { ScoreBar, scoreTone } from "./score-value";
import { Skeleton } from "@/components/ui/skeleton";
import { loadIntelligence } from "@/lib/domain/intelligence";
import type { DomainScore, DomainIntelligence } from "@/types/domain";
import { formatAge, yearOf } from "@/lib/format";
import { cn } from "@/lib/utils";

const CELL_BORDERS = [
  "",
  "border-l border-line",
  "border-t border-line sm:border-t-0 sm:border-l",
  "border-t border-l border-line sm:border-t-0",
];

function Cell({
  index,
  label,
  children,
  sub,
}: {
  index: number;
  label: string;
  children: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className={cn("px-4 py-4 sm:px-5 sm:py-5", CELL_BORDERS[index])}>
      <p className="label">{label}</p>
      <div className="mt-2">{children}</div>
      {sub ? <div className="mt-2 text-[12px] leading-snug text-ink-3">{sub}</div> : null}
    </div>
  );
}

export function OverviewBand({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line/90 bg-surface/90 shadow-[0_1px_2px_rgba(35,29,18,0.035),0_12px_32px_rgba(35,29,18,0.035)] backdrop-blur-sm sm:grid-cols-4">
      {children}
    </div>
  );
}

/** Rendered immediately — the score needs no network. */
export function ScoreCell({ score }: { score: DomainScore }) {
  return (
    <Cell
      index={0}
      label="Domain score"
      sub={<ScoreBar score={score.total} accent className="mt-1" />}
    >
      <p className="flex items-baseline gap-1">
        <span className={cn("text-[36px] leading-none font-medium tracking-[-0.04em] tabular-nums", scoreTone(score.total))}>
          <AnimatedScore value={score.total} />
        </span>
        <span className="text-[13px] text-ink-4">/100</span>
      </p>
    </Cell>
  );
}

const CONFIDENCE_NOTE: Record<string, string> = {
  high: "Well inside the range the model handles",
  medium: "Directionally useful, not precise",
  low: "Treat as a rough indication only",
};

/** Streamed: needs registration data for age and status. */
export async function OverviewCells({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return <OverviewCellsSkeleton />;

  const { valuation, state } = intelligence;

  return (
    <>
      <Cell
        index={1}
        label={state === "available" ? "resale potential" : "end-user value"}
        sub={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              {state === "available" ? "If developed or resold — not a price" : "Model estimate, not an asking price"}
            </span>
            {valuation.highUncertainty ? <UncertaintyTag /> : null}
          </span>
        }
      >
        <p className="text-[19px] leading-tight font-medium tracking-[-0.02em] sm:text-[21px]">
          <EstimateValue valuation={valuation} />
        </p>
      </Cell>

      <Cell
        index={2}
        label="Confidence"
        sub={
          valuation.anchoredOnMarketData
            ? "Consensus includes a live aftermarket model"
            : valuation.anchoredOnSale
            ? "Weighted towards a reported past sale of this domain"
            : valuation.highUncertainty
              ? "Exceptional names are priced by one buyer's need"
              : CONFIDENCE_NOTE[valuation.confidence]
        }
      >
        <p className="text-[19px] leading-tight font-medium tracking-[-0.02em] sm:text-[21px]">{confidenceText(valuation)}</p>
      </Cell>

      <Cell index={3} label="Status" sub={statusSub(intelligence)}>
        <div className="pt-0.5">
          <StatusChip state={state} />
        </div>
      </Cell>
    </>
  );
}

function statusSub(intelligence: DomainIntelligence): string {
  const { registration, state, ageYears } = intelligence;
  if (state === "available") return "No registration record at the registry";
  if (registration.state === "registered") {
    const year = yearOf(registration.record.createdAt);
    const age = formatAge(ageYears);
    if (year && age) return `Registered ${year} · ${age} old`;
    if (year) return `Registered ${year}`;
    return "Registration date not published";
  }
  return "Registration data unavailable";
}

export function OverviewCellsSkeleton() {
  return (
    <>
      <div className={cn("px-4 py-4 sm:px-5 sm:py-5", CELL_BORDERS[1])}>
        <p className="label">Estimated value</p>
        <Skeleton className="mt-3 h-6 w-28" />
        <Skeleton className="mt-3 h-3 w-32" />
      </div>
      <div className={cn("px-4 py-4 sm:px-5 sm:py-5", CELL_BORDERS[2])}>
        <p className="label">Confidence</p>
        <Skeleton className="mt-3 h-6 w-16" />
        <Skeleton className="mt-3 h-3 w-28" />
      </div>
      <div className={cn("px-4 py-4 sm:px-5 sm:py-5", CELL_BORDERS[3])}>
        <p className="label">Status</p>
        <Skeleton className="mt-3 h-5 w-24 rounded-full" />
        <Skeleton className="mt-3 h-3 w-28" />
      </div>
    </>
  );
}

export { estimateText };
