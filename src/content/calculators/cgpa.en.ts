import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * CGPA Calculator page content (English).
 * Guide + FAQs together are 800–1200 words. Worldwide framing:
 * no single country's rule is the default story; the common rule
 * is first and named rules live in the selector with a disclaimer.
 * CBSE x 9.5 verified: CBSE Circular No. 24, 28 May 2010
 * ("Overall indicative percentage of marks = 9.5 x CGPA");
 * CBSE notice 30 Nov 2023: the board does not declare a
 * percentage. Figures verified by tests in tests/cgpa.test.ts.
 */
export const cgpaContent: CalculatorContent = {
  slug: "cgpa-calculator",
  title: "CGPA Calculator",
  seoTitle: "CGPA Calculator – CGPA to Percentage & GPA",
  description:
    "Free CGPA calculator: CGPA to percentage, semester GPA, CGPA from semesters, percentage to GPA, target CGPA and repeat-course improvement. No sign-up.",
  formula:
    "GPA is a weighted average: multiply each subject's credit hours by its grade points, add everything, then divide by the total credit hours. Three credits of A (4.0) and four credits of B (3.0) give (3 × 4 + 4 × 3) ÷ 7 = 24 ÷ 7 = 3.43. CGPA uses the same idea across semesters, weighted by credits. Converting CGPA to percentage has no single worldwide rule: the common rule multiplies by 10, so CGPA 8.5 is 85%.",
  formulaCode: "GPA = (Credits × Grade points, added for all subjects) ÷ Total credits",
  workedExample: {
    heading: "Worked example",
    input: "CGPA 8.5 on a 10-point scale",
    result: "Common rule: 8.5 × 10 = 85% · CBSE rule: 8.5 × 9.5 = 80.75%",
  },
  guide: [
    {
      heading: "CGPA to percentage: why every answer looks different",
      paragraphs: [
        "Search for your CGPA in percentage and you will find three different answers, and all three can be right. That is because there is no single worldwide conversion. Each board and university sets its own rule, and admission forms usually want the rule of your own institution. This page therefore asks you to pick the rule first. The common rule, used by many colleges on a 10-point scale, multiplies CGPA by 10: a CGPA of 8.5 becomes 85%, and 9.2 becomes 92%.",
        "The CBSE rule multiplies by 9.5 instead, so 8.5 becomes 80.75%. CBSE set this out in its Circular No. 24 of 28 May 2010 and called the result an indicative percentage. Indicative means a fair working figure, not your exact marks, because a grade point covered a whole band of marks. CBSE has also said, in a notice dated 30 November 2023, that the board itself does not calculate or declare a percentage. So if a form asks for a CBSE percentage, 9.5 × CGPA is the accepted working figure, but it is not a number the board printed.",
        "Some universities publish patterns such as (CGPA − 0.75) × 10, which turns 8.5 into 77.5%, or (CGPA − 0.5) × 10, which turns it into 80%. On a 4.0 scale, a plain proportion gives 3.5 ÷ 4 × 100 = 87.5%, but many 4.0-scale universities use their own table, so treat that as an estimate. Whichever rule you pick here, the official rule of your university or board is final for admission and jobs. If your transcript prints a conversion formula, that formula wins over every calculator, including this one.",
      ],
    },
    {
      heading: "Semester GPA and CGPA: the weighted average",
      paragraphs: [
        "GPA answers one question: on average, how well did you do, counting heavier subjects more? A subject with more credit hours pulls your GPA more than a light subject. The method is always the same. Multiply each subject's credit hours by its grade points, add all those numbers, then divide by your total credit hours. For example, Mathematics 3 credits with an A (4.0 points) and English 4 credits with a B (3.0 points) give (3 × 4 + 4 × 3) ÷ (3 + 4) = 24 ÷ 7 = 3.43. A plain average of 4.0 and 3.0 would give 3.50, which is wrong because English carried more credits.",
        "CGPA is the same weighted average stretched over every finished semester. Add each semester's GPA multiplied by its credits, then divide by all credits so far. A first semester of 3.00 over 30 credits followed by 4.00 over 10 credits gives (90 + 40) ÷ 40 = 3.25, not the plain average 3.50. This is why one strong small semester cannot fully repair a weak heavy semester, and why protecting your high-credit subjects matters most. A failed subject usually counts with zero points but its credits still count, which is why one F hurts so much. The semester and CGPA tools above do this weighting for you; just add a row per subject or per semester.",
      ],
    },
    {
      heading: "Target CGPA: what you need next term",
      paragraphs: [
        "Students often ask what GPA they need next term to reach a target CGPA. The maths works backwards from the weighted average. Suppose your CGPA is 3.00 after 60 credits, you will take 15 credits next term, and you want 3.20. You need (3.20 × 75 − 3.00 × 60) ÷ 15 = (240 − 180) ÷ 15 = 4.00, a perfect term. The target tool above does this for you and, just as importantly, tells you when a target is impossible in one term. Wanting 3.50 in that same situation would need a GPA above the scale maximum, so the tool shows the highest CGPA you can actually reach, 3.20, and you can plan over two terms instead.",
        "Two honest warnings. First, the more credits you have already finished, the slower your CGPA moves, because each new term is a smaller share of the total. Early semesters are therefore the cheapest time to build a strong CGPA. Second, a required GPA of exactly the maximum leaves no room for one bad exam, so treat targets that need perfection as a stretch goal and keep a backup plan, such as a slightly lower target or one extra term.",
      ],
    },
    {
      heading: "Repeating a course, and other common questions",
      paragraphs: [
        "Repeating a course can raise your CGPA, but how much depends on your university's policy. Under replace or latest-attempt policies, the old grade is removed and the new grade counts in its place. Under a best-attempt policy, only the better of the two grades counts, so a worse repeat cannot hurt you. Under an all-attempts policy, both grades stay and the repeat simply adds more credits. For example, with a CGPA of 3.00 over 60 credits, repeating a 3-credit course from 2.0 points to 4.0 points lifts you to 3.10 under replace, but only to about 3.05 if all attempts count. The repeat tool above shows each policy; pick the one written in your university's rules, and if you are unsure, ask your department before paying repeat fees.",
        "A few last points students mix up. Percentage to GPA is just the conversion rule run backwards, so use the same rule in both directions. A grade from marks, such as 850 out of 1100 being 77.27% and Grade A on the common scale, is covered by our Marks Percentage Calculator. And no result on this page is an official transcript or certified equivalency. For admission, scholarships and jobs, your university's own conversion, certificate or transcript is the document that counts.",
      ],
    },
    {
      heading: "Grading scales around the world, and planning ahead",
      paragraphs: [
        "Students in different countries meet different scales: 4.0 in much of the USA, Pakistan and the Gulf, 4.3 or 4.33 where an A+ earns extra points, 5.0 in Nigeria and many Bangladeshi schools, 7.0 in much of Australia, and 10.0 in India. The United Kingdom mostly uses percentages and degree classifications instead of GPA. This page lets you pick your scale — the country menu is only a shortcut to the common scale there — and if your university uses something else, choose the custom scale and type your own maximum, passing points and letter grades. What this page will never do is invent your university's rule: if you do not know your conversion formula, choose that option and the tool explains where to find it instead of guessing a percentage.",
        "Planning works the same honest way. The target tool now spreads your goal over every remaining semester: it shows the GPA you need each term, whether the target is achievable at all, the highest CGPA you can reach, and a semester-by-semester plan from your own numbers. The grade tool handles weighted parts — an assignment worth 20%, a quiz 10%, a midterm 30% and a final 40% must add up to 100% — and the semester chart is drawn only from the semesters you typed. Nothing is stored: every calculation runs in your browser.",
      ],
    },
  ],
  faqs: [
    {
      question: "How do I convert CGPA to percentage?",
      answer:
        "Pick the rule your university uses, then apply it. The common rule multiplies CGPA by 10, so 8.5 becomes 85%. The CBSE indicative rule multiplies by 9.5, so 8.5 becomes 80.75%. Some universities use (CGPA − 0.75) × 10, giving 77.5%. There is no single worldwide rule, so check your transcript or university regulations.",
    },
    {
      question: "What is 8.5 CGPA in percentage?",
      answer:
        "By the common rule, 8.5 × 10 = 85%. By the CBSE indicative rule, 8.5 × 9.5 = 80.75%. By the (CGPA − 0.75) × 10 pattern some universities use, it is 77.5%. Use the figure your own institution asks for.",
    },
    {
      question: "How is semester GPA calculated?",
      answer:
        "Multiply each subject's credit hours by its grade points, add everything, and divide by total credit hours. For example, 3 credits of A (4.0) plus 4 credits of B (3.0) is (12 + 12) ÷ 7 = 3.43. Heavier subjects count more, which is why it is called a weighted average.",
    },
    {
      question: "How do I calculate CGPA from semester GPAs?",
      answer:
        "Weight each semester by its credits: add semester GPA × credits for every semester, then divide by total credits. A 3.00 semester of 30 credits plus a 4.00 semester of 10 credits gives (90 + 40) ÷ 40 = 3.25. Do not take a plain average of the two GPAs.",
    },
    {
      question: "What GPA do I need next term to reach my target CGPA?",
      answer:
        "Use the Target CGPA tool above: enter your current CGPA, finished credits, next term credits and target. For example, at 3.00 after 60 credits, reaching 3.20 with 15 more credits needs a perfect 4.00 term. If the target is impossible in one term, the tool shows the highest CGPA you can reach.",
    },
    {
      question: "Does repeating a course improve my CGPA?",
      answer:
        "Usually yes, but the size of the improvement depends on policy. Replace and latest-attempt policies remove the old grade, best-attempt keeps only the better grade, and all-attempts keeps both. Check your university's written policy before repeating, and use the repeat tool above to preview each outcome.",
    },
    {
      question: "Is my academic data saved or shared?",
      answer:
        "No. Every calculation on this page runs in your browser only. Your grades are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "gpa-calculator",
    "marks-percentage-calculator",
    "percentage-calculator",
    "age-calculator",
    "scientific-calculator",
    "date-calculator",
  ],
};
