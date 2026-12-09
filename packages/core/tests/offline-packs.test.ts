import { describe, expect, it, vi } from 'vitest';
import {
  CURATED_OFFLINE_PACKS,
  formatOfflineDuration,
  formatStorageBytes,
  getOfflinePackById,
  getOfflinePackCatalog,
  resolveArchivePackTracks,
  resolveRadioParadiseBlock,
  searchArchiveCcPacks,
} from '../src/offline-packs';
import type { OfflinePackCatalogItem } from '../src/types';

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('offline pack catalog', () => {
  it('contains 27 curated packs (22 web+desktop and 5 desktop-only)', () => {
    expect(CURATED_OFFLINE_PACKS).toHaveLength(27);

    const webPacks = getOfflinePackCatalog();
    expect(webPacks).toHaveLength(22);
    expect(webPacks.every((pack) => pack.desktopOnly === false)).toBe(true);
    expect(webPacks.every((pack) => pack.source === 'archive-cc')).toBe(true);

    const allPacks = getOfflinePackCatalog({ includeDesktopOnly: true });
    expect(allPacks).toHaveLength(27);
    const desktopOnlyPacks = allPacks.filter((pack) => pack.desktopOnly);
    expect(desktopOnlyPacks).toHaveLength(5);
    expect(desktopOnlyPacks.every((pack) => pack.source === 'radioparadise-block')).toBe(true);
  });

  it('sets commercialSafe explicitly on all packs (17 commercial-safe, 10 personal-only)', () => {
    expect(CURATED_OFFLINE_PACKS.every((pack) => typeof pack.commercialSafe === 'boolean')).toBe(
      true,
    );

    const commercialSafePacks = CURATED_OFFLINE_PACKS.filter((pack) => pack.commercialSafe === true);
    const nonCommercialPacks = CURATED_OFFLINE_PACKS.filter((pack) => pack.commercialSafe === false);

    expect(commercialSafePacks).toHaveLength(17);
    expect(nonCommercialPacks).toHaveLength(10);

    const ncIds = [
      'ia:DWK123',
      'ia:DWK217',
      'ia:NS050',
      'ia:Vkrsnl037CandlegravityAMomentForMyself',
      'ia:DWK031',
    ];
    for (const id of ncIds) {
      expect(getOfflinePackById(id)?.commercialSafe).toBe(false);
    }

    expect(getOfflinePackById('ia:musopen-chopin')?.commercialSafe).toBe(true);
    expect(getOfflinePackById('ia:OpenGoldbergVariations')?.commercialSafe).toBe(true);
    expect(getOfflinePackById('ia:leerosevere_musicforpodcasts_6')?.commercialSafe).toBe(true);
    expect(getOfflinePackById('ia:doubleinfinity')?.commercialSafe).toBe(true);

    const rpPacks = CURATED_OFFLINE_PACKS.filter((pack) => pack.source === 'radioparadise-block');
    expect(rpPacks.every((pack) => pack.commercialSafe === false)).toBe(true);
  });

  it('includes Radio Paradise Beyond (rp:block:5) with valid fallback artwork and omits chan=4 Serenity', () => {
    const beyond = getOfflinePackById('rp:block:5');
    expect(beyond).toBeDefined();
    expect(beyond?.rpChannelId).toBe('5');
    expect(beyond?.desktopOnly).toBe(true);
    expect(beyond?.commercialSafe).toBe(false);
    expect(beyond?.artworkUrl).toBe('https://img.radioparadise.com/channels/chan-0.jpg');
    expect(getOfflinePackById('rp:block:4')).toBeUndefined();
  });

  it('finds packs by id and returns undefined for unknown ids', () => {
    const dwk = getOfflinePackById('ia:DWK123');
    expect(dwk?.archiveIdentifier).toBe('DWK123');
    expect(dwk?.licenseName).toBe('CC BY-NC-ND 3.0');

    const rp = getOfflinePackById('rp:block:2');
    expect(rp?.rpChannelId).toBe('2');
    expect(rp?.desktopOnly).toBe(true);

    expect(getOfflinePackById('does-not-exist')).toBeUndefined();
  });
});

