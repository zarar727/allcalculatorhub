import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteShell from "@/components/SiteShell";
import { sora, publicSans } from "@/lib/fonts";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, isRtlLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Only locales generated at build time exist — /fr, /de, … are real 404s.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  return {
    metadataBase: new URL(base),
    title: {
      default: `${dict.site.name} — ${dict.site.description}`,
      template: `%s | ${dict.site.name}`,
    },
    description: dict.site.description,
    alternates: {
      canonical: `${base}/${locale}`,
      languages: localeAlternates(base, ""),
    },
    twitter: {
      card: "summary_large_image",
      title: dict.site.name,
      description: dict.site.description,
      images: [`${base}/og-image.png`],
    },
    openGraph: {
      title: dict.site.name,
      description: dict.site.description,
      url: `${base}/${locale}`,
      siteName: dict.site.name,
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: dict.site.description,
        },
      ],
    },
  };
}

/**
 * Root layout for every /{locale} route. Per the Next.js
 * internationalization guide, the root layout lives under the
 * [locale] segment, so <html> carries the page's real language
 * and direction: lang="ur" dir="rtl" for Urdu, lang="ar" dir="rtl"
 * for Arabic, lang="en"/"hi" dir="ltr" otherwise. No inline script
 * or client-side fix-up is needed — the direction is correct in
 * the very first HTML the server sends.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={isRtlLocale(locale) ? "rtl" : "ltr"} className={`${sora.variable} ${publicSans.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <SiteShell dict={dict} locale={locale}>{children}</SiteShell>
      </body>
    </html>
  );
}
