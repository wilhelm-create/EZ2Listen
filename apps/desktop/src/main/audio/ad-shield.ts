import { EventEmitter } from 'node:events';
import {
  AD_KEYWORDS,
  AD_URL_PATTERNS,
  JINGLE_KEYWORDS,
  detectAdBreak,
  isAdUrl as coreIsAdUrl,
  isLikelyJingle,
  type AdDetectionResult,
  type AdFreeTier,
  type AdShieldMode,
} from '@ez2listen/core';

export interface HlsStripResult {
  cleanedPlaylist: string;
  strippedSegments: number;
}

export interface AdShieldEngineOptions {
  mode?: AdShieldMode;
  manualSkipCooldownMs?: number;
  silenceDropConsecutiveThreshold?: number;
  silenceZeroRatioThreshold?: number;
}

const EXTRA_AD_URL_PATTERNS: readonly string[] = [
  '/ads/',
  '/ad/',
  'adbreak',
  'adserver',
  'interstitial',
  'scte35',
  'spot_ad',
  'commercial',
];

const CLEAN_RESULT: AdDetectionResult = {
  isAd: false,
  confidence: 0,
  layer: 'none',
};

function normalizeForKeywordMatch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesWordBoundary(normalizedHaystack: string, normalizedKeyword: string): boolean {
  if (!normalizedKeyword) {
    return false;
  }
  const regex = new RegExp(`\\b${escapeRegExp(normalizedKeyword)}\\b`, 'i');
  return regex.test(normalizedHaystack);
}

export function isAdUrl(url: string): boolean {
  const lower = url.trim().toLowerCase();
  if (!lower) {
    return false;
  }

  if (coreIsAdUrl(lower)) {
    return true;
  }

  for (const pattern of AD_URL_PATTERNS) {
    if (lower.includes(pattern.toLowerCase())) {
      return true;
    }
  }

  for (const pattern of EXTRA_AD_URL_PATTERNS) {
    if (lower.includes(pattern)) {
      return true;
    }
  }

  return false;
}

export function detectMetadataAdBreak(
  rawStreamTitle: string,
  stationName?: string,
): AdDetectionResult {
  const trimmed = rawStreamTitle.trim();
  if (!trimmed) {
    return { ...CLEAN_RESULT };
  }

  const coreResult = detectAdBreak(trimmed, stationName);
  if (coreResult.isAd && !coreResult.reason?.startsWith('Matched ad keyword: ')) {
    return coreResult;
  }

  // Diacritic-folded word-boundary check for ad/break keywords (prevents substring false positives)
  const normalized = normalizeForKeywordMatch(trimmed);
  for (const keyword of AD_KEYWORDS) {
    const normKeyword = normalizeForKeywordMatch(keyword);
    if (normKeyword && matchesWordBoundary(normalized, normKeyword)) {
      return {
        isAd: true,
        confidence: 0.92,
        reason: `Stream break keyword matched: "${keyword}"`,
        layer: 'icy_metadata',
      };
    }
  }

  if (isAdUrl(trimmed)) {
    return {
      isAd: true,
      confidence: 0.9,
      reason: 'External break URL detected in stream metadata',
      layer: 'icy_metadata',
    };
  }

  if (isLikelyJingle(trimmed, stationName)) {
    const matchedJingleWordBoundary = JINGLE_KEYWORDS.some((keyword) =>
      matchesWordBoundary(normalized, normalizeForKeywordMatch(keyword)),
    );
    const cleanStation = stationName?.trim().toLowerCase() ?? '';
    const matchesStationName =
      cleanStation.length >= 3 &&
      (normalized === cleanStation ||
        normalized === `${cleanStation} live` ||
        normalized === `${cleanStation} - live` ||
        normalized === `${cleanStation} fm` ||
        normalized === `${cleanStation} radio`);

    if (matchedJingleWordBoundary || matchesStationName) {
      return {
        isAd: false,
        confidence: 0.4,
        reason: 'Station jingle/bumper',
        layer: 'icy_metadata',
      };
    }
  }

  return { ...CLEAN_RESULT };
}

function resolveRelativeUrl(uri: string, baseUrl: string): string {
  try {
    return new URL(uri, baseUrl).toString();
  } catch {
    return uri;
  }
}

function rewriteTagUriAttribute(line: string, baseUrl: string): string {
  return line.replace(/URI="([^"]+)"/i, (_match: string, uriValue: string) => {
    const resolved = resolveRelativeUrl(uriValue, baseUrl);
    return `URI="${resolved}"`;
  });
}

