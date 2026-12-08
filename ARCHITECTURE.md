# Architecture — AllCalcHub (Phase 1)

## 1. Core decision

**Static-first website. No backend, no database at launch.**

Every calculator is a static page (SSG) whose maths runs in the
browser. There is nothing to hack, nothing to keep running, and
hosting is free at launch. A backend is added only when a real
feature needs one (live currency rates, accounts, saved data) — none
does today.

## 2. Technology stack

| Layer | Choice | Version (Phase 1) |
| --- | --- | --- |
| Framework | Next.js, App Router | 16.5.0 |
| Language | TypeScript (strict) | 5.x |
| UI | React | 19.3.1 |
| Styling | Tailwind CSS v4 (CSS-first) | 4.3.3 |
| Tests | Vitest | 4.1.12 |
| Lint | ESLint + eslint-config-next | 10 / 16.5.0 |
| Runtime | Node.js 24.22.1, npm 10.9.4 | — |

### Why Next.js (and not the alternatives)

- **SEO:** real static HTML per calculator, per-language URLs,
  metadata API, sitemap/robots conventions — plain HTML would need
  all of this hand-built for every page.
- **Scale:** one route template + one registry entry = one new
  calculator; no per-page duplication.
- **Performance:** SSG + minimal client JS (only the calculator form
  and search are interactive).

### Disadvantages, honestly

- Heavier toolchain than plain HTML: builds take ~1 minute and
  require Node; a plain-HTML site has no build step at all.
- Next.js major versions move fast (16.x already differs from 15.x
  in cache/routing behaviour) — upgrades need care.
- Cache Components is deliberately **off** (`cacheComponents: false`
  in `next.config.ts`). With it on, unknown locales returned HTTP 200
  instead of 404, and `new Date()` reads during prerendering were
  rejected. The site is 100% static, so classic SSG is simpler and
  more predictable here; any future dynamic feature must be tested
  against re-enabling it.

An earlier blueprint recommended Astro; the user asked for Next.js
explicitly, so Next.js was chosen. Astro would still be a valid,
lighter alternative if Next.js ever becomes a burden.

## 3. Frontend architecture

```
src/app/[locale]/…        routes (one folder per locale segment)
src/components/           reusable UI (no business logic, no hardcoded text)
src/lib/calculators/      registry + pure calculation logic + types
src/lib/i18n/             dictionaries (en.json) + locale list
src/content/calculators/  per-calculator editorial content
```

Rules:

- **Calculation logic is separate from UI.** `lib/calculators/age.ts`
  has no DOM and no React — it is unit-tested directly.
- **No hardcoded user-facing text in reusable components.** All
  strings come from the dictionary (`getDictionary(locale)`).
- **One registry entry per calculator** (`registry.ts`) drives the
  homepage, search, sitemap and related links.

## 4. Backend — none

| Feature | Backend needed? |
| --- | --- |
| Calculations | No — browser |
| Search | No — client-side over the registry |
| SEO pages | No — static generation |
| Contact form / newsletter | Not in Phase 1 (would need an API route + provider) |
| Admin dashboard | Future phase — needs auth + database (see §9) |
| Live currency rates | Future — needs a rates API (paid or rate-limited free tier) |

## 5. Database — none at launch

No user accounts, no saved data, no content that changes at runtime.
Calculator definitions and content are TypeScript/JSON files in the
repository (Git is the content store in Phase 1).

Future option if an admin dashboard is ever built: PostgreSQL via
Supabase (free tier), with the admin behind authentication. Not
introduced until the requirement is real.

## 6. Multilingual foundation

- URLs: `/en/age-calculator`, later `/hi/age-calculator`, etc.
- `generateStaticParams` generates only `en` today.
- `lang` attribute, canonical + `hreflang` (`en`, `x-default`) via
  `generateMetadata` in the locale layout and each page.
- Sitemap entries carry language alternates.
- **Known limitation:** the root layout hardcodes `<html lang="en">`.
  When a second locale is added, the root layout must read the
  locale from the route instead (documented in the layout file).

## 7. SEO

