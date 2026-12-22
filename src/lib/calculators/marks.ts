/**
 * Marks Percentage calculation — pure functions, no DOM, no React.
 *
 * Plain-words maths for a student holding a result card:
 * percentage = marks you got ÷ total marks × 100. The percentage
 * method is the same in every country.
 *
 * The grade name depends on the grading system the student picks.
 * Default is the international/common scale (A1 ≥ 80% · A ≥ 70% ·
 * B ≥ 60% · C ≥ 50% · D ≥ 40% · E ≥ 33% pass · below = Fail,
 * with First/Second/Third Division at 60/45/33%). Other systems
 * use broadly common scales, labelled as such in the UI — official
 * cut-offs differ by school/board, whose rule is always final:
 * - Pakistan / India: same A1–E + division scale as common.
 * - USA: A ≥ 90 · B ≥ 80 · C ≥ 70 · D ≥ 60 · F below, GPA hint.
 * - China: 优秀 ≥ 90 · 良好 ≥ 80 · 中等 ≥ 70 · 及格 ≥ 60 · 不及格.
 * - UK: GCSE-style 9–1 approximate mapping (4 ≈ standard pass).
 * - Gulf/Arab: ممتاز ≥ 90 · جيد جداً ≥ 80 · جيد ≥ 70 ·
 *   مقبول ≥ 60 · راسب below.
 */

export type MarksGrade = "A1" | "A" | "B" | "C" | "D" | "E" | "Fail";
export type MarksDivision = "first" | "second" | "third" | "fail";

export type GradingSystem =
  | "international"
  | "pakistan"
  | "india"
  | "usa"
  | "china"
  | "uk"
  | "gulf";

export const GRADING_SYSTEMS: GradingSystem[] = [
  "international",
  "pakistan",
  "india",
  "usa",
  "china",
  "uk",
  "gulf",
];

/** Word keys translated in dict.marks.gradeWords. */
export type GradeWordKey =
  | "excellent"
  | "veryGood"
  | "good"
  | "fair"
  | "acceptable"
  | "passWord"
  | "failWord";

export interface GradeBand {
  /** Language-neutral label: letter grade, number, or characters. */
  label: string;
  minPercent: number;
  /** Set when the label needs a translated meaning next to it. */
  wordKey?: GradeWordKey;
  /** USA only: common GPA points for this band. */
  gpaPoints?: number;
}

const COMMON_BANDS: GradeBand[] = [
  { label: "A1", minPercent: 80 },
  { label: "A", minPercent: 70 },
  { label: "B", minPercent: 60 },
  { label: "C", minPercent: 50 },
  { label: "D", minPercent: 40 },
  { label: "E", minPercent: 33 },
  { label: "Fail", minPercent: 0, wordKey: "failWord" },
];

export const SYSTEM_BANDS: Record<GradingSystem, GradeBand[]> = {
  international: COMMON_BANDS,
  pakistan: COMMON_BANDS,
  india: COMMON_BANDS,
  usa: [
    { label: "A", minPercent: 90, gpaPoints: 4 },
    { label: "B", minPercent: 80, gpaPoints: 3 },
    { label: "C", minPercent: 70, gpaPoints: 2 },
    { label: "D", minPercent: 60, gpaPoints: 1 },
    { label: "F", minPercent: 0, gpaPoints: 0, wordKey: "failWord" },
  ],
  china: [
    { label: "优秀", minPercent: 90, wordKey: "excellent" },
    { label: "良好", minPercent: 80, wordKey: "good" },
    { label: "中等", minPercent: 70, wordKey: "fair" },
    { label: "及格", minPercent: 60, wordKey: "passWord" },
    { label: "不及格", minPercent: 0, wordKey: "failWord" },
  ],
  uk: [
    { label: "9", minPercent: 90 },
    { label: "8", minPercent: 80 },
    { label: "7", minPercent: 70 },
    { label: "6", minPercent: 60 },
    { label: "5", minPercent: 50 },
    { label: "4", minPercent: 40 },
    { label: "3", minPercent: 30 },
    { label: "2", minPercent: 20 },
    { label: "1", minPercent: 10 },
    { label: "U", minPercent: 0, wordKey: "failWord" },
  ],
  gulf: [
    { label: "ممتاز", minPercent: 90, wordKey: "excellent" },
    { label: "جيد جداً", minPercent: 80, wordKey: "veryGood" },
    { label: "جيد", minPercent: 70, wordKey: "good" },
    { label: "مقبول", minPercent: 60, wordKey: "acceptable" },
    { label: "راسب", minPercent: 0, wordKey: "failWord" },
  ],
};

