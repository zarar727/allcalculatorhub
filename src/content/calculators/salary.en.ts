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
  seoTitle: "Salary Calculator – Monthly & Hourly Pay",
  description: "Free salary calculator: turn a gross annual salary into gross monthly, weekly, daily and hourly pay. No sign-up.",
  formula:
    "This calculator shows gross pay equivalents only: it takes your gross salary and expresses the same amount per month, per week, per day and per hour. No tax is deducted and no tax rates, brackets or deductions are used, so the result is not your take-home pay. Enter your salary monthly or yearly, in your own currency — a year is always counted as 52 weeks, so you never need to enter that yourself. A working week is the days you select (5, 6 or 7 — 6 is the default, common in Pakistan, India and Bangladesh), and hourly pay is the annual salary divided by 52 times the hours you work each week.",
  formulaCode: "Hourly = annual salary ÷ (52 × hours per week)",
  workedExample: {
    heading: "Worked example",
    input: "Gross salary: $5,000 per month · 6 days per week · Hours: 40 per week",
    result: "$5,000.00 per month · $1,153.85 per week · $192.31 per day · $28.85 per hour",
  },
  guide: [
    { heading: "Gross pay, in plain words", paragraphs: [
      "Your gross salary is what you earn before tax and other deductions are taken out. This calculator takes that gross amount and expresses the same money per year, per month, per week, per day and per hour, so you can compare job offers that are quoted in different ways.",
      "It does not deduct tax and uses no tax rates or brackets, so the figures are not your take-home pay. Tax rules differ by country and change over time; your payslip and your country's tax authority are the final word on what actually reaches your bank account.",
    ] },
    { heading: "Why a month is not four weeks", paragraphs: [
      "The most common salary mistake is dividing monthly pay by 4 to get weekly pay. A year has 52 weeks but only 12 months, so a month is a little more than four weeks. A salary of 5,000 per month is 60,000 per year, and 60,000 ÷ 52 = 1,153.85 per week — not 1,250.",
      "The same care applies to daily and hourly pay. This calculator always counts a year as 52 weeks, so you never enter that yourself. Your working week is the days you select — 5, 6 or 7 — and hourly pay is the annual salary divided by 52 times your hours per week.",
    ] },
    { heading: "Working out your hourly rate", paragraphs: [
      "Hourly pay lets you compare a salary with freelance or part-time work. For example, 5,000 per month at 40 hours a week is 60,000 ÷ (52 × 40) = 28.85 per hour. If you actually work longer hours than your contract says, enter your real hours — the honest hourly rate is often lower than people expect.",
      "Days per week matter too. At 6 days a week the same salary gives a daily rate of 192.31; at 5 days the daily rate is higher because the same money is spread over fewer days. Enter the pattern you really work, in your own currency.",
    ] },
    { heading: "Comparing two job offers", paragraphs: [
      "Convert both offers to the same basis before deciding: same currency, same hours, same days. An offer of 55,000 a year for 40 hours a week can be worth more per hour than 60,000 a year for 48 hours a week, even though the second headline number is bigger.",
      "Then look beyond the salary: paid leave, bonuses, pension or provident fund, health cover, commute cost and job security all change the real value. This calculator handles the pay maths honestly; the rest of the comparison is yours to judge.",
    ] },
    { heading: "What to enter, step by step", paragraphs: [
      "Choose monthly or yearly, type your gross salary, pick your currency, set your working days per week and your hours per day. The results update as equivalents of the same gross amount — changing the currency changes the symbol, not the value, because no exchange rate is applied.",
      "Nothing you type leaves your device: the calculation runs in your browser with no sign-up. That makes it safe to test a current salary, an offer you are negotiating, or a raise you plan to ask for.",
    ] },
  ],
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
