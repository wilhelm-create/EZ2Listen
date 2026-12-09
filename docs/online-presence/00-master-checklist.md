# EZ2Listen Online Presence — Master Launch Checklist & Entity Blueprint

This playbook coordinates the complete launch of **EZ2Listen** (`@ez2listen`) across search engines, AI answer engines (AEO/GEO), analytics, Google Business Profile, YouTube, and social platforms.

---

## 1. Execution Order (End-to-End Rollout)

| Phase | Sequence | Action | Owner / Playbook | Verification Gate |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | Step 1 | Configure production environment variables in Vercel & `.env.local` (no secrets in Git) | This document | `apps/web/.env.example` keys populated |
| **Phase 0** | Step 2 | Verify brand kit assets (`10` PNGs in `marketing/ez2listen-brand-kit/assets/`) | `marketing/ez2listen-brand-kit/README.md` | Exact pixel dimensions & zero green |
| **Phase 1** | Step 3 | Verify `https://ez2listen.com` in Google Search Console & submit `/sitemap.xml` | [01-google-search-console-and-bing.md](./01-google-search-console-and-bing.md) | Domain + URL-prefix verified |
| **Phase 1** | Step 4 | Import GSC property into Bing Webmaster Tools & activate IndexNow (`/indexnow-key.txt`) | [01-google-search-console-and-bing.md](./01-google-search-console-and-bing.md) | `scripts/submit-indexnow.mjs` returns HTTP 200/202 |
| **Phase 1** | Step 5 | Audit AI crawlers (`robots.txt`, `/llms.txt`, `/llms-full.txt`), JSON-LD & Mobile-First CWV | [01-google-search-console-and-bing.md](./01-google-search-console-and-bing.md) | Rich Results Test & Lighthouse Mobile pass |
| **Phase 2** | Step 6 | Create GA4 Property & Web Stream (`NEXT_PUBLIC_GA_MEASUREMENT_ID`), verify Consent Mode v2 | [02-ga4-and-looker-studio.md](./02-ga4-and-looker-studio.md) | Default `denied`, opt-in fires 7 custom events |
| **Phase 2** | Step 7 | Link GSC ↔ GA4 & build the 4-page Looker Studio SEO/AEO/Mobile-First dashboard | [02-ga4-and-looker-studio.md](./02-ga4-and-looker-studio.md) | All 4 dashboard pages live with live data |
| **Phase 3** | Step 8 | Create & verify Service-Area Google Business Profile (Romania + Worldwide, no street address) | [03-google-business-profile.md](./03-google-business-profile.md) | Profile verified, 10 Q&As + 4 Posts live |
| **Phase 4** | Step 9 | Configure `@ez2listen` YouTube Studio, playlists, upload defaults & publish 3 launch videos | [04-youtube-and-youtube-studio.md](./04-youtube-and-youtube-studio.md) | Safe-zone banner, trailer, Short & Studio demo live |
| **Phase 5** | Step 10 | Launch Facebook, LinkedIn (`ECHIPA DE TOCILARI S.R.L.`), TikTok, Instagram & X profiles | [05-facebook-tiktok-linkedin-social.md](./05-facebook-tiktok-linkedin-social.md) | `sameAs` handles active & 14-day calendar running |

---

## 2. Environment Variables Checklist (`apps/web`)

Set these variables in **Vercel Project Settings → Environment Variables** (Production & Preview as needed) and locally in `apps/web/.env.local` (gitignored). **Never commit real keys or measurement IDs to version control.**

