import { NextResponse } from 'next/server';
import { LOCALE_META, LOCALES, publicPath } from '../../lib/i18n/locales';
import { EZ2LISTEN_BRAND, getOfficialSocialProfiles } from '../../lib/seo/brand';

const AVAILABLE_LANGUAGES_SECTION = [
  '## Available Languages',
  ...LOCALES.map((loc) => {
    const meta = LOCALE_META[loc];
    const path = publicPath(loc, '');
    const url = path === '/' ? `${EZ2LISTEN_BRAND.url}/` : `${EZ2LISTEN_BRAND.url}${path}`;
    return `- ${meta.nativeName} (${meta.code}): ${url}`;
  }),
].join('\n');

const OFFICIAL_SOCIAL_SECTION = [
  '## Official Profiles & Community',
  ...getOfficialSocialProfiles().map(
    (profile) => `- ${profile.label} (${profile.handle}): ${profile.url}`,
  ),
].join('\n');

const LLMS_TXT = `# EZ2Listen (ez2listen.com)

> Zero-Ad World Radio & Travel Soundscapes — Free for Everyone. Lossless FLAC world radio, focus streams, offline Airplane Mode sleep soundscapes, and native Windows 11 desktop studio. 100% free, open-source (Apache-2.0) & ad-free.

## Extended AI Reference
- Full Knowledge Base: https://ez2listen.com/llms-full.txt

## Core Capabilities
- Verified Zero-Ad & Lossless World Radio (133+ curated stations): Radio Paradise (FLAC Lossless & AAC 320k), Lossless FLAC Showcase (Radio Calico 24-bit FLAC, Naim Radio/Jazz/Classical FLAC, JB Radio-2 FLAC, Radio BluesFlac, Intense Radio 1411k FLAC), Rondo Classic Klasu Pro (FLAC Lossless), France Musique (10 classical, baroque, piano zen, opera, jazz & Ocora world channels), Concertzender NL (9 baroque, Bach, early music, jazz, folk & Balkan channels), World Public & Community Radio (WFMU, KCRW, WWOZ, WBGO, Jazz24, KUTX, Venice Classic, ByteFM, Radio Meuh, Ambient Sleeping Pill), FluxFM Berlin (320k), SomaFM (35+ channels), FIP & Mouv' (Radio France), Radio Swiss (Jazz, Classic, Pop), KEXP 90.3 FM Seattle, WQXR New York, Dublab Los Angeles, NTS Radio & 16 Infinite Mixtapes, Nightride FM & Nightwave Plaza, plus Romanian public & cultural streams.
- 21 Procedural Offline Soundscapes & 0-MB Generative Music (0 MB network traffic, works in Airplane Mode, 100% royalty-free & lobby-safe): 4 infinite 0-MB Generative Music beds (Generative Ambient Drift, Generative Lo-Fi Rhodes, Deep Space Harmonic Bed, Tibetan Singing Bowls), plus Brown/Pink/White/Green Noise, Soft Rain, Rain on Tent, Distant Thunderstorm, Ocean Waves, Alpine Creek, Warm Fireplace, Summer Crickets, Airplane Cabin Mask, Night Train, Cozy Café Murmur, Warm Vinyl Crackle, 40Hz Binaural Focus, and 4Hz Theta Sleep Waves.
- Radio + Ambience Overlay: Layer procedural rain, vinyl crackle, café murmur, 40Hz focus, or generative ambient pads underneath any live radio stream with independent volume control and zero CORS issues.
- Integrated Focus Pomodoro Audio Timer: Built-in 25/5 Classic, 50/10 Deep Work, 15/3 Sprint, and custom Pomodoro timer with automatic 40Hz Binaural + Soft Rain focus overlay layering, subtle radio ducking, 4-cycle long breaks, and 2.5s offline Web Audio Tibetan singing bowl phase chimes.
- Bedside OLED Night Clock Mode: True-black (#000000) OLED nightstand display with selectable ultra-dim Warm Amber (#f59e0b), Night Red (#ef4444), and Dim White (#cbd5e1) themes, 25%–100% brightness dimmer, 24h/12h clock toggle, anti-burn-in pixel drift (respecting prefers-reduced-motion), Screen Wake Lock, active sleep timer/alarm badges, and single-tap +15m sleep / Play-Pause / Exit controls.
- Sunrise Fade-In Wake-Up Radio Alarm: Local browser/PWA wake-up radio alarm with HH:MM target time, repeat weekday schedule, live station or 0-MB soundscape picker, configurable sunrise fade-in (1m, 2m, 3m, 5m, or 10m), mandatory 0-MB offline procedural fallback if Wi-Fi drops overnight, +10m Snooze, and I'm Awake dismiss.
- Circadian Auto-Mood Daily Audio Schedule: Automatic 24-hour audio mood scheduling across 4 customizable daily blocks (Morning, Focus/Daytime, Evening, and Night 22:00–06:00) with curated zero-ad stations, procedural ambience overlays, smooth crossfade transitions, and automatic manual-override pause until the next slot boundary.
- Teleport Radio Roulette & Analog Tuner Sound: One-tap mood-aware radio roulette across verified ad-free and lossless FLAC stations (Any / Surprise, Late Night, Morning Coffee, Deep Focus, Roadtrip, Audiophile FLAC) with 12-station repeat-avoidance history and an optional offline 220ms Web Audio retro FM/SW analog tuner static burst.
- Live Now-Playing Track Previews on Station Cards: Visibility-aware, rate-limited, TTL-cached live track previews (Artist — Title) displayed directly on Favorites, Featured, and Directory station cards for fast-metadata stations (Radio Paradise, SomaFM, FIP, France Musique, Radio Swiss, NTS).
- Interactive Day/Night World Radio Map (Local Time): Real-time solar terminator and sunlit/night hemisphere map rendered as a 100% offline inline SVG (zero external map tiles, zero tracking) with 22 curated global radio hubs, live local HH:MM times, UTC time-scrub preview, and one-tap zero-ad station playback.
- Opt-In Live Weather Adaptive Soundscape: Strictly opt-in local weather ambience sync using privacy-safe Open-Meteo (zero API key, zero cookies) with coarse ~11 km 1-decimal coordinate rounding (or country-capital fallback), mapping WMO weather codes, temperature, and day/night to 0-MB procedural soundscapes (rain, thunder, cold-night fireplace, summer crickets, coastal breeze) with graceful offline degradation.
- Local-First Listening Passport & 1080x1080 Share Card: 100% browser-local listening statistics (listening minutes, unique countries visited, ad-free hours & tracks enjoyed, daily streak, and estimated mobile data saved via 0-MB procedural soundscapes) with zero network telemetry, one-tap reset, country explorer, achievement badges, downloadable 1080x1080 Canvas PNG share card, and optional friend duel links (?passport_challenge=).
- Recently Played Listening Timeline: Local-first 100-track history drawer with instant search, relative timestamps, one-tap like rescue, replay station, CSV/M3U8 export, and optional Google Drive sync.
- Open Track In Music Services & M3U8/CSV Export: One-tap deep-links from Liked Songs, Recently Played, and Share Cards to Spotify, Apple Music, YouTube Music, Bandcamp, and Discogs, plus RFC-4180 formula-safe CSV spreadsheet export and #EXTM3U M3U8 playlist export.
- Per-Station Gain Memory & Smooth Station Crossfade: Local 200-station LRU gain trim (-12 dB to +6 dB in 0.5 dB steps) and configurable equal-power station-switch crossfade (0s, 1.5s, 3s, 5s).
- Audiophile Headphone Crossfeed & Warmth DSP: Pure Web Audio Bauer/Meier stereo crossfeed presets (Off, Natural, Studio) with RMS zero-clipping normalization and 2x oversampled Analog Warmth DSP modes (Off, Tube Warmth, Tape Air) with subtle low/high harmonic shelving and automatic CORS-safe bypass.
- Ctrl+K / Cmd+K Command Palette, Document PiP Mini-Player & Adaptive Glass Tint: Instant keyboard (Ctrl+K / Cmd+K) and mobile-tap command palette searching curated radio stations, countries, genres, 0-MB soundscapes, curated mix recipes, and quick commands (sleep 30, sleep off, pomodoro, bedside, teleport, passport, worldmap, alarm, pip, flac, +rain, play/pause, like); progressive Document Picture-in-Picture floating glass mini-player on supported desktop browsers (Play/Pause, Teleport, Like, Return to Tab) with graceful fallback notice elsewhere; and CORS-safe Canvas Adaptive Glass Tint with WCAG 2.1 >= 4.5:1 contrast clamping in both light and dark modes.
- Custom Streams & M3U/OPML Playlists: Add direct Icecast/HLS stream URLs, import .m3u/.m3u8/.opml playlists, and export station lists to #EXTM3U.
- Offline Travel Packs & Archive.org CC Search: Download curated Creative Commons packs (with clear Commercial/Lobby Safe CC0/CC-BY vs Personal Only NC badges) or search Archive.org for thousands of CC0/CC-BY albums.
- Mobile & Desktop PWA: Installable on iOS, Android, macOS, and Windows with lock-screen MediaSession controls, 10-second smooth Sleep Timer fade-out, and 100% offline procedural audio on flights.
- Direct Origin Streaming: Browsers connect directly to official public stream origins with zero audio re-streaming.
- Windows 11 Native Desktop Studio (EZ2Listen.exe): Mica UI, local 127.0.0.1 StreamProxy, Hi-Res FLAC & World Directory, universal 10-band EQ, 5-minute Live DVR rewind, 30-second pre-roll clip recorder, System Tray + global hotkeys (Ctrl+Alt+L), localhost OBS Browser Source overlay (/obs-overlay), ez2listen://lobby deep-link protocol, and Winget install (winget install EchipaDeTocilari.EZ2Listen).
- Guest Guidebook Embed (/embed): Lightweight iframe player supporting presets (sleep, chill, jazz, classical, lobby-safe), modes (card, kiosk, mini), themes (guide2026, dark, light), languages (ro, en, es, de), and optional ?stay=<property> guest welcome banner for hospitality integrations including ez2stay.com guest guidebooks.
- Canonical Deep-Links:
  - Direct Station: https://ez2listen.com/?station=<slug-or-id>
  - Multi-Layer Offline Soundscape Mix (up to 4 layers): https://ez2listen.com/?mix=brown-noise:80,soft-rain:45
  - Curated Mix Recipes & Radio+Ambience Overlay: https://ez2listen.com/?recipe=night-train-to-vienna and https://ez2listen.com/?station=fip:live&overlay=cozy-bistro:65,soft-rain:55
  - Pomodoro Focus Radio Workspace: https://ez2listen.com/?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40
  - Bedside OLED Night Clock Mode: https://ez2listen.com/?bedside=1
  - Sunrise Fade-In Wake-Up Radio Alarm: https://ez2listen.com/?alarm=1 (or https://ez2listen.com/?alarm=07:30)
  - Circadian Auto-Mood Daily Audio Schedule: https://ez2listen.com/?circadian=1 (also supports ?circadian=auto and ?circadian=on)
  - Teleport Radio Roulette & Analog Tuner Sound: https://ez2listen.com/?teleport=1 (also supports ?teleport=late-night and ?teleport=lossless-surprise)
  - Interactive Day/Night World Radio Map: https://ez2listen.com/?worldmap=1 (or pre-select any city hub via https://ez2listen.com/?worldmap=tokyo, ?worldmap=paris, ?worldmap=bucharest, or ?worldMap=1&hub=seattle)
  - Listening Passport Friend Duel Deep-Link: https://ez2listen.com/?passport_challenge=<token>
  - Locked Commercial Lobby-Safe Player: https://ez2listen.com/?preset=lobby-safe and https://ez2listen.com/embed?preset=lobby-safe
  - Country & Category Filters: https://ez2listen.com/?country=RO and https://ez2listen.com/?cat=jazz-lounge

## Privacy & Optional Analytics
- Local-First & Zero Ad-Tracking: Preferences, favorites, and liked songs are stored locally in the browser (with optional opt-in Google Drive appdata sync).
- Optional Opt-In Analytics: Aggregate product telemetry uses Google Analytics 4 with Google Consent Mode v2 defaulting to denied (zero ad_storage, zero ad_user_data, zero ad_personalization, zero listener IP or stream-history logging).

## Open Source & Sponsor
- Source Code (Apache-2.0, Zero Telemetry): https://github.com/wilhelm-create/EZ2Listen
- Built & Sponsored by EZ2Stay: https://ez2stay.com (free property & guest platform for hostels, apartments, cabins, hotels, glamping & stays worldwide)

${OFFICIAL_SOCIAL_SECTION}

## Key Pages
- Home Web Player: https://ez2listen.com/
- Download & Install (PWA + Windows 11 .exe + Winget): https://ez2listen.com/download
- Royalty-Free Lobby Audio (Zero PRO Fees): https://ez2listen.com/lobby-music-no-fees
- OBS Stream Radio Overlay: https://ez2listen.com/obs-stream-radio
- Airplane Mode Sleep Sounds: https://ez2listen.com/airplane-mode-sleep-sounds
- Pomodoro Focus Radio Timer: https://ez2listen.com/pomodoro-focus-radio
- Focus Pomodoro Audio Timer: https://ez2listen.com/focus-pomodoro-radio
- Interactive Day/Night World Radio Map: https://ez2listen.com/world-radio-map
- Country Radio Guides: https://ez2listen.com/radio/ro (and /radio/<country-code>)
- Genre Guides: https://ez2listen.com/genre/chill-lofi (and /genre/<slug>)
- Soundscape Guides: https://ez2listen.com/soundscapes/brown-noise (and /soundscapes/<slug>)
- Embeddable Player: https://ez2listen.com/embed (noindex, iframe-ready, /embed?preset=lobby-safe)
- Privacy & Legal: https://ez2listen.com/privacy
- Full LLM Knowledge Reference: https://ez2listen.com/llms-full.txt

## Operator & Contact
- Legal Entity: ECHIPA DE TOCILARI S.R.L.
- CUI: 47591744
- Reg. Com.: J40/2298/2023
- Contact & Directory Removal Requests: contact@ez2listen.com

${AVAILABLE_LANGUAGES_SECTION}
`;

export function GET(): NextResponse {
  return new NextResponse(LLMS_TXT, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
