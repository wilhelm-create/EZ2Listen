# EZ2Listen Experience Rollout Specification (15 Features)

This document is the standalone, zero-context engineering & orchestration specification for implementing all **15 listener experience features** sequentially in EZ2Listen — strictly one feature per conversation, in fresh zero-context chats via `/goal` + `/swarm`, using cheap-but-capable model routing, strict AEO/GEO/SEO/mobile-first standards, and a 4-layer anti-freeze watchdog architecture.

---

## 1. Architecture & Core Ethos

EZ2Listen is a monorepo with three workspaces:
- **`packages/core`** — Strict TypeScript (`zero any`), shared catalogs, Web Audio procedural soundscape generator (`SoundscapeGenerator`), track/playlist/QR helpers, share card renderer, and pure business logic tested with Vitest.
- **`apps/web`** — Next.js 15 + React 19 + Tailwind CSS public PWA at `ez2listen.com`, offline Service Worker, `/embed` hospitality player, localized routes (`en` + active locales), SEO landing routes, JSON-LD AEO schema, and `llms.txt` / `llms-full.txt`.
- **`apps/desktop`** — Electron 35 + electron-vite + React 19 Windows 11 Native Studio (`EZ2Listen.exe`) with Mica UI, local `StreamProxy`, SMTC, Mini-Player, and OBS overlay.

### Non-Negotiable Product Principles
1. **Zero Ads & Zero Ad-Tracking**: Never inject third-party ad networks, tracking pixels, fingerprinting, or mandatory analytics. Optional GA4 remains strictly `denied` until explicit opt-in.
2. **Zero Mandatory Accounts & Local-First Privacy**: Everything works immediately without login. User preferences, history, schedules, and stats live in `localStorage` / IndexedDB (with optional opt-in Google Drive `appDataFolder` sync).
3. **Direct-Origin Audio & 0-MB Procedural Fallback**: Live radio streams connect directly to broadcaster origins (`$0` proxy cost); Web Audio procedural synthesis works 100% offline.
4. **Strict Code Quality**: Strict TypeScript with zero `any`, zero `@ts-ignore`, zero BOM (UTF-8 without BOM), and deterministic unit tests for every feature.
5. **Preserve Unrelated Work**: Never edit, revert, or stage unrelated dirty files in the working tree (such as in-progress i18n files from another session). Stage and commit **only** the files touched by the active feature.

---

## 2. Exact 15-Feature Sequential Rollout Queue

Process **strictly one feature per conversation** in this exact order:

