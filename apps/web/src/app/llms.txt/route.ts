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
- Verified Zero-Ad & Lossless World Radio: Radio Paradise (FLAC Lossless & AAC 320k), Rondo Classic Klasu Pro (FLAC Lossless), FluxFM Berlin (320k Chillhop, Lo-Fi, Jazz, Neo-Klassik), SomaFM, FIP (Radio France), Radio Swiss (Jazz, Classic, Pop), KEXP 90.3 FM Seattle, WQXR New York Classical, Dublab Los Angeles, NTS Radio, Nightride FM & Nightwave Plaza, plus Romanian public & cultural streams.
- 8 Procedural Offline Travel & Sleep Soundscapes (0 MB network traffic, works in Airplane Mode, 100% royalty-free & lobby-safe): Brown Noise (Dorm Sleep Shield), Pink Noise (Hotel & Light-Sleeper Balance), Airplane Cabin Mask (In-Flight Focus & Sleep), Alpine Creek & Breeze (Cabin & Glamping), Soft Rain, Ocean Waves, Warm Fireplace, and 40Hz Binaural Focus.
- Mobile & Desktop PWA: Installable on iOS, Android, macOS, and Windows with lock-screen MediaSession controls, 10-second smooth Sleep Timer fade-out, and 100% offline procedural audio on flights.
- Direct Origin Streaming: Browsers connect directly to official public stream origins with zero audio re-streaming.
- Windows 11 Native Desktop Studio (EZ2Listen.exe): Mica UI, local 127.0.0.1 StreamProxy, Hi-Res FLAC & World Directory, universal 10-band EQ, 5-minute Live DVR rewind, 30-second pre-roll clip recorder, System Tray + global hotkeys (Ctrl+Alt+L), localhost OBS Browser Source overlay (/obs-overlay), ez2listen://lobby deep-link protocol, and Winget install (winget install EchipaDeTocilari.EZ2Listen).
- Guest Guidebook Embed (/embed): Lightweight iframe player supporting presets (sleep, chill, jazz, classical, lobby-safe), modes (card, kiosk, mini), themes (guide2026, dark, light), languages (ro, en, es, de), and optional ?stay=<property> guest welcome banner for hospitality integrations including ez2stay.com guest guidebooks.
- Canonical Deep-Links:
  - Direct Station: https://ez2listen.com/?station=<slug-or-id>
  - Multi-Layer Offline Soundscape Mix (up to 3 layers): https://ez2listen.com/?mix=brown-noise:80,soft-rain:45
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
