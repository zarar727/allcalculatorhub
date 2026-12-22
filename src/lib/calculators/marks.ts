/**
 * Marks Percentage calculation — pure functions, no DOM, no React.
 *
 * Plain-words maths for a student holding a result card:
 * percentage = marks you got ÷ total marks × 100.
 *
 * Grade/division use the standard Pakistan board scale, labelled
 * as such in the UI (boards differ and some now use A++/A+):
 * A1 ≥ 80% · A ≥ 70% · B ≥ 60% · C ≥ 50% · D ≥ 40% ·
 * E ≥ 33% (pass) · below 33% = Fail.
 * Division: First ≥ 60% · Second ≥ 45% · Third ≥ 33%.
 */

export type MarksGrade = "A1" | "A" | "B" | "C" | "D" | "E" | "Fail";
export type MarksDivision = "first" | "second" | "third" | "fail";

export const GRADE_BANDS: { grade: MarksGrade; minPercent: number }[] = [
  { grade: "A1", minPercent: 80 },
  { grade: "A", minPercent: 70 },
  { grade: "B", minPercent: 60 },
  { grade: "C", minPercent: 50 },
  { grade: "D", minPercent: 40 },
  { grade: "E", minPercent: 33 },
  { grade: "Fail", minPercent: 0 },
];

export const MAX_SUBJECTS = 12;

export function marksGrade(percent: number): MarksGrade {
  for (const band of GRADE_BANDS) {
    if (percent >= band.minPercent) return band.grade;
  }
  return "Fail";
}

export function marksDivision(percent: number): MarksDivision {
  if (percent >= 60) return "first";
  if (percent >= 45) return "second";
  if (percent >= 33) return "third";
  return "fail";
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface MarksResult {
  obtained: number;
  total: number;
  /** Percentage rounded to 2 decimals for display. */
  percentage: number;
  grade: MarksGrade;
  division: MarksDivision;
  passed: boolean;
  /** Next higher grade, or null when already A1. */
  nextGrade: MarksGrade | null;
  /** Extra marks that would have reached the next grade (0 if none). */
  marksNeededForNextGrade: number;
}

export type MarksCalculation =
  | { ok: true; result: MarksResult }
  | { ok: false; error: string };

/** Error keys match dict.marks.errors in the i18n files. */
export function calculateMarksPercentage(
  obtained: number,
  total: number,
): MarksCalculation {
  if (!Number.isFinite(obtained) || !Number.isFinite(total)) {
    return { ok: false, error: "notNumbers" };
  }
  if (total <= 0) return { ok: false, error: "totalTooSmall" };
  if (obtained < 0) return { ok: false, error: "obtainedNegative" };
  if (obtained > total) return { ok: false, error: "obtainedMoreThanTotal" };

  const rawPercent = (obtained / total) * 100;
  const grade = marksGrade(rawPercent);

  // Next grade up: the band just above the current one.
  let nextGrade: MarksGrade | null = null;
  let marksNeeded = 0;
  const idx = GRADE_BANDS.findIndex((b) => b.grade === grade);
  if (idx > 0) {
    const above = GRADE_BANDS[idx - 1];
    nextGrade = above.grade;
    const marksForAbove = (above.minPercent / 100) * total;
    marksNeeded = Math.max(0, Math.ceil((marksForAbove - obtained) * 100) / 100);
  }

  return {
    ok: true,
    result: {
      obtained: round2(obtained),
      total: round2(total),
      percentage: round2(rawPercent),
      grade,
      division: marksDivision(rawPercent),
      passed: rawPercent >= 33,
      nextGrade,
      marksNeededForNextGrade: marksNeeded,
    },
  };
}

export interface SubjectMarks {
  name: string;
  obtained: number;
  total: number;
}

export interface SubjectResult extends SubjectMarks {
  percentage: number;
  grade: MarksGrade;
}

export type SubjectsCalculation =
  | { ok: true; result: MarksResult; subjects: SubjectResult[] }
  | { ok: false; error: string };

/**
 * Subject-by-subject: rows where both numbers are missing are
 * ignored by the caller; here every row must be valid.
 */
export function calculateSubjectMarks(rows: SubjectMarks[]): SubjectsCalculation {
  if (!rows || rows.length === 0) return { ok: false, error: "noSubjects" };
  if (rows.length > MAX_SUBJECTS) return { ok: false, error: "tooManySubjects" };
  let obtained = 0;
  let total = 0;
  const subjects: SubjectResult[] = [];
  for (const row of rows) {
    const one = calculateMarksPercentage(row.obtained, row.total);
    if (!one.ok) return { ok: false, error: one.error };
    obtained += row.obtained;
    total += row.total;
    subjects.push({
      name: row.name,
      obtained: round2(row.obtained),
      total: round2(row.total),
      percentage: one.result.percentage,
      grade: one.result.grade,
    });
  }
  const all = calculateMarksPercentage(obtained, total);
  if (!all.ok) return all;
  return { ok: true, result: all.result, subjects };
}
