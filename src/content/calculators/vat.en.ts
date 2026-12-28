import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * VAT / GST Calculator page content (English).
 * All figures below are verified by tests in tests/vat.test.ts.
 * VAT and GST are the same idea under different names.
 */
export const vatContent: CalculatorContent = {
  slug: "vat-gst-calculator",
  title: "VAT / GST Calculator",
  description: "Free VAT / GST calculator: add VAT or GST to a price, or extract the tax already included in a price, at any rate you enter. No sign-up.",
  formula:
    "VAT and GST are the same idea under different names — a tax on the price. To ADD tax: tax = price × rate ÷ 100, and the total is price + tax. For example, Rs. 1,000 + 18% VAT is Rs. 180 tax and Rs. 1,180 in total. To EXTRACT tax from a price that already includes it: net price = price ÷ (1 + rate ÷ 100), and the tax is price − net price. So Rs. 1,180 including 18% VAT is Rs. 180 tax and Rs. 1,000 without tax.",
  formulaCode: "Add: tax = price × rate ÷ 100 · Extract: net = price ÷ (1 + rate ÷ 100)",
  workedExample: {
    heading: "Worked example",
    input: "Price: Rs. 1,000 · VAT: 18%",
    result: "Add: tax Rs. 180 · Total Rs. 1,180 · Extract from Rs. 1,180: tax Rs. 180 · Net Rs. 1,000",
  },
  faqs: [
    {
      question: "What is the difference between VAT and GST?",
      answer:
        "They are the same idea: a tax added to the price of goods and services. It is called VAT (Value Added Tax) in the UK, the EU and the UAE, and GST (Goods and Services Tax) in Pakistan, India, Australia and others. The maths is identical — only the name and the rate differ.",
    },
    {
      question: "How do I know which rate to enter?",
      answer:
        "Enter the rate that applies to you. Common rates are 5% in the UAE, 20% in the UK, 18% in India and 18% in Pakistan (with lower rates for some goods). The calculator never assumes a rate — you always enter it yourself, so check your country's current rate.",
    },
    {
      question: "What does 'extract VAT' mean?",
      answer:
        "It means the price you see already includes the tax, and you want to know how much of it is tax. A shop price of Rs. 1,180 including 18% VAT is Rs. 1,000 of goods plus Rs. 180 of tax. You cannot just take 18% off Rs. 1,180 — that would be Rs. 212.40, which is wrong, because the 18% was charged on the Rs. 1,000, not on the Rs. 1,180.",
    },
    {
      question: "Does this calculator include other taxes or fees?",
      answer:
        "No — only the VAT/GST rate you enter. Other taxes, delivery charges and fees are not included.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your prices are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "discount-calculator",
    "bill-split-calculator",
    "percentage-calculator",
    "salary-calculator",
    "loan-calculator",
    "zakat-calculator",
  ],
};
