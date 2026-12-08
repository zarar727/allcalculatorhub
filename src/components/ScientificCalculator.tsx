"use client";

import { useState } from "react";
import {
  evaluateExpression,
  formatScientificResult,
  type AngleMode,
  type ScientificError,
} from "@/lib/calculators/scientific";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";

interface ScientificCalculatorProps {
  dict: Dictionary["scientific"];
}

type Tab = "basic" | "scientific";

const keyClass =
  "rounded-2xl border border-white/15 bg-white/[0.06] px-2 py-4 text-lg font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0";
const fnKeyClass =
  "rounded-2xl border border-brand-light/30 bg-brand/15 px-2 py-4 text-[15px] font-extrabold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-brand/25 active:translate-y-0";
const opKeyClass =
  "rounded-2xl border border-indigo-400/40 bg-indigo-600/25 px-2 py-4 text-lg font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-indigo-600/40 active:translate-y-0";
const eqKeyClass =
  "rounded-2xl bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-2 py-4 text-lg font-extrabold text-white shadow-lg shadow-brand/40 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0";

/**
 * Scientific Calculator tool (client component).
 * Two tabs (Basic / Scientific) over one safe expression evaluator
 * in lib/calculators/scientific.ts — never eval(). The user can tap
 * the keypad or type an expression directly.
 */
