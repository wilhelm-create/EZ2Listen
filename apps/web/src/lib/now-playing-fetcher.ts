import {
  buildCanonicalTrackKey,
  detectAdBreak,
  enrichTrackMetadata,
  fetchFipNowPlaying,
  fetchFranceMusiqueNowPlaying,
  fetchKexpNowPlaying,
  fetchNtsNowPlaying,
  fetchRadioParadiseNowPlaying,
  fetchSomaFmNowPlaying,
  getWorldExpandedStations,
  parseStreamTitle,
  type NowPlayingApiResponse,
  type NowPlayingTrack,
  type ProviderId,
  type Station,
} from '@ez2listen/core';

export const MAX_ICY_BURST_BYTES = 16384;
const ICY_FETCH_TIMEOUT_MS = 5000;
const MAX_REDIRECT_HOPS = 2;

export interface NowPlayingFetchInput {
  stationId: string;
  providerId: ProviderId;
  streamUrl?: string;
  stationName?: string;
  fetchImpl?: typeof fetch;
}

function isPrivateOrReservedIpv4(hostname: string): boolean {
  const parts = hostname.split('.');
  if (parts.length !== 4) return false;

  const octets: number[] = [];
  for (const part of parts) {
    if (!/^(0|[1-9][0-9]{0,2})$/.test(part)) {
      return true; // Reject octal/hex/leading-zero/malformed IPv4 literals
    }
    const n = Number.parseInt(part, 10);
    if (Number.isNaN(n) || n < 0 || n > 255) return true;
    octets.push(n);
  }

  const [a, b, c] = octets;
  if (a === undefined || b === undefined || c === undefined) return true;

  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 TEST-NET-1
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
  if (a >= 224) return true; // Multicast & reserved

  return false;
}

function isPrivateOrReservedIpv6(rawHost: string): boolean {
  const host = rawHost.startsWith('[') && rawHost.endsWith(']')
    ? rawHost.slice(1, -1).toLowerCase()
    : rawHost.toLowerCase();

  if (host === '::' || host === '::1') return true;
  if (/^(0+:){7}0*[01]$/.test(host)) return true;
  if (host.startsWith('::ffff:')) return true; // IPv4-mapped IPv6
  if (host.startsWith('fe8') || host.startsWith('fe9') || host.startsWith('fea') || host.startsWith('feb')) {
    return true; // fe80::/10 link-local
  }
  if (host.startsWith('fc') || host.startsWith('fd')) {
    return true; // fc00::/7 unique local
  }
  if (host.startsWith('ff')) {
    return true; // ff00::/8 multicast
  }
  return false;
}

/**
 * Strict SSRF guard for server-side ICY burst metadata fetches.
 * Allows ONLY public HTTPS URLs (rejects HTTP, credentials, loopback, RFC1918,
 * link-local / cloud metadata IPs, `.local`, `.internal`, `.localhost`).
 */
export function isSafePublicHttpsUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username !== '' || parsed.password !== '') return false;

  const rawHost = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!rawHost) return false;

  if (
    rawHost === 'localhost' ||
    rawHost === 'localhost.localdomain' ||
    rawHost.endsWith('.localhost') ||
    rawHost.endsWith('.local') ||
    rawHost.endsWith('.internal') ||
    rawHost.endsWith('.home.arpa')
  ) {
    return false;
  }

  // IPv6 literal
  if (rawHost.includes(':') || (rawHost.startsWith('[') && rawHost.endsWith(']'))) {
    return !isPrivateOrReservedIpv6(rawHost);
  }

  // Must contain at least one dot (rejects bare hostnames & single-integer IPv4 tricks)
  if (!rawHost.includes('.')) return false;

  // Reject purely numeric/hex/octal IPv4-like hostnames unless valid public dotted-quad
  const labels = rawHost.split('.');
  const looksNumericIp = labels.every(
    (label) => /^(0x[0-9a-f]+|[0-9]+)$/i.test(label),
  );
  if (looksNumericIp) {
    return !isPrivateOrReservedIpv4(rawHost);
  }

  return true;
}

export function extractIcyStreamTitle(metadataText: string): string | null {
  const semiMatch = /StreamTitle='(.*?)';/i.exec(metadataText);
  if (semiMatch && semiMatch[1] !== undefined) {
    const value = semiMatch[1].trim();
    return value.length > 0 ? value : null;
  }
  const fallbackMatch = /StreamTitle='([^']*)'/i.exec(metadataText);
  if (fallbackMatch && fallbackMatch[1] !== undefined) {
    const value = fallbackMatch[1].trim();
    return value.length > 0 ? value : null;
  }
  return null;
}

