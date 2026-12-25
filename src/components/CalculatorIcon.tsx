/**
 * Calculator and category icons, drawn in the preview's line style
 * (stroke currentColor, 1.8 width, round caps/joins). The 10
 * original calculator icons and the 4 category icons copy the
 * preview's paths exactly; the 5 final-round calculators get new
 * icons in the same style.
 */

const CALCULATOR_ICONS: Record<string, string> = {
  "age-calculator":
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  "percentage-calculator":
    '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/>',
  "bmi-calculator":
    '<path d="M12 20.5S4 15.6 4 9.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.7-8 10.6-8 10.6Z"/>',
  "loan-calculator":
    '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  "compound-interest-calculator":
    '<path d="M4 19.5 9 13l3.5 3L20 6.5"/><path d="M14.5 6.5H20V12"/>',
  "discount-calculator":
    '<path d="M3.5 12.5v-9h9L21 12l-8.5 8.5Z"/><circle cx="8" cy="8" r="1.6"/>',
  "gpa-calculator":
    '<path d="M3 9.5 12 5l9 4.5-9 4.5Z"/><path d="M6.5 11.5V16c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.5"/><path d="M21 9.5V15"/>',
  "date-calculator":
    '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  "salary-calculator":
    '<rect x="3" y="7.5" width="18" height="12" rx="2.5"/><path d="M9 7.5V6a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v1.5M3 13h18"/>',
  "scientific-calculator":
    '<path d="M3 17c2.5-7 5-7 7.5 0s5 7 7.5 0"/><path d="M3 5h18"/>',
  "unit-converter":
    '<path d="M8 7h13l-3.5-3.5"/><path d="M16 17H3l3.5-3.5"/>',
  "vat-gst-calculator":
    '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5L10 21l-2-1.5L6 21Z"/><path d="M9.5 8h5M9.5 12h5"/>',
  "zakat-calculator":
    '<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5Z"/>',
  "marks-percentage-calculator":
    '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/><path d="m15.5 15.5 2 2 3.5-3.5"/>',
  "cgpa-calculator":
    '<path d="M3 9.5 12 5l9 4.5-9 4.5Z"/><path d="M6.5 11.5V16c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.5"/><path d="m16.5 18.5 1.8 1.8 3.2-3.3"/>',
  "bill-split-calculator":
    '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.5 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M17.5 14.6a6.5 6.5 0 0 1 4 5.4"/>',
};

const CATEGORY_ICONS: Record<string, string> = {
  "age-date":
    '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="2.4"/>',
  "everyday-maths":
    '<path d="M5 5h14M12 5v14"/><path d="M6 19h12"/>',
  health:
    '<path d="M12 20.5S4 15.6 4 9.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.7-8 10.6-8 10.6Z"/><path d="M6.5 12h3l1.5-2.5 2 4 1.5-1.5h3"/>',
  finance:
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M15 8.8c-.7-.9-1.7-1.3-3-1.3-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.1 0 1.3-1.3 2.2-3 2.2-1.3 0-2.4-.5-3.1-1.4"/>',
};

function IconSvg({ paths, size }: { paths: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: paths }}
    />
  );
}

/** Line icon for a calculator, keyed by its registry slug. */
export function CalculatorIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  const paths = CALCULATOR_ICONS[slug] ?? CALCULATOR_ICONS["age-calculator"];
  return <IconSvg paths={paths} size={size} />;
}

/** Line icon for a category, keyed by its registry id. */
export function CategoryIcon({ id, size = 24 }: { id: string; size?: number }) {
  const paths = CATEGORY_ICONS[id] ?? CATEGORY_ICONS["everyday-maths"];
  return <IconSvg paths={paths} size={size} />;
}
