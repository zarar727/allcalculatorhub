import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GpaCalculator from "@/components/GpaCalculator";
import Faq from "@/components/Faq";
import { getCalculatorContent } from "@/content/calculators/loader";
import { GPA_SCALES, scaleGradeLetters, type GpaScale } from "@/lib/calculators/gpa";
import { getLocalizedCalculators, type LocalizedCalculator } from "@/content/calculators/loader";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const base = getSiteUrl();
  const dict = getDictionary(locale);
  const content = getCalculatorContent("gpa-calculator", locale);
  return {
    title: content.seoTitle ?? content.title,
    description: content.description,
    alternates: {
      canonical: `${base}/${locale}/gpa-calculator`,
      languages: localeAlternates(base, "/gpa-calculator"),
    },
    openGraph: {
      title: content.seoTitle ?? content.title,
      description: content.description,
      url: `${base}/${locale}/gpa-calculator`,
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: dict.site.description,
        },
      ],
      siteName: "AllCalcHub",
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
    },
  };
}

export default async function GpaCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  const content = getCalculatorContent("gpa-calculator", locale);
  const pageUrl = `${base}/${locale}/gpa-calculator`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: content.title,
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: content.description,
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: dict.nav.home, item: `${base}/${locale}` },
          { "@type": "ListItem", position: 2, name: content.title, item: pageUrl },
        ],
      },
    ],
  };

  const localized = getLocalizedCalculators(locale);
  const related = content.related
    .map((slug) => localized.find((c) => c.slug === slug))
    .filter((c): c is LocalizedCalculator => Boolean(c));

  return (
    <div className="calculator-view mx-auto max-w-6xl px-5">
      {/* Hero */}
      <section className="pt-14 text-center sm:pt-16" aria-labelledby="gpa-title">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-light/40 bg-brand/15 px-4 py-2 text-[13px] font-bold text-lavender-soft animate-fade-in">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
          {dict.site.name} &middot; {dict.gpa.title}
        </p>
        <h1 id="gpa-title" className="mx-auto mt-5 max-w-3xl text-[clamp(38px,6.4vw,62px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {dict.gpa.heading}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.gpa.lead}
        </p>
      </section>

      {/* Calculator */}
      <div className="mt-10 animate-rise" style={{ animationDelay: "0.2s" }}>
        <GpaCalculator dict={dict.gpa} />
      </div>

      {/* How it works */}
      <section className="reveal mt-16" aria-labelledby="how-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.howItWorks}</p>
        <h2 id="how-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.gpa.howTitle}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { n: "1", t: "Add your courses", d: "Start with three rows — add more (up to 12) or remove the ones you do not need." },
            { n: "2", t: "Pick your scale, grade and credits", d: "Choose the scale your school uses, then each course's grade and its credit hours (0 to 10)." },
            { n: "3", t: "See your GPA", d: "Your weighted GPA on your chosen scale, with total credits and total grade points." },
          ].map((s, i) => (
            <article key={s.n} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6" style={{ "--d": `${i * 0.1}s` } as CSSProperties}>
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-deep to-indigo-600 text-lg font-extrabold text-white shadow-lg shadow-brand/40">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-extrabold">{s.t}</h3>
              <p className="mt-1 text-[15px] text-muted">{s.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Formula + example */}
      <section className="reveal mt-16" aria-labelledby="formula-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.theMaths}</p>
        <h2 id="formula-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.gpa.formulaTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-muted">{dict.gpa.formulaLead}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-navy-700 to-navy-900 p-6 shadow-xl sm:p-7">
            <h3 className="text-lg font-extrabold">{dict.site.theFormula}</h3>
            <code className="mt-3 block overflow-x-auto rounded-xl border border-white/10 bg-navy-950/70 px-4 py-4 text-[15.5px] font-bold text-amber-200">
              {content.formulaCode}
            </code>
            <p className="mt-4 text-[15px] text-muted">{content.formula}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
            <h3 className="text-lg font-extrabold">{content.workedExample.heading}</h3>
            <p className="mt-2 text-[15px] text-muted">{content.workedExample.input}</p>
            <p className="mt-4 rounded-xl border border-brand-light/40 bg-brand/15 px-4 py-3.5 font-bold">
              {content.workedExample.result}
            </p>
          </div>
        </div>

        {/* Grade point scale tables */}
        <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
          <h3 className="text-lg font-extrabold">{dict.gpa.scaleTitle}</h3>
          <div className="mt-4 space-y-6">
            {(
              [
                { scale: "four" as GpaScale, heading: dict.gpa.scaleTableFour },
                { scale: "five" as GpaScale, heading: dict.gpa.scaleTableFive },
                { scale: "ten" as GpaScale, heading: dict.gpa.scaleTableTen },
              ] as const
            ).map(({ scale, heading }) => (
              <div key={scale}>
                <h4 className="text-[15px] font-extrabold text-lavender-soft">{heading}</h4>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {scaleGradeLetters(scale).map((g) => (
                    <div key={g} className="rounded-xl border border-white/10 bg-navy-950/60 px-3 py-3 text-center">
                      <span className="block text-lg font-extrabold">{g}</span>
                      <span className="mt-0.5 block text-sm font-semibold text-muted tabular-nums">
                        {GPA_SCALES[scale].grades[g].toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div>
              <h4 className="text-[15px] font-extrabold text-lavender-soft">{dict.gpa.scaleTablePercentage}</h4>
              <p className="mt-2 text-[15px] text-muted">{dict.gpa.scaleNotes.percentage}</p>
            </div>
            <div>
              <h4 className="text-[15px] font-extrabold text-lavender-soft">{dict.gpa.scaleTablePakistan}</h4>
              <p className="mt-2 text-[15px] text-muted">{dict.gpa.scaleNotes.pakistan}</p>
            </div>
          </div>
          <p className="mt-4 text-[15px] text-muted">{dict.gpa.scaleTableNote}</p>
        </div>
      </section>

      {/* Guide */}
      {content.guide && content.guide.length > 0 && (
        <section className="reveal mt-16" aria-labelledby="guide-title">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.guide}</p>
          <h2 id="guide-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
            {dict.gpa.guideTitle}
          </h2>
          <div className="mt-6 space-y-4">
            {content.guide.map((section) => (
              <article key={section.heading} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
                <h3 className="text-lg font-extrabold">{section.heading}</h3>
                {section.paragraphs.map((para, i) => (
                  <p key={i} className="mt-3 text-[15.5px] leading-relaxed text-muted">
                    {para}
                  </p>
                ))}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="reveal mt-16 scroll-mt-24" aria-labelledby="faq-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.faq}</p>
        <h2 id="faq-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.gpa.faqTitle}
        </h2>
        <Faq items={content.faqs} />
      </section>

      {/* Related calculators */}
      <section className="reveal mt-16" aria-labelledby="related-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.keepGoing}</p>
        <h2 id="related-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.gpa.relatedTitle}
        </h2>
        <p className="mt-2 text-muted">{dict.gpa.relatedLead}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((c) => (
            <div key={c.slug} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-brand-light/50">
              <h3 className="text-[17px] font-extrabold">{c.title}</h3>
              <p className="mt-1 text-sm text-muted">{c.description}</p>
              {c.status === "live" ? (
                <Link href={`/${locale}/${c.slug}`} className="mt-3 inline-block text-sm font-bold text-brand-light hover:underline">
                  {dict.home.openCalculator} &rarr;
                </Link>
              ) : (
                <span className="mt-3 inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-bold text-muted">
                  {dict.home.comingSoon}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
