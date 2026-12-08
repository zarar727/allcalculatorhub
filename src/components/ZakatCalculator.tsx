"use client";

import { useState } from "react";
import { calculateZakat, type ZakatInputs, type ZakatResult } from "@/lib/calculators/zakat";
import { currencyCodes, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface ZakatCalculatorProps {
  dict: Dictionary["zakat"];
}

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

/**
 * Zakat Calculator tool (client component).
 * All maths lives in lib/calculators/zakat.ts; this component only
 * wires inputs, validation and clipboard to it. The rule is stated
 * plainly in the UI: 2.5% of zakatable wealth when wealth reaches
 * the nisab the user enters.
 */
export default function ZakatCalculator({ dict }: ZakatCalculatorProps) {
  const [cash, setCash] = useState("");
  const [bank, setBank] = useState("");
  const [gold, setGold] = useState("");
  const [silver, setSilver] = useState("");
  const [investments, setInvestments] = useState("");
  const [business, setBusiness] = useState("");
  const [owedToYou, setOwedToYou] = useState("");
  const [debts, setDebts] = useState("");
  const [nisab, setNisab] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["zakat"]["errors"] | null>(null);
  const [result, setResult] = useState<ZakatResult | null>(null);

  const fields: Array<{ id: string; label: string; value: string; set: (v: string) => void }> = [
    { id: "cash", label: dict.cashLabel, value: cash, set: setCash },
    { id: "bank", label: dict.bankLabel, value: bank, set: setBank },
    { id: "gold", label: dict.goldLabel, value: gold, set: setGold },
    { id: "silver", label: dict.silverLabel, value: silver, set: setSilver },
    { id: "investments", label: dict.investmentsLabel, value: investments, set: setInvestments },
    { id: "business", label: dict.businessLabel, value: business, set: setBusiness },
    { id: "owedToYou", label: dict.owedToYouLabel, value: owedToYou, set: setOwedToYou },
    { id: "debts", label: dict.debtsLabel, value: debts, set: setDebts },
  ];

  const readInputs = (): ZakatInputs => ({
    cash: parseNumber(cash) ?? NaN,
    bankSavings: parseNumber(bank) ?? NaN,
    goldValue: parseNumber(gold) ?? NaN,
    silverValue: parseNumber(silver) ?? NaN,
    investments: parseNumber(investments) ?? NaN,
    businessGoods: parseNumber(business) ?? NaN,
    moneyOwedToYou: parseNumber(owedToYou) ?? NaN,
    debtsYouOwe: parseNumber(debts) ?? NaN,
    nisab: parseNumber(nisab) ?? NaN,
  });

  const runCalculation = (inputs: ZakatInputs) => {
    // Empty boxes count as 0 — an ordinary person should not have
    // to type 0 eight times. Only the nisab must be entered.
    const filled: ZakatInputs = {
      cash: Number.isFinite(inputs.cash) ? inputs.cash : 0,
      bankSavings: Number.isFinite(inputs.bankSavings) ? inputs.bankSavings : 0,
      goldValue: Number.isFinite(inputs.goldValue) ? inputs.goldValue : 0,
      silverValue: Number.isFinite(inputs.silverValue) ? inputs.silverValue : 0,
      investments: Number.isFinite(inputs.investments) ? inputs.investments : 0,
      businessGoods: Number.isFinite(inputs.businessGoods) ? inputs.businessGoods : 0,
      moneyOwedToYou: Number.isFinite(inputs.moneyOwedToYou) ? inputs.moneyOwedToYou : 0,
      debtsYouOwe: Number.isFinite(inputs.debtsYouOwe) ? inputs.debtsYouOwe : 0,
      nisab: inputs.nisab,
    };
    const calc = calculateZakat(filled);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["zakat"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(readInputs());
  };

  const handleClear = () => {
    setCash("");
    setBank("");
    setGold("");
    setSilver("");
    setInvestments("");
    setBusiness("");
    setOwedToYou("");
    setDebts("");
    setNisab("");
    setCurrency("PKR");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setCash("400000");
    setBank("300000");
    setGold("200000");
    setSilver("");
    setInvestments("100000");
    setBusiness("");
    setOwedToYou("");
    setDebts("");
    setNisab("500000");
    setCurrency("PKR");
    runCalculation({
      cash: 400000,
      bankSavings: 300000,
      goldValue: 200000,
      silverValue: 0,
      investments: 100000,
      businessGoods: 0,
      moneyOwedToYou: 0,
      debtsYouOwe: 0,
      nisab: 500000,
    });
  };

  const copyText = ((): string => {
    if (!result) return "";
    const text =
      `My zakatable wealth is ${formatMoney(result.wealth, currency)} and the nisab is ${formatMoney(result.nisab, currency)}. ` +
      (result.reachedNisab
        ? `My wealth reaches the nisab, so my Zakat is ${formatMoney(result.zakat, currency)} (2.5%).`
        : "My wealth is below the nisab, so no Zakat is due.");
    return text;
  })();

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.id}>
              <label htmlFor={`zakat-${f.id}`} className={labelClass}>{f.label}</label>
              <input
                type="text"
                id={`zakat-${f.id}`}
                inputMode="decimal"
                autoComplete="off"
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                placeholder="0"
                className={inputClass}
              />
              <p className={hintClass}>{dict.amountHint}</p>
            </div>
          ))}
          <div>
            <label htmlFor="zakat-nisab" className={labelClass}>{dict.nisabLabel}</label>
            <input
              type="text"
              id="zakat-nisab"
              inputMode="decimal"
              autoComplete="off"
              value={nisab}
              onChange={(e) => setNisab(e.target.value)}
              placeholder="500000"
              className={inputClass}
              aria-describedby="zakat-nisab-hint"
            />
            <p id="zakat-nisab-hint" className={hintClass}>{dict.nisabHint}</p>
          </div>
          <div>
            <label htmlFor="zakat-currency" className={labelClass}>{dict.currencyLabel}</label>
            <select
              id="zakat-currency"
              value={currency}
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
            <p className={hintClass}>{dict.currencyHint}</p>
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
              {formatMoney(result.zakat, currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {result.reachedNisab ? dict.reachedNisab : dict.belowNisab}
            </p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(result.wealth, currency), label: dict.wealthLabel },
              { value: formatMoney(result.nisab, currency), label: dict.nisabResultLabel },
              { value: `${result.rate}%`, label: dict.zakatLabel },
            ]}
          />
          <p className="mt-4 text-[13px] text-muted-2">{dict.notReligiousRuling}</p>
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
