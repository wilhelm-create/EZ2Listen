# EZ2Listen i18n Sequential Rollout Specification

This document is the standalone, zero-context specification for adding each target language to EZ2Listen (`apps/web`), one language per chat, until all **11 locales** (`en` + 10 target languages) are live in production.

---

## 1. Architecture Overview

- **Default locale (`en`)** lives at the root paths: `/`, `/download`, `/privacy` (with `/en` and `/en/:path*` permanently redirected to `/` and `/:path*` in `apps/web/next.config.ts`).
- **Non-default locales** live under `/${locale}`, `/${locale}/download`, `/${locale}/privacy` (resolved via `publicPath(locale, pagePath)` in `apps/web/src/lib/i18n/locales.ts`).
- **Source of truth for types & English strings**:
  - `apps/web/src/lib/i18n/types.ts` (`SiteDictionary`)
  - `apps/web/src/lib/i18n/messages/en.ts` (`EN_DICTIONARY`)
  - `apps/web/src/lib/i18n/messages/index.ts` (`DICTIONARIES`, `getDictionary`)
  - `apps/web/src/lib/i18n/locales.ts` (`LOCALES`, `LOCALE_META`, `NON_DEFAULT_LOCALES`, `ez2stayUrl`, `buildPageAlternates`, `formatTemplate`, `getLocalizedCountryName`)
- **Embed route (`/embed`)** accepts `?lang=<TargetLocale>` via `EmbedConfig['lang']` in `packages/core/src/types.ts`.

---

## 2. Exact 10-Language Rollout Queue

Process **strictly one language per conversation** in this exact order:

| # | `code` | `nativeName` | `shortLabel` | `intlTag` | `ogLocale` | Register / Tone |
|---:|--------|--------------|--------------|-----------|------------|---------------|
| 1 | `ro` | `Română` | `RO` | `ro-RO` | `ro_RO` | Natural, idiomatic Romanian with full diacritics (`ă â î ș ț`), concise modern Apple-like UI; polite imperative / `tu` for player UI, neutral formal for privacy/legal. |
| 2 | `es` | `Español` | `ES` | `es-ES` | `es_ES` | Neutral international Spanish with full accents/punctuation (`á é í ó ú ñ ¿ ¡`), concise modern product UI (`tú` / infinitive), formal clear phrasing for privacy/legal. |
| 3 | `de` | `Deutsch` | `DE` | `de-DE` | `de_DE` | Crisp, natural modern German (`ä ö ü ß`), concise imperative / `du` in player UI, clear standard legal/privacy terminology. |
| 4 | `fr` | `Français` | `FR` | `fr-FR` | `fr_FR` | Polished French with proper diacritics and French typography (`« »`, non-breaking/clean spacing where appropriate), concise UI, formal clear legal/privacy section. |
| 5 | `it` | `Italiano` | `IT` | `it-IT` | `it_IT` | Natural, idiomatic Italian (`à è é ì ò ù`), concise modern UI, clear formal wording for privacy/legal. |
| 6 | `pt` | `Português` | `PT` | `pt-PT` | `pt_PT` | Clean, natural Portuguese (`á â ã à ç é ê í ó ô õ ú`), concise product UI, clear formal legal/privacy phrasing. |
| 7 | `pl` | `Polski` | `PL` | `pl-PL` | `pl_PL` | Natural Polish with full diacritics (`ą ć ę ł ń ó ś ź ż`), concise modern UI, clear standard legal/privacy terminology. |
| 8 | `el` | `Ελληνικά` | `EL` | `el-GR` | `el_GR` | Natural modern Greek (`α-ω` with monotonic tonos), concise product UI, clear formal legal/privacy phrasing. |
| 9 | `cs` | `Čeština` | `CS` | `cs-CZ` | `cs_CZ` | Natural Czech with full diacritics (`á č ď é ě í ň ó ř š ť ú ů ý ž`), concise modern UI, clear formal legal/privacy phrasing. |
| 10 | `hr` | `Hrvatski` | `HR` | `hr-HR` | `hr_HR` | Natural Croatian with full diacritics (`č ć đ š ž`), concise modern UI, clear formal legal/privacy phrasing. |

---

## 3. Never-Translate List

Keep these exact strings verbatim (do NOT translate, transliterate, or alter casing/punctuation):

- **Brand & Domains**: `EZ2Listen`, `EZ2Stay`, `ez2listen.com`, `ez2stay.com`, `wilhelm-create/EZ2Listen`
- **Legal Operator Identifiers**:
  - `ECHIPA DE TOCILARI S.R.L.`
  - `47591744`
  - `J40/2298/2023`
  - `contact@ez2listen.com`
