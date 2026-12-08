# Launch Guide — AllCalcHub

**Status:** Phase 3 (Launch Readiness) is complete. The website code is
ready to launch. Nothing in this guide has been done for you yet —
**every step below is yours to do**, in this order, because each one
needs your own accounts. Nothing here costs anything except the domain.

**What is already done (you do NOT need to redo it):**
- Phase 1: Next.js foundation + Age Calculator (approved)
- Phase 2: all 10 calculators + global header search + final hero (approved)
- Phase 3: final SEO audit, performance + accessibility + security
  re-checks, branded OG image (`public/og-image.png`), analytics/
  AdSense preparation (empty slots only — no IDs), this guide
- Tests 170/170 pass; build succeeds; all 11 routes are static pages

**Domain:** `theallcalculatorhub.com` — **BOUGHT by you on Cloudflare on
2026-12-08 for $11.17/year (renewal also $11.17).** Do NOT buy
`allcalchub.com` (it is taken) or the misspelled `allcalcuhub.com`
(extra 'u').

---

## Cost summary (re-verify every price at purchase)

| Item | Cost | When |
| --- | --- | --- |
| Domain (`theallcalculatorhub.com`, 1 year) | $11.17/year (~Rs. 3,130) — BOUGHT on Cloudflare 2026-12-08 | Step 1 (done) |
| GitHub account | Rs. 0 (free) | Step 2 |
| Vercel hosting | Rs. 0 (free tier at launch) | Step 3 |
| Google Search Console | Rs. 0 (free) | Step 5 |
| Google Analytics | Rs. 0 (free) | Step 6 |
| Google AdSense | Rs. 0 to apply; earnings only if approved + traffic | Step 7 |
| **Total to launch** | **Only the domain ($11.81/year, ~Rs. 3,300)** | |

Paid hosting (~Rs. 1,000–2,000/month) is only needed much later, if
traffic grows very large. Do not buy it now.

---

## Step 1 — Check and buy the domain (you, ~15 minutes)

1. Go to a registrar — **Namecheap** (namecheap.com) or **Porkbun**
   (porkbun.com) are recommended; GoDaddy also works.
2. Search for **`theallcalculatorhub.com`**.
   - If it is available: buy it for **1 year** (do not buy extra
     add-ons the registrar tries to sell you — no "privacy protection"
     upsell is required; basic WHOIS privacy is usually free).
   - If it is taken by the time you buy: **stop and tell me first**
     — do not buy another domain on your own. (`allcalchub.com` and
     `allcalculatorhub.com` are already taken. Never buy the
     misspelled `allcalcuhub.com`.)
3. Keep the registrar login safe — this is your property. The domain
   must stay in **your** name, not anyone else's.

**Cost:** $11.81 for the first year (~Rs. 3,300; re-verify at checkout —
registrars show the exact price before you pay).

## Step 2 — Create a GitHub account and push this code (you, ~20 minutes)

This is your backup and the way the code reaches the hosting service.

1. Create a free account at **github.com** (your own email).
2. Create a **new private repository** (name it `allcalchub`).
3. On your laptop, in the project folder, run:
   ```bash
   cd calculators-platform
   git remote add origin https://github.com/YOUR-USERNAME/allcalchub.git
   git push -u origin main
   ```
   (Replace `YOUR-USERNAME` with your GitHub username. If `git`
   asks for a password, use a GitHub **Personal Access Token**,
   not your account password — GitHub explains this when you
   create the token.)
4. Check on github.com that the files are there. From now on, the
   GitHub repository is the backup of your website — keep it safe.

**Cost:** Rs. 0.

## Step 3 — Create a Vercel account and deploy (you, ~20 minutes)

Vercel is the recommended host: it is built for Next.js, so this
project deploys with **zero configuration**.

1. Create a free account at **vercel.com** — sign up **with GitHub**
   (this connects the accounts).
2. Click **Add New → Project → Import** and choose your
   `allcalchub` GitHub repository.
3. On the import screen, leave the defaults as they are:
   - Framework: **Next.js** (auto-detected)
   - Build command: `npm run build` (default)
   - Do **not** change anything else.
4. **Before clicking Deploy**, open **Environment Variables** and add:
   - Name: `NEXT_PUBLIC_SITE_URL`
   - Value: `https://theallcalculatorhub.com` (your real domain, with `https://`;
     if you bought a different domain in Step 1, use that one)
   - Leave the Google Analytics / AdSense slots **empty** for now
     (Steps 6–7).
5. Click **Deploy**. Vercel builds the site (~1–2 minutes) and gives
   you a temporary address like `allcalchub.vercel.app`.
6. In Vercel, go to **Settings → Domains → Add** and enter your
   domain (`theallcalculatorhub.com`). Vercel shows you the DNS records to
   add.
7. Go back to your registrar (Step 1) and add those DNS records
   exactly as Vercel shows them. DNS can take **up to 24 hours** to
   spread worldwide — usually much faster (minutes to a few hours).

**Alternative host — Cloudflare Pages:** possible, but **not
recommended as the first choice**. It needs the official
`@cloudflare/next-on-pages` adapter package installed at deploy
time, and the security headers in `next.config.ts` do not apply
there without extra setup. If you ever switch to Cloudflare,
install that adapter and re-check the headers. Vercel needs none
of this.

**Cost:** Rs. 0 (free tier).