describe('resolveArchivePackTracks', () => {
  const samplePack: OfflinePackCatalogItem = getOfflinePackById('ia:DWK123')!;

  it('prefers original mp3 files, skips dotfiles, parses lengths, cleans titles, and encodes URLs', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        metadata: {
          creator: 'ProleteR',
          title: 'Curses From Past Times',
        },
        files: [
          {
            name: '.DS_Store.mp3',
            source: 'original',
            format: 'VBR MP3',
          },
          {
            name: 'sub/.hidden_track.mp3',
            source: 'original',
          },
          {
            name: '02_April_Showers.mp3',
            source: 'original',
            format: 'VBR MP3',
            track: '2',
            length: '04:05',
            size: '6543210',
          },
          {
            name: '02_April_Showers_64kb.mp3',
            source: 'derivative',
            format: '64Kbps MP3',
            track: '2',
            length: '245.12',
          },
          {
            name: 'folder/01 - Intro (Live).mp3',
            source: 'original',
            format: 'VBR MP3',
            track: '1/12',
            length: '245.12',
            size: 1234567,
            artist: 'ProleteR feat. Guest',
          },
          {
            name: '10_Bonus_Track.mp3',
            source: 'original',
            track: '10',
            length: '1:02:05',
            title: '10 - Bonus_Track.mp3',
          },
          {
            name: 'cover.jpg',
            source: 'original',
            format: 'JPEG',
          },
        ],
      }),
    );

    const tracks = await resolveArchivePackTracks(samplePack, fetchMock);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://archive.org/metadata/DWK123');

    expect(tracks).toHaveLength(3);
    expect(tracks[0]).toEqual({
      id: 'ia:DWK123:1',
      title: 'Intro (Live)',
      artist: 'ProleteR feat. Guest',
      album: 'Curses From Past Times',
      durationSeconds: 245.12,
      remoteUrl: 'https://archive.org/download/DWK123/folder/01%20-%20Intro%20(Live).mp3',
      fileName: '01 - Intro (Live).mp3',
      sizeBytes: 1234567,
      artworkUrl: 'https://archive.org/services/img/DWK123',
    });

    expect(tracks[1]).toMatchObject({
      title: 'April Showers',
      artist: 'ProleteR',
      durationSeconds: 245,
      sizeBytes: 6543210,
      fileName: '02_April_Showers.mp3',
      remoteUrl: 'https://archive.org/download/DWK123/02_April_Showers.mp3',
    });

    expect(tracks[2]).toMatchObject({
      title: 'Bonus Track',
      durationSeconds: 3725,
      fileName: '10_Bonus_Track.mp3',
    });
  });

  it('falls back to derivative mp3s, excludes _vbr duplicates when non-_vbr exists, and uses natural filename sorting', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        files: [
          { name: 'track10.mp3', source: 'derivative', format: 'VBR MP3', length: '180' },
          { name: 'track2.mp3', source: 'derivative', format: 'VBR MP3', length: '190' },
          { name: 'track2_vbr.mp3', source: 'derivative', format: 'VBR MP3', length: '190' },
          { name: 'track1_vbr.mp3', source: 'derivative', format: 'VBR MP3', length: '120' },
          { name: 'track1.flac', source: 'original', format: 'Flac' },
        ],
      }),
    );

    const tracks = await resolveArchivePackTracks(samplePack, fetchMock);
    expect(tracks.map((t) => t.fileName)).toEqual([
      'track1_vbr.mp3',
      'track2.mp3',
      'track10.mp3',
    ]);
  });

  it('throws descriptive errors on HTTP failures or empty mp3 results', async () => {
    const errorFetch = vi.fn<typeof fetch>(async () => new Response('Not found', { status: 404 }));
    await expect(resolveArchivePackTracks(samplePack, errorFetch)).rejects.toThrow(/404.*DWK123/);

    const emptyFetch = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        files: [{ name: 'readme.txt', source: 'original', format: 'Text' }],
      }),
    );
    await expect(resolveArchivePackTracks(samplePack, emptyFetch)).rejects.toThrow(
      /No downloadable MP3 tracks.*DWK123/,
    );
  });
});

