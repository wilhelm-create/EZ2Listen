import { createHash } from 'node:crypto';
import type {
  AudioCodec,
  CustomStreamInput,
  Station,
  StreamEndpoint,
  StreamProtocol,
} from '@ez2listen/core';

export interface ParsedPlaylistEntry {
  url: string;
  title?: string;
  durationSeconds?: number;
}

export interface CustomStreamProviderOptions {
  fetchImpl?: typeof fetch;
}

/**
 * Validates that a custom stream URL is a well-formed `http:` or `https:` URL.
 */
export function validateCustomStreamUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Stream URL is required');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid stream URL: "${trimmed}"`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported stream URL protocol "${parsed.protocol}". Only http: and https: are allowed.`);
  }

  return parsed.toString();
}

function resolvePlaylistEntryUrl(rawEntry: string, sourceUrl?: string): string | null {
  const trimmed = rawEntry.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const resolved = sourceUrl ? new URL(trimmed, sourceUrl) : new URL(trimmed);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

export function parseM3uContent(content: string, sourceUrl?: string): ParsedPlaylistEntry[] {
  const lines = content.split(/\r?\n/);
  const entries: ParsedPlaylistEntry[] = [];
  let pendingTitle: string | undefined;
  let pendingDuration: number | undefined;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    if (line.startsWith('#EXTINF:')) {
      const rest = line.slice('#EXTINF:'.length);
      const commaIndex = rest.indexOf(',');
      if (commaIndex >= 0) {
        const durationPart = rest.slice(0, commaIndex).trim().split(/\s+/)[0] ?? '';
        const parsedDuration = Number.parseFloat(durationPart);
        pendingDuration = Number.isFinite(parsedDuration) ? parsedDuration : undefined;
        const titlePart = rest.slice(commaIndex + 1).trim();
        pendingTitle = titlePart || undefined;
      }
      continue;
    }

    if (line.startsWith('#')) {
      continue;
    }

    const resolvedUrl = resolvePlaylistEntryUrl(line, sourceUrl);
    if (resolvedUrl) {
      entries.push({
        url: resolvedUrl,
        ...(pendingTitle ? { title: pendingTitle } : {}),
        ...(pendingDuration !== undefined ? { durationSeconds: pendingDuration } : {}),
      });
    }

    pendingTitle = undefined;
    pendingDuration = undefined;
  }

  return entries;
}

export function parsePlsContent(content: string, sourceUrl?: string): ParsedPlaylistEntry[] {
  const lines = content.split(/\r?\n/);
  const files = new Map<number, string>();
  const titles = new Map<number, string>();
  const lengths = new Map<number, number>();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith(';') || line.startsWith('#') || line.startsWith('[')) {
      continue;
    }

    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) {
      continue;
    }

    const key = line.slice(0, eqIdx).trim();
    const value = line.slice(eqIdx + 1).trim();
    const match = /^(file|title|length)(\d+)$/i.exec(key);
    if (!match || !match[1] || !match[2]) {
      continue;
    }

    const kind = match[1].toLowerCase();
    const index = Number.parseInt(match[2], 10);
    if (!Number.isInteger(index) || index <= 0) {
      continue;
    }

    if (kind === 'file') {
      files.set(index, value);
    } else if (kind === 'title' && value.length > 0) {
      titles.set(index, value);
    } else if (kind === 'length') {
      const parsedLen = Number.parseInt(value, 10);
      if (Number.isFinite(parsedLen)) {
        lengths.set(index, parsedLen);
      }
    }
  }

  const sortedIndices = Array.from(files.keys()).sort((a, b) => a - b);
  const entries: ParsedPlaylistEntry[] = [];

  for (const index of sortedIndices) {
    const rawFile = files.get(index);
    if (!rawFile) {
      continue;
    }
    const resolvedUrl = resolvePlaylistEntryUrl(rawFile, sourceUrl);
    if (!resolvedUrl) {
      continue;
    }
    const title = titles.get(index);
    const length = lengths.get(index);
    entries.push({
      url: resolvedUrl,
      ...(title ? { title } : {}),
      ...(length !== undefined ? { durationSeconds: length } : {}),
    });
  }

  return entries;
}

/**
 * Parses `.pls`, `.m3u`, or `.m3u8` playlist text into normalized stream URLs.
 */
export function parsePlaylistContent(content: string, sourceUrl?: string): ParsedPlaylistEntry[] {
  const trimmed = content.trim();
  if (!trimmed) {
    return [];
  }

  const isPls =
    /^\[playlist\]/im.test(trimmed) ||
    /(^|\n)\s*file\d+\s*=/i.test(trimmed) ||
    (sourceUrl !== undefined && /\.pls(\?|$)/i.test(sourceUrl));

  if (isPls) {
    return parsePlsContent(trimmed, sourceUrl);
  }

  return parseM3uContent(trimmed, sourceUrl);
}

