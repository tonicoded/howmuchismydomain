"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Web Share API where available, clipboard everywhere else. */
export function ShareButton({ domain }: { domain: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window === "undefined" ? "" : window.location.href;
    const title = `${domain} — domain analysis`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: `Domain analysis for ${domain}`, url });
        return;
      } catch {
        // Cancelled or unsupported — fall through to copying.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable; nothing useful to do.
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={share} aria-live="polite">
      {copied ? (
        <>
          <Check className="size-3.5 text-positive" strokeWidth={2} aria-hidden />
          Copied
        </>
      ) : (
        <>
          <Share2 className="size-3.5 text-ink-3" strokeWidth={1.75} aria-hidden />
          Share analysis
        </>
      )}
    </Button>
  );
}
