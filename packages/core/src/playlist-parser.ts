import type { AudioCodec, Station, StreamProtocol } from './types';

function hashStringHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function parseSafeHttpUrl(raw: string | undefined): URL | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0 || /[\s\u0000-\u001f]/.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function normalizeStreamUrlKey(parsed: URL): string {
  return `${parsed.protocol.toLowerCase()}//${parsed.host.toLowerCase()}${parsed.pathname}${parsed.search}`;
}

function inferStreamMetadata(parsed: URL): { protocol: StreamProtocol; codec: AudioCodec } {
  const pathLower = parsed.pathname.toLowerCase();
  const fullLower = `${pathLower}${parsed.search.toLowerCase()}`;

  if (/\.m3u8(?:$|[?#&/])/.test(fullLower) || /\/hls(?:\/|$)/.test(pathLower)) {
    const codec: AudioCodec = /\.flac(?:$|[?#&])/.test(fullLower) ? 'FLAC' : 'AAC';
    return { protocol: 'hls', codec };
  }

  let codec: AudioCodec = 'UNKNOWN';
  if (/\.flac(?:$|[?#&])/.test(fullLower) || /(?:^|[/?&_-])flac(?:$|[/?&_-])/.test(fullLower)) {
    codec = 'FLAC';
  } else if (
    /\.(?:aacp?|m4a)(?:$|[?#&])/.test(fullLower) ||
    /(?:^|[/?&_-])aacp?(?:$|[/?&_-])/.test(fullLower)
  ) {
    codec = 'AAC';
  } else if (/\.mp3(?:$|[?#&])/.test(fullLower) || /(?:^|[/?&_-])mp3(?:$|[/?&_-])/.test(fullLower)) {
    codec = 'MP3';
  } else if (
    /\.(?:ogg|oga|opus)(?:$|[?#&])/.test(fullLower) ||
    /(?:^|[/?&_-])(?:ogg|opus)(?:$|[/?&_-])/.test(fullLower)
  ) {
    codec = 'OGG';
  }

  const isDirectFile = /\.(?:m4a|wav)$/i.test(pathLower);
  const protocol: StreamProtocol = isDirectFile ? 'direct' : 'icecast';
  return { protocol, codec };
}

function deriveNameFromUrl(parsed: URL): string {
  const segments = parsed.pathname
    .split('/')
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== ';');
  const lastSegment = segments[segments.length - 1];
  if (lastSegment) {
    const decoded = (() => {
      try {
        return decodeURIComponent(lastSegment);
      } catch {
        return lastSegment;
      }
    })();
    const cleaned = decoded
      .replace(/\.(?:m3u8|mp3|aac|aacp|ogg|oga|opus|flac|m4a|pls)$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    if (cleaned.length > 0 && cleaned.toLowerCase() !== 'stream' && cleaned.toLowerCase() !== 'live') {
      return cleaned;
    }
  }
  return parsed.hostname.replace(/^www\./i, '');
}

function parseTagsFromGroup(rawGroup: string | undefined): string[] {
  if (!rawGroup) {
    return ['Imported'];
  }
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of rawGroup.split(/[;,/|]/)) {
    const trimmed = part.trim();
    if (!trimmed) {
      continue;
    }
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      tags.push(trimmed);
    }
  }
  return tags.length > 0 ? tags : ['Imported'];
}

interface ParsedExtInf {
  name?: string;
  groupTitle?: string;
  tvgLogo?: string;
  tvgName?: string;
  tvgCountry?: string;
}

function splitExtInfHeaderAndTitle(payload: string): { header: string; title: string } {
  let inQuotes = false;
  let quoteChar = '';
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload[i];
    if (inQuotes) {
      if (ch === quoteChar) {
        inQuotes = false;
        quoteChar = '';
      }
    } else if (ch === '"' || ch === "'") {
      inQuotes = true;
      quoteChar = ch;
    } else if (ch === ',') {
      return {
        header: payload.slice(0, i),
        title: payload.slice(i + 1).trim(),
      };
    }
  }
  return { header: payload, title: '' };
}

function parseExtInfLine(line: string): ParsedExtInf {
  const payload = line.slice('#EXTINF:'.length);
  const { header, title } = splitExtInfHeaderAndTitle(payload);
  const attrs: Record<string, string> = {};

  const attrRegex = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]+))/g;
  let match: RegExpExecArray | null = attrRegex.exec(header);
  while (match !== null) {
    const key = match[1].toLowerCase();
    const value = (match[2] ?? match[3] ?? match[4] ?? '').trim();
    if (value.length > 0) {
      attrs[key] = value;
    }
    match = attrRegex.exec(header);
  }

  return {
    name: title || undefined,
    groupTitle: attrs['group-title'],
    tvgLogo: attrs['tvg-logo'],
    tvgName: attrs['tvg-name'],
    tvgCountry: attrs['tvg-country'],
  };
}

/**
 * Parses an M3U / M3U8 playlist string into deduplicated custom `Station` entries.
 * Strictly allows only `http:` and `https:` URLs, rejecting unsafe schemes (`javascript:`, `data:`, `file:`, etc.).
 */
export function parseM3uPlaylist(content: string): Station[] {
  if (typeof content !== 'string' || content.trim().length === 0) {
    return [];
  }

  const normalized = content.replace(/^\uFEFF/, '');
  const lines = normalized.split(/\r?\n/);

  const stations: Station[] = [];
  const seenUrls = new Set<string>();
  let pendingExtInf: ParsedExtInf | null = null;
  let pendingGroup: string | undefined;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }

    if (line.startsWith('#')) {
      if (/^#EXTINF:/i.test(line)) {
        pendingExtInf = parseExtInfLine(line);
      } else if (/^#EXTGRP:/i.test(line)) {
        const group = line.slice('#EXTGRP:'.length).trim();
        if (group.length > 0) {
          pendingGroup = group;
        }
      }
      continue;
    }

    const extInf = pendingExtInf;
    const extGrp = pendingGroup;
    pendingExtInf = null;
    pendingGroup = undefined;

    const parsedUrl = parseSafeHttpUrl(line);
    if (!parsedUrl) {
      continue;
    }

    const dedupeKey = normalizeStreamUrlKey(parsedUrl);
    if (seenUrls.has(dedupeKey)) {
      continue;
    }
    seenUrls.add(dedupeKey);

    const streamUrl = parsedUrl.toString();
    const { protocol, codec } = inferStreamMetadata(parsedUrl);
    const name = extInf?.name ?? extInf?.tvgName ?? deriveNameFromUrl(parsedUrl);
    const tags = parseTagsFromGroup(extInf?.groupTitle ?? extGrp);
    const safeArtwork = parseSafeHttpUrl(extInf?.tvgLogo)?.toString();
    const countryCode =
      extInf?.tvgCountry && /^[a-zA-Z]{2}$/.test(extInf.tvgCountry)
        ? extInf.tvgCountry.toUpperCase()
        : undefined;

    stations.push({
      id: `custom:m3u:${hashStringHex(dedupeKey)}`,
      providerId: 'custom',
      remoteId: streamUrl,
      name,
      ...(safeArtwork ? { artworkUrl: safeArtwork } : {}),
      ...(countryCode ? { countryCode } : {}),
      adFreeTier: 'unverified_commercial',
      tags,
      streams: [
        {
          url: streamUrl,
          protocol,
          codec,
          label: codec === 'UNKNOWN' ? protocol.toUpperCase() : `${codec} (${protocol.toUpperCase()})`,
        },
      ],
    });
  }

  return stations;
}

function decodeXmlEntities(raw: string): string {
  return raw.replace(
    /&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g,
    (full, entity: string) => {
      switch (entity) {
        case 'amp':
          return '&';
        case 'lt':
          return '<';
        case 'gt':
          return '>';
        case 'quot':
          return '"';
        case 'apos':
          return "'";
        default: {
          if (entity.startsWith('#x') || entity.startsWith('#X')) {
            const code = Number.parseInt(entity.slice(2), 16);
            return Number.isFinite(code) && code > 0 && code <= 0x10ffff
              ? String.fromCodePoint(code)
              : full;
          }
          if (entity.startsWith('#')) {
            const code = Number.parseInt(entity.slice(1), 10);
            return Number.isFinite(code) && code > 0 && code <= 0x10ffff
              ? String.fromCodePoint(code)
              : full;
          }
          return full;
        }
      }
    },
  );
}

function isLikelyFeedOnlyUrl(parsed: URL): boolean {
  const pathLower = parsed.pathname.toLowerCase();
  const searchLower = parsed.search.toLowerCase();
  if (/\.(?:rss|xml|atom|opml)$/.test(pathLower)) {
    return true;
  }
  if (/\/(?:rss|feed|atom)\/?$/.test(pathLower)) {
    return true;
  }
  if (/[?&](?:format|type|output)=(?:rss|atom|xml)(?:&|$)/.test(searchLower)) {
    return true;
  }
  return false;
}

function parseXmlAttributes(rawAttrs: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match: RegExpExecArray | null = attrRegex.exec(rawAttrs);
  while (match !== null) {
    const key = match[1].toLowerCase();
    const rawValue = match[2] ?? match[3] ?? '';
    attrs[key] = decodeXmlEntities(rawValue).trim();
    match = attrRegex.exec(rawAttrs);
  }
  return attrs;
}

/**
 * Parses an OPML XML document and extracts audio stream `<outline>` entries as deduplicated
 * custom `Station` objects. Feed-only (RSS/Atom/XML) entries and unsafe URLs are skipped.
 */
export function parseOpmlPlaylist(xml: string): Station[] {
  if (typeof xml !== 'string' || xml.trim().length === 0) {
    return [];
  }

  const withoutComments = xml.replace(/<!--[\s\S]*?-->/g, '');
  const outlineRegex = /<outline\b([^>]*?)\/?>/gi;

  const stations: Station[] = [];
  const seenUrls = new Set<string>();

  let match: RegExpExecArray | null = outlineRegex.exec(withoutComments);
  while (match !== null) {
    const attrs = parseXmlAttributes(match[1]);
    match = outlineRegex.exec(withoutComments);

    const outlineType = (attrs.type ?? '').toLowerCase();
    if (outlineType === 'rss' || outlineType === 'atom') {
      continue;
    }

    const candidateRawUrl = attrs.url || attrs.xmlurl;
    if (!candidateRawUrl) {
      continue;
    }

    const parsedUrl = parseSafeHttpUrl(candidateRawUrl);
    if (!parsedUrl) {
      continue;
    }

    if (isLikelyFeedOnlyUrl(parsedUrl)) {
      continue;
    }

    const dedupeKey = normalizeStreamUrlKey(parsedUrl);
    if (seenUrls.has(dedupeKey)) {
      continue;
    }
    seenUrls.add(dedupeKey);

    const streamUrl = parsedUrl.toString();
    const { protocol, codec } = inferStreamMetadata(parsedUrl);
    const name = attrs.title || attrs.text || deriveNameFromUrl(parsedUrl);
    const description = attrs.description || undefined;
    const externalWebUrl = parseSafeHttpUrl(attrs.htmlurl)?.toString();
    const tags = parseTagsFromGroup(attrs.category);

    stations.push({
      id: `custom:opml:${hashStringHex(dedupeKey)}`,
      providerId: 'custom',
      remoteId: streamUrl,
      name,
      ...(description ? { description } : {}),
      ...(externalWebUrl ? { externalWebUrl } : {}),
      adFreeTier: 'unverified_commercial',
      tags,
      streams: [
        {
          url: streamUrl,
          protocol,
          codec,
          label: codec === 'UNKNOWN' ? protocol.toUpperCase() : `${codec} (${protocol.toUpperCase()})`,
        },
      ],
    });
  }

  return stations;
}

function sanitizeM3uAttribute(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/"/g, "'").trim();
}

function sanitizeM3uTitle(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Exports a list of stations into a standard `#EXTM3U` playlist string.
 * Stations without a valid `http:`/`https:` stream URL (such as procedural soundscapes) are skipped.
 */
export function exportStationsToM3u(stations: readonly Station[]): string {
  const lines: string[] = ['#EXTM3U'];

  for (const station of stations) {
    const validStream = station.streams.find((stream) => parseSafeHttpUrl(stream.url) !== null);
    if (!validStream) {
      continue;
    }

    const safeStreamUrl = parseSafeHttpUrl(validStream.url)!.toString();
    const attrParts: string[] = [];

    const primaryGroup = station.tags
      .map((tag) => sanitizeM3uAttribute(tag))
      .filter((tag) => tag.length > 0)
      .join(';');
    if (primaryGroup.length > 0) {
      attrParts.push(`group-title="${primaryGroup}"`);
    }

    const safeLogo = parseSafeHttpUrl(station.artworkUrl)?.toString();
    if (safeLogo) {
      attrParts.push(`tvg-logo="${sanitizeM3uAttribute(safeLogo)}"`);
    }

    const safeName = sanitizeM3uTitle(station.name) || deriveNameFromUrl(new URL(safeStreamUrl));
    const attrSuffix = attrParts.length > 0 ? ` ${attrParts.join(' ')}` : '';
    lines.push(`#EXTINF:-1${attrSuffix},${safeName}`);
    lines.push(safeStreamUrl);
  }

  return `${lines.join('\n')}\n`;
}
