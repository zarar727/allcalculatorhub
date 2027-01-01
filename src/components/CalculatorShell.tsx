"use client";

import { useRef, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface CalculatorShellProps {
  title: string;
  description: string;
  badge: string;
  children: ReactNode;
}

/**
 * Shared glassmorphism shell for every calculator page:
 * heading, description, badge and the tool itself.
 * Keeps every calculator visually consistent.
 */
export default function CalculatorShell({ title, description, badge, children }: CalculatorShellProps) {
  const shellRef = useRef<HTMLElement | null>(null);

  // GA4: a Calculate submit is an attempt; after React settles, a
  // visible role=alert means validation error, otherwise success.
  // Only the calculator slug + locale are sent (see lib/analytics).
  const handleSubmitCapture = () => {
    trackEvent("calculator_calculate_attempt");
    window.setTimeout(() => {
      const hasError = shellRef.current?.querySelector('[role="alert"]') !== null &&
        shellRef.current?.querySelector('[role="alert"]') !== undefined;
      trackEvent(hasError ? "calculator_calculate_error" : "calculator_calculate_success");
    }, 50);
  };

  return (
    <section
      ref={shellRef}
      onSubmitCapture={handleSubmitCapture}
      aria-label={title}
      className="relative overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-br from-white/[0.09] via-white/[0.04] to-brand/[0.07] p-5 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-9"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-[clamp(22px,3vw,27px)] font-extrabold tracking-tight">{title}</h2>
          <p className="mt-1.5 max-w-xl text-[15px] text-muted">{description}</p>
        </div>
        <span className="shrink-0 rounded-full border border-sky-400/40 bg-blue-600/20 px-3 py-1.5 text-xs font-bold text-sky-100">
          {badge}
        </span>
      </div>
      <div className="relative mt-6">{children}</div>
    </section>
  );
}
