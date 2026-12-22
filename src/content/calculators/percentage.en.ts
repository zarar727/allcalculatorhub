import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Percentage Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/percentage.test.ts.
 */
export const percentageContent: CalculatorContent = {
  slug: "percentage-calculator",
  title: "Percentage Calculator",
  description: "Free percentage calculator: find a percentage of a number, what percentage one number is of another, and percentage increase or decrease — with the working shown. No sign-up.",
  formula:
    "A percentage is a part out of 100. To find X% of Y, divide X by 100 and multiply by Y. To find what percentage X is of Y, divide X by Y and multiply by 100. For a change, subtract the old number from the new number, divide by the old number and multiply by 100 — a positive answer is an increase, a negative answer is a decrease.",
  formulaCode: "X% of Y = (X ÷ 100) × Y  ·  X as % of Y = (X ÷ Y) × 100  ·  Change % = ((New − Old) ÷ Old) × 100",
  workedExample: {
    heading: "Worked example",
    input: "20% of 250 · 50 as a percentage of 250 · Change from 100 to 120",
    result: "20% of 250 = 50 · 50 is 20% of 250 · 100 → 120 is a +20% increase",
  },
  faqs: [
    {
      question: "How do I calculate a percentage of a number?",
      answer:
        "Divide the percentage by 100 and multiply by the number. For example, 20% of 250 is (20 ÷ 100) × 250 = 50. Use the “Find % of a number” mode above and the working is shown for you.",
    },
    {
      question: "How do I find what percentage one number is of another?",
      answer:
        "Divide the first number by the second and multiply by 100. For example, 50 as a percentage of 250 is (50 ÷ 250) × 100 = 20%. Use the “What % is it?” mode above.",
    },
    {
      question: "How do I work out a percentage increase or decrease?",
      answer:
        "Subtract the old number from the new number, divide by the old number and multiply by 100. For example, going from 100 to 120 is ((120 − 100) ÷ 100) × 100 = +20%, an increase of 20%.",
    },
    {
      question: "What is the difference between a percent and a percentage point?",
      answer:
        "A percent is a relative change; a percentage point is the plain difference between two percentages. Going from 20% to 25% is a rise of 5 percentage points, but a 25% increase relative to 20%.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your numbers are never sent to a server, stored, or shared.",
    },
  ],
  related: ["marks-percentage-calculator", "discount-calculator", "age-calculator", "loan-calculator"],
};
