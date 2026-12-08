import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { isLocale, locales } from "@/lib/i18n/locales";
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
    title: {
      default: `${dict.site.name} — ${dict.site.description}`,
      template: `%s — ${dict.site.name}`,
    },
    description: dict.site.description,
    alternates: {
      canonical: `${base}/${locale}`,
      languages: { en: `${base}/en`, "x-default": `${base}/en` },
    },
    openGraph: {
      title: dict.site.name,
      description: dict.site.description,
      url: `${base}/${locale}`,
      siteName: dict.site.name,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "AllCalcHub — Every calculation you need, all in one place.",
        },
      ],
    },
  };
}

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
  const base = getSiteUrl();

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: dict.site.name,
    url: `${base}/${locale}`,
    inLanguage: locale,
    description: dict.site.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-28 -top-20 h-[420px] w-[420px] rounded-full bg-brand-deep opacity-40 blur-[70px] animate-drift" />
        <div className="absolute -right-24 top-[22%] h-[340px] w-[340px] rounded-full bg-blue-600 opacity-30 blur-[70px] animate-drift" />
        <div className="absolute bottom-[-140px] left-[38%] h-[300px] w-[300px] rounded-full bg-brand opacity-25 blur-[70px] animate-drift" />
      </div>
      <Header dict={dict} locale={locale} />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer dict={dict} locale={locale} />
      <RevealOnScroll />
    </>
  );
}
