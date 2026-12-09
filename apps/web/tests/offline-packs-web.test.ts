import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  getOfflinePackById,
  getSoundscapeStations,
  type OfflineDownloadProgress,
  type OfflinePackCatalogItem,
} from '@ez2listen/core';
import {
  clearAllOfflinePacks,
  deleteOfflinePack,
  downloadArchivePackToIndexedDb,
  getDownloadedPack,
  getOfflineStorageStats,
  getTrackBlob,
  listDownloadedPacks,
} from '../src/lib/offline-pack-storage';
import { getOfflinePacksCopy } from '../src/lib/offline-packs-copy';
import { getWebAudioEngine } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';
import { TravelPacksDrawer } from '../src/components/TravelPacksDrawer';

interface MockAudioElement {
  preload: string;
  volume: number;
  muted: boolean;
  src: string;
  crossOrigin?: string;
  duration: number;
  currentTime: number;
  ended: boolean;
  play: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
  addEventListener: (event: string, listener: () => void) => void;
  emit: (event: string) => void;
}

function createMockAudioFactory(): {
  instances: MockAudioElement[];
  AudioMock: new () => MockAudioElement;
} {
  const instances: MockAudioElement[] = [];

  class AudioMock implements MockAudioElement {
    public preload = 'none';
    public volume = 1;
    public muted = false;
    public src = '';
    public crossOrigin?: string;
    public duration = 120;
    public currentTime = 0;
    public ended = false;
    private listeners = new Map<string, Array<() => void>>();

    public play = vi.fn().mockImplementation(async () => {
      this.ended = false;
      this.emit('loadedmetadata');
      this.emit('playing');
    });

    public pause = vi.fn().mockImplementation(() => {
      this.emit('pause');
    });

    public load = vi.fn();

    public removeAttribute = vi.fn().mockImplementation((attr: string) => {
      if (attr === 'src') {
        this.src = '';
      }
    });

    public constructor() {
      instances.push(this);
    }

    public addEventListener(event: string, listener: () => void): void {
      const existing = this.listeners.get(event) ?? [];
      existing.push(listener);
      this.listeners.set(event, existing);
    }

    public emit(event: string): void {
      const list = this.listeners.get(event) ?? [];
      for (const fn of list) {
        fn();
      }
    }
  }

  return { instances, AudioMock };
}

function createStreamResponse(chunks: Uint8Array[], contentType = 'audio/mpeg'): Response {
  const totalBytes = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(totalBytes),
    },
  });
}

function createTestArchiveMetadata(files: Array<{ name: string; title: string; size: number; length: string }>) {
  return {
    metadata: {
      creator: 'Test Artist',
      title: 'Test Roadtrip LP',
    },
    files: files.map((file, idx) => ({
      name: file.name,
      source: 'original',
      format: 'VBR MP3',
      title: file.title,
      track: String(idx + 1),
      size: String(file.size),
      length: file.length,
    })),
  };
}

const TEST_PACK: OfflinePackCatalogItem = {
  id: 'ia:TESTPACK1',
  source: 'archive-cc',
  archiveIdentifier: 'TESTPACK1',
  title: 'Test Artist — Offline Pack',
  subtitle: 'Test Roadtrip LP',
  description: 'Test Creative Commons offline pack',
  moodTag: 'Ambient',
  licenseName: 'CC BY-NC-ND 3.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
  attributionText: 'Test Artist — Archive.org',
  artworkUrl: 'https://archive.org/services/img/TESTPACK1',
  estimatedMinutes: 4,
  estimatedSizeMb: 1,
  estimatedTrackCount: 2,
  desktopOnly: false,
};

