import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Mortgage Calculator page content (English).
 * All figures below are verified by tests in tests/mortgage.test.ts:
 * a $300,000 home with a $60,000 down payment at 6% per year over
 * 30 years gives a $240,000 loan, a monthly payment of $1,438.92
 * (principal and interest only) and total interest of $278,011.65.
 * The same loan over 15 years costs $2,025.26 per month with total
 * interest of $124,546.15.
 */
export const mortgageContent: CalculatorContent = {
  slug: "mortgage-calculator",
  title: "Mortgage Calculator",
  description: "Free mortgage calculator: enter the home price, down payment, rate and term for your monthly payment and total interest. No sign-up.",
  formula:
    "The monthly payment covers principal and interest only. With loan amount L = home price − down payment, monthly rate r = annual rate ÷ 100 ÷ 12 and n = years × 12 monthly payments, the payment is L × r × (1 + r)^n ÷ ((1 + r)^n − 1). If the rate is 0%, the payment is simply L ÷ n. Property tax, home insurance and other costs are not included — your real monthly bill may be higher.",
  formulaCode: "Monthly payment = L × r × (1 + r)^n ÷ ((1 + r)^n − 1),  L = home price − down payment",
  workedExample: {
    heading: "Worked example",
    input: "Home price: $300,000 · Down payment: $60,000 · Rate: 6% per year · Term: 30 years",
    result: "Loan: $240,000 · Monthly payment (principal and interest): $1,438.92 · Total interest: $278,011.65",
  },
  faqs: [
    {
      question: "What does the monthly payment include?",
      answer:
        "Principal and interest only — the part that repays the loan and the interest charged on it. It does not include property tax, home insurance or any other costs, so your real monthly bill may be higher.",
    },
    {
      question: "Is a 15-year mortgage better than a 30-year mortgage?",
      answer:
        "A 15-year mortgage has a higher monthly payment but much less total interest, so the home costs less overall. A 30-year mortgage has a lower monthly payment but far more total interest. The comparison table below the result shows both for your numbers.",
    },
    {
      question: "What is a down payment?",
      answer:
        "The down payment is the amount you pay towards the home yourself, up front. The mortgage covers the rest: loan amount = home price − down payment. A larger down payment means a smaller loan and lower monthly payments.",
    },
    {
      question: "What happens if the interest rate is 0%?",
      answer:
        "With a 0% rate there is no interest at all: the monthly payment is simply the loan amount divided by the number of months, and the total payment equals the loan amount.",
    },
    {
      question: "Is my information saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your home price, down payment and rate are never sent to a server, stored, or shared.",
    },
  ],
  related: ["loan-calculator", "compound-interest-calculator", "percentage-calculator", "salary-calculator"],
};
