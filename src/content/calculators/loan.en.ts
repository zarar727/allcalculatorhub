import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Loan / EMI Calculator page content (English).
 * All figures below are verified by tests in tests/loan.test.ts:
 * Rs. 100,000 at 10% per year for 5 years gives EMI Rs. 2,124.70,
 * total payment Rs. 127,482.27 and total interest Rs. 27,482.27.
 */
export const loanContent: CalculatorContent = {
  slug: "loan-calculator",
  title: "Loan / EMI Calculator",
  description: "Free loan / EMI calculator: enter the amount, rate and term to get your monthly EMI, total interest and total payment. No sign-up.",
  formula:
    "EMI is worked out from the monthly interest rate r = annual rate ÷ 100 ÷ 12 and the number of monthly payments n = years × 12. With a rate above zero, EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1). If the rate is 0%, the EMI is simply the loan amount divided by the number of months. The yearly schedule below the result applies each monthly payment to interest first, then to the remaining balance.",
  formulaCode: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1),  r = annual rate ÷ 100 ÷ 12,  n = years × 12",
  workedExample: {
    heading: "Worked example",
    input: "Loan: Rs. 100,000 · Rate: 10% per year · Term: 5 years",
    result: "EMI: Rs. 2,124.70 per month · Total payment: Rs. 127,482.27 · Total interest: Rs. 27,482.27",
  },
  faqs: [
    {
      question: "What is EMI?",
      answer:
        "EMI stands for Equated Monthly Instalment — the fixed amount you pay every month until the loan is repaid. Each payment covers that month's interest first, and the rest reduces the amount you still owe.",
    },
    {
      question: "Why is the total interest so much more than the rate suggests?",
      answer:
        "Interest is charged on the balance you still owe, month by month, over the whole term. A longer term means more monthly interest charges, so the total interest grows even though the monthly payment falls.",
    },
    {
      question: "What happens if the interest rate is 0%?",
      answer:
        "With a 0% rate there is no interest at all: the EMI is simply the loan amount divided by the number of months, and the total payment equals the loan amount.",
    },
    {
      question: "Does this calculator include fees or taxes?",
      answer:
        "No. It calculates principal and interest only. Processing fees, insurance and taxes are not included, so the real cost of a loan can be slightly higher — check your lender's offer for those.",
    },
    {
      question: "Is my loan information saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your loan amount, rate and term are never sent to a server, stored, or shared.",
    },
  ],
  related: ["compound-interest-calculator", "mortgage-calculator", "percentage-calculator", "salary-calculator"],
};
