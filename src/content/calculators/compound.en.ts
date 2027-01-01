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
  seoTitle: "Compound Interest Calculator – Savings Growth",
  description: "Free compound interest calculator: see how savings grow. Enter the principal, rate, years and compounding frequency. No sign-up.",
  formula:
    "Compound interest earns interest on interest: each period, the interest is added to the balance, so the next period earns interest on a larger amount. With principal P, annual rate r (as a decimal), n compounding periods per year and t years, the final amount is A = P × (1 + r ÷ n)^(n × t). Total interest is A − P. Compounding more often — monthly rather than yearly — gives a slightly larger final amount at the same rate.",
  formulaCode: "A = P × (1 + r ÷ n)^(n × t),  total interest = A − P",
  workedExample: {
    heading: "Worked example",
    input: "Principal: Rs. 1,000 · Rate: 5% per year · Term: 10 years · Compounded yearly",
    result: "Final amount: Rs. 1,628.89 · Total interest: Rs. 628.89",
  },
  guide: [
    { heading: "Interest on interest, in plain words", paragraphs: [
      "Compound interest means your money earns interest, and then that interest earns interest too. In the first year you earn interest only on what you put in. After that, the interest is added to your balance, so the next year's interest is worked out on a bigger amount. The balance grows slowly at first and faster later — that speeding-up is the whole power of compounding.",
      "A simple example: 1,000 at 5% per year, compounded yearly, becomes 1,050 after one year and 1,102.50 after two. After 10 years it is 1,628.89, so you earned 628.89 without adding anything. Leave it 20 years and it reaches about 2,653 — the second ten years earn far more than the first.",
    ] },
    { heading: "Compound versus simple interest", paragraphs: [
      "Simple interest is charged only on the original amount, so it adds the same amount every year: 1,000 at 5% simple interest earns 50 a year and reaches 1,500 after 10 years. Compound interest on the same terms reaches 1,628.89. The gap looks small early and widens every year you leave the money alone.",
      "The same maths works against you on a loan or a credit card. Interest added to a debt makes the debt grow faster, which is why paying only the minimum on a card keeps the balance alive for years. Compounding rewards savers and punishes borrowers — the formula does not care which side you are on.",
    ] },
    { heading: "How often interest is added", paragraphs: [
      "Compounding frequency is how often the interest is added to your balance: yearly, half-yearly, quarterly, monthly or daily. More often means slightly more growth at the same stated rate, because the interest starts earning sooner. The 1,000 at 5% for 10 years grows to 1,628.89 compounded yearly, and about 1,647 compounded monthly.",
      "The difference is real but small next to the rate itself and the number of years. When you compare two savings offers, compare the rate first, then the frequency, and always check whether the rate is fixed or can change. A higher rate compounded yearly usually beats a lower rate compounded monthly.",
    ] },
    { heading: "The rule of 72", paragraphs: [
      "A quick mental shortcut: divide 72 by the yearly rate to estimate how many years money takes to double. At 5% a year, 72 ÷ 5 is about 14.4 years. At 10%, about 7.2 years. It is an estimate, not exact, but it is close enough to compare offers in your head.",
      "The rule also shows why starting early beats saving more later. Money that doubles twice grows four times, so extra years at the beginning are worth more than extra money at the end. If two people save the same amount but one starts ten years earlier, the early starter usually ends far ahead.",
    ] },
    { heading: "What this calculator does not include", paragraphs: [
      "This calculator shows growth at a fixed rate with no money added or taken out. Real savings often have regular deposits, fees, taxes and rates that change, and inflation quietly reduces what the final amount can buy. Treat the result as a clear picture of compounding itself, not a promise about a real account.",
      "Enter your own principal, rate and years to test your situation — for example a bank deposit, a savings goal, or what a loan balance would do if you paid nothing. Because the calculation runs in your browser, your amounts are never sent anywhere.",
    ] },
  ],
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