export default function ScientificCalculator({ dict }: ScientificCalculatorProps) {
  const [tab, setTab] = useState<Tab>("basic");
  const [expression, setExpression] = useState("");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [memory, setMemory] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null);
  const [errorKey, setErrorKey] = useState<ScientificError | null>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [memoryNote, setMemoryNote] = useState<string | null>(null);

  const evaluate = (expr: string): number | null => {
    const r = evaluateExpression(expr, angleMode);
    if (!r.ok) {
      setErrorKey(r.error);
      setResult(null);
      return null;
    }
    setErrorKey(null);
    setResult(r.value);
    return r.value;
  };

  const handleEquals = () => {
    const value = evaluate(expression);
    if (value !== null) setJustEvaluated(true);
  };

  const handleKey = (key: string) => {
    setErrorKey(null);
    setMemoryNote(null);
    if (justEvaluated) {
      // After "=": a digit or function starts a fresh calculation;
      // an operator continues from the result.
      if (/^[0-9.(πe]$/.test(key) || /^[a-z]/.test(key)) {
        setExpression(key);
        setResult(null);
      } else {
        setExpression(result !== null ? `${formatScientificResult(result)}${key}` : key);
        setResult(null);
      }
      setJustEvaluated(false);
      return;
    }
    setExpression((prev) => prev + key);
  };

  const handleClear = () => {
    setExpression("");
    setResult(null);
    setErrorKey(null);
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    setExpression((prev) => prev.slice(0, -1));
    setResult(null);
    setErrorKey(null);
  };

  const currentValue = (): number | null => {
    if (result !== null) return result;
    if (expression.trim() === "") return null;
    return evaluate(expression);
  };

  const handleMemory = (action: "add" | "subtract" | "recall" | "clear") => {
    if (action === "clear") {
      setMemory(null);
      setMemoryNote(null);
      return;
    }
    if (action === "recall") {
      if (memory === null) {
        setMemoryNote(dict.memoryEmpty);
        return;
      }
      setExpression((prev) => prev + formatScientificResult(memory));
      setMemoryNote(null);
      return;
    }
    const value = currentValue();
    if (value === null) return;
    setMemory((prev) => (prev ?? 0) + (action === "add" ? value : -value));
    setMemoryNote(dict.memoryStored);
  };

  const copyText = ((): string => {
    if (result === null) return "";
    const text = `${expression} = ${formatScientificResult(result)}`;
    return text;
  })();

  const display = result !== null ? formatScientificResult(result) : "";

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      {/* Tabs */}
      <div role="group" aria-label="Calculator mode" className="flex gap-2">
        {(["basic", "scientific"] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={
              tab === t
                ? "rounded-full bg-gradient-to-r from-brand-deep to-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                : "rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
            }
          >
            {t === "basic" ? dict.basicTab : dict.scientificTab}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={angleMode === "deg"}
          onClick={() => setAngleMode(angleMode === "deg" ? "rad" : "deg")}
          className="ml-auto rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
        >
          {angleMode === "deg" ? dict.angleDeg : dict.angleRad}
        </button>
      </div>

      {/* Display */}
      <div className="mt-4 rounded-3xl border border-brand-light/40 bg-navy-950/70 p-5">
        <label htmlFor="sci-expression" className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">
          {dict.expressionLabel}
        </label>
        <input
          id="sci-expression"
          type="text"
          value={expression}
          onChange={(e) => {
            setExpression(e.target.value);
            setResult(null);
            setErrorKey(null);
            setJustEvaluated(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleEquals();
          }}
          placeholder="7 × 8"
          autoComplete="off"
          className="mt-2 w-full bg-transparent text-2xl font-bold text-ink outline-none placeholder:text-muted"
          aria-describedby="sci-hint"
        />
        <p id="sci-hint" className="mt-1 text-[13px] text-muted-2">{dict.expressionHint}</p>
        <p className="mt-3 min-h-[44px] text-[clamp(30px,6vw,44px)] font-extrabold leading-tight tracking-tight tabular-nums" aria-live="polite">
          {errorKey ? <span className="text-rose-300">{dict.errors[errorKey]}</span> : display}
        </p>
        {memory !== null && (
          <p className="mt-1 text-sm font-bold text-muted">
            {dict.memoryLabel}: {formatScientificResult(memory)}
          </p>
        )}
      </div>

      {/* Memory row */}
      <div className="mt-3 flex flex-wrap gap-2">
        {(
          [
            { id: "add", label: "M+" },
            { id: "subtract", label: "M−" },
            { id: "recall", label: "MR" },
            { id: "clear", label: "MC" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleMemory(m.id)}
            className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-extrabold text-lavender-soft transition hover:bg-white/10"
          >
            {m.label}
          </button>
        ))}
        {memoryNote && <span className="self-center text-sm font-bold text-emerald-300">{memoryNote}</span>}
      </div>

      {/* Keypad */}
      <div className="mt-4 grid grid-cols-4 gap-2.5">
        {tab === "scientific" && (
          <>
            <button type="button" onClick={() => handleKey("sin(")} className={fnKeyClass}>sin</button>
            <button type="button" onClick={() => handleKey("cos(")} className={fnKeyClass}>cos</button>
            <button type="button" onClick={() => handleKey("tan(")} className={fnKeyClass}>tan</button>
            <button type="button" onClick={() => handleKey("π")} className={fnKeyClass}>π</button>
            <button type="button" onClick={() => handleKey("asin(")} className={fnKeyClass}>sin⁻¹</button>
            <button type="button" onClick={() => handleKey("acos(")} className={fnKeyClass}>cos⁻¹</button>
            <button type="button" onClick={() => handleKey("atan(")} className={fnKeyClass}>tan⁻¹</button>
            <button type="button" onClick={() => handleKey("e")} className={fnKeyClass}>e</button>
            <button type="button" onClick={() => handleKey("^2")} className={fnKeyClass}>x²</button>
            <button type="button" onClick={() => handleKey("^3")} className={fnKeyClass}>x³</button>
            <button type="button" onClick={() => handleKey("^")} className={fnKeyClass}>x^y</button>
            <button type="button" onClick={() => handleKey("sqrt(")} className={fnKeyClass}>√x</button>
            <button type="button" onClick={() => handleKey("cbrt(")} className={fnKeyClass}>³√x</button>
            <button type="button" onClick={() => handleKey("ln(")} className={fnKeyClass}>ln</button>
            <button type="button" onClick={() => handleKey("log(")} className={fnKeyClass}>log</button>
            <button type="button" onClick={() => handleKey("inv(")} className={fnKeyClass}>1/x</button>
            <button type="button" onClick={() => handleKey("%")} className={fnKeyClass}>%</button>
            <button type="button" onClick={() => handleKey("!")} className={fnKeyClass}>n!</button>
            <button type="button" onClick={() => handleKey("(")} className={fnKeyClass}>(</button>
            <button type="button" onClick={() => handleKey(")")} className={fnKeyClass}>)</button>
          </>
        )}
        <button type="button" onClick={handleClear} className={fnKeyClass}>C</button>
        <button type="button" onClick={handleBackspace} className={fnKeyClass}>⌫</button>
        <button type="button" onClick={() => handleKey("%")} className={fnKeyClass}>%</button>
        <button type="button" onClick={() => handleKey("÷")} className={opKeyClass}>÷</button>
        <button type="button" onClick={() => handleKey("7")} className={keyClass}>7</button>
        <button type="button" onClick={() => handleKey("8")} className={keyClass}>8</button>
        <button type="button" onClick={() => handleKey("9")} className={keyClass}>9</button>
        <button type="button" onClick={() => handleKey("×")} className={opKeyClass}>×</button>
        <button type="button" onClick={() => handleKey("4")} className={keyClass}>4</button>
        <button type="button" onClick={() => handleKey("5")} className={keyClass}>5</button>
        <button type="button" onClick={() => handleKey("6")} className={keyClass}>6</button>
        <button type="button" onClick={() => handleKey("-")} className={opKeyClass}>−</button>
        <button type="button" onClick={() => handleKey("1")} className={keyClass}>1</button>
        <button type="button" onClick={() => handleKey("2")} className={keyClass}>2</button>
        <button type="button" onClick={() => handleKey("3")} className={keyClass}>3</button>
        <button type="button" onClick={() => handleKey("+")} className={opKeyClass}>+</button>
        <button type="button" onClick={() => handleKey("-")} className={keyClass}>±</button>
        <button type="button" onClick={() => handleKey("0")} className={keyClass}>0</button>
        <button type="button" onClick={() => handleKey(".")} className={keyClass}>.</button>
        <button type="button" onClick={handleEquals} className={eqKeyClass}>=</button>
      </div>

      {result !== null && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ResultActions
            text={copyText}
            copyLabel={dict.copy}
            copiedLabel={dict.copied}
            shareLabel={dict.share}
            sharedLabel={dict.shared}
          />
        </div>
      )}
    </CalculatorShell>
  );
}
