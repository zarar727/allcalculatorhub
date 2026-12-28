import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Salary Calculator page content (English).
 * Gross equivalents only — no tax is deducted and no tax rates
 * are used. All figures below are verified by tests in
 * tests/salary.test.ts.
 */
export const salaryContent: CalculatorContent = {
  slug: "salary-calculator",
  title: "Salary Calculator",
  description: "Free salary calculator: turn a gross annual salary into gross monthly, weekly, daily and hourly pay. No sign-up.",
  formula:
    "This calculator shows gross pay equivalents only: it takes your gross salary and expresses the same amount per month, per week, per day and per hour. No tax is deducted and no tax rates, brackets or deductions are used, so the result is not your take-home pay. Enter your salary monthly or yearly, in your own currency — a year is always counted as 52 weeks, so you never need to enter that yourself. A working week is the days you select (5, 6 or 7 — 6 is the default, common in Pakistan, India and Bangladesh), and hourly pay is the annual salary divided by 52 times the hours you work each week.",
  formulaCode: "Hourly = annual salary ÷ (52 × hours per week)",
  workedExample: {
    heading: "Worked example",
    input: "Gross salary: $5,000 per month · 6 days per week · Hours: 40 per week",
    result: "$5,000.00 per month · $1,153.85 per week · $192.31 per day · $28.85 per hour",
  },
  faqs: [
    {
      question: "Is this my take-home pay?",
      answer:
        "No. This calculator shows gross pay only — your salary before any tax or deductions. No tax is deducted and no tax rates are used, so your take-home pay will be lower than the figures shown here.",
    },
    {
      question: "How is my hourly rate worked out?",
      answer:
        "Divide your annual salary by 52 weeks, then by the hours you work each week. For example, $60,000 a year at 40 hours a week is $60,000 ÷ (52 × 40) = $28.85 per hour.",
    },
    {
      question: "How is my daily rate worked out?",
      answer:
        "Daily pay is your weekly pay divided by the working days you select — 5, 6 or 7 days a week. For example, $60,000 a year is $1,153.85 a week; over 6 days that is $192.31 a day, and over 5 days it is $230.77 a day. Pick the days that match your job, and the result always shows the days it was calculated on.",
    },
    {
      question: "Why is my monthly pay not my weekly pay times 4?",
      answer:
        "Because a month is longer than 4 weeks. Monthly pay is your annual salary divided by 12, while weekly pay is your annual salary divided by 52 — so a month is about 4.33 weeks, not 4.",
    },
    {
      question: "Is my salary saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your salary is never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "loan-calculator",
    "compound-interest-calculator",
    "zakat-calculator",
    "percentage-calculator",
    "vat-gst-calculator",
    "discount-calculator",
  ],
};
