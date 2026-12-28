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
  description: "Free loan / EMI calculator: enter amount, rate and term for your monthly EMI, total interest and total payment. Home loan mode included.",
  formula:
    "EMI is worked out from the monthly interest rate r = annual rate ÷ 100 ÷ 12 and the number of monthly payments n = years × 12. With a rate above zero, EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1). If the rate is 0%, the EMI is simply the loan amount divided by the number of months. The yearly schedule below the result applies each monthly payment to interest first, then to the remaining balance. You can also choose a flat rate (interest on the full amount for the whole term, which costs more than the same reducing rate), add extra payments to finish early and save interest, or switch to an Islamic financing estimate (no interest — an agreed profit instead). Switch to Home loan mode for a mortgage: enter the home price and down payment, and the loan is the price minus the down payment, with a 15-year vs 30-year comparison.",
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
      question: "How do I calculate a home loan (mortgage)?",
      answer:
        "Switch to Home loan mode at the top of the calculator and enter the home price, your down payment, the interest rate and the term in years. The loan is the home price minus the down payment. The result shows the monthly payment, total interest and total payment — plus a 15-year vs 30-year comparison, so you can see how a shorter term costs more each month but much less interest overall. Principal and interest only: tax, insurance and other costs are not included.",
    },
    {
      question: "What is the difference between a flat rate and a reducing balance rate?",
      answer:
        "A reducing balance rate charges interest on the amount you still owe, so the interest falls as you repay. A flat rate charges interest on the full loan amount for the whole term. The same 10% costs much more as a flat rate — this calculator lets you compare both.",
    },
    {
      question: "How do extra payments save interest?",
      answer:
        "Any extra amount you pay goes straight to the principal, so the balance falls faster and less interest builds up. The calculator shows how many months you save and how much interest you save. Extra payments do not reduce the interest on a flat-rate loan, because flat interest is fixed for the whole term.",
    },
    {
      question: "What is the Islamic financing estimate?",
      answer:
        "An Islamic bank does not charge interest: it buys the asset and sells it to you at an agreed profit (murabaha) or leases it to you (ijara). Turn on the Islamic financing option and the calculator estimates the monthly payment from the profit rate instead of an interest rate. It is an estimate only — the real amount depends on the bank's contract and the asset's price.",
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
  related: [
    "compound-interest-calculator",
    "percentage-calculator",
    "salary-calculator",
    "vat-gst-calculator",
    "discount-calculator",
    "zakat-calculator",
  ],
};
