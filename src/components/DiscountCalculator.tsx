"use client";

import { useState } from "react";
import {
  calculateDiscount,
  formatMoney,
  type DiscountMode,
  type DiscountResult,
} from "@/lib/calculators/discount";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

interface DiscountCalculatorProps {
  dict: Dictionary["discount"];
}

/**
 * Discount Calculator tool (client component).
 * All maths lives in lib/calculators/discount.ts; this component
 * only wires inputs, the forward/reverse mode switch, validation
 * and clipboard. Prices are currency-neutral: results are in
 * whatever currency the user typed. Results are shown statically
 * (no count-up animation).
 */

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

export default function DiscountCalculator({ dict }: DiscountCalculatorProps) {
  const [mode, setMode] = useState<DiscountMode>("discount");
  const [price, setPrice] = useState("");
  const [percent, setPercent] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["discount"]["errors"] | null>(null);
  const [result, setResult] = useState<DiscountResult | null>(null);
  const [copied, setCopied] = useState(false);

  const runCalculation = (m: DiscountMode, p: string, d: string) => {
    const calc = calculateDiscount(m, p, d);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["discount"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(mode, price, percent);
  };

  const handleModeChange = (m: DiscountMode) => {
    setMode(m);
    setPrice("");
    setPercent("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleClear = () => {
    setPrice("");
    setPercent("");
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    setMode("discount");
    setPrice("2000");
    setPercent("25");
    runCalculation("discount", "2000", "25");
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      mode === "discount"
        ? `Original price ${formatMoney(result.originalPrice)}, ${result.discountPercent}% off: you save ${formatMoney(result.amountSaved)} and pay ${formatMoney(result.finalPrice)}.`
        : `Sale price ${formatMoney(result.finalPrice)} after ${result.discountPercent}% off: original price ${formatMoney(result.originalPrice)}, you save ${formatMoney(result.amountSaved)}.`;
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

  const priceLabel = mode === "discount" ? dict.priceLabel : dict.finalPriceLabel;
  const priceHint = mode === "discount" ? dict.priceHint : dict.finalPriceHint;
  const headline = result ? (mode === "discount" ? result.finalPrice : result.originalPrice) : 0;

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

      {result && (
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
              <span className="tabular-nums">{formatMoney(headline)}</span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {mode === "discount" ? dict.finalLabel : dict.originalLabel}:{" "}
              <strong className="text-ink">{formatMoney(headline)}</strong>
              {" · "}
              {dict.savedLabel}: <strong className="text-ink">{formatMoney(result.amountSaved)}</strong>
            </p>
          </div>

          <StatGrid
            stats={[
              { value: formatMoney(result.amountSaved), label: dict.savedLabel },
              { value: formatMoney(result.finalPrice), label: dict.finalLabel },
              { value: formatMoney(result.originalPrice), label: dict.originalLabel },
              { value: `${result.discountPercent}%`, label: dict.percentLabel },
            ]}
          />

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
