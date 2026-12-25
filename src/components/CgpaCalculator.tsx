"use client";

import { useState } from "react";
import {
  CGPA_RULES,
  LETTER_POINTS,
  MAX_ROWS,
  REPEAT_POLICIES,
  cgpaFromSemesters,
  cgpaToPercentage,
  gradeFromMarks,
  percentageToCgpa,
  repeatedCourseCgpa,
  scaleMax,
  semesterGpa,
  targetCgpa,
  type CgpaRule,
  type GradeScaleId,
  type RepeatPolicy,
} from "@/lib/calculators/cgpa";
import { formatPlainNumber, parseNumber } from "@/lib/numbers";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import CalculatorShell from "./CalculatorShell";
import ResultActions from "./ResultActions";
import StatGrid from "./StatGrid";

type Mode = "convert" | "semester" | "cgpa" | "percentToGpa" | "target" | "grade" | "repeat";
const MODES: Mode[] = ["convert", "semester", "cgpa", "percentToGpa", "target", "grade", "repeat"];

interface SubjectRow { id: number; name: string; credits: string; points: string; letter: string }
interface SemesterRow { id: number; name: string; gpa: string; credits: string }

let nextId = 1;
const subject = (name = "", credits = "", points = ""): SubjectRow => ({ id: nextId++, name, credits, points, letter: "" });
const semester = (name = "", gpa = "", credits = ""): SemesterRow => ({ id: nextId++, name, gpa, credits });

const exampleSubjects = () => [subject("", "3", "4.0"), subject("", "4", "3.0"), subject("", "3", "3.7")];
const exampleSemesters = () => [semester("", "3.00", "30"), semester("", "3.60", "15")];

/**
 * CGPA tool — seven modes, one at a time. First screen is one
 * plain question with a big input and a pre-filled example result
 * so anyone can see what happens before typing. Small clean tabs,
 * only the chosen mode's fields, a plain-words explanation line
 * per mode, hints in every box. All maths in lib/calculators/cgpa.ts.
 */
