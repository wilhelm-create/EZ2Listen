# EZ2Listen — Zero-Ad World Radio & Travel Soundscapes (Free for Everyone)

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Web PWA](https://img.shields.io/badge/Web_PWA-ez2listen.com-0284c7.svg)](https://ez2listen.com)
[![Windows 11](https://img.shields.io/badge/Windows_11-Native_Studio-2563eb.svg)](https://github.com/wilhelm-create/EZ2Listen/releases/latest)

**Lossless FLAC world radio at your desk, focus on the move, and offline sleep soundscapes in any bed or flight.**
100% free, open-source, privacy-first (zero ad-tracking), zero accounts, and ad-free — live at **[ez2listen.com](https://ez2listen.com)**.

---

## Highlights

- **Lossless FLAC & Non-Profit Public Radio**: Curated, direct-origin zero-ad streams including **Radio Paradise (16-bit FLAC)**, **Radio Calico (24-bit/48kHz FLAC)**, **Naim Radio & Naim Jazz (FLAC & AAC 320k)**, **JB Radio-2 (FLAC)**, **Rondo Classic Klasu Pro (FLAC)**, **Radio BluesFlac (FLAC)**, **Intense Radio (FLAC & MP3 256k)**, **Sveriges Radio P2 (FLAC)**, **SomaFM**, **FIP & Mouv’ / France Musique (Radio France)**, **Radio Swiss (Jazz / Classic / Pop)**, **FluxFM (17 × 320k streams)**, **Concertzender NL**, **KEXP 90.3 FM Seattle**, **WQXR New York**, **WFMU / KCRW / WWOZ / WBGO / Jazz24 / KUTX**, **NRK / DR / ČRo / ORF / RAI / RNE / ABC / CBC / SRR**, **Dublab Los Angeles**, **NTS Radio + 16 Infinite Mixtapes**, **Nightride FM / Plaza**, plus **Radio Browser (RO & Global)** and **Custom Stream URLs & M3U/OPML Playlist Import/Export**.
- **21 Procedural 0-MB Generative Music & Offline Soundscapes (Airplane Mode & Lobby-Safe)**: Synthesized in real time with Web Audio API — works 100% offline with zero bandwidth and can also be layered as a **Radio + Ambience Overlay** (`+ Rain`, `+ Vinyl`, `+ Café`, `+ 40Hz`, `+ Eno Pad`) over any live station:
  - **4 Generative 0-MB Music Engines**: Generative Ambient Drift · Generative Lo-Fi Rhodes · Deep Space Harmonic Bed · Tibetan Singing Bowls.
  - **17 Environmental, Travel, Noise & Focus Layers**: Brown Noise · Pink Noise · White Noise · Green Noise · Soft Rain · Rain on Tent / Cabin Roof · Distant Thunderstorm · Ocean Waves · Alpine Creek & Breeze · Summer Night Crickets · Warm Fireplace · Cozy Café / Bistro · Night Train / Sleeper Rail · Airplane Cabin Mask · Warm Vinyl Crackle · 40Hz Binaural Focus · 4Hz Theta Sleep Waves.
- **27 Curated Offline Music Packs + Live Archive.org CC Search**: 22 Archive.org packs (17 commercial/lobby-safe `CC0`/`PDM`/`CC-BY` + 5 personal `CC BY-NC` packs, plus live `searchArchiveCcPacks` discovery) and 5 Radio Paradise 30-min AAC 320k offline blocks (`Main`, `Mellow`, `Rock`, `Global`, `Beyond`).
- **Audiophile DSP & Listening Tools**:
  - **10-Band Parametric Equalizer** with built-in presets & Smart Loudness.
  - **Sleep Timer** with smooth audio fade-out on Web (mobile & desktop) and Windows 11.
  - **30-Second Track Previews & Synced/Plain Lyrics** (via Apple Music preview lookup & LRCLIB).
  - **1080×1080 Share Cards**: Instant Canvas PNG now-playing cards for social sharing.
- **Hospitality `/embed` Mode**: Lightweight, iframe-ready embed player (`https://ez2listen.com/embed?preset=sleep|chill|jazz|classical|lobby-safe&theme=guide2026&stay=<Property>`) for digital guest guidebooks and reception lobbies.
- **Windows 11 Native Studio (`EZ2Listen.exe`)**: Electron + Mica glass shell with system tray, global hotkeys, Windows SMTC media controls, Mini-Player (`380×136`), Ambient Fullscreen (`F11`), 30-second pre-roll clip recorder, OBS `now-playing.txt` export, and Stream Continuity & Break Music Bridge for community streams.

---

## Architecture (Monorepo)

| Workspace | Stack | Purpose |
| :--- | :--- | :--- |
| `packages/core` | TypeScript (strict, zero `any`) | Shared station catalogs, providers, Web Audio procedural soundscape generator, track parser, lyrics/artwork enricher, share card renderer, and export helpers. |
| `apps/web` | Next.js 15 + React 19 + Tailwind CSS | Public PWA at `ez2listen.com`, offline Service Worker, iOS/Android/Desktop installable app, `/embed` hospitality widget, and `/download` hub. |
| `apps/desktop` | Electron 35 + electron-vite + React 19 | Windows 11 Native Studio (`EZ2Listen-Setup-*-x64.exe` & `EZ2Listen-Portable-*-x64.exe`). |

---

## Local Development

```bash
# Install workspace dependencies
npm ci

# Run strict TypeScript typecheck across all workspaces
npm run typecheck

# Run unit tests across all workspaces
npm test

# Start the Web PWA locally
npm run dev --workspace=apps/web

# Start the Windows 11 Desktop Studio locally
npm run dev --workspace=apps/desktop

# Build Windows x64 Installer & Portable .exe
npm run build:win
```

---

## Privacy & Open-Source Auditability

- **Optional Opt-In Analytics (Google Consent Mode v2)** — by default, all analytics and ad storage states (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`) default strictly to `denied`. When `NEXT_PUBLIC_GA_MEASUREMENT_ID` is unset, zero analytics scripts or network requests load. When configured, optional privacy-first GA4 runs **only after explicit opt-in**, with `anonymize_ip: true`, `allow_google_signals: false`, `allow_ad_personalization_signals: false`, zero ad-tracking, and one-click revocation in the footer.
- **Zero Accounts & Direct-Origin Streaming** — audio streams connect directly to broadcasters (`$0` proxy, zero listener IP or stream logging).
- See [SECURITY.md](./SECURITY.md) and [`https://ez2listen.com/privacy`](https://ez2listen.com/privacy) for our privacy architecture and vulnerability disclosure policy.

---

## Online Presence & Community

Follow **EZ2Listen** (`@ez2listen`) across official channels or inspect our search, analytics, and social rollout playbooks in [`docs/online-presence/`](./docs/online-presence/00-master-checklist.md):

- **Web & AI Discovery:** [`ez2listen.com`](https://ez2listen.com) · [`/llms.txt`](https://ez2listen.com/llms.txt) · [`/llms-full.txt`](https://ez2listen.com/llms-full.txt) · [`/sitemap.xml`](https://ez2listen.com/sitemap.xml)
- **Official `@ez2listen` Profiles:** [YouTube](https://www.youtube.com/@ez2listen_app) · [TikTok](https://www.tiktok.com/@ez2listen) · [Instagram](https://www.instagram.com/ez2listen) · [Facebook](https://www.facebook.com/ez2listen) · [LinkedIn](https://www.linkedin.com/company/ez2listen) · [X](https://x.com/ez2listen)
- **Playbooks (`docs/online-presence/`):**
  - [00 — Master Checklist & Entity Blueprint](./docs/online-presence/00-master-checklist.md)
  - [01 — Google Search Console, Bing & IndexNow](./docs/online-presence/01-google-search-console-and-bing.md)
  - [02 — Privacy-First GA4 & Looker Studio](./docs/online-presence/02-ga4-and-looker-studio.md)
  - [03 — Google Business Profile (Service-Area)](./docs/online-presence/03-google-business-profile.md)
  - [04 — YouTube & YouTube Studio (`@ez2listen`)](./docs/online-presence/04-youtube-and-youtube-studio.md)
  - [05 — Facebook, TikTok, LinkedIn, Instagram & X](./docs/online-presence/05-facebook-tiktok-linkedin-social.md)

---

## Built & Sponsored by EZ2Stay

**EZ2Listen** is built and sponsored by **[EZ2Stay](https://ez2stay.com)** — the free property and guest management platform for hostels, apartments, cabins, hotels, glamping, campsites, guesthouses, and stays worldwide.

Manage an accommodation? Offer free, ad-free travel & sleep audio alongside a smart digital guidebook for your guests on **[ez2stay.com](https://ez2stay.com)**.

---

## License

Copyright 2026 **ECHIPA DE TOCILARI S.R.L.**

Licensed under the **Apache License, Version 2.0** — see [LICENSE](./LICENSE) for full details.
`EZ2Listen` and `EZ2Stay` are trademarks of ECHIPA DE TOCILARI S.R.L. (Section 6 of Apache-2.0 applies).