| Variable | Purpose | Where Used | Example Placeholder |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional opt-in GA4 Measurement ID; when unset, zero GA scripts or requests load | `AnalyticsConsentManager.tsx`, `ga4.ts` | `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console HTML meta tag verification code | `getVerificationMetadata()` in `brand.ts` | `your-google-verification-token` |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Bing Webmaster Tools `msvalidate.01` meta tag code | `getVerificationMetadata()` in `brand.ts` | `your-bing-msvalidate-token` |
| `NEXT_PUBLIC_META_DOMAIN_VERIFICATION` | Meta / Facebook `facebook-domain-verification` meta tag code | `getVerificationMetadata()` in `brand.ts` | `your-meta-domain-token` |
| `NEXT_PUBLIC_YANDEX_VERIFICATION` | Optional Yandex Webmaster verification meta tag | `getVerificationMetadata()` in `brand.ts` | `your-yandex-token` |
| `NEXT_PUBLIC_PINTEREST_VERIFICATION` | Optional Pinterest `p:domain_verify` meta tag | `getVerificationMetadata()` in `brand.ts` | `your-pinterest-token` |
| `INDEXNOW_KEY` | 32-char hex key served at `/indexnow-key.txt` & used by `/api/indexnow` and `scripts/submit-indexnow.mjs` | IndexNow route & CLI script | `0123456789abcdef0123456789abcdef` |
| `NEXT_PUBLIC_SOCIAL_YOUTUBE` | Override official YouTube URL (defaults to `https://www.youtube.com/@ez2listen`) | `brand.ts` `sameAs` & footer | `https://www.youtube.com/@ez2listen` |
| `NEXT_PUBLIC_SOCIAL_FACEBOOK` | Override official Facebook URL (defaults to `https://www.facebook.com/ez2listen`) | `brand.ts` `sameAs` & footer | `https://www.facebook.com/ez2listen` |
| `NEXT_PUBLIC_SOCIAL_TIKTOK` | Override official TikTok URL (defaults to `https://www.tiktok.com/@ez2listen`) | `brand.ts` `sameAs` & footer | `https://www.tiktok.com/@ez2listen` |
| `NEXT_PUBLIC_SOCIAL_LINKEDIN` | Override official LinkedIn URL (defaults to `https://www.linkedin.com/company/ez2listen`) | `brand.ts` `sameAs` & footer | `https://www.linkedin.com/company/ez2listen` |
| `NEXT_PUBLIC_SOCIAL_INSTAGRAM` | Override official Instagram URL (defaults to `https://www.instagram.com/ez2listen`) | `brand.ts` `sameAs` & footer | `https://www.instagram.com/ez2listen` |
| `NEXT_PUBLIC_SOCIAL_X` | Override official X URL (defaults to `https://x.com/ez2listen`) | `brand.ts` `sameAs` & footer | `https://x.com/ez2listen` |

---

## 3. Knowledge Graph Entity & Service-Area NAP Table

Keep every external directory, social bio, schema property, and support page **100% consistent** with this canonical entity record so Google Knowledge Graph and LLM answer engines unify all signals under one entity.

| Entity Attribute | Canonical Value | Notes / Rules |
| :--- | :--- | :--- |
| **Brand Name** | `EZ2Listen` | Never use legacy names |
| **Unified Social Handle** | `@ez2listen` | Used across YouTube, TikTok, Instagram, X, Facebook, LinkedIn |
| **Canonical Web URL** | `https://ez2listen.com` | HTTPS root canonical (`DEFAULT_LOCALE = 'en'`) |
| **Contact Email** | `contact@ez2listen.com` | Public support, directory & takedown contact |
| **Legal Entity / Operator** | `ECHIPA DE TOCILARI S.R.L.` | Linked on LinkedIn, Privacy page, JSON-LD `Organization`, and `llms.txt` |
| **Tax ID (CUI)** | `47591744` | Romanian fiscal registration ID |
| **Trade Register (Reg. Com.)** | `J40/2298/2023` | Romanian trade registry number |
| **Service Area (No Street Address)** | `Romania & Worldwide (Online Service-Area Only)` | **Strict invariant:** never publish any physical street address anywhere |
| **Price / Access Model** | `$0` / Free & Open Source (`USD 0`) | 100% free for listeners & hospitality hosts |
| **License** | `Apache-2.0` | Source code at `https://github.com/wilhelm-create/EZ2Listen` |
| **Sponsor / Sister Platform** | `EZ2Stay` (`https://ez2stay.com`) | Free property & guest management platform for stays worldwide |
| **Windows Desktop Release** | `EZ2Listen.exe` (`v1.2.0`+) | Windows 11 Native Studio (`EZ2Listen-Setup-*-x64.exe` & Portable) |
| **Core Product Summary (EN)** | Zero-Ad World Radio & Offline Sleep Soundscapes — Free for Everyone | Lossless FLAC stations, 8 procedural 0-MB Airplane Mode soundscapes, 10-band EQ, Sleep Timer, `/embed` hospitality mode, Windows 11 Studio |
| **Core Product Summary (RO)** | Radio mondial fără reclame și sunete offline pentru somn — Gratuit pentru toți | Posturi FLAC Lossless, 8 peisaje sonore procedurale de 0 MB pentru modul Avion, egalizator pe 10 benzi, temporizator de somn, mod `/embed` pentru ospitalitate, Studio Windows 11 |

---

## 4. Canonical Routes & Localized URL Map

