"use client";

import { useCallback, useRef, useState } from "react";
import { parseNumber } from "@/lib/numbers";
import {
  calculateAddDays,
  calculateAddMonths,
  calculateDaysBetween,
  calculateWorkingDays,
  directedDays,
  formatLong,
  validateAddDaysInputs,
  validateAddMonthsInputs,
  validateDaysBetweenInputs,
  type AddDaysResult,
  type AddDirection,
  type AddMonthsResult,
  type DaysBetweenResult,
  type WeekendOption,
  type WorkingDaysResult,
} from "@/lib/calculators/datecalc";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import DateField from "./DateField";
import StatGrid from "./StatGrid";

interface DateCalculatorProps {
  dict: Dictionary["date"];
}

type DateMode = "between" | "add" | "addMonths" | "working";
type DateOutcome =
  | { kind: "between"; result: DaysBetweenResult }
  | { kind: "add"; result: AddDaysResult }
  | { kind: "addMonths"; result: AddMonthsResult; unit: "months" | "years" }
  | { kind: "working"; result: WorkingDaysResult };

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
  // Add or subtract: an explicit choice, so nobody has to discover
  // that typing a negative number goes backwards.
  const [direction, setDirection] = useState<AddDirection>("add");
  const [months, setMonths] = useState("");
  const [addUnit, setAddUnit] = useState<"months" | "years">("months");
  const [weekend, setWeekend] = useState<WeekendOption>("sat-sun");
  const [holidays, setHolidays] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["date"]["errors"] | null>(null);
  const [outcome, setOutcome] = useState<DateOutcome | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback(
    (
      m: DateMode,
      fromValue: string,
      toValue: string,
      startValue: string,
      daysValue: string,
      directionValue: AddDirection,
      monthsValue: string = "",
      addUnitValue: "months" | "years" = "months",
      weekendValue: WeekendOption = "sat-sun",
      holidaysValue: string = "",
    ) => {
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
      } else if (m === "working") {
        const err = validateDaysBetweenInputs(fromValue, toValue);
        if (err) {
          setErrorKey(err as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        const holidayList = holidaysValue.split(/[\n,]+/).map((h) => h.trim()).filter(Boolean);
        const calc = calculateWorkingDays(fromValue, toValue, weekendValue, holidayList);
        if (!calc.ok) {
          setErrorKey(calc.error as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        setErrorKey(null);
        setOutcome({ kind: "working", result: calc.result });
      } else if (m === "addMonths") {
        const monthsNum = parseNumber(monthsValue) ?? NaN;
        const signedMonths = directedDays(monthsNum, directionValue);
        const totalMonths = addUnitValue === "years" ? signedMonths * 12 : signedMonths;
        const err = validateAddMonthsInputs(startValue, totalMonths);
        if (err) {
          setErrorKey(err as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        const calc = calculateAddMonths(startValue, totalMonths);
        if (!calc.ok) {
          setErrorKey(calc.error as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        setErrorKey(null);
        setOutcome({ kind: "addMonths", result: calc.result, unit: addUnitValue });
      } else {
        const daysNum = parseNumber(daysValue) ?? NaN;
        const effectiveDays = directedDays(daysNum, directionValue);
        const err = validateAddDaysInputs(startValue, effectiveDays);
        if (err) {
          setErrorKey(err as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        const calc = calculateAddDays(startValue, effectiveDays);
        if (!calc.ok) {
          setErrorKey(calc.error as keyof Dictionary["date"]["errors"]);
          setOutcome(null);
          return;
        }
        setErrorKey(null);
        setOutcome({ kind: "add", result: calc.result });
      }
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
    runCalculation(mode, from, to, start, days, direction, months, addUnit, weekend, holidays);
  };

  const handleClear = () => {
    setFrom("");
    setTo("");
    setStart("");
    setDays("");
    setDirection("add");
    setMonths("");
    setAddUnit("months");
    setWeekend("sat-sun");
    setHolidays("");
    setErrorKey(null);
    setOutcome(null);
  };

  const handleTryExample = () => {
    setMode("between");
    setFrom("2026-01-01");
    setTo("2027-01-01");
    setDirection("add");
    runCalculation("between", "2026-01-01", "2027-01-01", "", "", "add");
  };

  const copyText = ((): string => {
    if (!outcome) return "";
    const text =
      outcome.kind === "between"
        ? `There are ${outcome.result.days} days between ${formatLong(outcome.result.from)} and ${formatLong(outcome.result.to)}.`
        : outcome.kind === "working"
          ? `There are ${outcome.result.workingDays} working days between ${formatLong(outcome.result.from)} and ${formatLong(outcome.result.to)} (${outcome.result.totalDays} total days, ${outcome.result.weekendDays} weekend days, ${outcome.result.holidayDays} holidays).`
          : outcome.kind === "addMonths"
            ? `${formatLong(outcome.result.start)} ${outcome.result.months < 0 ? "minus" : "plus"} ${Math.abs(outcome.result.months)} months is ${formatLong(outcome.result.resultDate)}, a ${outcome.result.weekday}.`
            : `${formatLong(outcome.result.start)} ${outcome.result.days < 0 ? "minus" : "plus"} ${Math.abs(outcome.result.days)} days is ${formatLong(outcome.result.resultDate)}, a ${outcome.result.weekday}.`;
    return text;
  })();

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
                ["addMonths", dict.modeAddMonths],
                ["working", dict.modeWorking],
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
        ) : mode === "working" ? (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <DateField id="from" label={dict.fromLabel} hint={dict.fromHint} value={from} onChange={setFrom} />
              <DateField id="to" label={dict.toLabel} hint={dict.toHint} value={to} onChange={setTo} />
            </div>
            <div className="mt-4">
              <span id="weekend-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.weekendLabel}
              </span>
              <div role="group" aria-labelledby="weekend-label" className="flex flex-wrap gap-2">
                {(
                  [
                    ["fri-sat", dict.weekendFriSat],
                    ["sat-sun", dict.weekendSatSun],
                    ["sun", dict.weekendSunOnly],
                  ] as Array<[WeekendOption, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={weekend === value}
                    onClick={() => setWeekend(value)}
                    className={
                      weekend === value
                        ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                        : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.weekendHint}</p>
            </div>
            <div className="mt-4">
              <label htmlFor="holidays" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.holidaysLabel}
              </label>
              <textarea
                id="holidays"
                rows={3}
                value={holidays}
                onChange={(e) => setHolidays(e.target.value)}
                placeholder={"2026-03-23\n2026-05-01"}
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.holidaysHint}</p>
            </div>
          </>
        ) : mode === "addMonths" ? (
          <>
            <div className="mt-5">
              <span id="direction-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.directionLabel}
              </span>
              <div role="group" aria-labelledby="direction-label" className="flex flex-wrap gap-2">
                {(
                  [
                    ["add", dict.directionAdd],
                    ["subtract", dict.directionSubtract],
                  ] as Array<[AddDirection, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={direction === value}
                    onClick={() => setDirection(value)}
                    className={
                      direction === value
                        ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                        : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <DateField id="start" label={dict.startLabel} hint={dict.startHint} value={start} onChange={setStart} />
              <div>
                <label htmlFor="months" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                  {addUnit === "months" ? dict.monthsLabel : dict.yearsLabel}
                </label>
                <input
                  type="text"
                  id="months"
                  inputMode="numeric"
                  autoComplete="off"
                  value={months}
                  onChange={(e) => setMonths(e.target.value)}
                  placeholder={addUnit === "months" ? "6" : "2"}
                  className={inputClass}
                />
                <p className="mt-1.5 text-[13px] text-muted-2">{dict.monthsHint}</p>
                <div role="group" aria-label={dict.addUnitLabel} className="mt-2 flex gap-2">
                  {(["months", "years"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      aria-pressed={addUnit === u}
                      onClick={() => setAddUnit(u)}
                      className={
                        addUnit === u
                          ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-brand/40"
                          : "rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-lavender-soft transition hover:bg-white/10"
                      }
                    >
                      {u === "months" ? dict.addUnitMonths : dict.addUnitYears}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="mt-5">
              <span id="direction-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.directionLabel}
              </span>
              <div role="group" aria-labelledby="direction-label" className="flex flex-wrap gap-2">
                {(
                  [
                    ["add", dict.directionAdd],
                    ["subtract", dict.directionSubtract],
                  ] as Array<[AddDirection, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={direction === value}
                    onClick={() => setDirection(value)}
                    className={
                      direction === value
                        ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                        : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <DateField id="start" label={dict.startLabel} hint={dict.startHint} value={start} onChange={setStart} />
              <div>
                <label htmlFor="days" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                  {dict.daysLabel}
                </label>
                <input
                  type="text"
                  id="days"
                  inputMode="numeric"
                  autoComplete="off"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  placeholder="30"
                  className={inputClass}
                />
                <p className="mt-1.5 text-[13px] text-muted-2">{dict.daysHint}</p>
              </div>
            </div>
          </>
        )}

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
            ) : outcome.kind === "working" ? (
              <>
                <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
                  {outcome.result.workingDays.toLocaleString("en-US")} {dict.workingDaysLabel.toLowerCase()}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {formatLong(outcome.result.from)} &rarr; {formatLong(outcome.result.to)}
                </p>
              </>
            ) : outcome.kind === "addMonths" ? (
              <>
                <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
                  {formatLong(outcome.result.resultDate)}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {outcome.result.weekday} &middot; {formatLong(outcome.result.start)}{" "}
                  {outcome.result.months < 0 ? "minus" : "plus"}{" "}
                  {outcome.unit === "years"
                    ? `${Math.abs(outcome.result.months / 12).toLocaleString("en-US")} years`
                    : `${Math.abs(outcome.result.months).toLocaleString("en-US")} months`}
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
                  {formatLong(outcome.result.resultDate)}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {outcome.result.weekday} &middot; {formatLong(outcome.result.start)}{" "}
                  {outcome.result.days < 0 ? "minus" : "plus"} {Math.abs(outcome.result.days).toLocaleString("en-US")} days
                </p>
              </>
            )}
          </div>
          {outcome.kind === "between" ? (
            <>
              <StatGrid
                stats={[
                  { value: String(outcome.result.weeks), label: dict.resultWeeksLabel },
                  { value: formatLong(outcome.result.from), label: dict.fromLabel },
                  { value: formatLong(outcome.result.to), label: dict.toLabel },
                ]}
              />
              <p className="mt-3 text-[13px] text-muted-2">{dict.countingNote}</p>
            </>
          ) : outcome.kind === "working" ? (
            <StatGrid
              stats={[
                { value: String(outcome.result.totalDays), label: dict.totalDaysLabel },
                { value: String(outcome.result.weekendDays), label: dict.weekendDaysLabel },
                { value: String(outcome.result.holidayDays), label: dict.holidayDaysLabel },
              ]}
            />
          ) : outcome.kind === "addMonths" ? (
            <StatGrid
              stats={[
                { value: outcome.result.weekday, label: dict.resultWeekday },
                { value: formatLong(outcome.result.start), label: dict.startLabel },
                { value: outcome.result.months.toLocaleString("en-US"), label: dict.monthsLabel },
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