function isSegmentMetaTag(line: string): boolean {
  return (
    line.startsWith('#EXTINF:') ||
    line.startsWith('#EXT-X-BYTERANGE:') ||
    line.startsWith('#EXT-X-PROGRAM-DATE-TIME:') ||
    line.startsWith('#EXT-X-BITRATE:')
  );
}

/**
 * Layer 2: Stream Continuity HLS playlist normalizer for community streams.
 * Filters interstitial/break cue markers (`#EXT-X-CUE-OUT`..`#EXT-X-CUE-IN`,
 * `#EXT-X-DATERANGE` break markers, and non-program segment URLs) while resolving
 * relative segment & tag URLs against `baseUrl`.
 */
export function stripHlsAds(
  m3u8Text: string,
  baseUrl: string,
  skipAdStripping = false,
): HlsStripResult {
  const lines = m3u8Text.split(/\r?\n/);
  const output: string[] = [];
  let pendingSegmentTags: string[] = [];
  let inCueAdBlock = false;
  let inDateRangeAdBlock = false;
  let strippedInDateRange = 0;
  let strippedSegments = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }

    const upper = line.toUpperCase();

    if (!skipAdStripping && upper.startsWith('#EXT-X-CUE-OUT')) {
      inCueAdBlock = true;
      pendingSegmentTags = [];
      continue;
    }

    if (!skipAdStripping && upper.startsWith('#EXT-X-CUE-IN')) {
      inCueAdBlock = false;
      inDateRangeAdBlock = false;
      strippedInDateRange = 0;
      pendingSegmentTags = [];
      continue;
    }

    if (!skipAdStripping && (upper.startsWith('#EXT-X-OATCLS-SCTE35') || upper.startsWith('#EXT-X-SCTE35'))) {
      inCueAdBlock = true;
      pendingSegmentTags = [];
      continue;
    }

    if (!skipAdStripping && upper.startsWith('#EXT-X-DATERANGE:')) {
      const hasInterstitial =
        upper.includes('CLASS="COM.APPLE.HLS.INTERSTITIAL"') ||
        upper.includes('X-ASSET-URI=');
      const hasScte35Out = upper.includes('SCTE35-OUT');
      const hasScte35In = upper.includes('SCTE35-IN');

      if (hasInterstitial) {
        pendingSegmentTags = [];
        continue;
      }

      if (hasScte35Out && !hasScte35In) {
        inDateRangeAdBlock = true;
        strippedInDateRange = 0;
        pendingSegmentTags = [];
        continue;
      }

      if (hasScte35In) {
        inDateRangeAdBlock = false;
        inCueAdBlock = false;
        strippedInDateRange = 0;
        pendingSegmentTags = [];
        continue;
      }
    }

    if (upper.startsWith('#EXT-X-DISCONTINUITY')) {
      if (inDateRangeAdBlock && !inCueAdBlock && strippedInDateRange > 0) {
        inDateRangeAdBlock = false;
        strippedInDateRange = 0;
        pendingSegmentTags = [];
        continue;
      }
      if (inCueAdBlock || inDateRangeAdBlock) {
        pendingSegmentTags = [];
        continue;
      }
      output.push(line);
      continue;
    }

    if (line.startsWith('#')) {
      if (isSegmentMetaTag(upper)) {
        if (inCueAdBlock || inDateRangeAdBlock) {
          // Drop segment metadata inside ad breaks
          continue;
        }
        pendingSegmentTags.push(line);
        continue;
      }

      if (inCueAdBlock) {
        continue;
      }

      if (line.includes('URI="')) {
        output.push(rewriteTagUriAttribute(line, baseUrl));
      } else {
        output.push(line);
      }
      continue;
    }

    // Non-comment URI line (segment or variant playlist)
    const resolvedUrl = resolveRelativeUrl(line, baseUrl);
    const isAdSegment = !skipAdStripping && (inCueAdBlock || inDateRangeAdBlock || isAdUrl(resolvedUrl));

    if (isAdSegment) {
      strippedSegments += 1;
      if (inDateRangeAdBlock) {
        strippedInDateRange += 1;
      }
      pendingSegmentTags = [];
      continue;
    }

    if (pendingSegmentTags.length > 0) {
      output.push(...pendingSegmentTags);
      pendingSegmentTags = [];
    }
    output.push(resolvedUrl);
  }

  return {
    cleanedPlaylist: output.join('\n'),
    strippedSegments,
  };
}

