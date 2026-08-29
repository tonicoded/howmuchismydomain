"use client";

import { useState } from "react";
import { DISCOVERY_TLDS } from "@/lib/domain/discovery-config";

export function TldSelector({ initialSelected }: { initialSelected: string[] }) {
  const [selected, setSelected] = useState(() => new Set(initialSelected));

  function toggle(tld: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(tld)) {
        // A search with zero extensions is meaningless. Keep the final one on.
        if (next.size === 1) return current;
        next.delete(tld);
      } else {
        next.add(tld);
      }
      return next;
    });
  }

  return (
    <fieldset className="min-w-0">
      <legend className="label mb-2">extensions · click to select</legend>
      <div className="flex flex-wrap gap-1.5">
        {DISCOVERY_TLDS.map((tld) => {
          const active = selected.has(tld);
          return (
            <button
              key={tld}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(tld)}
              className={`rounded-md border px-2.5 py-1 text-[12.5px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                active
                  ? "border-accent/45 bg-accent-soft text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]"
                  : "border-line bg-paper text-ink-3 hover:border-line-strong hover:text-ink-2"
              }`}
            >
              .{tld}
            </button>
          );
        })}
      </div>
      {[...selected].map((tld) => <input key={tld} type="hidden" name="tld" value={tld} />)}
      <p className="mt-2 text-[11.5px] text-ink-4">
        {selected.size} selected · every result must match one of these extensions
      </p>
    </fieldset>
  );
}
