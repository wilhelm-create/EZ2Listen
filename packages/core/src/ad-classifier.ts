import { AD_KEYWORDS, AD_URL_PATTERNS, JINGLE_KEYWORDS, PROVIDER_METADATA } from './constants';
import type { AdDetectionResult, AdFreeTier, ProviderId } from './types';

const VERIFIED_ZERO_AD_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'radioparadise',
  'flacradio',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'nts',
  'nightride',
  'rondo',
  'fluxfm',
  'kexp',
  'wqxr',
  'dublab',
  'concertzender',
  'publicradio',
  'indieradio',
]);

const CURATED_PROTECTED_HINTS: readonly string[] = [
  'ad-free',
  'ad free',
  'no ads',
  'commercial-free',
  'commercial free',
  'public radio',
  'public service',
  'cultural',
  'classical',
  'romania cultural',
  'romania muzical',
  'românia cultural',
  'românia muzical',
  'radio france',
  'srg-ssr',
  'bbc',
  'npr',
  'non-commercial',
  'listener supported',
  'listener-supported',
];

const COMMERCIAL_HINTS: readonly string[] = [
  'commercial',
  'sponsored',
  'ads',
  'advert',
  'top 40 hits',
];

const SCTE35_MARKERS: readonly string[] = [
  'ext-x-cue-out',
  'ext-x-daterange',
  'scte35',
  'scte-35',
  'ad-insertion',
];

export function isAdUrl(url: string): boolean {
  const normalized = url.trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return AD_URL_PATTERNS.some((pattern) => normalized.includes(pattern));
}

export function isLikelyJingle(rawStreamTitle: string, stationName?: string): boolean {
  const normalized = rawStreamTitle.trim().toLowerCase();
  if (!normalized) {
    return true;
  }

  for (const keyword of JINGLE_KEYWORDS) {
    if (normalized.includes(keyword)) {
      return true;
    }
  }

  if (stationName) {
    const cleanStation = stationName.trim().toLowerCase();
    if (cleanStation.length >= 3) {
      if (normalized === cleanStation) {
        return true;
      }
      if (
        normalized === `${cleanStation} live` ||
        normalized === `${cleanStation} - live` ||
        normalized === `${cleanStation} fm` ||
        normalized === `${cleanStation} radio`
      ) {
        return true;
      }
    }
  }

  return false;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const AD_KEYWORD_PATTERNS = AD_KEYWORDS.map((keyword) => ({
  keyword,
  regex: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(keyword)}(?![\\p{L}\\p{N}])`, 'iu'),
}));

export function detectAdBreak(rawStreamTitle: string, stationName?: string): AdDetectionResult {
  const trimmed = rawStreamTitle.trim();
  if (!trimmed) {
    return {
      isAd: false,
      confidence: 0,
      layer: 'none',
    };
  }

  const lower = trimmed.toLowerCase();

  for (const marker of SCTE35_MARKERS) {
    if (lower.includes(marker)) {
      return {
        isAd: true,
        confidence: 0.98,
        reason: `Detected HLS/SCTE-35 ad marker: ${marker}`,
        layer: 'hls_scte35',
      };
    }
  }

  if (isAdUrl(trimmed)) {
    return {
      isAd: true,
      confidence: 0.95,
      reason: 'Detected known ad-insertion URL pattern in metadata',
      layer: 'icy_metadata',
    };
  }

  for (const { keyword, regex } of AD_KEYWORD_PATTERNS) {
    if (regex.test(trimmed)) {
      return {
        isAd: true,
        confidence: 0.92,
        reason: `Matched ad keyword: ${keyword}`,
        layer: 'icy_metadata',
      };
    }
  }

  if (isLikelyJingle(trimmed, stationName)) {
    return {
      isAd: false,
      confidence: 0.4,
      reason: 'Station ID or jingle detected',
      layer: 'icy_metadata',
    };
  }

  return {
    isAd: false,
    confidence: 0,
    layer: 'none',
  };
}

export function classifyAdFreeTier(input: {
  providerId: ProviderId;
  name?: string;
  tags?: string[];
  url?: string;
}): AdFreeTier {
  if (input.providerId === 'soundscape') {
    return 'royalty_free_safe';
  }

  if (input.url && isAdUrl(input.url)) {
    return 'unverified_commercial';
  }

  if (VERIFIED_ZERO_AD_PROVIDERS.has(input.providerId)) {
    return 'verified_zero_ads';
  }

  const haystack = [input.name ?? '', ...(input.tags ?? []), input.url ?? '']
    .join(' ')
    .toLowerCase();

  if (COMMERCIAL_HINTS.some((hint) => haystack.includes(hint))) {
    return 'unverified_commercial';
  }

  if (CURATED_PROTECTED_HINTS.some((hint) => haystack.includes(hint))) {
    return 'curated_protected';
  }

  if (input.providerId === 'radiobrowser') {
    return 'unverified_commercial';
  }

  return PROVIDER_METADATA[input.providerId].defaultAdFreeTier;
}
