import Link from "next/link";
import { Search } from "lucide-react";
import { SEED_SUGGESTIONS } from "@/lib/domain/generate";
import { TldSelector } from "@/components/discover/tld-selector";
import type { DiscoveryMode } from "@/lib/domain/discover";
import { cn } from "@/lib/utils";

const MODES: Array<{ id: DiscoveryMode; label: string; hint: string; placeholder: string }> = [
  {
    id: "ideas",
    label: "ideas",
    hint: "build names around a concept and keep the ones nobody has taken",
    placeholder: "a word to build around — e.g. voice",
  },
  {
    id: "sweep",
    label: "tld sweep",
    hint: "take one exact name and map it across every extension at once",
    placeholder: "an exact name — e.g. harbor",
  },
  {
    id: "variations",
    label: "variations",
    hint: "the name you wanted is gone — find the closest openings to it",
    placeholder: "a name that is taken — e.g. stripe.com",
  },
];

/**
 * A plain GET form: no client JavaScript for submission, shareable URLs, and
 * results that stream in on navigation.
 */
export function DiscoverForm({
  seed,
  tlds,
  maxLength,
  mode,
  minScore,
}: {
  seed: string;
  tlds: string[];
  maxLength: number;
  mode: DiscoveryMode;
  minScore: number;
}) {
  const active = MODES.find((entry) => entry.id === mode) ?? MODES[0];

  return (
    <div>
      <nav className="flex flex-wrap items-center gap-1.5" aria-label="search mode">
        {MODES.map((entry) => {
          const params = new URLSearchParams({ mode: entry.id });
          if (seed) params.set("q", seed);
          for (const tld of tlds) params.append("tld", tld);
          return (
            <Link
              key={entry.id}
              href={`/discover?${params.toString()}`}
              aria-current={entry.id === mode ? "page" : undefined}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
                entry.id === mode
                  ? "border-ink/15 bg-ink text-paper"
                  : "border-line bg-surface text-ink-3 hover:border-line-strong hover:text-ink",
              )}
            >
              {entry.label}
            </Link>
          );
        })}
      </nav>
      <p className="mt-2 text-[12.5px] text-ink-3">{active.hint}</p>

      <form
        method="get"
        className="mt-3 rounded-2xl border border-line/90 bg-surface/90 p-4 shadow-[0_1px_2px_rgba(35,29,18,0.035),0_12px_32px_rgba(35,29,18,0.035)] backdrop-blur-sm sm:p-5"
      >
        <input type="hidden" name="mode" value={mode} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-4"
              strokeWidth={1.75}
              aria-hidden
            />
            <input
              type="text"
              name="q"
              defaultValue={seed}
              placeholder={active.placeholder}
              aria-label="search term"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 w-full rounded-lg border border-line-strong bg-paper pr-3 pl-10 text-[14px] text-ink outline-none transition-colors duration-150 placeholder:text-ink-4 focus:border-ink-4"
            />
          </div>
          <button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-ink px-5 text-sm font-medium text-paper shadow-[0_5px_16px_rgba(25,25,20,0.14)] transition-colors duration-150 hover:bg-accent-ink"
          >
            {mode === "sweep" ? "sweep extensions" : "find domains"}
          </button>
        </div>

        {mode === "sweep" ? (
          <p className="mt-4 border-t border-line pt-4 text-[12.5px] text-ink-3">
            a sweep checks the exact name across every extension we track, and shows the taken ones
            too — that map is the point.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-4 border-t border-line pt-4">
            <TldSelector initialSelected={tlds} />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <label className="flex items-center gap-2 text-[12.5px] text-ink-3">
                max length
                <select
                  name="max"
                  defaultValue={String(maxLength)}
                  className="h-8 rounded-md border border-line bg-paper px-2 text-[12.5px] text-ink outline-none focus:border-ink-4"
                >
                  {[4, 6, 8, 10, 12, 14, 16].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-2 text-[12.5px] text-ink-3">
                min domain score
                <select
                  name="min"
                  defaultValue={String(minScore)}
                  className="h-8 rounded-md border border-line bg-paper px-2 text-[12.5px] text-ink outline-none focus:border-ink-4"
                >
                  {[0, 50, 60, 70, 80].map((value) => (
                    <option key={value} value={value}>
                      {value === 0 ? "any" : `${value}+`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        )}

        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-ink-3">
          <span>try</span>
          {SEED_SUGGESTIONS.map((suggestion) => (
            <Link
              key={suggestion}
              href={`/discover?mode=${mode}&q=${suggestion}`}
              className="underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:text-accent-ink"
            >
              {suggestion}
            </Link>
          ))}
        </p>
      </form>
    </div>
  );
}