/** Systems that also show First/Second/Third Division. */
export function systemHasDivision(system: GradingSystem): boolean {
  return system === "international" || system === "pakistan" || system === "india";
}

/** Common-scale bands, kept for the grade table on the page. */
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

export function gradeBandFor(
  percent: number,
  system: GradingSystem = "international",
): GradeBand {
  const bands = SYSTEM_BANDS[system];
  for (const band of bands) {
    if (percent >= band.minPercent) return band;
  }
  return bands[bands.length - 1];
}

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
  system: GradingSystem;
  /** Grade label in the chosen system, e.g. "A", "优秀", "9". */
  grade: string;
  gradeWordKey: GradeWordKey | null;
  division: MarksDivision;
  passed: boolean;
  /** USA only: common GPA points, else null. */
  gpaPoints: number | null;
  /** Next higher grade label, or null when already at the top. */
  nextGrade: string | null;
  nextGradeWordKey: GradeWordKey | null;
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
  system: GradingSystem = "international",
): MarksCalculation {
  if (!Number.isFinite(obtained) || !Number.isFinite(total)) {
    return { ok: false, error: "notNumbers" };
  }
  if (total <= 0) return { ok: false, error: "totalTooSmall" };
  if (obtained < 0) return { ok: false, error: "obtainedNegative" };
  if (obtained > total) return { ok: false, error: "obtainedMoreThanTotal" };

  const rawPercent = (obtained / total) * 100;
  const bands = SYSTEM_BANDS[system];
  const band = gradeBandFor(rawPercent, system);
  // Pass = at or above the lowest passing band (second from bottom).
  const passMin = bands[bands.length - 2].minPercent;

  // Next grade up: the band just above the current one.
  let nextGrade: string | null = null;
  let nextGradeWordKey: GradeWordKey | null = null;
  let marksNeeded = 0;
  const idx = bands.indexOf(band);
  if (idx > 0) {
    const above = bands[idx - 1];
    nextGrade = above.label;
    nextGradeWordKey = above.wordKey ?? null;
    const marksForAbove = (above.minPercent / 100) * total;
    marksNeeded = Math.max(0, Math.ceil((marksForAbove - obtained) * 100) / 100);
  }

  return {
    ok: true,
    result: {
      obtained: round2(obtained),
      total: round2(total),
      percentage: round2(rawPercent),
      system,
      grade: band.label,
      gradeWordKey: band.wordKey ?? null,
      division: marksDivision(rawPercent),
      passed: rawPercent >= passMin,
      gpaPoints: band.gpaPoints ?? null,
      nextGrade,
      nextGradeWordKey,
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
  grade: string;
  gradeWordKey: GradeWordKey | null;
}

export type SubjectsCalculation =
  | { ok: true; result: MarksResult; subjects: SubjectResult[] }
  | { ok: false; error: string };

/**
 * Subject-by-subject: rows where both numbers are missing are
 * ignored by the caller; here every row must be valid.
 */
export function calculateSubjectMarks(
  rows: SubjectMarks[],
  system: GradingSystem = "international",
): SubjectsCalculation {
  if (!rows || rows.length === 0) return { ok: false, error: "noSubjects" };
  if (rows.length > MAX_SUBJECTS) return { ok: false, error: "tooManySubjects" };
  let obtained = 0;
  let total = 0;
  const subjects: SubjectResult[] = [];
  for (const row of rows) {
    const one = calculateMarksPercentage(row.obtained, row.total, system);
    if (!one.ok) return { ok: false, error: one.error };
    obtained += row.obtained;
    total += row.total;
    subjects.push({
      name: row.name,
      obtained: round2(row.obtained),
      total: round2(row.total),
      percentage: one.result.percentage,
      grade: one.result.grade,
      gradeWordKey: one.result.gradeWordKey,
    });
  }
  const all = calculateMarksPercentage(obtained, total, system);
  if (!all.ok) return all;
  return { ok: true, result: all.result, subjects };
}
