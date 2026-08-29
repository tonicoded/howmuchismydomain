import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** Compact definition-list row used across the analysis page. */
export function DataRow({
  label,
  children,
  mono = false,
  className,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-[7rem_minmax(0,1fr)] gap-4 px-5 py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]", className)}>
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className={cn("min-w-0 text-[13px] text-ink", mono && "numeric")}>{children}</dd>
    </div>
  );
}

export function DataList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("divide-y divide-line", className)}>{children}</dl>;
}

export function DataRowSkeleton({ width = "w-40" }: { width?: string }) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 px-5 py-2.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
      <Skeleton className="h-3.5 w-20" />
      <Skeleton className={cn("h-3.5", width)} />
    </div>
  );
}
