"use client";

import { useCallback, useRef, useState } from "react";
import {
  GPA_SCALES,
  GPA_SCALE_IDS,
  MAX_COURSES,
  calculateGpa,
  gradePointsFor,
  isGpaScale,
  isMarksScale,
  scaleGradeLetters,
  validateGpaInputs,
  type GpaResult,
  type GpaScale,
  type PakistanDivision,
} from "@/lib/calculators/gpa";
import { parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface GpaCalculatorProps {
  dict: Dictionary["gpa"];
}

interface CourseRow {
  id: number;
  grade: string;
  credits: string;
  semester: string;
}

let nextId = 1;
function emptyRow(): CourseRow {
  // Credits start at 3: a typical course is 3 credit hours, and a
  // blank credits box is one more thing an ordinary person must guess.
  return { id: nextId++, grade: "", credits: "3", semester: "" };
}

/**
 * GPA Calculator tool (client component).
 * All maths lives in lib/calculators/gpa.ts; this component only
 * wires inputs, validation, and clipboard to that logic.
 *
 * - Five scales: 4.0 (US, plus/minus), 5.0 (Bangladesh, school
 *   level), 10.0 (India CGPA), percentage, percentage (Pakistan).
 * - Grade points are editable per letter (universities differ).
 * - Each row can carry a semester label for a per-semester CGPA.
 */
export default function GpaCalculator({ dict }: GpaCalculatorProps) {
  const [courses, setCourses] = useState<CourseRow[]>(() => [emptyRow(), emptyRow(), emptyRow()]);
  const [scale, setScale] = useState<GpaScale>("four");
  // Editable grade points, per letter, for the current scale.
  // Defaults are the standard table; the user may change any value
  // (universities differ). Reset when the scale changes.
  const [customPoints, setCustomPoints] = useState<Record<string, number>>(() => ({
    ...GPA_SCALES.four.grades,
  }));
  const [errorKey, setErrorKey] = useState<keyof Dictionary["gpa"]["errors"] | null>(null);
  const [result, setResult] = useState<GpaResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);

  const runCalculation = useCallback(
    (rows: CourseRow[], scaleValue: GpaScale, points: Record<string, number>) => {
      const inputs = rows.map((r) => ({
        grade: r.grade,
        credits: parseNumber(r.credits) ?? NaN,
        semester: r.semester,
      }));
      const err = validateGpaInputs(inputs, scaleValue, isMarksScale(scaleValue) ? undefined : points);
      if (err) {
        setErrorKey(err as keyof Dictionary["gpa"]["errors"]);
        setResult(null);
        return;
      }
      const calc = calculateGpa(inputs, scaleValue, isMarksScale(scaleValue) ? undefined : points);
      if (!calc.ok) {
        setErrorKey(calc.error as keyof Dictionary["gpa"]["errors"]);
        setResult(null);
        return;
      }
      setErrorKey(null);
      setResult(calc.result);
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({
          behavior: reducedMotion.current ? "auto" : "smooth",
          block: "nearest",
        });
      });
    },
    [],
  );

  // Letters differ between scales (B+ exists on 4.0 and 10.0 but not
  // on 5.0), so switching scale clears the grades; credit hours stay.
  const handleScaleChange = (s: GpaScale) => {
    setScale(s);
    setCourses((prev) => prev.map((r) => ({ ...r, grade: "" })));
    setCustomPoints({ ...GPA_SCALES[s].grades });
    setErrorKey(null);
    setResult(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    runCalculation(courses, scale, customPoints);
  };

  const handleClear = () => {
    setCourses([emptyRow(), emptyRow(), emptyRow()]);
    setScale("four");
    setCustomPoints({ ...GPA_SCALES.four.grades });
    setErrorKey(null);
    setResult(null);
  };

  const handleTryExample = () => {
    const rows = [
      { id: nextId++, grade: "A", credits: "3", semester: "1" },
      { id: nextId++, grade: "B", credits: "3", semester: "1" },
      { id: nextId++, grade: "C", credits: "4", semester: "1" },
    ];
    setCourses(rows);
    setScale("four");
    setCustomPoints({ ...GPA_SCALES.four.grades });
    runCalculation(rows, "four", { ...GPA_SCALES.four.grades });
  };

  const updateRow = (id: number, patch: Partial<CourseRow>) => {
    setCourses((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const divisionName = (d: PakistanDivision): string =>
    d === "first"
      ? dict.divisionFirst
      : d === "second"
        ? dict.divisionSecond
        : d === "third"
          ? dict.divisionThird
          : dict.divisionFail;

  const copyText = ((): string => {
    if (!result) return "";
    const isMarks = isMarksScale(result.scale);
    const base = isMarks
      ? `My average is ${result.gpa.toFixed(2)}% ` +
        `(${result.totalPoints.toFixed(2)} marks × credits over ${result.totalCredits} credits, ` +
        `${result.courseCount} courses counted).`
      : `My GPA is ${result.gpa.toFixed(2)} on the ${GPA_SCALES[result.scale].max}.0 scale ` +
        `(${result.totalPoints.toFixed(2)} grade points over ${result.totalCredits} credits, ` +
        `${result.courseCount} courses counted).`;
    const division = result.division ? ` Division: ${divisionName(result.division)}.` : "";
    const semesters =
      result.semesters.length > 0
        ? ` Semesters: ${result.semesters.map((s) => `${s.semester}: ${s.gpa.toFixed(2)}`).join(", ")}.`
        : "";
    const text = base + division + semesters;
    return text;
  })();

  const marksScale = isMarksScale(scale);
  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-4">
          <label htmlFor="gpaScale" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.scaleLabel}
          </label>
          <select
            id="gpaScale"
            value={scale}
            onChange={(e) => {
              if (isGpaScale(e.target.value)) handleScaleChange(e.target.value);
            }}
            className={inputClass}
          >
            {GPA_SCALE_IDS.map((s) => (
              <option key={s} value={s}>
                {dict.scaleOptions[s]}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[13px] text-muted-2">{dict.scaleHint}</p>
        </div>

        {!marksScale && (
          <details className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <summary className="cursor-pointer text-sm font-bold text-lavender-soft">
              {dict.editPointsLabel}
            </summary>
            <p className="mt-2 text-[13px] text-muted-2">{dict.editPointsHint}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Object.keys(gradePointsFor(scale)).map((letter) => (
                <div key={letter}>
                  <label
                    htmlFor={`points-${letter}`}
                    className="mb-1 block text-center text-[13px] font-bold text-lavender-soft"
                  >
                    {letter}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    id={`points-${letter}`}
                    value={customPoints[letter] ?? ""}
                    onChange={(e) => {
                      const v = parseNumber(e.target.value);
                      setCustomPoints((prev) => ({
                        ...prev,
                        [letter]: v === null ? prev[letter] : v,
                      }));
                    }}
                    className="w-full rounded-lg border border-white/20 bg-navy-950/60 px-2 py-2 text-center text-sm font-semibold text-ink focus:border-brand-light focus:outline-none"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCustomPoints({ ...GPA_SCALES[scale].grades })}
              className="mt-3 text-sm font-bold text-lavender hover:underline"
            >
              {dict.editPointsReset}
            </button>
          </details>
        )}

        <fieldset>
          <legend className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.coursesLabel}
          </legend>
          <div className="space-y-3">
            {courses.map((row, i) => (
              <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
                  <div>
                    <label
                      htmlFor={`grade-${row.id}`}
                      className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft"
                    >
                      {marksScale ? dict.marksLabel : `${dict.courseLabel} ${i + 1} — ${dict.gradeLabel}`}
                    </label>
                    {marksScale ? (
                      <input
                        type="text"
                        id={`grade-${row.id}`}
                        inputMode="decimal"
                        value={row.grade}
                        onChange={(e) => updateRow(row.id, { grade: e.target.value })}
                        placeholder="85"
                        className={inputClass}
                      />
                    ) : (
                      <select
                        id={`grade-${row.id}`}
                        value={row.grade}
                        onChange={(e) => updateRow(row.id, { grade: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">—</option>
                        {scaleGradeLetters(scale).map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor={`credits-${row.id}`}
                      className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft"
                    >
                      {dict.creditsLabel}
                    </label>
                    <input
                      type="text"
                      id={`credits-${row.id}`}
                      inputMode="decimal"
                      value={row.credits}
                      onChange={(e) => updateRow(row.id, { credits: e.target.value })}
                      placeholder="3"
                      className={inputClass}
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
                <div className="mt-3">
                  <label
                    htmlFor={`semester-${row.id}`}
                    className="mb-1.5 block text-[13px] font-semibold text-muted"
                  >
                    {dict.semesterLabel}
                  </label>
                  <input
                    type="text"
                    id={`semester-${row.id}`}
                    value={row.semester}
                    onChange={(e) => updateRow(row.id, { semester: e.target.value })}
                    placeholder="1"
                    className="w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30"
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[13px] text-muted-2">{dict.creditsHint}</p>
          {marksScale && <p className="mt-1 text-[13px] text-muted-2">{dict.marksHint}</p>}
          <p className="mt-1 text-[13px] text-muted-2">{dict.semesterHint}</p>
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
        <div ref={resultRef} className="mt-6 animate-rise" aria-live="polite">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
            <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight tabular-nums">
              {result.gpa.toFixed(2)}
              {isMarksScale(result.scale) ? "%" : ""}
            </p>
            <p className="mt-1 text-[15px] text-muted">{dict.scaleNotes[result.scale]}</p>
            {result.division && (
              <p className="mt-2 text-[15px]">
                {dict.divisionLabel}: <strong className="text-ink">{divisionName(result.division)}</strong>
              </p>
            )}
          </div>
          <StatGrid
            stats={[
              { value: String(result.totalCredits), label: dict.totalCredits },
              {
                value: result.totalPoints.toFixed(2),
                label: isMarksScale(result.scale) ? dict.totalMarksPoints : dict.totalPoints,
              },
              { value: String(result.courseCount), label: dict.courseCount },
            ]}
          />
          {result.semesters.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-extrabold">{dict.semesterGpaTitle}</h3>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full min-w-[320px] text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                      <th scope="col" className="px-4 py-3 font-bold">{dict.semesterLabel}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.resultLabel}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.totalCredits}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.courseCount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.semesters.map((s) => (
                      <tr key={s.semester} className="border-b border-white/5 last:border-0">
                        <td className="px-4 py-3 font-bold">{s.semester}</td>
                        <td className="px-4 py-3 font-bold tabular-nums">{s.gpa.toFixed(2)}</td>
                        <td className="px-4 py-3 tabular-nums">{s.totalCredits}</td>
                        <td className="px-4 py-3 tabular-nums">{s.courseCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