| # | slug | title | builderModel | verifierModel | markerPath | testPath | seoRoute |
|---:|---|---|---|---|---|---|---|
| 1 | `mix-recipes-share-url` | `Curated Mix Recipes & Shareable URL/QR` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/mix-recipes.ts` | `packages/core/tests/mix-recipes.test.ts` | `-` |
| 2 | `recently-played-timeline` | `Recently Played Listening Timeline` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/components/RecentlyPlayedDrawer.tsx` | `apps/web/tests/recently-played.test.ts` | `-` |
| 3 | `crossfade-station-gain` | `Smooth Station Crossfade & Per-Station Gain Memory` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/station-gain.ts` | `packages/core/tests/station-gain.test.ts` | `-` |
| 4 | `headphone-crossfeed-warmth` | `Audiophile Headphone Crossfeed & Warmth DSP` | `gemini-4-neon-medium` | `gemini-4-carbon-low` | `packages/core/src/audiophile-dsp.ts` | `packages/core/tests/audiophile-dsp.test.ts` | `-` |
| 5 | `open-track-in-and-export` | `Open Track In Music Services & M3U8/CSV Export` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/track-links.ts` | `packages/core/tests/track-links.test.ts` | `-` |
| 6 | `focus-pomodoro-audio` | `Integrated Focus Pomodoro with Audio Transitions` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/components/PomodoroTimerModal.tsx` | `apps/web/tests/pomodoro-audio.test.ts` | `/focus-pomodoro-radio` |
| 7 | `bedside-oled-mode` | `Bedside OLED Night Clock Mode` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/components/BedsideClockOverlay.tsx` | `apps/web/tests/bedside-oled.test.ts` | `-` |
| 8 | `wake-up-sunrise-alarm` | `Sunrise Fade-In Wake-Up Radio Alarm` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/components/WakeUpAlarmModal.tsx` | `apps/web/tests/wake-up-alarm.test.ts` | `-` |
| 9 | `circadian-auto-mood` | `Circadian Auto-Mood Daily Audio Schedule` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/circadian-schedule.ts` | `packages/core/tests/circadian-schedule.test.ts` | `-` |
| 10 | `teleport-radio-roulette` | `Teleport Radio Roulette & Analog Tuner Sound` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/teleport-roulette.ts` | `packages/core/tests/teleport-roulette.test.ts` | `-` |
| 11 | `live-now-playing-cards` | `Live Now-Playing Track Previews on Station Cards` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/lib/live-card-metadata.ts` | `apps/web/tests/live-now-playing-cards.test.ts` | `-` |
| 12 | `day-night-world-map` | `Interactive Day/Night World Radio Map (Local Time)` | `gemini-4-neon-medium` | `gemini-4-carbon-low` | `apps/web/src/components/WorldRadioMapModal.tsx` | `apps/web/tests/world-radio-map.test.ts` | `/world-radio-map` |
| 13 | `live-weather-ambience` | `Opt-In Live Weather Adaptive Soundscape` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `packages/core/src/weather-ambience.ts` | `packages/core/tests/weather-ambience.test.ts` | `-` |
| 14 | `listening-passport-stats` | `Local-First Listening Passport & Share Card` | `gemini-4-hydrogen-medium` | `gemini-4-carbon-low` | `apps/web/src/components/ListeningPassportModal.tsx` | `apps/web/tests/listening-passport.test.ts` | `-` |
| 15 | `web-ux-parity-polish` | `Web Document PiP Mini-Player, Ctrl+K Palette & Adaptive Glass Tint` | `gemini-4-neon-medium` | `gemini-4-carbon-low` | `apps/web/src/components/WebCommandPalette.tsx` | `apps/web/tests/web-ux-parity.test.ts` | `-` |

---

## 3. Detailed Feature Specifications (1–15)

### 1. `mix-recipes-share-url` — Curated Mix Recipes & Shareable URL/QR
- **`packages/core/src/mix-recipes.ts`**: Define `MixRecipe` type and `CURATED_MIX_RECIPES` (6–8 atmospheric recipes combining an optional live station slug + up to 4 soundscape overlay layers, e.g., *Night Train to Vienna*, *Rainy Paris Café*, *Alpine Cabin Study*, *40Hz Deep Coding*, *Tokyo Midnight Jazz*, *Oceanfront Reading*). Export `encodeMixShareParams(recipeOrState)` and `parseMixShareParams(searchParams)` supporting `?station=<slug>&mix=<layer:gain,...>&recipe=<id>` plus canonical share URL builder.
- **`apps/web`**: Upgrade `MixBuilderModal.tsx`, `WebPlayerShell.tsx`, and `WebShareModal.tsx` with one-tap recipe presets, live URL copy, and QR code (using existing `packages/core/src/qr-matrix.ts`) so any friend or guest scans/opens the exact station + ambience blend.
- **`apps/desktop` parity (where lightweight)**: Expose `CURATED_MIX_RECIPES` in `MultiSourcesView.tsx` if compatible without breaking desktop tests.
- **Tests**: `packages/core/tests/mix-recipes.test.ts` verifying round-trip encode/decode, invalid query clamping, max layer cap, and curated recipe validity against `VALID_SOUNDSCAPE_IDS`.

