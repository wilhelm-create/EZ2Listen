# EZ2Listen Brand Kit

Official visual assets for **EZ2Listen** (`https://ez2listen.com` • `@ez2listen`), rendered in the **Nano Banana 3 + Diaphanous Acoustic Glass** design system across dual themes:

- **Themes:**
  - **Dawn Opal (Light Mode):** `#f6f8fd` / `#eef2ff` frosted canvas with Celeste Mist `#7dd3fc`, Periwinkle Iris `#818cf8`, Sapphire Accent `#3b6df6`, Orchid Veil `#c084fc`, and Petal Blush `#f472b6`.
  - **Nocturnal Aurora (Dark Mode):** Midnight Canvas `#0b1020` with Astral Sky `#38bdf8`, Electric Indigo `#6366f1`, Amethyst Silk `#a855f7`, and Rose Nebula `#ec4899`.
  - **Strict Color Rule:** Strictly **zero green** (no green, emerald, lime, teal, or mint hues anywhere).
- **Full Guidelines:** See [`docs/BRANDING.md`](../../docs/BRANDING.md) for exact OKLCH/HEX tokens, glassmorphism elevations, SVG sources, and wordmark rules.
- **Core Copy:** `"Zero-Ad World Radio & Offline Sleep Soundscapes"` • `"Lossless FLAC • 0-MB Airplane Mode • Free & Open-Source"`.
- **Generator:** [`scripts/generate-brand-kit.mjs`](../../scripts/generate-brand-kit.mjs) (Playwright Chromium / Edge / Chrome headless renderer with PNG `IHDR` dimension verification).

## Nano Banana 3 Master Assets (`nanobanana3/`)

| File | Description |
| :--- | :--- |
| `nanobanana3/logo-light-1024.png` | Master 1024 px **Dawn Opal** (Light) Diaphanous Acoustic Glass squircle mark |
| `nanobanana3/logo-dark-1024.png` | Master 1024 px **Nocturnal Aurora** (Dark) Diaphanous Acoustic Glass squircle mark |
| `nanobanana3/backdrop-light.png` | Master **Dawn Opal** (Light) refractive pastel aura backdrop |
| `nanobanana3/backdrop-dark.png` | Master **Nocturnal Aurora** (Dark) refractive midnight aura backdrop |

## Regenerate & Verify

```bash
node scripts/generate-brand-kit.mjs
```

All marketing PNGs are written to `marketing/ez2listen-brand-kit/assets/` and automatically verified via PNG `IHDR` header bytes (`16..24`) for exact width and height. Running `node scripts/generate-brand-kit.mjs` also updates the Web PWA icons (`apps/web/public/icons/`) and Windows 11 Desktop icons (`apps/desktop/build/`).

## Asset Index & Platform Mapping

| # | File | Exact Dimensions | Aspect Ratio | Safe Zone & Crop Notes | Platform Upload Mapping |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `assets/avatar-1080x1080.png` | `1080 × 1080` | `1:1` | Core icon + wordmark centered inside inner circular safe zone (~75% diameter) for circle avatar crops. | YouTube, TikTok, Instagram, Facebook, LinkedIn, X (`@ez2listen`), Google Business Profile logo |
| 2 | `assets/youtube-banner-2560x1440.png` | `2560 × 1440` | `16:9` | All logo, handle, tagline, and pills strictly inside the centered **`1546 × 423`** all-device safe zone; outer bleed fills desktop & TV screens. | YouTube Studio → Customization → Branding → Banner image (`@ez2listen`) |
| 3 | `assets/facebook-cover-851x315.png` | `851 × 315` | `~2.7:1` | Frosted Liquid-Glass card padded `24px × 36px` inside cover bounds for clean desktop/mobile rendering. | Facebook Page (`facebook.com/ez2listen`) Cover Photo |
| 4 | `assets/linkedin-banner-1128x191.png` | `1128 × 191` | `~5.9:1` | `210px` left clearance keeps LinkedIn's bottom-left company logo overlay clear of text and icon. | LinkedIn Company Page (`linkedin.com/company/ez2listen`) Cover Image |
| 5 | `assets/x-header-1500x500.png` | `1500 × 500` | `3:1` | `220px` left / `58px` bottom clearance protects against X profile avatar overlap at bottom-left. | X (`x.com/ez2listen`) Profile Header |
| 6 | `assets/gbp-cover-1200x900.png` | `1200 × 900` | `4:3` | Full-card brand overview (`64px` outer padding) with station & offline soundscape highlights. | Google Business Profile Cover Photo (Service-Area listing, no street address) |
| 7 | `assets/gbp-post-1200x900.png` | `1200 × 900` | `4:3` | Split Liquid-Glass promo card showcasing 0-MB Airplane Mode soundscapes (`Pink Noise`, `Midnight Rain`, `Deep Space`, `Ocean Waves`). | Google Business Profile Updates / Offers & social launch cards |
| 8 | `assets/og-default-1200x630.png` | `1200 × 630` | `1.91:1` | High-contrast landscape preview card (`48px × 56px` margin) for link unfurls across chat & social feeds. | Default OpenGraph / Link Preview / Marketing Decks (`ez2listen.com`) |
| 9 | `assets/tiktok-reels-cover-1080x1920.png` | `1080 × 1920` | `9:16` | Safe margins (`top 250px`, `bottom 390px`, `right 150px`, `left 72px`) keep all text clear of TikTok/Reels/Shorts UI overlays. | TikTok (`@ez2listen`), Instagram Reels, YouTube Shorts cover frames |
| 10 | `assets/yt-thumbnail-trailer-1280x720.png` | `1280 × 720` | `16:9` | High-impact 60s trailer thumbnail; bottom-right corner cleared (`44px` bottom margin on right card) for YouTube duration badge. | YouTube Official Trailer video custom thumbnail |
| 11 | `assets/avatar-light-1080x1080.png` | `1080 × 1080` | `1:1` | Dawn Opal (Light) avatar mark + wordmark centered inside inner circular safe zone (~75% diameter) for light-surface profiles. | Light-theme social avatars, app store / directory listings, light press kits |
| 12 | `assets/og-light-1200x630.png` | `1200 × 630` | `1.91:1` | Dawn Opal (Light) OpenGraph landscape card (`48px × 56px` margin) for light-mode link previews and editorial embeds. | Light-mode OpenGraph / Editorial Link Previews / Press Decks |
| 13 | `assets/brand-sheet-dark-light-1920x1080.png` | `1920 × 1080` | `16:9` | Side-by-side **Nocturnal Aurora (Dark)** & **Dawn Opal (Light)** showcase sheet comparing marks, gradients, and glass elevations. | Brand Press Kit, Design Reviews, Partner & Launch Presentations |
