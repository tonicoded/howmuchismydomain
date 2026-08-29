import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The one container primitive in the app: a hairline-bordered surface.
 * restrained radius and a soft, tactile surface treatment.
 */
export function Panel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-line/90 bg-surface/90 shadow-[0_1px_2px_rgba(35,29,18,0.035),0_12px_32px_rgba(35,29,18,0.035)] backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  );
}

export function PanelHeader({
  title,
  action,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-b border-line/80 px-5 py-3.5", className)}>
      <h2 className="label">{title}</h2>
      {action}
    </div>
  );
}