### 2. `recently-played-timeline` — Recently Played Listening Timeline
- **`packages/core` / `apps/web`**: Add a bounded, deduplicated `RecentlyPlayedEntry[]` timeline (max 100 entries, persisted in `localStorage` via `web-store.ts` and included safely in `cloud-sync-schema.ts` as optional backward-compatible field). Record distinct tracks with timestamp, station ID/name, artwork, and quick **Like** / **Replay Station** actions.
- **`apps/web/src/components/RecentlyPlayedDrawer.tsx`**: Mobile-first bottom-sheet drawer (desktop side drawer) with search filter, clear-history confirmation, relative time display, and one-tap heart toggle. Integrate trigger cleanly in `WebPlayerShell.tsx`.
- **Tests**: `apps/web/tests/recently-played.test.ts` verifying deduping consecutive identical tracks, 100-entry cap, search/filter logic, and cloud-sync backward compatibility.

### 3. `crossfade-station-gain` — Smooth Station Crossfade & Per-Station Gain Memory
- **`packages/core/src/station-gain.ts`**: Pure helpers for per-station gain normalization (`clampStationGainDb`, `gainDbToLinearMultiplier`, `StationGainMemoryMap`, `computeCrossfadeEnvelope`) supporting user-adjustable per-station offset (`-12 dB` to `+6 dB`, default `0 dB`) and configurable station-switch crossfade (`0s`, `1.5s`, `3s`, `5s`).
- **`apps/web/src/lib/web-audio-engine.ts` + `web-store.ts` + `WebPlayerShell.tsx`**: Apply smooth Web Audio gain ramp on station switch when `crossfadeSeconds > 0`, persist per-station dB offset in `localStorage`, and expose a compact station-trim slider inside the EQ / audio settings popover.
- **Tests**: `packages/core/tests/station-gain.test.ts` covering clamping, dB-to-linear conversion, map eviction/bounds, and crossfade step interpolation.

### 4. `headphone-crossfeed-warmth` — Audiophile Headphone Crossfeed & Warmth DSP
- **`packages/core/src/audiophile-dsp.ts`**: Pure DSP config/coefficient calculator (`CrossfeedPreset`: `'off' | 'natural' | 'studio'`, `WarmthMode`: `'off' | 'tube-warmth' | 'tape-air'`) computing delay, low-pass cutoff, cross-channel bleed gain, and subtle harmonic shelving EQ targets without needing native binaries.
- **`apps/web/src/lib/web-audio-engine.ts` + `WebPlayerShell.tsx`**: Build an optional Web Audio `ChannelSplitterNode` -> delayed low-passed cross-bleed -> `ChannelMergerNode` graph (bypassed cleanly when `'off'` and safely bypassed on CORS-restricted `<audio>` elements without breaking playback) plus subtle warmth filter toggle in the EQ panel.
- **Tests**: `packages/core/tests/audiophile-dsp.test.ts` verifying preset parameters, safe bounds, and zero-clipping gain normalization.

### 5. `open-track-in-and-export` — Open Track In Music Services & M3U8/CSV Export
- **`packages/core/src/track-links.ts`**: Pure URL builders (`buildExternalTrackLinks(artist, title)`) returning safe encoded search URLs for **Spotify**, **Apple Music**, **YouTube Music**, **Bandcamp**, and **Discogs**, plus `exportLikedSongsToM3u8(songs)` and `exportLikedSongsToCsv(songs)` (RFC-4180 CSV escaping, formula-injection neutralization).
- **`apps/web/src/components/LikedSongsDrawer.tsx` & `apps/desktop/src/renderer/views/LikedSongsView.tsx`**: Add compact "Open Track In…" pill menu and M3U8/CSV export buttons.
- **Tests**: `packages/core/tests/track-links.test.ts` verifying URL encoding, formula-injection escaping in CSV (`=`, `+`, `-`, `@` prefix sanitization), and valid `#EXTM3U` output.

