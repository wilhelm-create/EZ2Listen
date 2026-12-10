import { describe, expect, it } from 'vitest';
import {
  buildCanonicalTrackKey,
  buildExternalTrackLinks,
  exportTracksToCsv,
  exportTracksToM3u8,
  type ExternalTrackPlatform,
  type HistoryTrackEntry,
  type LikedSong,
} from '../src';

describe('buildExternalTrackLinks', () => {
  it('generates URL-encoded search links for Spotify, Apple Music, YouTube Music, Bandcamp, and Discogs with special chars &, ?, and quotes', () => {
    const links = buildExternalTrackLinks({
      artist: 'Simon & Garfunkel',
      title: 'What Is "Love"? #1',
    });

    const platforms: ExternalTrackPlatform[] = links.map((link) => link.platform);
    expect(platforms).toEqual([
      'spotify',
      'apple-music',
      'youtube-music',
      'bandcamp',
      'discogs',
    ]);

    const expectedEncoded = encodeURIComponent('Simon & Garfunkel What Is "Love"? #1');
    expect(expectedEncoded).toContain('%26');
    expect(expectedEncoded).toContain('%3F');
    expect(expectedEncoded).toContain('%22');
    expect(expectedEncoded).toContain('%23');

    const byPlatform = new Map(links.map((item) => [item.platform, item]));
    expect(byPlatform.get('spotify')?.url).toBe(
      `https://open.spotify.com/search/${expectedEncoded}`,
    );
    expect(byPlatform.get('apple-music')?.url).toBe(
      `https://music.apple.com/search?term=${expectedEncoded}`,
    );
    expect(byPlatform.get('youtube-music')?.url).toBe(
      `https://music.youtube.com/search?q=${expectedEncoded}`,
    );
    expect(byPlatform.get('bandcamp')?.url).toBe(
      `https://bandcamp.com/search?q=${expectedEncoded}`,
    );
    expect(byPlatform.get('discogs')?.url).toBe(
      `https://www.discogs.com/search/?q=${expectedEncoded}&type=release`,
    );
  });

  it('prefers a valid https:// appleMusicUrl and falls back to search for unsafe or non-https URLs', () => {
    const directUrl = 'https://music.apple.com/us/album/kid-a/1097862870?i=1097863012';
    const withDirect = buildExternalTrackLinks({
      artist: 'Radiohead',
      title: 'Everything In Its Right Place',
      appleMusicUrl: directUrl,
    });
    expect(withDirect.find((item) => item.platform === 'apple-music')?.url).toBe(directUrl);

    for (const invalidUrl of [
      'http://music.apple.com/us/album/insecure/123',
      'javascript:alert(1)',
      'https://bad host/with space',
      '   ',
    ]) {
      const fallbackLinks = buildExternalTrackLinks({
        artist: 'Radiohead',
        title: 'Idioteque',
        appleMusicUrl: invalidUrl,
      });
      expect(fallbackLinks.find((item) => item.platform === 'apple-music')?.url).toBe(
        `https://music.apple.com/search?term=${encodeURIComponent('Radiohead Idioteque')}`,
      );
    }
  });

  it('handles tracks without artist cleanly without leading whitespace', () => {
    const links = buildExternalTrackLinks({
      title: 'Ambient Transmission',
    });
    const encoded = encodeURIComponent('Ambient Transmission');
    expect(links.find((item) => item.platform === 'spotify')?.url).toBe(
      `https://open.spotify.com/search/${encoded}`,
    );
  });
});

describe('exportTracksToCsv & exportTracksToM3u8', () => {
  const likedSample: LikedSong = {
    canonicalKey: buildCanonicalTrackKey('Bonobo, Jr.', 'Kerala, "Live"\nSession'),
    title: 'Kerala, "Live"\nSession',
    artist: 'Bonobo, Jr.',
    rawStreamTitle: 'Bonobo, Jr. - Kerala, "Live" Session',
    album: 'Migration, Deluxe "2LP"',
    stationId: 'rp:main',
    stationName: 'Radio Paradise, "Main"',
    providerId: 'radioparadise',
    startedAtIso: '2026-12-10T07:00:00.000Z',
    likedAtIso: '2026-12-10T07:05:00.000Z',
    appleMusicUrl: 'https://music.apple.com/us/album/migration/1185513517',
    userTags: ['electronic'],
  };

  const historySample: HistoryTrackEntry = {
    canonicalKey: buildCanonicalTrackKey('AC/DC & Friends', 'Who Made Who?'),
    title: 'Who Made Who?',
    artist: 'AC/DC & Friends',
    album: 'Who Made Who',
    stationId: 'fip:main',
    stationName: 'FIP Radio',
    providerId: 'fip',
    playedAtIso: '2026-12-10T08:15:00.000Z',
  };

  it('exports RFC-4180 CSV with required 7-column header, doubled quotes, commas/newlines quoted, and formula-injection safety', () => {
    const csv = exportTracksToCsv([
      likedSample,
      historySample,
      {
        title: '=CMD|\' /C calc\'!A0',
        artist: '@Evil, "Injector"',
        stationName: 'Test Station',
        timestamp: '2026-12-10T09:00:00.000Z',
      },
    ]);

    const lines = csv.split('\r\n');
    expect(lines[0]).toBe(
      'Title,Artist,Album,Station,Timestamp,SpotifySearch,YouTubeMusicSearch',
    );

    // Commas, quotes doubled, and embedded newline wrapped in RFC-4180 double quotes
    expect(csv).toContain('"Kerala, ""Live""\nSession"');
    expect(csv).toContain('"Bonobo, Jr."');
    expect(csv).toContain('"Migration, Deluxe ""2LP"""');
    expect(csv).toContain('"Radio Paradise, ""Main"""');
    expect(csv).toContain('2026-12-10T07:05:00.000Z');
    expect(csv).toContain('2026-12-10T08:15:00.000Z');

    // URL-encoded Spotify & YouTube Music search columns
    const encodedHistory = encodeURIComponent('AC/DC & Friends Who Made Who?');
    expect(csv).toContain(`https://open.spotify.com/search/${encodedHistory}`);
    expect(csv).toContain(`https://music.youtube.com/search?q=${encodedHistory}`);

    // Formula-injection neutralization
    expect(csv).toContain("'=CMD|' /C calc'!A0");
    expect(csv).toContain('"\'@Evil, ""Injector"""');
  });

  it('exports valid #EXTM3U playlist with #EXTINF:-1,Artist - Title, #EXTVLCOPT:station=..., and safe reference URLs', () => {
    const m3u8 = exportTracksToM3u8([likedSample, historySample]);

    expect(m3u8.startsWith('#EXTM3U\n')).toBe(true);
    // Embedded newline in likedSample.title is sanitized to single-line in M3U8
    expect(m3u8).toContain('#EXTINF:-1,Bonobo, Jr. - Kerala, "Live" Session');
    expect(m3u8).toContain('#EXTVLCOPT:station=Radio Paradise, "Main"');
    expect(m3u8).toContain('https://music.apple.com/us/album/migration/1185513517');

    expect(m3u8).toContain('#EXTINF:-1,AC/DC & Friends - Who Made Who?');
    expect(m3u8).toContain('#EXTVLCOPT:station=FIP Radio');
    expect(m3u8).toContain(
      `https://open.spotify.com/search/${encodeURIComponent('AC/DC & Friends Who Made Who?')}`,
    );
  });
});
