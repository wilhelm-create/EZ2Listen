import { NextResponse } from 'next/server';
import {
  SOUNDSCAPE_CONFIGS,
  getAudiophilePublicStations,
  getRadioParadiseStations,
  getWorldExpandedStations,
} from '@ez2listen/core';
import {
  LOCALES,
  LOCALE_META,
  SITE_BASE_URL,
  absoluteSiteUrl,
  type SitePagePath,
} from '../../lib/i18n/locales';
import { EZ2LISTEN_BRAND, getOfficialSocialProfiles } from '../../lib/seo/brand';

const FLAC_STATIONS_SECTION = [
  '## Verified Lossless FLAC & Flagship Zero-Ad Streams (131+ Curated Stations)',
  ...getRadioParadiseStations().map(
    (station) =>
      `- ${station.name} (${station.brandName}): ${station.description} [FLAC Lossless + AAC 320k]`,
  ),
  ...getAudiophilePublicStations().map(
    (station) => `- ${station.name} (${station.brandName}): ${station.description}`,
  ),
  ...getWorldExpandedStations()
    .filter((station) => station.providerId === 'flacradio')
    .map(
      (station) =>
        `- ${station.name} (${station.brandName}): ${station.description} [FLAC Lossless]`,
    ),
  '- France Musique (Radio France): 10 public-service classical, baroque, piano zen, opera, jazz, and Ocora world channels with zero commercials.',
  '- Concertzender NL: 9 Dutch specialty public streams spanning Baroque, Bach, Early Music, Jazz, World, and Balkan/Folk.',
  '- World Public & Community Radio: WFMU, KCRW, WWOZ, WBGO, Jazz24, KUTX, All Classical, YourClassical MPR, Venice Classic, ByteFM, Radio Meuh, Ambient Sleeping Pill, and more — 0% ads.',
  '- SomaFM: 35+ commercial-free underground, ambient, chill, and electronic channels from San Francisco.',
  '- FIP & Mouv’ (Radio France): Curated public-service music channels with zero commercials.',
  '- Radio Swiss (Jazz, Classic, Pop): Pure Swiss public music broadcasts with zero ads and zero presenters.',
  '- NTS Radio: Global underground radio with 2 live channels and all 16 themed 24/7 infinite mixtapes.',
  '- Nightride FM & Nightwave Plaza: 320 kbps Synthwave, Chillsynth, Vaporwave, and Lo-Fi with zero ads.',
  '- Romanian Public & Cultural Directory: Community-verified Radio Browser discovery including local cultural broadcasts.',
].join('\n');

const SOUNDSCAPES_SECTION = [
  `## ${SOUNDSCAPE_CONFIGS.length} Procedural Offline Soundscapes & 0-MB Generative Music (0 MB, Airplane-Mode Ready)`,
  `All ${SOUNDSCAPE_CONFIGS.length} soundscapes and 0-MB generative music beds are synthesized in real time via the Web Audio API with zero network bandwidth, zero royalties, and full lobby-safe clearance:`,
  ...SOUNDSCAPE_CONFIGS.map(
    (soundscape, index) =>
      `${index + 1}. ${soundscape.name} (id: soundscape:${soundscape.id}) — ${soundscape.description}`,
  ),
].join('\n');

const CANONICAL_ROUTES_SECTION = [
  '## Canonical Multilingual Routes (en, ro, es, de)',
  ...LOCALES.flatMap((loc) => {
    const meta = LOCALE_META[loc];
    const paths: readonly SitePagePath[] = ['', '/download', '/privacy'];
    return paths.map(
      (pagePath) =>
        `- [${meta.code}] ${meta.nativeName} (${pagePath || '/'}): ${absoluteSiteUrl(loc, pagePath)}`,
    );
  }),
].join('\n');

const SOCIAL_SECTION = [
  '## Official Brand Profiles (@ez2listen)',
  ...getOfficialSocialProfiles().map(
    (profile) => `- ${profile.label} (${profile.handle}): ${profile.url}`,
  ),
].join('\n');