### 6. `focus-pomodoro-audio` — Integrated Focus Pomodoro with Audio Transitions
- **`apps/web/src/components/PomodoroTimerModal.tsx` + `web-store.ts` + `WebPlayerShell.tsx`**: Configurable Pomodoro (`25/5`, `50/10`, or custom) with automatic audio transitions: during **Focus**, gently attenuates live radio and raises a chosen focus soundscape (default `binaural-40hz` + `soft-rain`); on **Break**, plays a gentle synthesized Tibetan bowl chime (via `SoundscapeGenerator` or Web Audio bell) and smoothly restores the radio station.
- **SEO/AEO/GEO Page**: Add `/focus-pomodoro-radio` (`apps/web/src/app/focus-pomodoro-radio/page.tsx`) targeting Pomodoro focus radio & 40Hz binaural study audio, register it in `sitemap.ts`, `llms.txt`, `llms-full.txt`, and `json-ld.ts`.
- **Tests**: `apps/web/tests/pomodoro-audio.test.ts` testing timer state transitions (`idle -> focus -> break -> focus`), audio profile switching callbacks, and remaining-time formatting.

### 7. `bedside-oled-mode` — Bedside OLED Night Clock Mode
- **`apps/web/src/components/BedsideClockOverlay.tsx`**: Fullscreen true-black (`#000000`) OLED-friendly night display with selectable ultra-dim warm amber (`#f59e0b`) or deep red (`#ef4444`) typography, large 24h/12h clock, active sleep timer countdown, current soundscape/station label, gentle burn-in pixel-shift (`1–2px` subtle drift), and accessible single-tap controls (`+15 min sleep`, `Play/Pause`, `Exit`). Respects `prefers-reduced-motion` and mobile safe areas.
- **`apps/web/src/components/WebPlayerShell.tsx`**: Entry button near the Sleep Timer / Fullscreen controls.
- **Tests**: `apps/web/tests/bedside-oled.test.ts` verifying clock formatting, dim color tokens, sleep extension logic, and keyboard `Escape` exit.

### 8. `wake-up-sunrise-alarm` — Sunrise Fade-In Wake-Up Radio Alarm
- **`apps/web/src/components/WakeUpAlarmModal.tsx` + `web-store.ts` + `WebPlayerShell.tsx`**: Local browser Wake-Up Alarm (target `HH:MM`, enabled toggle, station or soundscape choice, fade-in duration `2 | 5 | 10 min`, mandatory **0-MB procedural fallback** if stream fails/offline). Includes clear PWA browser-keep-open note and Web Audio sunrise volume ramp from `0.02` to target volume.
- **Tests**: `apps/web/tests/wake-up-alarm.test.ts` verifying next-occurrence timestamp calculation across midnight, fade-in curve computation, and offline fallback trigger.

### 9. `circadian-auto-mood` — Circadian Auto-Mood Daily Audio Schedule
- **`packages/core/src/circadian-schedule.ts`**: Define 4 daily time blocks (`morning`, `daytime`, `evening`, `night`) with sensible defaults (e.g., Morning Jazz/Café → Daytime Focus/Classical → Evening FIP/Chill → Night Sleep Soundscapes) and pure resolver `resolveActiveCircadianSlot(nowDate, schedule)` that detects slot transitions cleanly without thrashing manual overrides.
- **`apps/web` (`web-store.ts` + `WebPlayerShell.tsx`)**: Opt-in "Auto-Mood by Hour" toggle + lightweight slot editor drawer; crossfades to the slot's station/mix when crossing a boundary while respecting a "Pause Auto-Mood until next slot" override when the user manually picks another station.
- **Tests**: `packages/core/tests/circadian-schedule.test.ts` testing boundary wrapping (e.g., `22:00–06:00`), custom hour ranges, and manual override suppression.

