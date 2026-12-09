# 02 — Privacy-First GA4, Consent Mode v2 & Looker Studio 4-Page Blueprint

EZ2Listen uses an **opt-in, zero-ad-tracking** Google Analytics 4 configuration powered by **Google Consent Mode v2**. When `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset, `AnalyticsConsentManager.tsx` renders `null` and executes **zero scripts and zero network requests**. When configured, all storage and ad signals default strictly to `'denied'` until the listener explicitly opts in.

---

## 1. GA4 Property & Web Data Stream Setup

1. Open [Google Analytics](https://analytics.google.com/) → **Admin → Create Property**.
   - **Property Name:** `EZ2Listen Web PWA`
   - **Reporting Time Zone:** `Romania — (GMT+02:00 / +03:00) Bucharest`
   - **Currency:** `USD ($)` (product is `$0` / Free & Open Source)
   - **Industry Category:** `Arts & Entertainment` (or `Internet & Telecom`)
   - **Business Objectives:** `Examine user behavior` + `Measure web traffic` (do **not** select ad-remarketing objectives).
2. Create a **Web Data Stream**:
   - **Website URL:** `https://ez2listen.com`
   - **Stream Name:** `ez2listen.com (Web PWA)`
   - **Enhanced Measurement:** Enable `Page views`, `Scrolls`, `Outbound clicks`, and `File downloads`. Disable `Form interactions` and `Site search` duplicate auto-events if custom events cover playback/search cleanly.
3. Copy the Measurement ID (`G-XXXXXXXXXX`) and set it in Vercel as `NEXT_PUBLIC_GA_MEASUREMENT_ID` (never commit the real ID into Git).
4. **Hard Privacy Settings in GA4 Admin:**
   - **Data Settings → Data Collection → Google Signals:** **OFF** (`allow_google_signals: false` is also enforced in `gtag` config).
   - **Data Settings → Data Collection → Ads Personalization:** **OFF** (`allow_ad_personalization_signals: false`).
   - **Data Settings → Data Retention:** `14 months` (Event data & User data), `Reset user data on new activity: OFF`.

---

## 2. Consent Mode v2 Verification (`consent.ts` & `AnalyticsConsentManager.tsx`)

Before `gtag.js` loads, EZ2Listen pushes the strict Consent Mode v2 default state:

```ts
analytics_storage: 'denied',
ad_storage: 'denied',
ad_user_data: 'denied',
ad_personalization: 'denied',
wait_for_update: 500,
ads_data_redaction: true,
```

Additional privacy guards in `ga4.ts`:
- `anonymize_ip: true`
- `allow_google_signals: false`
- `allow_ad_personalization_signals: false`
- Users can reopen and revoke consent anytime via **Analytics Preferences** in `SiteBrandFooter.tsx` (`openConsentPreferences()`, event `ez2listen-consent-change`).

### Verification Checklist (Chrome DevTools + Google Tag Assistant)
1. **Unset ID Check (Local / CI):** With `NEXT_PUBLIC_GA_MEASUREMENT_ID` empty, open DevTools → Network, filter `googletagmanager` / `google-analytics`. Confirm **0 requests** and **0 cookies**.
2. **Default Denied Check:** With `NEXT_PUBLIC_GA_MEASUREMENT_ID` set on staging/prod, load `/` in a fresh Incognito window:
   - Compact Apple Liquid-Glass bottom consent pill appears above the safe area without pushing layout (`CLS = 0`).
   - Inspect `gtag/js` / `g/collect` query parameter `gcs`: value must be **`G100`** (`ad_storage` denied, `analytics_storage` denied) — never `G111`.
3. **Opt-In Check:** Tap **Accept Analytics** (44px+ touch target) → `setAnalyticsConsent('granted')` updates `analytics_storage: 'granted'` while `ad_storage`, `ad_user_data`, and `ad_personalization` remain **`'denied'`** (`gcs=G110`).
4. **Revocation Check:** Click **Analytics Preferences** in the footer, switch to **Decline / Opt Out** → `setAnalyticsConsent('denied')` immediately restores `analytics_storage: 'denied'`.

---

## 3. Custom Events & Key Events Catalog

Register these 7 custom events in **GA4 Admin → Data display → Events** and mark the high-intent conversion actions as **Key events**:

