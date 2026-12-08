"use client";

import { useCallback, useRef, useState } from "react";
import {
  calculateAddDays,
  calculateDaysBetween,
  formatLong,
  validateAddDaysInputs,
  validateDaysBetweenInputs,
  type AddDaysResult,
  type DaysBetweenResult,
} from "@/lib/calculators/datecalc";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import DateField from "./DateField";
import StatGrid from "./StatGrid";

interface DateCalculatorProps {
  dict: Dictionary["date"];
}

type DateMode = "between" | "add";
type DateOutcome =
  | { kind: "between"; result: DaysBetweenResult }
  | { kind: "add"; result: AddDaysResult };

/**
 * Date Calculator tool (client component).
 * All maths lives in lib/calculators/datecalc.ts; this component
 * only wires inputs, validation, and clipboard to that logic.
 */
export default function DateCalculator({ dict }: DateCalculatorProps) {
  const [mode, setMode] = useState<DateMode>("between");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [start, setStart] = useState("");
  const [days, setDays] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["date"]["errors"] | null>(null);
  const [outcome, setOutcome] = useState<DateOutcome | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback(
    (m: DateMode, fromValue: string, toValue: string, startValue: string, daysValue: string) => {
      if (m === "between") {
        const err = validateDaysBetweenInputs(fromValue, toValue);
        if (err) {
          setErrorKey(err as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        const calc = calculateDaysBetween(fromValue, toValue);
        if (!calc.ok) {
          setErrorKey(calc.error as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        setErrorKey(null);
        setOutcome({ kind: "between", result: calc.result });
      } else {
        const daysNum = daysValue.trim() === "" ? NaN : Number(daysValue);
        const err = validateAddDaysInputs(startValue, daysNum);
        if (err) {
          setErrorKey(err as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        const calc = calculateAddDays(startValue, daysNum);
        if (!calc.ok) {
          setErrorKey(calc.error as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        setErrorKey(null);
        setOutcome({ kind: "add", result: calc.result });
      }
      setCopied(false);
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: reducedMotion.current ? "auto" : "smooth",
          block: "nearest",
        });
      });
    },
    [],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    runCalculation(mode, from, to, start, days);
  };

  const handleClear = () => {
    setFrom("");
    setTo("");
    setStart("");
    setDays("");
    setErrorKey(null);
    setOutcome(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setMode("between");
    setFrom("2026-01-01");
    setTo("2027-01-01");
    runCalculation("between", "2026-01-01", "2027-01-01", "", "");
  };

  const handleCopy = async () => {
    if (!outcome) return;
    const text =
      outcome.kind === "between"
        ? `There are ${outcome.result.days} days between ${formatLong(outcome.result.from)} and ${formatLong(outcome.result.to)}.`
        : `${formatLong(outcome.result.start)} plus ${outcome.result.days} days is ${formatLong(outcome.result.resultDate)}, a ${outcome.result.weekday}.`;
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
        <fieldset>
          <legend className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.modeLabel}
          </legend>
          <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={dict.modeLabel}>
            {(
              [
                ["between", dict.modeBetween],
                ["add", dict.modeAdd],
              ] as Array<[DateMode, string]>
            ).map(([value, label]) => (
              <label
                key={value}
                className={`cursor-pointer rounded-2xl border px-5 py-3.5 text-[15px] font-bold transition ${
                  mode === value
                    ? "border-brand-light/60 bg-brand/25 text-ink"
                    : "border-white/20 bg-white/5 text-muted hover:bg-white/10"
                }`}
              >
                <input
                  type="radio"
                  name="date-mode"
                  value={value}
                  checked={mode === value}
                  onChange={() => {
                    setMode(value);
                    setErrorKey(null);
                    setOutcome(null);
                  }}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        {mode === "between" ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <DateField id="from" label={dict.fromLabel} hint={dict.fromHint} value={from} onChange={setFrom} />
            <DateField id="to" label={dict.toLabel} hint={dict.toHint} value={to} onChange={setTo} />
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <DateField id="start" label={dict.startLabel} hint={dict.startHint} value={start} onChange={setStart} />
            <div>
              <label htmlFor="days" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.daysLabel}
              </label>
              <input
                type="number"
                id="days"
                inputMode="numeric"
                step={1}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                placeholder="30"
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.daysHint}</p>
            </div>
          </div>
        )}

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

      {outcome && (
        <div ref={resultRef} className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            {outcome.kind === "between" ? (
              <>
                <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
                  {outcome.result.days.toLocaleString("en-US")} {dict.resultDaysLabel.toLowerCase()}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {formatLong(outcome.result.from)} &rarr; {formatLong(outcome.result.to)}
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
                  {formatLong(outcome.result.resultDate)}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {outcome.result.weekday} &middot; {formatLong(outcome.result.start)} plus{" "}
                  {outcome.result.days.toLocaleString("en-US")} days
                </p>
              </>
            )}
          </div>
          {outcome.kind === "between" ? (
            <StatGrid
              stats={[
                { value: String(outcome.result.weeks), label: dict.resultWeeksLabel },
                { value: formatLong(outcome.result.from), label: dict.fromLabel },
                { value: formatLong(outcome.result.to), label: dict.toLabel },
              ]}
            />
          ) : (
            <StatGrid
              stats={[
                { value: outcome.result.weekday, label: dict.resultWeekday },
                { value: formatLong(outcome.result.start), label: dict.startLabel },
                { value: outcome.result.days.toLocaleString("en-US"), label: dict.daysLabel },
              ]}
            />
          )}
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
