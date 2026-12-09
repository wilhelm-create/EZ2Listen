# EZ2Listen Brand Guidelines — Diaphanous Acoustic Glass

Official design-system and visual-identity reference for **EZ2Listen** (`https://ez2listen.com` • `@ez2listen`).

---

## 1. Brand Essence & Motif

EZ2Listen's visual identity is built around **Diaphanous Acoustic Glass**:

- **Core Motif:** Three intertwined, translucent acoustic soundwave ribbons suspended inside a frosted, refractive liquid-glass squircle (`rx="116"` on a `512 × 512` coordinate grid, with an inset chromatic glass rim `rx="98"`).
- **Harmonic Center:** Centered vertical harmonic bars (`5` bars in the `512 × 512` vector brand marks and lockups; `3` compact bars in the UI `<BrandLogo />` badge) framed by a soft diaphanous radial halo.
- **Dual-Atmosphere Philosophy:**
  - **Dawn Opal (Light Mode):** Airy, luminous frosted pastel glass over soft sky, periwinkle, orchid, and petal-rose atmospheric washes.
  - **Nocturnal Aurora (Dark Mode):** Deep midnight navy canvas (`#0b1020`) illuminated by astral sky, electric indigo, amethyst silk, and rose nebula refractions.
- **Strict ZERO GREEN Rule:** Green, emerald, lime, teal, and mint colors are **strictly forbidden** across all CSS tokens, Tailwind utility classes, SVG stops, and raster brand assets (`GREEN_CLASS_REGEX` is enforced in automated tests).

---

## 2. Master Assets & Source Files

### Nano Banana 3 Master Renders (`marketing/ez2listen-brand-kit/nanobanana3/`)

| File | Purpose |
| :--- | :--- |
| `marketing/ez2listen-brand-kit/nanobanana3/logo-light-1024.png` | Master 1024 px **Dawn Opal** (Light) Diaphanous Acoustic Glass logo mark render |
| `marketing/ez2listen-brand-kit/nanobanana3/logo-dark-1024.png` | Master 1024 px **Nocturnal Aurora** (Dark) Diaphanous Acoustic Glass logo mark render |
| `marketing/ez2listen-brand-kit/nanobanana3/backdrop-light.png` | Master **Dawn Opal** (Light) refractive aura backdrop |
| `marketing/ez2listen-brand-kit/nanobanana3/backdrop-dark.png` | Master **Nocturnal Aurora** (Dark) refractive aura backdrop |

### Vector SVGs (`apps/web/public/`)

| File | Dimensions / Behavior | Usage |
| :--- | :--- | :--- |
| `apps/web/public/brand/logo-mark-light.svg` | `512 × 512` (`viewBox="0 0 512 512"`) | Light-mode standalone squircle mark |
| `apps/web/public/brand/logo-mark-dark.svg` | `512 × 512` (`viewBox="0 0 512 512"`) | Dark-mode standalone squircle mark |
| `apps/web/public/brand/logo-lockup-light.svg` | `640 × 160` (`viewBox="0 0 640 160"`) | Light-mode horizontal mark + `EZ2Listen` wordmark |
| `apps/web/public/brand/logo-lockup-dark.svg` | `640 × 160` (`viewBox="0 0 640 160"`) | Dark-mode horizontal mark + `EZ2Listen` wordmark |
| `apps/web/public/icons/icon.svg` | `viewBox="0 0 512 512"` (adaptive) | Adaptive favicon reacting to `@media (prefers-color-scheme: light)` and `(prefers-color-scheme: dark)` |
| `apps/web/public/icons/icon-192.svg` | `192 × 192` | Scalable PWA vector icon (192 px target) |
| `apps/web/public/icons/icon-512.svg` | `512 × 512` | Scalable PWA vector icon (512 px target) |

### React Components

- **Web App:** `apps/web/src/components/BrandLogo.tsx` (`BrandLogo`, sizes `'xs' | 'sm' | 'md' | 'lg'`, optional `showWordmark`, defaults to `true`)
- **Desktop App:** `apps/desktop/src/renderer/components/BrandLogo.tsx` (`BrandLogo`, sizes `'xs' | 'sm' | 'md' | 'lg'`, optional `showWordmark`, defaults to `false`)

---

## 3. Dual-Theme Color System

All color tokens below are copied verbatim from `apps/web/src/app/globals.css` (`:root` and `html.dark`) and the SVG brand marks.

### Dawn Opal (Light Mode — `:root`)

