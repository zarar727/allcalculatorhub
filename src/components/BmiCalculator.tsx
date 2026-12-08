"use client";

import { useState } from "react";
import {
  calculateBmi,
  calculateBmiFeetInches,
  calculateBmiImperial,
  cmToInches,
  kgToLb,
  round1,
  type BmiResult,
  type BmiUnit,
} from "@/lib/calculators/bmi";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface BmiCalculatorProps {
  dict: Dictionary["bmi"];
}

/**
 * BMI Calculator tool (client component).
 * All maths lives in lib/calculators/bmi.ts; this component only
 * wires inputs, the metric/imperial toggle, validation and clipboard.
 * Results are shown statically (no count-up animation).
 */

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

export default function BmiCalculator({ dict }: BmiCalculatorProps) {
  const [unit, setUnit] = useState<BmiUnit>("metric");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  // Feet + inches, for people who think in ft and in (5 ft 9 in),
  // not in total inches (69 in).
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");
  const [errorKey, setErrorKey] = useState<keyof Dictionary["bmi"]["errors"] | null>(null);
  const [result, setResult] = useState<BmiResult | null>(null);

  const runCalculation = (u: BmiUnit, w: string, h: string, f = "", i = "") => {
    const calc =
      u === "metric" ? calculateBmi(w, h) : u === "imperial" ? calculateBmiImperial(w, h) : calculateBmiFeetInches(w, f, i);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["bmi"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(unit, weight, height, feet, inches);
  };

  const handleUnitChange = (u: BmiUnit) => {
    setUnit(u);
    setWeight("");
    setHeight("");
    setFeet("");
    setInches("");
    setErrorKey(null);
    setResult(null);
  };

  const handleClear = () => {
    setWeight("");
    setHeight("");
    setFeet("");
    setInches("");
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    setUnit("metric");
    setWeight("70");
    setHeight("175");
    setFeet("");
    setInches("");
    runCalculation("metric", "70", "175");
  };

  const categoryName = (r: BmiResult): string => dict[r.category];

  // Result figures in the unit the user typed: kg/cm for metric,
  // lb/in for imperial, lb/ft+in for feet and inches.
  const weightDisplay = (r: BmiResult) =>
    unit === "metric" ? `${r.weightKg} kg` : `${round1(kgToLb(r.weightKg))} lb`;
  const heightDisplay = (r: BmiResult) => {
    if (unit === "metric") return `${r.heightCm} cm`;
    if (unit === "imperial") return `${round1(cmToInches(r.heightCm))} in`;
    const totalInches = cmToInches(r.heightCm);
    const ft = Math.floor(totalInches / 12);
    return `${ft} ft ${round1(totalInches - ft * 12)} in`;
  };
  const rangeDisplay = (r: BmiResult) =>
    unit === "metric"
      ? `${r.healthyMinKg} – ${r.healthyMaxKg} kg`
      : `${round1(kgToLb(r.healthyMinKg))} – ${round1(kgToLb(r.healthyMaxKg))} lb`;

  const copyText = ((): string => {
    if (!result) return "";
    const text =
      `My BMI is ${result.bmi} (${categoryName(result)}; Asian action points: ${dict[result.asianCategory]}). ` +
      `Weight ${weightDisplay(result)}, height ${heightDisplay(result)}. ` +
      `Healthy weight range: ${rangeDisplay(result)}. ${dict.adultsOnly}`;
    return text;
  })();

  const weightLabel = unit === "metric" ? dict.weightLabel : dict.weightLbLabel;
  const weightHint = unit === "metric" ? dict.weightHint : dict.weightLbHint;
  const heightLabel = unit === "metric" ? dict.heightLabel : dict.heightInLabel;
  const heightHint = unit === "metric" ? dict.heightHint : dict.heightInHint;
  const heightStatLabel =
    unit === "feetInches" ? `${dict.heightFeetLabel} & ${dict.heightInchesLabel}` : heightLabel;

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div role="group" aria-label={dict.unitLabel} className="flex flex-wrap gap-2">
          {(
            [
              { id: "metric", label: dict.metricLabel },
              { id: "imperial", label: dict.imperialLabel },
              { id: "feetInches", label: dict.feetInchesLabel },
            ] as Array<{ id: BmiUnit; label: string }>
          ).map((u) => (
            <button
              key={u.id}
              type="button"
              aria-pressed={unit === u.id}
              onClick={() => handleUnitChange(u.id)}
              className={
                unit === u.id
                  ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                  : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
              }
            >
              {u.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bmi-weight" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {weightLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              id="bmi-weight"
              name="bmi-weight"
              autoComplete="off"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={inputClass}
            />
            <p className="mt-1.5 text-[13px] text-muted-2">{weightHint}</p>
          </div>
          {unit === "feetInches" ? (
            <div>
              <span className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">{dict.heightLabel}</span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bmi-feet" className="mb-1.5 block text-[13px] font-semibold text-muted">
                    {dict.heightFeetLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    id="bmi-feet"
                    name="bmi-feet"
                    autoComplete="off"
                    value={feet}
                    onChange={(e) => setFeet(e.target.value)}
                    placeholder="5"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="bmi-inches" className="mb-1.5 block text-[13px] font-semibold text-muted">
                    {dict.heightInchesLabel}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id="bmi-inches"
                    name="bmi-inches"
                    autoComplete="off"
                    value={inches}
                    onChange={(e) => setInches(e.target.value)}
                    placeholder="9"
                    className={inputClass}
                  />
                </div>
              </div>
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.heightFtInHint}</p>
            </div>
          ) : (
            <div>
              <label htmlFor="bmi-height" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
                {heightLabel}
              </label>
              <input
                type="text"
                inputMode="decimal"
                id="bmi-height"
                name="bmi-height"
                autoComplete="off"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{heightHint}</p>
            </div>
          )}
        </div>

        <p className="mt-4 text-[13.5px] text-muted">{dict.bandsNote}</p>
        <p className="mt-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-[13.5px] font-semibold text-amber-100">
          {dict.adultsOnly}
        </p>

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
              <span className="tabular-nums">{result.bmi}</span>
              <span className="ml-3 text-[clamp(19px,3vw,26px)] text-lavender-soft">{categoryName(result)}</span>
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {dict.categoryLabel}: <strong className="text-ink">{categoryName(result)}</strong>
            </p>
          </div>

          <StatGrid
            stats={[
              { value: categoryName(result), label: dict.categoryLabel },
              { value: dict[result.asianCategory], label: dict.asianLabel },
              { value: rangeDisplay(result), label: dict.healthyRangeLabel },
              { value: weightDisplay(result), label: weightLabel },
              { value: heightDisplay(result), label: heightStatLabel },
            ]}
          />
          <p className="mt-3 text-[13px] text-muted-2">{dict.asianNote}</p>

          <p className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-muted">
            {dict.disclaimer}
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
    </CalculatorShell>
  );
}
