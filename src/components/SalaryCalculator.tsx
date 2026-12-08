"use client";

import { useCallback, useRef, useState } from "react";
import { calculateSalary, validateSalaryInputs, type SalaryResult } from "@/lib/calculators/salary";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

interface SalaryCalculatorProps {
  dict: Dictionary["salary"];
}

function money(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Salary Calculator tool (client component).
 * Gross equivalents only — no tax is deducted. All maths lives in
 * lib/calculators/salary.ts; this component only wires inputs,
 * validation, and clipboard to that logic.
 */
export default function SalaryCalculator({ dict }: SalaryCalculatorProps) {
  const [salary, setSalary] = useState("");
  const [hours, setHours] = useState("40");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["salary"]["errors"] | null>(null);
  const [result, setResult] = useState<SalaryResult | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback((salaryValue: string, hoursValue: string) => {
    const annual = salaryValue.trim() === "" ? NaN : Number(salaryValue);
    const hoursNum = hoursValue.trim() === "" ? NaN : Number(hoursValue);
    const err = validateSalaryInputs(annual, hoursNum);
    if (err) {
      setErrorKey(err as keyof Dictionary["salary"]["errors"]);
      setResult(null);
      return;
    }
    const calc = calculateSalary(annual, hoursNum);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["salary"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({
        behavior: reducedMotion.current ? "auto" : "smooth",
        block: "nearest",
      });
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    runCalculation(salary, hours);
  };

  const handleClear = () => {
    setSalary("");
    setHours("40");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setSalary("60000");
    setHours("40");
    runCalculation("60000", "40");
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `Gross pay: ${money(result.monthly)} per month, ${money(result.weekly)} per week, ` +
      `${money(result.daily)} per day, ${money(result.hourly)} per hour ` +
      `(from ${money(result.annual)} per year at ${result.hoursPerWeek} hours per week, before tax).`;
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

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="salary" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.salaryLabel}
            </label>
            <input
              type="number"
              id="salary"
              inputMode="decimal"
              min={0}
              step="100"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="60000"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.salaryHint}</p>
          </div>
          <div>
            <label htmlFor="hours" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.hoursLabel}
            </label>
            <input
              type="number"
              id="hours"
              inputMode="decimal"
              min={1}
              max={80}
              step="1"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="40"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.hoursHint}</p>
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm font-semibold text-amber-100">
          {dict.grossNote}
        </p>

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
        <div ref={resultRef} className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">
              {dict.resultLabel} — {dict.monthlyLabel}
            </p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {money(result.monthly)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {money(result.annual)} {dict.annualLabel.toLowerCase()} &middot; {result.hoursPerWeek} hours per week
            </p>
          </div>
          <StatGrid
            stats={[
              { value: money(result.weekly), label: dict.weeklyLabel },
              { value: money(result.daily), label: dict.dailyLabel },
              { value: money(result.hourly), label: dict.hourlyLabel },
            ]}
          />
          <p className="mt-4 text-sm text-muted">{dict.grossNote}</p>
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
