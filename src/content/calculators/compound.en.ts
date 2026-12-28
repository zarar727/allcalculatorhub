import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Compound Interest Calculator page content (English).
 * All figures below are verified by tests in tests/compound.test.ts:
 * Rs. 1,000 at 5% per year for 10 years, compounded yearly, grows
 * to Rs. 1,628.89 — total interest Rs. 628.89.
 */
export const compoundContent: CalculatorContent = {
  slug: "compound-interest-calculator",
  title: "Compound Interest Calculator",
  description: "Free compound interest calculator: see how savings grow. Enter the principal, rate, years and compounding frequency. No sign-up.",
  formula:
    "Compound interest earns interest on interest: each period, the interest is added to the balance, so the next period earns interest on a larger amount. With principal P, annual rate r (as a decimal), n compounding periods per year and t years, the final amount is A = P × (1 + r ÷ n)^(n × t). Total interest is A − P. Compounding more often — monthly rather than yearly — gives a slightly larger final amount at the same rate.",
  formulaCode: "A = P × (1 + r ÷ n)^(n × t),  total interest = A − P",
  workedExample: {
    heading: "Worked example",
    input: "Principal: Rs. 1,000 · Rate: 5% per year · Term: 10 years · Compounded yearly",
    result: "Final amount: Rs. 1,628.89 · Total interest: Rs. 628.89",
  },
  faqs: [
    {
      question: "What is compound interest?",
      answer:
        "Compound interest is interest earned on both your original amount and the interest already added. Because the balance grows each period, the interest earned each year gets bigger over time.",
    },
    {
      question: "How is compound interest different from simple interest?",
      answer:
        "Simple interest is charged only on the original amount, so it grows by the same amount every year. Compound interest is charged on the growing balance, so it grows faster the longer you leave it.",
    },
    {
      question: "Does compounding monthly give more than compounding yearly?",
      answer:
        "Yes, slightly. With the same annual rate, interest added monthly starts earning interest sooner than interest added once a year, so the final amount is a little higher.",
    },
    {
      question: "Does this calculator include regular deposits?",
      answer:
        "No. This calculator grows a single lump sum only. Regular monthly contributions are not included — the final amount is what your starting amount alone grows to.",
    },
    {
      question: "Is my information saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your amounts and rates are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "loan-calculator",
    "percentage-calculator",
    "salary-calculator",
    "zakat-calculator",
    "discount-calculator",
    "vat-gst-calculator",
  ],
};
