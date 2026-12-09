import GoogleAnalytics from "./GoogleAnalytics";
import Header from "./Header";
import Footer from "./Footer";
import RevealOnScroll from "./RevealOnScroll";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

interface SiteShellProps {
  dict: Dictionary;
  locale: Locale;
  children: React.ReactNode;
}

/**
 * The page shell shared by both root layouts: analytics, WebSite
 * JSON-LD, the background glow, header, footer and scroll-reveal.
 * The [locale] layout and the bare-domain (bare) layout each wrap
 * it in their own <html>/<body> (different lang/dir), so the shell
 * itself has no document tags.
 */
export default function SiteShell({ dict, locale, children }: SiteShellProps) {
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
      <GoogleAnalytics />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="grid-overlay absolute inset-0" />
        <div className="bg-block bg-block--1" />
        <div className="bg-block bg-block--2" />
        <div className="bg-block bg-block--3" />
        <div className="bg-block bg-block--4" />
        <div className="bg-block bg-block--5" />
        <div className="bg-block bg-block--6" />
        <div className="bg-block bg-block--7" />
        <div className="absolute -left-28 -top-20 h-[420px] w-[420px] rounded-full bg-brand-deep opacity-72 blur-[62px] animate-drift" />
        <div className="absolute -right-24 top-[22%] h-[340px] w-[340px] rounded-full bg-blue-600 opacity-[0.38] blur-[62px] animate-drift" />
        <div className="absolute bottom-[-140px] left-[38%] h-[300px] w-[300px] rounded-full bg-brand opacity-[0.34] blur-[62px] animate-drift" />
      </div>
      <Header dict={dict} locale={locale} />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer dict={dict} locale={locale} />
      <RevealOnScroll />
    </>
  );
}
