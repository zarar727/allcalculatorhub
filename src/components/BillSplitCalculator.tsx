"use client";

import { useState } from "react";
import { calculateBillSplit, type BillSplitResult } from "@/lib/calculators/bill";
import { currencyCodes, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface BillSplitCalculatorProps {
  dict: Dictionary["bill"];
}

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

/**
 * Bill Split Calculator tool (client component).
 * All maths lives in lib/calculators/bill.ts; this component only
 * wires inputs, validation and clipboard to it.
 */
export default function BillSplitCalculator({ dict }: BillSplitCalculatorProps) {
  const [bill, setBill] = useState("");
  const [tip, setTip] = useState("10");
  const [people, setPeople] = useState("2");
  const [currency, setCurrency] = useState<CurrencyCode>("PKR");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["bill"]["errors"] | null>(null);
  const [result, setResult] = useState<BillSplitResult | null>(null);

  const runCalculation = (billValue: string, tipValue: string, peopleValue: string) => {
    const b = parseNumber(billValue) ?? NaN;
    const t = parseNumber(tipValue) ?? NaN;
    const p = parseNumber(peopleValue) ?? NaN;
    const calc = calculateBillSplit(b, t, p);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["bill"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(bill, tip, people);
  };

  const handleClear = () => {
    setBill("");
    setTip("10");
    setPeople("2");
    setCurrency("PKR");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setBill("1000");
    setTip("10");
    setPeople("4");
    setCurrency("PKR");
    runCalculation("1000", "10", "4");
  };

  const copyText = ((): string => {
    if (!result) return "";
    const text =
      `Bill ${formatMoney(result.bill, currency)} + ${result.tipPercent}% tip (${formatMoney(result.tipAmount, currency)}) = ${formatMoney(result.totalWithTip, currency)}. ` +
      `Split between ${result.people} people: ${formatMoney(result.perPerson, currency)} each.`;
    return text;
  })();

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="billTotal" className={labelClass}>{dict.billLabel}</label>
            <input
              type="text" id="billTotal" value={bill} inputMode="decimal" autoComplete="off"
              onChange={(e) => setBill(e.target.value)} placeholder="1000" className={inputClass}
              aria-describedby="billTotalHint"
            />
            <p id="billTotalHint" className={hintClass}>{dict.billHint}</p>
          </div>
          <div>
            <label htmlFor="billTip" className={labelClass}>{dict.tipLabel}</label>
            <input
              type="text" id="billTip" value={tip} inputMode="decimal" autoComplete="off"
              onChange={(e) => setTip(e.target.value)} placeholder="10" className={inputClass}
              aria-describedby="billTipHint"
            />
            <p id="billTipHint" className={hintClass}>{dict.tipHint}</p>
          </div>
          <div>
            <label htmlFor="billPeople" className={labelClass}>{dict.peopleLabel}</label>
            <input
              type="text" id="billPeople" value={people} inputMode="numeric" autoComplete="off"
              onChange={(e) => setPeople(e.target.value)} placeholder="2" className={inputClass}
              aria-describedby="billPeopleHint"
            />
            <p id="billPeopleHint" className={hintClass}>{dict.peopleHint}</p>
          </div>
          <div>
            <label htmlFor="billCurrency" className={labelClass}>{dict.currencyLabel}</label>
            <select
              id="billCurrency" value={currency}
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
              {formatMoney(result.perPerson, currency)}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {dict.perPersonLabel} · {result.people} {result.people === 1 ? "person" : "people"}
            </p>
          </div>
          <StatGrid
            stats={[
              { value: formatMoney(result.tipAmount, currency), label: dict.tipAmountLabel },
              { value: formatMoney(result.totalWithTip, currency), label: dict.totalLabel },
              { value: formatMoney(result.tipPerPerson, currency), label: dict.tipPerPersonLabel },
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
