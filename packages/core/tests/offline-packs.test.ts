import { describe, expect, it, vi } from 'vitest';
import {
  CURATED_OFFLINE_PACKS,
  formatOfflineDuration,
  formatStorageBytes,
  getOfflinePackById,
  getOfflinePackCatalog,
  resolveArchivePackTracks,
  resolveRadioParadiseBlock,
} from '../src/index';
import type { OfflinePackCatalogItem } from '../src/types';

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('offline pack catalog', () => {
  it('contains 10 curated packs (6 web+desktop and 4 desktop-only)', () => {
    expect(CURATED_OFFLINE_PACKS).toHaveLength(10);

    const webPacks = getOfflinePackCatalog();
    expect(webPacks).toHaveLength(6);
    expect(webPacks.every((pack) => pack.desktopOnly === false)).toBe(true);
    expect(webPacks.every((pack) => pack.source === 'archive-cc')).toBe(true);

    const allPacks = getOfflinePackCatalog({ includeDesktopOnly: true });
    expect(allPacks).toHaveLength(10);
    const desktopOnlyPacks = allPacks.filter((pack) => pack.desktopOnly);
    expect(desktopOnlyPacks).toHaveLength(4);
    expect(desktopOnlyPacks.every((pack) => pack.source === 'radioparadise-block')).toBe(true);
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