| Token / Role | Name | Exact Value (OKLCH / HEX / RGBA) |
| :--- | :--- | :--- |
| `--ez-bg` | Canvas Background | `oklch(0.975 0.01 255)` |
| SVG Base Gradient | Light Squircle Base | `#f6f8fd` → `#eef2ff` → `#f5efff` |
| `--ez-surface` | Primary Surface | `oklch(0.99 0.004 255)` |
| `--ez-surface-soft` | Soft Surface | `oklch(0.955 0.014 255)` |
| `--ez-border` | Hairline Border | `rgba(30, 41, 59, 0.08)` |
| `--ez-ink` | Primary Ink | `oklch(0.22 0.025 260)` |
| `--ez-ink-muted` | Muted Ink | `oklch(0.46 0.025 260)` |
| `--ez-accent` | Sapphire Accent | `oklch(0.55 0.18 258)` (`#3b6df6`) |
| `--ez-accent-strong` | Strong Accent | `oklch(0.48 0.2 258)` |
| `--ez-accent-soft` | Soft Accent Wash | `oklch(0.93 0.04 255)` |
| `--ez-lavender` | Lavender Accent | `oklch(0.62 0.16 286)` |
| `--ez-stream-sky` | Celeste Mist | `#7dd3fc` |
| `--ez-stream-iris` | Periwinkle Iris | `#818cf8` |
| Brand Stop 0% | Sapphire Accent | `#3b6df6` |
| `--ez-stream-orchid` | Orchid Veil | `#c084fc` |
| `--ez-stream-rose` | Petal Blush | `#f472b6` |
| `--ez-glass-border-highlight` | Specular Rim | `rgba(255, 255, 255, 0.88)` |
| `--ez-glass-chromatic-inset` | Chromatic Inset | `inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 0 -1px 0 rgba(192, 132, 252, 0.16)` |

### Nocturnal Aurora (Dark Mode — `html.dark`)

| Token / Role | Name | Exact Value (OKLCH / HEX / RGBA) |
| :--- | :--- | :--- |
| Midnight Canvas Base | Dark Canvas / `.dark .ez-pastel-canvas` | `#0b1020` |
| `--ez-bg` | Canvas Background | `oklch(0.145 0.022 262)` |
| SVG Base Gradient | Dark Squircle Base | `#0b1020` → `#0f162e` → `#141b36` |
| `--ez-surface` | Primary Surface | `oklch(0.195 0.024 262)` |
| `--ez-surface-soft` | Soft Surface | `oklch(0.235 0.028 262)` |
| `--ez-border` | Hairline Border | `rgba(148, 163, 184, 0.16)` |
| `--ez-ink` | Primary Ink | `oklch(0.95 0.008 255)` |
| `--ez-ink-muted` | Muted Ink | `oklch(0.72 0.02 258)` |
| `--ez-accent` | Indigo Accent | `oklch(0.66 0.18 258)` |
| `--ez-accent-strong` | Strong Accent | `oklch(0.58 0.2 258)` |
| `--ez-accent-soft` | Soft Accent Wash | `oklch(0.28 0.07 258)` |
| `--ez-lavender` | Lavender Accent | `oklch(0.68 0.16 286)` |
| `--ez-stream-sky` | Astral Sky | `#38bdf8` |
| `--ez-stream-iris` | Electric Indigo | `#6366f1` |
| `--ez-stream-orchid` | Amethyst Silk | `#a855f7` |
| `--ez-stream-rose` | Rose Nebula | `#ec4899` |
| `--ez-glass-border-highlight` | Specular Rim | `rgba(165, 180, 252, 0.20)` |
| `--ez-glass-chromatic-inset` | Chromatic Inset | `inset 0 1px 0 rgba(255, 255, 255, 0.11), inset 0 -1px 0 rgba(167, 139, 250, 0.10)` |

---

## 4. Intertwined Gradient Recipes

### Brand Signature Gradient (`--ez-brand-gradient`)

```css
/* Light Mode (Dawn Opal) */
--ez-brand-gradient: linear-gradient(135deg, #3b6df6 0%, #8b5cf6 52%, #ec4899 100%);

/* Dark Mode (Nocturnal Aurora) */
--ez-brand-gradient: linear-gradient(135deg, #7dd3fc 0%, #c084fc 52%, #f472b6 100%);
```

### Brand Text Gradient (`.ez-brand-text-gradient`)

```css
.ez-brand-text-gradient {
  background-image: var(--ez-brand-gradient);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
```

### 5-Layer Diaphanous Aura Mesh Canvas (`.ez-pastel-canvas` / `.ez-mesh-bg`)

```css
.ez-pastel-canvas,
.ez-mesh-bg {
  background:
    radial-gradient(58% 46% at 8% 6%, oklch(0.89 0.075 225 / 0.62), transparent 64%),
    radial-gradient(50% 42% at 52% 16%, oklch(0.88 0.075 268 / 0.48), transparent 62%),
    radial-gradient(54% 46% at 92% 12%, oklch(0.89 0.08 298 / 0.50), transparent 64%),
    radial-gradient(56% 48% at 78% 92%, oklch(0.91 0.068 345 / 0.44), transparent 66%),
    radial-gradient(54% 48% at 16% 88%, oklch(0.90 0.065 252 / 0.46), transparent 66%),
    var(--ez-bg);
  color: var(--ez-ink);
}

.dark .ez-pastel-canvas,
.dark .ez-mesh-bg {
  background:
    radial-gradient(58% 46% at 8% 6%, oklch(0.30 0.10 228 / 0.44), transparent 64%),
    radial-gradient(50% 42% at 52% 16%, oklch(0.28 0.105 268 / 0.36), transparent 62%),
    radial-gradient(54% 46% at 92% 12%, oklch(0.28 0.11 298 / 0.38), transparent 64%),
    radial-gradient(56% 48% at 78% 92%, oklch(0.26 0.095 345 / 0.32), transparent 66%),
    radial-gradient(54% 48% at 16% 88%, oklch(0.27 0.095 252 / 0.36), transparent 66%),
    #0b1020;
  color: var(--ez-ink);
}
```

