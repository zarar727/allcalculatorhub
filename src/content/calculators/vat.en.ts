import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * VAT / GST Calculator page content (English).
 * All figures below are verified by tests in tests/vat.test.ts.
 * VAT and GST are the same idea under different names.
 */
export const vatContent: CalculatorContent = {
  slug: "vat-gst-calculator",
  title: "VAT / GST Calculator",
  seoTitle: "VAT / GST Calculator – Add or Remove Tax",
  description: "Free VAT / GST calculator: add VAT or GST to a price, or extract the tax already included in a price, at any rate you enter. No sign-up.",
  formula:
    "VAT and GST are the same idea under different names — a tax on the price. To ADD tax: tax = price × rate ÷ 100, and the total is price + tax. For example, Rs. 1,000 + 18% VAT is Rs. 180 tax and Rs. 1,180 in total. To EXTRACT tax from a price that already includes it: net price = price ÷ (1 + rate ÷ 100), and the tax is price − net price. So Rs. 1,180 including 18% VAT is Rs. 180 tax and Rs. 1,000 without tax.",
  formulaCode: "Add: tax = price × rate ÷ 100 · Extract: net = price ÷ (1 + rate ÷ 100)",
  workedExample: {
    heading: "Worked example",
    input: "Price: Rs. 1,000 · VAT: 18%",
    result: "Add: tax Rs. 180 · Total Rs. 1,180 · Extract from Rs. 1,180: tax Rs. 180 · Net Rs. 1,000",
  },
  guide: [
    { heading: "VAT and GST are the same idea", paragraphs: [
      "VAT (Value Added Tax) and GST (Goods and Services Tax) are two names for the same thing: a percentage tax added to the price of goods and services. It is called VAT in the UK, the EU and the UAE, and GST in Pakistan, India, Australia and other countries. The maths is identical — only the name and the rate differ.",
      "Rates differ by country and sometimes by product. Common examples are 5% in the UAE, 20% in the UK and 18% in India and Pakistan, with lower rates for some goods — always check your country's current rate. This calculator never assumes a rate; you enter the one that applies to you.",
    ] },
    { heading: "Adding tax to a price", paragraphs: [
      "To add tax, multiply the price by the rate and divide by 100. A price of 1,000 with 18% VAT has tax of 1,000 × 18 ÷ 100 = 180, so the total is 1,180. Businesses quote prices without tax this way, and the tax is added on the invoice.",
      "A quick check: 10% of a price is the price divided by 10, so 18% is a little under double that. If a total looks far from that estimate, re-check the rate and whether the price already included tax.",
    ] },
    { heading: "Taking tax out of a price", paragraphs: [
      "Shop prices often already include tax, and you may need the price without it — for accounts, expenses or comparing quotes. Divide the tax-inclusive price by (1 + rate ÷ 100). A total of 1,180 including 18% VAT gives 1,180 ÷ 1.18 = 1,000 without tax, so the tax inside is 180.",
      "The common mistake is taking 18% of 1,180, which gives 212.40 — too much, because the 18% was charged on 1,000, not on 1,180. Extracting tax always divides; it never subtracts the percentage of the final price. This calculator's extract mode does it correctly.",
    ] },
    { heading: "Inclusive versus exclusive prices", paragraphs: [
      "Before comparing two quotes, make sure both are on the same basis. A price of 1,000 plus 18% tax and a price of 1,180 including tax are the same deal, even though the first number looks smaller. Ask every seller one question: does this price include tax?",
      "The same applies to discounts: a discount taken before tax reduces the tax as well, while a discount after tax does not. When an offer is unclear, work out the final total you will actually pay and compare totals, not percentages.",
    ] },
    { heading: "Everyday examples", paragraphs: [
      "A freelancer billing 50,000 plus 18% GST invoices 59,000 in total. A traveller seeing a hotel price of 118 including 18% tax is paying 100 for the room and 18 in tax. A shopkeeper pricing an item at 500 before 5% VAT puts 525 on the final bill.",
      "Enter any price and rate in your own currency and switch between add and extract modes. The calculation runs in your browser, so invoice amounts you test here are never sent to a server or shared.",
    ] },
  ],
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
