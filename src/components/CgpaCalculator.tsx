"use client";

import { useState } from "react";
import {
  COMMON_GRADE_TABLE_4,
  COUNTRY_PRESETS,
  GRADE_SCALES,
  LETTER_POINTS,
  MAX_ROWS,
  REPEAT_POLICIES,
  cgpaFromSemesters,
  convertCgpaToPercentage,
  convertPercentageToCgpa,
  gradeFromMarks,
  percentageToGradePoints,
  previousPlusCurrent,
  repeatedCourseCgpa,
  scaleMax,
  semesterGpa,
  targetPlan,
  weightedGrade,
  type ConversionFormula,
  type CountryPresetId,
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
interface ComponentRow { id: number; name: string; score: string; weight: string }
interface LetterRow { id: number; letter: string; points: string }
interface TableRow { id: number; minPercent: string; points: string; letter: string }

let nextId = 1;
const subject = (name = "", credits = "", points = ""): SubjectRow => ({ id: nextId++, name, credits, points, letter: "" });
const semester = (name = "", gpa = "", credits = ""): SemesterRow => ({ id: nextId++, name, gpa, credits });
const component = (name: string, score: string, weight: string): ComponentRow => ({ id: nextId++, name, score, weight });
const letterRow = (letter: string, points: string): LetterRow => ({ id: nextId++, letter, points });
const tableRow = (minPercent: string, points: string, letter: string): TableRow => ({ id: nextId++, minPercent, points, letter });

const exampleSubjects = () => [subject("", "3", "4.0"), subject("", "4", "3.0"), subject("", "3", "3.7")];
const exampleSemesters = () => [semester("", "3.00", "30"), semester("", "3.60", "15")];

/**
 * CGPA tool — seven tools as clear cards, one at a time. First
 * screen is one plain question with a big input and a pre-filled
 * example result so anyone can see what happens before typing.
 * Country choice is only a scale shortcut (no university
 * database, no invented rules); conversion never guesses a
 * percentage without the visitor's own formula. All maths in
 * lib/calculators/cgpa.ts. Calculations run on the device only.
 */
export default function CgpaCalculator({ dict }: { dict: Dictionary["cgpa"] }) {
  const [mode, setMode] = useState<Mode>("convert");
  const [country, setCountry] = useState<CountryPresetId>("international");
  const [scale, setScale] = useState<GradeScaleId>("four");
  const [convScale, setConvScale] = useState<GradeScaleId>("ten");
  const [customMax, setCustomMax] = useState("7");
  const [passPoints, setPassPoints] = useState("");

  // Pre-filled examples: a result is visible before typing anything.
  const [cgpa, setCgpa] = useState("8.5");
  const [formula, setFormula] = useState<ConversionFormula>("times10");
  const [multiplier, setMultiplier] = useState("9.5");
  const [percentage, setPercentage] = useState("85");
  const [tableMethod, setTableMethod] = useState<"formula" | "commonTable" | "customTable">("formula");
  const [customTable, setCustomTable] = useState<TableRow[]>(() =>
    COMMON_GRADE_TABLE_4.map((r) => tableRow(String(r.minPercent), String(r.points), r.letter)),
  );
  const [subjects, setSubjects] = useState<SubjectRow[]>(exampleSubjects);
  const [customLetters, setCustomLetters] = useState<LetterRow[]>(() => [letterRow("A", "7"), letterRow("B", "5"), letterRow("C", "4"), letterRow("F", "0")]);
  const [cgpaSubMode, setCgpaSubMode] = useState<"semesters" | "previous">("semesters");
  const [semesters, setSemesters] = useState<SemesterRow[]>(exampleSemesters);
  const [prevCgpa, setPrevCgpa] = useState("3.00");
  const [prevCredits, setPrevCredits] = useState("60");
  const [currGpa, setCurrGpa] = useState("3.60");
  const [currCredits, setCurrCredits] = useState("15");
  const [currentCgpa, setCurrentCgpa] = useState("3.00");
  const [completedCredits, setCompletedCredits] = useState("60");
  const [remainingSemesters, setRemainingSemesters] = useState("4");
  const [creditsPerSemester, setCreditsPerSemester] = useState("15");
  const [target, setTarget] = useState("3.20");
  const [gradeSubMode, setGradeSubMode] = useState<"components" | "marks">("components");
  const [components, setComponents] = useState<ComponentRow[]>(() => [
    component(dict.componentNames.assignment, "80", "20"),
    component(dict.componentNames.quiz, "70", "10"),
    component(dict.componentNames.midterm, "75", "30"),
    component(dict.componentNames.final, "85", "40"),
  ]);
  const [obtained, setObtained] = useState("850");
  const [total, setTotal] = useState("1100");
  const [repeatCurrent, setRepeatCurrent] = useState("3.00");
  const [repeatCompleted, setRepeatCompleted] = useState("60");
  const [courseCredits, setCourseCredits] = useState("3");
  const [oldPoints, setOldPoints] = useState("2.0");
  const [newPoints, setNewPoints] = useState("4.0");
  const [policy, setPolicy] = useState<RepeatPolicy>("replace");
  // Pre-filled numbers are a demonstration. Until the visitor
  // changes anything in a mode, its result is labelled as an
  // example so it is never mistaken for their own result.
  const [editedModes, setEditedModes] = useState<Record<string, boolean>>({});
  const markEdited = () =>
    setEditedModes((p) => (p[mode] ? p : { ...p, [mode]: true }));

  const max = scaleMax(scale, parseNumber(customMax) ?? 0);
  const convMax = scaleMax(convScale, parseNumber(customMax) ?? 0);
  // Country only sets the starting scale. Every scale stays
  // selectable for every country, because universities within a
  // country differ (e.g. a 7.0 or 4.3 student must not be locked
  // out by picking their country first).
  const scaleOptions: GradeScaleId[] = GRADE_SCALES;
  const needsScale = mode === "semester" || mode === "cgpa" || mode === "target" || mode === "repeat";
  const needsConvScale = mode === "convert" || (mode === "percentToGpa" && tableMethod === "formula");

  // A 10-point formula never applies to another scale: fall back
  // to the labelled proportion estimate instead of guessing.
  const tenOnly: ConversionFormula[] = ["times10", "cbse95", "minus075", "minus05"];
  const effectiveFormula: ConversionFormula =
    tenOnly.includes(formula) && convMax !== 10 ? "proportion" : formula;
  const formulaOptions: ConversionFormula[] =
    convMax === 10
      ? ["times10", "cbse95", "minus075", "minus05", "proportion", "customMultiplier", "unknown"]
      : ["proportion", "customMultiplier", "unknown"];

  const pickCountry = (id: CountryPresetId) => {
    setCountry(id);
    const p = COUNTRY_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setScale(p.defaultScale);
    setConvScale(p.defaultScale);
    if (id === "uk") setCustomMax("100");
    else if (customMax === "100") setCustomMax("7");
    if (p.defaultScale === "ten") setFormula("times10");
    else setFormula("proportion");
  };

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
    breakdown: string[];
    stats: { value: string; label: string }[];
    chart: { label: string; value: number }[];
    plan: string[];
    special: { title: string; text: string } | null;
    error: string | null;
    copy: string;
  };
  const empty: Outcome = { big: null, label: "", lines: [], breakdown: [], stats: [], chart: [], plan: [], special: null, error: null, copy: "" };
  const err = (key: keyof Dictionary["cgpa"]["errors"]): Outcome => ({ ...empty, error: dict.errors[key] });
  const passLine = (gpa: number): string[] => {
    const p = parseNumber(passPoints);
    if (p === null || passPoints.trim() === "") return [];
    return [`${dict.passPointsLabel}: ${formatPlainNumber(p)} · ${gpa >= p ? dict.passLabel : dict.failLabel}`];
  };

  const compute = (): Outcome => {
    if (mode === "convert") {
      if (cgpa.trim() === "") return empty;
      const v = parseNumber(cgpa);
      if (v === null) return err("notNumbers");
      if (effectiveFormula === "unknown") {
        if (v < 0 || v > convMax) return err("cgpaOutOfRange");
        return { ...empty, special: { title: dict.unknownRuleTitle, text: dict.formulaNotes.unknown } };
      }
      const mult = effectiveFormula === "customMultiplier" ? parseNumber(multiplier) ?? NaN : undefined;
      const r = convertCgpaToPercentage(v, convMax, effectiveFormula, mult);
      if (!r.ok) return err(r.error);
      const pct = r.result.percentage.toFixed(2);
      const sentence = dict.sentenceConvert.replace("{cgpa}", formatPlainNumber(v)).replace("{percentage}", pct);
      const step =
        effectiveFormula === "proportion"
          ? `${formatPlainNumber(v)} ÷ ${formatPlainNumber(convMax)} × 100 = ${pct}%`
          : effectiveFormula === "minus075"
            ? `(${formatPlainNumber(v)} − 0.75) × 10 = ${pct}%`
            : effectiveFormula === "minus05"
              ? `(${formatPlainNumber(v)} − 0.5) × 10 = ${pct}%`
              : `${formatPlainNumber(v)} × ${formatPlainNumber(effectiveFormula === "times10" ? 10 : effectiveFormula === "cbse95" ? 9.5 : mult ?? 0)} = ${pct}%`;
      return {
        ...empty,
        big: `${pct}%`,
        label: dict.resultPercentage,
        lines: [sentence, dict.formulaNotes[effectiveFormula], ...(r.result.isEstimate ? [dict.estimateNote] : [])],
        breakdown: [step],
        stats: [{ value: formatPlainNumber(convMax), label: dict.scaleStatLabel }],
        copy: sentence,
      };
    }
    if (mode === "percentToGpa") {
      if (percentage.trim() === "") return empty;
      const v = parseNumber(percentage);
      if (v === null) return err("notNumbers");
      if (tableMethod !== "formula") {
        const table =
          tableMethod === "commonTable"
            ? COMMON_GRADE_TABLE_4
            : customTable
                .filter((r) => r.minPercent.trim() !== "" || r.points.trim() !== "")
                .map((r) => ({ minPercent: parseNumber(r.minPercent) ?? NaN, points: parseNumber(r.points) ?? NaN, letter: r.letter.trim() || "—" }));
        const tableMax = tableMethod === "commonTable" ? 4 : Math.max(0, ...table.map((r) => (Number.isFinite(r.points) ? r.points : 0)));
        const r = percentageToGradePoints(v, table, tableMax);
        if (!r.ok) return err(r.error);
        const sentence = dict.sentencePercent.replace("{percentage}", formatPlainNumber(v)).replace("{cgpa}", r.result.points.toFixed(2));
        return {
          ...empty,
          big: r.result.points.toFixed(2),
          label: `${dict.pointsResultLabel} · ${r.result.letter}`,
          lines: [sentence, dict.tableEstimateNote],
          breakdown: [`${formatPlainNumber(v)}% → ${r.result.letter} = ${r.result.points.toFixed(2)}`],
          stats: [{ value: formatPlainNumber(tableMax), label: dict.scaleStatLabel }],
          copy: sentence,
        };
      }
      if (effectiveFormula === "unknown") {
        if (v < 0 || v > 100) return err("percentageOutOfRange");
        return { ...empty, special: { title: dict.unknownRuleTitle, text: dict.formulaNotes.unknown } };
      }
      const mult = effectiveFormula === "customMultiplier" ? parseNumber(multiplier) ?? NaN : undefined;
      const r = convertPercentageToCgpa(v, convMax, effectiveFormula, mult);
      if (!r.ok) return err(r.error);
      const g = r.result.cgpa.toFixed(2);
      const sentence = dict.sentencePercent.replace("{percentage}", formatPlainNumber(v)).replace("{cgpa}", g);
      return {
        ...empty,
        big: g,
        label: `${dict.resultCgpa} / ${formatPlainNumber(convMax)}`,
        lines: [sentence, dict.formulaNotes[effectiveFormula], ...(r.result.isEstimate ? [dict.estimateNote] : [])],
        breakdown: [`${formatPlainNumber(v)}% → ${g} / ${formatPlainNumber(convMax)}`],
        stats: [{ value: formatPlainNumber(convMax), label: dict.scaleStatLabel }],
        copy: sentence,
      };
    }
    if (mode === "semester") {
      const filled = subjects.filter((s) => s.credits.trim() !== "" || s.points.trim() !== "");
      if (filled.length === 0) return empty;
      if (subjects.some((s) => (s.credits.trim() === "") !== (s.points.trim() === ""))) return empty;
      const rows = filled.map((s) => ({ name: s.name, credits: parseNumber(s.credits) ?? NaN, points: parseNumber(s.points) ?? NaN }));
      const r = semesterGpa(rows, max);
      if (!r.ok) return err(r.error);
      return {
        ...empty,
        big: r.result.gpa.toFixed(2),
        label: `${dict.resultGpa} / ${formatPlainNumber(max)}`,
        lines: passLine(r.result.gpa),
        breakdown: [
          ...rows.map((s, i) => `${s.name.trim() || `${dict.subjectNameLabel.split(" (")[0]} ${i + 1}`}: ${formatPlainNumber(s.credits)} × ${formatPlainNumber(s.points)} = ${formatPlainNumber(Math.round(s.credits * s.points * 100) / 100)}`),
          `${formatPlainNumber(r.result.totalPoints)} ÷ ${formatPlainNumber(r.result.totalCredits)} = ${r.result.gpa.toFixed(2)}`,
        ],
        stats: [
          { value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits },
          { value: formatPlainNumber(r.result.totalPoints), label: dict.totalPoints },
          { value: formatPlainNumber(max), label: dict.scaleStatLabel },
        ],
        copy: `${dict.resultGpa}: ${r.result.gpa.toFixed(2)} / ${formatPlainNumber(max)} (${dict.totalCredits}: ${formatPlainNumber(r.result.totalCredits)})`,
      };
    }
    if (mode === "cgpa") {
      if (cgpaSubMode === "previous") {
        const vals = [prevCgpa, prevCredits, currGpa, currCredits];
        if (vals.some((v) => v.trim() === "")) return empty;
        const nums = vals.map((v) => parseNumber(v));
        if (nums.some((n) => n === null)) return err("notNumbers");
        const r = previousPlusCurrent(nums[0]!, nums[1]!, nums[2]!, nums[3]!, max);
        if (!r.ok) return err(r.error);
        return {
          ...empty,
          big: r.result.gpa.toFixed(2),
          label: `${dict.resultOverallCgpa} / ${formatPlainNumber(max)}`,
          lines: passLine(r.result.gpa),
          breakdown: [
            `(${formatPlainNumber(nums[0]!)} × ${formatPlainNumber(nums[1]!)} + ${formatPlainNumber(nums[2]!)} × ${formatPlainNumber(nums[3]!)}) ÷ ${formatPlainNumber(r.result.totalCredits)} = ${r.result.gpa.toFixed(2)}`,
          ],
          stats: [
            { value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits },
            { value: formatPlainNumber(r.result.totalPoints), label: dict.totalPoints },
            { value: `${r.result.improvement > 0 ? "+" : ""}${r.result.improvement.toFixed(2)}`, label: dict.differenceLabel },
          ],
          copy: `${dict.resultOverallCgpa}: ${r.result.gpa.toFixed(2)} / ${formatPlainNumber(max)}`,
        };
      }
      const filled = semesters.filter((s) => s.gpa.trim() !== "" || s.credits.trim() !== "");
      if (filled.length === 0) return empty;
      if (semesters.some((s) => (s.gpa.trim() === "") !== (s.credits.trim() === ""))) return empty;
      const rows = filled.map((s, i) => ({ name: s.name.trim() || `${dict.planSemester.replace("{n}", String(i + 1))}`, gpa: parseNumber(s.gpa) ?? NaN, credits: parseNumber(s.credits) ?? NaN }));
      const r = cgpaFromSemesters(rows, max);
      if (!r.ok) return err(r.error);
      return {
        ...empty,
        big: r.result.gpa.toFixed(2),
        label: `${dict.resultOverallCgpa} / ${formatPlainNumber(max)}`,
        lines: passLine(r.result.gpa),
        breakdown: [
          ...rows.map((s) => `${s.name}: ${formatPlainNumber(s.gpa)} × ${formatPlainNumber(s.credits)} = ${formatPlainNumber(Math.round(s.gpa * s.credits * 100) / 100)}`),
          `${formatPlainNumber(r.result.totalPoints)} ÷ ${formatPlainNumber(r.result.totalCredits)} = ${r.result.gpa.toFixed(2)}`,
        ],
        stats: [
          { value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits },
          { value: formatPlainNumber(r.result.totalPoints), label: dict.totalPoints },
          { value: formatPlainNumber(max), label: dict.scaleStatLabel },
        ],
        chart: rows.map((s) => ({ label: s.name, value: s.gpa })),
        copy: `${dict.resultOverallCgpa}: ${r.result.gpa.toFixed(2)} / ${formatPlainNumber(max)} (${dict.totalCredits}: ${formatPlainNumber(r.result.totalCredits)})`,
      };
    }
    if (mode === "target") {
      const vals = [currentCgpa, completedCredits, remainingSemesters, creditsPerSemester, target];
      if (vals.some((v) => v.trim() === "")) return empty;
      const nums = vals.map((v) => parseNumber(v));
      if (nums.some((n) => n === null)) return err("notNumbers");
      const r = targetPlan(nums[0]!, nums[1]!, nums[4]!, nums[2]!, nums[3]!, max);
      if (!r.ok) return err(r.error);
      const lines = r.result.possible
        ? [r.result.requiredAverageGpa < nums[0]! ? dict.alreadyNote : dict.achievableNote]
        : [dict.impossiblePlanNote.replace("{max}", r.result.maxAchievableCgpa.toFixed(2))];
      return {
        ...empty,
        big: r.result.possible ? r.result.requiredAverageGpa.toFixed(2) : r.result.maxAchievableCgpa.toFixed(2),
        label: r.result.possible ? `${dict.requiredAverageLabel} / ${formatPlainNumber(max)}` : `${dict.maxAchievableLabel} / ${formatPlainNumber(max)}`,
        lines,
        breakdown: [
          `${dict.currentCgpaLabel}: ${formatPlainNumber(nums[0]!)} · ${dict.completedCreditsLabel}: ${formatPlainNumber(nums[1]!)} · ${dict.targetLabel}: ${formatPlainNumber(nums[4]!)}`,
        ],
        stats: [
          ...(r.result.possible && r.result.requiredNextAloneGpa <= max
            ? [{ value: r.result.requiredNextAloneGpa.toFixed(2), label: dict.requiredNextAloneLabel }]
            : []),
          { value: r.result.maxAchievableCgpa.toFixed(2), label: dict.maxAchievableLabel },
          { value: formatPlainNumber(r.result.totalRemainingCredits), label: dict.totalCredits },
        ],
        plan: r.result.plan.map((p) =>
          `${dict.planSemester.replace("{n}", String(p.semester))}: ${dict.planLine.replace("{gpa}", p.neededGpa.toFixed(2)).replace("{cgpa}", p.projectedCgpa.toFixed(2))}`,
        ),
        copy: `${dict.requiredAverageLabel}: ${r.result.requiredAverageGpa.toFixed(2)} / ${formatPlainNumber(max)}`,
      };
    }
    if (mode === "grade") {
      if (gradeSubMode === "marks") {
        if (obtained.trim() === "" || total.trim() === "") return empty;
        const o = parseNumber(obtained);
        const t = parseNumber(total);
        if (o === null || t === null) return err("notNumbers");
        const r = gradeFromMarks(o, t);
        if (!r.ok) return err(r.error);
        return {
          ...empty,
          big: r.result.grade === "Fail" ? dict.failLabel : r.result.grade,
          label: `${dict.resultGrade} · ${r.result.percentage.toFixed(2)}% · ${r.result.passed ? dict.passLabel : dict.failLabel}`,
          lines: [dict.gradeScaleNote],
          breakdown: [`${formatPlainNumber(o)} ÷ ${formatPlainNumber(t)} × 100 = ${r.result.percentage.toFixed(2)}%`],
          copy: `${dict.resultGrade}: ${r.result.grade} (${r.result.percentage.toFixed(2)}%)`,
        };
      }
      const filled = components.filter((c) => c.score.trim() !== "" || c.weight.trim() !== "");
      if (filled.length === 0) return empty;
      if (components.some((c) => (c.score.trim() === "") !== (c.weight.trim() === ""))) return empty;
      const rows = filled.map((c) => ({ name: c.name, scorePercent: parseNumber(c.score) ?? NaN, weight: parseNumber(c.weight) ?? NaN }));
      const r = weightedGrade(rows);
      if (!r.ok) return err(r.error);
      return {
        ...empty,
        big: `${r.result.percentage.toFixed(2)}%`,
        label: `${dict.resultGrade} ${r.result.grade === "Fail" ? dict.failLabel : r.result.grade} · ${r.result.passed ? dict.passLabel : dict.failLabel}`,
        lines: [dict.gradeScaleNote, dict.tableEstimateNote],
        breakdown: rows.map(
          (c) => `${c.name}: ${formatPlainNumber(c.scorePercent)}% × ${formatPlainNumber(c.weight)}% = ${formatPlainNumber(Math.round(((c.scorePercent * c.weight) / 100) * 100) / 100)}`,
        ),
        stats: [
          { value: r.result.points4.toFixed(2), label: `${dict.pointsResultLabel} / 4` },
          { value: `${formatPlainNumber(r.result.totalWeight)}%`, label: dict.weightLabel },
        ],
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
    const diff = r.result.difference;
    const diffLine =
      diff > 0
        ? dict.improvementNote.replace("{diff}", diff.toFixed(2))
        : diff < 0
          ? dict.reductionNote.replace("{diff}", Math.abs(diff).toFixed(2))
          : dict.sameNote;
    return {
      ...empty,
      big: r.result.newCgpa.toFixed(2),
      label: `${dict.resultNewCgpa} / ${formatPlainNumber(max)}`,
      lines: [diffLine, dict.policies[policy]],
      breakdown: [`${r.result.beforeCgpa.toFixed(2)} → ${r.result.newCgpa.toFixed(2)} (${diff > 0 ? "+" : ""}${diff.toFixed(2)})`],
      stats: [
        { value: r.result.beforeCgpa.toFixed(2), label: dict.beforeLabel },
        { value: `${diff > 0 ? "+" : ""}${diff.toFixed(2)}`, label: dict.differenceLabel },
        { value: formatPlainNumber(r.result.totalCredits), label: dict.totalCredits },
      ],
      copy: `${dict.resultNewCgpa}: ${r.result.newCgpa.toFixed(2)} / ${formatPlainNumber(max)} (${dict.beforeLabel}: ${r.result.beforeCgpa.toFixed(2)})`,
    };
  };

  const outcome = compute();
  const weightsTotal = components.reduce((sum, c) => sum + (parseNumber(c.weight) ?? 0), 0);

  const clearMode = () => {
    if (mode === "convert") setCgpa("");
    else if (mode === "percentToGpa") setPercentage("");
    else if (mode === "semester") setSubjects([subject(), subject(), subject()]);
    else if (mode === "cgpa") { setSemesters([semester(), semester()]); setPrevCgpa(""); setPrevCredits(""); setCurrGpa(""); setCurrCredits(""); }
    else if (mode === "target") { setCurrentCgpa(""); setCompletedCredits(""); setRemainingSemesters(""); setCreditsPerSemester(""); setTarget(""); }
    else if (mode === "grade") { setComponents([component("", "", ""), component("", "", "")]); setObtained(""); setTotal(""); }
    else { setRepeatCurrent(""); setRepeatCompleted(""); setCourseCredits(""); setOldPoints(""); setNewPoints(""); }
  };

  const exampleMode = () => {
    if (mode === "convert") { setCgpa("8.5"); setConvScale("ten"); setFormula("times10"); }
    else if (mode === "percentToGpa") { setPercentage("85"); setConvScale("ten"); setFormula("times10"); setTableMethod("formula"); }
    else if (mode === "semester") setSubjects(exampleSubjects());
    else if (mode === "cgpa") { setSemesters(exampleSemesters()); setPrevCgpa("3.00"); setPrevCredits("60"); setCurrGpa("3.60"); setCurrCredits("15"); }
    else if (mode === "target") { setCurrentCgpa("3.00"); setCompletedCredits("60"); setRemainingSemesters("4"); setCreditsPerSemester("15"); setTarget("3.20"); }
    else if (mode === "grade") {
      setComponents([
        component(dict.componentNames.assignment, "80", "20"),
        component(dict.componentNames.quiz, "70", "10"),
        component(dict.componentNames.midterm, "75", "30"),
        component(dict.componentNames.final, "85", "40"),
      ]);
      setObtained("850"); setTotal("1100");
    } else { setRepeatCurrent("3.00"); setRepeatCompleted("60"); setCourseCredits("3"); setOldPoints("2.0"); setNewPoints("4.0"); setPolicy("replace"); }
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

  const removeButton = (label: string, disabled: boolean, onClick: () => void) => (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="rounded-xl border border-white/20 bg-white/5 px-3 py-3.5 text-base font-bold text-lavender-soft transition hover:bg-white/10 disabled:opacity-40">
      &times;
    </button>
  );

  const addButton = (label: string, disabled: boolean, onClick: () => void) => (
    <button type="button" disabled={disabled} onClick={onClick}
      className="mt-3 rounded-xl border border-brand-light/40 bg-brand/15 px-5 py-3 text-sm font-bold text-lavender-soft transition hover:bg-brand/25 disabled:opacity-40">
      + {label}
    </button>
  );

  const subModeToggle = <T extends string>(value: T, set: (v: T) => void, options: { id: T; label: string }[]) => (
    <div className="mb-5 flex flex-wrap gap-2" role="tablist">
      {options.map((o) => (
        <button key={o.id} type="button" role="tab" aria-selected={value === o.id} onClick={() => set(o.id)}
          className={
            value === o.id
              ? "rounded-full bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-brand/40"
              : "rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-bold text-lavender-soft transition hover:bg-white/10"
          }>
          {o.label}
        </button>
      ))}
    </div>
  );

  const countrySelect = (
    <div>
      <label htmlFor="cgpa-country" className={labelClass}>{dict.countryLabel}</label>
      <select id="cgpa-country" value={country} onChange={(e) => pickCountry(e.target.value as CountryPresetId)} className={inputClass}>
        {COUNTRY_PRESETS.map((p) => (
          <option key={p.id} value={p.id}>{dict.countries[p.id]}</option>
        ))}
      </select>
      <p className={hintClass}>{dict.countryHint}</p>
    </div>
  );

  const scaleSelect = (id: string, value: GradeScaleId, set: (v: GradeScaleId) => void) => (
    <div>
      <label htmlFor={id} className={labelClass}>{dict.scaleLabel}</label>
      <select id={id} value={value} onChange={(e) => set(e.target.value as GradeScaleId)} className={inputClass}>
        {scaleOptions.map((s) => (
          <option key={s} value={s}>{dict.scales[s]}</option>
        ))}
      </select>
      <p className={hintClass}>{dict.scaleHint}</p>
    </div>
  );

  const formulaSelect = (
    <div className="mt-5">
      <label htmlFor="cgpa-formula" className={labelClass}>{dict.formulaLabel}</label>
      <select id="cgpa-formula" value={effectiveFormula} onChange={(e) => setFormula(e.target.value as ConversionFormula)} className={inputClass}>
        {formulaOptions.map((f) => (
          <option key={f} value={f}>{dict.formulas[f]}</option>
        ))}
      </select>
      <p className={hintClass}>{dict.formulaHint}</p>
      {effectiveFormula === "customMultiplier" && (
        <div className="mt-4">
          {field("cgpa-multiplier", dict.customMultiplierLabel, dict.customMultiplierHint, multiplier, setMultiplier, "e.g. 9.5")}
        </div>
      )}
    </div>
  );

  const letters: Record<string, number> =
    scale === "custom"
      ? Object.fromEntries(
          customLetters
            .filter((l) => l.letter.trim() !== "" && parseNumber(l.points) !== null)
            .map((l) => [l.letter.trim(), parseNumber(l.points)!]),
        )
      : LETTER_POINTS[scale];

  return (
    <CalculatorShell title={dict.title} description={dict.description} badge="Free · No sign-up">
      <div onChangeCapture={markEdited}>
      {/* Seven tools as clear cards — one at a time */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-4" role="tablist" aria-label={dict.title}>
        {MODES.map((m) => (
          <button
            key={m} type="button" role="tab" aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={
              mode === m
                ? "rounded-2xl border border-brand-light/60 bg-gradient-to-br from-brand/40 via-violet-700/30 to-indigo-600/20 px-3.5 py-3 text-start shadow-lg shadow-brand/30"
                : "rounded-2xl border border-white/15 bg-white/[0.04] px-3.5 py-3 text-start transition hover:border-lavender/40 hover:bg-white/[0.08]"
            }
          >
            <span className="block text-[14.5px] font-extrabold leading-snug text-ink">{dict.modes[m]}</span>
            <span className="mt-1 hidden text-[12.5px] leading-snug text-muted-2 sm:block">{dict.modeCards[m]}</span>
          </button>
        ))}
      </div>

      <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[14.5px] leading-relaxed text-muted">
        {dict.modeHelp[mode]}
      </p>

      {(needsScale || needsConvScale) && (
        <div className="mt-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {countrySelect}
            {needsConvScale ? scaleSelect("cgpa-conv-scale", convScale, setConvScale) : scaleSelect("cgpa-scale", scale, setScale)}
          </div>
          <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[13.5px] leading-relaxed text-muted-2">
            {dict.countryNotes[country]}
          </p>
          {((needsScale && scale === "custom") || (needsConvScale && convScale === "custom")) && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("cgpa-custom-max", dict.customMaxLabel, dict.customMaxHint, customMax, setCustomMax, "e.g. 7")}
              {needsScale && field("cgpa-pass-points", dict.passPointsLabel, dict.passPointsHint, passPoints, setPassPoints, "e.g. 1.0")}
            </div>
          )}
          {needsScale && scale !== "custom" && (
            <div className="mt-4 sm:max-w-[calc(50%-0.5rem)]">
              {field("cgpa-pass-points", dict.passPointsLabel, dict.passPointsHint, passPoints, setPassPoints, "e.g. 1.0")}
            </div>
          )}
        </div>
      )}

      <div className="mt-5">
        {mode === "convert" && (
          <div>
            {field("cgpa-value", dict.cgpaLabel, dict.cgpaHint, cgpa, setCgpa, "e.g. 8.5", true)}
            {formulaSelect}
          </div>
        )}

        {mode === "percentToGpa" && (
          <div>
            {field("cgpa-percentage", dict.percentageLabel, dict.percentageHint, percentage, setPercentage, "e.g. 85", true)}
            <div className="mt-5">
              <label htmlFor="cgpa-table-method" className={labelClass}>{dict.tableMethodLabel}</label>
              <select id="cgpa-table-method" value={tableMethod}
                onChange={(e) => setTableMethod(e.target.value as typeof tableMethod)} className={inputClass}>
                {(["formula", "commonTable", "customTable"] as const).map((t) => (
                  <option key={t} value={t}>{dict.tableMethods[t]}</option>
                ))}
              </select>
              <p className={hintClass}>{dict.tableEstimateNote}</p>
            </div>
            {tableMethod === "formula" && formulaSelect}
            {tableMethod === "customTable" && (
              <fieldset className="mt-5">
                <legend className={labelClass}>{dict.customTableLabel}</legend>
                <p className={hintClass}>{dict.customTableHint}</p>
                <div className="mt-3 space-y-3">
                  {customTable.map((row, i) => (
                    <div key={row.id} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-3">
                      <div>
                        <label htmlFor={`tbl-min-${row.id}`} className={labelClass}>{dict.minPercentLabel}</label>
                        <input id={`tbl-min-${row.id}`} type="text" inputMode="decimal" value={row.minPercent} placeholder="e.g. 90"
                          onChange={(e) => setCustomTable((p) => p.map((r) => (r.id === row.id ? { ...r, minPercent: e.target.value } : r)))}
                          className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor={`tbl-points-${row.id}`} className={labelClass}>{dict.pointsLabel}</label>
                        <input id={`tbl-points-${row.id}`} type="text" inputMode="decimal" value={row.points} placeholder="e.g. 4.0"
                          onChange={(e) => setCustomTable((p) => p.map((r) => (r.id === row.id ? { ...r, points: e.target.value } : r)))}
                          className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor={`tbl-letter-${row.id}`} className={labelClass}>{dict.letterNameLabel}</label>
                        <input id={`tbl-letter-${row.id}`} type="text" value={row.letter} placeholder="e.g. A"
                          onChange={(e) => setCustomTable((p) => p.map((r) => (r.id === row.id ? { ...r, letter: e.target.value } : r)))}
                          className={inputClass} />
                      </div>
                      {removeButton(`${dict.removeRow} ${i + 1}`, customTable.length <= 1,
                        () => setCustomTable((p) => p.filter((r) => r.id !== row.id)))}
                    </div>
                  ))}
                </div>
                {addButton(dict.addTableRow, customTable.length >= MAX_ROWS,
                  () => setCustomTable((p) => [...p, tableRow("", "", "")]))}
              </fieldset>
            )}
          </div>
        )}

        {mode === "semester" && (
          <div>
            {scale === "custom" && (
              <fieldset className="mb-5">
                <legend className={labelClass}>{dict.customLettersLabel}</legend>
                <p className={hintClass}>{dict.customLettersHint}</p>
                <div className="mt-3 space-y-3">
                  {customLetters.map((row, i) => (
                    <div key={row.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3 sm:max-w-md">
                      <div>
                        <label htmlFor={`letter-name-${row.id}`} className={labelClass}>{dict.letterNameLabel}</label>
                        <input id={`letter-name-${row.id}`} type="text" value={row.letter} placeholder="e.g. A"
                          onChange={(e) => setCustomLetters((p) => p.map((r) => (r.id === row.id ? { ...r, letter: e.target.value } : r)))}
                          className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor={`letter-points-${row.id}`} className={labelClass}>{dict.pointsLabel}</label>
                        <input id={`letter-points-${row.id}`} type="text" inputMode="decimal" value={row.points} placeholder="e.g. 7"
                          onChange={(e) => setCustomLetters((p) => p.map((r) => (r.id === row.id ? { ...r, points: e.target.value } : r)))}
                          className={inputClass} />
                      </div>
                      {removeButton(`${dict.removeRow} ${i + 1}`, customLetters.length <= 1,
                        () => setCustomLetters((p) => p.filter((r) => r.id !== row.id)))}
                    </div>
                  ))}
                </div>
                {addButton(dict.addLetter, customLetters.length >= MAX_ROWS,
                  () => setCustomLetters((p) => [...p, letterRow("", "")]))}
              </fieldset>
            )}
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
                      <div>
                        <label htmlFor={`subj-letter-${row.id}`} className={labelClass}>{dict.letterLabel}</label>
                        <select id={`subj-letter-${row.id}`} value={row.letter} className={inputClass}
                          onChange={(e) => {
                            const letter = e.target.value;
                            const pts = letter && letters[letter] !== undefined ? String(letters[letter]) : row.points;
                            setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, letter, points: pts } : r)));
                          }}>
                          <option value="">{dict.letterNone}</option>
                          {Object.keys(letters).map((l) => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`subj-points-${row.id}`} className={labelClass}>{dict.pointsLabel}</label>
                        <input id={`subj-points-${row.id}`} type="text" inputMode="decimal" value={row.points} placeholder={dict.pointsHint}
                          onChange={(e) => setSubjects((p) => p.map((r) => (r.id === row.id ? { ...r, points: e.target.value, letter: "" } : r)))}
                          className={inputClass} />
                      </div>
                      {removeButton(`${dict.removeRow} ${i + 1}`, subjects.length <= 1,
                        () => setSubjects((p) => p.filter((r) => r.id !== row.id)))}
                    </div>
                  </div>
                ))}
              </div>
              <p className={hintClass}>{dict.rowsHint}</p>
              {addButton(dict.addSubject, subjects.length >= MAX_ROWS, () => setSubjects((p) => [...p, subject()]))}
            </fieldset>
          </div>
        )}

        {mode === "cgpa" && (
          <div>
            {subModeToggle(cgpaSubMode, setCgpaSubMode, [
              { id: "semesters", label: dict.cgpaSubModes.semesters },
              { id: "previous", label: dict.cgpaSubModes.previous },
            ])}
            {cgpaSubMode === "previous" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {field("prev-cgpa", dict.previousCgpaLabel, dict.previousCgpaHint, prevCgpa, setPrevCgpa, "e.g. 3.00")}
                {field("prev-credits", dict.previousCreditsLabel, dict.previousCreditsHint, prevCredits, setPrevCredits, "e.g. 60")}
                {field("curr-gpa", dict.currentSemesterGpaLabel, dict.currentSemesterGpaHint, currGpa, setCurrGpa, "e.g. 3.60")}
                {field("curr-credits", dict.currentSemesterCreditsLabel, dict.currentSemesterCreditsHint, currCredits, setCurrCredits, "e.g. 15")}
              </div>
            ) : (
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
                        {removeButton(`${dict.removeRow} ${i + 1}`, semesters.length <= 1,
                          () => setSemesters((p) => p.filter((r) => r.id !== row.id)))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className={hintClass}>{dict.rowsHint}</p>
                {addButton(dict.addSemester, semesters.length >= MAX_ROWS, () => setSemesters((p) => [...p, semester()]))}
              </fieldset>
            )}
          </div>
        )}

        {mode === "target" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {field("target-current", dict.currentCgpaLabel, dict.currentCgpaHint, currentCgpa, setCurrentCgpa, "e.g. 3.00")}
            {field("target-completed", dict.completedCreditsLabel, dict.completedCreditsHint, completedCredits, setCompletedCredits, "e.g. 60")}
            {field("target-want", dict.targetLabel, dict.targetHint, target, setTarget, "e.g. 3.50")}
            {field("target-remaining", dict.remainingSemestersLabel, dict.remainingSemestersHint, remainingSemesters, setRemainingSemesters, "e.g. 4")}
            {field("target-credits-sem", dict.creditsPerSemesterLabel, dict.creditsPerSemesterHint, creditsPerSemester, setCreditsPerSemester, "e.g. 15")}
          </div>
        )}

        {mode === "grade" && (
          <div>
            {subModeToggle(gradeSubMode, setGradeSubMode, [
              { id: "components", label: dict.gradeSubModes.components },
              { id: "marks", label: dict.gradeSubModes.marks },
            ])}
            {gradeSubMode === "marks" ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {field("grade-obtained", dict.obtainedLabel, dict.obtainedHint, obtained, setObtained, "e.g. 850", true)}
                {field("grade-total", dict.totalLabel, dict.totalHint, total, setTotal, "e.g. 1100", true)}
              </div>
            ) : (
              <fieldset>
                <legend className={labelClass}>{dict.componentsLabel}</legend>
                <div className="space-y-3">
                  {components.map((row, i) => (
                    <div key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                        <div className="col-span-2 sm:col-span-1">
                          <label htmlFor={`comp-name-${row.id}`} className={labelClass}>{dict.componentNameLabel}</label>
                          <input id={`comp-name-${row.id}`} type="text" value={row.name} placeholder={dict.componentNameHint}
                            onChange={(e) => setComponents((p) => p.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r)))}
                            className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor={`comp-score-${row.id}`} className={labelClass}>{dict.scoreLabel}</label>
                          <input id={`comp-score-${row.id}`} type="text" inputMode="decimal" value={row.score} placeholder={dict.scoreHint}
                            onChange={(e) => setComponents((p) => p.map((r) => (r.id === row.id ? { ...r, score: e.target.value } : r)))}
                            className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor={`comp-weight-${row.id}`} className={labelClass}>{dict.weightLabel}</label>
                          <input id={`comp-weight-${row.id}`} type="text" inputMode="decimal" value={row.weight} placeholder={dict.weightHint}
                            onChange={(e) => setComponents((p) => p.map((r) => (r.id === row.id ? { ...r, weight: e.target.value } : r)))}
                            className={inputClass} />
                        </div>
                        {removeButton(`${dict.removeRow} ${i + 1}`, components.length <= 1,
                          () => setComponents((p) => p.filter((r) => r.id !== row.id)))}
                      </div>
                    </div>
                  ))}
                </div>
                <p className={`mt-3 text-[13.5px] font-bold ${Math.abs(weightsTotal - 100) < 0.01 ? "text-emerald-300" : "text-amber-300"}`} aria-live="polite">
                  {dict.weightsSum.replace("{sum}", formatPlainNumber(Math.round(weightsTotal * 100) / 100))}
                </p>
                {addButton(dict.addComponent, components.length >= MAX_ROWS,
                  () => setComponents((p) => [...p, component(dict.componentNames.other, "", "")]))}
              </fieldset>
            )}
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
        <button type="button" onClick={() => { exampleMode(); setEditedModes((p) => ({ ...p, [mode]: false })); }}
          className="rounded-2xl border border-brand-light/40 bg-brand/15 px-6 py-3.5 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-brand/25">
          {dict.exampleButton}
        </button>
        <button type="button" onClick={() => { clearMode(); markEdited(); }}
          className="rounded-2xl border border-white/20 bg-white/5 px-6 py-3.5 text-base font-bold text-lavender-soft transition hover:-translate-y-0.5 hover:bg-white/10">
          {dict.clear}
        </button>
      </div>

      {/* Live result — big and clear */}
      <div className="mt-6" aria-live="polite">
        {!outcome.big && !outcome.error && !outcome.special && (
          <p className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-[15px] text-muted">
            {dict.promptEmpty}
          </p>
        )}
        {outcome.special && (
          <div className="rounded-3xl border border-amber-300/40 bg-amber-400/10 p-5 sm:p-7">
            <p className="text-lg font-extrabold text-amber-100">{outcome.special.title}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{outcome.special.text}</p>
          </div>
        )}
        {outcome.big && (
          <div className="animate-rise">
            <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-brand/30 via-indigo-600/15 to-blue-600/10 p-5 text-center sm:p-7">
              {!editedModes[mode] && (
                <p className="mx-auto mb-3 w-fit rounded-full border border-amber-300/40 bg-amber-400/10 px-3.5 py-1.5 text-[12.5px] font-extrabold text-amber-100">
                  {dict.exampleResultLabel}
                </p>
              )}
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
            {outcome.chart.length > 1 && (
              <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <h3 className="text-[15px] font-extrabold">{dict.chartTitle}</h3>
                <p className="mt-1 text-[13px] text-muted-2">{dict.chartHint}</p>
                <div className="mt-4 space-y-3">
                  {outcome.chart.map((bar, i) => (
                    <div key={i} className="grid grid-cols-[minmax(70px,130px)_1fr_44px] items-center gap-3">
                      <span className="truncate text-[13px] font-semibold text-muted">{bar.label}</span>
                      <span className="h-4 overflow-hidden rounded-full bg-white/10">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-brand-deep via-violet-500 to-indigo-400"
                          style={{ width: `${max > 0 ? Math.min(100, Math.max(0, (bar.value / max) * 100)) : 0}%` }}
                        />
                      </span>
                      <span className="text-end text-[13.5px] font-bold tabular-nums">{bar.value.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {outcome.plan.length > 0 && (
              <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <h3 className="text-[15px] font-extrabold">{dict.planTitle}</h3>
                <ol className="mt-3 space-y-2">
                  {outcome.plan.map((line, i) => (
                    <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[14.5px] font-semibold tabular-nums">
                      {line}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {outcome.breakdown.length > 0 && (
              <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5">
                <h3 className="text-[15px] font-extrabold">{dict.breakdownTitle}</h3>
                <ul className="mt-2 space-y-1.5">
                  {outcome.breakdown.map((line, i) => (
                    <li key={i} className="text-[14.5px] tabular-nums text-muted">{line}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <ResultActions
                text={outcome.copy}
                copyLabel={dict.copy}
                copiedLabel={dict.copied}
                shareLabel={dict.share}
                sharedLabel={dict.shared}
              />
              <button type="button" onClick={() => window.print()}
                className="mt-4 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold text-ink transition hover:border-lavender/50 hover:bg-white/10 active:translate-y-px">
                {dict.printLabel}
              </button>
            </div>
          </div>
        )}
      </div>
      </div>
    </CalculatorShell>
  );
}