/**
 * Stream Continuity & Break Music Bridge engine:
 * Designed to bridge breaks, idents, and dropouts on unverified community Radio Browser
 * streams with calm procedural Soundscapes (verified zero-ad stations never need bridging).
 * - Layer 1: ICY/ID3 metadata break & ident detection
 * - Layer 2: HLS playlist break-marker continuity normalization
 * - Layer 3: External break URL & audio silence/dropout signature detection
 * - Layer 4: Listener-triggered Manual Break Bridge with cooldown
 */
export class AdShieldEngine extends EventEmitter {
  private mode: AdShieldMode;
  private readonly manualSkipCooldownMs: number;
  private readonly silenceDropConsecutiveThreshold: number;
  private readonly silenceZeroRatioThreshold: number;

  private blockedAdsCount = 0;
  private currentState: AdDetectionResult = { ...CLEAN_RESULT };
  private lastManualSkipAt = 0;
  private consecutiveDropChunks = 0;
  private stationAdPolicy?: AdFreeTier;

  constructor(options: AdShieldEngineOptions = {}) {
    super();
    this.mode = options.mode ?? 'music_bridge';
    this.manualSkipCooldownMs = options.manualSkipCooldownMs ?? 15_000;
    this.silenceDropConsecutiveThreshold = options.silenceDropConsecutiveThreshold ?? 6;
    this.silenceZeroRatioThreshold = options.silenceZeroRatioThreshold ?? 0.96;
  }

  public getMode(): AdShieldMode {
    return this.mode;
  }

  public setMode(mode: AdShieldMode): void {
    this.mode = mode;
    if (mode === 'off' && this.currentState.isAd) {
      this.currentState = { ...CLEAN_RESULT };
      this.emit('state-change', this.currentState);
    }
  }

  public getBlockedAdsCount(): number {
    return this.blockedAdsCount;
  }

  public getCurrentState(): AdDetectionResult {
    return { ...this.currentState };
  }

  public setStationAdPolicy(adPolicy?: AdFreeTier): void {
    this.stationAdPolicy = adPolicy;
    if (adPolicy === 'verified_zero_ads' && this.currentState.isAd && this.currentState.layer !== 'manual_skip') {
      this.currentState = { ...CLEAN_RESULT };
      this.emit('state-change', this.currentState);
    }
  }

  private shouldSkip(adPolicy?: AdFreeTier): boolean {
    const effectivePolicy = adPolicy ?? this.stationAdPolicy;
    return this.mode === 'off' || effectivePolicy === 'verified_zero_ads';
  }

  public resetStreamState(): void {
    this.consecutiveDropChunks = 0;
    this.stationAdPolicy = undefined;
    this.currentState = { ...CLEAN_RESULT };
  }

  // Layer 1: ICY/ID3 metadata check
  public evaluateMetadata(
    rawStreamTitle: string,
    stationName?: string,
    adPolicy?: AdFreeTier,
  ): AdDetectionResult {
    if (this.shouldSkip(adPolicy)) {
      return { ...CLEAN_RESULT };
    }

    const result = detectMetadataAdBreak(rawStreamTitle, stationName);
    this.applyDetection(result);
    return result;
  }

  // Layer 2: HLS playlist break-marker continuity normalization
  public evaluateHlsPlaylist(
    m3u8Text: string,
    baseUrl: string,
    adPolicy?: AdFreeTier,
  ): { result: AdDetectionResult; cleanedPlaylist: string; strippedSegments: number } {
    if (this.mode === 'off') {
      return {
        result: { ...CLEAN_RESULT },
        cleanedPlaylist: m3u8Text,
        strippedSegments: 0,
      };
    }

    const effectivePolicy = adPolicy ?? this.stationAdPolicy;
    if (effectivePolicy === 'verified_zero_ads') {
      const resolvedOnly = stripHlsAds(m3u8Text, baseUrl, true);
      return {
        result: { ...CLEAN_RESULT },
        cleanedPlaylist: resolvedOnly.cleanedPlaylist,
        strippedSegments: 0,
      };
    }

    const stripped = stripHlsAds(m3u8Text, baseUrl);
    if (stripped.strippedSegments === 0) {
      return {
        result: { ...CLEAN_RESULT },
        cleanedPlaylist: stripped.cleanedPlaylist,
        strippedSegments: 0,
      };
    }

    const result: AdDetectionResult = {
      isAd: true,
      confidence: 0.95,
      reason: `Bridged ${stripped.strippedSegments} HLS break segment(s)`,
      layer: 'hls_scte35',
    };

    this.blockedAdsCount += stripped.strippedSegments;
    this.currentState = result;
    this.emit('ad-detected', result);
    this.emit('state-change', result);

    return {
      result,
      cleanedPlaylist: stripped.cleanedPlaylist,
      strippedSegments: stripped.strippedSegments,
    };
  }

