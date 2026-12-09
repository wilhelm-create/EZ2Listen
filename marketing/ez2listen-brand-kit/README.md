# EZ2Listen Brand Kit

Official visual assets for **EZ2Listen** (`https://ez2listen.com` • `@ez2listen`), rendered in the **Apple Pastel & Midnight Liquid-Glass** design system:

- **Palette:** Sky Blue `#3b6df6`, Indigo `#4f46e5`, Lavender `#8b5cf6`, Rose `#ec4899`, Midnight Canvas `#0b1020` (strictly zero green).
- **Core Copy:** `"Zero-Ad World Radio & Offline Sleep Soundscapes"` • `"Lossless FLAC • 0-MB Airplane Mode • Free & Open-Source"`.
- **Generator:** [`scripts/generate-brand-kit.mjs`](../../scripts/generate-brand-kit.mjs) (Playwright Chromium / Edge / Chrome headless renderer with PNG `IHDR` dimension verification).

## Regenerate & Verify

```bash
node scripts/generate-brand-kit.mjs
```

All PNGs are written to `marketing/ez2listen-brand-kit/assets/` and automatically verified via PNG `IHDR` header bytes (`16..24`) for exact width and height.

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
