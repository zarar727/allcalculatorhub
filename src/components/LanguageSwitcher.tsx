"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import { localeNames, locales } from "@/lib/i18n/locales";
import { trackEvent } from "@/lib/analytics";

interface LanguageSwitcherProps {
  dict: Dictionary;
  locale: string;
}

/**
 * Language switcher in the header. It is a plain list of links:
 * each link keeps the visitor on the same page, with only the
 * locale prefix swapped ("/en/age-calculator" → "/ur/age-calculator").
 * Real links mean the Back button works and search engines can
 * follow every language version. The <details> element handles
 * open/close with no JavaScript state.
 */
export default function LanguageSwitcher({ dict, locale }: LanguageSwitcherProps) {
  const pathname = usePathname();
  // Strip the current locale prefix ("/en/age-calculator" → "/age-calculator").
  const rest = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/";

  return (
    <div className="ml-auto flex items-center gap-2">
      <span className="text-sm font-medium text-muted">{dict.nav.language}</span>
      <details className="relative">
        <summary
          aria-label={dict.nav.language}
          className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-full border border-brand-light/40 bg-brand/20 px-3.5 py-1.5 text-xs font-bold text-lavender-soft transition hover:bg-brand/30 [&::-webkit-details-marker]:hidden"
        >
          {localeNames[locale] ?? locale} ▾
        </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-2xl border border-white/15 bg-navy-950 shadow-2xl shadow-black/60">
        {locales.map((l) => (
          <Link
            key={l}
            href={l === locale ? pathname : `/${l}${rest === "/" ? "" : rest}`}
            aria-current={l === locale ? "true" : undefined}
            onClick={() => {
              if (l !== locale)
                trackEvent("language_switch", { from_locale: locale, to_locale: l });
            }}
            className={`flex min-h-11 items-center px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10 ${
              l === locale ? "bg-brand/25 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {localeNames[l] ?? l}
            {l === locale ? " ✓" : ""}
          </Link>
        ))}
      </div>
      </details>
    </div>
  );
}
