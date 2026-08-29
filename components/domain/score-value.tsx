import { cn } from "@/lib/utils";

/** Colour ramp for the score. The accent is reserved for genuinely strong names. */
export function scoreTone(score: number): string {
  if (score >= 90) return "text-accent-ink";
  if (score >= 70) return "text-ink";
  return "text-ink-2";
}

export function ScoreBar({
  score,
  accent = false,
  className,
}: {
  score: number;
  /** Reserved for the headline score — component bars stay neutral. */
  accent?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-full bg-line", className)} aria-hidden>
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          accent && score >= 90 ? "bg-accent" : "bg-ink-3/70",
        )}
        style={{ width: `${Math.max(2, Math.min(100, score))}%` }}
      />
    </div>
  );
}
