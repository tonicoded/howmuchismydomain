import type { Valuation } from "@/types/domain";
import { formatMoney, formatRange } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The single place an estimate is turned into text, so the rules hold
 * everywhere: always a range, always rounded to two significant digits, and
 * uncertainty communicated as a label next to the number rather than instead
 * of it. Every domain gets a figure.
 */
export function estimateText(valuation: Valuation): string {
  return formatRange(valuation.estimatedLow, valuation.estimatedHigh, valuation.currency);
}

export function estimateSubtext(valuation: Valuation): string {
  return `Midpoint ${formatMoney(valuation.estimatedMid, valuation.currency)}`;
}

export function EstimateValue({ valuation, className }: { valuation: Valuation; className?: string }) {
  return <span className={cn("numeric", className)}>{estimateText(valuation)}</span>;
}

/** Small inline marker for exceptional names. Never replaces the number. */
export function UncertaintyTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-line bg-paper px-1.5 py-0.5 text-[10.5px] font-medium tracking-[0.04em] text-ink-3 uppercase",
        className,
      )}
    >
      <span className="size-1 rounded-full bg-accent" aria-hidden />
      Wide range
    </span>
  );
}

const CONFIDENCE_LABEL = { low: "Low", medium: "Medium", high: "High" } as const;

export function ConfidenceLabel({ valuation }: { valuation: Valuation }) {
  return <>{CONFIDENCE_LABEL[valuation.confidence]}</>;
}

export function confidenceText(valuation: Valuation): string {
  return CONFIDENCE_LABEL[valuation.confidence];
}