describe('offline-pack-storage', () => {
  beforeEach(async () => {
    await clearAllOfflinePacks();
  });

  afterEach(async () => {
    await clearAllOfflinePacks();
    vi.restoreAllMocks();
  });

  it('downloads archive tracks sequentially with streaming progress, persists blobs, and updates storage stats', async () => {
    const metadataPayload = createTestArchiveMetadata([
      { name: '01_Track_One.mp3', title: 'Track One', size: 100, length: '2:00' },
      { name: '02_Track_Two.mp3', title: 'Track Two', size: 150, length: '3:00' },
    ]);

    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('/metadata/TESTPACK1')) {
        return new Response(JSON.stringify(metadataPayload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('01_Track_One.mp3')) {
        return createStreamResponse([new Uint8Array(40), new Uint8Array(60)]);
      }
      if (url.includes('02_Track_Two.mp3')) {
        // Fallback response without readable stream body (blob-only mock)
        const blobBody = new Uint8Array(150);
        return {
          ok: true,
          status: 200,
          headers: new Headers({ 'Content-Type': 'audio/mpeg', 'Content-Length': '150' }),
          body: null,
          blob: async () => new Blob([blobBody], { type: 'audio/mpeg' }),
        } as unknown as Response;
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    const progressUpdates: OfflineDownloadProgress[] = [];
    const downloaded = await downloadArchivePackToIndexedDb(TEST_PACK, {
      fetchImpl: fetchMock,
      onProgress: (p) => progressUpdates.push(p),
    });

    expect(downloaded.packId).toBe(TEST_PACK.id);
    expect(downloaded.tracks).toHaveLength(2);
    expect(downloaded.totalBytes).toBe(250);
    expect(downloaded.totalDurationSeconds).toBe(300);

    expect(progressUpdates[0]?.status).toBe('resolving');
    expect(progressUpdates.some((p) => p.status === 'downloading')).toBe(true);
    expect(progressUpdates.at(-1)?.status).toBe('completed');
    expect(progressUpdates.at(-1)?.percent).toBe(100);

    const listed = await listDownloadedPacks();
    expect(listed).toHaveLength(1);
    expect(listed[0]?.packId).toBe(TEST_PACK.id);

    const fetchedPack = await getDownloadedPack(TEST_PACK.id);
    expect(fetchedPack?.tracks[0]?.title).toBe('Track One');

    const blob1 = await getTrackBlob(TEST_PACK.id, `${TEST_PACK.id}:1`);
    const blob2 = await getTrackBlob(TEST_PACK.id, `${TEST_PACK.id}:2`);
    expect(blob1?.size).toBe(100);
    expect(blob2?.size).toBe(150);

    const statsBeforeDelete = await getOfflineStorageStats();
    expect(statsBeforeDelete).toEqual({
      packCount: 1,
      trackCount: 2,
      totalBytes: 250,
    });

    await deleteOfflinePack(TEST_PACK.id);
    expect(await listDownloadedPacks()).toHaveLength(0);
    expect(await getTrackBlob(TEST_PACK.id, `${TEST_PACK.id}:1`)).toBeNull();
    expect(await getOfflineStorageStats()).toEqual({
      packCount: 0,
      trackCount: 0,
      totalBytes: 0,
    });
  });

  it('deletes partial blobs and reports cancelled on abort', async () => {
    const controller = new AbortController();
    const metadataPayload = createTestArchiveMetadata([
      { name: '01_Track_One.mp3', title: 'Track One', size: 100, length: '1:00' },
      { name: '02_Track_Two.mp3', title: 'Track Two', size: 100, length: '1:00' },
    ]);

    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('/metadata/TESTPACK1')) {
        return new Response(JSON.stringify(metadataPayload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('01_Track_One.mp3')) {
        return createStreamResponse([new Uint8Array(100)]);
      }
      if (url.includes('02_Track_Two.mp3')) {
        controller.abort();
        const err = new Error('Aborted');
        err.name = 'AbortError';
        throw err;
      }
      throw new Error(`Unexpected URL: ${url}`);
    });

    const progressUpdates: OfflineDownloadProgress[] = [];
    await expect(
      downloadArchivePackToIndexedDb(TEST_PACK, {
        fetchImpl: fetchMock,
        signal: controller.signal,
        onProgress: (p) => progressUpdates.push(p),
      }),
    ).rejects.toThrow();

    expect(progressUpdates.at(-1)?.status).toBe('cancelled');
    expect(await listDownloadedPacks()).toHaveLength(0);
    expect(await getTrackBlob(TEST_PACK.id, `${TEST_PACK.id}:1`)).toBeNull();
    expect(await getOfflineStorageStats()).toEqual({
      packCount: 0,
      trackCount: 0,
      totalBytes: 0,
    });
  });
});

describe('useWebPlayerStore + WebAudioEngine offline playback', () => {
  const originalAudio = globalThis.Audio;
  const originalFetch = globalThis.fetch;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  let audioFactory: ReturnType<typeof createMockAudioFactory>;
  let urlCounter = 0;
  let createObjectUrlSpy: ReturnType<typeof vi.fn>;
  let revokeObjectUrlSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    await clearAllOfflinePacks();
    getWebAudioEngine().stop();

    audioFactory = createMockAudioFactory();
    globalThis.Audio = audioFactory.AudioMock as unknown as typeof Audio;

    urlCounter = 0;
    createObjectUrlSpy = vi.fn(() => `blob:ez2listen-${++urlCounter}`);
    revokeObjectUrlSpy = vi.fn();
    URL.createObjectURL = createObjectUrlSpy as unknown as typeof URL.createObjectURL;
    URL.revokeObjectURL = revokeObjectUrlSpy as unknown as typeof URL.revokeObjectURL;

    useWebPlayerStore.setState({
      activeStation: null,
      nowPlaying: null,
      isPlaying: false,
      isBuffering: false,
      downloadedPacks: [],
      downloadProgressByPackId: {},
      activeOfflinePackId: null,
      activeOfflineTrackIndex: 0,
      offlineCurrentTimeSec: 0,
      offlineDurationSec: 0,
      offlineShuffle: false,
      offlineRepeatMode: 'all',
      offlineStorageBytes: 0,
    });
  });

  afterEach(async () => {
    getWebAudioEngine().stop();
    await clearAllOfflinePacks();
    globalThis.Audio = originalAudio;
    globalThis.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it('downloads curated pack, plays tracks offline, seeks, navigates, handles shuffle/repeat, and clears on live playStation', async () => {
    const curatedPack = getOfflinePackById('ia:DWK031');
    expect(curatedPack).toBeDefined();
    if (!curatedPack) return;

    const metadataPayload = createTestArchiveMetadata([
      { name: '01_First.mp3', title: 'First Breeze', size: 120, length: '1:30' },
      { name: '02_Second.mp3', title: 'Second Drift', size: 140, length: '2:00' },
      { name: '03_Third.mp3', title: 'Third Horizon', size: 160, length: '2:30' },
    ]);

    globalThis.fetch = vi.fn<typeof fetch>(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes(`/metadata/${curatedPack.archiveIdentifier}`)) {
        return new Response(JSON.stringify(metadataPayload), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('01_First.mp3')) {
        return createStreamResponse([new Uint8Array(120)]);
      }
      if (url.includes('02_Second.mp3')) {
        return createStreamResponse([new Uint8Array(140)]);
      }
      if (url.includes('03_Third.mp3')) {
        return createStreamResponse([new Uint8Array(160)]);
      }
      return new Response(JSON.stringify({ stations: [] }), { status: 200 });
    });

    const result = await useWebPlayerStore.getState().downloadOfflinePack(curatedPack.id);
    expect(result?.tracks).toHaveLength(3);
    expect(useWebPlayerStore.getState().downloadedPacks).toHaveLength(1);
    expect(useWebPlayerStore.getState().offlineStorageBytes).toBe(420);

    // Play track 0
    await useWebPlayerStore.getState().playOfflinePackTrack(curatedPack.id, 0);
    let state = useWebPlayerStore.getState();
    expect(state.activeOfflinePackId).toBe(curatedPack.id);
    expect(state.activeOfflineTrackIndex).toBe(0);
    expect(state.activeStation).toBeNull();
    expect(state.isPlaying).toBe(true);
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);

    const offlineAudio = audioFactory.instances[0];
    expect(offlineAudio).toBeDefined();
    expect(offlineAudio?.src).toBe('blob:ez2listen-1');
    expect(offlineAudio?.crossOrigin).toBeUndefined();

    // Seek
    useWebPlayerStore.getState().seekOfflineTrack(45);
    expect(offlineAudio?.currentTime).toBe(45);
    expect(useWebPlayerStore.getState().offlineCurrentTimeSec).toBe(45);

    // Pause and resume via togglePlayPause
    await useWebPlayerStore.getState().togglePlayPause();
    expect(useWebPlayerStore.getState().isPlaying).toBe(false);
    await useWebPlayerStore.getState().togglePlayPause();
    expect(useWebPlayerStore.getState().isPlaying).toBe(true);

    // Next & Prev navigation
    await useWebPlayerStore.getState().playAdjacentOfflineTrack(1);
    expect(useWebPlayerStore.getState().activeOfflineTrackIndex).toBe(1);
    expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:ez2listen-1');

    await useWebPlayerStore.getState().playAdjacentOfflineTrack(-1);
    expect(useWebPlayerStore.getState().activeOfflineTrackIndex).toBe(0);

    // Auto-advance on ended with repeatMode = 'one'
    useWebPlayerStore.getState().cycleOfflineRepeatMode(); // all -> one
    expect(useWebPlayerStore.getState().offlineRepeatMode).toBe('one');
    offlineAudio!.ended = true;
    offlineAudio!.emit('ended');
    await vi.waitFor(() => {
      expect(createObjectUrlSpy.mock.calls.length).toBeGreaterThanOrEqual(4);
    });
    expect(useWebPlayerStore.getState().activeOfflineTrackIndex).toBe(0);

    // Shuffle mode advances to a different track
    useWebPlayerStore.getState().cycleOfflineRepeatMode(); // one -> off
    useWebPlayerStore.getState().cycleOfflineRepeatMode(); // off -> all
    expect(useWebPlayerStore.getState().offlineRepeatMode).toBe('all');
    useWebPlayerStore.getState().toggleOfflineShuffle();
    expect(useWebPlayerStore.getState().offlineShuffle).toBe(true);
    await useWebPlayerStore.getState().playAdjacentOfflineTrack(1);
    expect(useWebPlayerStore.getState().activeOfflineTrackIndex).not.toBe(0);

    // Switching to live radio clears activeOfflinePackId
    const soundscape = getSoundscapeStations()[0];
    expect(soundscape).toBeDefined();
    if (soundscape) {
      await useWebPlayerStore.getState().playStation(soundscape);
      state = useWebPlayerStore.getState();
      expect(state.activeOfflinePackId).toBeNull();
      expect(state.activeStation?.id).toBe(soundscape.id);
    }

    // Deleting pack cleans storage
    await useWebPlayerStore.getState().deleteOfflinePack(curatedPack.id);
    expect(useWebPlayerStore.getState().downloadedPacks).toHaveLength(0);
    expect(useWebPlayerStore.getState().offlineStorageBytes).toBe(0);
  });
});

