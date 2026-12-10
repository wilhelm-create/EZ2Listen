export type AdaptiveGlassThemeMode = 'light' | 'dark';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface AdaptiveGlassTintResult {
  primaryHex: string;
  secondaryHex: string;
  primaryRgb: RgbColor;
  secondaryRgb: RgbColor;
  contrastAgainstSurface: number;
  source: 'artwork' | 'station-accent' | 'fallback';
  mode: AdaptiveGlassThemeMode;
}

export interface AdaptiveGlassCssVars {
  '--ez-adaptive-primary': string;
  '--ez-adaptive-secondary': string;
  '--ez-adaptive-tint-soft': string;
  '--ez-adaptive-tint-glow': string;
  '--ez-adaptive-border': string;
}

export const DEFAULT_ADAPTIVE_PRIMARY_HEX = '#3b6df6';
export const DEFAULT_ADAPTIVE_SECONDARY_HEX = '#8b5cf6';

const LIGHT_GLASS_SURFACE_RGB: RgbColor = { r: 248, g: 250, b: 252 }; // #f8fafc
const DARK_GLASS_SURFACE_RGB: RgbColor = { r: 15, g: 23, b: 42 }; // #0f172a

function clampByte(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(255, Math.round(value)));
}

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function parseHexColor(hex: string | null | undefined): RgbColor | null {
  if (!hex || typeof hex !== 'string') return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

export function rgbToHex(rgb: RgbColor): string {
  const toHex = (n: number): string => clampByte(n).toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RgbColor): HslColor {
  const r = clampByte(rgb.r) / 255;
  const g = clampByte(rgb.g) / 255;
  const b = clampByte(rgb.b) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  if (delta === 0) {
    return { h: 0, s: 0, l };
  }

  const s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let h = 0;
  if (max === r) {
    h = ((g - b) / delta + (g < b ? 6 : 0)) * 60;
  } else if (max === g) {
    h = ((b - r) / delta + 2) * 60;
  } else {
    h = ((r - g) / delta + 4) * 60;
  }

  return { h: (h + 360) % 360, s, l };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  const hue = ((h % 360) + 360) % 360;
  const sat = clampUnit(s);
  const light = clampUnit(l);

  if (sat === 0) {
    const gray = clampByte(light * 255);
    return { r: gray, g: gray, b: gray };
  }

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const hueToChannel = (tInput: number): number => {
    let t = tInput;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const hNorm = hue / 360;
  return {
    r: clampByte(hueToChannel(hNorm + 1 / 3) * 255),
    g: clampByte(hueToChannel(hNorm) * 255),
    b: clampByte(hueToChannel(hNorm - 1 / 3) * 255),
  };
}

function srgbChannelToLinear(channelByte: number): number {
  const normalized = clampByte(channelByte) / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

/**
 * WCAG 2.1 relative luminance in [0, 1].
 */
export function relativeLuminance(rgb: RgbColor): number {
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG 2.1 contrast ratio in [1, 21].
 */
export function contrastRatio(a: RgbColor, b: RgbColor): number {
  const lumA = relativeLuminance(a);
  const lumB = relativeLuminance(b);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Prevents green/emerald/teal shifts to stay faithful to Nano Banana 3
 * diaphanous pastel sky / indigo / orchid / rose glass tokens.
 */
export function suppressHarshGreenHue(rgb: RgbColor): RgbColor {
  const hsl = rgbToHsl(rgb);
  if (hsl.s < 0.08) {
    return rgb;
  }
  // Shift green/emerald/teal band (78°..175°) into cool sky-sapphire (214°..238°)
  if (hsl.h >= 78 && hsl.h <= 175) {
    const progress = (hsl.h - 78) / (175 - 78);
    const mappedHue = 214 + progress * 24;
    return hslToRgb(mappedHue, Math.min(hsl.s, 0.62), hsl.l);
  }
  return rgb;
}

/**
 * Clamps a sampled or accent color so it remains subtle (non-neon) and satisfies
 * WCAG AA (>= minContrast, default 4.5:1) against the active light/dark glass surface.
 */
export function clampTintForWcag(
  rgb: RgbColor,
  mode: AdaptiveGlassThemeMode,
  minContrast = 4.5,
): RgbColor {
  const safeRgb = suppressHarshGreenHue(rgb);
  const surface = mode === 'dark' ? DARK_GLASS_SURFACE_RGB : LIGHT_GLASS_SURFACE_RGB;
  const hsl = rgbToHsl(safeRgb);

  const maxSaturation = mode === 'dark' ? 0.72 : 0.68;
  const minSaturation = hsl.s < 0.06 ? 0.28 : 0.34;
  const clampedS = Math.max(minSaturation, Math.min(maxSaturation, hsl.s));
  const safeHue = hsl.s < 0.06 ? 226 : hsl.h;

  let currentL = mode === 'dark' ? Math.max(hsl.l, 0.64) : Math.min(hsl.l, 0.48);
  let candidate = hslToRgb(safeHue, clampedS, currentL);

  for (let step = 0; step < 36; step += 1) {
    if (contrastRatio(candidate, surface) >= minContrast) {
      return candidate;
    }
    currentL = mode === 'dark' ? Math.min(0.92, currentL + 0.025) : Math.max(0.16, currentL - 0.025);
    candidate = hslToRgb(safeHue, clampedS, currentL);
  }

  return candidate;
}

export interface ComputeAdaptiveGlassTintInput {
  sampledRgb?: RgbColor | null;
  accentPrimary?: string | null;
  accentSecondary?: string | null;
  mode: AdaptiveGlassThemeMode;
}

export function computeAdaptiveGlassTint(
  input: ComputeAdaptiveGlassTintInput,
): AdaptiveGlassTintResult {
  const fallbackPrimary = parseHexColor(DEFAULT_ADAPTIVE_PRIMARY_HEX) ?? { r: 59, g: 109, b: 246 };
  const fallbackSecondary =
    parseHexColor(DEFAULT_ADAPTIVE_SECONDARY_HEX) ?? { r: 139, g: 92, b: 246 };

  const parsedPrimary = parseHexColor(input.accentPrimary);
  const parsedSecondary = parseHexColor(input.accentSecondary);

  let rawPrimary: RgbColor = fallbackPrimary;
  let source: AdaptiveGlassTintResult['source'] = 'fallback';

  if (
    input.sampledRgb &&
    Number.isFinite(input.sampledRgb.r) &&
    Number.isFinite(input.sampledRgb.g) &&
    Number.isFinite(input.sampledRgb.b)
  ) {
    rawPrimary = {
      r: clampByte(input.sampledRgb.r),
      g: clampByte(input.sampledRgb.g),
      b: clampByte(input.sampledRgb.b),
    };
    source = 'artwork';
  } else if (parsedPrimary) {
    rawPrimary = parsedPrimary;
    source = 'station-accent';
  }

  const primaryRgb = clampTintForWcag(rawPrimary, input.mode, 4.5);

  let rawSecondary: RgbColor;
  if (parsedSecondary) {
    rawSecondary = parsedSecondary;
  } else if (source === 'artwork' || source === 'station-accent') {
    const primaryHsl = rgbToHsl(primaryRgb);
    rawSecondary = hslToRgb((primaryHsl.h + 28) % 360, primaryHsl.s, primaryHsl.l);
  } else {
    rawSecondary = fallbackSecondary;
  }

  const secondaryRgb = clampTintForWcag(rawSecondary, input.mode, 4.5);
  const surface = input.mode === 'dark' ? DARK_GLASS_SURFACE_RGB : LIGHT_GLASS_SURFACE_RGB;

  return {
    primaryHex: rgbToHex(primaryRgb),
    secondaryHex: rgbToHex(secondaryRgb),
    primaryRgb,
    secondaryRgb,
    contrastAgainstSurface: contrastRatio(primaryRgb, surface),
    source,
    mode: input.mode,
  };
}

export function buildAdaptiveGlassCssVars(tint: AdaptiveGlassTintResult): AdaptiveGlassCssVars {
  const { primaryRgb, secondaryRgb, mode } = tint;
  const softAlpha = mode === 'dark' ? 0.16 : 0.085;
  const glowAlpha = mode === 'dark' ? 0.22 : 0.11;
  const borderAlpha = mode === 'dark' ? 0.34 : 0.24;

  return {
    '--ez-adaptive-primary': tint.primaryHex,
    '--ez-adaptive-secondary': tint.secondaryHex,
    '--ez-adaptive-tint-soft': `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, ${softAlpha})`,
    '--ez-adaptive-tint-glow': `rgba(${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}, ${glowAlpha})`,
    '--ez-adaptive-border': `rgba(${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}, ${borderAlpha})`,
  };
}

/**
 * Extracts a representative dominant color from raw RGBA canvas pixels.
 * Ignores transparent, near-black, and near-white pixels for cleaner glass tinting.
 */
export function extractDominantColorFromPixels(pixels: Uint8ClampedArray): RgbColor | null {
  if (pixels.length < 4) return null;

  let totalWeight = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  for (let i = 0; i <= pixels.length - 4; i += 4) {
    const r = pixels[i] ?? 0;
    const g = pixels[i + 1] ?? 0;
    const b = pixels[i + 2] ?? 0;
    const a = pixels[i + 3] ?? 0;

    if (a < 140) continue;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    // Skip washed-out whites and crushed blacks
    if (max > 246 && min > 236) continue;
    if (max < 20) continue;

    const chroma = (max - min) / 255;
    const weight = 0.25 + chroma * 1.75;
    sumR += r * weight;
    sumG += g * weight;
    sumB += b * weight;
    totalWeight += weight;
  }

  if (totalWeight <= 0) return null;

  return {
    r: clampByte(sumR / totalWeight),
    g: clampByte(sumG / totalWeight),
    b: clampByte(sumB / totalWeight),
  };
}

export interface SampleArtworkOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/**
 * Lightweight, CORS-safe offscreen Canvas artwork color sampler.
 * Returns null gracefully if running on SSR, image fails to load, or canvas is CORS-tainted.
 */
export async function sampleArtworkDominantColor(
  artworkUrl: string | null | undefined,
  options?: SampleArtworkOptions,
): Promise<RgbColor | null> {
  if (!artworkUrl || typeof artworkUrl !== 'string') return null;
  const trimmed = artworkUrl.trim();
  if (!trimmed) return null;
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  if (options?.signal?.aborted) return null;

  const timeoutMs = Math.max(400, Math.min(8000, options?.timeoutMs ?? 2500));

  return new Promise<RgbColor | null>((resolve) => {
    let settled = false;
    const finish = (value: RgbColor | null): void => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (options?.signal) {
        options.signal.removeEventListener('abort', onAbort);
      }
      resolve(value);
    };

    const onAbort = (): void => finish(null);
    if (options?.signal) {
      options.signal.addEventListener('abort', onAbort, { once: true });
    }

    const timerId = window.setTimeout(() => finish(null), timeoutMs);

    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const size = 24;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            finish(null);
            return;
          }
          ctx.drawImage(img, 0, 0, size, size);
          const imageData = ctx.getImageData(0, 0, size, size);
          finish(extractDominantColorFromPixels(imageData.data));
        } catch {
          // SecurityError on CORS-restricted artwork — fall back cleanly to station accent
          finish(null);
        }
      };

      img.onerror = () => finish(null);
      img.src = trimmed;
    } catch {
      finish(null);
    }
  });
}