  // Layer 3a: External break URL detector
  public isAdUrl(url: string): boolean {
    return isAdUrl(url);
  }

  public evaluateUrl(url: string, adPolicy?: AdFreeTier): AdDetectionResult {
    if (this.shouldSkip(adPolicy)) {
      return { ...CLEAN_RESULT };
    }

    if (isAdUrl(url)) {
      const result: AdDetectionResult = {
        isAd: true,
        confidence: 0.9,
        reason: 'External break redirect detected — bridging with Soundscape',
        layer: 'audio_signature',
      };
      this.applyDetection(result);
      return result;
    }

    return { ...CLEAN_RESULT };
  }

  // Layer 3b: Audio silence / dropout continuity detector
  public evaluateChunkSignature(
    chunk: Buffer,
    _bitrateKbps?: number,
    adPolicy?: AdFreeTier,
  ): AdDetectionResult {
    if (this.shouldSkip(adPolicy) || chunk.length === 0) {
      return { ...CLEAN_RESULT };
    }

    let zeroBytes = 0;
    for (let i = 0; i < chunk.length; i += 1) {
      if (chunk[i] === 0x00) {
        zeroBytes += 1;
      }
    }

    const silenceRatio = zeroBytes / chunk.length;

    if (silenceRatio >= this.silenceZeroRatioThreshold) {
      this.consecutiveDropChunks += 1;
    } else {
      this.consecutiveDropChunks = 0;
      if (this.currentState.isAd && this.currentState.layer === 'audio_signature') {
        this.currentState = { ...CLEAN_RESULT };
        this.emit('ad-ended', this.currentState);
        this.emit('state-change', this.currentState);
      }
      return { ...CLEAN_RESULT };
    }

    if (this.consecutiveDropChunks >= this.silenceDropConsecutiveThreshold) {
      const result: AdDetectionResult = {
        isAd: true,
        confidence: 0.72,
        reason: 'Stream silence/dropout detected — bridging with Soundscape',
        layer: 'audio_signature',
      };
      this.applyDetection(result);
      return result;
    }

    return { ...CLEAN_RESULT };
  }

  // Layer 4: Manual Break Music Bridge with cooldown
  public triggerManualSkip(nowMs: number = Date.now()): AdDetectionResult {
    const withinCooldown =
      this.lastManualSkipAt > 0 && nowMs - this.lastManualSkipAt < this.manualSkipCooldownMs;

    const result: AdDetectionResult = {
      isAd: true,
      confidence: 1,
      reason: withinCooldown
        ? 'Manual Break Bridge active (cooldown)'
        : 'Manual Break Bridge triggered by listener',
      layer: 'manual_skip',
    };

    if (!withinCooldown) {
      this.lastManualSkipAt = nowMs;
      this.blockedAdsCount += 1;
      this.currentState = result;
      this.emit('ad-detected', result);
      this.emit('state-change', result);
    }

    return result;
  }

  public clearAdState(): AdDetectionResult {
    const wasAd = this.currentState.isAd;
    this.currentState = { ...CLEAN_RESULT };
    this.consecutiveDropChunks = 0;
    if (wasAd) {
      this.emit('ad-ended', this.currentState);
      this.emit('state-change', this.currentState);
    }
    return { ...CLEAN_RESULT };
  }

  private applyDetection(result: AdDetectionResult): void {
    const wasAd = this.currentState.isAd;
    if (result.isAd) {
      if (!wasAd) {
        this.blockedAdsCount += 1;
      }
      this.currentState = result;
      this.emit('ad-detected', result);
      this.emit('state-change', result);
    } else if (wasAd && this.currentState.layer !== 'manual_skip') {
      this.currentState = { ...CLEAN_RESULT };
      this.emit('ad-ended', this.currentState);
      this.emit('state-change', this.currentState);
    }
  }
}