function concatBytes(chunks: readonly Uint8Array[], totalLength: number): Uint8Array {
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

async function fetchIcyBurstStreamTitle(
  initialUrl: string,
  fetchImpl: typeof fetch,
): Promise<{ rawStreamTitle: string | null; bytesRead: number }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    if (!isSafePublicHttpsUrl(currentUrl)) {
      return { rawStreamTitle: null, bytesRead: 0 };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, ICY_FETCH_TIMEOUT_MS);

    try {
      const response = await fetchImpl(currentUrl, {
        method: 'GET',
        headers: {
          'Icy-MetaData': '1',
          'User-Agent': 'EZ2Listen-Metadata/1.0',
        },
        redirect: 'manual',
        signal: controller.signal,
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        controller.abort();
        if (!location) {
          return { rawStreamTitle: null, bytesRead: 0 };
        }
        try {
          currentUrl = new URL(location, currentUrl).toString();
        } catch {
          return { rawStreamTitle: null, bytesRead: 0 };
        }
        continue;
      }

      if (!response.ok || !response.body) {
        controller.abort();
        return { rawStreamTitle: null, bytesRead: 0 };
      }

      const metaintHeader = response.headers.get('icy-metaint');
      const metaint = metaintHeader ? Number.parseInt(metaintHeader, 10) : 0;
      const validMetaint = Number.isFinite(metaint) && metaint > 0 ? metaint : 0;

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      let targetBytes = MAX_ICY_BURST_BYTES;

      try {
        while (totalBytes < targetBytes) {
          const { done, value } = await reader.read();
          if (done || !value) break;

          const remainingCap = Math.max(0, MAX_ICY_BURST_BYTES - totalBytes);
          if (remainingCap === 0) break;

          const slice =
            value.byteLength > remainingCap ? value.subarray(0, remainingCap) : value;
          chunks.push(slice);
          totalBytes += slice.byteLength;

          if (validMetaint > 0 && totalBytes >= validMetaint + 1) {
            const combinedSoFar = concatBytes(chunks, totalBytes);
            const lengthByte = combinedSoFar[validMetaint] ?? 0;
            const metaLength = lengthByte * 16;
            targetBytes = Math.min(MAX_ICY_BURST_BYTES, validMetaint + 1 + metaLength);
            if (totalBytes >= targetBytes) {
              break;
            }
          }
        }
      } finally {
        try {
          await reader.cancel();
        } catch {
          // Stream may already be cancelled/closed.
        }
        controller.abort();
      }

      const buffer = concatBytes(chunks, totalBytes);
      const decoder = new TextDecoder('utf-8', { fatal: false });

      if (validMetaint > 0 && buffer.byteLength > validMetaint) {
        const lengthByte = buffer[validMetaint] ?? 0;
        const metaLength = lengthByte * 16;
        if (metaLength === 0) {
          return { rawStreamTitle: null, bytesRead: totalBytes };
        }
        const metaStart = validMetaint + 1;
        const metaEnd = Math.min(buffer.byteLength, metaStart + metaLength);
        const metaText = decoder.decode(buffer.subarray(metaStart, metaEnd)).replace(/\0+$/g, '');
        return { rawStreamTitle: extractIcyStreamTitle(metaText), bytesRead: totalBytes };
      }

      // Fallback scan inside the <= 16 KB buffer if StreamTitle is present
      const rawText = decoder.decode(buffer);
      return { rawStreamTitle: extractIcyStreamTitle(rawText), bytesRead: totalBytes };
    } catch {
      controller.abort();
      return { rawStreamTitle: null, bytesRead: 0 };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return { rawStreamTitle: null, bytesRead: 0 };
}

function extractChannelSlug(stationId: string, prefix: string): string {
  if (stationId.startsWith(`${prefix}:`)) {
    return stationId.slice(prefix.length + 1);
  }
  return stationId;
}

async function resolveProviderJsonNowPlaying(
  input: NowPlayingFetchInput,
  fetchImpl: typeof fetch,
): Promise<NowPlayingTrack | null> {
  try {
    switch (input.providerId) {
      case 'radioparadise': {
        const channel = extractChannelSlug(input.stationId, 'radioparadise');
        return await fetchRadioParadiseNowPlaying(channel, fetchImpl);
      }
      case 'somafm': {
        const channel = extractChannelSlug(input.stationId, 'somafm');
        return await fetchSomaFmNowPlaying(channel, fetchImpl);
      }
      case 'fip': {
        const slug = extractChannelSlug(input.stationId, 'fip');
        return await fetchFipNowPlaying(slug, fetchImpl);
      }
      case 'francemusique': {
        const slug = extractChannelSlug(input.stationId, 'francemusique');
        const matched = getWorldExpandedStations().find(
          (s) =>
            s.providerId === 'francemusique' &&
            (s.id === input.stationId || s.slug === slug || s.remoteId === slug),
        );
        const station: Station = matched ?? {
          id: input.stationId,
          providerId: 'francemusique',
          remoteId: slug,
          slug,
          name: input.stationName?.trim() || `France Musique — ${slug}`,
          adFreeTier: 'verified_zero_ads',
          tags: ['classical'],
          streams: [],
        };
        return await fetchFranceMusiqueNowPlaying(station, fetchImpl);
      }
      case 'nts': {
        const slug = extractChannelSlug(input.stationId, 'nts');
        const channel: '1' | '2' = slug === '2' ? '2' : '1';
        return await fetchNtsNowPlaying(channel, fetchImpl);
      }
      case 'kexp': {
        return await fetchKexpNowPlaying(fetchImpl);
      }
      default:
        return null;
    }
  } catch {
    return null;
  }
}

async function maybeEnrichTrack(
  track: NowPlayingTrack,
  fetchImpl: typeof fetch,
): Promise<NowPlayingTrack> {
  if (!track.artist || !track.title) return track;
  try {
    const enriched = await enrichTrackMetadata(track.artist, track.title, fetchImpl);
    return {
      ...track,
      artworkUrl: track.artworkUrl ?? enriched.artworkUrl,
      previewUrl: track.previewUrl ?? enriched.previewUrl,
      appleMusicUrl: track.appleMusicUrl ?? enriched.appleMusicUrl,
      album: track.album ?? enriched.album,
      releaseYear: track.releaseYear ?? enriched.releaseYear,
    };
  } catch {
    return track;
  }
}

export async function fetchLiveNowPlaying(
  input: NowPlayingFetchInput,
): Promise<NowPlayingApiResponse> {
  const fetchImpl = input.fetchImpl ?? globalThis.fetch;
  const cachedAtIso = new Date().toISOString();
  const stationName = input.stationName?.trim() || input.stationId;

  // 1. Procedural Soundscapes — zero network traffic
  if (
    input.providerId === 'soundscape' ||
    input.streamUrl?.startsWith('procedural://soundscape/')
  ) {
    const title = stationName;
    const artist = 'EZ2Listen Procedural Audio';
    return {
      stationId: input.stationId,
      track: {
        canonicalKey: buildCanonicalTrackKey(artist, title),
        title,
        artist,
        rawStreamTitle: `${artist} - ${title}`,
        stationId: input.stationId,
        stationName,
        providerId: 'soundscape',
        startedAtIso: cachedAtIso,
      },
      isAdBreak: false,
      source: 'procedural',
      cachedAtIso,
    };
  }

  // 2. Provider JSON APIs first (Radio Paradise, SomaFM, FIP, France Musique, NTS, KEXP)
  if (
    input.providerId === 'radioparadise' ||
    input.providerId === 'somafm' ||
    input.providerId === 'fip' ||
    input.providerId === 'francemusique' ||
    input.providerId === 'nts' ||
    input.providerId === 'kexp'
  ) {
    const jsonTrack = await resolveProviderJsonNowPlaying(input, fetchImpl);
    if (jsonTrack) {
      const adCheck = detectAdBreak(jsonTrack.rawStreamTitle, stationName);
      if (adCheck.isAd) {
        return {
          stationId: input.stationId,
          track: null,
          isAdBreak: true,
          adReason: adCheck.reason,
          source: 'json',
          cachedAtIso,
        };
      }
      const enriched = await maybeEnrichTrack(
        {
          ...jsonTrack,
          stationId: input.stationId,
          stationName: jsonTrack.stationName || stationName,
          providerId: input.providerId,
        },
        fetchImpl,
      );
      return {
        stationId: input.stationId,
        track: enriched,
        isAdBreak: false,
        source: 'json',
        cachedAtIso,
      };
    }
  }

  // 3. Fallback: strictly SSRF-guarded <= 16 KB ICY burst fetch
  if (input.streamUrl && isSafePublicHttpsUrl(input.streamUrl)) {
    const { rawStreamTitle } = await fetchIcyBurstStreamTitle(input.streamUrl, fetchImpl);
    if (rawStreamTitle) {
      const adCheck = detectAdBreak(rawStreamTitle, stationName);
      if (adCheck.isAd) {
        return {
          stationId: input.stationId,
          track: null,
          isAdBreak: true,
          adReason: adCheck.reason,
          source: 'icy',
          cachedAtIso,
        };
      }

      const parsed = parseStreamTitle(rawStreamTitle);
      const baseTrack: NowPlayingTrack = {
        canonicalKey: buildCanonicalTrackKey(parsed.artist, parsed.title),
        title: parsed.title,
        artist: parsed.artist,
        rawStreamTitle,
        stationId: input.stationId,
        stationName,
        providerId: input.providerId,
        startedAtIso: cachedAtIso,
      };
      const enriched = await maybeEnrichTrack(baseTrack, fetchImpl);
      return {
        stationId: input.stationId,
        track: enriched,
        isAdBreak: false,
        source: 'icy',
        cachedAtIso,
      };
    }
  }

  return {
    stationId: input.stationId,
    track: null,
    isAdBreak: false,
    source: 'none',
    cachedAtIso,
  };
}
