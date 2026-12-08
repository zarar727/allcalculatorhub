"use client";

import { useEffect, useRef } from "react";

/**
 * Counts a number up from 0 to `end` once, after mount.
 * The final value is rendered by the server, so the number is
 * correct even with JavaScript disabled or when the user prefers
 * reduced motion (in both cases the animation simply never runs).
 */
export default function CountUp({
  end,
  durationMs = 1400,
}: {
  end: number;
  durationMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased).toLocaleString("en-US");
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [end, durationMs]);

  return <span ref={ref}>{end.toLocaleString("en-US")}</span>;
}
