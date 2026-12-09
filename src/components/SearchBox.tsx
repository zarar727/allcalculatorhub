"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalculatorIcon } from "./CalculatorIcon";
import { searchItems } from "@/lib/calculators/registry";
import type { LocalizedCalculator } from "@/content/calculators/loader";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/locales";

interface SearchBoxProps {
  dict: Dictionary;
  locale: Locale;
  /** Localised search index, passed by the (server) homepage. */
  items: LocalizedCalculator[];
}

/**
 * Client-side search over the calculator registry.
 * Live calculators link to their page; coming-soon entries are
 * shown with an honest label and no link.
 */
export default function SearchBox({ dict, locale, items }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchItems(items, query), [items, query]);
  const showResults = query.trim().length > 0;
  // The placeholder carries the live calculator count ("Search 14
  // calculators…") — it comes from the registry, never hardcoded.
  const liveCount = items.filter((c) => c.status === "live").length;
  const placeholder = dict.home.searchPlaceholder.replace("{count}", String(liveCount));
  // Compact result rows like the preview: icon + title + category.
  // The long description stays on the calculator page, not in the
  // dropdown, so rows stay one line and never clip on phones.
  const categoryTitle = (c: LocalizedCalculator) => dict.categories[c.category]?.title ?? "";

  return (
    <div className="mx-auto mt-8 w-full max-w-[600px]">
      <label htmlFor="calculator-search" className="sr-only">
        {dict.home.searchLabel}
      </label>
      <div className="relative">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          id="calculator-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-[18px] border border-white/20 bg-navy-950/70 py-4 pl-12 pr-4 text-[1.05rem] font-semibold text-ink shadow-[0_18px_44px_rgba(3,6,23,0.5),0_0_34px_rgba(124,92,255,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] placeholder:text-muted-2 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30 focus:shadow-[0_0_38px_rgba(124,92,255,0.78),0_0_74px_rgba(91,61,240,0.45)]"
        />
      </div>
      {showResults && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-navy-800/95 shadow-xl backdrop-blur">
          {results.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted">{dict.home.searchNoResults}</p>
          ) : (
            <ul>
              {results.map((c) => (
                <li key={c.slug} className="border-b border-white/5 last:border-0">
                  {c.status === "live" ? (
                    <Link
                      href={`/${locale}/${c.slug}`}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-white/5"
                    >
                      <span aria-hidden="true" className="shrink-0 text-muted">
                        <CalculatorIcon slug={c.slug} size={20} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-bold text-ink">{c.title}</span>
                      <span className="shrink-0 text-sm text-muted">{categoryTitle(c)}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3 px-4 py-3">
                      <span aria-hidden="true" className="shrink-0 text-muted">
                        <CalculatorIcon slug={c.slug} size={20} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-bold text-ink">{c.title}</span>
                      <span className="shrink-0 text-sm text-muted">{categoryTitle(c)}</span>
                      <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-bold text-muted">
                        {dict.home.comingSoon}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
