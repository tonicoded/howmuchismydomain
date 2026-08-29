import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { loadIntelligence } from "@/lib/domain/intelligence";
import { formatMoney, formatRange } from "@/lib/format";
import { UncertaintyTag, estimateText } from "./estimate";
import { cn } from "@/lib/utils";

const EFFECT_ICON = {
  positive: TrendingUp,
  negative: TrendingDown,
  neutral: Minus,
} as const;

const EFFECT_STYLE = {
  positive: "text-positive",
  negative: "text-accent-ink",
  neutral: "text-ink-4",
} as const;

export async function ValuationPanel({ domain }: { domain: string }) {
  const intelligence = await loadIntelligence(domain);
  if (!intelligence) return null;
  const { valuation, state } = intelligence;

  return (
    <Panel>
      <PanelHeader title="How this estimate was made" />

      <div className="grid grid-cols-2 border-b border-line sm:grid-cols-4">
        <div className="px-5 py-4">
          <p className="label">wholesale range</p>
          <p className="mt-1.5 numeric text-[17px] font-medium tracking-[-0.02em]">
            {formatRange(valuation.wholesaleLow, valuation.wholesaleHigh, valuation.currency)}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">investor-to-investor exit</p>
        </div>
        <div className="border-l border-line px-5 py-4">
          <p className="label">{state === "available" ? "resale potential" : "end-user range"}</p>
          <p className="mt-1.5 numeric text-[17px] font-medium tracking-[-0.02em]">
            {estimateText(valuation)}
          </p>
          {valuation.highUncertainty ? <UncertaintyTag className="mt-2" /> : null}
        </div>
        <div className="border-t border-line px-5 py-4 sm:border-t-0 sm:border-l">
          <p className="label">suggested list</p>
          <p className="mt-1.5 numeric text-[17px] font-medium tracking-[-0.02em]">
            {formatMoney(valuation.suggestedListPrice, valuation.currency)}
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">patient buy-now ask</p>
        </div>
        <div className="border-t border-l border-line px-5 py-4 sm:border-t-0">
          <p className="label">liquidity</p>
          <p className="mt-1.5 flex items-baseline gap-1.5 text-[17px] font-medium tracking-[-0.02em]">
            <span className="numeric">{valuation.liquidityScore}</span>
            <span className="text-[12px] font-normal text-ink-3">/100 · {valuation.liquidityBand}</span>
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-ink-3">modelled resale depth</p>
        </div>
      </div>

      <div className="flex flex-col gap-1 border-b border-line bg-paper/45 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ink-2">evidence: {valuation.evidenceLabel}</p>
        <p className="numeric text-[11.5px] text-ink-4">model {valuation.model}</p>
      </div>

      <ul className="divide-y divide-line">
        {valuation.drivers.map((driver, index) => {
          const Icon = EFFECT_ICON[driver.effect];
          return (
            <li key={`${driver.label}-${index}`} className="flex gap-3 px-5 py-3">
              <Icon className={cn("mt-0.5 size-3.5 shrink-0", EFFECT_STYLE[driver.effect])} strokeWidth={2} aria-hidden />
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink">{driver.label}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-3">{driver.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="border-t border-line px-5 py-3 text-[11.5px] leading-relaxed text-ink-4">
        market-informed estimate, not an appraisal or offer. wholesale assumes an investor exit;
        end-user value assumes a patient sale to a business with a specific need. traffic, revenue,
        trademark risk and private unreported sales remain outside the model unless a provider supplies them.
      </p>
    </Panel>
  );
}

export function ValuationPanelSkeleton() {
  return (
    <Panel>
      <PanelHeader title="How this estimate was made" />
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {["wholesale range", "end-user range", "suggested list", "liquidity"].map((label) => (
          <div key={label} className="px-5 py-4">
            <p className="label">{label}</p>
            <Skeleton className="mt-2 h-5 w-24" />
          </div>
        ))}
      </div>
      <div className="divide-y divide-line border-t border-line">
        {[0, 1, 2].map((index) => (
          <div key={index} className="px-5 py-3">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="mt-2 h-3 w-full max-w-md" />
          </div>
        ))}
      </div>
    </Panel>
  );
}
