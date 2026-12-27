"use client";

import { useRef, useState } from "react";
import {
  calculateGlobalZakat, calculateZakat, convertCurrency, goldItemValue, hawlAnniversary,
  hawlStatus, MADHHAB_RULES, nisabFromPrice, nisabFromPriceSet, NISAB_WEIGHT_SETS,
  parseZakatField,
  type GlobalZakatResult, type Madhhab, type NisabStandard, type NisabWeightSet, type ZakatResult,
} from "@/lib/calculators/zakat";
import { currencyCodes, currencyForCountry, formatMoney, isCurrencyCode, type CurrencyCode } from "@/lib/currency";
import { useCurrency } from "./useCurrency";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

const inputClass = "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const invalidClass = "border-rose-400/70 focus:border-rose-300 focus:ring-rose-500/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";
const sectionClass = "mt-6 rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5";
const COUNTRY_CODES = ["PK", "IN", "BD", "AE", "SA", "QA", "KW", "OM", "BH", "MY", "ID", "GB", "US", "CA", "AU", "DE", "FR", "ZA", "NG", "EG", "TR", "OTHER"] as const;

type Entry = { id: number; amount: string };
type GoldEntry = { id: number; grams: string; karat: string; worn: boolean };
type ErrorKey = keyof Dictionary["zakat"]["errors"];
interface ResultMeta { methodology: string; nisabBasis: string; hawl: string }
let nextId = 1;

