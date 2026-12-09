# 03 — Google Business Profile (Service-Area Only — Zero Street Address)

This guide configures the official **EZ2Listen** Google Business Profile (GBP) as a **Service-Area Business (SAB)** with **strictly zero physical street address** published anywhere.

---

## 1. Profile Configuration (Service-Area Business)

| GBP Field | Exact Value | Notes |
| :--- | :--- | :--- |
| **Business Name** | `EZ2Listen` | Matches brand name & Knowledge Graph entity |
| **Primary Category** | `Software company` | Primary entity classification for Web PWA + Windows 11 Desktop Studio |
| **Secondary Category** | `Internet service provider` *(or `Media and information` if available in locale)* | Optional secondary signal for online audio delivery |
| **Physical Location / Street Address** | **DO NOT SHOW / NO STOREFRONT** | Choose *"No — I deliver goods and services to my customers"* and hide any verification-only address from public view |
| **Service Areas** | `Romania`, `European Union`, `United Kingdom`, `United States`, `Worldwide` *(add Romania + top target countries)* | Online global service area |
| **Website** | `https://ez2listen.com` | Canonical HTTPS URL |
| **Contact Email / Support** | `contact@ez2listen.com` | Public contact listed on site & schema |
| **Opening Hours** | `Open 24 hours` (Monday–Sunday) | 24/7 online radio & offline soundscape availability |
| **Legal Operator (Internal Verification Docs)** | `ECHIPA DE TOCILARI S.R.L.` (CUI: `47591744`, Reg. Com.: `J40/2298/2023`) | Use official registration documents if Google requests business verification |
| **Attributes** | `Online service`, `Free of charge`, `Open-source` | Highlight `$0` / zero-ad model |

> **Hard Invariant Reminder:** Never type or paste any street address, block, staircase, or apartment number into public descriptions, Q&As, Google Posts, or review replies.

---

## 2. Ready-to-Paste Business Descriptions (≤ 750 Characters)

### English Description (591 characters — Ready to Paste)
```text
EZ2Listen is a 100% free, zero-ad world radio player and offline travel & sleep soundscape app at ez2listen.com, built by ECHIPA DE TOCILARI S.R.L. and sponsored by EZ2Stay. Stream curated commercial-free stations in lossless FLAC & high-bitrate AAC—including Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, and NTS—plus 8 procedural 0-MB Airplane-Mode soundscapes synthesized via Web Audio API. Includes a 10-band EQ, smooth Sleep Timer, hospitality /embed player, and Windows 11 Native Studio (Apache-2.0 open source).
```

### Romanian Description (594 characters — Ready to Paste, Strict `ș`/`ț`)
```text
EZ2Listen este o aplicație 100% gratuită și fără reclame de radio mondial și peisaje sonore offline pentru somn și călătorii (ez2listen.com), operată de ECHIPA DE TOCILARI S.R.L. și sponsorizată de EZ2Stay. Ascultă posturi fără publicitate în format FLAC Lossless și AAC — Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab și NTS — plus 8 sunete procedurale de 0 MB pentru modul Avion. Include egalizator pe 10 benzi, temporizator de somn, player /embed pentru ospitalitate și Studio nativ Windows 11 (open-source Apache-2.0).
```

---

## 3. Visual Assets Mapping (`marketing/ez2listen-brand-kit/assets/`)

| GBP Slot | File to Upload | Dimensions |
| :--- | :--- | :--- |
| **Logo / Avatar** | `avatar-1080x1080.png` | `1080×1080` |
| **Cover Photo** | `gbp-cover-1200x900.png` | `1200×900` |
| **Google Posts Visual** | `gbp-post-1200x900.png` | `1200×900` |

---

## 4. Services Catalog (Add in GBP → Edit Services)

| Service Title (EN / RO) | Price | Description (Ready to Paste) |
| :--- | :--- | :--- |
| **Zero-Ad Lossless FLAC World Radio** *(Radio Mondial FLAC fără reclame)* | `Free` (`$0`) | Direct-origin streaming from Radio Paradise (FLAC), Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, and Romanian stations with zero commercial breaks. |
| **8 Procedural 0-MB Offline Sleep Soundscapes** *(8 Sunete Offline de 0 MB pentru Somn)* | `Free` (`$0`) | Real-time Web Audio synthesis (Brown Noise, Pink Noise, Airplane Cabin Mask, Alpine Creek & Breeze, Soft Rain, Ocean Waves, Warm Fireplace, 40Hz Binaural Focus) that works in Airplane Mode with zero bandwidth. |
| **Windows 11 Native Desktop Audio Studio** *(Studio Nativ Windows 11 — EZ2Listen.exe)* | `Free` (`$0`) | Open-source (Apache-2.0) Electron + Mica glass desktop studio featuring local StreamProxy, 10-band EQ, 5-minute Live DVR rewind, 30s pre-roll recorder, global hotkeys, and OBS now-playing.txt export. |
| **Hospitality Guest Guidebook `/embed` Player** *(Player `/embed` pentru Ospitalitate)* | `Free` (`$0`) | Royalty-free, iframe-ready lobby & room player (`preset=sleep|chill|jazz|classical|lobby-safe`) built for hotels, hostels, apartments, cabins, and EZ2Stay digital guestbooks. |
| **10-Band Equalizer & Smooth Sleep Timer** *(Egalizator pe 10 Benzi & Temporizator Somn)* | `Free` (`$0`) | Built-in audiophile EQ presets, Smart Loudness, 10-second gentle Sleep Timer fade-out, synced lyrics, 30s previews, and 1080×1080 Share Cards. |

