import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Discount Calculator page content (Urdu).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/discount.test.ts.
 * Prices are currency-neutral: enter a price in your own currency
 * and the results are in that same currency.
 */
export const discountContent: CalculatorContent = {
  slug: "discount-calculator",
  title: "رعایت کیلکولیٹر",
  description: "مفت رعایت کیلکولیٹر: اصل قیمت اور رعایت کا فیصد درج کریں اور دیکھیں کہ آپ کتنا بچاتے ہیں اور حتمی قیمت کیا ہے۔ کوئی سائن اپ نہیں۔",
  formula:
    "بچت معلوم کرنے کے لیے اصل قیمت کو رعایت کے فیصد سے ضرب دیں اور 100 سے تقسیم کریں، پھر وہ بچت اصل قیمت سے تفریق کریں تو حتمی قیمت ملتی ہے۔ فروخت قیمت سے الٹا اصل قیمت معلوم کرنے کے لیے فروخت قیمت کو (1 − رعایت ÷ 100) سے تقسیم کریں۔",
  formulaCode: "بچت = قیمت × (رعایت % ÷ 100)  ·  حتمی قیمت = قیمت − بچت  ·  اصل قیمت = فروخت قیمت ÷ (1 − رعایت % ÷ 100)",
  workedExample: {
    heading: "حل شدہ مثال",
    input: "اصل قیمت: Rs. 2,000 · رعایت: 25% رعایت",
    result: "بچت = 2,000 × 25% = Rs. 500 · آپ ادا کرتے ہیں = 2,000 − 500 = Rs. 1,500",
  },
  faqs: [
    {
      question: "رعایت کیسے نکالوں؟",
      answer:
        "اصل قیمت کو رعایت کے فیصد سے ضرب دیں اور 100 سے تقسیم کریں تو بچت کی رقم ملتی ہے، پھر اسے قیمت سے تفریق کریں۔ مثلاً، Rs. 2,000 پر 25% رعایت سے Rs. 500 بچتے ہیں، اس لیے آپ Rs. 1,500 ادا کرتے ہیں۔",
    },
    {
      question: "فروخت قیمت سے اصل قیمت کیسے معلوم کروں؟",
      answer:
        "فروخت قیمت کو (1 − رعایت ÷ 100) سے تقسیم کریں۔ مثلاً، اگر آپ نے 25% رعایت کے بعد Rs. 1,500 ادا کیے تو اصل قیمت تھی 1,500 ÷ 0.75 = Rs. 2,000۔ اوپر ”فروخت قیمت → اصل قیمت“ والا موڈ استعمال کریں۔",
    },
    {
      question: "”25% رعایت“ کا کیا مطلب ہے؟",
      answer:
        "آپ اصل قیمت کا 75% ادا کرتے ہیں اور اس کا 25% بچاتے ہیں۔ Rs. 2,000 پر یہ Rs. 500 کی بچت اور Rs. 1,500 کی حتمی قیمت ہے۔",
    },
    {
      question: "کیا میں اپنی کرنسی استعمال کر سکتا ہوں؟",
      answer:
        "جی ہاں۔ قیمت جس بھی کرنسی میں استعمال کرتے ہیں اس میں درج کریں — Rs.، $، £ یا € — اور بچت اور حتمی قیمت اسی کرنسی میں دکھائی جاتی ہے۔",
    },
    {
      question: "کیا میرا ڈیٹا محفوظ یا شیئر کیا جاتا ہے؟",
      answer:
        "نہیں۔ حساب صرف آپ کے براؤزر میں ہوتا ہے۔ آپ کی قیمتیں کبھی کسی سرور کو نہیں بھیجی جاتیں، محفوظ نہیں کی جاتیں، اور شیئر نہیں کی جاتیں۔",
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
