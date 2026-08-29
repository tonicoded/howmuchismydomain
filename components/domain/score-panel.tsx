import { Panel, PanelHeader } from "@/components/ui/panel";
import { ScoreBar, scoreTone } from "./score-value";
import type { DomainScore } from "@/types/domain";
import { cn } from "@/lib/utils";

/**
 * The score breakdown. Every component explains itself — that transparency is
 * the point, since these are heuristics rather than measured metrics.
 */
export function ScorePanel({ score }: { score: DomainScore }) {
  return (
    <Panel>
      <PanelHeader
        title="Domain score breakdown"
        action={
          <span className="numeric text-[13px] text-ink-2">
            <span className={cn("font-medium", scoreTone(score.total))}>{score.total}</span>
            <span className="text-ink-4">/100</span>
          </span>
        }
      />
      <ul className="divide-y divide-line">
        {score.components.map((component) => (
          <li key={component.id} className="px-5 py-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[13.5px] font-medium tracking-[-0.005em] text-ink">
                {component.label}
                <span className="ml-2 text-[11px] font-normal text-ink-4">
                  {Math.round(component.weight * 100)}% of score
                </span>
              </h3>
              <span className="shrink-0 text-[13px] tabular-nums text-ink-2">
                <span className="font-medium text-ink">{component.score}</span>
                <span className="text-ink-4">/100</span>
              </span>
            </div>
            <ScoreBar score={component.score} className="mt-2.5" />
            <p className="mt-2.5 max-w-2xl text-[12.5px] leading-relaxed text-ink-3">{component.reason}</p>
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-5 py-3 text-[11.5px] leading-relaxed text-ink-4">
        Heuristic model {score.model}. These are rule-based signals derived from the name itself, not
        externally verified metrics.
      </p>
    </Panel>
  );
}
