import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Zakat Calculator page content (English).
 * All figures below are verified by tests in tests/zakat.test.ts.
 * The rule is stated plainly; the nisab is entered by the user
 * because it changes with the price of gold/silver and differs by
 * country and school of thought — this calculator never hardcodes it.
 */
export const zakatContent: CalculatorContent = {
  slug: "zakat-calculator",
  title: "Zakat Calculator",
  description: "Free Zakat calculator: Zakat is 2.5% of your zakatable wealth when it reaches the nisab you enter. No sign-up.",
  formula:
    "The rule, stated plainly: Zakat is 2.5% of your zakatable wealth when that wealth reaches the nisab (the minimum threshold). Zakatable wealth = cash + money in the bank + gold + silver + investments + business goods + money owed to you − debts you owe. If your wealth is below the nisab, no Zakat is due. For example, wealth of Rs. 1,000,000 with a nisab of Rs. 500,000 means Zakat of Rs. 25,000. Enter the current nisab yourself — it changes with the price of gold and silver and differs by country and school of thought, so this calculator never guesses it.",
  formulaCode: "Zakat = wealth × 2.5% (only when wealth ≥ nisab)",
  workedExample: {
    heading: "Worked example",
    input: "Cash Rs. 400,000 · Bank Rs. 300,000 · Gold Rs. 200,000 · Investments Rs. 100,000 · Nisab Rs. 500,000",
    result: "Wealth Rs. 1,000,000 · Reaches nisab · Zakat Rs. 25,000",
  },
  faqs: [
    {
      question: "What is the nisab, and where do I find the current value?",
      answer:
        "The nisab is the minimum wealth above which Zakat is due — traditionally the value of 87.48 grams of gold (or 612.36 grams of silver, depending on the school of thought). It changes every day with the price of gold and silver, so check the current gold or silver price in your country and enter the value yourself. This calculator never hardcodes a nisab, because a fixed number would go out of date.",
    },
    {
      question: "What counts as zakatable wealth?",
      answer:
        "Cash, money in the bank, gold and silver (at their current value), investments and shares, business goods held for sale, and money owed to you that you expect to get back. Your debts are subtracted. Your house, car and personal belongings you use are not zakatable.",
    },
    {
      question: "What if my wealth is below the nisab?",
      answer:
        "Then no Zakat is due — the calculator shows Rs. 0. Zakat is only owed when your wealth reaches the nisab and you have held it for a lunar year (hawl).",
    },
    {
      question: "Is this a religious ruling?",
      answer:
        "No — this is general information to help you work out the amount. If you are unsure whether something counts as zakatable, or which nisab applies to you, ask a scholar you trust.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your wealth details are never sent to a server, stored, or shared.",
    },
  ],
  related: ["vat-gst-calculator", "salary-calculator", "compound-interest-calculator", "bill-split-calculator"],
};
