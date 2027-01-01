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
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface PercentageCalculatorProps {
  dict: Dictionary["percentage"];
}

/**
 * Percentage Calculator tool (client component).
 * All maths lives in lib/calculators/percentage.ts; this component
 * only wires inputs, mode switching, validation and clipboard.
 * Results are shown statically (no count-up animation).
 *
 * Design rule (owner request): the form reads like a question, so an
 * ordinary person knows instantly what goes where — no algebra
 * letters (no X/Y), no guessing which box is which. The numbers sit
 * inside the sentence itself: "What is [20] % of [250] ?"
 */

const blankClass =
  "mx-1 inline-block w-24 rounded-xl border border-brand-light/60 bg-navy-950/60 px-3 py-2 text-center text-lg font-extrabold text-ink transition placeholder:text-muted-2/60 hover:border-lavender/60 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30 sm:w-28";

export default function PercentageCalculator({ dict }: PercentageCalculatorProps) {
  const [mode, setMode] = useState<PercentageMode>("of");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["percentage"]["errors"] | null>(null);
  const [result, setResult] = useState<PercentageResult | null>(null);

  const labels =
    mode === "of"
      ? { first: dict.percentLabel, firstHint: dict.percentHint, second: dict.valueLabel, secondHint: dict.valueHint, firstPlaceholder: "20", secondPlaceholder: "250" }
      : mode === "is"
        ? { first: dict.partLabel, firstHint: dict.partHint, second: dict.wholeLabel, secondHint: dict.wholeHint, firstPlaceholder: "50", secondPlaceholder: "250" }
        : mode === "original"
          ? { first: dict.originalAmountLabel, firstHint: dict.originalAmountHint, second: dict.originalPercentLabel, secondHint: dict.originalPercentHint, firstPlaceholder: "800", secondPlaceholder: "80" }
          : { first: dict.fromLabel, firstHint: dict.fromHint, second: dict.toLabel, secondHint: dict.toHint, firstPlaceholder: "100", secondPlaceholder: "120" };

  const runCalculation = (m: PercentageMode, a: string, b: string) => {
    const calc = calculatePercentage(m, a, b);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["percentage"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(mode, first, second);
  };

  // Switching modes keeps what was typed — the user only picked the
  // wrong question, they should not lose their numbers.
  const handleModeChange = (m: PercentageMode) => {
    setMode(m);
    setErrorKey(null);
    setResult(null);
  };

  const handleClear = () => {
    setFirst("");
    setSecond("");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setMode("of");
    setFirst("20");
    setSecond("250");
    runCalculation("of", "20", "250");
  };

  const working = (r: PercentageResult): string => {
    const fill = (tpl: string) =>
      tpl
        .replace("{first}", formatNumber(r.first))
        .replace("{second}", formatNumber(r.second))
        .replace("{answer}", formatNumber(r.answer));
    if (r.mode === "of") return fill(dict.workOf);
    if (r.mode === "is") return fill(dict.workIs);
    if (r.mode === "original") return fill(dict.workOriginal);
    const sign = r.answer > 0 ? "+" : "";
    const direction =
      r.direction === "increase" ? dict.increase : r.direction === "decrease" ? dict.decrease : dict.noChange;
    return `${formatNumber(r.first)} → ${formatNumber(r.second)} = ${sign}${formatNumber(r.answer)}% (${direction})`;
  };

  const copyText = ((): string => {
    if (!result) return "";
    const text = working(result);
    return text;
  })();

  const modes: Array<{ id: PercentageMode; label: string; example: string }> = [
    { id: "of", label: dict.modeOf, example: dict.modeOfExample },
    { id: "is", label: dict.modeIs, example: dict.modeIsExample },
    { id: "change", label: dict.modeChange, example: dict.modeChangeExample },
    { id: "original", label: dict.modeOriginal, example: dict.modeOriginalExample },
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
        : result.mode === "original"
          ? [
              { value: formatNumber(result.answer), label: dict.modeOriginal },
              { value: formatNumber(result.first), label: dict.originalAmountLabel },
              { value: `${formatNumber(result.second)}%`, label: dict.originalPercentLabel },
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
        <p className="mb-3 text-[13.5px] font-bold tracking-wide text-lavender-soft">{dict.modeLabel}</p>
        <div role="group" aria-label={dict.modeLabel} className="grid gap-2 sm:grid-cols-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => handleModeChange(m.id)}
              className={
                mode === m.id
                  ? "rounded-2xl bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-3 text-left shadow-lg shadow-brand/40"
                  : "rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-left transition hover:bg-white/10"
              }
            >
              <span className="block text-sm font-extrabold text-white">{m.label}</span>
              <span className="mt-0.5 block text-[13px] font-semibold text-lavender-soft/80">{m.example}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
          <p className="text-[clamp(19px,4.5vw,26px)] font-bold leading-[2.1] text-ink">
            {mode === "of" && (
              <>
                {dict.frameOfBefore}
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-first"
                  name="pct-first"
                  autoComplete="off"
                  aria-label={labels.first}
                  placeholder={labels.firstPlaceholder}
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  className={blankClass}
                />
                {dict.frameOfMiddle}
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-second"
                  name="pct-second"
                  autoComplete="off"
                  aria-label={labels.second}
                  placeholder={labels.secondPlaceholder}
                  value={second}
                  onChange={(e) => setSecond(e.target.value)}
                  className={blankClass}
                />
                {dict.frameOfAfter}
              </>
            )}
            {mode === "is" && (
              <>
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-first"
                  name="pct-first"
                  autoComplete="off"
                  aria-label={labels.first}
                  placeholder={labels.firstPlaceholder}
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  className={blankClass}
                />
                {dict.frameIsMiddle}
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-second"
                  name="pct-second"
                  autoComplete="off"
                  aria-label={labels.second}
                  placeholder={labels.secondPlaceholder}
                  value={second}
                  onChange={(e) => setSecond(e.target.value)}
                  className={blankClass}
                />
                {dict.frameIsAfter}
              </>
            )}
            {mode === "change" && (
              <>
                {dict.frameChangeBefore}
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-first"
                  name="pct-first"
                  autoComplete="off"
                  aria-label={labels.first}
                  placeholder={labels.firstPlaceholder}
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                  className={blankClass}
                />
                {dict.frameChangeMiddle}
                <input
                  type="text"
                  inputMode="decimal"
                  id="pct-second"
                  name="pct-second"
                  autoComplete="off"
                  aria-label={labels.second}
                  placeholder={labels.secondPlaceholder}
                  value={second}
                  onChange={(e) => setSecond(e.target.value)}
                  className={blankClass}
                />
                {dict.frameChangeAfter}
              </>
            )}
            {mode === "original" && (
              <>
                <input type="text" inputMode="decimal" id="pct-first" name="pct-first" autoComplete="off" aria-label={labels.first} placeholder={labels.firstPlaceholder} value={first} onChange={(e) => setFirst(e.target.value)} className={blankClass} />
                {dict.frameOriginalMiddle}
                <input type="text" inputMode="decimal" id="pct-second" name="pct-second" autoComplete="off" aria-label={labels.second} placeholder={labels.secondPlaceholder} value={second} onChange={(e) => setSecond(e.target.value)} className={blankClass} />
                {dict.frameOriginalAfter}
              </>
            )}
          </p>
          <p className="mt-3 text-[13px] text-muted-2">
            {labels.firstHint} {labels.secondHint}
          </p>
        </div>

        {errorKey && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
            {dict.errors[errorKey]}
          </p>
        )}

        <p className="mt-5 text-sm text-muted">
          {dict.tryExample}{" "}
          <button type="button" onClick={handleTryExample} className="font-bold text-lavender hover:underline">
            {dict.tryButton}
          </button>
        </p>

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

      {result && (
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
              <span className="tabular-nums">
                {result.mode === "of" || result.mode === "original" ? formatNumber(result.answer) : `${result.answer > 0 && result.mode === "change" ? "+" : ""}${formatNumber(result.answer)}%`}
              </span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {dict.workingLabel}: <strong className="text-ink">{working(result)}</strong>
            </p>
          </div>

          <StatGrid stats={stats} />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <ResultActions
              text={copyText}
              copyLabel={dict.copy}
              copiedLabel={dict.copied}
              shareLabel={dict.share}
              sharedLabel={dict.shared}
            />
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
