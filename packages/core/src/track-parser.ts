const NOISE_BRACKET_PATTERNS: readonly RegExp[] = [
  /\s*[\[(]\s*(?:explicit|clean|radio\s+edit|official\s+(?:audio|video|music\s+video|lyric\s+video)|lyrics?|hd|hq|4k|remaster(?:ed)?(?:\s+\d{4})?|bonus\s+track)\s*[\])]/gi,
];

const TRACK_SEPARATORS: readonly string[] = [' - ', ' – ', ' — ', ' ~ ', ' | '];

export function normalizeTrackText(text: string): string {
  let cleaned = text.normalize('NFC');
  for (const pattern of NOISE_BRACKET_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }
  return cleaned
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseStreamTitle(raw: string): { artist: string; title: string } {
  const cleaned = normalizeTrackText(raw);
  if (!cleaned) {
    return { artist: '', title: '' };
  }

  for (const separator of TRACK_SEPARATORS) {
    const idx = cleaned.indexOf(separator);
    if (idx !== -1) {
      const artist = normalizeTrackText(cleaned.slice(0, idx));
      const title = normalizeTrackText(cleaned.slice(idx + separator.length));
      if (artist && title) {
        return { artist, title };
      }
      if (title && !artist) {
        return { artist: '', title };
      }
      if (artist && !title) {
        return { artist: '', title: artist };
      }
    }
  }

  return { artist: '', title: cleaned };
}

function toCanonicalSegment(value: string): string {
  return normalizeTrackText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildCanonicalTrackKey(artist: string, title: string): string {
  const normArtist = toCanonicalSegment(artist);
  const normTitle = toCanonicalSegment(title);
  return `${normArtist}::${normTitle}`;
}