describe('resolveRadioParadiseBlock', () => {
  it('parses block metadata, sorts songs, converts cue offsets, and normalizes artwork URLs', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        event: 987654,
        url: 'http://audio-block.radioparadise.com/blocks/chan/0/987654.m4a',
        ext: 'm4a',
        length: 1812,
        bitrate: '320k',
        song: {
          '1': {
            artist: 'Khruangbin',
            title: 'Time (You and I)',
            album: 'Mordechai',
            elapsed: 245000,
            duration: 342000,
            cover: 'covers/l/12345.jpg',
          },
          '0': {
            artist: 'Radiohead',
            title: 'Everything In Its Right Place',
            album: 'Kid A',
            elapsed: 0,
            duration: 245000,
            cover: 'http://img.radioparadise.com/covers/l/99999.jpg',
          },
          '2': {
            artist: 'Bonobo',
            title: 'Kerala',
            elapsed: 587000,
            duration: 230000,
            cover: 'https://img.radioparadise.com/covers/l/55555.jpg',
          },
        },
      }),
    );

    const block = await resolveRadioParadiseBlock('0', fetchMock);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.radioparadise.com/api/get_block?chan=0&bitrate=3&info=true',
    );
    expect(block).toEqual({
      channelId: '0',
      blockId: '987654',
      audioUrl: 'https://audio-block.radioparadise.com/blocks/chan/0/987654.m4a',
      ext: 'm4a',
      durationSeconds: 1812,
      bitrateLabel: '320k',
      tracks: [
        {
          id: 'rp:block:0:987654:0',
          title: 'Everything In Its Right Place',
          artist: 'Radiohead',
          album: 'Kid A',
          durationSeconds: 245,
          remoteUrl: 'https://audio-block.radioparadise.com/blocks/chan/0/987654.m4a',
          fileName: 'rp-chan-0-987654.m4a',
          artworkUrl: 'https://img.radioparadise.com/covers/l/99999.jpg',
          cueOffsetSeconds: 0,
        },
        {
          id: 'rp:block:0:987654:1',
          title: 'Time (You and I)',
          artist: 'Khruangbin',
          album: 'Mordechai',
          durationSeconds: 342,
          remoteUrl: 'https://audio-block.radioparadise.com/blocks/chan/0/987654.m4a',
          fileName: 'rp-chan-0-987654.m4a',
          artworkUrl: 'https://img.radioparadise.com/covers/l/12345.jpg',
          cueOffsetSeconds: 245,
        },
        {
          id: 'rp:block:0:987654:2',
          title: 'Kerala',
          artist: 'Bonobo',
          durationSeconds: 230,
          remoteUrl: 'https://audio-block.radioparadise.com/blocks/chan/0/987654.m4a',
          fileName: 'rp-chan-0-987654.m4a',
          artworkUrl: 'https://img.radioparadise.com/covers/l/55555.jpg',
          cueOffsetSeconds: 587,
        },
      ],
    });
  });

  it('throws descriptive error when get_block returns non-200 status', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('Server Error', { status: 503 }));
    await expect(resolveRadioParadiseBlock('1', fetchMock)).rejects.toThrow(/503/);
  });
});

describe('offline pack formatters', () => {
  it('formats durations safely for seconds, hours, zero, negative, and NaN', () => {
    expect(formatOfflineDuration(245)).toBe('4:05');
    expect(formatOfflineDuration(3725)).toBe('1:02:05');
    expect(formatOfflineDuration(0)).toBe('0:00');
    expect(formatOfflineDuration(-15)).toBe('0:00');
    expect(formatOfflineDuration(Number.NaN)).toBe('0:00');
  });

  it('formats storage sizes in B, KB, MB, and GB', () => {
    expect(formatStorageBytes(0)).toBe('0 B');
    expect(formatStorageBytes(-100)).toBe('0 B');
    expect(formatStorageBytes(Number.NaN)).toBe('0 B');
    expect(formatStorageBytes(512)).toBe('512 B');
    expect(formatStorageBytes(640 * 1024)).toBe('640 KB');
    expect(formatStorageBytes(48.2 * 1024 * 1024)).toBe('48.2 MB');
    expect(formatStorageBytes(1.2 * 1024 * 1024 * 1024)).toBe('1.2 GB');
  });
});

