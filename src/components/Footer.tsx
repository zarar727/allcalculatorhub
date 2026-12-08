import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/locales";
import { getLocalizedCalculators } from "@/content/calculators/loader";

interface FooterProps {
  dict: Dictionary;
  locale: Locale;
}

export default function Footer({ dict, locale }: FooterProps) {
  const base = `/${locale}`;
  // Build-time year: correct for a static site (updates on rebuild).
  const year = new Date().getFullYear();
  // Translated titles: the registry only holds English titles.
  const live = getLocalizedCalculators(locale).filter((c) => c.status === "live");
  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-11 md:grid-cols-[1.4fr_1fr_1fr] lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-lavender-soft">
            {dict.site.name}
          </p>
          <p className="mt-3 max-w-md text-sm text-muted">{dict.footer.about}</p>
        </div>
        <nav aria-label={dict.footer.calculators}>
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-lavender-soft">
            {dict.footer.calculators}
          </p>
          <ul className="mt-3 space-y-2">
            {live.map((c) => (
              <li key={c.slug}>
                <Link href={`${base}/${c.slug}`} className="text-sm font-semibold text-muted transition hover:text-ink">
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={dict.nav.home}>
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-lavender-soft">
            {dict.nav.home}
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link href={base} className="text-sm font-semibold text-muted transition hover:text-ink">
                {dict.nav.home}
              </Link>
            </li>
            <li>
              <Link href={`${base}/age-calculator`} className="text-sm font-semibold text-muted transition hover:text-ink">
                {dict.nav.ageCalculator}
              </Link>
            </li>
            <li>
              <Link href={`${base}/#faq`} className="text-sm font-semibold text-muted transition hover:text-ink">
                {dict.nav.faq}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={dict.footer.info}>
          <p className="text-sm font-extrabold uppercase tracking-[0.12em] text-lavender-soft">
            {dict.footer.info}
          </p>
          <ul className="mt-3 space-y-2">
            {(
              [
                ["about", dict.footer.aboutLink],
                ["contact", dict.footer.contactLink],
                ["privacy", dict.footer.privacyLink],
                ["terms", dict.footer.termsLink],
                ["disclaimer", dict.footer.disclaimerLink],
              ] as Array<[string, string]>
            ).map(([slug, label]) => (
              <li key={slug}>
                <Link href={`${base}/${slug}`} className="text-sm font-semibold text-muted transition hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 pb-8 text-[13px] text-muted-2">
        <span>
          &copy; {year} {dict.site.name}. {dict.footer.rights}
        </span>
        <span>{dict.footer.privacy}</span>
      </div>
    </footer>
  );
}