const LLMS_FULL_TXT = `# EZ2Listen — Complete Technical & Brand Knowledge Base

> Canonical Domain: ${SITE_BASE_URL}
> Summary: ${EZ2LISTEN_BRAND.name} (${EZ2LISTEN_BRAND.handle}) is a 100% free, open-source (Apache-2.0), zero-ad world radio player, lossless FLAC streaming platform, offline Airplane-Mode procedural soundscape synthesizer, and native Windows 11 desktop studio.
> Concise Index: ${SITE_BASE_URL}/llms.txt

## Operator & Legal Entity
- Brand Name: ${EZ2LISTEN_BRAND.name}
- Official Handle: ${EZ2LISTEN_BRAND.handle}
- Legal Entity: ${EZ2LISTEN_BRAND.legalName}
- Tax ID (CUI): ${EZ2LISTEN_BRAND.taxId}
- Trade Register (Reg. Com.): ${EZ2LISTEN_BRAND.tradeRegister}
- Service Area: Worldwide (Online Audio & Software Platform)
- Official Email & Directory Removal Requests: ${EZ2LISTEN_BRAND.email}
- Open Source Repository (Apache-2.0): ${EZ2LISTEN_BRAND.githubUrl}
- Built & Sponsored by: ${EZ2LISTEN_BRAND.sponsorName} (${EZ2LISTEN_BRAND.sponsorUrl}) — free property & guest platform for hostels, apartments, cabins, hotels, glamping & stays worldwide.

${FLAC_STATIONS_SECTION}

${SOUNDSCAPES_SECTION}

## Web PWA & Mobile-First Player Features
- Installable Progressive Web App (PWA) on iOS (Safari Add to Home Screen), Android, macOS, and Windows.
- Hardware & Lock-Screen MediaSession controls (play, pause, next station, track artwork).
- 10-band Web Audio equalizer with 10 built-in audiophile presets (Flat, Vocal Clarity, Warm Bass, Late Night, Jazz Club, Classical Hall, Electronic, Rock Punch, Podcast & Voice, Audiophile V-Shape).
- Smooth 10-second Sleep Timer fade-out for dorms, flights, and hotel rooms.
- Direct origin audio streaming with zero audio re-streaming and optional 16 KB ICY burst metadata discovery.
- Independent Radio + Ambience Overlay: blend procedural rain, vinyl crackle, café murmur, 40Hz focus, or generative ambient pads underneath any live radio stream.
- Integrated Focus Pomodoro Audio Timer: Classic 25/5, Deep Work 50/10, Sprint 15/3, and custom 1–180m focus intervals with automatic 40Hz Binaural + Soft Rain focus overlay layering, break easing, and 2.5s offline Web Audio Tibetan singing bowl chimes.
- Bedside OLED Night Clock Mode: True-black (#000000) OLED-friendly nightstand clock with selectable ultra-dim Warm Amber (#f59e0b), Deep Red (#ef4444), and Dim White (#cbd5e1) typography, 25%–100% brightness dimmer, 24h/12h digital clock toggle, gentle 60s anti-burn-in pixel drift (disabled under prefers-reduced-motion), Screen Wake Lock API support, live sleep countdown & wake alarm badges, station/soundscape/overlay status, and single-tap +15m sleep, Play/Pause, Theme, and Exit controls.
- Sunrise Fade-In Wake-Up Radio Alarm: Local-first browser/PWA wake-up radio alarm featuring HH:MM target time, weekday repeat filters, live zero-ad station or 0-MB soundscape selection, selectable sunrise volume fade-in durations (1, 2, 3, 5, or 10 minutes), mandatory 0-MB offline procedural fallback if Wi-Fi drops or a stream fails overnight, prominent PWA keep-open guidance, +10m Snooze, and I'm Awake dismiss.
- Circadian Auto-Mood Daily Audio Schedule: Local-first 24-hour daily audio scheduler with 4 customizable blocks (Morning 06:00–10:00, Focus/Daytime 10:00–18:00, Evening 18:00–22:00, and Night 22:00–06:00 overnight wrap), per-slot station and procedural ambience overlay configuration, visual 24h timeline bar, smooth equal-power crossfades, and smart manual-override suppression that pauses auto-switching until the next slot boundary.
- Teleport Radio Roulette & Analog Tuner Sound: Mood-aware station roulette across strictly verified zero-ad, curated, and lossless FLAC stations (Any / Surprise, Late Night, Morning Coffee, Deep Focus, Roadtrip, Lossless Surprise / Audiophile FLAC) with 12-station repeat-avoidance history and a toggleable 220ms offline Web Audio retro FM/SW analog tuner static + detent click burst.
- Interactive Day/Night World Radio Map (Local Time): Pure inline SVG equirectangular world map powered by local solar astronomy math (solar declination, equation of time, subsolar point, and live day/night terminator polygon) with 22 global hubs (Tokyo, Seoul, Sydney, Mumbai, Dubai, Bucharest, Athens, Berlin, Paris, London, Reykjavik, Cairo, Lagos, Nairobi, São Paulo, Buenos Aires, New York, Chicago, Mexico City, Seattle, Los Angeles, Honolulu), live HH:MM local clocks, UTC time-scrub preview, region filters, one-tap station playback, and country directory filtering — zero external map tiles or tracking calls.
- Opt-In Live Weather Adaptive Soundscape: Strictly opt-in Weather Sync toggle in the Radio + Ambience overlay bar (never fetches weather unless explicitly enabled) backed by /api/weather and privacy-safe Open-Meteo (zero API key, zero cookies, 15-minute coarse-cell cache). Coordinates from optional browser geolocation are rounded to 1 decimal place (~11.1 km precision) or fall back to the active country capital, mapping WMO weather codes, temperature (including cold nights < 8°C -> warm-fireplace), and day/night state into balanced 0-MB procedural soundscape layers with graceful offline and network-failure degradation.
- Local-First Listening Passport & 1080x1080 Share Card: 100% browser-local listening statistics tracking total listening minutes, unique countries visited, ad-free hours & tracks enjoyed, current listening streak, and estimated mobile data saved via 0-MB procedural soundscapes (zero network telemetry, inline reset/privacy controls), paired with a live-rendered downloadable 1080x1080 Canvas PNG share card, native Web Share / clipboard summary, country explorer, achievement badges, and optional opt-in friend duel links (?passport_challenge=).
- Live Now-Playing Track Previews on Station Cards: Batched, deduplicated, TTL-cached (45s), visibility-aware (document.visibilityState === 'visible') live Artist — Title track preview pills on station cards in Favorites, Featured Live, and Directory views for fast-metadata stations (Radio Paradise, SomaFM, FIP, France Musique, Radio Swiss, NTS), with offline awareness and zero ad-break leaks.
- Custom stream URLs & M3U/OPML playlist import/export stored locally in the browser, plus live Archive.org Creative Commons (CC0/CC-BY) offline pack discovery.
- Local-first favorites and liked songs exportable as CSV, M3U8, JSON, or TXT, plus optional opt-in Google Drive appdata sync (ez2listen-profile-v1.json).
- Recently Played Listening Timeline: Local-first 100-track listening history with search filtering, relative timestamps, one-tap like rescue, replay station, CSV/M3U8 export, and optional Google Drive sync.
- Open Track In Music Services & M3U8/CSV Export: One-tap URL-encoded track links from Liked Songs, Recently Played, and Share Cards to Spotify, Apple Music, YouTube Music, Bandcamp, and Discogs, paired with RFC-4180 formula-injection-safe CSV spreadsheet export and #EXTM3U / M3U8 playlist export.
- Per-Station Gain Memory & Smooth Station Crossfade: Per-station loudness trim (-12 dB to +6 dB, 0.5 dB steps) stored in a bounded 200-station local LRU memory map, paired with smooth equal-power station-switch crossfades (0s, 1.5s, 3s, 5s).
- Audiophile Headphone Crossfeed & Warmth DSP: Pure Web Audio Bauer/Meier headphone crossfeed with Off, Natural (250 µs, 700 Hz LPF), and Studio (180 µs, 950 Hz LPF) presets using RMS zero-clipping gain normalization, paired with 2x oversampled Analog Warmth DSP (Off, Tube Warmth, Tape Air) and subtle low/high harmonic shelving EQ with bit-transparent bypass and automatic CORS-safe fallback on non-CORS streams.
- Ctrl+K / Cmd+K Command Palette, Document Picture-in-Picture Mini-Player & Adaptive Glass Tint: Global Ctrl+K / Cmd+K keyboard shortcut and mobile-first bottom-sheet command palette for instant search across curated stations (with FLAC indicators), countries, genres, 0-MB procedural soundscapes, curated mix recipes, and quick commands (sleep 30, sleep off, pomodoro, bedside, teleport, passport, worldmap, alarm, pip, flac, +rain, +vinyl, +40hz, play/pause, like). Progressive enhancement via window.documentPictureInPicture opens a synced floating glass mini-player (station artwork, live track, Play/Pause, Teleport, Like, Return to Tab) with a graceful fallback notice on unsupported browsers. Lightweight offscreen Canvas dominant-color sampling (with CORS-safe fallback to station accents) subtly tints glass CSS custom properties while enforcing WCAG 2.1 >= 4.5:1 contrast in both light and dark themes and respecting prefers-reduced-transparency and prefers-reduced-motion.

## Windows 11 Native Desktop Studio (EZ2Listen.exe v1.2.0)
- Winget Package: winget install EchipaDeTocilari.EZ2Listen
- Installer (x64): https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.2.0-x64.exe
- Portable Build (x64): https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.2.0-x64.exe
- Checksums: https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/SHA256SUMS.txt
- Protocol Deep-Link for Reception PCs: ez2listen://lobby?stay=<property>
- Architecture highlights: Windows 11 Mica UI, local 127.0.0.1 StreamProxy, Hi-Res FLAC & World Directory, universal 10-band parametric EQ, 5-minute Live DVR rewind buffer, 30-second pre-roll clip recorder, System Tray + global hotkeys (Ctrl+Alt+L), localhost OBS Browser Source overlay (/obs-overlay), and now-playing.txt export.

## Canonical Deep-Links & Programmatic SEO Guides
- Direct Station Deep-Link: ${SITE_BASE_URL}/?station=radioparadise:main (supports slug or station ID)
- Multi-Layer Soundscape Mix Deep-Link (up to 4 procedural layers): ${SITE_BASE_URL}/?mix=brown-noise:80,soft-rain:45
- Curated Mix Recipes & Radio+Ambience Overlay Deep-Links: ${SITE_BASE_URL}/?recipe=night-train-to-vienna and ${SITE_BASE_URL}/?station=fip:live&overlay=cozy-bistro:65,soft-rain:55 (also supports ?station=<slug>&mix=<layer:gain,...>&recipe=<id>)
- Built-in Offline Mix Recipes: Hostel Dorm Shield (brown-noise:80,pink-noise:45), Red-Eye Flight Cabin (cabin-flight:85,brown-noise:40), Rainy Cabin Fireplace (soft-rain:75,warm-fireplace:55,mountain-creek:25), 40Hz Deep Coding (binaural-40hz:65,pink-noise:35)
- Locked Commercial Lobby-Safe Mode: ${SITE_BASE_URL}/?preset=lobby-safe and ${SITE_BASE_URL}/embed?preset=lobby-safe
- Pre-Flight PWA Install Trigger: ${SITE_BASE_URL}/?install=1
- Pomodoro Focus Radio Deep-Link: ${SITE_BASE_URL}/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40 (also supports 50-10, 15-3, and custom focus-break durations)
- Bedside OLED Night Clock Mode Deep-Link: ${SITE_BASE_URL}/?bedside=1
- Sunrise Fade-In Wake-Up Radio Alarm Deep-Link: ${SITE_BASE_URL}/?alarm=1 (or ${SITE_BASE_URL}/?alarm=07:30 to prefill and enable)
- Circadian Auto-Mood Daily Audio Schedule Deep-Link: ${SITE_BASE_URL}/?circadian=1 (also supports ?circadian=auto and ?circadian=on)
- Teleport Radio Roulette Deep-Links: ${SITE_BASE_URL}/?teleport=1 (also supports ?teleport=late-night, ?teleport=lossless-surprise, and ?tuner=0|1)
- Interactive Day/Night World Radio Map Deep-Links: ${SITE_BASE_URL}/?worldmap=1 (also supports ?worldmap=<hubId> such as ?worldmap=tokyo, ?worldmap=paris, ?worldmap=seattle, ?worldmap=bucharest)
- Listening Passport Challenge Deep-Link: ${SITE_BASE_URL}/?passport_challenge=<token>
- Programmatic Guides: /lobby-music-no-fees, /obs-stream-radio, /airplane-mode-sleep-sounds, /pomodoro-focus-radio, /focus-pomodoro-radio, /world-radio-map, /radio/[country], /genre/[slug], /soundscapes/[slug]

## Hospitality & Guest Guidebook Embed (/embed)
- Lightweight iframe player at ${SITE_BASE_URL}/embed (marked noindex for search engines).
- Supported query parameters:
  - preset: sleep | chill | jazz | classical | lobby-safe
  - theme: guide2026 | dark | light
  - lang: en | ro | es | de
  - compact: 1 | 0
  - stay: optional sanitized property welcome name for guest guidebooks (including ez2stay.com).
- Note: preset=lobby-safe restricts playback strictly to the ${SOUNDSCAPE_CONFIGS.length} royalty-free procedural soundscapes and 0-MB generative music beds safe for commercial lobbies and receptions.

## Privacy, Security & Optional Consent Mode v2 Telemetry
- Zero mandatory accounts, zero paywalls, zero audio commercials, and zero behavioral ad-tracking.
- Optional opt-in Google Analytics 4 uses Google Consent Mode v2 with all consent signals defaulting to denied (analytics_storage: denied, ad_storage: denied, ad_user_data: denied, ad_personalization: denied).
- No listener IP addresses or private listening histories are logged or sold.

${SOCIAL_SECTION}

${CANONICAL_ROUTES_SECTION}
`;

export function GET(): NextResponse {
  return new NextResponse(LLMS_FULL_TXT, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
