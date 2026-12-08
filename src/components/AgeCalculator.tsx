"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { calculateAge, formatLong, validateAgeInputs, type AgeResult } from "@/lib/calculators/age";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import DateField from "./DateField";
import ResultCard from "./ResultCard";

function localTodayISO(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

interface AgeCalculatorProps {
  dict: Dictionary["age"];
}

/**
 * Age Calculator tool (client component).
 * All maths lives in lib/calculators/age.ts; this component only
 * wires inputs, validation, animation and clipboard to that logic.
 */
export default function AgeCalculator({ dict }: AgeCalculatorProps) {
  const [dob, setDob] = useState("");
  // "today" is read in an effect, not during render: Next.js 16
  // prerenders this client component at build time, and reading
  // the current date during prerender would bake in a stale date.
  const [ageAt, setAgeAt] = useState("");
  const [today, setToday] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["age"]["errors"] | null>(null);
  const [result, setResult] = useState<AgeResult | null>(null);
  const [display, setDisplay] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = localTodayISO();
    // Reading "today" from the clock is syncing with an external system,
    // which is what effects are for. It must happen here (not during
    // render) so the build-time prerender does not bake in a stale date.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(t);
    setAgeAt((prev) => prev || t);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const animateCounts = useCallback((r: AgeResult) => {
    const targets: Record<string, number> = {
      years: r.years,
      months: r.months,
      days: r.days,
      totalDays: r.totalDays,
      totalMonths: r.totalMonths,
      totalWeeks: r.totalWeeks,
      totalHours: r.totalHours,
      daysToNext: r.daysToNext,
    };
    if (reducedMotion.current) {
      const instant: Record<string, string> = {};
      for (const [k, v] of Object.entries(targets)) instant[k] = fmt(v);
      setDisplay(instant);
      return;
    }
    const start = performance.now();
    const duration = 750;
    const step = (ts: number) => {
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(targets)) next[k] = fmt(Math.round(v * eased));
      setDisplay(next);
      if (p < 1) rafRef.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const runCalculation = useCallback(
    (dobValue: string, atValue: string) => {
      const err = validateAgeInputs(dobValue, atValue);
      if (err) {
        setErrorKey(err as keyof Dictionary["age"]["errors"]);
        setResult(null);
        return;
      }
      const calc = calculateAge(dobValue, atValue);
      if (!calc.ok) {
        setErrorKey(calc.error as keyof Dictionary["age"]["errors"]);
        setResult(null);
        return;
      }
      setErrorKey(null);
      setResult(calc.result);
      animateCounts(calc.result);
      setCopied(false);
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: reducedMotion.current ? "auto" : "smooth",
          block: "nearest",
        });
      });
    },
    [animateCounts],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(dob, ageAt);
  };

  const handleClear = () => {
    setDob("");
    setAgeAt(localTodayISO());
    setErrorKey(null);
    setResult(null);
    setDisplay({});
    setCopied(false);
  };

  const handleTryExample = () => {
    setDob("2000-01-01");
    setAgeAt("2026-01-01");
    runCalculation("2000-01-01", "2026-01-01");
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `I am ${result.years} years, ${result.months} months and ${result.days} days old ` +
      `(${fmt(result.totalDays)} days lived). Born on a ${result.weekday} (${result.zodiac}). ` +
      `Next birthday: ${formatLong(result.nextBirthday)} — in ${result.daysToNext} days.`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        /* clipboard unavailable — copy simply does nothing */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField
            id="dob"
            label={dict.dobLabel}
            hint={dict.dobHint}
            value={dob}
            max={today}
            onChange={setDob}
          />
          <DateField
            id="ageAt"
            label={`${dict.atLabel} (${dict.atOptional})`}
            hint={dict.atHint}
            value={ageAt}
            onChange={setAgeAt}
          />
        </div>

        {errorKey && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
            {dict.errors[errorKey]}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="submit"
            className="group flex-1 rounded-2xl bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-6 py-4 text-base font-extrabold text-white shadow-xl shadow-brand/40 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
          >
            {dict.calculate}
            <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-2xl border border-white/20 bg-white/5 px-6 py-4 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10"
          >
            {dict.clear}
          </button>
        </div>
      </form>

      <p className="mt-4 text-sm text-muted">
        {dict.tryExample}{" "}
        <button type="button" onClick={handleTryExample} className="font-bold text-lavender hover:underline">
          {dict.tryButton}
        </button>
      </p>

      {result && (
        <div ref={resultRef}>
          <ResultCard result={result} display={display} dict={dict} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-xl border border-sky-400/40 bg-blue-600/25 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-blue-600/40"
            >
              {dict.copy}
            </button>
            {copied && <span className="text-sm font-bold text-emerald-300">{dict.copied}</span>}
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
