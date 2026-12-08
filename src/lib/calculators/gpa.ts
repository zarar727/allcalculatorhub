/**
 * GPA calculation — pure functions, no DOM, no React.
 *
 * Five grade scales, all standard and verified:
 * - 4.0 (US): the standard US scale with plus/minus grades
 *   (A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0, B− = 2.7, C+ = 2.3,
 *   C = 2.0, C− = 1.7, D+ = 1.3, D = 1.0, F = 0).
 * - 5.0 (Bangladesh, school level): the scale used by all
 *   Bangladesh education boards for SSC/HSC (A+ = 5.0, A = 4.0,
 *   A− = 3.5, B = 3.0, C = 2.0, D = 1.0, F = 0). Board results
 *   also apply a 4th-subject bonus and a rule that an F fails the
 *   whole result — this calculator is a plain weighted average and
 *   does not apply them.
 * - 10.0 (India CGPA): the UGC Choice Based Credit System 10-point
 *   scale (O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5, P = 4,
 *   F = 0). Universities set their own marks bands for each letter.
 * - Percentage: no letters — the marks themselves (0–100) are
 *   averaged, weighted by credit hours.
 * - Pakistan: percentage-based, as used in Pakistan (boards and
 *   most universities report percentages). The result is a weighted
 *   average percentage plus the standard board division:
 *   First division ≥ 60%, Second division ≥ 45%, Third division
 *   ≥ 33%, below 33% is Fail. Universities differ — check your
 *   institution's rules for an official result.
 *
 * Grade points are EDITABLE: universities differ, so the caller
 * may pass custom points per letter; they override the defaults
 * for that calculation only. Semester CGPA: rows carry an optional
 * semester label; the result includes a per-semester CGPA alongside
 * the overall one.
 *
 * Weighted GPA = Σ(grade points × credits) / Σ(credits),
 * rounded to 2 decimal places. Rows with no grade chosen are
 * ignored; at least one row must have a grade.
 */

import { parseNumber } from "@/lib/numbers";

export type GradeLetter =
  | "A"
  | "A-"
  | "B+"
  | "B"
  | "B-"
  | "C+"
  | "C"
  | "C-"
  | "D+"
  | "D"
  | "F";

export const GRADE_POINTS: Record<GradeLetter, number> = {
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0,
};

export const GRADE_LETTERS: GradeLetter[] = [
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D+",
  "D",
  "F",
];

export type GpaScale = "four" | "five" | "ten" | "percentage" | "pakistan";

export const GPA_SCALES: Record<GpaScale, { max: number; grades: Record<string, number> }> = {
  four: { max: 4, grades: GRADE_POINTS },
  five: {
    max: 5,
    grades: { "A+": 5.0, A: 4.0, "A-": 3.5, B: 3.0, C: 2.0, D: 1.0, F: 0 },
  },
  ten: {
    max: 10,
    grades: { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0 },
  },
  percentage: { max: 100, grades: {} },
  pakistan: { max: 100, grades: {} },
};

export const GPA_SCALE_IDS: GpaScale[] = ["four", "five", "ten", "percentage", "pakistan"];

/** Scales where the user types marks (0–100) instead of picking a letter. */
export const MARKS_SCALES: GpaScale[] = ["percentage", "pakistan"];

export function isMarksScale(scale: GpaScale): boolean {
  return MARKS_SCALES.includes(scale);
}

/** Standard Pakistani board divisions for a percentage average. */
export type PakistanDivision = "first" | "second" | "third" | "fail";

export function pakistanDivision(averagePercent: number): PakistanDivision {
  if (averagePercent >= 60) return "first";
  if (averagePercent >= 45) return "second";
  if (averagePercent >= 33) return "third";
  return "fail";
}

export function isGpaScale(value: string): value is GpaScale {
  return (GPA_SCALE_IDS as string[]).includes(value);
}

/** Grade letters offered for a scale (empty for Percentage — marks are typed as numbers). */
export function scaleGradeLetters(scale: GpaScale): string[] {
  return Object.keys(GPA_SCALES[scale].grades);
}

export const MAX_COURSES = 12;
export const MAX_CREDITS_PER_COURSE = 10;

export interface GpaCourseInput {
  /** Letter grade (four/five/ten scales) or marks 0–100 as text (percentage/pakistan scales). */
  grade: string;
  credits: number;
  /** Optional semester label (e.g. "1", "Fall 2025") for semester CGPA. */
  semester?: string;
}

export interface SemesterGpa {
  semester: string;
  gpa: number;
  totalCredits: number;
  courseCount: number;
}

