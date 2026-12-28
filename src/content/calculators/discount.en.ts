import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Discount Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/discount.test.ts.
 * Prices are currency-neutral: enter a price in your own currency
 * and the results are in that same currency.
 */
export const discountContent: CalculatorContent = {
  slug: "discount-calculator",
  title: "Discount Calculator",
  description: "Free discount calculator: enter the original price and discount percentage to see how much you save and the final price. No sign-up.",
  formula:
    "To find the saving, multiply the original price by the discount percentage and divide by 100, then subtract that saving from the original price to get the final price. To work backwards from a sale price, divide the sale price by (1 − discount ÷ 100) to recover the original price.",
  formulaCode: "Saved = Price × (Discount % ÷ 100)  ·  Final price = Price − Saved  ·  Original = Sale price ÷ (1 − Discount % ÷ 100)",
  workedExample: {
    heading: "Worked example",
    input: "Original price: Rs. 2,000 · Discount: 25% off",
    result: "Saved = 2,000 × 25% = Rs. 500 · You pay = 2,000 − 500 = Rs. 1,500",
  },
  faqs: [
    {
      question: "How do I calculate a discount?",
      answer:
        "Multiply the original price by the discount percentage and divide by 100 to get the amount saved, then subtract it from the price. For example, 25% off Rs. 2,000 saves Rs. 500, so you pay Rs. 1,500.",
    },
    {
      question: "How do I find the original price from a sale price?",
      answer:
        "Divide the sale price by (1 − discount ÷ 100). For example, if you paid Rs. 1,500 after a 25% discount, the original price was 1,500 ÷ 0.75 = Rs. 2,000. Use the “Sale price → original price” mode above.",
    },
    {
      question: "What does “25% off” mean?",
      answer:
        "You pay 75% of the original price and save 25% of it. On Rs. 2,000 that is a saving of Rs. 500 and a final price of Rs. 1,500.",
    },
    {
      question: "Can I use my own currency?",
      answer:
        "Yes. Enter the price in whatever currency you use — Rs., $, £ or € — and the saving and final price are shown in that same currency.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your prices are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "percentage-calculator",
    "bill-split-calculator",
    "vat-gst-calculator",
    "salary-calculator",
    "loan-calculator",
    "age-calculator",
  ],
};
