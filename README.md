# EZ2Listen — Zero-Ad World Radio & Travel Soundscapes (Free for Everyone)

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Web PWA](https://img.shields.io/badge/Web_PWA-ez2listen.com-0284c7.svg)](https://ez2listen.com)
[![Windows 11](https://img.shields.io/badge/Windows_11-Native_Studio-2563eb.svg)](https://github.com/wilhelm-create/EZ2Listen/releases/latest)

**Lossless FLAC world radio at your desk, focus on the move, and offline sleep soundscapes in any bed or flight.**
100% free, open-source, zero telemetry, zero accounts, and ad-free — live at **[ez2listen.com](https://ez2listen.com)**.

---

## Highlights

- **Lossless FLAC & Non-Profit Public Radio**: Curated, direct-origin zero-ad streams including **Radio Paradise (16-bit FLAC)**, **Mother Earth Radio (Hi-Res FLAC)**, **JB Radio-2 (FLAC & AAC 320k)**, **SomaFM**, **FIP (Radio France)**, **Radio Swiss (Jazz / Classic / Pop)**, **KEXP 90.3 FM Seattle**, **WQXR New York**, **Dublab Los Angeles**, **NTS Radio**, **Nightride FM / Plaza**, plus **Radio Browser (RO & Global)** and **Custom Stream URLs (`.m3u` / `.pls` / Icecast / HLS)**.
- **8 Procedural 0-MB Offline Travel & Sleep Soundscapes (Airplane Mode)**: Synthesized in real time with Web Audio API — works 100% offline on flights, in hostels, hotels, cabins, or deep-work sessions with zero bandwidth:
  - Brown Noise · Pink Noise (Hotel & Light-Sleeper Balance) · Rain on Window · Ocean Waves · Forest Wind · Airplane Cabin Mask · Alpine Creek & Breeze · Cozy Fireplace / Lobby Ambience.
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

- **Zero Telemetry, Zero Tracking, Zero Accounts** — inspect the full source code right here.
- **Direct-Origin Streaming** — audio streams connect directly to broadcasters (`$0` proxy, zero listener IP logging).
- See [SECURITY.md](./SECURITY.md) for our privacy architecture and vulnerability disclosure policy.

---

## Built & Sponsored by EZ2Stay

**EZ2Listen** is built and sponsored by **[EZ2Stay](https://ez2stay.com)** — the free property and guest management platform for hostels, apartments, cabins, hotels, glamping, campsites, guesthouses, and stays worldwide.

Manage an accommodation? Offer free, ad-free travel & sleep audio alongside a smart digital guidebook for your guests on **[ez2stay.com](https://ez2stay.com)**.

---

## License

Copyright 2026 **ECHIPA DE TOCILARI S.R.L.**

Licensed under the **Apache License, Version 2.0** — see [LICENSE](./LICENSE) for full details.
`EZ2Listen` and `EZ2Stay` are trademarks of ECHIPA DE TOCILARI S.R.L. (Section 6 of Apache-2.0 applies).
