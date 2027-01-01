import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { locales } from "@/lib/i18n/locales";

const sections = [
  "age", "bmi", "compound", "date", "discount", "gpa", "loan",
  "percentage", "salary", "scientific", "units", "vat", "zakat",
  "bill", "marks", "cgpa",
] as const;

describe("complete recovery 2027-01-01", () => {
  it("badge is localized on every calculator, never English fallback", () => {
    for (const locale of locales) {
      const dict = getDictionary(locale) as unknown as Record<string, { badge?: string }>;
      for (const s of sections) {
        expect(dict[s].badge, `${locale}.${s}.badge`).toBeTruthy();
        if (locale !== "en") expect(dict[s].badge).not.toContain("No sign-up");
      }
    }
  });

  it("no component hardcodes the English badge", () => {
    const dir = path.resolve(__dirname, "../src/components");
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      expect(readFileSync(path.join(dir, f), "utf8"), f).not.toContain(
        'badge="Free · No sign-up"',
      );
    }
  });

  it("layout declares a large twitter card with og image", () => {
    const layout = readFileSync(
      path.resolve(__dirname, "../src/app/[locale]/layout.tsx"),
      "utf8",
    );
    expect(layout).toContain('card: "summary_large_image"');
    expect(layout).toContain("/og-image.png");
  });
});