---

## 5. 10 Pre-Seeded Q&As for AEO & Knowledge Graph

Post these 10 Questions & Answers directly in GBP Q&A (using your brand account to answer cleanly in EN + RO):

1. **Q:** Is EZ2Listen completely free and ad-free? / *Este EZ2Listen complet gratuit și fără reclame?*
   **A:** Yes. EZ2Listen is 100% free (`$0`), open-source under the Apache-2.0 license, and plays zero audio ads or pre-roll commercials. It is built by ECHIPA DE TOCILARI S.R.L. and sponsored by EZ2Stay (`https://ez2stay.com`). / *Da. EZ2Listen este 100% gratuit, open-source (Apache-2.0) și nu difuzează reclame audio.*

2. **Q:** Do the sleep soundscapes work offline in Airplane Mode? / *Funcționează sunetele de somn offline în modul Avion?*
   **A:** Yes. All 8 travel and sleep soundscapes (Brown Noise, Pink Noise, Airplane Cabin Mask, Alpine Creek & Breeze, Soft Rain, Ocean Waves, Warm Fireplace, 40Hz Binaural Focus) are synthesized locally in your browser using the Web Audio API with `0 MB` of network download. / *Da. Toate cele 8 peisaje sonore sunt generate local prin Web Audio API, cu 0 MB trafic de date.*

3. **Q:** Which lossless FLAC radio stations are included? / *Ce posturi de radio FLAC Lossless sunt incluse?*
   **A:** EZ2Listen streams verified zero-ad public and listener-supported stations including Radio Paradise (16-bit FLAC), Mother Earth Radio (Hi-Res FLAC), Rondo Classic Klasu Pro (FLAC), JB Radio-2 (FLAC & AAC 320k), SomaFM, FIP, Radio Swiss, KEXP 90.3 FM, WQXR, Dublab, and NTS Radio.

4. **Q:** Does EZ2Listen have a Windows 11 desktop app? / *Există o aplicație desktop pentru Windows 11?*
   **A:** Yes. Download the free Windows 11 Native Studio (`EZ2Listen.exe` installer and portable x64 builds) at `https://ez2listen.com/download` or from `github.com/wilhelm-create/EZ2Listen/releases/latest`.

5. **Q:** Can I install EZ2Listen on iPhone, Android, or macOS? / *Pot instala EZ2Listen pe iPhone, Android sau macOS?*
   **A:** Yes. Visit `https://ez2listen.com` in Safari or Chrome and tap **Add to Home Screen / Install App** to run EZ2Listen as an offline-capable PWA with lock-screen media controls and Sleep Timer.

6. **Q:** Does EZ2Listen track listeners or log IP addresses? / *Monitorizează EZ2Listen ascultătorii sau adresele IP?*
   **A:** No. Audio connects directly from your device to the official broadcaster origin (`$0` proxy, zero listener IP/stream logging). Optional Google Analytics 4 uses Google Consent Mode v2, defaults strictly to `'denied'`, and disables ad-tracking and Google Signals.

7. **Q:** Can hotels, hostels, or apartments embed EZ2Listen for guests? / *Pot hotelurile, hostelurile sau apartamentele să integreze EZ2Listen pentru oaspeți?*
   **A:** Yes. Use our lightweight `/embed` mode (`https://ez2listen.com/embed?preset=lobby-safe&theme=guide2026`) inside digital guest guidebooks or reception tablets—free for every property, including EZ2Stay hosts.

8. **Q:** What audio tools are built into the player? / *Ce instrumente audio sunt incluse în player?*
   **A:** You get a 10-band parametric Equalizer with presets, Smart Loudness, smooth Sleep Timer fade-out, 30-second track previews, synced/plain lyrics, and instant `1080×1080` Now-Playing PNG Share Cards.

9. **Q:** Who operates EZ2Listen? / *Cine operează EZ2Listen?*
   **A:** EZ2Listen is operated online worldwide by **ECHIPA DE TOCILARI S.R.L.** (CUI: `47591744`, Reg. Com.: `J40/2298/2023`), contactable at `contact@ez2listen.com`, and sponsored by **EZ2Stay** (`https://ez2stay.com`).

10. **Q:** Which languages does EZ2Listen support? / *Ce limbi sunt disponibile în EZ2Listen?*
    **A:** The web app and SEO knowledge pages support English (`/`), Romanian (`/ro`), Spanish (`/es`), and German (`/de`), plus thousands of global community radio stations via Radio Browser and custom stream URLs.

