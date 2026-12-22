"use client";

import { useCallback, useRef, useState } from "react";
import { calculateSalary, hoursPerWeekFromHoursPerDay, validateSalaryInputs, type PayPeriod, type SalaryResult } from "@/lib/calculators/salary";
import { currencyCodes, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { useCurrency } from "./useCurrency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface SalaryCalculatorProps {
  dict: Dictionary["salary"];
}

/**
 * Salary Calculator tool (client component).
 * Gross equivalents only — no tax is deducted. All maths lives in
 * lib/calculators/salary.ts; this component only wires inputs,
 * validation, and clipboard to that logic.
 *
 * The user enters their salary the way they think about it:
 * monthly or yearly, in their own currency, with the working
 * days they actually work. Nothing is asked that an ordinary
 * person would not know — weeks per year (52) is a fixed fact,
 * never an input.
 */
export default function SalaryCalculator({ dict }: SalaryCalculatorProps) {
  const [salary, setSalary] = useState("");
  // Monthly is the default: most people in Pakistan, India and
  // Bangladesh — the site's largest audience — are paid monthly.
  const [period, setPeriod] = useState<PayPeriod>("monthly");
  const [currency, setCurrency, chooseCurrency] = useCurrency();
  // Hours per day (8 by default) × working days = hours per week.
  // 8 hours × 6 days = 48 hours per week.
  const [hoursPerDay, setHoursPerDay] = useState("8");
  const [hours, setHours] = useState("48");
  // Once the user types their own hours per week, that value is
  // kept and never overwritten by hours-per-day or days changes.
  const [hoursEditedManually, setHoursEditedManually] = useState(false);
  // Working days per week — 6 is the default because it is the
  // common working week in Pakistan, India and Bangladesh.
  // The user can switch to 5 or 7.
  const [days, setDays] = useState("6");
  const [overtimeHours, setOvertimeHours] = useState("");
  const [overtimeRate, setOvertimeRate] = useState("1.5");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["salary"]["errors"] | null>(null);
  const [result, setResult] = useState<SalaryResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback(
    (
      salaryValue: string,
      periodValue: PayPeriod,
      currencyValue: CurrencyCode,
      hoursValue: string,
      daysValue: string,
      hoursPerDayValue: string = "8",
      overtimeHoursValue: string = "",
      overtimeRateValue: string = "1.5",
    ) => {
      const amount = parseNumber(salaryValue) ?? NaN;
      const hoursNum = parseNumber(hoursValue) ?? NaN;
      const daysNum = parseNumber(daysValue) ?? NaN;
      const hoursPerDayNum = parseNumber(hoursPerDayValue) ?? null;
      const overtimeHoursNum = parseNumber(overtimeHoursValue) ?? 0;
      const overtimeRateNum = parseNumber(overtimeRateValue) ?? 1;
      const err = validateSalaryInputs(
        amount,
        periodValue,
        hoursNum,
        daysNum,
        overtimeHoursNum,
        overtimeRateNum,
        hoursPerDayNum,
      );
      if (err) {
        setErrorKey(err as keyof Dictionary["salary"]["errors"]);
        setResult(null);
        return;
      }
      const calc = calculateSalary(amount, periodValue, hoursNum, daysNum, currencyValue, {
        hoursPerDay: hoursPerDayNum ?? undefined,
        overtimeHours: overtimeHoursNum,
        overtimeRate: overtimeRateNum,
      });
      if (!calc.ok) {
        setErrorKey(calc.error as keyof Dictionary["salary"]["errors"]);
        setResult(null);
        return;
      }
      setErrorKey(null);
      setResult(calc.result);
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: reducedMotion.current ? "auto" : "smooth",
          block: "nearest",
        });
      });
    },
    [],
  );

  // Hours per week follows hours per day × working days — unless
  // the user typed their own hours per week, which is never overwritten.
  const deriveHours = (hoursPerDayValue: string, daysValue: string): string => {
    const hpd = parseNumber(hoursPerDayValue);
    const d = parseNumber(daysValue);
    if (hpd === null || d === null) return hours;
    return String(hoursPerWeekFromHoursPerDay(hpd, d));
  };

  const handleHoursPerDayChange = (v: string) => {
    setHoursPerDay(v);
    if (!hoursEditedManually) setHours(deriveHours(v, days));
  };

  const handleDaysChange = (d: number) => {
    setDays(String(d));
    if (!hoursEditedManually) setHours(deriveHours(hoursPerDay, String(d)));
  };

  // One-tap presets: the two ways most people are paid. They set the
  // period, currency and working days together; every control stays
  // editable afterwards, and hours follow the days suggestion.
  const applyPreset = (presetPeriod: PayPeriod, presetCurrency: CurrencyCode, presetDays: number) => {
    setPeriod(presetPeriod);
    setCurrency(presetCurrency);
    setDays(String(presetDays));
    const effectiveHours = hoursEditedManually ? hours : deriveHours(hoursPerDay, String(presetDays));
    if (!hoursEditedManually) setHours(effectiveHours);
    runCalculation(salary, presetPeriod, presetCurrency, effectiveHours, String(presetDays), hoursPerDay, overtimeHours, overtimeRate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    runCalculation(salary, period, currency, hours, days, hoursPerDay, overtimeHours, overtimeRate);
  };

  const handleClear = () => {
    setSalary("");
    setPeriod("monthly");
    setHoursPerDay("8");
    setHours("48");
    setHoursEditedManually(false);
    setDays("6");
    setOvertimeHours("");
    setOvertimeRate("1.5");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setSalary("5000");
    setPeriod("monthly");
    setCurrency("USD");
    setHoursPerDay("8");
    setHours("40");
    setHoursEditedManually(true);
    setDays("5");
    setOvertimeHours("");
    setOvertimeRate("1.5");
    runCalculation("5000", "monthly", "USD", "40", "5", "8", "", "1.5");
  };

  const copyText = ((): string => {
    if (!result) return "";
    const overtime =
      result.overtimeHours > 0
        ? ` Overtime: ${result.overtimeHours} hours/week at ${result.overtimeRate}× = ${formatMoney(result.overtimeMonthly, result.currency)} per month. ` +
          `Total pay with overtime: ${formatMoney(result.totalMonthly, result.currency)} per month.`
        : "";
    const text =
      `Gross pay: ${formatMoney(result.monthly, result.currency)} per month, ` +
      `${formatMoney(result.weekly, result.currency)} per week, ` +
      `${formatMoney(result.daily, result.currency)} per day, ` +
      `${formatMoney(result.hourly, result.currency)} per hour ` +
      `(from ${formatMoney(result.inputAmount, result.currency)} per ${result.payPeriod === "monthly" ? "month" : "year"} ` +
      `at ${result.daysPerWeek} working days, ${result.hoursPerDay} hours per day and ${result.hoursPerWeek} hours per week, before tax).${overtime}`;
    return text;
  })();

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

  const optionClass = (active: boolean) =>
    active
      ? "flex-1 rounded-xl border border-brand-light bg-brand/25 px-4 py-3 text-base font-extrabold text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5"
      : "flex-1 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10";

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <span id="salary-presets-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.presetLabel}
          </span>
          <div role="group" aria-labelledby="salary-presets-label" className="flex flex-wrap gap-2">
            <button type="button" onClick={() => applyPreset("monthly", "PKR", 6)} className={optionClass(false)}>
              {dict.presetMonthly}
            </button>
            <button type="button" onClick={() => applyPreset("annual", "USD", 5)} className={optionClass(false)}>
              {dict.presetYearly}
            </button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="salary" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.salaryLabel}
            </label>
            <input
              type="text"
              id="salary"
              inputMode="decimal"
              autoComplete="off"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="5000"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.salaryHint}</p>
          </div>
          <div>
            <label htmlFor="salaryCurrency" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.currencyLabel}
            </label>
            <select
              id="salaryCurrency"
              name="salaryCurrency"
              value={currency}
              onChange={(e) => {
                if (isCurrencyCode(e.target.value)) chooseCurrency(e.target.value);
              }}
              className={inputClass}
              aria-describedby="salaryCurrencyHint"
            >
              {currencyCodes.map((code) => (
                <option key={code} value={code}>
                  {dict.currencyOptions[code]}
                </option>
              ))}
            </select>
            <p id="salaryCurrencyHint" className="mt-1.5 text-[13px] text-muted-2">
              {dict.currencyHint}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <span id="period-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.periodLabel}
          </span>
          <div role="group" aria-labelledby="period-label" className="flex gap-2">
            <button
              type="button"
              aria-pressed={period === "monthly"}
              onClick={() => setPeriod("monthly")}
              className={optionClass(period === "monthly")}
            >
              {dict.periodMonthly}
            </button>
            <button
              type="button"
              aria-pressed={period === "annual"}
              onClick={() => setPeriod("annual")}
              className={optionClass(period === "annual")}
            >
              {dict.periodYearly}
            </button>
          </div>
          <p className="mt-1.5 text-[13px] text-muted-2">{dict.periodHint}</p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hoursPerDay" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.hoursPerDayLabel}
            </label>
            <input
              type="text"
              id="hoursPerDay"
              inputMode="decimal"
              autoComplete="off"
              value={hoursPerDay}
              onChange={(e) => handleHoursPerDayChange(e.target.value)}
              placeholder="8"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.hoursPerDayHint}</p>
          </div>
          <div>
            <label htmlFor="hours" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.hoursLabel}
            </label>
            <input
              type="text"
              id="hours"
              inputMode="decimal"
              autoComplete="off"
              value={hours}
              onChange={(e) => {
                setHours(e.target.value);
                setHoursEditedManually(true);
              }}
              placeholder="48"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.hoursHint}</p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="overtimeHours" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.overtimeHoursLabel}
            </label>
            <input
              type="text"
              id="overtimeHours"
              inputMode="decimal"
              autoComplete="off"
              value={overtimeHours}
              onChange={(e) => setOvertimeHours(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.overtimeHoursHint}</p>
          </div>
          <div>
            <label htmlFor="overtimeRate" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.overtimeRateLabel}
            </label>
            <input
              type="text"
              id="overtimeRate"
              inputMode="decimal"
              autoComplete="off"
              value={overtimeRate}
              onChange={(e) => setOvertimeRate(e.target.value)}
              placeholder="1.5"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.overtimeRateHint}</p>
          </div>
        </div>

        <div className="mt-4">
          <span id="days-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.daysLabel}
          </span>
          <div role="group" aria-labelledby="days-label" className="flex gap-2">
            {[5, 6, 7].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days === String(d)}
                onClick={() => handleDaysChange(d)}
                className={optionClass(days === String(d))}
              >
                {d} days
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[13px] text-muted-2">{dict.daysHint}</p>
        </div>

        <p className="mt-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm font-semibold text-amber-100">
          {dict.grossNote}
        </p>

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
        <div ref={resultRef} className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">
              {dict.resultLabel} — {dict.monthlyLabel}
            </p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {formatMoney(result.monthly, result.currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {formatMoney(result.inputAmount, result.currency)} per {result.payPeriod === "monthly" ? "month" : "year"} &middot;{" "}
              {result.daysPerWeek} working days per week &middot; {result.hoursPerDay} hours per day &middot; {result.hoursPerWeek} hours per week
            </p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(result.weekly, result.currency), label: dict.weeklyLabel },
              { value: formatMoney(result.daily, result.currency), label: dict.dailyLabel },
              { value: formatMoney(result.hourly, result.currency), label: dict.hourlyLabel },
              ...(result.overtimeHours > 0
                ? [
                    { value: formatMoney(result.overtimeWeekly, result.currency), label: dict.overtimeWeeklyLabel },
                    { value: formatMoney(result.overtimeMonthly, result.currency), label: dict.overtimeMonthlyLabel },
                    { value: formatMoney(result.totalMonthly, result.currency), label: dict.totalMonthlyLabel },
                  ]
                : []),
            ]}
          />
          <p className="mt-4 text-sm text-muted">{dict.grossNote}</p>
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