- **License & Legal Codes**: `Apache-2.0`, `APACHE-2.0`, `CUI`, `Reg. Com.`, `UCMR-ADA` (only if used in Romanian lobby-safe badge)
- **Technical Identifiers & Code Tokens**:
  - `EZ2Listen.exe`, `EZ2Listen-Setup-1.2.0-x64.exe`, `EZ2Listen-Portable-1.2.0-x64.exe`, `SHA256SUMS.txt`
  - `127.0.0.1`, `StreamProxy`, `localStorage`, `HttpOnly`, `openid email profile`, `drive.appdata`, `appDataFolder`, `ez2listen-profile-v1.json`, `now-playing.txt`, `preset=lobby-safe`, `/embed`, `Ctrl+Alt+L`, `Web Audio API`, `MediaSession`, `BiquadFilter`
  - `FLAC`, `AAC`, `MP3`, `OGG`, `PWA`, `OBS`, `NSIS`, `JSON`, `.json`, `.csv`, `.txt`, `PNG`, `DSP`, `DVR`, `CORS`, `ICY`, `HLS`, `Icecast`, `Mica`
  - Platform/browser names: `iOS`, `iPadOS`, `Android`, `macOS`, `Windows 11`, `iPhone`, `iPad`, `Safari`, `Chrome`, `Edge`, `Brave`, `Arc`, `Linux`, `GitHub`, `GitHub Actions`, `Google`, `Google Drive`, `Apple Music`, `Twitch`, `YouTube`, `Discord`
- **Broadcaster / Station / Provider Names**:
  - `Radio Paradise`, `Rondo Classic`, `Rondo Classic Klasu Pro`, `FluxFM`, `FluxFM 320k`, `SomaFM`, `FIP`, `Radio Swiss`, `Radio Swiss Jazz`, `Swiss Pop`, `KEXP`, `WQXR`, `Dublab`, `dublab`, `NTS`, `Nightride`, `Radio Browser`
- **Music Genre Proper Nouns / Standard Tags where internationally kept** (adapt descriptions naturally; keep genre names natural in target language, e.g. `Jazz`, `Blues`, `Soul`, `Funk`, `R&B`, `Hip-Hop`, `Techno`, `House`, `Trance`, `Tango`, `Salsa`, `Bossa Nova`, `Flamenco`, `Reggaeton`, `K-Pop`, `J-Pop`, `Bollywood`, `Ambient`).

---

## 4. Forbidden Content & Validation Rules

Every translation MUST satisfy **all** of these checks (enforced by tests and `verifier`):

1. **No Street Addresses**: NEVER mention any street address or words matching `/\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i`.
2. **No Prices / Currency / Points**: NEVER mention prices or words matching `/(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i`. EZ2Listen and EZ2Stay core usage must stay described as 100% free.
3. **No Legacy Brand**: NEVER include `/\b(youradio|you\.radio|uber\.radio)\b/i`.
4. **`{placeholder}` Parity**: Every `{var}` placeholder present in `EN_DICTIONARY` (e.g. `{minutes}`, `{email}`, `{brand}`, `{count}`, `{name}`, `{country}`, `{stationWord}`, `{source}`, `{category}`, `{genre}`, `{title}`, `{hz}`, `{flag}`, `{trackWord}`, `{time}`) MUST appear identically (exact variable name in `{...}`) in the corresponding translated string.
5. **Non-null `privacyPage.bindingLanguageNote`**: For every non-English locale, `privacyPage.bindingLanguageNote` MUST be a non-empty string translated into `<loc>` stating clearly that the English version of the Privacy Policy & Operator Information is the legally binding original in case of any discrepancy.
6. **Complete `SiteDictionary` Type Satisfaction**: `<loc>.ts` must satisfy `const <LOC>_DICTIONARY: SiteDictionary = ...` with zero missing keys, zero `as any`, and zero `@ts-ignore`.
7. **Diacritics & Encoding**: All files must be UTF-8 without BOM and use proper native diacritics/alphabet (never ASCII approximations like `Romania` without `â` in `ro.ts` or `Espanol` without `ñ`).

---

## 5. Step-by-Step Recipe for Adding One Language `<loc>`

Follow these exact steps inside each single-language chat:

### Step 1: Use `/goal` + `/swarm`
Spawn a lean 2-worker swarm (`translator-<loc>` and `verifier`) or coordinate directly:
- `translator-<loc>`:
  - Read `apps/web/src/lib/i18n/types.ts`, `apps/web/src/lib/i18n/messages/en.ts`, and `apps/web/src/lib/i18n/ROLLOUT.md`.
  - Create `apps/web/src/lib/i18n/messages/<loc>.ts` exporting `<LOC>_DICTIONARY: SiteDictionary` (e.g. `RO_DICTIONARY`, `ES_DICTIONARY`, ...).
  - Update `apps/web/src/lib/i18n/locales.ts`:
    - Add `'<loc>'` to `LOCALES`.
    - Add the `<loc>` entry from Section 2 to `LOCALE_META`.
  - Update `apps/web/src/lib/i18n/messages/index.ts`:
    - Import `<LOC>_DICTIONARY` from `./<loc>` and register `<loc>: <LOC>_DICTIONARY` in `DICTIONARIES`.
  - Check whether `apps/web/src/app/embed/page.tsx` or any localized route / test needs `<loc>` added if not already dynamic via `isLocale`/`LOCALES` (do not break existing EN tests).