export interface GpaResult {
  /** Weighted GPA (or weighted average percentage), rounded to 2 decimal places. */
  gpa: number;
  totalCredits: number;
  /** Σ(grade points × credits), rounded to 2 decimal places. */
  totalPoints: number;
  /** Courses that count (grade chosen and credits > 0). */
  courseCount: number;
  scale: GpaScale;
  /** Pakistan scale only: board division for the average percentage. */
  division?: PakistanDivision;
  /** Per-semester CGPA, when any row carries a semester label. */
  semesters: SemesterGpa[];
}

export type GpaCalculation = { ok: true; result: GpaResult } | { ok: false; error: string };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Rows with no grade chosen are ignored, not errors. */
function gradedRows(courses: GpaCourseInput[]): GpaCourseInput[] {
  return courses.filter((c) => c.grade.trim() !== "");
}

/** Validate raw course rows for a scale. Returns an error message key, or null. */
export function validateGpaInputs(
  courses: GpaCourseInput[],
  scale: GpaScale = "four",
  customPoints?: Record<string, number>,
): string | null {
  if (!courses || courses.length === 0) return "noCourses";
  if (courses.length > MAX_COURSES) return "tooManyCourses";
  const rows = gradedRows(courses);
  if (rows.length === 0) return "gradeInvalid";
  const grades = gradePointsFor(scale, customPoints);
  for (const c of rows) {
    if (isMarksScale(scale)) {
      const marks = parseNumber(c.grade);
      if (marks === null || marks < 0 || marks > 100) return "marksInvalid";
    } else if (!(c.grade in grades)) {
      return "gradeInvalid";
    }
    if (!Number.isFinite(c.credits) || c.credits < 0 || c.credits > MAX_CREDITS_PER_COURSE) {
      return "creditsInvalid";
    }
  }
  if (customPoints) {
    for (const [letter, points] of Object.entries(customPoints)) {
      if (!Number.isFinite(points) || points < 0 || points > GPA_SCALES[scale].max) {
        return "pointsInvalid";
      }
      if (letter && !(letter in GPA_SCALES[scale].grades)) return "pointsInvalid";
    }
  }
  if (!rows.some((c) => c.credits > 0)) return "noCredits";
  return null;
}

/**
 * Grade points for a scale, with the caller's edits applied on top
 * of the standard table. Universities differ — the same letter can
 * be worth different points, so the table is editable in the UI.
 */
export function gradePointsFor(
  scale: GpaScale,
  customPoints?: Record<string, number>,
): Record<string, number> {
  const base = GPA_SCALES[scale].grades;
  if (!customPoints) return { ...base };
  const merged = { ...base };
  for (const [letter, points] of Object.entries(customPoints)) {
    if (letter in merged && Number.isFinite(points)) merged[letter] = points;
  }
  return merged;
}

export function calculateGpa(
  courses: GpaCourseInput[],
  scale: GpaScale = "four",
  customPoints?: Record<string, number>,
): GpaCalculation {
  const err = validateGpaInputs(courses, scale, customPoints);
  if (err) return { ok: false, error: err };
  const rows = gradedRows(courses);
  const grades = gradePointsFor(scale, customPoints);
  let totalPoints = 0;
  let totalCredits = 0;
  let courseCount = 0;
  const perSemester = new Map<string, { points: number; credits: number; courses: number }>();
  for (const c of rows) {
    if (c.credits <= 0) continue;
    const points = isMarksScale(scale) ? (parseNumber(c.grade) ?? 0) : grades[c.grade];
    totalPoints += points * c.credits;
    totalCredits += c.credits;
    courseCount += 1;
    const sem = (c.semester ?? "").trim();
    if (sem) {
      const acc = perSemester.get(sem) ?? { points: 0, credits: 0, courses: 0 };
      acc.points += points * c.credits;
      acc.credits += c.credits;
      acc.courses += 1;
      perSemester.set(sem, acc);
    }
  }
  if (totalCredits <= 0) return { ok: false, error: "noCredits" };
  const semesters: SemesterGpa[] = [...perSemester.entries()].map(([semester, acc]) => ({
    semester,
    gpa: round2(acc.points / acc.credits),
    totalCredits: round2(acc.credits),
    courseCount: acc.courses,
  }));
  return {
    ok: true,
    result: {
      gpa: round2(totalPoints / totalCredits),
      totalCredits: round2(totalCredits),
      totalPoints: round2(totalPoints),
      courseCount,
      scale,
      // Division exists only on the Pakistan scale — other scales
      // carry no division key at all (never an explicit undefined,
      // so a result object never contains an undefined value).
      ...(scale === "pakistan"
        ? { division: pakistanDivision(totalPoints / totalCredits) }
        : {}),
      semesters,
    },
  };
}