export default function CgpaCalculator({ dict }: { dict: Dictionary["cgpa"] }) {
  const [mode, setMode] = useState<Mode>("convert");
  const [scale, setScale] = useState<GradeScaleId>("four");
  const [customMax, setCustomMax] = useState("7");

  // Pre-filled examples: a result is visible before typing anything.
  const [cgpa, setCgpa] = useState("8.5");
  const [rule, setRule] = useState<CgpaRule>("common10");
  const [percentage, setPercentage] = useState("85");
  const [subjects, setSubjects] = useState<SubjectRow[]>(exampleSubjects);
  const [semesters, setSemesters] = useState<SemesterRow[]>(exampleSemesters);
  const [currentCgpa, setCurrentCgpa] = useState("3.00");
  const [completedCredits, setCompletedCredits] = useState("60");
  const [upcomingCredits, setUpcomingCredits] = useState("15");
  const [target, setTarget] = useState("3.20");
  const [obtained, setObtained] = useState("850");
  const [total, setTotal] = useState("1100");
  const [repeatCurrent, setRepeatCurrent] = useState("3.00");
  const [repeatCompleted, setRepeatCompleted] = useState("60");
  const [courseCredits, setCourseCredits] = useState("3");
  const [oldPoints, setOldPoints] = useState("2.0");
  const [newPoints, setNewPoints] = useState("4.0");
  const [policy, setPolicy] = useState<RepeatPolicy>("replace");

  const max = scaleMax(scale, parseNumber(customMax) ?? 0);
  const needsScale = mode === "semester" || mode === "cgpa" || mode === "target" || mode === "repeat";

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
  const bigInputClass =
    "w-full rounded-2xl border border-white/20 bg-navy-950/60 px-5 py-5 text-center text-3xl font-extrabold text-ink tabular-nums transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";
  const labelClass = "mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft";
  const hintClass = "mt-1.5 text-[13px] text-muted-2";

  type Outcome = {
    big: string | null;
    label: string;
    lines: string[];
    stats: { value: string; label: string }[];
    error: string | null;
    copy: string;
  };
  const empty: Outcome = { big: null, label: "", lines: [], stats: [], error: null, copy: "" };
  const err = (key: keyof Dictionary["cgpa"]["errors"]): Outcome => ({ ...empty, error: dict.errors[key] });

  const compute = (): Outcome => {
    if (mode === "convert") {
      if (cgpa.trim() === "") return empty;
      const v = parseNumber(cgpa);
      if (v === null) return err("notNumbers");
      const r = cgpaToPercentage(v, rule);
      if (!r.ok) return err(r.error);
      const pct = r.result.percentage.toFixed(2);
      const sentence = dict.sentenceConvert.replace("{cgpa}", formatPlainNumber(v)).replace("{percentage}", pct);
      return {
        big: `${pct}%`,
        label: dict.resultPercentage,
        lines: [sentence, dict.ruleNotes[rule], ...(r.result.isEstimate ? [dict.estimateNote] : [])],
        stats: [],
        error: null,
        copy: sentence,
      };
    }
    if (mode === "percentToGpa") {
      if (percentage.trim() === "") return empty;
      const v = parseNumber(percentage);
      if (v === null) return err("notNumbers");
      const r = percentageToCgpa(v, rule);
      if (!r.ok) return err(r.error);
      const g = r.result.cgpa.toFixed(2);
      const sentence = dict.sentencePercent.replace("{percentage}", formatPlainNumber(v)).replace("{cgpa}", g);
      return {
        big: g,
        label: `${dict.resultCgpa} / ${formatPlainNumber(r.result.maxCgpa)}`,
        lines: [sentence, dict.ruleNotes[rule], ...(r.result.isEstimate ? [dict.estimateNote] : [])],
        stats: [],
        error: null,
        copy: sentence,
      };
    }
    if (mode === "semester" || mode === "cgpa") {
      const rows =
        mode === "semester"
          ? subjects.filter((s) => s.credits.trim() !== "" || s.points.trim() !== "")
          : semesters.filter((s) => s.gpa.trim() !== "" || s.credits.trim() !== "");
      if (rows.length === 0) return empty;
      const partial =
        mode === "semester"
          ? subjects.some((s) => (s.credits.trim() === "") !== (s.points.trim() === ""))
          : semesters.some((s) => (s.gpa.trim() === "") !== (s.credits.trim() === ""));
      if (partial) return empty;
      const r =
        mode === "semester"
          ? semesterGpa(
              subjects
                .filter((s) => s.credits.trim() !== "")
                .map((s) => ({ name: s.name, credits: parseNumber(s.credits) ?? NaN, points: parseNumber(s.points) ?? NaN })),
              max,
            )
          : cgpaFromSemesters(
              semesters
                .filter((s) => s.gpa.trim() !== "")
                .map((s) => ({ name: s.name, gpa: parseNumber(s.gpa) ?? NaN, credits: parseNumber(s.credits) ?? NaN })),
              max,
            );
      if (!r.ok) return err(r.error);
      const label = mode === "semester" ? dict.resultGpa : dict.resultOverallCgpa;
      return {
        big: r.result.gpa.toFixed(2),
        label: `${label} / ${formatPlainNumber(max)}`,
        lines: [],
        stats: [
          { value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits },
          { value: formatPlainNumber(r.result.totalPoints), label: dict.totalPoints },
          { value: String(r.result.rowCount), label: dict.rowCount },
        ],
        error: null,
        copy: `${label}: ${r.result.gpa.toFixed(2)} / ${formatPlainNumber(max)} (${dict.totalCredits}: ${formatPlainNumber(r.result.totalCredits)})`,
      };
    }
    if (mode === "target") {
      const vals = [currentCgpa, completedCredits, upcomingCredits, target];
      if (vals.some((v) => v.trim() === "")) return empty;
      const nums = vals.map((v) => parseNumber(v));
      if (nums.some((n) => n === null)) return err("notNumbers");
      const r = targetCgpa(nums[0]!, nums[1]!, nums[2]!, nums[3]!, max);
      if (!r.ok) return err(r.error);
      const lines = r.result.possible
        ? [r.result.requiredGpa < nums[0]! ? dict.alreadyNote : dict.possibleNote]
        : [dict.impossibleNote.replace("{max}", r.result.maxAchievableCgpa.toFixed(2))];
      return {
        big: r.result.possible ? r.result.requiredGpa.toFixed(2) : r.result.maxAchievableCgpa.toFixed(2),
        label: r.result.possible ? `${dict.resultRequired} / ${formatPlainNumber(max)}` : `${dict.resultOverallCgpa} / ${formatPlainNumber(max)}`,
        lines,
        stats: [],
        error: null,
        copy: `${dict.resultRequired}: ${r.result.requiredGpa.toFixed(2)} / ${formatPlainNumber(max)}`,
      };
    }
    if (mode === "grade") {
      if (obtained.trim() === "" || total.trim() === "") return empty;
      const o = parseNumber(obtained);
      const t = parseNumber(total);
      if (o === null || t === null) return err("notNumbers");
      const r = gradeFromMarks(o, t);
      if (!r.ok) return err(r.error);
      return {
        big: r.result.grade === "Fail" ? dict.failLabel : r.result.grade,
        label: `${dict.resultGrade} · ${r.result.percentage.toFixed(2)}% · ${r.result.passed ? dict.passLabel : dict.failLabel}`,
        lines: [dict.gradeScaleNote],
        stats: [],
        error: null,
        copy: `${dict.resultGrade}: ${r.result.grade} (${r.result.percentage.toFixed(2)}%)`,
      };
    }
    // repeat
    const vals = [repeatCurrent, repeatCompleted, courseCredits, oldPoints, newPoints];
    if (vals.some((v) => v.trim() === "")) return empty;
    const nums = vals.map((v) => parseNumber(v));
    if (nums.some((n) => n === null)) return err("notNumbers");
    const r = repeatedCourseCgpa(nums[0]!, nums[1]!, nums[2]!, nums[3]!, nums[4]!, policy, max);
    if (!r.ok) return err(r.error);
    return {
      big: r.result.newCgpa.toFixed(2),
      label: `${dict.resultNewCgpa} / ${formatPlainNumber(max)}`,
      lines: [dict.policies[policy]],
      stats: [{ value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits }],
      error: null,
      copy: `${dict.resultNewCgpa}: ${r.result.newCgpa.toFixed(2)} / ${formatPlainNumber(max)}`,
    };
  };

  const outcome = compute();

  const clearMode = () => {
    if (mode === "convert") setCgpa("");
    else if (mode === "percentToGpa") setPercentage("");
    else if (mode === "semester") setSubjects([subject(), subject(), subject()]);
    else if (mode === "cgpa") setSemesters([semester(), semester()]);
    else if (mode === "target") { setCurrentCgpa(""); setCompletedCredits(""); setUpcomingCredits(""); setTarget(""); }
    else if (mode === "grade") { setObtained(""); setTotal(""); }
    else { setRepeatCurrent(""); setRepeatCompleted(""); setCourseCredits(""); setOldPoints(""); setNewPoints(""); }
  };

  const exampleMode = () => {
    if (mode === "convert") { setCgpa("8.5"); setRule("common10"); }
    else if (mode === "percentToGpa") { setPercentage("85"); setRule("common10"); }
    else if (mode === "semester") setSubjects(exampleSubjects());
    else if (mode === "cgpa") setSemesters(exampleSemesters());
    else if (mode === "target") { setCurrentCgpa("3.00"); setCompletedCredits("60"); setUpcomingCredits("15"); setTarget("3.20"); }
    else if (mode === "grade") { setObtained("850"); setTotal("1100"); }
    else { setRepeatCurrent("3.00"); setRepeatCompleted("60"); setCourseCredits("3"); setOldPoints("2.0"); setNewPoints("4.0"); setPolicy("replace"); }
  };

  const field = (
    id: string, label: string, hint: string, value: string,
    set: (v: string) => void, placeholder: string, big = false,
  ) => (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id} type="text" inputMode="decimal" value={value}
        onChange={(e) => set(e.target.value)} placeholder={placeholder}
        className={big ? bigInputClass : inputClass}
      />
      <p className={hintClass}>{hint}</p>
    </div>
  );

  const ruleSelect = (
    <div className="mt-5">
      <label htmlFor="cgpa-rule" className={labelClass}>{dict.ruleLabel}</label>
      <select id="cgpa-rule" value={rule} onChange={(e) => setRule(e.target.value as CgpaRule)} className={inputClass}>
        {CGPA_RULES.map((r) => (
          <option key={r} value={r}>{dict.rules[r]}</option>
        ))}
      </select>
      <p className={hintClass}>{dict.ruleHint}</p>
    </div>
  );

  const letters = scale !== "custom" ? Object.keys(LETTER_POINTS[scale]) : [];

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      {/* Mode tabs — small, clean, one mode at a time */}
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label={dict.title}>
        {MODES.map((m) => (
          <button
            key={m} type="button" role="tab" aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={
              mode === m
                ? "rounded-full bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-3 py-2.5 text-center text-sm font-extrabold text-white shadow-lg shadow-brand/40"
                : "rounded-full border border-white/20 bg-white/5 px-3 py-2.5 text-center text-sm font-bold text-lavender-soft transition hover:bg-white/10"
            }
          >
            {dict.modes[m]}
          </button>
        ))}
      </div>

      <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[14.5px] leading-relaxed text-muted">
        {dict.modeHelp[mode]}
      </p>

      {needsScale && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cgpa-scale" className={labelClass}>{dict.scaleLabel}</label>
            <select id="cgpa-scale" value={scale} onChange={(e) => setScale(e.target.value as GradeScaleId)} className={inputClass}>
              {(["four", "five", "ten", "custom"] as GradeScaleId[]).map((s) => (
                <option key={s} value={s}>{dict.scales[s]}</option>
              ))}
            </select>
            <p className={hintClass}>{dict.scaleHint}</p>
          </div>
          {scale === "custom" &&
            field("cgpa-custom-max", dict.customMaxLabel, dict.customMaxHint, customMax, setCustomMax, "e.g. 7")}
        </div>
      )}

      <div className="mt-5">
        {mode === "convert" && (
          <div>
            {field("cgpa-value", dict.cgpaLabel, dict.cgpaHint, cgpa, setCgpa, "e.g. 8.5", true)}
            {ruleSelect}
            <p className="mt-4 text-sm text-muted">
              {dict.tryExample}{" "}
              <button type="button" onClick={() => setRule("cbse95")} className="font-bold text-lavender hover:underline">
                {dict.rules.cbse95}
              </button>
            </p>
          </div>
        )}

        {mode === "percentToGpa" && (
          <div>
            {field("cgpa-percentage", dict.percentageLabel, dict.percentageHint, percentage, setPercentage, "e.g. 85", true)}
            {ruleSelect}
          </div>
        )}

        {mode === "semester" && (
          <fieldset>
            <legend className={labelClass}>{dict.subjectsLabel}</legend>
            <div className="space-y-3">
              {subjects.map((row, i) => (
                <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1.2fr_0.8fr_0.9fr_0.9fr_auto]">
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor={`subj-name-${row.id}`} className={labelClass}>{dict.subjectNameLabel}</label>
                      <input id={`subj-name-${row.id}`} type="text" value={row.name} placeholder={dict.subjectNameHint}
                        onChange={(e) => setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r)))}
                        className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor={`subj-credits-${row.id}`} className={labelClass}>{dict.creditsLabel}</label>
                      <input id={`subj-credits-${row.id}`} type="text" inputMode="decimal" value={row.credits} placeholder={dict.creditsHint}
                        onChange={(e) => setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, credits: e.target.value } : r)))}
                        className={inputClass} />
                    </div>
                    {letters.length > 0 && (
                      <div>
                        <label htmlFor={`subj-letter-${row.id}`} className={labelClass}>{dict.letterLabel}</label>
                        <select id={`subj-letter-${row.id}`} value={row.letter} className={inputClass}
                          onChange={(e) => {
                            const letter = e.target.value;
                            const pts = scale !== "custom" && letter ? String(LETTER_POINTS[scale][letter]) : row.points;
                            setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, letter, points: pts } : r)));
                          }}>
                          <option value="">{dict.letterNone}</option>
                          {letters.map((l) => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div>
                      <label htmlFor={`subj-points-${row.id}`} className={labelClass}>{dict.pointsLabel}</label>
                      <input id={`subj-points-${row.id}`} type="text" inputMode="decimal" value={row.points} placeholder={dict.pointsHint}
                        onChange={(e) => setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, points: e.target.value, letter: "" } : r)))}
                        className={inputClass} />
                    </div>
                    <button type="button" aria-label={`${dict.removeRow} ${i + 1}`}
                      disabled={subjects.length <= 1}
                      onClick={() => setSubjects((p) => p.filter((r) => r.id !== row.id))}
                      className="rounded-xl border border-white/20 bg-white/5 px-3 py-3.5 text-base font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40">
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className={hintClass}>{dict.rowsHint}</p>
            <button type="button" disabled={subjects.length >= MAX_ROWS}
              onClick={() => setSubjects((p) => [...p, subject()])}
              className="mt-3 rounded-xl border border-brand-light/40 bg-brand/15 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:bg-brand/25 disabled:opacity-40">
              + {dict.addSubject}
            </button>
          </fieldset>
        )}

        {mode === "cgpa" && (
          <fieldset>
            <legend className={labelClass}>{dict.semestersLabel}</legend>
            <div className="space-y-3">
              {semesters.map((row, i) => (
                <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor={`sem-name-${row.id}`} className={labelClass}>{dict.semesterNameLabel}</label>
                      <input id={`sem-name-${row.id}`} type="text" value={row.name} placeholder={dict.semesterNameHint}
                        onChange={(e) => setSemesters((p) => p.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r)))}
                        className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor={`sem-gpa-${row.id}`} className={labelClass}>{dict.semesterGpaLabel}</label>
                      <input id={`sem-gpa-${row.id}`} type="text" inputMode="decimal" value={row.gpa} placeholder={dict.semesterGpaHint}
                        onChange={(e) => setSemesters((p) => p.map((r) => (r.id === row.id ? { ...r, gpa: e.target.value } : r)))}
                        className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor={`sem-credits-${row.id}`} className={labelClass}>{dict.creditsLabel}</label>
                      <input id={`sem-credits-${row.id}`} type="text" inputMode="decimal" value={row.credits} placeholder={dict.creditsHint}
                        onChange={(e) => setSemesters((p) => p.map((r) => (r.id === row.id ? { ...r, credits: e.target.value } : r)))}
                        className={inputClass} />
                    </div>
                    <button type="button" aria-label={`${dict.removeRow} ${i + 1}`}
                      disabled={semesters.length <= 1}
                      onClick={() => setSemesters((p) => p.filter((r) => r.id !== row.id))}
                      className="rounded-xl border border-white/20 bg-white/5 px-3 py-3.5 text-base font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40">
                      &times;
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className={hintClass}>{dict.rowsHint}</p>
            <button type="button" disabled={semesters.length >= MAX_ROWS}
              onClick={() => setSemesters((p) => [...p, semester()])}
              className="mt-3 rounded-xl border border-brand-light/40 bg-brand/15 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:bg-brand/25 disabled:opacity-40">
              + {dict.addSemester}
            </button>
          </fieldset>
        )}

        {mode === "target" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {field("target-current", dict.currentCgpaLabel, dict.currentCgpaHint, currentCgpa, setCurrentCgpa, "e.g. 3.00")}
            {field("target-completed", dict.completedCreditsLabel, dict.completedCreditsHint, completedCredits, setCompletedCredits, "e.g. 60")}
            {field("target-upcoming", dict.upcomingCreditsLabel, dict.upcomingCreditsHint, upcomingCredits, setUpcomingCredits, "e.g. 15")}
            {field("target-want", dict.targetLabel, dict.targetHint, target, setTarget, "e.g. 3.50")}
          </div>
        )}

        {mode === "grade" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {field("grade-obtained", dict.obtainedLabel, dict.obtainedHint, obtained, setObtained, "e.g. 850", true)}
            {field("grade-total", dict.totalLabel, dict.totalHint, total, setTotal, "e.g. 1100", true)}
          </div>
        )}

        {mode === "repeat" && (
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("repeat-current", dict.currentCgpaLabel, dict.currentCgpaHint, repeatCurrent, setRepeatCurrent, "e.g. 3.00")}
              {field("repeat-completed", dict.completedCreditsLabel, dict.completedCreditsHint, repeatCompleted, setRepeatCompleted, "e.g. 60")}
              {field("repeat-course", dict.courseCreditsLabel, dict.courseCreditsHint, courseCredits, setCourseCredits, "e.g. 3")}
              {field("repeat-old", dict.oldPointsLabel, dict.oldPointsHint, oldPoints, setOldPoints, "e.g. 2.0")}
              {field("repeat-new", dict.newPointsLabel, dict.newPointsHint, newPoints, setNewPoints, "e.g. 4.0")}
            </div>
            <div className="mt-5">
              <label htmlFor="repeat-policy" className={labelClass}>{dict.policyLabel}</label>
              <select id="repeat-policy" value={policy} onChange={(e) => setPolicy(e.target.value as RepeatPolicy)} className={inputClass}>
                {REPEAT_POLICIES.map((p) => (
                  <option key={p} value={p}>{dict.policies[p]}</option>
                ))}
              </select>
              <p className={hintClass}>{dict.policyHint}</p>
            </div>
          </div>
        )}
      </div>

      {outcome.error && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
          {outcome.error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={exampleMode}
          className="rounded-2xl border border-brand-light/40 bg-brand/15 px-6 py-3.5 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-brand/25">
          {dict.exampleButton}
        </button>
        <button type="button" onClick={clearMode}
          className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10">
          {dict.clear}
        </button>
      </div>

      {/* Live result — big and clear */}
      <div className="mt-6" aria-live="polite">
        {!outcome.big && !outcome.error && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-[15px] text-muted">
            {dict.promptEmpty}
          </p>
        )}
        {outcome.big && (
          <div className="animate-rise">
            <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 text-center sm:p-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{outcome.label}</p>
              <p className="mt-2 text-[clamp(44px,9vw,68px)] font-extrabold leading-tight tracking-tight tabular-nums">
                {outcome.big}
              </p>
              {outcome.lines.map((line, i) => (
                <p key={i} className={i === 0 ? "mt-1 text-[16px] font-semibold text-ink" : "mt-2 text-[13.5px] text-muted-2"}>
                  {line}
                </p>
              ))}
            </div>
            {outcome.stats.length > 0 && <StatGrid stats={outcome.stats} />}
            <ResultActions
              text={outcome.copy}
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
