"use client";

import { useCallback, useRef, useState } from "react";
import {
  GRADE_LETTERS,
  MAX_COURSES,
  calculateGpa,
  validateGpaInputs,
  type GpaResult,
} from "@/lib/calculators/gpa";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import StatGrid from "./StatGrid";

interface GpaCalculatorProps {
  dict: Dictionary["gpa"];
}

interface CourseRow {
  id: number;
  grade: string;
  credits: string;
}

let nextId = 1;
function emptyRow(): CourseRow {
  return { id: nextId++, grade: "", credits: "" };
}

/**
 * GPA Calculator tool (client component).
 * All maths lives in lib/calculators/gpa.ts; this component only
 * wires inputs, validation, and clipboard to that logic.
 */
export default function GpaCalculator({ dict }: GpaCalculatorProps) {
  const [courses, setCourses] = useState<CourseRow[]>(() => [emptyRow(), emptyRow(), emptyRow()]);
  const [errorKey, setErrorKey] = useState<keyof Dictionary["gpa"]["errors"] | null>(null);
  const [result, setResult] = useState<GpaResult | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback((rows: CourseRow[]) => {
    const inputs = rows.map((r) => ({
      grade: r.grade,
      credits: r.credits.trim() === "" ? NaN : Number(r.credits),
    }));
    const err = validateGpaInputs(inputs);
    if (err) {
      setErrorKey(err as keyof Dictionary["gpa"]["errors"]);
      setResult(null);
      return;
    }
    const calc = calculateGpa(inputs);
    if (!calc.ok) {
      setErrorKey(calc.error as keyof Dictionary["gpa"]["errors"]);
      setResult(null);
      return;
    }
    setErrorKey(null);
    setResult(calc.result);
    setCopied(false);
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({
        behavior: reducedMotion.current ? "auto" : "smooth",
        block: "nearest",
      });
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    runCalculation(courses);
  };

  const handleClear = () => {
    setCourses([emptyRow(), emptyRow(), emptyRow()]);
    setErrorKey(null);
    setResult(null);
    setCopied(false);
  };

  const handleTryExample = () => {
    const rows = [
      { id: nextId++, grade: "A", credits: "3" },
      { id: nextId++, grade: "B", credits: "3" },
      { id: nextId++, grade: "C", credits: "4" },
    ];
    setCourses(rows);
    runCalculation(rows);
  };

  const updateRow = (id: number, patch: Partial<CourseRow>) => {
    setCourses((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleCopy = async () => {
    if (!result) return;
    const text =
      `My GPA is ${result.gpa.toFixed(2)} on the standard 4.0 scale ` +
      `(${result.totalPoints.toFixed(2)} grade points over ${result.totalCredits} credits, ` +
      `${result.courseCount} courses counted).`;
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

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.coursesLabel}
          </legend>
          <div className="space-y-3">
            {courses.map((row, i) => (
              <div key={row.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <label
                    htmlFor={`grade-${row.id}`}
                    className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft"
                  >
                    {dict.courseLabel} {i + 1} — {dict.gradeLabel}
                  </label>
                  <select
                    id={`grade-${row.id}`}
                    value={row.grade}
                    onChange={(e) => updateRow(row.id, { grade: e.target.value })}
                    className="w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30"
                  >
                    <option value="">—</option>
                    {GRADE_LETTERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`credits-${row.id}`}
                    className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft"
                  >
                    {dict.creditsLabel}
                  </label>
                  <input
                    type="number"
                    id={`credits-${row.id}`}
                    inputMode="decimal"
                    min={0}
                    max={10}
                    step="0.5"
                    value={row.credits}
                    onChange={(e) => updateRow(row.id, { credits: e.target.value })}
                    placeholder="3"
                    className="w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setCourses((prev) => prev.filter((r) => r.id !== row.id))}
                  disabled={courses.length <= 1}
                  aria-label={`${dict.removeCourse} ${i + 1}`}
                  className="rounded-xl border border-white/20 bg-white/5 px-3 py-3.5 text-base font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[13px] text-muted-2">{dict.creditsHint}</p>
        </fieldset>

        <button
          type="button"
          onClick={() => setCourses((prev) => [...prev, emptyRow()])}
          disabled={courses.length >= MAX_COURSES}
          className="mt-4 rounded-xl border border-brand-light/40 bg-brand/15 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-brand/25 disabled:opacity-40"
        >
          + {dict.addCourse}
        </button>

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
        <div ref={resultRef} className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {result.gpa.toFixed(2)}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.scaleNote}</p>
          </div>
          <StatGrid
            stats={[
              { value: String(result.totalCredits), label: dict.totalCredits },
              { value: result.totalPoints.toFixed(2), label: dict.totalPoints },
              { value: String(result.courseCount), label: dict.courseCount },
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