export default function ZakatCalculator({ dict }: { dict: Dictionary["zakat"] }) {
  const [mode, setMode] = useState<"simple" | "advanced">("simple");
  const [standard, setStandard] = useState<NisabStandard | "manual">("silver");
  const [weightSet, setWeightSet] = useState<NisabWeightSet>("tola");
  const [pricePerGram, setPricePerGram] = useState("");
  const [nisabManual, setNisabManual] = useState("");
  const [currency, setCurrency, chooseCurrency] = useCurrency();
  const [error, setError] = useState<{ key: ErrorKey; field?: string } | null>(null);
  const [invalidIds, setInvalidIds] = useState<Set<string>>(new Set());
  const [currencyWarning, setCurrencyWarning] = useState(false);
  const [customError, setCustomError] = useState(false);
  const [isExample, setIsExample] = useState(false);
  const [simple, setSimple] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ZakatResult | null>(null);
  const [resultMeta, setResultMeta] = useState<ResultMeta | null>(null);
  const [country, setCountry] = useState<string>("OTHER");
  const [madhhab, setMadhhab] = useState<Madhhab>("custom");
  // Neutral defaults: Custom choices start unselected, hawl unconfirmed.
  const [jewelleryChoice, setJewelleryChoice] = useState<"" | "yes" | "no">("");
  const [debtChoice, setDebtChoice] = useState<"" | "yes" | "no">("");
  const [adv, setAdv] = useState<Record<string, string>>({});
  const [accounts, setAccounts] = useState<Entry[]>([{ id: 0, amount: "" }]);
  const [goldItems, setGoldItems] = useState<GoldEntry[]>([{ id: 0, grams: "", karat: "22", worn: false }]);
  const [hawlStart, setHawlStart] = useState("");
  const [hawlConfirmed, setHawlConfirmed] = useState(false);
  const [gResult, setGResult] = useState<GlobalZakatResult | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const grams = standard === "gold" ? NISAB_WEIGHT_SETS[weightSet].goldGrams : NISAB_WEIGHT_SETS[weightSet].silverGrams;
  const computedNisab = standard === "manual" ? null : nisabFromPriceSet(standard, weightSet, parseNumber(pricePerGram) ?? NaN);
  const todayISO = new Date().toISOString().slice(0, 10);
  const hStatus = hawlStatus(hawlStart, todayISO);
  const anniversary = hawlStart ? hawlAnniversary(hawlStart) : null;
  // Hawl eligibility: a future/incomplete date overrides the checkbox;
  // otherwise the user's own confirmation decides (date is approximate).
  const hawlComplete = hStatus !== "future" && hStatus !== "incomplete" && hawlConfirmed;

  /** Any input change invalidates the previous result immediately. */
  const invalidate = () => { setIsExample(false); setResult(null); setGResult(null); setResultMeta(null); };
  const fail = (key: ErrorKey, fieldId?: string, fieldLabel?: string) => {
    setError({ key, field: fieldLabel });
    setInvalidIds(fieldId ? new Set([fieldId]) : new Set());
    setResult(null); setGResult(null); setResultMeta(null);
    requestAnimationFrame(() => {
      const el = fieldId ? document.getElementById(fieldId) : errorRef.current;
      el?.focus({ preventScroll: false });
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  };
  /** Parse named fields; first malformed/negative field errors, never 0. */
  const parseFields = (fields: Array<{ id: string; label: string; raw: string }>) => {
    const values: Record<string, number> = {};
    for (const f of fields) {
      const p = parseZakatField(f.raw);
      if (!p.ok) { fail(p.error === "invalidNumber" ? "invalidField" : "amountInvalid", f.id, f.label); return null; }
      values[f.id] = p.value;
    }
    return values;
  };
  const nisabBasisText = () => standard === "manual" ? dict.nisabBasisManual
    : (standard === "gold" ? dict.nisabBasisGold : dict.nisabBasisSilver).replace("{grams}", String(grams));
  const checkNisab = (): number | null => {
    if (standard !== "manual") {
      const p = parseZakatField(pricePerGram);
      if (!p.ok) { fail("invalidField", "zakat-price", dict.pricePerGramLabel); return null; }
      if (computedNisab === null) { fail("priceInvalid", "zakat-price"); return null; }
      return computedNisab;
    }
    const p = parseZakatField(nisabManual);
    if (!p.ok) { fail("invalidField", "zakat-nisab", dict.nisabLabel); return null; }
    if (p.value <= 0) { fail("nisabInvalid", "zakat-nisab"); return null; }
    return p.value;
  };
  const anyAmountsEntered = () =>
    Object.values(simple).some((v) => v.trim() !== "") || Object.values(adv).some((v) => v.trim() !== "") ||
    accounts.some((e) => e.amount.trim() !== "") || goldItems.some((g) => g.grams.trim() !== "") ||
    pricePerGram.trim() !== "" || nisabManual.trim() !== "";
  const switchCurrency = (next: CurrencyCode) => {
    if (next === currency) return;
    if (anyAmountsEntered()) setCurrencyWarning(true);
    chooseCurrency(next); invalidate();
  };

  const field = (id: string, label: string, value: string, onChange: (v: string) => void, hint?: string) => (
    <div key={id}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input type="text" id={id} inputMode="decimal" autoComplete="off" placeholder="0"
        aria-invalid={invalidIds.has(id) || undefined}
        className={`${inputClass} ${invalidIds.has(id) ? invalidClass : ""}`}
        value={value} onChange={(e) => { onChange(e.target.value); invalidate(); }} />
      {hint && <p className={hintClass}>{hint}</p>}
    </div>
  );
  const sField = (id: string, label: string) =>
    field(`zakat-${id}`, label, simple[id] ?? "", (v) => setSimple({ ...simple, [id]: v }), dict.amountHint);
  const aField = (id: string, label: string, hint?: string) =>
    field(`zakat-adv-${id}`, label, adv[id] ?? "", (v) => setAdv({ ...adv, [id]: v }), hint);

  const submitSimple = () => {
    const nisab = checkNisab(); if (nisab === null) return;
    const ids: Array<[string, string]> = [["cash", dict.cashLabel], ["bank", dict.bankLabel], ["gold", dict.goldLabel],
      ["silver", dict.silverLabel], ["investments", dict.investmentsLabel], ["business", dict.businessLabel],
      ["owedToYou", dict.owedToYouLabel], ["debts", dict.debtsLabel]];
    const v = parseFields(ids.map(([id, label]) => ({ id: `zakat-${id}`, label, raw: simple[id] ?? "" })));
    if (!v) return;
    const calc = calculateZakat({
      cash: v["zakat-cash"], bankSavings: v["zakat-bank"], goldValue: v["zakat-gold"], silverValue: v["zakat-silver"],
      investments: v["zakat-investments"], businessGoods: v["zakat-business"],
      moneyOwedToYou: v["zakat-owedToYou"], debtsYouOwe: v["zakat-debts"], nisab,
    });
    if (!calc.ok) { fail(calc.error as ErrorKey); return; }
    setError(null); setInvalidIds(new Set()); setResult(calc.result);
    setResultMeta({ methodology: dict.simpleMethodLabel, nisabBasis: nisabBasisText(), hawl: dict.hawlCompleteLabel });
  };

  const submitAdvanced = () => {
    const nisab = checkNisab(); if (nisab === null) return;
    if (hawlStart && hStatus === "invalid") { fail("hawlDateInvalid", "zakat-hawl-start"); return; }
    if (madhhab === "custom" && (jewelleryChoice === "" || debtChoice === "")) {
      setCustomError(true); setError(null); setResult(null); setGResult(null); setResultMeta(null);
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    const rules = madhhab === "custom"
      ? { wornJewelleryCounted: jewelleryChoice === "yes", debtsDeducted: debtChoice === "yes" }
      : MADHHAB_RULES[madhhab];
    const ids: Array<[string, string]> = [["cash", dict.cashLabel], ["silver", dict.silverLabel],
      ["investments", dict.investmentsDetail], ["business", dict.businessDetail],
      ["propertyResale", dict.propertyResale], ["rentalIncome", dict.rentalIncome],
      ["receivables", dict.owedToYouLabel], ["customAsset", dict.customAsset],
      ["immediateDebt", dict.immediateDebt], ["instalmentsDebt", dict.instalmentsDebt],
      ["businessLiabilities", dict.businessLiabilities], ["prepaid", dict.prepaidLabel],
      ["foreignAmount", dict.foreignLabel], ["exchangeRate", dict.rateLabel], ["goldPrice24", dict.goldPrice24Label]];
    const v = parseFields(ids.map(([id, label]) => ({ id: `zakat-adv-${id}`, label, raw: adv[id] ?? "" })));
    if (!v) return;
    const accountFields = parseFields(accounts.map((e, i) => ({ id: `zakat-account-${e.id}`, label: `${dict.accountsLabel} ${i + 1}`, raw: e.amount })));
    if (!accountFields) return;
    // Gold: grams entered without a valid 24K price is an error, never 0.
    let goldTotal = 0, wornTotal = 0;
    for (const [i, g] of goldItems.entries()) {
      const p = parseZakatField(g.grams);
      if (!p.ok) { fail("invalidField", `zakat-gold-grams-${g.id}`, `${dict.gramsLabel} ${i + 1}`); return; }
      if (p.value <= 0) continue;
      if (v["zakat-adv-goldPrice24"] <= 0) { fail("goldPriceRequired", "zakat-adv-goldPrice24"); return; }
      const value = goldItemValue(p.value, Number(g.karat), v["zakat-adv-goldPrice24"]);
      if (value === null) { fail("amountInvalid", `zakat-gold-grams-${g.id}`); return; }
      if (g.worn) wornTotal += value; else goldTotal += value;
    }
    let foreign = 0;
    if (v["zakat-adv-foreignAmount"] > 0) {
      if (v["zakat-adv-exchangeRate"] <= 0) { fail("foreignRateRequired", "zakat-adv-exchangeRate"); return; }
      const converted = convertCurrency(v["zakat-adv-foreignAmount"], v["zakat-adv-exchangeRate"]);
      if (converted === null) { fail("amountInvalid", "zakat-adv-exchangeRate"); return; }
      foreign = converted;
    }
    const calc = calculateGlobalZakat({
      assets: {
        cash: v["zakat-adv-cash"], accounts: Object.values(accountFields).reduce((a, b) => a + b, 0),
        gold: goldTotal, silver: v["zakat-adv-silver"], foreign, investments: v["zakat-adv-investments"],
        business: v["zakat-adv-business"], propertyResale: v["zakat-adv-propertyResale"],
        rentalIncome: v["zakat-adv-rentalIncome"], receivables: v["zakat-adv-receivables"],
        custom: v["zakat-adv-customAsset"],
      },
      wornJewelleryValue: wornTotal,
      liabilities: { immediate: v["zakat-adv-immediateDebt"], instalments: v["zakat-adv-instalmentsDebt"], business: v["zakat-adv-businessLiabilities"] },
      nisab, rules, hawlComplete, prepaidZakat: v["zakat-adv-prepaid"],
    });
    if (!calc.ok) { fail(calc.error as ErrorKey); return; }
    setError(null); setInvalidIds(new Set()); setGResult(calc.result);
    setResultMeta({
      methodology: madhhab === "custom" ? dict.madhhabCustom : dict.madhhabNames[madhhab],
      nisabBasis: nisabBasisText(),
      hawl: hawlComplete ? dict.hawlCompleteLabel : dict.hawlIncompleteLabel,
    });
  };
  const tryExample = () => {
    setMode("simple"); setStandard("silver"); setWeightSet("tola"); setPricePerGram("800"); setIsExample(true);
    setSimple({ cash: "400000", bank: "300000", gold: "200000", investments: "100000" });
    const calc = calculateZakat({ cash: 400000, bankSavings: 300000, goldValue: 200000, silverValue: 0, investments: 100000, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: nisabFromPrice("silver", 800) ?? 0 });
    if (calc.ok) {
      setResult(calc.result); setError(null); setCustomError(false);
      setResultMeta({ methodology: dict.simpleMethodLabel, nisabBasis: dict.nisabBasisSilver.replace("{grams}", "612.36"), hawl: dict.hawlCompleteLabel });
    }
  };
  const clearAll = () => {
    setMode("simple"); setStandard("silver"); setWeightSet("tola");
    setSimple({}); setAdv({}); setPricePerGram(""); setNisabManual("");
    setAccounts([{ id: nextId++, amount: "" }]);
    setGoldItems([{ id: nextId++, grams: "", karat: "22", worn: false }]);
    setCountry("OTHER"); setMadhhab("custom"); setJewelleryChoice(""); setDebtChoice("");
    setHawlStart(""); setHawlConfirmed(false);
    setResult(null); setGResult(null); setResultMeta(null);
    setError(null); setCustomError(false); setInvalidIds(new Set());
    setCurrencyWarning(false); setIsExample(false); setCurrency(null);
  };
  const catLabel: Record<string, string> = { cash: dict.catCash, accounts: dict.catAccounts, gold: dict.catGold, silver: dict.silverLabel, foreign: dict.catForeign, investments: dict.catInvestments, business: dict.catBusiness, propertyResale: dict.catPropertyResale, rentalIncome: dict.catRentalIncome, receivables: dict.catReceivables, custom: dict.catCustom, wornJewellery: dict.catWornJewellery };
  const copyText = (zakat: number, wealth: number, nisab: number) => dict.copyText
    .replace("{zakat}", formatMoney(zakat, currency)).replace("{wealth}", formatMoney(wealth, currency))
    .replace("{nisab}", formatMoney(nisab, currency));
  const methodologyBox = resultMeta && (
    <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-4">
      <h3 className="text-base font-extrabold text-ink">{dict.methodologyTitle}</h3>
      <p className="mt-1 text-sm text-muted">{dict.methodologyLine
        .replace("{madhhab}", resultMeta.methodology).replace("{nisabBasis}", resultMeta.nisabBasis)
        .replace("{hawl}", resultMeta.hawl)}</p>
      <p className="mt-2 text-sm text-muted">{dict.madhhabNote}</p>
      <p className="mt-2 text-sm text-muted">{dict.scholarlyPending}</p>
      <p className="mt-2 text-sm text-muted">{dict.separateNote}</p>
    </div>
  );
  const radioKeys = (options: string[], current: string, pick: (v: string) => void) =>
    (e: React.KeyboardEvent) => {
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      const next = options[(options.indexOf(current) + dir + options.length) % options.length];
      pick(next);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-radio-value="${next}"]`)?.focus());
    };

  const nisabBlock = (
    <>
      <h2 className="text-lg font-extrabold text-ink">{dict.step1Title}</h2>
      <p className="mt-1 text-sm text-muted">{dict.nisabQuestion}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label={dict.step1Title}
        onKeyDown={radioKeys(["silver", "gold", "manual"], standard, (v) => { setStandard(v as NisabStandard | "manual"); invalidate(); })}>
        {([{ value: "silver", label: dict.standardSilver.replace("{grams}", String(NISAB_WEIGHT_SETS[weightSet].silverGrams)) },
          { value: "gold", label: dict.standardGold.replace("{grams}", String(NISAB_WEIGHT_SETS[weightSet].goldGrams)) },
          { value: "manual", label: dict.standardManual }] as const).map((opt) => (
          <button key={opt.value} type="button" role="radio" data-radio-value={opt.value} aria-checked={standard === opt.value}
            onClick={() => { setStandard(opt.value); invalidate(); }}
            className={`min-h-[48px] rounded-2xl border px-4 py-3.5 text-start text-[15px] font-bold transition ${standard === opt.value ? "border-brand-light bg-brand/25 text-ink" : "border-white/20 bg-white/5 text-lavender-soft hover:bg-white/10"}`}>
            {opt.label}
          </button>
        ))}
      </div>
      <p className={hintClass}>{dict.standardHint}</p>
      {standard !== "manual" && (
        <div className="mt-4">
          <label htmlFor="zakat-weights" className={labelClass}>{dict.nisabWeights}</label>
          <select id="zakat-weights" value={weightSet} className={inputClass}
            onChange={(e) => { setWeightSet(e.target.value as NisabWeightSet); invalidate(); }}>
            <option value="tola" className="bg-navy-950 text-ink">{dict.weightsTola}</option>
            <option value="standard" className="bg-navy-950 text-ink">{dict.weightsStandard}</option>
          </select>
        </div>
      )}
      {standard !== "manual" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="zakat-price" className={labelClass}>{dict.pricePerGramLabel}</label>
            <input type="text" id="zakat-price" inputMode="decimal" autoComplete="off" value={pricePerGram} placeholder="0"
              aria-invalid={invalidIds.has("zakat-price") || undefined}
              className={`${inputClass} ${invalidIds.has("zakat-price") ? invalidClass : ""}`}
              onChange={(e) => { setPricePerGram(e.target.value); invalidate(); }} aria-describedby="zakat-price-hint" />
            <p id="zakat-price-hint" className={hintClass}>{dict.priceHint}</p>
          </div>
          <div className="rounded-2xl border border-brand-light/40 bg-brand/15 px-4 py-3.5" aria-live="polite">
            <p className="text-[13.5px] font-bold tracking-wide text-lavender-soft">{dict.yourNisabLabel}</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink">{computedNisab !== null ? formatMoney(computedNisab, currency) : "—"}</p>
            {computedNisab !== null && <p className={hintClass}>{dict.nisabWorking.replace("{grams}", String(grams)).replace("{price}", formatMoney(parseNumber(pricePerGram) ?? 0, currency))}</p>}
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor="zakat-nisab" className={labelClass}>{dict.nisabLabel}</label>
          <input type="text" id="zakat-nisab" inputMode="decimal" autoComplete="off" value={nisabManual} placeholder="0"
            aria-invalid={invalidIds.has("zakat-nisab") || undefined}
            className={`${inputClass} ${invalidIds.has("zakat-nisab") ? invalidClass : ""}`}
            onChange={(e) => { setNisabManual(e.target.value); invalidate(); }} aria-describedby="zakat-nisab-hint" />
          <p id="zakat-nisab-hint" className={hintClass}>{dict.nisabHint}</p>
        </div>
      )}
    </>
  );

  const currencyBlock = (
    <div>
      <label htmlFor="zakat-currency" className={labelClass}>{dict.currencyLabel}</label>
      <select id="zakat-currency" value={currency} className={inputClass}
        onChange={(e) => { if (isCurrencyCode(e.target.value)) switchCurrency(e.target.value); }}>
        {currencyCodes.map((code) => <option key={code} value={code} className="bg-navy-950 text-ink">{dict.currencyOptions[code]}</option>)}
      </select>
      <p className={hintClass}>{dict.currencyHint}</p>
      {currencyWarning && <p role="alert" className="mt-2 rounded-xl border border-amber-300/50 bg-amber-400/15 px-3 py-2 text-[13px] font-semibold text-amber-200">{dict.currencySwitchWarning}</p>}
    </div>
  );

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <div className="mb-5 grid grid-cols-2 gap-3" role="radiogroup" aria-label={dict.modeSimple}
        onKeyDown={radioKeys(["simple", "advanced"], mode, (v) => { setMode(v as "simple" | "advanced"); invalidate(); })}>
        {(["simple", "advanced"] as const).map((m) => (
          <button key={m} type="button" role="radio" data-radio-value={m} aria-checked={mode === m}
            onClick={() => { setMode(m); invalidate(); }}
            className={`min-h-[48px] rounded-2xl border px-4 py-3 text-base font-extrabold transition ${mode === m ? "border-brand-light bg-brand/25 text-ink" : "border-white/20 bg-white/5 text-lavender-soft hover:bg-white/10"}`}>
            {m === "simple" ? dict.modeSimple : dict.modeAdvanced}
          </button>
        ))}
      </div>
      <p className={`${hintClass} mb-5`}>{dict.modeHint}</p>
      <form noValidate onSubmit={(e) => { e.preventDefault(); setCustomError(false); if (mode === "simple") submitSimple(); else submitAdvanced(); }}>
        {nisabBlock}
        {mode === "simple" ? (
          <>
            <h2 className="mt-8 text-lg font-extrabold text-ink">{dict.step2Title}</h2>
            <p className="mt-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-muted">{dict.simpleMethodNote}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {sField("cash", dict.cashLabel)}{sField("bank", dict.bankLabel)}{sField("gold", dict.goldLabel)}{sField("silver", dict.silverLabel)}
              {sField("investments", dict.investmentsLabel)}{sField("business", dict.businessLabel)}{sField("owedToYou", dict.owedToYouLabel)}{sField("debts", dict.debtsLabel)}
              {currencyBlock}
            </div>
          </>
        ) : (
          <>
            <details open className={sectionClass}>
              <summary className="cursor-pointer text-base font-extrabold text-ink">{dict.advSettings}</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zakat-country" className={labelClass}>{dict.countryLabel}</label>
                  <select id="zakat-country" value={country} className={inputClass}
                    onChange={(e) => {
                      setCountry(e.target.value); invalidate();
                      const suggested = currencyForCountry(e.target.value);
                      if (suggested) switchCurrency(suggested);
                    }}>
                    {COUNTRY_CODES.map((c) => <option key={c} value={c} className="bg-navy-950 text-ink">{dict.countries[c]}</option>)}
                  </select>
                  <p className={hintClass}>{dict.countryHint}</p>
                </div>
                {currencyBlock}
                <div>
                  <label htmlFor="zakat-madhhab" className={labelClass}>{dict.madhhabLabel}</label>
                  <select id="zakat-madhhab" value={madhhab} className={inputClass}
                    onChange={(e) => { setMadhhab(e.target.value as Madhhab); invalidate(); }}>
                    {(["hanafi", "shafii", "maliki", "hanbali"] as const).map((m) => (
                      <option key={m} value={m} className="bg-navy-950 text-ink">{dict.madhhabNames[m]}</option>
                    ))}
                    <option value="custom" className="bg-navy-950 text-ink">{dict.madhhabCustom}</option>
                  </select>
                </div>
              </div>
              <p className={`${hintClass} mt-3`}>{dict.madhhabNote}</p>
              <p className={`${hintClass} mt-2`}>{dict.advancedDefaultsNote}</p>
              <p className={`${hintClass} mt-2`}>{dict.scholarlyPending}</p>
              {madhhab === "custom" && (
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zakat-jewellery-choice" className={labelClass}>{dict.jewelleryToggle} ({dict.askScholar})</label>
                    <select id="zakat-jewellery-choice" value={jewelleryChoice} className={inputClass}
                      onChange={(e) => { setJewelleryChoice(e.target.value as "" | "yes" | "no"); invalidate(); }}>
                      <option value="" className="bg-navy-950 text-ink">{dict.chooseOption}</option>
                      <option value="yes" className="bg-navy-950 text-ink">{dict.yesCount}</option>
                      <option value="no" className="bg-navy-950 text-ink">{dict.noCount}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zakat-debt-choice" className={labelClass}>{dict.debtToggle} ({dict.askScholar})</label>
                    <select id="zakat-debt-choice" value={debtChoice} className={inputClass}
                      onChange={(e) => { setDebtChoice(e.target.value as "" | "yes" | "no"); invalidate(); }}>
                      <option value="" className="bg-navy-950 text-ink">{dict.chooseOption}</option>
                      <option value="yes" className="bg-navy-950 text-ink">{dict.yesDeduct}</option>
                      <option value="no" className="bg-navy-950 text-ink">{dict.noDeduct}</option>
                    </select>
                  </div>
                </div>
              )}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {aField("foreignAmount", dict.foreignLabel)}
                {aField("exchangeRate", dict.rateLabel, dict.rateHint)}
              </div>
            </details>

            <details open className={sectionClass}>
              <summary className="cursor-pointer text-base font-extrabold text-ink">{dict.advAssets}</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {aField("cash", dict.cashLabel)}{aField("silver", dict.silverLabel)}
                {aField("investments", dict.investmentsDetail)}{aField("business", dict.businessDetail)}
                {aField("propertyResale", dict.propertyResale)}{aField("rentalIncome", dict.rentalIncome)}
                {aField("receivables", dict.owedToYouLabel)}{aField("customAsset", dict.customAsset)}
              </div>
              <p className={`${hintClass} mt-2`}>{dict.silverJewelleryNote}</p>
              <p className={`${labelClass} mt-5`}>{dict.accountsLabel}</p>
              {accounts.map((e, i) => (
                <div key={e.id} className="mt-2 flex gap-2">
                  <input type="text" id={`zakat-account-${e.id}`} inputMode="decimal" aria-label={`${dict.accountsLabel} ${i + 1}`}
                    aria-invalid={invalidIds.has(`zakat-account-${e.id}`) || undefined} placeholder="0"
                    className={`${inputClass} ${invalidIds.has(`zakat-account-${e.id}`) ? invalidClass : ""}`} value={e.amount}
                    onChange={(ev) => { setAccounts(accounts.map((x) => x.id === e.id ? { ...x, amount: ev.target.value } : x)); invalidate(); }} />
                  {accounts.length > 1 && <button type="button" className="min-h-[48px] shrink-0 rounded-xl border border-white/20 px-4 text-sm font-bold text-lavender-soft" onClick={() => { setAccounts(accounts.filter((x) => x.id !== e.id)); invalidate(); }}>{dict.removeEntry}</button>}
                </div>
              ))}
              <button type="button" className="mt-2 min-h-[44px] px-2 text-sm font-bold text-lavender hover:underline" onClick={() => { setAccounts([...accounts, { id: nextId++, amount: "" }]); invalidate(); }}>{dict.addEntry}</button>

              <p className={`${labelClass} mt-5`}>{dict.goldItemsLabel}</p>
              <div className="grid gap-4 sm:grid-cols-2">{aField("goldPrice24", dict.goldPrice24Label, dict.priceHint)}</div>
              {goldItems.map((g, i) => (
                <div key={g.id} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <input type="text" id={`zakat-gold-grams-${g.id}`} inputMode="decimal" aria-label={`${dict.gramsLabel} ${i + 1}`}
                    aria-invalid={invalidIds.has(`zakat-gold-grams-${g.id}`) || undefined} placeholder={dict.gramsLabel}
                    className={`${inputClass} ${invalidIds.has(`zakat-gold-grams-${g.id}`) ? invalidClass : ""}`} value={g.grams}
                    onChange={(ev) => { setGoldItems(goldItems.map((x) => x.id === g.id ? { ...x, grams: ev.target.value } : x)); invalidate(); }} />
                  <select aria-label={dict.karatLabel} className={inputClass} value={g.karat}
                    onChange={(ev) => { setGoldItems(goldItems.map((x) => x.id === g.id ? { ...x, karat: ev.target.value } : x)); invalidate(); }}>
                    {["24", "22", "21", "18"].map((k) => <option key={k} value={k} className="bg-navy-950 text-ink">{k}K</option>)}
                  </select>
                  <label className="flex min-h-[48px] items-center gap-2 text-sm font-semibold text-lavender-soft">
                    <input type="checkbox" checked={g.worn} className="h-5 w-5 accent-violet-500"
                      onChange={(ev) => { setGoldItems(goldItems.map((x) => x.id === g.id ? { ...x, worn: ev.target.checked } : x)); invalidate(); }} />
                    {dict.wornLabel}
                  </label>
                  {goldItems.length > 1 && <button type="button" className="min-h-[48px] rounded-xl border border-white/20 px-4 text-sm font-bold text-lavender-soft" onClick={() => { setGoldItems(goldItems.filter((x) => x.id !== g.id)); invalidate(); }}>{dict.removeEntry}</button>}
                </div>
              ))}
              <button type="button" className="mt-2 min-h-[44px] px-2 text-sm font-bold text-lavender hover:underline" onClick={() => { setGoldItems([...goldItems, { id: nextId++, grams: "", karat: "22", worn: false }]); invalidate(); }}>{dict.addEntry}</button>
            </details>

            <details className={sectionClass}>
              <summary className="cursor-pointer text-base font-extrabold text-ink">{dict.advLiabilities}</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {aField("immediateDebt", dict.immediateDebt)}{aField("instalmentsDebt", dict.instalmentsDebt)}{aField("businessLiabilities", dict.businessLiabilities)}
              </div>
              <p className={`${hintClass} mt-3`}>{dict.longTermNote}</p>
            </details>

            <details className={sectionClass}>
              <summary className="cursor-pointer text-base font-extrabold text-ink">{dict.hawlTitle}</summary>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="zakat-hawl-start" className={labelClass}>{dict.hawlStart}</label>
                  <input type="date" id="zakat-hawl-start" value={hawlStart} max={todayISO}
                    aria-invalid={invalidIds.has("zakat-hawl-start") || undefined}
                    onChange={(e) => { setHawlStart(e.target.value); invalidate(); }}
                    className={`${inputClass} ${invalidIds.has("zakat-hawl-start") ? invalidClass : ""}`} />
                  {anniversary && <p className={hintClass}>{dict.hawlAnniversary}: {anniversary}</p>}
                  {hStatus === "future" && <p role="alert" className="mt-2 text-[13px] font-semibold text-amber-200">{dict.hawlFutureNote}</p>}
                  <p className={hintClass}>{dict.hawlApproxNote}</p>
                </div>
                {aField("prepaid", dict.prepaidLabel)}
              </div>
              <label className="mt-3 flex min-h-[48px] items-center gap-3 text-sm font-semibold text-lavender-soft">
                <input type="checkbox" checked={hawlConfirmed} className="h-5 w-5 accent-violet-500"
                  onChange={(e) => { setHawlConfirmed(e.target.checked); invalidate(); }} />
                {dict.hawlConfirm}
              </label>
              <p className={`${hintClass} mt-2`}>{dict.hawlNote}</p>
            </details>
            <p className={`${hintClass} mt-4`}>{dict.separateNote}</p>
          </>
        )}

        {(error || customError) && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200 focus:outline-none">
            {customError ? dict.customChoiceRequired
              : error?.key === "invalidField" && error.field
                ? dict.errors.invalidField.replace("{field}", error.field)
                : error ? dict.errors[error.key] : ""}
          </p>
        )}
        <p className="mt-5 text-sm text-muted">{dict.tryExample}{" "}
          <button type="button" onClick={tryExample} className="min-h-[44px] font-bold text-lavender hover:underline">{dict.tryButton}</button>
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className="min-h-[52px] flex-1 rounded-2xl bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-6 py-4 text-base font-extrabold text-white shadow-xl shadow-brand/40 transition hover:brightness-110">{dict.calculate}</button>
          <button type="button" onClick={clearAll} className="min-h-[52px] rounded-2xl border border-white/20 bg-white/5 px-6 py-4 text-base font-bold text-lavender-soft transition hover:bg-white/10">{dict.clear}</button>
        </div>
      </form>

      {mode === "simple" && result && (
        <div className="zakat-print-area mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            {isExample && <p className="mt-2 inline-block rounded-full border border-amber-300/50 bg-amber-400/15 px-3 py-1 text-[13px] font-bold text-amber-200">{dict.exampleResult}</p>}
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tabular-nums">{formatMoney(result.zakat, currency)}</p>
            <p className="mt-1 text-[15px] text-muted">{result.reachedNisab ? dict.reachedNisab : dict.belowNisab}</p>
          </div>
          <StatGrid stats={[
            { value: formatMoney(result.wealth, currency), label: dict.wealthLabel },
            { value: formatMoney(result.nisab, currency), label: dict.nisabResultLabel },
            { value: `${result.rate}%`, label: dict.zakatLabel },
          ]} />
          {methodologyBox}
          <p className="mt-4 text-[13px] text-muted-2">{dict.notReligiousRuling}</p>
          <div className="zakat-no-print mt-4 flex flex-wrap items-center gap-3">
            <ResultActions text={copyText(result.zakat, result.wealth, result.nisab)} copyLabel={dict.copy} copiedLabel={dict.copied} shareLabel={dict.share} sharedLabel={dict.shared} />
            <button type="button" onClick={() => window.print()} className="min-h-[48px] rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:bg-white/10">{dict.printReport}</button>
          </div>
        </div>
      )}

      {mode === "advanced" && gResult && (
        <div className="zakat-print-area mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tabular-nums">{formatMoney(gResult.zakatPayable, currency)}</p>
            <p className="mt-1 text-[15px] text-muted">{!gResult.reachedNisab ? dict.belowNisab : !gResult.hawlComplete ? dict.hawlNotComplete : dict.reachedNisab}</p>
          </div>
          <StatGrid stats={[
            { value: formatMoney(gResult.totalAssets, currency), label: dict.totalAssetsLabel },
            { value: formatMoney(gResult.deductions, currency), label: dict.deductionsLabel },
            { value: formatMoney(gResult.netWealth, currency), label: dict.netWealthLabel },
            { value: formatMoney(gResult.nisab, currency), label: dict.nisabResultLabel },
          ]} />
          <div className="mt-5 rounded-2xl border border-white/15 bg-white/5 p-4">
            <h3 className="text-base font-extrabold text-ink">{dict.breakdownTitle}</h3>
            <ul className="mt-2 divide-y divide-white/10">
              {gResult.breakdown.map((b) => (
                <li key={b.category} className="flex justify-between gap-4 py-2 text-sm">
                  <span className="text-muted">{catLabel[b.category] ?? b.category}</span>
                  <span className="font-bold tabular-nums text-ink">{formatMoney(b.amount, currency)}</span>
                </li>
              ))}
              {gResult.jewelleryExcluded > 0 && (
                <li className="flex justify-between gap-4 py-2 text-sm">
                  <span className="text-muted">{dict.excludedJewelleryLabel}</span>
                  <span className="font-bold tabular-nums text-ink">−{formatMoney(gResult.jewelleryExcluded, currency)}</span>
                </li>
              )}
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.totalAssetsLabel}</span>
                <span className="font-bold tabular-nums text-ink">{formatMoney(gResult.totalAssets, currency)}</span>
              </li>
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.liabilitiesEnteredLabel}</span>
                <span className="font-bold tabular-nums text-ink">{formatMoney(gResult.liabilitiesEntered, currency)}</span>
              </li>
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.deductionsLabel}</span>
                <span className="font-bold tabular-nums text-ink">−{formatMoney(gResult.deductions, currency)}</span>
              </li>
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.netWealthLabel}</span>
                <span className="font-bold tabular-nums text-ink">{formatMoney(gResult.netWealth, currency)}</span>
              </li>
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.nisabResultLabel}</span>
                <span className="font-bold tabular-nums text-ink">{formatMoney(gResult.nisab, currency)}</span>
              </li>
              {gResult.prepaidZakat > 0 && (
                <li className="flex justify-between gap-4 py-2 text-sm">
                  <span className="text-muted">{dict.prepaidLabel}</span>
                  <span className="font-bold tabular-nums text-ink">−{formatMoney(gResult.prepaidZakat, currency)}</span>
                </li>
              )}
              <li className="flex justify-between gap-4 py-2 text-sm">
                <span className="text-muted">{dict.zakatLabel}</span>
                <span className="font-bold tabular-nums text-ink">{formatMoney(gResult.zakatPayable, currency)}</span>
              </li>
            </ul>
          </div>
          {methodologyBox}
          <p className="mt-4 text-[13px] text-muted-2">{dict.notReligiousRuling}</p>
          <div className="zakat-no-print mt-4 flex flex-wrap items-center gap-3">
            <ResultActions text={copyText(gResult.zakatPayable, gResult.netWealth, gResult.nisab)} copyLabel={dict.copy} copiedLabel={dict.copied} shareLabel={dict.share} sharedLabel={dict.shared} />
            <button type="button" onClick={() => window.print()} className="min-h-[48px] rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:bg-white/10">{dict.printReport}</button>
          </div>
        </div>
      )}
    </CalculatorShell>
  );
}
