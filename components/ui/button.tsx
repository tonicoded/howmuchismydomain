import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** shadcn/ui-style primitive, restyled for the howmuchismydomain visual system. */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl text-sm font-medium transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent/30 focus-visible:ring-offset-1 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50 active:translate-y-px",
  {
    variants: {
      variant: {
        primary: "bg-ink text-paper shadow-[0_5px_16px_rgba(25,25,20,0.14)] hover:bg-accent-ink",
        solid: "bg-ink text-paper shadow-[0_5px_16px_rgba(25,25,20,0.14)] hover:bg-ink/90",
        outline: "border border-line-strong bg-surface/80 text-ink shadow-[0_1px_2px_rgba(35,29,18,0.03)] hover:border-accent/50 hover:bg-surface",
        ghost: "text-ink-2 hover:bg-paper-sunk hover:text-ink",
        link: "text-accent-ink underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-3.5",
        lg: "h-11 px-5",
        icon: "size-8",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