- Unique title/description per page; canonical + hreflang; Open Graph.
- JSON-LD: `WebSite` (layout), `WebApplication` + `FAQPage` +
  `BreadcrumbList` (Age Calculator page).
- `sitemap.ts` (live pages only — coming-soon calculators are never
  listed) and `robots.ts`.
- Heading hierarchy: one `h1` per page, `h2` per section.
- Internal linking: homepage → calculators, calculator → related,
  header/footer navigation on every page.
- No thin pages: the Age Calculator page carries a formula, a worked
  example, five FAQs and related links.

## 8. Performance & accessibility

- System font stack — no external font downloads.
- No external libraries beyond React/Next/Tailwind.
- Animations use `transform`/`opacity` only; `prefers-reduced-motion`
  disables them.
- Semantic HTML, labelled inputs, `aria-live` results, visible focus
  rings, keyboard-operable FAQ (`<details>`).
- Targets: LCP < 2.5s, INP < 200ms, CLS < 0.1 (to be measured after
  deployment with PageSpeed Insights — not yet measured).

## 9. Security & privacy

- No accounts, no cookies, no tracking, no analytics/AdSense code.
- Calculations client-side; nothing the user types leaves the device.
- Headers in `next.config.ts`: CSP (see note below), `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`,
  HSTS, `poweredByHeader: false`.
- **CSP trade-off:** a strict nonce-based CSP needs dynamic rendering
  (a fresh nonce per request). This site is static-first, and Next.js
  inlines small scripts/styles into static pages, so the policy allows
  `'unsafe-inline'` for scripts/styles while still blocking objects,
  framing, foreign images and off-site form actions. Revisit if a
  backend is added.
- No secrets exist in this codebase. `NEXT_PUBLIC_SITE_URL` is the
  only environment variable.

## 10. Analytics & monetisation (prepared, not implemented)

- No Google Analytics, Search Console verification, AdSense or
  affiliate code is present — nothing is faked.
- When the user is ready: create the accounts, add the IDs as
  environment variables, and wire them in one place
  (`src/app/[locale]/layout.tsx` for analytics; AdSense only after
  the site has real traffic and passes review).

## 11. Testing

- **Unit tests (Vitest):** `tests/age.test.ts` — 38 checks covering the
  worked example, leap years, month boundaries, all 24 zodiac
  boundaries, invalid inputs and future-date rejection.
- **Type check:** `npx tsc --noEmit` must be clean.
- **Lint:** `npm run lint`.
- **Build:** `npm run build` must succeed; sitemap/robots and both
  pages verified over HTTP from a local production server.
- **Not tested here:** real-browser screenshots — the VM's Chromium
  is blocked by a WebGL domain policy. Layout was verified by
  responsive CSS audit (breakpoints 900/640/380px, no fixed widths
  above viewport, `overflow-x: hidden`) and must be checked on a
  real phone before launch.

## 12. Hosting & costs (Phase 1)

| Item | Cost |
| --- | --- |
| Domain (registrar, yearly) | ~Rs. 2,500–3,000 |
| Hosting (Vercel / Cloudflare Pages, free tier) | Rs. 0 |
| Database / backend | Rs. 0 (none) |
| Analytics / Search Console | Rs. 0 |

## 13. Risks

- **Slow Google growth:** new domains take months to rank; mitigated
  by correct technical SEO and original content per page, not by
  publishing hundreds of thin pages.
- **AI overviews / in-search calculators:** simple calculators can be
  answered inside Google; mitigated by richer pages (examples, FAQs,
  comparisons) that a one-line answer cannot replace.
- **Low South-Asian ad rates:** earnings expectations must use South
  Asian traffic rates, not US finance rates.
- **Wrong calculation:** a single wrong formula destroys trust;
  mitigated by unit tests on every calculator's edge cases.
- **Framework churn:** Next.js majors change APIs; pin versions and
  upgrade deliberately, never automatically.

## 14. Roadmap

- **Phase 1 (this build):** foundation + Age Calculator + English.
- **Phase 2 (after approval):** next 9 calculators, same architecture.
- **Phase 3:** SEO checks, Search Console, analytics, deployment.
- **Phase 4:** more calculators and languages, driven by real demand.