export function inferStreamProtocolAndCodec(url: string): {
  protocol: StreamProtocol;
  codec: AudioCodec;
} {
  const lower = url.toLowerCase();
  if (/\.m3u8(\?|$)/.test(lower)) {
    return { protocol: 'hls', codec: 'AAC' };
  }
  if (/\.flac(\?|$)/.test(lower) || lower.includes('/flac')) {
    return { protocol: 'icecast', codec: 'FLAC' };
  }
  if (/\.ogg(\?|$)|\.opus(\?|$)/.test(lower)) {
    return { protocol: 'icecast', codec: 'OGG' };
  }
  if (/\.aac(\?|$)|\.m4a(\?|$)|aacp/.test(lower)) {
    return { protocol: 'icecast', codec: 'AAC' };
  }
  if (/\.mp3(\?|$)/.test(lower)) {
    return { protocol: 'icecast', codec: 'MP3' };
  }
  return { protocol: 'icecast', codec: 'MP3' };
}

function slugifyName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return slug || 'stream';
}

function isHlsMediaOrMasterPlaylist(content: string): boolean {
  return (
    /#EXT-X-TARGETDURATION/i.test(content) ||
    /#EXT-X-STREAM-INF/i.test(content) ||
    /#EXT-X-MEDIA-SEQUENCE/i.test(content)
  );
}

/**
 * Validates user-supplied stream URLs (`http:` / `https:` only), expands `.m3u` / `.pls`
 * playlists into playable endpoints, and creates normalized `Station` objects (`providerId: 'custom'`).
 */
export class CustomStreamProvider {
  private readonly fetchImpl: typeof fetch;

  constructor(options: CustomStreamProviderOptions = {}) {
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  public buildStation(
    input: CustomStreamInput,
    resolvedEntries?: ParsedPlaylistEntry[],
  ): Station {
    const validatedUrl = validateCustomStreamUrl(input.url);
    const name = input.name.trim();
    if (!name) {
      throw new Error('Station name is required');
    }

    const entries =
      resolvedEntries && resolvedEntries.length > 0
        ? resolvedEntries
        : [{ url: validatedUrl }];

    const streams: StreamEndpoint[] = [];
    const seenUrls = new Set<string>();

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (!entry || seenUrls.has(entry.url)) {
        continue;
      }
      seenUrls.add(entry.url);
      const { protocol, codec } = inferStreamProtocolAndCodec(entry.url);
      streams.push({
        url: entry.url,
        protocol,
        codec,
        label: entry.title || (i === 0 ? 'Primary Stream' : `Mirror ${i + 1}`),
      });
    }

    const hash = createHash('sha256').update(validatedUrl).digest('hex').slice(0, 8);
    const slug = `${slugifyName(name)}-${hash}`;
    const tags = Array.from(
      new Set(
        ['custom', ...(input.tags ?? [])]
          .map((tag) => tag.trim().toLowerCase())
          .filter((tag) => tag.length > 0),
      ),
    );

    return {
      id: `custom:${slug}`,
      providerId: 'custom',
      remoteId: slug,
      slug,
      name,
      brandName: 'Custom Stream',
      description: input.description?.trim() || `User-added stream (${new URL(validatedUrl).hostname})`,
      adFreeTier: 'unverified_commercial',
      tags,
      accentPrimary: '#3B82F6',
      accentSecondary: '#1E3A8A',
      streams,
    };
  }

  public async createCustomStation(input: CustomStreamInput): Promise<Station> {
    const validatedUrl = validateCustomStreamUrl(input.url);
    const isPlaylistUrl = /\.(m3u8?|pls)(\?|$)/i.test(validatedUrl);

    if (!isPlaylistUrl) {
      return this.buildStation(input);
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      try {
        const response = await this.fetchImpl(validatedUrl, {
          method: 'GET',
          headers: { 'User-Agent': 'EZ2Listen/1.0' },
          signal: controller.signal,
        });

        if (!response.ok) {
          return this.buildStation(input);
        }

        const text = await response.text();
        // If this is an actual HLS media/master playlist, keep the `.m3u8` URL itself as an HLS stream
        if (/\.m3u8(\?|$)/i.test(validatedUrl) && isHlsMediaOrMasterPlaylist(text)) {
          return this.buildStation(input, [{ url: validatedUrl }]);
        }

        const parsed = parsePlaylistContent(text, validatedUrl);
        if (parsed.length > 0) {
          return this.buildStation(input, parsed);
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // Network error while expanding playlist -> fall back to original validated URL
    }

    return this.buildStation(input);
  }
}