---

## 6. First 4 Google Posts (Ready to Paste, EN + RO)

Upload `gbp-post-1200x900.png` with each post and set the CTA button to **Learn more** → `https://ez2listen.com` (or `https://ez2listen.com/download` for Post 3).

### Post 1 — Launch Announcement (Zero-Ad Lossless Radio)
- **EN:** Meet EZ2Listen (`ez2listen.com`) — 100% free, zero-ad world radio in lossless FLAC & 320k AAC. Stream Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, SomaFM, FIP, KEXP, WQXR, and more right in your browser or mobile PWA. No accounts, no commercials, ever.
- **RO:** Descoperă EZ2Listen (`ez2listen.com`) — radio mondial 100% gratuit și fără reclame, în format FLAC Lossless și AAC. Ascultă Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, SomaFM, FIP, KEXP și WQXR direct din browser sau PWA pe mobil. Fără conturi, fără publicitate.

### Post 2 — Offline Airplane-Mode Sleep & Travel Soundscapes
- **EN:** Flying overnight or sleeping in a noisy hotel? Switch EZ2Listen to Airplane Mode and play 8 procedural 0-MB soundscapes synthesized live via Web Audio API: Brown Noise, Pink Noise, Airplane Cabin Mask, Alpine Creek, Soft Rain, Ocean Waves, Warm Fireplace, and 40Hz Focus—complete with a gentle Sleep Timer.
- **RO:** Zbori noaptea sau dormi într-o cameră zgomotoasă? Activează modul Avion și pornește cele 8 sunete procedurale de 0 MB din EZ2Listen: Zgomot Brun, Zgomot Roz, Mască de Cabină Avion, Pârâu Alpin, Ploaie Liniștită, Valuri, Șemineu și Focus 40Hz — cu temporizator de somn integrat.

### Post 3 — Windows 11 Native Studio (`EZ2Listen.exe`)
- **EN:** Prefer a dedicated Windows 11 desktop player? Download EZ2Listen Native Studio (`EZ2Listen.exe`) free & open source (Apache-2.0) at `ez2listen.com/download`. Includes Mica glass UI, 10-band EQ, 5-minute Live DVR rewind, 30s pre-roll clip recorder, global hotkeys, and OBS `now-playing.txt` export.
- **RO:** Preferi o aplicație dedicată pe Windows 11? Descarcă gratuit EZ2Listen Native Studio (`EZ2Listen.exe`, open-source Apache-2.0) de pe `ez2listen.com/download`: interfață Mica, egalizator pe 10 benzi, rewind Live DVR de 5 minute, taste rapide globale și export OBS `now-playing.txt`.

### Post 4 — Hospitality `/embed` & EZ2Stay Partnership
- **EN:** Hosting travelers in a hostel, apartment, cabin, or boutique hotel? Embed EZ2Listen's royalty-free sleep & lobby-safe audio directly inside your digital guestbook (`ez2listen.com/embed?preset=lobby-safe`). Free forever, built & sponsored by EZ2Stay (`ez2stay.com`).
- **RO:** Administrezi un hostel, apartament, cabană sau hotel? Integrează gratuit playerul audio `/embed` fără taxe de licență direct în ghidul digital pentru oaspeți (`ez2listen.com/embed?preset=lobby-safe`). Oferit gratuit de EZ2Listen și sponsorizat de EZ2Stay (`ez2stay.com`).

---

## 7. Review Response Templates

- **5-Star Audiophile / FLAC Praise (EN):**
  > Thank you for listening on EZ2Listen! We curate direct-origin FLAC and public radio streams like Radio Paradise, Rondo Classic Klasu Pro, and KEXP with zero audio ads and a 10-band EQ so music stays pure. Enjoy the stream — and if you ever want a Windows 11 desktop build, grab it free at `ez2listen.com/download`.
- **5-Star Sleep & Travel Review (RO):**
  > Mulțumim mult pentru recenzie! Ne bucurăm că peisajele sonore offline de 0 MB și temporizatorul de somn te-au ajutat în călătorie. Toate funcțiile rămân 100% gratuite și fără reclame pe `ez2listen.com`. Drum bun și audiție plăcută!
- **Hospitality Host Using `/embed` (EN):**
  > Thrilled to hear your guests love the `/embed` sleep & lobby presets! Hospitality integration is 100% free and royalty-safe via `ez2listen.com/embed` and our sponsor `ez2stay.com`. Reach us anytime at `contact@ez2listen.com` if you need custom preset tips.
- **Station Request or Bug Report (EN + RO):**
  > Thank you for the feedback! Since EZ2Listen is open-source (Apache-2.0) on `github.com/wilhelm-create/EZ2Listen`, you can share the station URL or issue details at `contact@ez2listen.com` and our team at ECHIPA DE TOCILARI S.R.L. will review it promptly. / *Mulțumim pentru sesizare! Scrie-ne la `contact@ez2listen.com` sau deschide un issue pe GitHub pentru a verifica rapid situația.*
