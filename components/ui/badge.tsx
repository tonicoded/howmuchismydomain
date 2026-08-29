import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.04em]",
  {
    variants: {
      tone: {
        neutral: "border-line-strong bg-surface text-ink-2",
        muted: "border-transparent bg-paper-sunk text-ink-3",
        accent: "border-accent/25 bg-accent-soft text-accent-ink",
        positive: "border-positive/25 bg-positive-soft text-positive",
        outline: "border-line-strong bg-transparent text-ink-3",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