| Event Name (`ga4.ts`) | Trigger Surface | Recommended Parameters | Mark as Key Event? |
| :--- | :--- | :--- | :--- |
| `station_play` | User starts any live radio stream (FLAC / AAC / Radio Browser / Custom) | `station_id`, `provider_id`, `codec`, `locale` | **Yes** |
| `soundscape_play` | User starts any of the 8 procedural 0-MB offline soundscapes | `soundscape_id`, `offline_mode`, `locale` | **Yes** |
| `pwa_install_prompt` | Browser `beforeinstallprompt` accepted/dismissed or iOS install guide opened | `outcome`, `platform`, `locale` | **Yes** |
| `desktop_download_click` | Click on Windows 11 `.exe` Installer or Portable release on `/download` | `artifact`, `version`, `locale` | **Yes** |
| `share_card_export` | User exports a `1080×1080` Canvas PNG Now-Playing Share Card | `station_id`, `format`, `locale` | Optional |
| `outbound_ez2stay` | Click to sponsor `ez2stay.com` from footer, privacy, or `/embed` | `source_surface`, `locale` | **Yes** |
| `social_profile_click` | Click on any official `@ez2listen` link in footer (`youtube`, `tiktok`, `linkedin`, `facebook`, `instagram`, `x`, `github`) | `network`, `locale` | Optional |

> **GA4 Custom Dimensions Setup:** Navigate to **GA4 Admin → Custom definitions → Create custom dimension** (Event scope) for `station_id`, `provider_id`, `soundscape_id`, `codec`, `locale`, `artifact`, `network`, and `source_surface` so Looker Studio can slice every chart by language and feature.

---

## 4. Linking Google Search Console ↔ GA4

1. Open **GA4 Admin → Product links → Search Console links → Link**.
2. Choose the verified Search Console property (`https://ez2listen.com`).
3. Select the `ez2listen.com (Web PWA)` data stream and click **Submit**.
4. In GA4 **Reports → Library**, publish the **Search Console** collection (`Queries` and `Google organic search traffic`) so organic query data flows natively alongside GA4 engagement.

---

## 5. Looker Studio 4-Page SEO / AEO / Mobile-First Dashboard Blueprint

