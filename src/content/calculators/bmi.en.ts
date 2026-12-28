import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * BMI Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/bmi.test.ts.
 * BMI categories are the widely used WHO adult cut-offs; BMI is a
 * screening number, not a diagnosis — see the disclaimer on the page.
 */
export const bmiContent: CalculatorContent = {
  slug: "bmi-calculator",
  title: "BMI Calculator",
  description: "Free BMI calculator: enter your weight and height for your Body Mass Index, weight category and healthy weight range. No sign-up.",
  formula:
    "Body Mass Index is your weight in kilograms divided by your height in metres squared. For example, 70 kg at 175 cm is 70 ÷ (1.75 × 1.75) = 22.9. The result is grouped into the standard adult categories: below 18.5 is Underweight, 18.5 to 24.9 is Healthy, 25 to 29.9 is Overweight, and 30 or above is Obese. For Asian populations the action points are lower — 23 for increased risk and 27.5 for high risk — so both categories are shown. Your healthy weight range is the weight that would put your BMI between 18.5 and 24.9 at your height. BMI is for adults only (age 18 and over).",
  formulaCode: "BMI = weight (kg) ÷ height (m)²",
  workedExample: {
    heading: "Worked example",
    input: "Weight: 70 kg · Height: 175 cm",
    result: "BMI = 70 ÷ (1.75 × 1.75) = 22.9 · Healthy · Healthy weight range: 56.7 – 76.3 kg",
  },
  faqs: [
    {
      question: "What are the Asian BMI action points (23 and 27.5)?",
      answer:
        "For Asian populations, health risk rises at a lower BMI than for Europeans. The WHO expert consultation set 23 as the action point for increased risk and 27.5 for high risk. So an Asian adult with a BMI of 24 is in the international 'Healthy' band but already above the Asian action point of 23 — this calculator shows both, so you can see where you stand on each.",
    },
    {
      question: "Is BMI for children too?",
      answer:
        "No — BMI cut-offs here are for adults only (age 18 and over). Children and teenagers grow at different rates, so their healthy BMI range depends on age and sex and must be checked on a growth chart by a doctor.",
    },
    {
      question: "What is a healthy BMI?",
      answer:
        "For most adults, a BMI of 18.5 to 24.9 is classed as healthy. Below 18.5 is Underweight, 25 to 29.9 is Overweight, and 30 or above is Obese. These are the widely used adult cut-offs.",
    },
    {
      question: "How is BMI calculated?",
      answer:
        "Divide your weight in kilograms by your height in metres squared. For example, 70 kg at 175 cm is 70 ÷ (1.75 × 1.75) = 22.9. The calculator above does this for you, in metric or imperial units.",
    },
    {
      question: "Is BMI accurate for everyone?",
      answer:
        "Not entirely. BMI does not distinguish muscle from fat, so very muscular people, athletes, pregnant people and children need a different assessment. It is a screening number — a starting point, not a diagnosis.",
    },
    {
      question: "What is the healthy weight range for my height?",
      answer:
        "It is the weight that puts your BMI between 18.5 and 24.9. For example, at 175 cm the healthy range is 56.7 to 76.3 kg. The calculator shows your own range with your result.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your weight and height are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "age-calculator",
    "percentage-calculator",
    "unit-converter",
    "discount-calculator",
    "salary-calculator",
    "date-calculator",
  ],
};