| Surface | English (`en`, `x-default`) | Romanian (`ro`) | Spanish (`es`) | German (`de`) | Indexing Policy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Home Web Player** | `https://ez2listen.com/` | `https://ez2listen.com/ro` | `https://ez2listen.com/es` | `https://ez2listen.com/de` | `index, follow` + in `sitemap.xml` |
| **Download & Install** | `https://ez2listen.com/download` | `https://ez2listen.com/ro/download` | `https://ez2listen.com/es/download` | `https://ez2listen.com/de/download` | `index, follow` + in `sitemap.xml` |
| **Privacy & Legal** | `https://ez2listen.com/privacy` | `https://ez2listen.com/ro/privacy` | `https://ez2listen.com/es/privacy` | `https://ez2listen.com/de/privacy` | `index, follow` + in `sitemap.xml` |
| **Hospitality Embed** | `https://ez2listen.com/embed` | `https://ez2listen.com/embed?lang=ro` | — | — | `noindex` (excluded from `sitemap.xml`) |
| **AI & Crawler Files** | `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/indexnow-key.txt` | — | — | — | Public machine-readable endpoints |
| **Social Preview Images** | `/opengraph-image` (`1200×630`), `/twitter-image` (`1200×600`) | — | — | — | Dynamic Next.js `ImageResponse` |

---

## 5. Cross-Linking & `sameAs` Verification Matrix

Every profile must link back to `https://ez2listen.com`, and `ez2listen.com` links out to every official profile via JSON-LD `sameAs` (`apps/web/src/lib/seo/brand.ts`) and footer `<a rel="me noopener noreferrer">` (`SiteBrandFooter.tsx`).

| Source Surface | Links To | Link Purpose / Attribute |
| :--- | :--- | :--- |
| `https://ez2listen.com` (JSON-LD `Organization` & `Brand`) | YouTube, Facebook, TikTok, LinkedIn, Instagram, X, GitHub | `sameAs` array for Knowledge Graph entity reconciliation |
| `https://ez2listen.com` (Footer) | All 7 official profiles + `https://ez2stay.com` | `rel="me noopener noreferrer"` for identity verification |
| `https://github.com/wilhelm-create/EZ2Listen` | `https://ez2listen.com`, all `@ez2listen` profiles, `docs/online-presence/` | High-authority open-source developer signal |
| `https://www.youtube.com/@ez2listen` | `https://ez2listen.com`, `/download`, GitHub, EZ2Stay, TikTok, Instagram, LinkedIn | Channel links + pinned video descriptions |
| Google Business Profile (`EZ2Listen`) | `https://ez2listen.com`, `/download`, Google Posts links | Service-Area entity anchor |
| `https://www.linkedin.com/company/ez2listen` | `https://ez2listen.com`, `ECHIPA DE TOCILARI S.R.L.`, `https://ez2stay.com` | B2B hospitality `/embed` & corporate authority |
| `https://www.facebook.com/ez2listen` | `https://ez2listen.com`, YouTube, Instagram | Verified domain via `NEXT_PUBLIC_META_DOMAIN_VERIFICATION` |
| `https://www.tiktok.com/@ez2listen` | `https://ez2listen.com`, YouTube, Instagram | Mobile-first traveler & sleep discovery funnel |
| `https://www.instagram.com/ez2listen` & `https://x.com/ez2listen` | `https://ez2listen.com`, `/download`, GitHub | Social share cards (`1080×1080`) & release announcements |
| `https://ez2stay.com` | `https://ez2listen.com/embed` & `https://ez2listen.com` | Sponsor & hospitality digital guidebook integration |

---

## 6. Hard Repository & Content Invariants

Verify before publishing any edit across docs, web pages, or social posts:

1. **No Street Addresses:** Never include any physical street address anywhere in docs, schema, or GBP. GBP is strictly **Service-Area Only** (`Romania` & `Worldwide`).
2. **No Prices in European Currency or Reward Units:** EZ2Listen is `$0` / Free & Open Source (`USD 0` in schema).
3. **No Legacy Brand Names:** Only use **EZ2Listen** (`ez2listen.com`, `@ez2listen`).
4. **Romanian Diacritics:** Strictly use comma-below `ș`, `ț`, `Ș`, `Ț` (U+0219/U+021B/U+0218/U+021A) — never legacy cedilla glyphs.
5. **Zero Secrets:** Never commit API keys, verification tokens, or Measurement IDs in Markdown or source files.