### 10. `teleport-radio-roulette` — Teleport Radio Roulette & Analog Tuner Sound
- **`packages/core/src/teleport-roulette.ts`**: Pure mood-aware station picker (`TeleportMood`: `'any' | 'late-night' | 'morning-coffee' | 'deep-focus' | 'roadtrip' | 'lossless-surprise'`) that avoids recently visited stations and filters strictly for ad-free/curated streams.
- **`apps/web/src/lib/web-audio-engine.ts` + `WebPlayerShell.tsx`**: Synthesize an optional 220ms retro analog FM dial sweep/click via Web Audio API (zero audio file downloads, toggleable) paired with a prominent mobile-friendly **Teleport** action button.
- **Tests**: `packages/core/tests/teleport-roulette.test.ts` verifying mood filtering, history exclusion (non-repeat), and deterministic fallback when a mood pool is small.

### 11. `live-now-playing-cards` — Live Now-Playing Track Previews on Station Cards
- **`apps/web/src/lib/live-card-metadata.ts` + `apps/web/src/components/StationBrowser.tsx`**: Lightweight batched/cached client poll (respecting visibility API `document.visibilityState === 'visible'` and strict rate limits) for stations with fast public metadata (Radio Paradise, SomaFM, FIP/Radio France, Radio Swiss, NTS) displaying the live track `Artist — Title` pill right on station cards in the grid.
- **Tests**: `apps/web/tests/live-now-playing-cards.test.ts` verifying cache TTL, batching/deduping, graceful failure fallback, and visibility pause behavior.

### 12. `day-night-world-map` — Interactive Day/Night World Radio Map (Local Time)
- **`apps/web/src/components/WorldRadioMapModal.tsx` + `packages/core`**: Compute real-time solar terminator / day-night curve (pure math in `packages/core`, zero external map tiles or tracking requests!) rendered on a crisp responsive inline SVG/Canvas world map showing sunlit vs. night regions and interactive city/country radio hubs with their live local time (`HH:MM`). Clicking a hub filters/plays local stations from that timezone/country (e.g., Tokyo Night Jazz, Paris Café, Seattle Indie, Bucharest).
- **SEO/AEO/GEO Page**: Add `/world-radio-map` (`apps/web/src/app/world-radio-map/page.tsx`) with semantic guide, FAQ JSON-LD, `sitemap.ts`, `llms.txt`, and `llms-full.txt`.
- **Tests**: `apps/web/tests/world-radio-map.test.ts` verifying solar terminator coordinate bounds across solstices/equinoxes, local time formatting for hub cities, and hub-to-station mapping.

### 13. `live-weather-ambience` — Opt-In Live Weather Adaptive Soundscape
- **`packages/core/src/weather-ambience.ts`**: Pure WMO weather code mapper (`mapWeatherToAmbience(wmoCode, tempC, isNight)`) recommending balanced layers (e.g., Rain/Drizzle → `soft-rain`, Thunderstorm → `distant-thunder`, Cold night `< 8°C` → `warm-fireplace`, Clear night → `summer-crickets`, Clear day → `mountain-creek`).
- **`apps/web`**: Strictly opt-in toggle (never fetches weather unless the user clicks "Sync with Local Weather"); uses privacy-safe Open-Meteo (`https://api.open-meteo.com/v1/forecast`, zero API key, zero cookies) with coarse country/city coordinates or browser geolocation only on explicit consent, and gracefully degrades if offline.
- **Tests**: `packages/core/tests/weather-ambience.test.ts` covering WMO code buckets, temperature thresholds, and night/day variants.

### 14. `listening-passport-stats` — Local-First Listening Passport & Share Card
- **`apps/web/src/components/ListeningPassportModal.tsx` + `web-store.ts`**: Track 100% local listening minutes, unique countries visited, ad-free hours enjoyed, and estimated mobile data saved via 0-MB generative soundscapes (assuming ~128 kbps equivalent stream). Render a clean **Listening Passport** summary + downloadable `1080×1080` Canvas PNG share card (extending `packages/core/src/share-utils.ts` pattern).
- **Tests**: `apps/web/tests/listening-passport.test.ts` verifying minute accumulation, unique country set counting, MB-saved calculation, and reset/privacy controls.