describe('TravelPacksDrawer UI & localization copy', () => {
  afterEach(() => {
    cleanup();
  });

  it('provides EN and RO copy with EN fallback for unknown locales', () => {
    expect(getOfflinePacksCopy('en').drawerTitle).toBe('Travel Packs');
    expect(getOfflinePacksCopy('ro').drawerTitle).toBe('Pachete Offline');
    expect(getOfflinePacksCopy('fr').drawerTitle).toBe('Travel Packs');
  });

  it('renders downloaded pack tracklist and triggers download / play / delete callbacks', () => {
    const onDownloadPack = vi.fn();
    const onCancelDownload = vi.fn();
    const onDeletePack = vi.fn();
    const onPlayPackTrack = vi.fn();
    const onTogglePlayPause = vi.fn();

    render(
      React.createElement(TravelPacksDrawer, {
        open: true,
        onClose: vi.fn(),
        isOffline: false,
        downloadedPacks: [
          {
            packId: 'ia:DWK031',
            source: 'archive-cc',
            title: 'Aydio — Downtempo Lounge',
            subtitle: 'Deltitnu EP',
            moodTag: 'Downtempo',
            licenseName: 'CC BY-NC-ND 3.0',
            licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
            attributionText: 'Aydio',
            downloadedAtIso: '2026-12-09T12:00:00.000Z',
            totalBytes: 2048,
            totalDurationSeconds: 185,
            tracks: [
              {
                id: 'ia:DWK031:1',
                title: 'Sleeping Beauty',
                artist: 'Aydio',
                remoteUrl: 'https://archive.org/download/DWK031/01.mp3',
                fileName: '01.mp3',
                durationSeconds: 185,
                storedBytes: 2048,
              },
            ],
          },
        ],
        downloadProgressByPackId: {},
        activeOfflinePackId: null,
        activeOfflineTrackIndex: 0,
        isPlaying: false,
        offlineStorageBytes: 2048,
        onDownloadPack,
        onCancelDownload,
        onDeletePack,
        onPlayPackTrack,
        onTogglePlayPause,
      }),
    );

    expect(screen.getByRole('dialog', { name: 'Travel Packs' })).toBeTruthy();
    expect(screen.getByText('2 KB')).toBeTruthy();

    // Expand tracklist & play track
    fireEvent.click(screen.getByRole('button', { name: /Show tracks/i }));
    fireEvent.click(screen.getByRole('button', { name: /Play track: Sleeping Beauty/i }));
    expect(onPlayPackTrack).toHaveBeenCalledWith('ia:DWK031', 0);

    // Trigger download on an available pack
    const downloadButtons = screen.getAllByRole('button', { name: /Download Offline/i });
    expect(downloadButtons.length).toBeGreaterThan(0);
    fireEvent.click(downloadButtons[0]!);
    expect(onDownloadPack).toHaveBeenCalledTimes(1);

    // Delete downloaded pack
    fireEvent.click(screen.getByRole('button', { name: /Delete offline pack/i }));
    expect(onDeletePack).toHaveBeenCalledWith('ia:DWK031');
  });
});