---

## 5. Glassmorphism Elevation Tokens

All elevated UI surfaces in `apps/web/src/app/globals.css` combine directional frosted backgrounds, high-saturation backdrop blur, specular highlight borders (`--ez-glass-border-highlight`), and chromatic inset shadows (`--ez-glass-chromatic-inset`).

| Class | Role | Backdrop Filter | Light Surface Gradient | Dark Surface Gradient |
| :--- | :--- | :--- | :--- | :--- |
| `.apple-glass`, `.ez-glass` | Primary frosted panels & headers | `blur(28px) saturate(190%)` | `135deg`: `rgba(255,255,255,0.82)` → `rgba(240,247,255,0.66)` → `rgba(248,242,255,0.58)` | `135deg`: `rgba(24,33,56,0.84)` → `rgba(19,26,46,0.76)` → `rgba(28,22,52,0.72)` |
| `.apple-glass-card`, `.ez-glass-card` | Station & content cards | `blur(28px) saturate(190%)` | `145deg`: `rgba(255,255,255,0.78)` → `rgba(243,248,255,0.62)` → `rgba(250,243,255,0.52)` | `145deg`: `rgba(26,35,59,0.80)` → `rgba(20,27,48,0.70)` → `rgba(29,23,54,0.64)` |
| `.apple-glass-pill` | Filter pills & compact badges | `blur(28px) saturate(190%)` | `135deg`: `rgba(255,255,255,0.80)` → `rgba(241,246,255,0.68)` → `rgba(249,243,255,0.62)` | `135deg`: `rgba(28,38,64,0.82)` → `rgba(22,30,52,0.76)` → `rgba(31,25,58,0.74)` |
| `.apple-glass-dock` | Persistent floating audio dock | `blur(32px) saturate(195%)` | `135deg`: `rgba(255,255,255,0.90)` → `rgba(242,247,255,0.82)` → `rgba(250,244,255,0.76)` | `135deg`: `rgba(22,31,54,0.92)` → `rgba(17,24,44,0.86)` → `rgba(26,21,50,0.84)` |

### Reduced-Transparency & Fallback Rules

- **`@supports not (backdrop-filter: blur(1px))`:** Falls back to solid translucent surfaces (`rgba(255, 255, 255, 0.94)` in light mode, `rgba(17, 24, 42, 0.95)` in dark mode).
- **`@media (prefers-reduced-transparency: reduce)`:** Disables `backdrop-filter: none` (`-webkit-backdrop-filter: none`) and switches to high-opacity surfaces (`rgba(255, 255, 255, 0.95)` in light mode, `rgba(17, 24, 42, 0.96)` in dark mode) for legibility and accessibility.

---

## 6. Typography & Wordmark Usage

- **Canonical Wordmark:** Always render **`EZ2Listen`** as a single contiguous string (never `EZ 2 Listen`, `Ez2listen`, or `ez2-listen` in brand headings).
- **Gradient Numeral `2`:**
  - Light mode: `linear-gradient` across `#3b6df6` → `#8b5cf6` → `#ec4899`.
  - Dark mode: `linear-gradient` across `#7dd3fc` → `#c084fc` → `#f472b6`.
  - Surrounding letters `EZ` and `Listen` render in high-contrast ink (`#0f172a` / `text-slate-900` in light mode; `#ffffff` / `dark:text-white` in dark mode).
- **Typeface & Tracking:** `'Plus Jakarta Sans', 'Space Grotesk', 'Inter', 'SF Pro Display', 'Segoe UI', system-ui, -apple-system, sans-serif`, bold (`font-weight: 700`), tight tracking (`tracking-tight` in React, `letter-spacing: -2.4` at `76px` SVG lockup scale).
- **Safe Clearspace:** Maintain a minimum clearspace of `0.25 ×` the squircle mark width on all four sides of the standalone mark or horizontal lockup. For circular social avatars, keep the squircle and wordmark within the inner `75%` safe diameter.
- **Forbidden Colors:** Never introduce green, emerald, lime, teal, or mint hues into the logo, wordmark, UI badges, gradients, or marketing backdrops.

---

## 7. Brand Kit Regeneration

Run the automated Chromium/Playwright generator to rebuild all marketing raster assets, Web PWA icons, and Windows 11 Desktop icons and verify PNG `IHDR` dimensions:

```bash
node scripts/generate-brand-kit.mjs
```