### 15. `web-ux-parity-polish` — Web Document PiP Mini-Player, Ctrl+K Palette & Adaptive Glass Tint
- **`apps/web/src/components/WebCommandPalette.tsx`**: Fast keyboard (`Ctrl+K` / `Cmd+K`) + mobile tap search palette across stations, countries, genres, soundscapes, mix recipes, and quick commands (`sleep 30`, `pomodoro`, `bedside`, `teleport`, `+rain`, `flac`).
- **Document Picture-in-Picture Mini-Player**: Progressive enhancement using `window.documentPictureInPicture` (Chrome/Edge) to pop out a compact synced glass mini-player window with play/pause, station info, teleport, and like button, with graceful fallback notice where unsupported.
- **Adaptive Glass Tint**: Lightweight Canvas dominant-color sampler (with CORS-safe fallback to station `accentPrimary`/`accentSecondary`) subtly tinting CSS custom properties on `WebPlayerShell` while guaranteeing WCAG contrast.
- **Tests**: `apps/web/tests/web-ux-parity.test.ts` testing command palette action parsing (`sleep 30`, `teleport`, station matching), PiP capability detection, and WCAG-safe color tint clamping.

---

## 4. Mandatory Quality Bar (AEO, GEO, SEO, Mobile-First, i18n, Privacy)

Every single feature MUST satisfy **all** of the following before `verifier-<slug>` signs off:

1. **Mobile-First & Responsive Design**:
   - Zero horizontal overflow at `375px` viewport width (`overflow-x-hidden` safe, no clipped modals/tables).
   - Interactive controls have `>= 44×44px` comfortable touch targets on mobile.
   - Modals/drawers behave as thumb-reachable bottom sheets on small viewports (`rounded-t-2xl sm:rounded-2xl`) with `env(safe-area-inset-bottom)` padding.
   - Respect `prefers-reduced-motion` and keep high contrast in both **Light** and **Dark** Nano Banana 3 diaphanous glass themes.
2. **SEO (Search Engine Optimization)**:
   - Any feature with `seoRoute !== '-'` creates a dedicated App Router page at `apps/web/src/app<seoRoute>/page.tsx` with unique `title`, `description`, `canonical`, OpenGraph/Twitter metadata, semantic `<main>` / `<h1>` / `<h2>` hierarchy, and CTA deep-linking straight into the player.
   - Register the route in `apps/web/src/app/sitemap.ts` and link it naturally from internal navigation / `AeoKnowledgeSection.tsx` or footer where appropriate.
3. **AEO (Answer Engine Optimization)**:
   - New public pages and updated knowledge sections lead with a crisp, direct-answer summary paragraph (`40–60 words`), clear bullet facts, and structured **JSON-LD** (`WebApplication` / `FAQPage` / `BreadcrumbList`) via `apps/web/src/lib/seo/json-ld.ts` and `JsonLdScript.tsx`.
4. **GEO (Generative Engine Optimization)**:
   - Update `apps/web/src/app/llms.txt/route.ts` and `apps/web/src/app/llms-full.txt/route.ts` whenever a user-visible capability or public route is added, keeping exact URLs, 0-tracking privacy claims, and factual specifications accurate.
5. **i18n Compatibility**:
   - All existing `apps/web/tests/i18n.test.ts` checks MUST continue passing.
   - If you add keys to `SiteDictionary` (`apps/web/src/lib/i18n/types.ts`), you MUST add matching translations to **every** active dictionary file in `apps/web/src/lib/i18n/messages/` (`en.ts`, `ro.ts`, `es.ts`, `de.ts`, `fr.ts`, `it.ts`, plus any active locale listed in `LOCALES`) so `tsc --noEmit` and `i18n.test.ts` never fail. Alternatively, keep feature-specific UI copy cleanly typed with localized helper maps or extend all active dictionaries together.
