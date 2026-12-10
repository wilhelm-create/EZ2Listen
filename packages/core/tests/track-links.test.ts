import { describe, expect, it } from 'vitest';
import {
  buildCanonicalTrackKey,
  buildExternalTrackLinks,
  exportLikedSongsToCsv,
  exportLikedSongsToM3u8,
  type ExternalTrackPlatform,
  type LikedSong,
} from '../src';

describe('track-links: buildExternalTrackLinks', () => {
  it('supports both positional (artist, title, appleMusicUrl) and object { artist, title, appleMusicUrl } overloads', () => {
    const positional = buildExternalTrackLinks('Miles Davis', 'So What');
    const objectForm = buildExternalTrackLinks({
      artist: 'Miles Davis',
      title: 'So What',
    });

    expect(positional).toEqual(objectForm);

    const platforms: ExternalTrackPlatform[] = positional.map((link) => link.platform);
    expect(platforms).toEqual([
      'spotify',
      'apple-music',
      'youtube-music',
      'bandcamp',
      'discogs',
    ]);
  });

  it('properly URL-encodes &, ?, #, quotes, and spaces across all 5 services', () => {
    const links = buildExternalTrackLinks(
      'Simon & Garfunkel',
      'What Is "Love"? #1',
    );
    const encoded = encodeURIComponent('Simon & Garfunkel What Is "Love"? #1');
    expect(encoded).toContain('%26');
    expect(encoded).toContain('%3F');
    expect(encoded).toContain('%23');
    expect(encoded).toContain('%22');
    expect(encoded).toContain('%20');

    const byPlatform = new Map(links.map((item) => [item.platform, item.url]));
    expect(byPlatform.get('spotify')).toBe(`https://open.spotify.com/search/${encoded}`);
    expect(byPlatform.get('apple-music')).toBe(`https://music.apple.com/search?term=${encoded}`);
    expect(byPlatform.get('youtube-music')).toBe(`https://music.youtube.com/search?q=${encoded}`);
    expect(byPlatform.get('bandcamp')).toBe(`https://bandcamp.com/search?q=${encoded}`);
    expect(byPlatform.get('discogs')).toBe(
      `https://www.discogs.com/search/?q=${encoded}&type=release`,
    );
  });

  it('handles missing or blank artist cleanly without leading spaces', () => {
    const fromUndefined = buildExternalTrackLinks(undefined, 'Midnight Signal');
    const fromBlank = buildExternalTrackLinks('   ', 'Midnight Signal');
    const encoded = encodeURIComponent('Midnight Signal');

    expect(fromUndefined[0]?.url).toBe(`https://open.spotify.com/search/${encoded}`);
    expect(fromBlank[0]?.url).toBe(`https://open.spotify.com/search/${encoded}`);
  });

  it('prefers safe https:// appleMusicUrl and rejects unsafe or malformed URLs', () => {
    const directUrl = 'https://music.apple.com/us/album/kind-of-blue/268443092?i=268443120';
    const withDirectPositional = buildExternalTrackLinks(
      'Miles Davis',
      'Blue in Green',
      directUrl,
    );
    expect(
      withDirectPositional.find((item) => item.platform === 'apple-music')?.url,
    ).toBe(directUrl);

    const fallbackEncoded = encodeURIComponent('Miles Davis Blue in Green');
    for (const unsafeUrl of [
      'http://music.apple.com/us/album/insecure/123',
      'javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'https://bad host/with space',
      '   ',
    ]) {
      const links = buildExternalTrackLinks({
        artist: 'Miles Davis',
        title: 'Blue in Green',
        appleMusicUrl: unsafeUrl,
      });
      expect(links.find((item) => item.platform === 'apple-music')?.url).toBe(
        `https://music.apple.com/search?term=${fallbackEncoded}`,
      );
    }
  });
});

