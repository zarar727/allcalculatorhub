# AllCalcHub

A professional, scalable, multilingual calculator platform — built as a
long-term online business, not a demo. Static-first Next.js (App Router)
+ TypeScript + Tailwind CSS. No backend, no database, no accounts, no
analytics code at launch. All calculations run in the browser.

**Phase 3 status (complete):** launch readiness is done — final SEO
audit, performance + accessibility + security re-checks, branded OG
image, analytics/AdSense preparation (empty slots only, no IDs), and
the step-by-step launch guide in **LAUNCH.md**. Nothing is deployed
yet: deployment needs the owner's own accounts (domain, GitHub,
hosting) — see LAUNCH.md and follow it in order. Phase 4 (growth)
starts only after the owner approves it.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000 — redirects to /en
npm test           # Vitest unit tests
npm run build      # production build (static pages)
npm start          # serve the production build
npm run lint       # ESLint
npx tsc --noEmit   # TypeScript check
```

Requirements: Node.js 20+ (developed on Node v24.22.1), npm 10+.

## Configuration

Copy `.env.example` to `.env.local` and set the real production domain
before launch:

```bash
cp .env.example .env.local
# NEXT_PUBLIC_SITE_URL=https://www.example.com
```

`NEXT_PUBLIC_SITE_URL` drives canonical tags, `sitemap.xml`,
`robots.txt` and Open Graph URLs. If it is unset, everything falls
back to `http://localhost:3000` — never to an invented domain.

`.env.example` also documents two **empty** slots,
`NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_ADSENSE_CLIENT_ID`. They load
nothing until the owner creates those accounts and sets real IDs
(see LAUNCH.md Steps 6–7). Never invent or paste a sample ID.

## What is live

| Page | URL |
| --- | --- |
| Homepage | `/en` |
| Age Calculator | `/en/age-calculator` |
| Percentage Calculator | `/en/percentage-calculator` |
| BMI Calculator | `/en/bmi-calculator` |
| Loan / EMI Calculator | `/en/loan-calculator` |
| Compound Interest Calculator | `/en/compound-interest-calculator` |
| Mortgage Calculator | `/en/mortgage-calculator` |
| Discount Calculator | `/en/discount-calculator` |
| GPA Calculator | `/en/gpa-calculator` |
| Date Calculator | `/en/date-calculator` |
| Salary Calculator | `/en/salary-calculator` |
| Sitemap | `/sitemap.xml` |
| Robots | `/robots.txt` |

Any future registry entry labelled **“Coming soon”** has no page
yet. There are no placeholder or fake calculators.

Scope notes (honest limits of the Phase 2 calculators):
- **Compound Interest** has no monthly-contribution option and no
  currency selector; amounts are in USD.
- **Mortgage** is principal + interest only; no tax/insurance fields.
- **Salary** shows gross equivalents only (monthly/weekly/daily/
  hourly) — no tax is deducted and no tax rates are used. The
  Pakistan FBR version is a separate later page.
- **BMI** supports metric and imperial units, and carries a
  general-information health disclaimer (not medical advice).

## Adding a calculator (the scalable part)

1. Add one entry to `src/lib/calculators/registry.ts`.
2. Add its pure calculation + validation to `src/lib/calculators/<slug>.ts`.
3. Add its content (title, formula, example, FAQs) to
   `src/content/calculators/<slug>.en.ts`.
4. Add a page at `src/app/[locale]/<slug>/page.tsx` using the shared
   `CalculatorShell`, `Faq` and form components.
5. Add unit tests in `tests/<slug>.test.ts`.

No other files need to change — homepage, search, sitemap and related
links all read from the registry.

## Adding a language

1. Add the code to `locales` in `src/lib/i18n/locales.ts`.
2. Add `src/lib/i18n/<code>.json` (complete — never publish a
   partial dictionary) and extend `getDictionary`.
3. Add `src/content/calculators/<slug>.<code>.ts` for each calculator.
4. Update the root layout's `<html lang>` handling (see ARCHITECTURE.md).

## Project structure

```
src/
  app/
    layout.tsx            # root layout (html/body, global metadata)
    page.tsx              # redirects / -> /en
    sitemap.ts  robots.ts # generated SEO files
    [locale]/
      layout.tsx          # per-locale metadata, hreflang, header/footer
      page.tsx            # homepage
      age-calculator/page.tsx
  components/             # Header, HeaderSearch, Footer, SearchBox,
                          # CalculatorShell, DateField, StatGrid,
                          # ResultCard, Faq, CategoryCard,
                          # AgeCalculator, PercentageCalculator,
                          # BmiCalculator, LoanCalculator,
                          # CompoundCalculator, MortgageCalculator,
                          # DiscountCalculator, GpaCalculator,
                          # DateCalculator, SalaryCalculator,
                          # RevealOnScroll
  lib/
    calculators/          # registry.ts + one pure-logic file per
                          # calculator (age, percentage, bmi, loan,
                          # compound, mortgage, discount, gpa,
                          # datecalc, salary), types.ts
    i18n/                 # locales.ts, en.json, getDictionary.ts
    site.ts               # canonical site URL from env
  content/calculators/    # per-calculator content (<slug>.en.ts)
tests/                    # Vitest unit tests (incl. search.test.ts)
```

See **ARCHITECTURE.md** for the full architecture, SEO, security,
testing and deployment decisions.

## Deployment (you do this — no accounts are connected here)

Full step-by-step instructions are in **LAUNCH.md** — follow it in
order. Short version:

1. Buy the domain — **done**: `theallcalculatorhub.com` bought on
   Cloudflare on 2026-12-08 ($11.17/year, ~Rs. 3,130).
2. Push this folder to a GitHub repository you own.
3. Import the repository in Vercel (free tier; recommended — zero
   configuration for Next.js). Cloudflare Pages is possible but
   needs its official Next.js adapter; see LAUNCH.md.
4. Set the environment variable `NEXT_PUBLIC_SITE_URL` to your real
   domain in the hosting dashboard.
5. Deploy. Point your domain's DNS at the host.

No server, database or paid service is required to run this site.

## Accounts you still need (none are set up here)

- **Domain** — buy from any registrar ($11.81/year, ~Rs. 3,300).
- **GitHub** — for code backup and deployment (free).
- **Vercel / Cloudflare Pages** — hosting (free tier at launch).
- **Google Search Console** — submit the sitemap after launch (free).
- **Google Analytics / AdSense** — only later, when you choose to
  monetise. No IDs are in this codebase; nothing is faked.

## Backing up / exporting the source

The project is a Git repository — commit and push it to your own
GitHub account. A zip export is also kept next to this project as
`calculators-platform.zip` (excludes `node_modules/` and `.next/`).
