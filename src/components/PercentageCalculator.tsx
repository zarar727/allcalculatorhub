"use client";

import { useState } from "react";
import {
  calculatePercentage,
  formatNumber,
  type PercentageMode,
  type PercentageResult,
} from "@/lib/calculators/percentage";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

interface PercentageCalculatorProps {
  dict: Dictionary["percentage"];
}

/**
 * Percentage Calculator tool (client component).
 * All maths lives in lib/calculators/percentage.ts; this component
 * only wires inputs, mode switching, validation and clipboard.
 * Results are shown statically (no count-up animation).
 */

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

export default function PercentageCalculator({ dict }: PercentageCalculatorProps) {
  const [mode, setMode] = useState<PercentageMode>("of");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["percentage"]["errors"] | null>(null);
  const [result, setResult] = useState<PercentageResult | null>(null);
  const [copied, setCopied] = useState(false);

  const labels =
    mode === "of"
      ? { first: dict.percentLabel, firstHint: dict.percentHint, second: dict.valueLabel, secondHint: dict.valueHint }
      : mode === "is"
        ? { first: dict.partLabel, firstHint: dict.partHint, second: dict.wholeLabel, secondHint: dict.wholeHint }
        : { first: dict.fromLabel, firstHint: dict.fromHint, second: dict.toLabel, secondHint: dict.toHint };

  const runCalculation = (m: PercentageMode, a: string, b: string) => {
    const calc = calculatePercentage(m, a, b);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["percentage"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(mode, first, second);
  };

  const handleModeChange = (m: PercentageMode) => {
    setMode(m);
    setFirst("");
    setSecond("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleClear = () => {
    setFirst("");
    setSecond("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setMode("of");
    setFirst("20");
    setSecond("250");
    runCalculation("of", "20", "250");
  };

  const working = (r: PercentageResult): string => {
    if (r.mode === "of") return `${formatNumber(r.first)}% of ${formatNumber(r.second)} = ${formatNumber(r.answer)}`;
    if (r.mode === "is") return `${formatNumber(r.first)} is ${formatNumber(r.answer)}% of ${formatNumber(r.second)}`;
    const sign = r.answer > 0 ? "+" : "";
    const direction =
      r.direction === "increase" ? dict.increase : r.direction === "decrease" ? dict.decrease : dict.noChange;
    return `${formatNumber(r.first)} → ${formatNumber(r.second)} = ${sign}${formatNumber(r.answer)}% (${direction})`;
  };

  const handleCopy = async () => {
    if (!result) return;
    const text = working(result);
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

  const modes: Array<{ id: PercentageMode; label: string }> = [
    { id: "of", label: dict.modeOf },
    { id: "is", label: dict.modeIs },
    { id: "change", label: dict.modeChange },
  ];

  const stats = result
    ? result.mode === "of"
      ? [
          { value: formatNumber(result.answer), label: dict.modeOf },
          { value: `${formatNumber(result.first)}%`, label: dict.percentLabel },
          { value: formatNumber(result.second), label: dict.valueLabel },
        ]
      : result.mode === "is"
        ? [
            { value: `${formatNumber(result.answer)}%`, label: dict.modeIs },
            { value: formatNumber(result.first), label: dict.partLabel },
            { value: formatNumber(result.second), label: dict.wholeLabel },
          ]
        : [
            { value: `${result.answer > 0 ? "+" : ""}${formatNumber(result.answer)}%`, label: dict.modeChange },
            { value: `${result.difference !== undefined && result.difference > 0 ? "+" : ""}${formatNumber(result.difference ?? 0)}`, label: dict.differenceLabel },
            { value: formatNumber(result.first), label: dict.fromLabel },
            { value: formatNumber(result.second), label: dict.toLabel },
          ]
    : [];

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div role="group" aria-label={dict.modeLabel} className="flex flex-wrap gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => handleModeChange(m.id)}
              className={
                mode === m.id
                  ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                  : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
              }
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pct-first" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {labels.first}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="pct-first"
              name="pct-first"
              autoComplete="off"
              value={first}
              onChange={(e) => setFirst(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{labels.firstHint}</p>
          </div>
          <div>
            <label htmlFor="pct-second" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {labels.second}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="pct-second"
              name="pct-second"
              autoComplete="off"
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{labels.secondHint}</p>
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
              <span className="tabular-nums">
                {result.mode === "of" ? formatNumber(result.answer) : `${result.answer > 0 && result.mode === "change" ? "+" : ""}${formatNumber(result.answer)}%`}
              </span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {dict.workingLabel}: <strong className="text-ink">{working(result)}</strong>
            </p>
          </div>

          <StatGrid stats={stats} />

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
