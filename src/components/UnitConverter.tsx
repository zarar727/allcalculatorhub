"use client";

import { useState } from "react";
import { convertUnits, isUnitCategory, unitsFor, type UnitCategory } from "@/lib/calculators/units";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";

interface UnitConverterProps {
  dict: Dictionary["units"];
}

const inputClass =
  "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
const hintClass = "mt-1.5 text-[13px] text-muted-2";

/**
 * Unit Converter tool (client component).
 * All maths lives in lib/calculators/units.ts; this component only
 * wires inputs, validation and clipboard to it. The result updates
 * live as the user types or changes a unit — no Calculate button
 * is needed for a conversion.
 */
export default function UnitConverter({ dict }: UnitConverterProps) {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("km");
  const [to, setTo] = useState("m");

  const defs = unitsFor(category);
  const fromDef = defs.find((u) => u.id === from) ?? defs[0];
  const toDef = defs.find((u) => u.id === to) ?? defs[1] ?? defs[0];

  const handleCategoryChange = (c: UnitCategory) => {
    const next = unitsFor(c);
    setCategory(c);
    setFrom(next[0].id);
    setTo(next[1]?.id ?? next[0].id);
  };

  const parsed = parseNumber(value);
  const conversion = parsed === null ? null : convertUnits(parsed, category, fromDef.id, toDef.id);
  const errorKey =
    parsed === null
      ? "valueInvalid"
      : conversion && !conversion.ok
        ? conversion.error
        : null;
  const result = conversion && conversion.ok ? conversion.result : null;

  const handleSwap = () => {
    setFrom(toDef.id);
    setTo(fromDef.id);
  };

  const copyText = ((): string => {
    if (result === null || parsed === null) return "";
    const text = `${parsed} ${fromDef.label} = ${result} ${toDef.label}.`;
    return text;
  })();

  const categoryLabel =
    category === "length"
      ? dict.categoryLength
      : category === "weight"
        ? dict.categoryWeight
        : category === "temperature"
          ? dict.categoryTemperature
          : dict.categoryVolume;

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <div className="mb-4">
        <label htmlFor="unitCategory" className={labelClass}>{dict.categoryLabel}</label>
        <select
          id="unitCategory"
          value={category}
          onChange={(e) => {
            if (isUnitCategory(e.target.value)) handleCategoryChange(e.target.value);
          }}
          className={inputClass}
        >
          <option value="length">{dict.categoryLength}</option>
          <option value="weight">{dict.categoryWeight}</option>
          <option value="temperature">{dict.categoryTemperature}</option>
          <option value="volume">{dict.categoryVolume}</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="unitValue" className={labelClass}>{dict.valueLabel}</label>
          <input
            type="text"
            id="unitValue"
            inputMode="decimal"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="1"
            className={inputClass}
          />
          <p className={hintClass}>{dict.valueHint}</p>
        </div>
        <div>
          <label htmlFor="unitFrom" className={labelClass}>{dict.fromLabel}</label>
          <select id="unitFrom" value={fromDef.id} onChange={(e) => setFrom(e.target.value)} className={inputClass}>
            {defs.map((u) => (
              <option key={u.id} value={u.id} className="bg-navy-950 text-ink">
                {u.name} ({u.label})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="unitTo" className={labelClass}>{dict.toLabel}</label>
          <select id="unitTo" value={toDef.id} onChange={(e) => setTo(e.target.value)} className={inputClass}>
            {defs.map((u) => (
              <option key={u.id} value={u.id} className="bg-navy-950 text-ink">
                {u.name} ({u.label})
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={handleSwap}
            className="rounded-xl border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10"
          >
            ⇄ {dict.swapLabel}
          </button>
        </div>
      </div>

      {errorKey && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
          {dict.errors[errorKey as keyof Dictionary["units"]["errors"]]}
        </p>
      )}

      {result !== null && parsed !== null && (
        <div className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(28px,5.5vw,44px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {result.toLocaleString("en-US")} {toDef.label}
            </p>
            <p className="mt-1 text-[15px] text-muted">
              {parsed.toLocaleString("en-US")} {fromDef.label} ({fromDef.name}) = {result.toLocaleString("en-US")} {toDef.label} ({toDef.name}) · {categoryLabel}
            </p>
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
