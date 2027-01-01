import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import CountUp from "@/components/CountUp";
import CategoryCard from "@/components/CategoryCard";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import Faq from "@/components/Faq";
import { categories } from "@/lib/calculators/registry";
import { getLocalizedCalculators } from "@/content/calculators/loader";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";
import { notFound } from "next/navigation";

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
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  return {
    // Brand suffix is explicit here: the layout title template does
    // not apply to the page in the same segment as the layout, so
    // the homepage title previously had no brand name at all.
    title: `${dict.home.pageTitle} | ${dict.site.name}`,
    description: dict.site.description,
    alternates: {
      canonical: `${base}/${locale}`,
      // Page-level alternates replace the layout's, so hreflang
      // must be repeated here or the homepage has none.
      languages: localeAlternates(base, ""),
    },
    openGraph: {
      // Full block (not just images): page-level openGraph must not
      // rely on merge behaviour with the layout's block.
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

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  // Hero heading is "AllCalculatorHub" (owner-approved, hero-only —
  // the brand stays "AllCalcHub" everywhere else). Split on
  // "Calculator" so only that word carries the violet gradient.
  const heroParts = dict.home.heroHeading.split("Calculator");
  const heroBefore = heroParts[0] ?? dict.home.heroHeading;
  const heroAfter = heroParts[1] ?? "";

  // Shortcut chips under the search bar: short label + target page.
  const shortcuts = [
    { slug: "loan-calculator", label: dict.home.chipEmi },
    { slug: "age-calculator", label: dict.home.chipAge },
    { slug: "bmi-calculator", label: dict.home.chipBmi },
    { slug: "percentage-calculator", label: dict.home.chipPercent },
    { slug: "zakat-calculator", label: dict.home.chipZakat },
  ];

  // The calculator count and names come from the registry, so they
  // stay correct when calculators are added or removed — the hero
  // circle and FAQ 3 never go stale again. Names are the TRANSLATED
  // titles, so a Urdu/Hindi/Arabic FAQ answer never contains an
  // English list in the middle of a translated sentence.
  const localizedCalculators = getLocalizedCalculators(locale);
  const liveCalculators = localizedCalculators.filter((c) => c.status === "live");
  const liveCount = liveCalculators.length;
  const liveNames = liveCalculators.map((c) => c.title).join(", ");
  const faq3Answer = dict.home.faq3a
    .replace("{count}", String(liveCount))
    .replace("{names}", liveNames);

  const faqs = [
    { question: dict.home.faq1q, answer: dict.home.faq1a },
    { question: dict.home.faq2q, answer: dict.home.faq2a },
    { question: dict.home.faq3q, answer: faq3Answer },
    { question: dict.home.faq4q, answer: dict.home.faq4a },
  ];

  // FAQPage JSON-LD for the 4 FAQs rendered below — same pattern as
  // the calculator pages. Questions/answers come from the dictionary,
  // so they always match the visible FAQ section.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const why = [
    { title: dict.home.why1Title, text: dict.home.why1Text },
    { title: dict.home.why2Title, text: dict.home.why2Text },
    { title: dict.home.why3Title, text: dict.home.why3Text },
  ];

  const steps = [
    { n: "1", title: dict.home.howStep1Title, text: dict.home.howStep1Text },
    { n: "2", title: dict.home.howStep2Title, text: dict.home.howStep2Text },
    { n: "3", title: dict.home.howStep3Title, text: dict.home.howStep3Text },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-[calc(6rem+env(safe-area-inset-bottom,0px))]">
      {/*
        Hero — FINAL v2, owner-approved. One single-column centred
        layout (max-w 760px) on EVERY screen size: no two-column split
        on desktop, so the hero looks the same on phone and laptop.
        Stack: eyebrow, heading, tagline, search, chips, gold
        cinematic circle, trust blocks (2x2), small result cards,
        Loan/EMI box. The old static trust ribbon is gone — the trust
        words now live in the blocks. Heading is "AllCalculatorHub"
        (hero-only; the brand stays "AllCalcHub" elsewhere).
      */}
      <section className="relative mx-auto w-full max-w-[760px] overflow-x-clip pb-12 pt-14 text-center sm:pt-20" aria-labelledby="home-title">
        {/* Floating glowing orbs (decorative, same violet palette). */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-6 h-56 w-56 animate-drift rounded-full bg-brand/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-40 h-56 w-56 animate-drift rounded-full bg-brand-deep/25 blur-3xl" style={{ animationDelay: "-14s" }} />

        <p className="relative mb-4 inline-flex items-center gap-[9px] text-[0.78rem] font-bold uppercase tracking-[0.22em] text-lavender animate-fade-in">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#9d7bff] shadow-[0_0_12px_rgba(157,123,255,0.95),0_0_26px_rgba(124,92,255,0.7)] animate-dot-pulse" />
          {dict.home.eyebrow}
        </p>
        <h1 id="home-title" className="relative mx-auto mt-0 min-w-0 whitespace-nowrap font-display text-[clamp(1.9rem,8.4vw,3.55rem)] font-extrabold leading-[1.08] tracking-[-0.035em] text-white animate-rise">
          {heroBefore}
          <span className="bg-[linear-gradient(92deg,#c4b5fd_0%,#9d7bff_48%,#7c5cff_100%)] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(124,92,255,0.55)]">Calculator</span>
          {heroAfter}
        </h1>
        <p className="relative mx-auto mb-7 mt-3 max-w-[560px] text-[1.0625rem] leading-[1.55] text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.home.tagline}
        </p>
        <div className="relative animate-rise" style={{ animationDelay: "0.22s" }}>
          <SearchBox dict={dict} locale={locale} items={localizedCalculators} />
        </div>

        {/* Shortcut chips */}
        <div className="relative mt-[14px] flex flex-wrap justify-center gap-[6px] animate-rise" style={{ animationDelay: "0.3s" }}>
          {shortcuts.map((s) => (
            <Link
              key={s.slug}
              href={`/${locale}/${s.slug}`}
              className="min-h-[44px] whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-[11px] py-[6px] text-[0.82rem] font-semibold text-lavender transition hover:-translate-y-0.5 hover:border-brand-light hover:bg-brand/15 hover:text-ink hover:shadow-[0_0_18px_rgba(124,92,255,0.45)]"
            >
              {s.label}
            </Link>
          ))}
        </div>

        {/* Gold cinematic circle (preview): 272px, three rings, two
            orbiting dots, a glowing gold core holding a filled
            calculator icon and the "14 Calculators" label inside.
            Slow CSS-only orbit/glow; frozen under
            prefers-reduced-motion. */}
        <div className="gold-circle mx-auto mt-[38px] animate-rise" style={{ animationDelay: "0.38s" }}>
          <span aria-hidden="true" className="gold-ring gold-ring--outer">
            <span className="gold-dot" />
            <span className="gold-dot gold-dot--small" />
          </span>
          <span aria-hidden="true" className="gold-ring gold-ring--dashed" />
          <span aria-hidden="true" className="gold-ring gold-ring--inner" />
          <span className="gold-core" role="img" aria-label={dict.site.name}>
            <svg
              aria-hidden="true"
              viewBox="0 0 96 120"
              fill="none"
              className="gold-calc"
            >
              <rect x="10" y="6" width="76" height="108" rx="14" fill="rgba(60,40,4,.55)" stroke="#ffe9a8" strokeWidth="3.5" />
              <rect x="22" y="18" width="52" height="22" rx="6" fill="rgba(255,233,168,.22)" stroke="#ffd76a" strokeWidth="2.5" />
              <circle cx="30" cy="58" r="6" fill="#ffe9a8" />
              <circle cx="48" cy="58" r="6" fill="#ffd76a" />
              <circle cx="66" cy="58" r="6" fill="#ffe9a8" />
              <circle cx="30" cy="78" r="6" fill="#ffd76a" />
              <circle cx="48" cy="78" r="6" fill="#ffe9a8" />
              <circle cx="66" cy="78" r="6" fill="#f5c542" />
              <rect x="24" y="94" width="30" height="11" rx="5.5" fill="#ffd76a" />
              <circle cx="66" cy="99.5" r="6" fill="#ffe9a8" />
            </svg>
            <span className="text-[19px] font-extrabold leading-tight text-[#ffe9a8] [text-shadow:0_0_14px_rgba(245,197,66,0.8)]">
              {dict.home.calculatorsCount.replace("{count}", String(liveCount))}
            </span>
          </span>
        </div>

        {/* Trust blocks (preview): the trust words, big and readable,
            in a 2x2 grid capped at 640px — centred text, a violet
            SVG icon above each word, glass gradient and a strong
            glow. Free Forever / No Sign-Up are largest and
            brightest; Instant Results / Private & Safe second. No
            subtitles (the preview has none). */}
        <div className="relative mx-auto mt-[30px] grid w-full max-w-[640px] min-w-0 grid-cols-2 gap-3 animate-rise" style={{ animationDelay: "0.46s" }}>
          {[
            {
              title: dict.home.trust1Title,
              big: true,
              icon: (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
              ),
            },
            {
              title: dict.home.trust2Title,
              big: true,
              icon: (
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></svg>
              ),
            },
            {
              title: dict.home.trust3Title,
              big: false,
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5Z" /></svg>
              ),
            },
            {
              title: dict.home.trust4Title,
              big: false,
              icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 5 5.8v5.4c0 4.6 3 7.9 7 9.8 4-1.9 7-5.2 7-9.8V5.8Z" /><path d="m9 11.8 2.2 2.2L15.5 9.7" /></svg>
              ),
            },
          ].map((t) => (
            <div
              key={t.title}
              tabIndex={0}
              className={t.big ? "trust-block trust-block--top" : "trust-block trust-block--bottom"}
            >
              {t.icon}
              <span className="tb-text">{t.title}</span>
            </div>
          ))}
        </div>

        {/* Three small result cards (preview): glass, centred text,
            Sora values, floating. Figures from the verified worked
            examples (Age 26 years, BMI 22.4, Percentage 50 from 20%
            of 250). They link to the real tools. */}
        <div className="relative mx-auto mt-4 grid w-full max-w-[640px] min-w-0 grid-cols-3 gap-3 text-center animate-rise" style={{ animationDelay: "0.54s" }}>
          <Link
            href={`/${locale}/age-calculator`}
            className="glass group min-w-0 p-4 transition hover:-translate-y-0.5 hover:border-[rgba(157,123,255,0.75)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.55),0_0_40px_rgba(124,92,255,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] animate-float"
            style={{ animationDelay: "-2s" }}
          >
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.13em] text-brand-light">{dict.home.cardAgeLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-[7px] font-display text-[1.14rem] font-extrabold leading-[1.15] tracking-[-0.02em]">
              {dict.home.cardAgeValue} <span className="text-[0.85rem] font-semibold text-lavender">{dict.home.cardAgeUnit}</span>
            </p>
            <p className="mt-[3px] text-[0.78rem] leading-snug text-muted">{dict.home.cardAgeDetail}</p>
          </Link>
          <Link
            href={`/${locale}/bmi-calculator`}
            className="glass group min-w-0 p-4 transition hover:-translate-y-0.5 hover:border-[rgba(157,123,255,0.75)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.55),0_0_40px_rgba(124,92,255,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] animate-float"
            style={{ animationDelay: "-4s" }}
          >
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.13em] text-brand-light">{dict.home.cardBmiLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-[7px] font-display text-[1.14rem] font-extrabold leading-[1.15] tracking-[-0.02em]">{dict.home.cardBmiValue}</p>
            <p className="mt-[3px] text-[0.78rem] leading-snug text-muted">{dict.home.cardBmiDetail}</p>
          </Link>
          <Link
            href={`/${locale}/percentage-calculator`}
            className="glass group min-w-0 p-4 transition hover:-translate-y-0.5 hover:border-[rgba(157,123,255,0.75)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.55),0_0_40px_rgba(124,92,255,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] animate-float"
            style={{ animationDelay: "-6s" }}
          >
            <p className="text-[0.66rem] font-bold uppercase tracking-[0.13em] text-brand-light">{dict.home.cardPercentLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-[7px] font-display text-[1.14rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-lavender">{dict.home.cardPercentValue}</p>
            <p className="mt-[3px] text-[0.78rem] leading-snug text-muted">{dict.home.cardPercentDetail}</p>
          </Link>
        </div>

        {/* Loan / EMI box — below the small cards. Count-up EMI figure
            from the verified worked example (Rs. 100,000 at 10% for
            5 years ≈ Rs. 2,125/month). */}
        <div className="relative mx-auto mt-3 w-full max-w-[640px] animate-rise" style={{ animationDelay: "0.62s" }}>
          <Link
            href={`/${locale}/loan-calculator`}
            className="glass group block p-5 text-center transition hover:-translate-y-0.5 hover:border-[rgba(157,123,255,0.75)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.55),0_0_40px_rgba(124,92,255,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] animate-float"
          >
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-brand-light">{dict.home.cardLoanLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-[7px] font-display text-[1.85rem] font-extrabold leading-[1.15] tracking-[-0.02em]">
              {dict.home.cardLoanCurrency} <CountUp end={2125} />
              <span className="ml-1 text-[0.95rem] font-semibold text-lavender">{dict.home.cardLoanPer}</span>
            </p>
            <p className="mt-[5px] text-[0.92rem] text-muted">{dict.home.cardLoanDetail}</p>
            <div aria-hidden="true" className="mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-brand to-lavender shadow-[0_0_14px_rgba(124,92,255,0.7)]" />
            </div>
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="reveal mt-11 scroll-mt-24" aria-labelledby="categories-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">Categories</p>
        <h2 id="categories-title" className="mt-2 font-display text-[clamp(1.4rem,4vw,1.9rem)] font-extrabold tracking-[-0.02em]">
          {dict.home.categoriesTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-muted">{dict.home.categoriesLead}</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              id={cat.id}
              category={dict.categories[cat.id] ?? { title: cat.title, description: cat.description }}
              calculators={localizedCalculators.filter((c) => c.category === cat.id)}
              comingSoonLabel={dict.home.comingSoon}
              liveLabel={dict.home.liveLabel}
            />
          ))}
        </div>
      </section>

      {/* All calculators — the full glass grid (preview): every live
          calculator as a glass card with icon badge, Sora title,
          description and an "Open" link. Count comes from the
          registry, so it stays correct when calculators are added. */}
      <section className="reveal mt-11" aria-labelledby="all-calculators-title">
        <h2 id="all-calculators-title" className="font-display text-[clamp(1.4rem,4vw,1.9rem)] font-extrabold tracking-[-0.02em]">
          {dict.home.calculatorsCount.replace("{count}", String(liveCount))}
        </h2>
        <p className="mt-1.5 leading-relaxed text-muted">{dict.home.allCalculatorsLead}</p>
        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {liveCalculators.map((c) => (
            <Link
              key={c.slug}
              href={`/${locale}/${c.slug}`}
              className="glass group flex flex-col p-5 transition hover:-translate-y-1 hover:border-[rgba(157,123,255,0.65)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.5),0_0_32px_rgba(124,92,255,0.42),inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <span className="icon-badge" aria-hidden="true">
                <CalculatorIcon slug={c.slug} size={24} />
              </span>
              <h3 className="mt-3.5 font-display text-[1.05rem] font-extrabold tracking-tight">{c.title}</h3>
              <p className="mt-1.5 flex-1 text-[0.92rem] leading-relaxed text-muted">{c.description}</p>
              <span className="mt-3.5 text-[0.9rem] font-bold text-brand-light">
                {dict.home.openCalculator} &rarr;
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="reveal mt-11" aria-labelledby="how-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.howItWorks}</p>
        <h2 id="how-title" className="mt-2 font-display text-[clamp(1.4rem,4vw,1.9rem)] font-extrabold tracking-[-0.02em]">{dict.home.howTitle}</h2>
        <p className="mt-2 text-muted">{dict.home.howLead}</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <article key={s.n} className="glass reveal p-[22px] transition hover:-translate-y-1 hover:border-[rgba(157,123,255,0.65)]" style={{ "--d": `${i * 0.1}s` } as CSSProperties}>
              <div className="font-display text-[1.6rem] font-extrabold text-[#9d7bff] [text-shadow:0_0_18px_rgba(157,123,255,0.7)]">
                {s.n}
              </div>
              <h3 className="mt-2 font-display text-[1.02rem] font-extrabold">{s.title}</h3>
              <p className="mt-1 text-[0.94rem] leading-relaxed text-muted">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="reveal mt-11" aria-labelledby="why-title">
        <h2 id="why-title" className="font-display text-[clamp(1.4rem,4vw,1.9rem)] font-extrabold tracking-[-0.02em]">{dict.home.whyTitle}</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {why.map((w) => (
            <article key={w.title} className="glass p-6">
              <h3 className="font-display text-lg font-extrabold">{w.title}</h3>
              <p className="mt-1 text-[15px] text-muted">{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="reveal mt-11 scroll-mt-24" aria-labelledby="faq-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.faq}</p>
        <h2 id="faq-title" className="mt-2 font-display text-[clamp(1.4rem,4vw,1.9rem)] font-extrabold tracking-[-0.02em]">{dict.home.faqTitle}</h2>
        <Faq items={faqs} />
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </div>
  );
}
