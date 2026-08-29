import { Badge } from "@/components/ui/badge";
import type { DomainState } from "@/types/domain";
import { cn } from "@/lib/utils";

const LABELS: Record<DomainState, string> = {
  registered: "Registered",
  available: "Available",
  unknown: "Unknown",
};

export function StatusChip({ state, className }: { state: DomainState; className?: string }) {
  const tone = state === "available" ? "positive" : state === "registered" ? "neutral" : "muted";
  return (
    <Badge tone={tone} className={className}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          state === "available" ? "bg-positive" : state === "registered" ? "bg-ink-4" : "bg-ink-4/60",
        )}
        aria-hidden
      />
      {LABELS[state]}
    </Badge>
  );
}

export function statusLabel(state: DomainState): string {
  return LABELS[state];
}