6. **Cleanliness & Privacy Guardrails**:
   - UTF-8 **without BOM** on every created or edited file.
   - Zero `any`, zero `@ts-ignore`, zero hardcoded secrets, zero third-party ad/tracker calls.
   - Never include street addresses, pricing/currency offers, or unrelated legacy domain names.

---

## 5. Step-by-Step Zero-Context Recipe per Feature (`<slug>`)

Run these steps inside each single-feature conversation:

### Step 1: Confirm Queue Position
Run:
```powershell
node scripts/verify-experience-rollout.mjs --status --json
```
Identify `nextFeature` (slug `<slug>`, `builderModel`, `verifierModel`, `markerPath`, `testPath`, `seoRoute`). If `allComplete` is `true`, verify the final build/tests and report `<!-- GOAL_COMPLETE -->`.

### Step 2: Launch 3-Worker Swarm (`/swarm`)
Start the swarm immediately:
1. Title the swarm: `swarm{action:"title", title:"EZ2Listen: <slug>"}`
2. Add **3 workers** in the same turn:
   - `builder-<slug>` with `model: "<builderModel>"` (from the table in Section 2): owns implementation of `<slug>` across `packages/core`, `apps/web` (and `apps/desktop` if specified), plus unit tests at `<testPath>`, mobile-first UI, and AEO/GEO/SEO updates. Must NOT touch unrelated dirty files.
   - `verifier-<slug>` with `model: "<verifierModel>"`: owns read-only audit + running `node scripts/verify-experience-rollout.mjs --feature <slug> --verify-full`, reviewing `git diff` for zero `any`, mobile-first responsiveness, light/dark contrast, AEO/GEO/SEO parity, and ensuring unrelated dirty files remain untouched.
   - `monitor`: loads `swarm_monitor` skill (`*/3 * * * *`) to break any stall/deadlock automatically.

### Step 3: Independent Verification (`verifier-<slug>`)
`verifier-<slug>` runs:
```powershell
node scripts/verify-experience-rollout.mjs --feature <slug> --verify-full
```
and also runs `npm test --workspace=apps/web` (or targeted + `i18n.test.ts` + `seo-aeo-analytics.test.ts`) and inspects `git status -sb` + `git diff`. If any check fails, `verifier-<slug>` sends exact line/error details back to `builder-<slug>` (max 3 iterations; escalate `builder-<slug>` model by +1 tier via `swarm{action:"model"}` if stuck twice).

### Step 4: Selective Commit & Push Immediately
Stage **only** the files created or modified for `<slug>` (NEVER `git add -A` when unrelated dirty files exist):
```powershell
git add <exact-list-of-files-for-this-feature>
git diff --cached --name-only
git commit -m "feat(experience): <concise imperative summary> [<slug>]"
git push origin main
```
Note: Including `[<slug>]` in the commit subject allows `verify-experience-rollout.mjs` to track completion deterministically from git history.