describe('track-links: exportLikedSongsToCsv', () => {
  it('formats RFC-4180 CSV with CRLF, doubled quotes, and formula-injection neutralization', () => {
    const songs: LikedSong[] = [
      {
        canonicalKey: buildCanonicalTrackKey('Bonobo, Jr.', 'Kerala, "Live"\nMix'),
        title: 'Kerala, "Live"\nMix',
        artist: 'Bonobo, Jr.',
        rawStreamTitle: 'Bonobo, Jr. - Kerala, "Live" Mix',
        album: 'Migration "Deluxe"',
        stationId: 'rp:main',
        stationName: 'Radio Paradise, "Main"',
        providerId: 'radioparadise',
        startedAtIso: '2026-12-10T07:00:00.000Z',
        likedAtIso: '2026-12-10T07:05:00.000Z',
        userTags: [],
      },
      {
        canonicalKey: 'test:formula',
        title: '=HYPERLINK("https://evil.example","Click")',
        artist: '+SUM(A1:A2)',
        rawStreamTitle: 'formula',
        album: '-1+1',
        stationId: 'test',
        stationName: '@INJECT',
        providerId: 'radiobrowser',
        startedAtIso: '2026-12-10T08:00:00.000Z',
        likedAtIso: '2026-12-10T08:01:00.000Z',
        userTags: [],
      },
      {
        canonicalKey: 'test:leading-ws',
        title: '\t=CMD()',
        artist: ' =1+1',
        rawStreamTitle: 'ws-formula',
        stationId: 'test',
        stationName: '\r+2',
        providerId: 'radiobrowser',
        startedAtIso: '2026-12-10T08:02:00.000Z',
        likedAtIso: '2026-12-10T08:03:00.000Z',
        userTags: [],
      },
    ];

    const csv = exportLikedSongsToCsv(songs);
    expect(csv.includes('\r\n')).toBe(true);

    const lines = csv.split('\r\n');
    expect(lines[0]).toBe(
      'Title,Artist,Album,Station,Timestamp,SpotifySearch,YouTubeMusicSearch',
    );

    expect(csv).toContain('"Kerala, ""Live""\nMix"');
    expect(csv).toContain('"Bonobo, Jr."');
    expect(csv).toContain('"Migration ""Deluxe"""');
    expect(csv).toContain('"Radio Paradise, ""Main"""');

    // Formula-injection neutralization for =, +, -, @
    expect(csv).toContain('"\'=HYPERLINK(""https://evil.example"",""Click"")"');
    expect(csv).toContain("'+SUM(A1:A2)");
    expect(csv).toContain("'-1+1");
    expect(csv).toContain("'@INJECT");

    // Leading whitespace / tab / CR before formula prefix
    expect(csv).toContain("'\t=CMD()");
    expect(csv).toContain("' =1+1");
    expect(csv).toContain('"\'\r+2"');
  });
});

describe('track-links: exportLikedSongsToM3u8', () => {
  it('emits valid #EXTM3U with #EXTINF, #EXTVLCOPT:station=, newline sanitization, and safe https links', () => {
    const songs: LikedSong[] = [
      {
        canonicalKey: buildCanonicalTrackKey('Nils\nFrahm', 'Says\r\nLive'),
        title: 'Says\r\nLive',
        artist: 'Nils\nFrahm',
        rawStreamTitle: 'Nils Frahm - Says Live',
        stationId: 'fip:main',
        stationName: 'FIP\nElectro',
        providerId: 'fip',
        startedAtIso: '2026-12-10T09:00:00.000Z',
        likedAtIso: '2026-12-10T09:05:00.000Z',
        appleMusicUrl: 'https://music.apple.com/us/album/spaces/719363749?i=719363865',
        userTags: [],
      },
      {
        canonicalKey: buildCanonicalTrackKey('Bicep', 'Glue'),
        title: 'Glue',
        artist: 'Bicep',
        rawStreamTitle: 'Bicep - Glue',
        stationId: 'nts:1',
        stationName: 'NTS 1',
        providerId: 'nts',
        startedAtIso: '2026-12-10T09:10:00.000Z',
        likedAtIso: '2026-12-10T09:15:00.000Z',
        appleMusicUrl: 'javascript:alert(1)',
        userTags: [],
      },
    ];

    const m3u8 = exportLikedSongsToM3u8(songs);
    expect(m3u8.startsWith('#EXTM3U\n')).toBe(true);
    expect(m3u8).toContain('#EXTINF:-1,Nils Frahm - Says Live\n');
    expect(m3u8).toContain('#EXTVLCOPT:station=FIP Electro\n');
    expect(m3u8).toContain(
      'https://music.apple.com/us/album/spaces/719363749?i=719363865\n',
    );
    expect(m3u8).toContain('#EXTINF:-1,Bicep - Glue\n');
    expect(m3u8).toContain('#EXTVLCOPT:station=NTS 1\n');
    expect(m3u8).toContain(
      `https://open.spotify.com/search/${encodeURIComponent('Bicep Glue')}\n`,
    );
    expect(m3u8).not.toContain('javascript:');
  });
});
