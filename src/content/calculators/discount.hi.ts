import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Discount Calculator page content (Hindi).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/discount.test.ts.
 * Prices are currency-neutral: enter a price in your own currency
 * and the results are in that same currency.
 */
export const discountContent: CalculatorContent = {
  slug: "discount-calculator",
  title: "छूट कैलकुलेटर",
  description: "मुफ्त छूट कैलकुलेटर: बचत और अंतिम कीमत जानने के लिए असली कीमत और छूट प्रतिशत डालें। कोई साइन-अप नहीं।",
  formula:
    "बचत निकालने के लिए असली कीमत को छूट प्रतिशत से गुणा करें और 100 से भाग दें, फिर अंतिम कीमत के लिए वह बचत असली कीमत से घटाएँ। बिक्री मूल्य से उल्टा असली कीमत निकालने के लिए बिक्री मूल्य को (1 − छूट ÷ 100) से भाग दें।",
  formulaCode: "बचत = कीमत × (छूट % ÷ 100)  ·  अंतिम कीमत = कीमत − बचत  ·  असली कीमत = बिक्री मूल्य ÷ (1 − छूट % ÷ 100)",
  workedExample: {
    heading: "हल किया हुआ उदाहरण",
    input: "असली कीमत: Rs. 2,000 · छूट: 25%",
    result: "बचत = 2,000 × 25% = Rs. 500 · आप भुगतान करते हैं = 2,000 − 500 = Rs. 1,500",
  },
  faqs: [
    {
      question: "छूट कैसे निकालें?",
      answer:
        "असली कीमत को छूट प्रतिशत से गुणा करें और 100 से भाग दें ताकि बची हुई राशि मिले, फिर उसे कीमत से घटाएँ। जैसे Rs. 2,000 पर 25% छूट से Rs. 500 बचते हैं, इसलिए आप Rs. 1,500 भुगतान करते हैं।",
    },
    {
      question: "बिक्री मूल्य से असली कीमत कैसे निकालें?",
      answer:
        "बिक्री मूल्य को (1 − छूट ÷ 100) से भाग दें। जैसे अगर आपने 25% छूट के बाद Rs. 1,500 चुकाए, तो असली कीमत 1,500 ÷ 0.75 = Rs. 2,000 थी। ऊपर “बिक्री मूल्य → असली कीमत” मोड इस्तेमाल करें।",
    },
    {
      question: "“25% छूट” का क्या मतलब है?",
      answer:
        "आप असली कीमत का 75% भुगतान करते हैं और इसका 25% बचाते हैं। Rs. 2,000 पर यह Rs. 500 की बचत और Rs. 1,500 की अंतिम कीमत है।",
    },
    {
      question: "क्या मैं अपनी मुद्रा इस्तेमाल कर सकता हूँ?",
      answer:
        "हाँ। कीमत अपनी किसी भी मुद्रा में डालें — Rs., $, £ या € — और बचत और अंतिम कीमत उसी मुद्रा में दिखाए जाते हैं।",
    },
    {
      question: "क्या मेरा डेटा सहेजा या साझा किया जाता है?",
      answer:
        "नहीं। गणना सिर्फ़ आपके ब्राउज़र में होती है। आपकी कीमतें कभी किसी सर्वर को नहीं भेजी जातीं, न स्टोर की जाती हैं, न साझा की जाती हैं।",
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
