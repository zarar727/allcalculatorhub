import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Scientific Calculator page content (Arabic).
 * All figures below are verified by tests in tests/scientific.test.ts.
 * The evaluator is a safe shunting-yard parser — it never uses
 * eval(), so arbitrary code cannot run through the input.
 */
export const scientificContent: CalculatorContent = {
  slug: "scientific-calculator",
  title: "الحاسبة العلمية",
  description: "حاسبة علمية مجانية: حسابات أساسية، وsin/cos/tan، وعكس الدوال المثلثية، وقوى وجذور ولوغاريتمات، وπ وe، ومضروب وذاكرة. بدون تسجيل.",
  formula:
    "اكتب أو انقر عملية حسابية واضغط =. الوضع العادي فيه أرقام و+ − × ÷. ويضيف الوضع العلمي sin وcos وtan (بالدرجات أو الراديان)، وعكسها، والقوى (x² وx³ وx^y)، والجذور التربيعية والتكعيبية، وln وlog، و1/x، و%، وn! (المضروب). تحسب الحاسبة الإجابة بترتيب العمليات المعتاد: الأقواس أولًا، ثم القوى، ثم × و÷، ثم + و−. مثال: sin(30°) = 0.5 و7 × 8 = 56.",
  formulaCode: "sin(30°) = 0.5 · 7 × 8 = 56 · 2^10 = 1024 · 5! = 120",
  workedExample: {
    heading: "مثال محلول",
    input: "sin(30°) و7 × 8",
    result: "sin(30°) = 0.5 · 7 × 8 = 56",
  },
  faqs: [
    {
      question: "كيف أستخدم الدوال العلمية؟",
      answer:
        "بدّل إلى تبويب «علمية»، ثم انقر دالة واكتب الرقم داخل القوسين — مثال: sin(30). وبدّل بين الدرجات والراديان بزر الدرجات/الراديان: sin(30) تساوي 0.5 بالدرجات، لكن بالراديان يعني 30 ثلاثين راديانًا، وهي إجابة مختلفة.",
    },
    {
      question: "ماذا تفعل M+ وM− وMR؟",
      answer:
        "تضيف M+ الرقم الظاهر على الشاشة إلى الذاكرة، وتطرح M− منه، وتستدعي MR الذاكرة إلى الشاشة، وتمسح MC الذاكرة. إنها مثل جيب في الحاسبة يمكنك الاحتفاظ فيه برقم أثناء العمل على شيء آخر.",
    },
    {
      question: "ماذا يفعل زر %؟",
      answer:
        "يقسم الرقم على 100. فـ 50% تساوي 0.5، و200 × 10% تساوي 20. وهو مفيد لحساب نسبة مئوية من عدد دون التبديل إلى حاسبة النسبة المئوية.",
    },
    {
      question: "ما هو n! (المضروب)؟",
      answer:
        "المضروب يضرب عددًا صحيحًا في كل عدد صحيح أقل منه: 5! = 5 × 4 × 3 × 2 × 1 = 120. ويعمل فقط للأعداد الصحيحة من 0 إلى 170 (0! تساوي 1 بالتعريف).",
    },
    {
      question: "هل تُحفظ عملياتي الحسابية أو تُشارَك؟",
      answer:
        "لا. كل شيء يعمل في متصفحك فقط. لا تُرسل عملياتك الحسابية إلى خادم أبدًا، ولا تُخزَّن، ولا تُشارَك.",
    },
  ],
  related: ["percentage-calculator", "unit-converter", "bill-split-calculator", "date-calculator"],
};
