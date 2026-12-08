"use client";

import { useState } from "react";
import {
  calculateMortgage,
  formatMoney,
  validateMortgageInputs,
  type MortgageResult,
} from "@/lib/calculators/mortgage";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

const termOptions = [10, 15, 20, 25, 30, 40];

interface MortgageCalculatorProps {
  dict: Dictionary["mortgage"];
}

/**
 * Mortgage Calculator tool (client component).
 * All maths lives in lib/calculators/mortgage.ts; this component
 * only wires inputs, validation, the 15-vs-30-year comparison
 * table and clipboard to it. Principal and interest only — no
 * tax or insurance is included or estimated. Amounts are shown
 * in US dollars, matching the worked example.
 */
export default function MortgageCalculator({ dict }: MortgageCalculatorProps) {
  const [price, setPrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("30");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["mortgage"]["errors"] | null>(null);
  const [result, setResult] = useState<MortgageResult | null>(null);
  const [copied, setCopied] = useState(false);

  const runCalculation = (priceValue: string, downValue: string, rateValue: string, termValue: string) => {
    const parsedPrice = Number(priceValue);
    const parsedDown = Number(downValue);
    const parsedRate = Number(rateValue);
    const parsedTerm = Number(termValue);
    const err = validateMortgageInputs(parsedPrice, parsedDown, parsedRate, parsedTerm);
    if (err) {
      setErrorKey(err as keyof Dictionary["mortgage"]["errors"]);
      setResult(null);
      return;
    }
    const calc = calculateMortgage(parsedPrice, parsedDown, parsedRate, parsedTerm);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["mortgage"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(price, downPayment, rate, term);
  };

  const handleClear = () => {
    setPrice("");
    setDownPayment("");
    setRate("");
    setTerm("30");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setPrice("300000");
    setDownPayment("60000");
    setRate("6");
    setTerm("30");
    runCalculation("300000", "60000", "6", "30");
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `Monthly payment (principal and interest): ${formatMoney(result.monthlyPayment, "USD")}. ` +
      `Loan amount: ${formatMoney(result.loanAmount, "USD")}. ` +
      `Total interest: ${formatMoney(result.totalInterest, "USD")}.`;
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
            <label htmlFor="mortgagePrice" className={labelClass}>{dict.priceLabel}</label>
            <input
              type="number" id="mortgagePrice" name="mortgagePrice" value={price} min="0" step="any"
              inputMode="decimal" placeholder="300000" onChange={(e) => setPrice(e.target.value)}
              className={inputClass} aria-describedby="mortgagePriceHint"
            />
            <p id="mortgagePriceHint" className={hintClass}>{dict.priceHint}</p>
          </div>
          <div>
            <label htmlFor="mortgageDown" className={labelClass}>{dict.downPaymentLabel}</label>
            <input
              type="number" id="mortgageDown" name="mortgageDown" value={downPayment} min="0" step="any"
              inputMode="decimal" placeholder="60000" onChange={(e) => setDownPayment(e.target.value)}
              className={inputClass} aria-describedby="mortgageDownHint"
            />
            <p id="mortgageDownHint" className={hintClass}>{dict.downPaymentHint}</p>
          </div>
          <div>
            <label htmlFor="mortgageRate" className={labelClass}>{dict.rateLabel}</label>
            <input
              type="number" id="mortgageRate" name="mortgageRate" value={rate} min="0" max="30" step="any"
              inputMode="decimal" placeholder="6" onChange={(e) => setRate(e.target.value)}
              className={inputClass} aria-describedby="mortgageRateHint"
            />
            <p id="mortgageRateHint" className={hintClass}>{dict.rateHint}</p>
          </div>
          <div>
            <label htmlFor="mortgageTerm" className={labelClass}>{dict.termLabel}</label>
            <select
              id="mortgageTerm" name="mortgageTerm" value={term}
              onChange={(e) => setTerm(e.target.value)}
              className={inputClass} aria-describedby="mortgageTermHint"
            >
              {termOptions.map((t) => (
                <option key={t} value={String(t)} className="bg-navy-950 text-ink">
                  {t} {dict.termYears}
                </option>
              ))}
            </select>
            <p id="mortgageTermHint" className={hintClass}>{dict.termHint}</p>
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
              {formatMoney(result.monthlyPayment, "USD")}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.monthlyPayment}</p>
            <p className="mt-2 text-[13.5px] text-muted">{dict.piNote}</p>
          </div>

          <StatGrid
            stats={[
              { value: formatMoney(result.loanAmount, "USD"), label: dict.loanAmountLabel },
              { value: formatMoney(result.totalInterest, "USD"), label: dict.totalInterest },
              { value: formatMoney(result.totalPayment, "USD"), label: dict.totalPayment },
            ]}
          />

          <div className="mt-6">
            <h3 className="text-lg font-extrabold">{dict.comparisonTitle}</h3>
            <p className="mt-1 text-[15px] text-muted">{dict.comparisonLead}</p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[520px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                    <th scope="col" className="px-4 py-3 font-bold">{dict.termHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.monthlyHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.totalInterestHeader}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.totalPaymentHeader}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.comparison.map((row) => (
                    <tr key={row.termYears} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-bold tabular-nums">{row.termYears} {dict.termYears}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.monthlyPayment, "USD")}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.totalInterest, "USD")}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.totalPayment, "USD")}</td>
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
