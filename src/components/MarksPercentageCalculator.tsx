"use client";

import { useState } from "react";
import {
  GRADING_SYSTEMS,
  MAX_SUBJECTS,
  calculateMarksPercentage,
  calculateSubjectMarks,
  systemHasDivision,
  type GradeWordKey,
  type GradingSystem,
  type MarksResult,
  type SubjectResult,
} from "@/lib/calculators/marks";
import { formatPlainNumber, parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

interface Props {
  dict: Dictionary["marks"];
}

interface SubjectRow {
  id: number;
  name: string;
  obtained: string;
  total: string;
}

let nextId = 1;
function emptyRow(): SubjectRow {
  return { id: nextId++, name: "", obtained: "", total: "" };
}

/** Common exam totals — one tap fills both boxes. */
const PRESETS: { obtained: string; total: string; label: string }[] = [
  { obtained: "850", total: "1100", label: "850 / 1100" },
  { obtained: "720", total: "1000", label: "720 / 1000" },
  { obtained: "450", total: "600", label: "450 / 600" },
  { obtained: "380", total: "500", label: "380 / 500" },
  { obtained: "85", total: "100", label: "85 / 100" },
];

/**
 * Marks Percentage tool. Plain words only: "Marks you got" and
 * "Total marks", a hint in every blank box, live result as the
 * student types, grade + division + pass/fail, and how many more
 * marks the next grade needed. A country/grading-system selector
 * (default International) changes only the grade scale shown; the
 * percentage maths is the same everywhere. All maths in
 * lib/calculators/marks.ts.
 */
export default function MarksPercentageCalculator({ dict }: Props) {
  const [mode, setMode] = useState<"all" | "subjects">("all");
  const [system, setSystem] = useState<GradingSystem>("international");
  const [obtained, setObtained] = useState("");
  const [total, setTotal] = useState("");
  const [rows, setRows] = useState<SubjectRow[]>(() =>
    Array.from({ length: 5 }, emptyRow),
  );

  /** Grade label with its translated meaning, e.g. "优秀 (Excellent)". */
  const gradeName = (label: string, wordKey: GradeWordKey | null): string => {
    if (!wordKey) return label;
    const word = dict.gradeWords[wordKey];
    if (!word || word === label) return label;
    if (label === "Fail") return word;
    return `${label} (${word})`;
  };

  const divisionName = (r: MarksResult): string =>
    r.division === "first"
      ? dict.divisionFirst
      : r.division === "second"
        ? dict.divisionSecond
        : r.division === "third"
          ? dict.divisionThird
          : dict.divisionFail;

  const computeOutcome = (): {
    result: MarksResult | null;
    subjects: SubjectResult[];
    errorKey: keyof Dictionary["marks"]["errors"] | null;
    started: boolean;
  } => {
    if (mode === "all") {
      const started = obtained.trim() !== "" || total.trim() !== "";
      if (!started) return { result: null, subjects: [], errorKey: null, started };
      const o = parseNumber(obtained);
      const t = parseNumber(total);
      if (o === null || t === null) {
        // One box still empty: gentle prompt, not an error.
        if (obtained.trim() === "" || total.trim() === "") {
          return { result: null, subjects: [], errorKey: null, started: false };
        }
        return { result: null, subjects: [], errorKey: "notNumbers", started };
      }
      const calc = calculateMarksPercentage(o, t, system);
      if (!calc.ok) {
        return {
          result: null,
          subjects: [],
          errorKey: calc.error as keyof Dictionary["marks"]["errors"],
          started,
        };
      }
      return { result: calc.result, subjects: [], errorKey: null, started };
    }

    const filled = rows.filter(
      (r) => r.obtained.trim() !== "" || r.total.trim() !== "",
    );
    const started = filled.length > 0;
    if (!started) return { result: null, subjects: [], errorKey: null, started };
    const inputs = [];
    for (const r of filled) {
      const o = parseNumber(r.obtained);
      const t = parseNumber(r.total);
      if (o === null || t === null) {
        if (r.obtained.trim() === "" || r.total.trim() === "") {
          return { result: null, subjects: [], errorKey: null, started: false };
        }
        return { result: null, subjects: [], errorKey: "notNumbers", started };
      }
      inputs.push({ name: r.name.trim(), obtained: o, total: t });
    }
    const calc = calculateSubjectMarks(inputs, system);
    if (!calc.ok) {
      return {
        result: null,
        subjects: [],
        errorKey: calc.error as keyof Dictionary["marks"]["errors"],
        started,
      };
    }
    return { result: calc.result, subjects: calc.subjects, errorKey: null, started };
  };

  const { result, subjects, errorKey } = computeOutcome();

  const sentence = result
    ? dict.sentence
        .replace("{obtained}", formatPlainNumber(result.obtained))
        .replace("{total}", formatPlainNumber(result.total))
        .replace("{percentage}", result.percentage.toFixed(2))
    : "";

  const copyText = result
    ? `${sentence} ${dict.gradeLabel}: ${gradeName(result.grade, result.gradeWordKey)}.${
        systemHasDivision(system)
          ? ` ${dict.divisionLabel}: ${divisionName(result)}.`
          : ""
      }`
    : "";

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
  const labelClass =
    "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";

  const updateRow = (id: number, patch: Partial<SubjectRow>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const handleClear = () => {
    setObtained("");
    setTotal("");
    setRows(Array.from({ length: 5 }, emptyRow));
  };

  const handleExample = () => {
    setMode("all");
    setObtained("850");
    setTotal("1100");
  };

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      {/* Country / grading system */}
      <div className="mb-5">
        <label htmlFor="marks-system" className={labelClass}>
          {dict.systemLabel}
        </label>
        <select
          id="marks-system"
          value={system}
          onChange={(e) => setSystem(e.target.value as GradingSystem)}
          className={inputClass}
        >
          {GRADING_SYSTEMS.map((s) => (
            <option key={s} value={s}>
              {dict.systems[s]}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-[13px] text-muted-2">{dict.systemHint}</p>
      </div>

      {/* Mode toggle */}
      <div className="mb-5 grid grid-cols-2 gap-2" role="tablist" aria-label={dict.title}>
        {(
          [
            { id: "all" as const, label: dict.modeAll },
            { id: "subjects" as const, label: dict.modeSubjects },
          ]
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={
              mode === m.id
                ? "rounded-xl bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                : "rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
            }
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === "all" ? (
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="marks-obtained" className={labelClass}>
                {dict.obtainedLabel}
              </label>
              <input
                id="marks-obtained"
                type="text"
                inputMode="decimal"
                value={obtained}
                onChange={(e) => setObtained(e.target.value)}
                placeholder="e.g. 850"
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.obtainedHint}</p>
            </div>
            <div>
              <label htmlFor="marks-total" className={labelClass}>
                {dict.totalLabel}
              </label>
              <input
                id="marks-total"
                type="text"
                inputMode="decimal"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                placeholder="e.g. 1100"
                className={inputClass}
              />
              <p className="mt-1.5 text-[13px] text-muted-2">{dict.totalHint}</p>
            </div>
          </div>
          <p className="mt-4 text-[13px] font-bold text-muted">{dict.presetsLabel}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setObtained(p.obtained);
                  setTotal(p.total);
                }}
                className="rounded-full border border-brand-light/40 bg-brand/15 px-4 py-2 text-sm font-bold text-lavender-soft transition hover:bg-brand/25"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <fieldset>
          <legend className={labelClass}>{dict.subjectsLabel}</legend>
          <div className="space-y-3">
            {rows.map((row, i) => {
              const o = parseNumber(row.obtained);
              const t = parseNumber(row.total);
              const pct =
                o !== null && t !== null && t > 0 && o <= t
                  ? ((o / t) * 100).toFixed(2)
                  : null;
              return (
                <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="grid grid-cols-[1fr_auto] items-end gap-3 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor={`subject-name-${row.id}`} className={labelClass}>
                        {dict.subjectNameLabel}
                      </label>
                      <input
                        id={`subject-name-${row.id}`}
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(row.id, { name: e.target.value })}
                        placeholder={dict.subjectNameHint}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`subject-obtained-${row.id}`} className={labelClass}>
                        {dict.obtainedLabel}
                      </label>
                      <input
                        id={`subject-obtained-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        value={row.obtained}
                        onChange={(e) => updateRow(row.id, { obtained: e.target.value })}
                        placeholder="e.g. 85"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`subject-total-${row.id}`} className={labelClass}>
                        {dict.totalLabel}
                      </label>
                      <input
                        id={`subject-total-${row.id}`}
                        type="text"
                        inputMode="decimal"
                        value={row.total}
                        onChange={(e) => updateRow(row.id, { total: e.target.value })}
                        placeholder="e.g. 100"
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                      disabled={rows.length <= 1}
                      aria-label={`${dict.removeSubject} ${i + 1}`}
                      className="rounded-xl border border-white/20 bg-white/5 px-3 py-3.5 text-base font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40"
                    >
                      &times;
                    </button>
                  </div>
                  {pct !== null && (
                    <p className="mt-2 text-sm font-bold text-lavender-soft tabular-nums">
                      {pct}%
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[13px] text-muted-2">{dict.subjectsHint}</p>
          <button
            type="button"
            onClick={() => setRows((prev) => [...prev, emptyRow()])}
            disabled={rows.length >= MAX_SUBJECTS}
            className="mt-3 rounded-xl border border-brand-light/40 bg-brand/15 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-brand/25 disabled:opacity-40"
          >
            + {dict.addSubject}
          </button>
        </fieldset>
      )}

      {errorKey && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
          {dict.errors[errorKey]}
        </p>
      )}

      <p className="mt-5 text-sm text-muted">
        {dict.tryExample}{" "}
        <button type="button" onClick={handleExample} className="font-bold text-lavender hover:underline">
          {dict.tryButton}
        </button>
      </p>

      <div className="mt-4">
        <button
          type="button"
          onClick={handleClear}
          className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10"
        >
          {dict.clear}
        </button>
      </div>

      {/* Live result */}
      <div className="mt-6" aria-live="polite">
        {!result && !errorKey && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-[15px] text-muted">
            {dict.promptEmpty}
          </p>
        )}
        {result && (
          <div className="animate-rise">
            <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 sm:p-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">
                {dict.resultLabel}
              </p>
              <p className="mt-2 text-[clamp(36px,7vw,56px)] font-extrabold leading-tight tracking-tight tabular-nums">
                {result.percentage.toFixed(2)}%
              </p>
              <p className="mt-1 text-[16px] font-semibold text-ink">
                {dict.gradeLabel}: {gradeName(result.grade, result.gradeWordKey)}
                {systemHasDivision(system) && <> · {divisionName(result)}</>} ·{" "}
                {result.passed ? dict.passLabel : dict.failLabel}
              </p>
              {result.gpaPoints !== null && (
                <p className="mt-1 text-[15px] font-semibold text-lavender-soft">
                  {dict.usaGpa.replace("{gpa}", result.gpaPoints.toFixed(1))}
                </p>
              )}
              <p className="mt-2 text-[15px] text-muted">{sentence}</p>
              <p className="mt-2 text-[15px] font-semibold text-lavender-soft">
                {result.nextGrade
                  ? dict.nextGrade
                      .replace(
                        "{grade}",
                        gradeName(result.nextGrade, result.nextGradeWordKey),
                      )
                      .replace("{marks}", formatPlainNumber(result.marksNeededForNextGrade))
                  : dict.topGrade}
              </p>
              <p className="mt-3 text-[13px] text-muted-2">
                {dict.systemNotes[system]}
              </p>
            </div>

            <StatGrid
              stats={[
                { value: formatPlainNumber(result.obtained), label: dict.totalObtained },
                { value: formatPlainNumber(result.total), label: dict.totalTotal },
                ...(subjects.length > 0
                  ? [{ value: String(subjects.length), label: dict.subjectCount }]
                  : []),
              ]}
            />

            {subjects.length > 0 && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full min-w-[340px] text-left text-[15px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                      <th scope="col" className="px-4 py-3 font-bold">{dict.subjectColumn}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.marksColumn}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.percentColumn}</th>
                      <th scope="col" className="px-4 py-3 font-bold">{dict.gradeLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.map((s, i) => (
                      <tr key={i} className="border-b border-white/5 last:border-0">
                        <td className="px-4 py-3 font-bold">{s.name || `${i + 1}`}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {formatPlainNumber(s.obtained)} / {formatPlainNumber(s.total)}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {s.percentage.toFixed(2)}%
                        </td>
                        <td className="px-4 py-3 font-bold">
                          {gradeName(s.grade, s.gradeWordKey)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <ResultActions
              text={copyText}
              copyLabel={dict.copy}
              copiedLabel={dict.copied}
              shareLabel={dict.share}
              sharedLabel={dict.shared}
            />
          </div>
        )}
      </div>
    </CalculatorShell>
  );
}