Create a new report in [Looker Studio](https://lookerstudio.google.com/) and connect **3 data sources**:
1. **GA4:** `EZ2Listen Web PWA`
2. **Search Console (URL Impression):** `ez2listen.com` (for page-level localized CTR, impressions, position, device)
3. **Search Console (Site Impression):** `ez2listen.com` (for search queries & average position)

### Global Report Controls (Header on All 4 Pages)
- **Date Range Control:** Default `Last 28 days` (compare to previous period)
- **Device Category Filter:** `Mobile`, `Desktop`, `Tablet`
- **Country Filter:** Romania (`ROU`), United States, Germany, United Kingdom, Spain, Global
- **Locale Path Filter (Regex / Parameter):** `/`, `/ro`, `/es`, `/de`

### Reusable Calculated Fields (Add to GA4 & GSC Sources)

| Field Name | Data Source | Formula |
| :--- | :--- | :--- |
| `Audio Engagement Key Events` | GA4 | `SUM(CASE WHEN Event name IN ("station_play", "soundscape_play") THEN Event count ELSE 0 END)` |
| `Install & Download Conversions` | GA4 | `SUM(CASE WHEN Event name IN ("pwa_install_prompt", "desktop_download_click") THEN Event count ELSE 0 END)` |
| `Mobile Session Share %` | GA4 | `SUM(CASE WHEN Device category = "mobile" THEN Sessions ELSE 0 END) / SUM(Sessions)` |
| `AI Answer Engine Referral Flag` | GA4 | `CASE WHEN REGEXP_MATCH(Session source, ".*(chatgpt\\.com|perplexity\\.ai|claude\\.ai|copilot\\.microsoft\\.com|gemini\\.google\\.com|you\\.com|phind\\.com).*") THEN "AI Answer Engine" ELSE "Standard Web / Search" END` |
| `Page Locale Group` | GSC URL | `CASE WHEN REGEXP_MATCH(Landing Page, "^https://ez2listen\\.com/ro(/.*)?$") THEN "RO (/ro)" WHEN REGEXP_MATCH(Landing Page, "^https://ez2listen\\.com/es(/.*)?$") THEN "ES (/es)" WHEN REGEXP_MATCH(Landing Page, "^https://ez2listen\\.com/de(/.*)?$") THEN "DE (/de)" ELSE "EN (Root /)" END` |
| `Query Intent Cluster` | GSC Site | `CASE WHEN REGEXP_MATCH(LOWER(Query), ".*(ez2listen|ez2stay).*") THEN "Branded" WHEN REGEXP_MATCH(LOWER(Query), ".*(flac|lossless|radio paradise|somafm|fip|kexp|wqxr).*") THEN "Lossless / Zero-Ad Radio" WHEN REGEXP_MATCH(LOWER(Query), ".*(sleep|brown noise|pink noise|airplane|offline|soundscape|somn|avion).*") THEN "Offline Sleep & Travel" WHEN REGEXP_MATCH(LOWER(Query), ".*(windows|exe|desktop|eq|download|descarca).*") THEN "Windows 11 Desktop" ELSE "Discovery / Other" END` |

---

### Page 1 — Executive Acquisition & Consent Health
- **Top Scorecards (6):** `Active Users` (opt-in), `Sessions`, `Audio Engagement Key Events`, `Install & Download Conversions`, `outbound_ez2stay` clicks, `Mobile Session Share %`.
- **Time Series Chart:** Daily `Sessions` vs `Audio Engagement Key Events` (28-day trend).
- **Stacked Bar Chart:** `Session default channel group` (`Organic Search`, `Direct`, `Organic Social`, `Referral`) broken down by `Device category`.
- **Pie / Donut Chart:** `Locale` distribution across `station_play` and `soundscape_play`.
- **Table:** Top 10 `station_id` & `soundscape_id` ranked by plays, showing `codec` and `Event count`.

### Page 2 — SEO & Localized Organic Search (GSC + GA4)
- **Top Scorecards (4):** `Clicks`, `Impressions`, `Site CTR %`, `Average Position`.
- **Bar + Line Combo Chart:** `Page Locale Group` (`EN`, `RO`, `ES`, `DE`) showing `Clicks` vs `CTR %`.
- **Table (GSC Site Impression):** Top 25 Organic Queries with `Impressions`, `Clicks`, `CTR`, `Average Position`, colored by `Query Intent Cluster`.
- **Table (GSC URL Impression):** Top Localized Landing Pages (`/`, `/ro`, `/download`, `/ro/download`, `/privacy`, `/es`, `/de`) with `Clicks`, `Impressions`, `CTR`, `Average Position`.
- **Filter Control:** `Query Intent Cluster` (`Branded`, `Lossless / Zero-Ad Radio`, `Offline Sleep & Travel`, `Windows 11 Desktop`).

### Page 3 — AEO & AI Answer Engine Visibility
- **Top Scorecards (4):** `AI Answer Engine Referral Sessions`, `AI Referral Audio Key Events`, `Non-Branded Organic Clicks`, `FAQ / Download Landing Clicks`.
- **Time Series Chart:** Sessions where `AI Answer Engine Referral Flag = "AI Answer Engine"` by `Session source` (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`).
- **Table:** AI Referral Landing Pages (`Landing page + query string`, `Session source`, `Sessions`, `Engagement rate`, `Audio Engagement Key Events`).
- **Comparison Table:** `Query Intent Cluster` performance (`Branded` vs `Lossless / Zero-Ad Radio` vs `Offline Sleep & Travel` vs `Windows 11 Desktop`) to spot zero-click AEO impressions rising before clicks.

### Page 4 — Mobile-First UX, PWA & Offline Soundscapes
- **Top Scorecards (5):** `Mobile Users`, `Mobile Engagement Rate`, `soundscape_play` (Mobile), `pwa_install_prompt` (Mobile), `desktop_download_click` (Desktop).
- **Side-by-Side Comparison Chart:** `station_play` vs `soundscape_play` split by `Mobile` vs `Desktop`.
- **Horizontal Bar Chart:** Top 8 Offline Soundscapes (`brown-noise`, `pink-noise`, `soft-rain`, `ocean-waves`, `warm-fireplace`, `binaural-40hz`, `cabin-flight`, `mountain-creek`) by `Event count` and `offline_mode`.
- **Funnel / Breakdown Table:** `pwa_install_prompt` grouped by `platform` and `outcome` + `desktop_download_click` grouped by `artifact` (`installer` vs `portable`) and `version`.
- **Social Outbound Table:** `social_profile_click` grouped by `network` (`youtube`, `tiktok`, `linkedin`, `facebook`, `instagram`, `x`, `github`) and `outbound_ez2stay` by `source_surface`.