### Step 5: Spawn Next Zero-Context Chat (if `# < 15`)
Run `node scripts/verify-experience-rollout.mjs --status --json` again.
- If `allComplete` is `true` (after feature #15 `web-ux-parity-polish`), post `[done] All 15 experience features complete` on the swarm board, stop any watchdog cron, and include `<!-- GOAL_COMPLETE -->`.
- Otherwise, generate the exact next zero-context prompt via:
  ```powershell
  node scripts/verify-experience-rollout.mjs --next-prompt
  ```
  and spawn the new zero-context conversation using PowerShell 5.1 (`CreateConversation` with UTF-8 bytes):

```powershell
$promptText = (node scripts/verify-experience-rollout.mjs --next-prompt) -join "`n"
$nextStatus = (node scripts/verify-experience-rollout.mjs --status --json | ConvertFrom-Json).nextFeature

if ($nextStatus -and $promptText -and $promptText -ne "ALL_COMPLETE") {
  $bodyObj = @{
    projectId = $env:ANTIGRAVITY_PROJECT_ID
    title     = "EZ2Listen Experience — #$($nextStatus.order) $($nextStatus.slug)"
    model     = "pro"
    tags      = @("ez2listen-experience", $nextStatus.slug)
    prompt    = @(@{ text = $promptText })
  }

  $jsonBody = $bodyObj | ConvertTo-Json -Depth 5
  $utf8Bytes = [System.Text.Encoding]::UTF8.GetBytes($jsonBody)

  $headers = @{
    "Content-Type"             = "application/json; charset=utf-8"
    "Connect-Protocol-Version" = "1"
    "x-antigravity-csrf-token" = $env:ANTIGRAVITY_CSRF_TOKEN
  }

  $response = Invoke-RestMethod `
    -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/CreateConversation" `
    -Method Post `
    -Headers $headers `
    -Body $utf8Bytes

  $response | ConvertTo-Json -Depth 5
}
```

Then post `[done] Implemented, verified, and pushed [<slug>]; spawned next zero-context chat for #$($nextStatus.order) $($nextStatus.slug).` on the swarm board so `monitor` goes dormant cleanly.

---

## 6. 4-Layer Anti-Freeze & Watchdog Architecture

Unattended multi-feature execution across 15 fresh conversations must **never hang** waiting for manual user restart. Always enforce all 4 layers:

1. **Layer 1 — Mandatory `swarm_monitor` (`*/3 * * * *`)**:
   - Every feature swarm includes `monitor` running `swarm_monitor` (`IsDaemon: true`).
   - If every worker and the coordinator go idle (`waiting`) or an `@mention` goes unanswered, `monitor` automatically diagnoses the `#seq` stall and re-rings the exact responsible member within 3 minutes.
2. **Layer 2 — Automatic Quota Fallback & Hard Command Timeouts**:
   - Never run unbounded waits. All long-running `run_command` calls pass `NotificationTimeoutSeconds` (`180`–`300`), and `verify-experience-rollout.mjs` enforces per-command `spawnSync` timeouts (`240_000` ms).
   - If a worker hits quota/capacity (`[quota]` warning or quota error), immediately call `swarm{action:"model", name:"<worker>", model:"<next>"}` along this fallback chain (do NOT `kill` and lose its context):
     - Builder chain: `gemini-4-hydrogen-medium` → `gemini-4-neon-medium` → `gemini-4-carbon-medium` → `claude-sonnet-5-5-medium`
     - Verifier chain: `gemini-4-carbon-low` → `gemini-4-hydrogen-low` → `gemini-4-neon-low`
   - Cap retries at 3 attempts per worker; if a worker loops without progress, `kill` it and `add` a fresh replacement pointing at `#seq`.
3. **Layer 3 — Deterministic Disk & Git State (`scripts/verify-experience-rollout.mjs`)**:
   - `node scripts/verify-experience-rollout.mjs --status --json` computes true state from disk markers + `git log` (`[<slug>]` commit tags), completely independent of chat memory.
   - Pre-existing dirty working tree files are reported separately (`dirtyWorkingTreeFiles`) and never block or pollute feature verification or commits.
4. **Layer 4 — Daemon Watchdog Cron (`schedule`, `IsDaemon: true`)**:
   - At the start of a multi-feature rollout session, schedule a recurring watchdog:
     - `CronExpression: "*/10 * * * *"`
     - `IsDaemon: true`
     - `Prompt`: check `node scripts/verify-experience-rollout.mjs --status --json`; if `allComplete` is `true`, kill the cron (`manage_task{Action:"kill"}`); otherwise inspect active swarm/tasks (`swarm{action:"status"}`, `manage_task{Action:"list"}`) and resume/re-trigger the stalled step or `CreateConversation` handoff automatically.
