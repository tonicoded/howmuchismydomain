import { Panel, PanelHeader } from "@/components/ui/panel";
import type { DomainExplanation } from "@/lib/domain/explanation";
import { cn } from "@/lib/utils";

/** Chips stay neutral; a single dot carries the signal. */
const DOT_STYLES = {
  positive: "bg-positive",
  neutral: "bg-ink-4",
  negative: "bg-accent",
} as const;

export function WhyPanel({ explanation }: { explanation: DomainExplanation }) {
  return (
    <Panel>
      <PanelHeader title="Why this domain?" />
      <div className="px-5 py-4">
        <p className="max-w-2xl text-[14.5px] leading-[1.65] text-ink-2">{explanation.summary}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {explanation.signals.map((signal) => (
            <li
              key={signal.label}
              className="flex items-center gap-1.5 rounded-md border border-line bg-paper px-2 py-1 text-[12px] font-medium text-ink-2"
            >
              <span className={cn("size-1.5 rounded-full", DOT_STYLES[signal.tone])} aria-hidden />
              {signal.label}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}
