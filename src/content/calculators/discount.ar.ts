import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Discount Calculator page content (Arabic).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/discount.test.ts.
 * Prices are currency-neutral: enter a price in your own currency
 * and the results are in that same currency.
 */
export const discountContent: CalculatorContent = {
  slug: "discount-calculator",
  title: "حاسبة الخصم",
  description: "حاسبة خصم مجانية: أدخل السعر الأصلي ونسبة الخصم لترى كم توفر والسعر النهائي. بدون تسجيل.",
  formula:
    "لمعرفة التوفير، اضرب السعر الأصلي في نسبة الخصم واقسم على 100، ثم اطرح ذلك التوفير من السعر الأصلي لتحصل على السعر النهائي. وللعمل بالعكس من سعر البيع، اقسم سعر البيع على (1 − الخصم ÷ 100) لاستعادة السعر الأصلي.",
  formulaCode: "المُوفَّر = السعر × (نسبة الخصم % ÷ 100)  ·  السعر النهائي = السعر − المُوفَّر  ·  الأصلي = سعر البيع ÷ (1 − نسبة الخصم % ÷ 100)",
  workedExample: {
    heading: "مثال محلول",
    input: "السعر الأصلي: Rs. 2,000 · الخصم: 25%",
    result: "المُوفَّر = 2,000 × 25% = Rs. 500 · تدفع = 2,000 − 500 = Rs. 1,500",
  },
  faqs: [
    {
      question: "كيف أحسب خصمًا؟",
      answer:
        "اضرب السعر الأصلي في نسبة الخصم واقسم على 100 لتحصل على المبلغ الموفَّر، ثم اطرحه من السعر. مثال: خصم 25% على Rs. 2,000 يوفر Rs. 500، فتدفع Rs. 1,500.",
    },
    {
      question: "كيف أعرف السعر الأصلي من سعر البيع؟",
      answer:
        "اقسم سعر البيع على (1 − الخصم ÷ 100). مثال: إذا دفعت Rs. 1,500 بعد خصم 25%، فكان السعر الأصلي 1,500 ÷ 0.75 = Rs. 2,000. استخدم وضع «أعرف سعر البيع» أعلاه.",
    },
    {
      question: "ماذا يعني «خصم 25%»؟",
      answer:
        "تدفع 75% من السعر الأصلي وتوفر 25% منه. وعلى Rs. 2,000 يكون ذلك توفير Rs. 500 وسعرًا نهائيًا Rs. 1,500.",
    },
    {
      question: "هل يمكنني استخدام عملتي؟",
      answer:
        "نعم. أدخل السعر بأي عملة تستخدمها — Rs. أو $ أو £ أو € — وسيظهر التوفير والسعر النهائي بنفس العملة.",
    },
    {
      question: "هل تُحفظ بياناتي أو تُشارَك؟",
      answer:
        "لا. يعمل الحساب في متصفحك فقط. لا تُرسل أسعارك إلى خادم أبدًا، ولا تُخزَّن، ولا تُشارَك.",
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
