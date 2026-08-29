import Image from "next/image";
import brandLogo from "@/logo.png";
import { cn } from "@/lib/utils";

export function Wordmark({ className, size = "sm" }: { className?: string; size?: "sm" | "lg" }) {
  const logoSize = size === "sm" ? 28 : 32;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-medium tracking-[-0.035em] text-ink",
        size === "sm" ? "text-[13px] min-[360px]:text-[14px] sm:text-[15px]" : "text-base",
        className,
      )}
    >
      <Image
        src={brandLogo}
        alt=""
        width={logoSize}
        height={logoSize}
        preload
        className={cn(
          "shrink-0 rounded-[9px] bg-black object-cover shadow-[0_1px_2px_rgba(20,17,12,0.2),0_0_0_1px_rgba(169,120,53,0.2)] transition-transform duration-300 group-hover:scale-105",
          size === "sm" ? "size-7" : "size-8",
        )}
      />
      howmuchismydomain
    </span>
  );
}