### Step 2: Independent Verification (`verifier`)
The `verifier` worker checks:
1. `{placeholder}` parity script comparing every leaf string of `EN_DICTIONARY` vs `<LOC>_DICTIONARY`.
2. Forbidden regex checks (`FORBIDDEN_ADDRESS_REGEX`, `FORBIDDEN_PRICE_POINTS_REGEX`, `FORBIDDEN_YOURADIO_REGEX`) across `<loc>.ts`.
3. `privacyPage.bindingLanguageNote` is a non-empty string in `<loc>`.
4. Never-translate tokens (`ECHIPA DE TOCILARI S.R.L.`, `47591744`, `J40/2298/2023`, `contact@ez2listen.com`, `ez2stay.com`, `ez2listen.com`, `EZ2Listen.exe`, etc.) are preserved verbatim.
5. Full workspace checks pass after final edit:
   ```powershell
   npm run typecheck
   npm test
   npm run build:web
   ```

### Step 3: Commit & Push Immediately
Stage **only** the files touched in this task (never `git add -A`), commit with a conventional commit message, and push to `main`:
```powershell
git add apps/web/src/lib/i18n/locales.ts apps/web/src/lib/i18n/messages/index.ts apps/web/src/lib/i18n/messages/<loc>.ts
git commit -m "feat(i18n): add <NativeName> (<loc>) locale dictionary"
git push origin main
```
(Include any other file explicitly modified for `<loc>`, verified via `git status`.)

### Step 4: Spawn Next Language Conversation (if `<loc>` is not `hr`)
Determine `<next>` from the queue in Section 2:
`ro -> es -> de -> fr -> it -> pt -> pl -> el -> cs -> hr -> DONE`.

When `<loc>` is `hr` (the 10th and final target language, making all 11 locales `en` + 10 live), **DO NOT** spawn another conversation — verify all 11 locales are active in `LOCALES` and report completion to the user!

Otherwise, spawn the next conversation programmatically via `CreateConversation` in PowerShell 5.1 using UTF-8 bytes:

```powershell
$nextCode = "<next>"
$nextNative = "<NextNative>"

$promptText = @"
/goal /swarm

You are adding the $nextNative ($nextCode) localization to EZ2Listen (c:\Users\Wilhelm\Documents\Antigravity\EZ2Listen).

Read apps/web/src/lib/i18n/ROLLOUT.md, apps/web/src/lib/i18n/types.ts, apps/web/src/lib/i18n/messages/en.ts, apps/web/src/lib/i18n/locales.ts, and apps/web/src/lib/i18n/messages/index.ts first.

Follow the exact recipe in ROLLOUT.md for locale '$nextCode':
1. Spawn a swarm with translator-$nextCode and verifier.
2. Create apps/web/src/lib/i18n/messages/$nextCode.ts exporting <UPPER>_DICTIONARY: SiteDictionary with natural, idiomatic $nextNative translations, preserving all {placeholder} tokens, all Never-Translate tokens, zero street addresses, zero prices/EUR/Points, zero youradio references, and a non-null privacyPage.bindingLanguageNote stating English is legally binding.
3. Register '$nextCode' in apps/web/src/lib/i18n/locales.ts (LOCALES and LOCALE_META) and apps/web/src/lib/i18n/messages/index.ts (DICTIONARIES).
4. Have verifier independently verify placeholder parity, forbidden patterns, bindingLanguageNote, and run:
   npm run typecheck
   npm test
   npm run build:web
5. Commit ONLY the touched files and push to origin main.
6. Follow Step 4 of ROLLOUT.md to spawn the next language chat in the queue (or stop if '$nextCode' is 'hr' and all 11 locales are live).
"@

$bodyObj = @{
  projectId = $env:ANTIGRAVITY_PROJECT_ID
  title     = "EZ2Listen i18n — $nextNative ($nextCode)"
  model     = "pro"
  tags      = @("ez2listen-i18n", $nextCode)
  prompt    = @(@{ text = $promptText })
}

$jsonBody = $bodyObj | ConvertTo-Json -Depth 5
$utf8Bytes = [System.Text.Encoding]::UTF8.GetBytes($jsonBody)

$headers = @{
  "Content-Type"            = "application/json; charset=utf-8"
  "Connect-Protocol-Version" = "1"
  "x-antigravity-csrf-token" = $env:ANTIGRAVITY_CSRF_TOKEN
}

$response = Invoke-RestMethod `
  -Uri "http://$($env:ANTIGRAVITY_LS_ADDRESS)/product.v1.ConversationService/CreateConversation" `
  -Method Post `
  -Headers $headers `
  -Body $utf8Bytes

$response | ConvertTo-Json -Depth 5
```

> **Note**: If the terminal sandbox blocks localhost HTTP (`127.0.0.1` / `Port ... not allowed for HTTP` / HTTP 403), rerun only that `Invoke-RestMethod` command outside the sandbox or report the exact block so the user can approve it.
