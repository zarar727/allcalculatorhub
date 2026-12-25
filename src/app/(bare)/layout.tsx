import type { Metadata } from "next";
import "../globals.css";
import SiteShell from "@/components/SiteShell";
import { sora, publicSans } from "@/lib/fonts";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { defaultLocale } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

/**
 * Root layout for the bare domain ("/"), which has no locale in its
 * URL. It serves the English homepage directly (no redirect, so the
 * Back button keeps working — see (bare)/page.tsx), so this layout
 * is the English one: <html lang="en">. All /{locale} routes use
 * the [locale] root layout instead.
 */
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "AllCalcHub — Free Percentage, CGPA, BMI & Loan Calculators",
    template: "%s | AllCalcHub",
  },
  description:
    "Free everyday calculators — age, percentage, BMI and loans. No sign-up, calculations run in your browser.",
  verification: {
    google: "AixAHH4Xl0-gk_sGRX-W6xJUfcWGrxIwAuDoY0RR8UI",
  },
  alternates: {
    canonical: `${getSiteUrl()}/${defaultLocale}`,
    languages: localeAlternates(getSiteUrl(), ""),
  },
};

export default function BareLayout({ children }: { children: React.ReactNode }) {
  const dict = getDictionary(defaultLocale);
  return (
    <html lang="en" dir="ltr" className={`${sora.variable} ${publicSans.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <SiteShell dict={dict} locale={defaultLocale}>{children}</SiteShell>
      </body>
    </html>
  );
}
