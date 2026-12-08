"use client";

import { useState } from "react";
import {
  calculateHomeLoan,
  calculateIslamicEstimate,
  calculateLoan,
  validateHomeLoanInputs,
  validateLoanInputs,
  type HomeLoanResult,
  type IslamicEstimateResult,
  type LoanRateType,
  type LoanResult,
} from "@/lib/calculators/loan";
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

interface LoanCalculatorProps {
  dict: Dictionary["loan"];
}

/**
 * Loan / EMI Calculator tool (client component).
 * All maths lives in lib/calculators/loan.ts; this component only
 * wires inputs, validation, the schedule table and clipboard to it.
 */
export default function LoanCalculator({ dict }: LoanCalculatorProps) {
  // Personal loan (the default) or Home loan — the old standalone
  // Mortgage Calculator lives here now as the Home loan mode.
  const [loanMode, setLoanMode] = useState<"personal" | "home">("personal");
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [term, setTerm] = useState("");
  const [termUnit, setTermUnit] = useState<"years" | "months">("years");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [rateType, setRateType] = useState<LoanRateType>("reducing");
  const [extraMonthly, setExtraMonthly] = useState("");
  const [extraLumpSum, setExtraLumpSum] = useState("");
  const [islamic, setIslamic] = useState(false);
  const [islamicResult, setIslamicResult] = useState<IslamicEstimateResult | null>(null);
  const [homePrice, setHomePrice] = useState("");
  const [downPayment, setDownPayment] = useState("");
  const [homeResult, setHomeResult] = useState<HomeLoanResult | null>(null);
  const [errorKey, setErrorKey] = useState<keyof Dictionary["loan"]["errors"] | null>(null);
  const [result, setResult] = useState<LoanResult | null>(null);

  const termToMonths = (termValue: string, unit: "years" | "months"): number => {
    const n = parseNumber(termValue);
    if (n === null) return NaN;
    return unit === "years" ? Math.round(n * 12) : Math.round(n);
  };

  const runCalculation = (
    amountValue: string,
    rateValue: string,
    termValue: string,
    termUnitValue: "years" | "months",
    currencyValue: CurrencyCode,
    rateTypeValue: LoanRateType = "reducing",
    extraMonthlyValue: string = "",
    extraLumpSumValue: string = "",
    islamicValue: boolean = false,
    modeValue: "personal" | "home" = "personal",
    homePriceValue: string = "",
    downPaymentValue: string = "",
  ) => {
    const parsedRate = parseNumber(rateValue) ?? NaN;
    if (modeValue === "home") {
      const parsedPrice = parseNumber(homePriceValue) ?? NaN;
      const parsedDown = parseNumber(downPaymentValue) ?? 0;
      // Home loans are always entered in years (1–40).
      const parsedYears = parseNumber(termValue) ?? NaN;
      const err = validateHomeLoanInputs(parsedPrice, parsedDown, parsedRate, parsedYears);
      if (err) {
        setErrorKey(err as keyof Dictionary["loan"]["errors"]);
        setResult(null);
        setIslamicResult(null);
        setHomeResult(null);
        return;
      }
      const calc = calculateHomeLoan(parsedPrice, parsedDown, parsedRate, parsedYears, currencyValue);
      if (!calc.ok) {
        setErrorKey(calc.error as keyof Dictionary["loan"]["errors"]);
        setResult(null);
        setIslamicResult(null);
        setHomeResult(null);
        return;
      }
      setErrorKey(null);
      setResult(null);
      setIslamicResult(null);
      setHomeResult(calc.result);
      return;
    }
    const parsedAmount = parseNumber(amountValue) ?? NaN;
    const parsedMonths = termToMonths(termValue, termUnitValue);
    const err = validateLoanInputs(parsedAmount, parsedRate, parsedMonths);
    if (err) {
      setErrorKey(err as keyof Dictionary["loan"]["errors"]);
      setResult(null);
      setIslamicResult(null);
      setHomeResult(null);
      return;
    }
    if (islamicValue) {
      const est = calculateIslamicEstimate(parsedAmount, parsedRate, parsedMonths, currencyValue);
      if (!est.ok) {
        setErrorKey(est.error as keyof Dictionary["loan"]["errors"]);
        setResult(null);
        setIslamicResult(null);
        setHomeResult(null);
        return;
      }
      setErrorKey(null);
      setResult(null);
      setIslamicResult(est.result);
      setHomeResult(null);
      return;
    }
    const calc = calculateLoan(parsedAmount, parsedRate, parsedMonths, currencyValue, {
      rateType: rateTypeValue,
      extraMonthly: parseNumber(extraMonthlyValue) ?? 0,
      extraLumpSum: parseNumber(extraLumpSumValue) ?? 0,
    });
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["loan"]["errors"]);
      setResult(null);
      setIslamicResult(null);
      setHomeResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setIslamicResult(null);
    setHomeResult(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(amount, rate, term, termUnit, currency, rateType, extraMonthly, extraLumpSum, islamic, loanMode, homePrice, downPayment);
  };

  const handleClear = () => {
    setAmount("");
    setRate("");
    setTerm("");
    setTermUnit("years");
    setCurrency("PKR");
    setRateType("reducing");
    setExtraMonthly("");
    setExtraLumpSum("");
    setIslamic(false);
    setIslamicResult(null);
    setHomePrice("");
    setDownPayment("");
    setHomeResult(null);
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setAmount("100000");
    setRate("10");
    setTerm("5");
    setTermUnit("years");
    setCurrency("PKR");
    setRateType("reducing");
    setExtraMonthly("");
    setExtraLumpSum("");
    setIslamic(false);
    setIslamicResult(null);
    setLoanMode("personal");
    setHomeResult(null);
    runCalculation("100000", "10", "5", "years", "PKR");
  };

  const handleTryHomeExample = () => {
    setLoanMode("home");
    setHomePrice("300000");
    setDownPayment("60000");
    setRate("6");
    setTerm("30");
    setTermUnit("years");
    setCurrency("PKR");
    setHomeResult(null);
    runCalculation("", "6", "30", "years", "PKR", "reducing", "", "", false, "home", "300000", "60000");
  };

  const copyText = ((): string => {
    let text = "";
    if (homeResult) {
      text =
        `Home loan: ${formatMoney(homeResult.homePrice, homeResult.currency)} home, ${formatMoney(homeResult.downPayment, homeResult.currency)} down, ` +
        `loan ${formatMoney(homeResult.loanAmount, homeResult.currency)} at ${homeResult.annualRate}% for ${homeResult.years} years. ` +
        `Monthly payment: ${formatMoney(homeResult.monthlyPayment, homeResult.currency)}. ` +
        `Total payment: ${formatMoney(homeResult.totalPayment, homeResult.currency)}. ` +
        `Total interest: ${formatMoney(homeResult.totalInterest, homeResult.currency)}.`;
    } else if (islamicResult) {
      text =
        `Islamic financing estimate (no interest): monthly payment ${formatMoney(islamicResult.monthlyPayment, islamicResult.currency)}. ` +
        `Total payment: ${formatMoney(islamicResult.totalPayment, islamicResult.currency)}. ` +
        `Total profit: ${formatMoney(islamicResult.totalProfit, islamicResult.currency)}. ${dict.islamicEstimateNote}`;
    } else if (result) {
      text =
        `Monthly EMI: ${formatMoney(result.emi, result.currency)}. ` +
        `Total payment: ${formatMoney(result.totalPayment, result.currency)}. ` +
        `Total interest: ${formatMoney(result.totalInterest, result.currency)}.` +
        (result.interestSaved > 0
          ? ` Extra payments save ${formatMoney(result.interestSaved, result.currency)} and ${result.monthsSaved} months.`
          : "");
    }
    if (!text) return "";
    return text;
  })();

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <p className="mb-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-muted">{dict.emiNote}</p>
        <div role="group" aria-label={dict.modeLabel} className="mb-4 flex flex-wrap gap-2">
          {(
            [
              { id: "personal", label: dict.modePersonal },
              { id: "home", label: dict.modeHome },
            ] as Array<{ id: "personal" | "home"; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={loanMode === m.id}
              onClick={() => {
                setLoanMode(m.id);
                if (m.id === "home") setTermUnit("years");
                setErrorKey(null);
                setResult(null);
                setIslamicResult(null);
                setHomeResult(null);
              }}
              className={
                loanMode === m.id
                  ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                  : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
              }
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {loanMode === "home" ? (
            <>
              <div>
                <label htmlFor="loanHomePrice" className={labelClass}>{dict.homePriceLabel}</label>
                <input
                  type="text" id="loanHomePrice" name="loanHomePrice" value={homePrice}
                  inputMode="decimal" placeholder="300000" onChange={(e) => setHomePrice(e.target.value)}
                  className={inputClass} aria-describedby="loanHomePriceHint" autoComplete="off"
                />
                <p id="loanHomePriceHint" className={hintClass}>{dict.homePriceHint}</p>
              </div>
              <div>
                <label htmlFor="loanDownPayment" className={labelClass}>{dict.downPaymentLabel}</label>
                <input
                  type="text" id="loanDownPayment" name="loanDownPayment" value={downPayment}
                  inputMode="decimal" placeholder="60000" onChange={(e) => setDownPayment(e.target.value)}
                  className={inputClass} aria-describedby="loanDownPaymentHint" autoComplete="off"
                />
                <p id="loanDownPaymentHint" className={hintClass}>{dict.downPaymentHint}</p>
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="loanAmount" className={labelClass}>{dict.amountLabel}</label>
              <input
                type="text" id="loanAmount" name="loanAmount" value={amount}
                inputMode="decimal" placeholder="100000" onChange={(e) => setAmount(e.target.value)}
                className={inputClass} aria-describedby="loanAmountHint" autoComplete="off"
              />
              <p id="loanAmountHint" className={hintClass}>{dict.amountHint}</p>
            </div>
          )}
          <div>
            <label htmlFor="loanRate" className={labelClass}>{dict.rateLabel}</label>
            <input
              type="text" id="loanRate" name="loanRate" value={rate}
              inputMode="decimal" placeholder="10" onChange={(e) => setRate(e.target.value)}
              className={inputClass} aria-describedby="loanRateHint" autoComplete="off"
            />
            <p id="loanRateHint" className={hintClass}>{dict.rateHint}</p>
          </div>
          <div>
            <label htmlFor="loanTerm" className={labelClass}>{loanMode === "home" ? dict.termYearsLabel : dict.termLabel}</label>
            <input
              type="text" id="loanTerm" name="loanTerm" value={term}
              inputMode="numeric" placeholder="5" onChange={(e) => setTerm(e.target.value)}
              className={inputClass} aria-describedby="loanTermHint" autoComplete="off"
            />
            <p id="loanTermHint" className={hintClass}>{loanMode === "home" ? dict.termYearsHint : dict.termHint}</p>
            {loanMode === "personal" && (
              <div role="group" aria-label={dict.termUnitLabel} className="mt-2 flex gap-2">
                {(["years", "months"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={termUnit === u}
                    onClick={() => setTermUnit(u)}
                    className={
                      termUnit === u
                        ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-brand/40"
                        : "rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-lavender-soft transition hover:bg-white/10"
                    }
                  >
                    {u === "years" ? dict.termUnitYears : dict.termUnitMonths}
                  </button>
                ))}
              </div>
            )}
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
          {loanMode === "personal" && (
            <>
              <div>
                <span className={labelClass}>{dict.rateTypeLabel}</span>
                <div role="group" aria-label={dict.rateTypeLabel} className="flex gap-2">
                  {(["reducing", "flat"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={rateType === t}
                      disabled={islamic}
                      onClick={() => setRateType(t)}
                      className={
                        rateType === t
                          ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-lg shadow-brand/40"
                          : "rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40"
                      }
                    >
                      {t === "reducing" ? dict.rateTypeReducing : dict.rateTypeFlat}
                    </button>
                  ))}
                </div>
                <p className={hintClass}>{dict.rateTypeHint}</p>
              </div>
              <div>
                <label htmlFor="loanExtraMonthly" className={labelClass}>{dict.extraMonthlyLabel}</label>
                <input
                  type="text" id="loanExtraMonthly" name="loanExtraMonthly" value={extraMonthly}
                  inputMode="decimal" placeholder="0" onChange={(e) => setExtraMonthly(e.target.value)}
                  className={inputClass} aria-describedby="loanExtraMonthlyHint" autoComplete="off"
                  disabled={islamic}
                />
                <p id="loanExtraMonthlyHint" className={hintClass}>{dict.extraMonthlyHint}</p>
              </div>
              <div>
                <label htmlFor="loanExtraLumpSum" className={labelClass}>{dict.extraLumpSumLabel}</label>
                <input
                  type="text" id="loanExtraLumpSum" name="loanExtraLumpSum" value={extraLumpSum}
                  inputMode="decimal" placeholder="0" onChange={(e) => setExtraLumpSum(e.target.value)}
                  className={inputClass} aria-describedby="loanExtraLumpSumHint" autoComplete="off"
                  disabled={islamic}
                />
                <p id="loanExtraLumpSumHint" className={hintClass}>{dict.extraLumpSumHint}</p>
              </div>
            </>
          )}
        </div>

        {loanMode === "personal" && (
          <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3.5">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={islamic}
                onChange={(e) => {
                  setIslamic(e.target.checked);
                  setResult(null);
                  setIslamicResult(null);
                }}
                className="mt-1 h-5 w-5 shrink-0 accent-emerald-500"
              />
              <span>
                <span className="block text-sm font-extrabold text-emerald-100">{dict.islamicLabel}</span>
                <span className="mt-1 block text-[13px] text-muted">{dict.islamicHint}</span>
              </span>
            </label>
          </div>
        )}

        {errorKey && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
            {dict.errors[errorKey]}
          </p>
        )}

        <p className="mt-5 text-sm text-muted">
          {dict.tryExample}{" "}
          {loanMode === "home" ? (
            <button type="button" onClick={handleTryHomeExample} className="font-bold text-lavender hover:underline">
              {dict.tryHomeButton}
            </button>
          ) : (
            <button type="button" onClick={handleTryExample} className="font-bold text-lavender hover:underline">
              {dict.tryButton}
            </button>
          )}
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

      {homeResult && (
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel} — {dict.modeHome}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {formatMoney(homeResult.monthlyPayment, homeResult.currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.monthlyEmi}</p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(homeResult.loanAmount, homeResult.currency), label: dict.loanAmountLabel },
              { value: formatMoney(homeResult.totalInterest, homeResult.currency), label: dict.totalInterest },
              { value: formatMoney(homeResult.totalPayment, homeResult.currency), label: dict.totalPayment },
            ]}
          />
          <p className="mt-4 text-[13px] text-muted-2">{dict.homeLoanNote}</p>
          <div className="mt-6">
            <h3 className="text-lg font-extrabold">{dict.comparisonTitle}</h3>
            <p className="mt-1 text-[15px] text-muted">{dict.comparisonLead}</p>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[440px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                    <th scope="col" className="px-4 py-3 font-bold">{dict.termYearsLabel}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.monthlyEmi}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.totalInterest}</th>
                    <th scope="col" className="px-4 py-3 font-bold">{dict.totalPayment}</th>
                  </tr>
                </thead>
                <tbody>
                  {homeResult.comparison.map((row) => (
                    <tr key={row.termYears} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3 font-bold tabular-nums">{row.termYears}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.monthlyPayment, homeResult.currency)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.totalInterest, homeResult.currency)}</td>
                      <td className="px-4 py-3 tabular-nums">{formatMoney(row.totalPayment, homeResult.currency)}</td>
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

      {islamicResult && (
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-emerald-400/40 bg-gradient-to-br from-emerald-600/25 via-teal-600/10 to-emerald-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-200">{dict.resultLabel} — {dict.islamicLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {formatMoney(islamicResult.monthlyPayment, islamicResult.currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.islamicMonthlyLabel}</p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(islamicResult.principal, islamicResult.currency), label: dict.principalLabel },
              { value: formatMoney(islamicResult.totalProfit, islamicResult.currency), label: dict.totalProfitLabel },
              { value: formatMoney(islamicResult.totalPayment, islamicResult.currency), label: dict.totalPayment },
            ]}
          />
          <p className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100">
            {dict.islamicEstimateNote}
          </p>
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
              ...(result.interestSaved > 0
                ? [
                    { value: formatMoney(result.interestSaved, result.currency), label: dict.interestSavedLabel },
                    { value: `${result.monthsSaved} ${dict.monthsLabel}`, label: dict.monthsSavedLabel },
                    { value: `${result.payoffMonths} ${dict.monthsLabel}`, label: dict.payoffLabel },
                  ]
                : []),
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
