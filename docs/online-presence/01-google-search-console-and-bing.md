# 01 — Google Search Console, Bing Webmaster Tools, IndexNow & AI Crawler Audit

This guide covers search engine verification, instant indexing via IndexNow, AI answer-engine (AEO/GEO) crawler readiness, and Mobile-First Core Web Vitals validation for **https://ez2listen.com**.

---

## 1. Google Search Console (GSC) Verification & Sitemap

### Step A — Verify Both Property Types
1. Open [Google Search Console](https://search.google.com/search-console) with the Google account managing `ECHIPA DE TOCILARI S.R.L.` / `ez2listen.com`.
2. **Domain Property (Recommended Primary):**
   - Click **Add property → Domain** and enter `ez2listen.com`.
   - Copy the `google-site-verification=...` DNS TXT record.
   - Add the TXT record at your DNS provider for `@` (`ez2listen.com`), wait for propagation, and click **Verify**.
   - *Benefit:* Aggregates `http`, `https`, `www`, and apex metrics plus subdomain health in one view.
3. **URL-Prefix Property (Required for GA4/Looker & Fast Meta Inspection):**
   - Click **Add property → URL prefix** and enter `https://ez2listen.com`.
   - Choose **HTML tag** verification, copy the `content` token (only the token, not the full `<meta>` tag).
   - Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` in Vercel Production environment variables and redeploy.
   - Confirm `<meta name="google-site-verification" content="..." />` renders in `<head>` via `getVerificationMetadata()` (`apps/web/src/lib/seo/brand.ts` → `apps/web/src/app/layout.tsx`).
   - Click **Verify** in GSC.

### Step B — Submit Sitemap & Validate Localized `hreflang`
1. In GSC (`https://ez2listen.com`), navigate to **Indexing → Sitemaps**.
2. Submit: `https://ez2listen.com/sitemap.xml`.
3. Confirm the sitemap lists all **12 canonical localized URLs** with `xhtml:link` `hreflang` alternates (`en`, `ro`, `es`, `de`, plus `x-default`):
   - Home: `/`, `/ro`, `/es`, `/de`
   - Download: `/download`, `/ro/download`, `/es/download`, `/de/download`
   - Privacy: `/privacy`, `/ro/privacy`, `/es/privacy`, `/de/privacy`
4. Confirm `/embed` is **not** in `sitemap.xml` (because `/embed` carries `robots: noindex` for hospitality iframe embedding).
5. Run **URL Inspection → Test Live URL** on `/`, `/ro`, `/download`, and `/ro/download` and click **Request Indexing** after launch.

---

## 2. Bing Webmaster Tools & IndexNow

### Step A — Import from GSC (Fastest)
1. Sign in to [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Select **Import from Google Search Console** and authorize the Google account holding the verified `https://ez2listen.com` property.
3. Bing automatically imports your verification and `https://ez2listen.com/sitemap.xml`.
4. **Fallback HTML Meta Verification:** If adding manually without GSC import, copy the `msvalidate.01` content value into `NEXT_PUBLIC_BING_SITE_VERIFICATION`, redeploy, and verify.

### Step B — Activate IndexNow (`GET /indexnow-key.txt` + `POST /api/indexnow`)
EZ2Listen ships built-in IndexNow endpoints and a CLI submitter so search engines (Bing, Yandex, Naver, Seznam) index new releases and localized pages within minutes.

1. Generate a 32-character hexadecimal key locally (never commit this key to Git):
   ```bash
   node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
   ```
2. Set `INDEXNOW_KEY=<generated-32-char-hex-key>` in **Vercel Environment Variables** (and in `.env.local` when running the CLI script locally).
3. Redeploy `apps/web` and verify the key verification route:
   ```bash
   curl -i https://ez2listen.com/indexnow-key.txt
   # Expected: HTTP 200, Content-Type: text/plain; charset=utf-8, body = exact INDEXNOW_KEY
   # When INDEXNOW_KEY is unset, the route intentionally returns HTTP 404.
   ```
4. Submit all canonical localized URLs immediately after production deploys:
   ```bash
   # Option 1: Run the repository CLI script (uses INDEXNOW_KEY from env)
   INDEXNOW_KEY=<your-key> node scripts/submit-indexnow.mjs

   # Option 2: Trigger the authenticated API route
   curl -X POST https://ez2listen.com/api/indexnow \
     -H "Content-Type: application/json" \
     -d '{"key":"<your-key>","urls":["https://ez2listen.com/","https://ez2listen.com/ro","https://ez2listen.com/download","https://ez2listen.com/ro/download"]}'
   ```
5. Confirm `Bing Webmaster Tools → IndexNow` records accepted submissions with status `200` / `202`.

---

## 3. AI Crawler, GEO & Structured Data Audit

EZ2Listen is engineered for **Answer Engine Optimization (AEO)** and **Generative Engine Optimization (GEO)** across ChatGPT Search, Perplexity, Claude, Google AI Overviews, and Apple Intelligence.

### A. `robots.txt` (`apps/web/src/app/robots.ts`) Verification
Fetch `https://ez2listen.com/robots.txt` and verify:
- Explicit `Allow` rules for `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `Google-Extended`, `Applebot-Extended`, and `*` on `/`, `/download`, `/privacy`, `/ro`, `/es`, `/de`, `/llms.txt`, and `/llms-full.txt`.
- `Disallow: /api/` is enforced.
- `Sitemap: https://ez2listen.com/sitemap.xml` is declared.

### B. `llms.txt` & `llms-full.txt` Audit
Verify both endpoints return `200 OK` (`text/plain; charset=utf-8`):
- `https://ez2listen.com/llms.txt` — concise overview linking `/llms-full.txt`, official social profiles, `ECHIPA DE TOCILARI S.R.L.`, `47591744`, `J40/2298/2023`, `contact@ez2listen.com`, flagship FLAC stations (`Radio Paradise`, `Rondo Classic Klasu Pro`, `FluxFM Berlin`, `KEXP`, `WQXR`, `Dublab`, `SomaFM`, `FIP`, `Radio Swiss`, `NTS Radio`), 8 procedural offline soundscapes, Windows 11 Studio, `/embed`, `ez2stay.com`, and transparent note on optional opt-in Consent Mode v2 analytics.
- `https://ez2listen.com/llms-full.txt` — complete structured knowledge corpus for deep RAG indexing by AI search crawlers.

### C. JSON-LD & Rich Results Validation
1. Open [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/).
2. Test `https://ez2listen.com/`, `https://ez2listen.com/ro`, `https://ez2listen.com/download`, and `https://ez2listen.com/privacy`.
3. Confirm the `@graph` outputs without errors or warnings:
   - `Organization` (`ECHIPA DE TOCILARI S.R.L.`, `taxID: 47591744`, `email: mailto:contact@ez2listen.com`, `areaServed: Worldwide`, `sameAs`, **zero street address**)
   - `Brand` (`EZ2Listen`, `sameAs`, logo)
   - `WebSite` (with `SearchAction` → `https://ez2listen.com/?q={search_term_string}`)
   - `WebApplication` (`MultimediaApplication`, `isAccessibleForFree: true`, `Offer` `price: "0"`, `priceCurrency: "USD"`)
   - `SoftwareApplication` on `/download` (`EZ2Listen.exe` Windows 11 Native Studio)
   - `ItemList` on Home (flagship FLAC stations & 8 offline soundscapes)
   - `BreadcrumbList` (localized per route)
   - `FAQPage` matching the visible `<details>/<summary>` questions in `AeoKnowledgeSection` on Home and Download.
4. Also verify social preview cards on [OpenGraph.xyz](https://www.opengraph.xyz/) or Meta Sharing Debugger (`/opengraph-image` `1200×630`, `/twitter-image` `1200×600`, Apple Midnight Liquid-Glass palette, zero green).

---

## 4. Core Web Vitals & Mobile-First Validation Checklist

Because Google evaluates and ranks all pages using the **mobile smartphone crawler first**, verify every item below on a real mobile viewport (`360×800` / `390×844`) and in PageSpeed Insights:

- [ ] **Above-the-Fold Player Priority:** On `/` and `/ro`, the Zero-Ad Radio Player & Soundscape quick controls load immediately at the top of the mobile screen; `AeoKnowledgeSection` sits cleanly above `SiteBrandFooter` and never pushes the player below the fold.
- [ ] **Largest Contentful Paint (LCP ≤ 2.5s):** Hero shell and station cards render via SSR without client waterfalls.
- [ ] **Interaction to Next Paint (INP ≤ 200ms):** Play/Pause, station switch, soundscape Web Audio start, and `<details>` FAQ toggles respond instantly; `touch-action: manipulation` removes 300ms tap delay.
- [ ] **Cumulative Layout Shift (CLS ≤ 0.1):** Consent pill (`AnalyticsConsentManager`) floats over `env(safe-area-inset-bottom)` as a fixed compact pill without shifting document layout.
- [ ] **Touch Targets ≥ 44×44 px:** All interactive buttons, language switcher, theme toggle, FAQ `<summary>` rows, and footer social links meet minimum 44px tap targets.
- [ ] **Safe-Area & Viewport Fit:** `<meta name="viewport">` includes `viewport-fit=cover`; zero horizontal scrolling (`scrollWidth <= innerWidth`) at `320px`, `360px`, and `390px`.
- [ ] **PWA & Offline Airplane Mode:** `manifest.webmanifest` defines `id: "/"`, `display_override`, and shortcuts (`Sleep Soundscapes`, `Lossless Radio`, `Download Studio`); Service Worker caches shell so all 8 procedural soundscapes play in Airplane Mode.
- [ ] **Consent Mode Zero-Network Guarantee:** When `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset or before user opt-in, verify zero third-party ad requests and zero tracking cookies in DevTools Network tab.
