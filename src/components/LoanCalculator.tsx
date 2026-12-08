"use client";

import { useState } from "react";
import {
  calculateLoan,
  currencyCodes,
  formatMoney,
  isCurrencyCode,
  validateLoanInputs,
  type CurrencyCode,
  type LoanResult,
} from "@/lib/calculators/loan";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

interface LoanCalculatorProps {
  dict: Dictionary["loan"];
}

/**
 * Loan / EMI Calculator tool (client component).
 * All maths lives in lib/calculators/loan.ts; this component only
 * wires inputs, validation, the schedule table and clipboard to it.
 */
export default function LoanCalculator({ dict }: LoanCalculatorProps) {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["loan"]["errors"] | null>(null);
  const [result, setResult] = useState<LoanResult | null>(null);
  const [copied, setCopied] = useState(false);

  const runCalculation = (amountValue: string, rateValue: string, termValue: string, currencyValue: CurrencyCode) => {
    const parsedAmount = Number(amountValue);
    const parsedRate = Number(rateValue);
    const parsedTerm = Number(termValue);
    const err = validateLoanInputs(parsedAmount, parsedRate, parsedTerm);
    if (err) {
      setErrorKey(err as keyof Dictionary["loan"]["errors"]);
      setResult(null);
      return;
    }
    const calc = calculateLoan(parsedAmount, parsedRate, parsedTerm, currencyValue);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["loan"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(amount, rate, term, currency);
  };

  const handleClear = () => {
    setAmount("");
    setRate("");
    setTerm("");
    setCurrency("USD");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setAmount("100000");
    setRate("10");
    setTerm("5");
    setCurrency("PKR");
    runCalculation("100000", "10", "5", "PKR");
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `Monthly EMI: ${formatMoney(result.emi, result.currency)}. ` +
      `Total payment: ${formatMoney(result.totalPayment, result.currency)}. ` +
      `Total interest: ${formatMoney(result.totalInterest, result.currency)}.`;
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
          <div>
            <label htmlFor="loanAmount" className={labelClass}>{dict.amountLabel}</label>
            <input
              type="number" id="loanAmount" name="loanAmount" value={amount} min="0" step="any"
              inputMode="decimal" placeholder="100000" onChange={(e) => setAmount(e.target.value)}
              className={inputClass} aria-describedby="loanAmountHint"
            />
            <p id="loanAmountHint" className={hintClass}>{dict.amountHint}</p>
          </div>
          <div>
            <label htmlFor="loanRate" className={labelClass}>{dict.rateLabel}</label>
            <input
              type="number" id="loanRate" name="loanRate" value={rate} min="0" max="60" step="any"
              inputMode="decimal" placeholder="10" onChange={(e) => setRate(e.target.value)}
              className={inputClass} aria-describedby="loanRateHint"
            />
            <p id="loanRateHint" className={hintClass}>{dict.rateHint}</p>
          </div>
          <div>
            <label htmlFor="loanTerm" className={labelClass}>{dict.termLabel}</label>
            <input
              type="number" id="loanTerm" name="loanTerm" value={term} min="1" max="30" step="1"
              inputMode="numeric" placeholder="5" onChange={(e) => setTerm(e.target.value)}
              className={inputClass} aria-describedby="loanTermHint"
            />
            <p id="loanTermHint" className={hintClass}>{dict.termHint}</p>
          </div>
          <div>
            <label htmlFor="loanCurrency" className={labelClass}>{dict.currencyLabel}</label>
            <select
              id="loanCurrency" name="loanCurrency"
              value={currency}
              onChange={(e) => {
                if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
              }}
              className={inputClass} aria-describedby="loanCurrencyHint"
            >
              {currencyCodes.map((code) => (
                <option key={code} value={code} className="bg-navy-950 text-ink">
                  {dict.currencyOptions[code]}
                </option>
              ))}
            </select>
            <p id="loanCurrencyHint" className={hintClass}>{dict.currencyHint}</p>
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
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {formatMoney(result.emi, result.currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.monthlyEmi}</p>
          </div>

          <StatGrid
            stats={[
              { value: formatMoney(result.principal, result.currency), label: dict.principalLabel },
              { value: formatMoney(result.totalInterest, result.currency), label: dict.totalInterest },
              { value: formatMoney(result.totalPayment, result.currency), label: dict.totalPayment },
            ]}
          />

          <div className="mt-6">
            <h3 className="text-lg font-extrabold">{dict.scheduleTitle}</h3>
            <p className="mt-1 text-[15px] text-muted">{dict.scheduleLead}</p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[520px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                    <th scope="col" className="px-4 py-3 font-bold">{dict.yearHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.interestHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.principalHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.balanceHeader}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map((row) => (
                    <tr key={row.year} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-bold tabular-nums">{row.year}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.interestPaid, result.currency)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.principalPaid, result.currency)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.remainingBalance, result.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button" onClick={handleCopy}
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
