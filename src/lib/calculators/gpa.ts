/**
 * GPA calculation — pure functions, no DOM, no React.
 *
 * Standard 4.0 grade scale (A = 4.0 … F = 0). Some schools use a
 * different scale, so this calculator states the scale it uses and
 * never claims to follow one particular school's rules.
 *
 * Weighted GPA = Σ(grade points × credits) / Σ(credits),
 * rounded to 2 decimal places.
 */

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

export const MAX_COURSES = 12;
export const MAX_CREDITS_PER_COURSE = 10;

export interface GpaCourseInput {
  grade: string;
  credits: number;
}

export interface GpaResult {
  /** Weighted GPA, rounded to 2 decimal places. */
  gpa: number;
  totalCredits: number;
  /** Σ(grade points × credits), rounded to 2 decimal places. */
  totalPoints: number;
  /** Courses that count (credits > 0). */
  courseCount: number;
}

export type GpaCalculation = { ok: true; result: GpaResult } | { ok: false; error: string };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Validate raw course rows. Returns an error message key, or null. */
export function validateGpaInputs(courses: GpaCourseInput[]): string | null {
  if (!courses || courses.length === 0) return "noCourses";
  if (courses.length > MAX_COURSES) return "tooManyCourses";
  for (const c of courses) {
    if (!(c.grade in GRADE_POINTS)) return "gradeInvalid";
    if (!Number.isFinite(c.credits) || c.credits < 0 || c.credits > MAX_CREDITS_PER_COURSE) {
      return "creditsInvalid";
    }
  }
  if (!courses.some((c) => c.credits > 0)) return "noCredits";
  return null;
}

export function calculateGpa(courses: GpaCourseInput[]): GpaCalculation {
  const err = validateGpaInputs(courses);
  if (err) return { ok: false, error: err };
  let totalPoints = 0;
  let totalCredits = 0;
  let courseCount = 0;
  for (const c of courses) {
    if (c.credits <= 0) continue;
    totalPoints += GRADE_POINTS[c.grade as GradeLetter] * c.credits;
    totalCredits += c.credits;
    courseCount += 1;
  }
  if (totalCredits <= 0) return { ok: false, error: "noCredits" };
  return {
    ok: true,
    result: {
      gpa: round2(totalPoints / totalCredits),
      totalCredits: round2(totalCredits),
      totalPoints: round2(totalPoints),
      courseCount,
    },
  };
}
