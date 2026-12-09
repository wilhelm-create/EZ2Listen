import { NextResponse } from 'next/server';
import { LOCALE_META, LOCALES, publicPath } from '../../lib/i18n/locales';

const AVAILABLE_LANGUAGES_SECTION = [
  '## Available Languages',
  ...LOCALES.map((loc) => {
    const meta = LOCALE_META[loc];
    const path = publicPath(loc, '');
    const url = path === '/' ? 'https://ez2listen.com/' : `https://ez2listen.com${path}`;
    return `- ${meta.nativeName} (${meta.code}): ${url}`;
  }),
].join('\n');

const LLMS_TXT = `# EZ2Listen (ez2listen.com)

> Zero-Ad World Radio & Travel Soundscapes — Free for Everyone. Lossless FLAC world radio, focus streams, offline Airplane Mode sleep soundscapes, and native Windows 11 desktop studio. 100% free, open-source (Apache-2.0) & ad-free.

## Core Capabilities
- Verified Zero-Ad & Lossless World Radio: Radio Paradise (FLAC Lossless & AAC 320k), Rondo Classic Klasu Pro (FLAC Lossless), FluxFM Berlin (320k Chillhop, Lo-Fi, Jazz, Neo-Klassik), SomaFM, FIP (Radio France), Radio Swiss (Jazz, Classic, Pop), KEXP 90.3 FM Seattle, WQXR New York Classical, Dublab Los Angeles, NTS Radio, Nightride FM & Nightwave Plaza, plus Romanian public & cultural streams.
- 8 Procedural Offline Travel & Sleep Soundscapes (0 MB network traffic, works in Airplane Mode, 100% royalty-free & lobby-safe): Brown Noise (Dorm Sleep Shield), Pink Noise (Hotel & Light-Sleeper Balance), Airplane Cabin Mask (In-Flight Focus & Sleep), Alpine Creek & Breeze (Cabin & Glamping), Soft Rain, Ocean Waves, Warm Fireplace, and 40Hz Binaural Focus.
- Mobile & Desktop PWA: Installable on iOS, Android, macOS, and Windows with lock-screen MediaSession controls, 10-second smooth Sleep Timer fade-out, and 100% offline procedural audio on flights.
- Direct Origin Streaming: Browsers connect directly to official public stream origins with zero audio re-streaming.
- Windows 11 Native Desktop Studio (EZ2Listen.exe): Mica UI, local 127.0.0.1 StreamProxy, Hi-Res FLAC & World Directory, universal 10-band EQ, 5-minute Live DVR rewind, 30-second pre-roll clip recorder, System Tray + global hotkeys (Ctrl+Alt+L), and OBS now-playing.txt export.
- Guest Guidebook Embed (/embed): Lightweight iframe player supporting presets (sleep, chill, jazz, classical, lobby-safe), themes (guide2026, dark, light), languages (ro, en), and optional ?stay=<property> guest welcome banner for hospitality integrations including ez2stay.com guest guidebooks.

## Open Source & Sponsor
- Source Code (Apache-2.0, Zero Telemetry): https://github.com/wilhelm-create/EZ2Listen
- Built & Sponsored by EZ2Stay: https://ez2stay.com (free property & guest platform for hostels, apartments, cabins, hotels, glamping & stays worldwide)

## Key Pages
- Home Web Player: https://ez2listen.com/
- Download & Install (PWA + Windows 11 .exe): https://ez2listen.com/download
- Embeddable Player: https://ez2listen.com/embed
- Privacy & Legal: https://ez2listen.com/privacy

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
