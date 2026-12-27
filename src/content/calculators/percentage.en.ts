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
  description: "Free percentage calculator: percentage of a number, one number as a percentage of another, and percentage increase or decrease. No sign-up.",
  formula:
    "A percentage is a part out of 100. Think of 100 rupees: 20% of it is 20 rupees. To find a percentage of a number, divide the percentage by 100 and multiply by the number — 20% of 250 is 50. Everyday examples: a shirt costs 2,000 with 25% off, so you save 500 and pay 1,500. Marks of 45 out of 50 are 90%. If a price rises from 100 to 120, that is a 20% increase; if it falls from 120 to 96, that is a 20% decrease.",
  formulaCode: "20% of 250 = 50  ·  50 out of 250 = 20%  ·  100 to 120 = 20% increase",
  workedExample: {
    heading: "Worked example",
    input: "20% of 250 · 50 as a percentage of 250 · Change from 100 to 120",
    result: "20% of 250 = 50 · 50 is 20% of 250 · 100 → 120 is a +20% increase",
  },
  faqs: [
    {
      question: "How do I calculate a percentage of a number?",
      answer:
        "Divide the percentage by 100 and multiply by the number. For example, 20% of 250 is 50 — like a 20% discount on a 250 price, where you save 50. Use the “Find % of a number” mode above and the working is shown for you.",
    },
    {
      question: "How do I find what percentage one number is of another?",
      answer:
        "Divide the first number by the second and multiply by 100. For example, 50 out of 250 is 20%, and marks of 45 out of 50 are 90%. Use the “What % is it?” mode above.",
    },
    {
      question: "How do I work out a percentage increase or decrease?",
      answer:
        "See how much the number changed, divide that change by the old number and multiply by 100. For example, a price rising from 100 to 120 went up by 20, which is a 20% increase. A price falling from 120 to 96 went down by 24, which is a 20% decrease.",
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
  related: ["marks-percentage-calculator", "discount-calculator", "cgpa-calculator", "age-calculator"],
};
