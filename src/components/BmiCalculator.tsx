"use client";

import { useState } from "react";
import {
  calculateBmi,
  calculateBmiImperial,
  type BmiResult,
  type BmiUnit,
} from "@/lib/calculators/bmi";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

interface BmiCalculatorProps {
  dict: Dictionary["bmi"];
}

/**
 * BMI Calculator tool (client component).
 * All maths lives in lib/calculators/bmi.ts; this component only
 * wires inputs, the metric/imperial toggle, validation and clipboard.
 * Results are shown statically (no count-up animation).
 */

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

export default function BmiCalculator({ dict }: BmiCalculatorProps) {
  const [unit, setUnit] = useState<BmiUnit>("metric");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["bmi"]["errors"] | null>(null);
  const [result, setResult] = useState<BmiResult | null>(null);
  const [copied, setCopied] = useState(false);

  const runCalculation = (u: BmiUnit, w: string, h: string) => {
    const calc = u === "metric" ? calculateBmi(w, h) : calculateBmiImperial(w, h);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["bmi"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(unit, weight, height);
  };

  const handleUnitChange = (u: BmiUnit) => {
    setUnit(u);
    setWeight("");
    setHeight("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleClear = () => {
    setWeight("");
    setHeight("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setUnit("metric");
    setWeight("70");
    setHeight("175");
    runCalculation("metric", "70", "175");
  };

  const categoryName = (r: BmiResult): string => dict[r.category];

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `My BMI is ${result.bmi} (${categoryName(result)}). ` +
      `Weight ${result.weightKg} kg, height ${result.heightCm} cm. ` +
      `Healthy weight range: ${result.healthyMinKg} – ${result.healthyMaxKg} kg.`;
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

  const weightLabel = unit === "metric" ? dict.weightLabel : dict.weightLbLabel;
  const weightHint = unit === "metric" ? dict.weightHint : dict.weightLbHint;
  const heightLabel = unit === "metric" ? dict.heightLabel : dict.heightInLabel;
  const heightHint = unit === "metric" ? dict.heightHint : dict.heightInHint;

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div role="group" aria-label={dict.unitLabel} className="flex flex-wrap gap-2">
          {(
            [
              { id: "metric", label: dict.metricLabel },
              { id: "imperial", label: dict.imperialLabel },
            ] as Array<{ id: BmiUnit; label: string }>
          ).map((u) => (
            <button
              key={u.id}
              type="button"
              aria-pressed={unit === u.id}
              onClick={() => handleUnitChange(u.id)}
              className={
                unit === u.id
                  ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                  : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
              }
            >
              {u.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bmi-weight" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {weightLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="bmi-weight"
              name="bmi-weight"
              autoComplete="off"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{weightHint}</p>
          </div>
          <div>
            <label htmlFor="bmi-height" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {heightLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="bmi-height"
              name="bmi-height"
              autoComplete="off"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{heightHint}</p>
          </div>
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
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
              <span className="tabular-nums">{result.bmi}</span>
              <span className="ml-3 text-[clamp(19px,3vw,26px)] text-lavender-soft">{categoryName(result)}</span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {dict.categoryLabel}: <strong className="text-ink">{categoryName(result)}</strong>
            </p>
          </div>

          <StatGrid
            stats={[
              { value: categoryName(result), label: dict.categoryLabel },
              { value: `${result.healthyMinKg} – ${result.healthyMaxKg} kg`, label: dict.healthyRangeLabel },
              { value: `${result.weightKg} kg`, label: dict.weightLabel },
              { value: `${result.heightCm} cm`, label: dict.heightLabel },
            ]}
          />

          <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-muted">
            {dict.disclaimer}
          </p>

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
