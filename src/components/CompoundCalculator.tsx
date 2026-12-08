"use client";

import { useState } from "react";
import {
  calculateCompound,
  compoundingFrequencies,
  isCompoundingFrequency,
  validateCompoundInputs,
  type CompoundingFrequency,
  type CompoundResult,
} from "@/lib/calculators/compound";
import { currencyCodes, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

interface CompoundCalculatorProps {
  dict: Dictionary["compound"];
}

/**
 * Compound Interest Calculator tool (client component).
 * All maths lives in lib/calculators/compound.ts; this component
 * only wires inputs, validation, the growth table and clipboard.
 * Amounts are shown in the currency the user picks (default Rs.),
 * matching the worked example.
 */
export default function CompoundCalculator({ dict }: CompoundCalculatorProps) {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [years, setYears] = useState("");
  const [frequency, setFrequency] = useState<CompoundingFrequency>("yearly");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [monthlyDeposit, setMonthlyDeposit] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["compound"]["errors"] | null>(null);
  const [result, setResult] = useState<CompoundResult | null>(null);

  const runCalculation = (
    principalValue: string,
    rateValue: string,
    yearsValue: string,
    frequencyValue: CompoundingFrequency,
    currencyValue: CurrencyCode,
    monthlyDepositValue: string = "",
  ) => {
    const parsedPrincipal = parseNumber(principalValue) ?? NaN;
    const parsedRate = parseNumber(rateValue) ?? NaN;
    const parsedYears = parseNumber(yearsValue) ?? NaN;
    const parsedDeposit = parseNumber(monthlyDepositValue) ?? 0;
    const err = validateCompoundInputs(parsedPrincipal, parsedRate, parsedYears, frequencyValue, parsedDeposit);
    if (err) {
      setErrorKey(err as keyof Dictionary["compound"]["errors"]);
      setResult(null);
      return;
    }
    const calc = calculateCompound(parsedPrincipal, parsedRate, parsedYears, frequencyValue, currencyValue, parsedDeposit);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["compound"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(principal, rate, years, frequency, currency, monthlyDeposit);
  };

  const handleClear = () => {
    setPrincipal("");
    setRate("");
    setYears("");
    setFrequency("yearly");
    setCurrency("PKR");
    setMonthlyDeposit("");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setPrincipal("1000");
    setRate("5");
    setYears("10");
    setFrequency("yearly");
    setCurrency("PKR");
    setMonthlyDeposit("");
    runCalculation("1000", "5", "10", "yearly", "PKR");
  };

  const copyText = ((): string => {
    if (!result) return "";
    const deposits =
      result.monthlyDeposit > 0
        ? ` Monthly deposit: ${formatMoney(result.monthlyDeposit, result.currency)} (total deposits ${formatMoney(result.totalDeposits, result.currency)}).`
        : "";
    const text =
      `Final amount: ${formatMoney(result.finalAmount, result.currency)} ` +
      `(after ${result.years} ${result.years === 1 ? "year" : "years"}, compounded ${result.frequency} at ${result.annualRate}% per year).${deposits} ` +
      `Total interest earned: ${formatMoney(result.totalInterest, result.currency)}.`;
    return text;
  })();

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="compoundPrincipal" className={labelClass}>{dict.principalLabel}</label>
            <input
              type="text" id="compoundPrincipal" name="compoundPrincipal" value={principal}
              inputMode="decimal" autoComplete="off" placeholder="1000" onChange={(e) => setPrincipal(e.target.value)}
              className={inputClass} aria-describedby="compoundPrincipalHint"
            />
            <p id="compoundPrincipalHint" className={hintClass}>{dict.principalHint}</p>
          </div>
          <div>
            <label htmlFor="compoundRate" className={labelClass}>{dict.rateLabel}</label>
            <input
              type="text" id="compoundRate" name="compoundRate" value={rate}
              inputMode="decimal" autoComplete="off" placeholder="5" onChange={(e) => setRate(e.target.value)}
              className={inputClass} aria-describedby="compoundRateHint"
            />
            <p id="compoundRateHint" className={hintClass}>{dict.rateHint}</p>
          </div>
          <div>
            <label htmlFor="compoundYears" className={labelClass}>{dict.yearsLabel}</label>
            <input
              type="text" id="compoundYears" name="compoundYears" value={years}
              inputMode="numeric" autoComplete="off" placeholder="10" onChange={(e) => setYears(e.target.value)}
              className={inputClass} aria-describedby="compoundYearsHint"
            />
            <p id="compoundYearsHint" className={hintClass}>{dict.yearsHint}</p>
          </div>
          <div>
            <label htmlFor="compoundFrequency" className={labelClass}>{dict.frequencyLabel}</label>
            <select
              id="compoundFrequency" name="compoundFrequency"
              value={frequency}
              onChange={(e) => {
                if (isCompoundingFrequency(e.target.value)) setFrequency(e.target.value);
              }}
              className={inputClass} aria-describedby="compoundFrequencyHint"
            >
              {compoundingFrequencies.map((f) => (
                <option key={f} value={f} className="bg-navy-950 text-ink">
                  {dict.frequencyOptions[f === "half-yearly" ? "halfYearly" : f]}
                </option>
              ))}
            </select>
            <p id="compoundFrequencyHint" className={hintClass}>{dict.frequencyHint}</p>
          </div>
          <div>
            <label htmlFor="compoundCurrency" className={labelClass}>{dict.currencyLabel}</label>
            <select
              id="compoundCurrency" name="compoundCurrency"
              value={currency}
              onChange={(e) => {
                if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
              }}
              className={inputClass} aria-describedby="compoundCurrencyHint"
            >
              {currencyCodes.map((code) => (
                <option key={code} value={code} className="bg-navy-950 text-ink">
                  {dict.currencyOptions[code]}
                </option>
              ))}
            </select>
            <p id="compoundCurrencyHint" className={hintClass}>{dict.currencyHint}</p>
          </div>
          <div>
            <label htmlFor="compoundDeposit" className={labelClass}>{dict.monthlyDepositLabel}</label>
            <input
              type="text" id="compoundDeposit" name="compoundDeposit" value={monthlyDeposit}
              inputMode="decimal" autoComplete="off" placeholder="0" onChange={(e) => setMonthlyDeposit(e.target.value)}
              className={inputClass} aria-describedby="compoundDepositHint"
            />
            <p id="compoundDepositHint" className={hintClass}>{dict.monthlyDepositHint}</p>
          </div>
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
            <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-1">&rarr;</span>
          </button>
          <button
            type="button" onClick={handleClear}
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
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {formatMoney(result.finalAmount, result.currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              Final amount after {result.years} {result.years === 1 ? "year" : "years"}, compounded{" "}
              {dict.frequencyOptions[result.frequency === "half-yearly" ? "halfYearly" : result.frequency]} at{" "}
              {result.annualRate}% per year.
            </p>
          </div>

          <StatGrid
            stats={[
              { value: formatMoney(result.principal, result.currency), label: dict.principalAmount },
              ...(result.monthlyDeposit > 0
                ? [{ value: formatMoney(result.totalDeposits, result.currency), label: dict.totalDepositsLabel }]
                : []),
              { value: formatMoney(result.totalInterest, result.currency), label: dict.totalInterest },
              { value: formatMoney(result.finalAmount, result.currency), label: dict.finalAmount },
            ]}
          />

          <div className="mt-6">
            <h3 className="text-lg font-extrabold">{dict.growthTitle}</h3>
            <p className="mt-1 text-[15px] text-muted">{dict.growthLead}</p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[440px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                    <th scope="col" className="px-4 py-3 font-bold">{dict.yearHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.balanceHeader}</th>
                    {result.monthlyDeposit > 0 && (
                      <th scope="col" className="px-4 py-3 font-bold">{dict.depositsHeader}</th>
                    )}
                    <th scope="col" className="px-4 py-3 font-bold">{dict.interestHeader}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.breakdown.map((row) => (
                    <tr key={row.year} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-bold tabular-nums">{row.year}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.balance, result.currency)}</td>
                      {result.monthlyDeposit > 0 && (
                        <td className="px-4 py-3 tabular-nums">{formatMoney(row.depositsMade, result.currency)}</td>
                      )}
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.interestEarned, result.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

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
