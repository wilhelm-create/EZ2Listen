# Security Policy

## Privacy & Security Architecture

EZ2Listen is designed from the ground up to be transparent, auditable, and strictly private:

- **Zero Telemetry & Zero Ads**: Neither the web PWA (`https://ez2listen.com`) nor the Windows 11 Desktop Studio (`EZ2Listen.exe`) sends usage telemetry, behavioral profiling, tracking pixels, or advertising beacons.
- **No Mandatory Accounts & Zero Server Database**: You can use EZ2Listen completely without signing in. EZ2Listen operates zero server-side user databases or cloud profiles.
- **Local-First Persistence & Optional User-Owned Google Drive Sync**: Favorites, liked tracks, custom station URLs, EQ presets, and app preferences are stored locally on your device (`localStorage` in the web PWA; an atomic local JSON file in Electron `userData` on Windows 11 Desktop). On the web PWA, you may optionally sign in with Google (`openid email profile` and `https://www.googleapis.com/auth/drive.appdata`) to sync a single `ez2listen-profile-v1.json` file inside your own private Google Drive `appDataFolder` — EZ2Listen cannot access any other Drive files and uses encrypted `HttpOnly` session cookies with zero server-side storage.
- **Direct-Origin Streaming (`$0` Audio Proxy, Zero User IP Logging)**: Audio streams connect directly from your browser or desktop client to the official broadcaster origin servers. EZ2Listen does not relay or re-host audio streams through a proxy server and does not log listener IP addresses.
- **Offline Procedural Soundscapes**: All 8 Travel & Sleep Soundscapes are synthesized locally in your browser/desktop Web Audio engine with zero network traffic.
- **Verified Desktop Releases**: Official Windows x64 binaries (`EZ2Listen-Setup-*-x64.exe` and `EZ2Listen-Portable-*-x64.exe`) are built via GitHub Actions from this public repository and published alongside `SHA256SUMS.txt` checksums.

## Supported Versions

| Surface | Supported |
| :--- | :--- |
| Web PWA (`https://ez2listen.com`) | Latest deployment on `main` |
| Windows 11 Desktop (`EZ2Listen.exe`) | Latest `v1.x` GitHub Release |

## Reporting a Vulnerability

If you discover a security issue in EZ2Listen (for example: XSS, CSP bypass, Electron IPC validation bypass, URL sanitization flaw, or supply-chain concern), please report it responsibly:

- **Email**: [contact@ez2listen.com](mailto:contact@ez2listen.com)
- **Publisher**: ECHIPA DE TOCILARI S.R.L. (CUI `47591744`, Reg. Com. `J40/2298/2023`)

Please include:
1. A clear description of the vulnerability and its potential impact.
2. Minimal steps to reproduce (or a proof-of-concept).
3. Affected component (`packages/core`, `apps/web`, or `apps/desktop`).

We aim to acknowledge security reports within 48 hours and release a fix as quickly as possible. Please avoid public disclosure until a coordinated patch is available.
