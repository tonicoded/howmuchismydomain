"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, Loader2, Search } from "lucide-react";
import { domainHref, normalizeDomain } from "@/lib/domain/normalize";
import { cn } from "@/lib/utils";

interface SearchFormProps {
  size?: "hero" | "compact";
  initialValue?: string;
  autoFocus?: boolean;
  className?: string;
}

export function SearchForm({ size = "hero", initialValue = "", autoFocus, className }: SearchFormProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<{ message: string; suggestion: string | null } | null>(null);
  const [isPending, startTransition] = useTransition();
  const hero = size === "hero";

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  function analyze(domain: string) {
    setError(null);
    startTransition(() => router.push(domainHref(domain)));
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = normalizeDomain(value);

    if (result.ok) {
      analyze(result.parsed.domain);
      return;
    }

    // Pressing Enter a second time accepts the suggestion ("cursor" -> cursor.com).
    if (error?.suggestion && error.message === result.message) {
      analyze(error.suggestion);
      return;
    }
    setError({ message: result.message, suggestion: result.suggestion });
  }

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={onSubmit} noValidate>
        <div
          className={cn(
            "group relative flex items-center rounded-2xl border bg-surface/95 transition-[border-color,box-shadow,transform] duration-200",
            "border-line-strong shadow-[0_2px_3px_rgba(35,29,18,0.04),0_18px_50px_rgba(35,29,18,0.07)]",
            "focus-within:-translate-y-px focus-within:border-accent/60 focus-within:shadow-[0_0_0_4px_rgba(169,120,53,0.10),0_20px_54px_rgba(35,29,18,0.09)]",
            error && "border-accent/50",
          )}
        >
          <Search
            className={cn("pointer-events-none absolute text-ink-4", hero ? "left-4 size-[18px]" : "left-3 size-4")}
            strokeWidth={1.75}
            aria-hidden
          />
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              if (error) setError(null);
            }}
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Domain name"
            placeholder={hero ? "Search a domain — e.g. cursor.com" : "Search another domain"}
            className={cn(
              "w-full bg-transparent text-ink outline-none placeholder:text-ink-4",
              hero
                ? "h-14 pl-12 pr-16 text-[16px] min-[360px]:pr-[7.5rem] sm:h-16 sm:pr-32"
                : "h-11 pl-9 pr-11 text-[14px]",
            )}
          />
          <button
            type="submit"
            disabled={isPending}
            className={cn(
              "absolute inline-flex items-center gap-1.5 rounded-xl bg-ink font-medium text-paper shadow-[0_5px_16px_rgba(25,25,20,0.16)] transition-[background-color,transform] duration-200",
              "hover:bg-accent-ink active:translate-y-px disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40",
              hero
                ? "right-2 h-10 px-3 text-sm min-[360px]:px-4 sm:h-11 sm:px-5"
                : "right-1.5 size-8 justify-center",
            )}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />
            ) : hero ? (
              <>
                <span className="hidden min-[360px]:inline">analyze</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-focus-within:translate-x-0.5"
                  strokeWidth={2}
                  aria-hidden
                />
              </>
            ) : (
              <>
                <span className="sr-only">Analyze</span>
                <ArrowRight className="size-4" strokeWidth={2} aria-hidden />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-2.5 min-h-[20px] px-1">
        {error ? (
          <p className="animate-rise text-[13px] text-ink-2" role="alert">
            {error.suggestion ? (
              <>
                Did you mean{" "}
                <button
                  type="button"
                  onClick={() => analyze(error.suggestion!)}
                  className="font-medium text-accent-ink underline underline-offset-4 transition-colors duration-150 hover:text-accent"
                >
                  {error.suggestion}
                </button>
                ?
              </>
            ) : (
              error.message
            )}
          </p>
        ) : null}
      </div>
    </div>
  );
}
