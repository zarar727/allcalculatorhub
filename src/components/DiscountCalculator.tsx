"use client";

import { useState } from "react";
import {
  calculateDiscount,
  type DiscountMode,
  type DiscountResult,
  type VatMode,
} from "@/lib/calculators/discount";
import { currencyCodes, formatMoney as formatMoneyWithCurrency, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface DiscountCalculatorProps {
  dict: Dictionary["discount"];
}

/**
 * Discount Calculator tool (client component).
 * All maths lives in lib/calculators/discount.ts; this component
 * only wires inputs, the forward/reverse mode switch, validation
 * and clipboard. Prices are shown in the currency the user picks
 * (default Rs.). Results are shown statically (no count-up
 * animation).
 */

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

export default function DiscountCalculator({ dict }: DiscountCalculatorProps) {
  const [mode, setMode] = useState<DiscountMode>("discount");
  const [price, setPrice] = useState("");
  const [percent, setPercent] = useState("");
  const [secondPercent, setSecondPercent] = useState("");
  const [vatMode, setVatMode] = useState<VatMode>("none");
  const [vatRate, setVatRate] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["discount"]["errors"] | null>(null);
  const [result, setResult] = useState<DiscountResult | null>(null);

  const runCalculation = (
    m: DiscountMode,
    p: string,
    d: string,
    second: string = "",
    vat: VatMode = "none",
    vatRateValue: string = "",
  ) => {
    const calc = calculateDiscount(m, p, d, { secondPercent: second, vatMode: vat, vatRate: vatRateValue });
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["discount"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(mode, price, percent, secondPercent, vatMode, vatRate);
  };

  const handleModeChange = (m: DiscountMode) => {
    setMode(m);
    setPrice("");
    setPercent("");
    setSecondPercent("");
    setErrorKey(null);
    setResult(null);
  };

  const handleClear = () => {
    setPrice("");
    setPercent("");
    setSecondPercent("");
    setVatMode("none");
    setVatRate("");
    setCurrency("PKR");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setMode("discount");
    setPrice("2000");
    setPercent("25");
    setSecondPercent("");
    setVatMode("none");
    setVatRate("");
    setCurrency("PKR");
    runCalculation("discount", "2000", "25");
  };

  const copyText = ((): string => {
    if (!result) return "";
    const second =
      result.secondDiscountPercent > 0
        ? ` Second discount ${result.secondDiscountPercent}%: you save another ${formatMoneyWithCurrency(result.secondAmountSaved, currency)}.`
        : "";
    const vat =
      result.vatMode !== "none"
        ? result.vatMode === "add"
          ? ` VAT/GST ${result.vatRate}% added: ${formatMoneyWithCurrency(result.vatAmount, currency)} — you pay ${formatMoneyWithCurrency(result.priceWithVat, currency)} in total.`
          : ` VAT/GST ${result.vatRate}% removed: ${formatMoneyWithCurrency(result.vatAmount, currency)} of the price is tax — price without tax ${formatMoneyWithCurrency(result.priceWithVat, currency)}.`
        : "";
    const text =
      mode === "discount"
        ? `Original price ${formatMoneyWithCurrency(result.originalPrice, currency)}, ${result.discountPercent}% off: you save ${formatMoneyWithCurrency(result.amountSaved, currency)} and pay ${formatMoneyWithCurrency(result.finalPrice, currency)}.${second}${vat}`
        : `Sale price ${formatMoneyWithCurrency(result.finalPrice, currency)} after ${result.discountPercent}% off: original price ${formatMoneyWithCurrency(result.originalPrice, currency)}, you save ${formatMoneyWithCurrency(result.amountSaved, currency)}.${second}${vat}`;
    return text;
  })();

  const priceLabel = mode === "discount" ? dict.priceLabel : dict.finalPriceLabel;
  const priceHint = mode === "discount" ? dict.priceHint : dict.finalPriceHint;
  // In discount mode the headline is what you actually pay — after
  // discounts and after VAT is added (or with VAT removed). In
  // reverse mode the headline is the original price.
  const headline = result
    ? mode === "discount"
      ? result.vatMode === "none"
        ? result.finalPrice
        : result.priceWithVat
      : result.originalPrice
    : 0;

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div role="group" aria-label={dict.modeLabel} className="flex flex-wrap gap-2">
          {(
            [
              { id: "discount", label: dict.modeDiscount },
              { id: "reverse", label: dict.modeReverse },
            ] as Array<{ id: DiscountMode; label: string }>
          ).map((m) => (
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
            <label htmlFor="disc-price" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {priceLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="disc-price"
              name="disc-price"
              autoComplete="off"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{priceHint}</p>
          </div>
          <div>
            <label htmlFor="disc-percent" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.percentLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="disc-percent"
              name="disc-percent"
              autoComplete="off"
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.percentHint}</p>
          </div>
          <div>
            <label htmlFor="disc-currency" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.currencyLabel}
            </label>
            <select
              id="disc-currency"
              name="disc-currency"
              value={currency}
              onChange={(e) => {
                if (isCurrencyCode(e.target.value)) setCurrency(e.target.value);
              }}
              className={inputClass}
              aria-describedby="disc-currency-hint"
            >
              {currencyCodes.map((code) => (
                <option key={code} value={code} className="bg-navy-950 text-ink">
                  {dict.currencyOptions[code]}
                </option>
              ))}
            </select>
            <p id="disc-currency-hint" className="mt-1.5 text-[13px] text-muted-2">{dict.currencyHint}</p>
          </div>
          <div>
            <label htmlFor="disc-second-percent" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.secondPercentLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="disc-second-percent"
              name="disc-second-percent"
              autoComplete="off"
              value={secondPercent}
              onChange={(e) => setSecondPercent(e.target.value)}
              placeholder="0"
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{dict.secondPercentHint}</p>
          </div>
        </div>

        <div className="mt-4">
          <span id="disc-vat-label" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.vatLabel}
          </span>
          <div role="group" aria-labelledby="disc-vat-label" className="flex flex-wrap gap-2">
            {(
              [
                { id: "none", label: dict.vatNone },
                { id: "add", label: dict.vatAdd },
                { id: "remove", label: dict.vatRemove },
              ] as Array<{ id: VatMode; label: string }>
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={vatMode === v.id}
                onClick={() => setVatMode(v.id)}
                className={
                  vatMode === v.id
                    ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                    : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
                }
              >
                {v.label}
              </button>
            ))}
          </div>
          {vatMode !== "none" && (
            <div className="mt-3 max-w-xs">
              <label htmlFor="disc-vat-rate" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {dict.vatRateLabel}
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="disc-vat-rate"
                name="disc-vat-rate"
                autoComplete="off"
                value={vatRate}
                onChange={(e) => setVatRate(e.target.value)}
                placeholder="18"
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.vatRateHint}</p>
            </div>
          )}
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
              <span className="tabular-nums">{formatMoneyWithCurrency(headline, currency)}</span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {mode === "discount" ? dict.finalLabel : dict.originalLabel}:{" "}
              <strong className="text-ink">{formatMoneyWithCurrency(headline, currency)}</strong>
              {" · "}
              {dict.savedLabel}: <strong className="text-ink">{formatMoneyWithCurrency(result.amountSaved, currency)}</strong>
            </p>
          </div>

          <StatGrid
            stats={[
              { value: formatMoneyWithCurrency(result.amountSaved, currency), label: dict.savedLabel },
              ...(result.secondDiscountPercent > 0
                ? [{ value: formatMoneyWithCurrency(result.secondAmountSaved, currency), label: dict.secondSavedLabel }]
                : []),
              { value: formatMoneyWithCurrency(result.finalPrice, currency), label: dict.finalLabel },
              { value: formatMoneyWithCurrency(result.originalPrice, currency), label: dict.originalLabel },
              ...(result.vatMode !== "none"
                ? [
                    { value: formatMoneyWithCurrency(result.vatAmount, currency), label: dict.vatAmountLabel },
                    {
                      value: formatMoneyWithCurrency(result.priceWithVat, currency),
                      label: result.vatMode === "add" ? dict.priceWithVatLabel : dict.priceWithoutVatLabel,
                    },
                  ]
                : []),
              { value: `${result.discountPercent}%`, label: dict.percentLabel },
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
