"use client";

import { useState } from "react";
import { calculateVat, type VatDirection, type VatResult } from "@/lib/calculators/vat";
import { currencyCodes, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface VatCalculatorProps {
  dict: Dictionary["vat"];
}

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

/**
 * VAT / GST Calculator tool (client component).
 * All maths lives in lib/calculators/vat.ts; this component only
 * wires inputs, validation and clipboard to it. The user enters
 * the rate — the calculator never assumes one.
 */
export default function VatCalculator({ dict }: VatCalculatorProps) {
  const [direction, setDirection] = useState<VatDirection>("add");
  const [price, setPrice] = useState("");
  const [rate, setRate] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["vat"]["errors"] | null>(null);
  const [result, setResult] = useState<VatResult | null>(null);

  const runCalculation = (dir: VatDirection, priceValue: string, rateValue: string) => {
    const p = parseNumber(priceValue) ?? NaN;
    const r = parseNumber(rateValue) ?? NaN;
    const calc = calculateVat(p, r, dir);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["vat"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(direction, price, rate);
  };

  const handleClear = () => {
    setPrice("");
    setRate("");
    setCurrency("PKR");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setDirection("add");
    setPrice("1000");
    setRate("18");
    setCurrency("PKR");
    runCalculation("add", "1000", "18");
  };

  const copyText = ((): string => {
    if (!result) return "";
    const text =
      result.direction === "add"
        ? `Price ${formatMoney(result.netPrice, currency)} + ${result.rate}% VAT/GST (${formatMoney(result.taxAmount, currency)}) = ${formatMoney(result.grossPrice, currency)}.`
        : `Price ${formatMoney(result.grossPrice, currency)} includes ${result.rate}% VAT/GST (${formatMoney(result.taxAmount, currency)}); price without tax is ${formatMoney(result.netPrice, currency)}.`;
    return text;
  })();

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div role="group" aria-label={dict.directionLabel} className="flex flex-wrap gap-2">
          {(
            [
              { id: "add", label: dict.directionAdd },
              { id: "extract", label: dict.directionExtract },
            ] as Array<{ id: VatDirection; label: string }>
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={direction === d.id}
              onClick={() => {
                setDirection(d.id);
                setErrorKey(null);
                setResult(null);
              }}
              className={
                direction === d.id
                  ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                  : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
              }
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="vatPrice" className={labelClass}>{dict.priceLabel}</label>
            <input
              type="text" id="vatPrice" value={price} inputMode="decimal" autoComplete="off"
              onChange={(e) => setPrice(e.target.value)} placeholder="1000" className={inputClass}
              aria-describedby="vatPriceHint"
            />
            <p id="vatPriceHint" className={hintClass}>{dict.priceHint}</p>
          </div>
          <div>
            <label htmlFor="vatRate" className={labelClass}>{dict.rateLabel}</label>
            <input
              type="text" id="vatRate" value={rate} inputMode="decimal" autoComplete="off"
              onChange={(e) => setRate(e.target.value)} placeholder="18" className={inputClass}
              aria-describedby="vatRateHint"
            />
            <p id="vatRateHint" className={hintClass}>{dict.rateHint}</p>
          </div>
          <div>
            <label htmlFor="vatCurrency" className={labelClass}>{dict.currencyLabel}</label>
            <select
              id="vatCurrency" value={currency}
              onChange={(e) => {
                if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
              }}
              className={inputClass}
            >
              {currencyCodes.map((code) => (
                <option key={code} value={code} className="bg-navy-950 text-ink">
                  {dict.currencyOptions[code]}
                </option>
              ))}
            </select>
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
              {formatMoney(result.direction === "add" ? result.grossPrice : result.netPrice, currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {result.direction === "add" ? dict.grossLabel : dict.netLabel} · {result.rate}% VAT / GST
            </p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(result.netPrice, currency), label: dict.netLabel },
              { value: formatMoney(result.taxAmount, currency), label: dict.taxLabel },
              { value: formatMoney(result.grossPrice, currency), label: dict.grossLabel },
            ]}
          />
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
