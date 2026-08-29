"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts up to the score once, on first paint. Skipped entirely when the user
 * prefers reduced motion.
 */
export function AnimatedScore({ value, duration = 650 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Server-rendered markup already contains the final value, so reduced-motion
    // users simply keep it.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value, duration]);

  return <>{display}</>;
}