## Step 4 — Verify the live site (you, ~15 minutes)

Open `https://theallcalculatorhub.com` on your **phone and your laptop** and
check every item. If anything fails, stop and tell me what you see.

- [ ] Homepage loads: "Answers in seconds", "AllCalculatorHub",
      "Every calculation you need, all in one place."
- [ ] All 10 calculators open and calculate correctly — try one
      input on each (Age, Percentage, BMI, Loan/EMI, Compound,
      Mortgage, Discount, GPA, Date, Salary).
- [ ] Header search works: on the Age Calculator page, type "EMI"
      and jump to the Loan Calculator.
- [ ] `https://theallcalculatorhub.com/sitemap.xml` loads and lists 11 URLs.
- [ ] `https://theallcalculatorhub.com/robots.txt` loads.
- [ ] Sharing a page link on WhatsApp shows the AllCalcHub preview
      image and title (OG image check).
- [ ] No page shows an error, a blank area, or text cut off at the
      sides on either device.

If a page shows the **old** version after a fix, hard-refresh the
browser: laptop `Ctrl + Shift + R`, phone — close the tab and reopen
it (or clear the browser cache).

## Step 5 — Google Search Console (you, ~20 minutes)

This is how Google finds and lists your website. Do this **after**
Step 4 passes.

1. Go to **search.google.com/search-console** and sign in with your
   Google account.
2. Add a property: choose **URL prefix** and enter
   `https://theallcalculatorhub.com`.
3. Verify ownership: choose the **HTML tag** method, copy the tag,
   and give it to me — I will add it to the site code in the one
   place it belongs (the site's `<head>`), with nothing else
   changed. Then click **Verify** in Search Console.
   (Do not paste any verification code into a chat message to
   anyone else, and do not create verification files yourself.)
4. In Search Console, go to **Sitemaps → Add a new sitemap** and
   enter: `https://theallcalculatorhub.com/sitemap.xml`
5. Click **Request indexing** for the homepage (`/en`) once.
6. Wait. Google usually starts showing pages within **days to a
   few weeks**. There is nothing to pay and no way to pay to rank
   faster — anyone selling that is a scam.

**Cost:** Rs. 0.

## Step 6 — Google Analytics (you, ~15 minutes, optional at launch)

Analytics only counts visitors — it does not bring them. Optional
at launch; do it when you want to see traffic numbers.

1. Go to **analytics.google.com** and create a **GA4 property**
   for `theallcalculatorhub.com`. Google gives you a **Measurement ID**
   that looks like `G-XXXXXXXXXX`.
2. Give that ID to me (or, when you deploy yourself, add it in
   Vercel: **Settings → Environment Variables** as
   `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`). The slot already exists
   in `.env.example` — it is empty on purpose and loads nothing
   until a real ID is set.
3. **Redeploy** in Vercel after adding the variable (Deployments →
   Redeploy), otherwise the ID does nothing.
4. Check in Analytics → **Realtime** that your own visit appears.

**Cost:** Rs. 0. **Never** paste a sample or made-up ID — a wrong ID
sends your data nowhere and breaks nothing, but it also measures
nothing.

## Step 7 — Google AdSense (you, only AFTER real traffic exists)

**Do not apply on launch day.** AdSense rejects new, empty sites.

1. Wait until the site has **real visitors for a few weeks** and
   all 10 calculators are working (they are).
2. Apply at **adsense.google.com** with your Google account.
   Google will ask you to add a small code snippet — give it to me
   and I will add it exactly where AdSense says, nothing else.
3. Wait for Google's review (days to weeks). Approval is **not
   guaranteed** and earnings are **not guaranteed** — they depend
   on traffic volume and visitor countries. Anyone promising a
   fixed income from AdSense is not telling the truth.

**Cost:** Rs. 0 to apply. Bank details for payouts are entered by
**you** in your own AdSense account, never shared with anyone.

## Step 8 — Post-launch checks (you, within the first week)

- [ ] Run **PageSpeed Insights** (pagespeed.web.dev) on the
      homepage and one calculator page; note the Core Web Vitals
      numbers. If any number is red, tell me the exact numbers
      and I will fix what can be fixed in code.
- [ ] Check the live site once more on a **real phone** (layout,
      search, trust blocks, Loan/EMI box — all fully visible).
- [ ] In Search Console, confirm the sitemap shows **11 discovered
      pages** and no errors.
- [ ] Download a fresh backup: the GitHub repository (Step 2) is
      the backup. Also keep the `calculators-platform.zip` file
      somewhere safe (Google Drive / laptop).

---

## If something goes wrong

| Problem | What to do |
| --- | --- |
| Domain shows a registrar "parked" page | DNS hasn't spread yet — wait up to 24 hours, then re-check Step 3.7 |
| Vercel build fails | Copy the exact error message and send it to me — do not change settings randomly |
| A page shows the old version | Hard-refresh (`Ctrl + Shift + R` on laptop; reopen the tab on phone) |
| Search Console can't verify | Check the tag was added to the live site and the site was redeployed after adding it |
| AdSense rejects the site | Usually "low value content" or "not enough traffic" — add more calculators/content and re-apply in a few weeks |

## What Phase 4 (growth) will cover — needs your separate approval

More calculators, more languages (Hindi/Urdu first), unit converters,
and content/SEO work based on real Search Console data. Nothing in
Phase 4 starts without your approval.