describe('searchArchiveCcPacks', () => {
  it('queries archive.org advancedsearch with CC/PD filters and maps results accurately', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        response: {
          docs: [
            {
              identifier: 'OpenGoldbergVariations',
              title: 'The Open Goldberg Variations',
              creator: 'Kimiko Ishizaka',
              description: '<p>Studio recording of <b>Bach</b>.</p>',
              licenseurl: 'http://creativecommons.org/publicdomain/zero/1.0/',
              subject: ['Classical Piano', 'Bach'],
              item_size: 102 * 1024 * 1024,
            },
            {
              identifier: 'DWK123',
              title: 'Curses From Past Times',
              creator: 'ProleteR',
              licenseurl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
              subject: 'Jazz-Hop',
              item_size: 68 * 1024 * 1024,
            },
          ],
        },
      }),
    );

    const results = await searchArchiveCcPacks('piano', {
      limit: 10,
      fetchImpl: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const calledUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(calledUrl.origin + calledUrl.pathname).toBe('https://archive.org/advancedsearch.php');
    expect(calledUrl.searchParams.get('q')).toContain('(piano)');
    expect(calledUrl.searchParams.get('q')).toContain('mediatype:audio');
    expect(calledUrl.searchParams.get('q')).toContain(
      '(licenseurl:*creativecommons* OR licenseurl:*publicdomain*)',
    );
    expect(calledUrl.searchParams.get('q')).not.toContain('-licenseurl:*nc*');
    expect(calledUrl.searchParams.get('rows')).toBe('10');

    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({
      id: 'ia:OpenGoldbergVariations',
      source: 'archive-cc',
      archiveIdentifier: 'OpenGoldbergVariations',
      title: 'The Open Goldberg Variations',
      subtitle: 'Kimiko Ishizaka',
      description: 'Studio recording of Bach .',
      moodTag: 'Classical Piano',
      licenseName: 'CC0 1.0 Public Domain',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      artworkUrl: 'https://archive.org/services/img/OpenGoldbergVariations',
      desktopOnly: false,
      commercialSafe: true,
    });
    expect(results[1]).toMatchObject({
      id: 'ia:DWK123',
      licenseName: 'CC BY-NC-ND 3.0',
      commercialSafe: false,
      desktopOnly: false,
    });
  });

  it('adds -licenseurl:*nc* and excludes non-commercial docs when commercialOnly is true', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      makeJsonResponse({
        response: {
          docs: [
            {
              identifier: 'bof060',
              title: 'The Sheltering Sky',
              creator: 'Grove of Whispers',
              licenseurl: 'http://creativecommons.org/licenses/by/4.0/',
            },
            {
              identifier: 'nc-leak',
              title: 'NC Item',
              licenseurl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
            },
          ],
        },
      }),
    );

    const results = await searchArchiveCcPacks('ambient', {
      commercialOnly: true,
      fetchImpl: fetchMock,
    });

    const calledUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(calledUrl.searchParams.get('q')).toContain('-licenseurl:*nc*');
    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe('ia:bof060');
    expect(results[0]?.commercialSafe).toBe(true);
    expect(results[0]?.licenseName).toBe('CC BY 4.0');
  });

  it('throws on non-200 HTTP responses', async () => {
    const errorFetch = vi.fn<typeof fetch>(async () => new Response('Unavailable', { status: 503 }));
    await expect(
      searchArchiveCcPacks('jazz', { fetchImpl: errorFetch }),
    ).rejects.toThrow(/503/);
  });
});
