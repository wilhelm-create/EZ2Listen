import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_EQ_PRESETS,
  DEFAULT_APP_SETTINGS,
  type NowPlayingTrack,
  type Station,
  type StreamTelemetry,
} from '@ez2listen/core';

type IpcHandler = (event: unknown, ...args: unknown[]) => unknown;

const mockState = vi.hoisted(() => ({
  handlers: new Map<string, IpcHandler>(),
  removedChannels: [] as string[],
  clipboardText: '',
  clipboardImageWritten: false,
  openedUrls: [] as string[],
}));

vi.mock('electron', () => ({
  ipcMain: {
    handle: vi.fn((channel: string, listener: IpcHandler) => {
      mockState.handlers.set(channel, listener);
    }),
    removeHandler: vi.fn((channel: string) => {
      mockState.handlers.delete(channel);
      mockState.removedChannels.push(channel);
    }),
  },
  clipboard: {
    writeText: vi.fn((text: string) => {
      mockState.clipboardText = text;
    }),
    writeImage: vi.fn(() => {
      mockState.clipboardImageWritten = true;
    }),
  },
  nativeImage: {
    createFromDataURL: vi.fn((dataUrl: string) => ({
      isEmpty: () => !dataUrl.startsWith('data:image/png;base64,'),
    })),
  },
  shell: {
    openExternal: vi.fn(async (url: string) => {
      mockState.openedUrls.push(url);
    }),
  },
  app: {
    getPath: vi.fn(() => os.tmpdir()),
    getVersion: vi.fn(() => '1.2.0'),
    setPath: vi.fn(),
    disableHardwareAcceleration: vi.fn(),
    requestSingleInstanceLock: vi.fn(() => false),
    setAsDefaultProtocolClient: vi.fn(() => true),
    on: vi.fn(),
    whenReady: vi.fn(async () => undefined),
    quit: vi.fn(),
  },
  BrowserWindow: {
    getAllWindows: vi.fn(() => []),
  },
}));

import { IPC_CHANNELS } from '../../src/shared/ipc-channels';
import { extractDeepLinkFromArgv, parseDeepLinkUrl } from '../../src/main/index';
import { AtomicStore } from '../../src/main/storage/atomic-store';
import { ShareObsBridge } from '../../src/main/os/share-obs-bridge';
import { UpdateChecker, compareSemver } from '../../src/main/os/update-checker';
import {
  registerIpcRouter,
  type CatalogRegistryLike,
  type StreamProxyLike,
  type WindowsManagerLike,
} from '../../src/main/ipc-router';

const SAMPLE_STATION: Station = {
  id: 'radioparadise:main',
  providerId: 'radioparadise',
  remoteId: 'main',
  name: 'Radio Paradise Main Mix',
  adFreeTier: 'verified_zero_ads',
  tags: ['eclectic', 'flac'],
  streams: [
    {
      url: 'https://stream.radioparadise.com/flacm',
      protocol: 'direct',
      codec: 'FLAC',
      bitrateKbps: 1000,
    },
  ],
};

const SAMPLE_TRACK: NowPlayingTrack = {
  canonicalKey: 'radiohead::reckoner',
  title: 'Reckoner',
  artist: 'Radiohead',
  rawStreamTitle: 'Radiohead - Reckoner',
  album: 'In Rainbows',
  stationId: SAMPLE_STATION.id,
  stationName: SAMPLE_STATION.name,
  providerId: 'radioparadise',
  startedAtIso: '2026-01-01T12:00:00.000Z',
};

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

describe('Desktop Win11 Shell', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2listen-shell-test-'));
    mockState.handlers.clear();
    mockState.removedChannels = [];
    mockState.clipboardText = '';
    mockState.clipboardImageWritten = false;
    mockState.openedUrls = [];
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe('AtomicStore', () => {
    it('initializes with default settings and built-in EQ presets and persists across reloads', () => {
      const storePath = path.join(tmpDir, 'state.json');
      const store = new AtomicStore(storePath);

      const initial = store.getState();
      expect(initial.settings).toEqual(DEFAULT_APP_SETTINGS);
      expect(initial.eqPresets).toHaveLength(BUILTIN_EQ_PRESETS.length);
      expect(fs.existsSync(storePath)).toBe(true);

      store.updateSettings({ closeToTray: false, obsExportEnabled: true });
      store.incrementBlockedAds(3);
      store.recordRecentStation(SAMPLE_STATION.id);

      const reloaded = new AtomicStore(storePath);
      const state = reloaded.getState();
      expect(state.settings.closeToTray).toBe(false);
      expect(state.settings.obsExportEnabled).toBe(true);
      expect(state.blockedAdsTotal).toBe(3);
      expect(state.recentStationIds).toEqual([SAMPLE_STATION.id]);
    });

    it('recovers from corrupt JSON by backing up to .corrupt-<ts> and restoring defaults', () => {
      const storePath = path.join(tmpDir, 'corrupt-state.json');
      fs.writeFileSync(storePath, '{ not valid json !!!', 'utf8');

      const store = new AtomicStore(storePath);
      const state = store.getState();
      expect(state.settings).toEqual(DEFAULT_APP_SETTINGS);
      expect(state.likedSongs).toEqual([]);

      const files = fs.readdirSync(tmpDir);
      const backup = files.find((name) => name.startsWith('corrupt-state.json.corrupt-'));
      expect(backup).toBeDefined();
      expect(fs.readFileSync(path.join(tmpDir, backup ?? ''), 'utf8')).toBe('{ not valid json !!!');
    });

    it('recovers from schema-invalid JSON by backing up and restoring defaults', () => {
      const storePath = path.join(tmpDir, 'invalid-schema.json');
      fs.writeFileSync(storePath, JSON.stringify({ likedSongs: 'broken' }), 'utf8');

      const store = new AtomicStore(storePath);
      expect(store.getState().settings).toEqual(DEFAULT_APP_SETTINGS);

      const files = fs.readdirSync(tmpDir);
      expect(files.some((name) => name.startsWith('invalid-schema.json.corrupt-'))).toBe(true);
    });

    it('toggles liked songs, updates metadata, and pins/unpins stations', () => {
      const storePath = path.join(tmpDir, 'mutations.json');
      const store = new AtomicStore(storePath);

      const added = store.toggleLikeSong(SAMPLE_TRACK);
      expect(added.liked).toBe(true);
      expect(added.likedSongs).toHaveLength(1);

      const updated = store.updateLikedSongMeta(SAMPLE_TRACK.canonicalKey, {
        userNote: 'Great guitar riff',
        userTags: ['chill', 'night'],
      });
      expect(updated?.userNote).toBe('Great guitar riff');
      expect(updated?.userTags).toEqual(['chill', 'night']);

      const removed = store.toggleLikeSong(SAMPLE_TRACK);
      expect(removed.liked).toBe(false);
      expect(removed.likedSongs).toHaveLength(0);

      const pinned = store.pinStation(SAMPLE_STATION, 'folder-1');
      expect(pinned).toHaveLength(1);
      expect(pinned[0]?.folderId).toBe('folder-1');
      expect(pinned[0]?.orderIndex).toBe(0);

      const unpinned = store.unpinStation(SAMPLE_STATION.id);
      expect(unpinned).toHaveLength(0);
    });
  });

  describe('ShareObsBridge', () => {
    it('writes now-playing.txt and now-playing.json atomically and clears on null', async () => {
      const obsDir = path.join(tmpDir, 'obs');
      const bridge = new ShareObsBridge(obsDir);

      const ok = await bridge.writeObsNowPlaying(SAMPLE_TRACK);
      expect(ok).toBe(true);

      const txt = fs.readFileSync(path.join(obsDir, 'now-playing.txt'), 'utf8');
      expect(txt).toBe('Radiohead - Reckoner');

      const parsedJson = JSON.parse(
        fs.readFileSync(path.join(obsDir, 'now-playing.json'), 'utf8')
      ) as { artist: string; title: string; stationId: string };
      expect(parsedJson.artist).toBe('Radiohead');
      expect(parsedJson.title).toBe('Reckoner');
      expect(parsedJson.stationId).toBe(SAMPLE_STATION.id);

      const cleared = await bridge.writeObsNowPlaying(null);
      expect(cleared).toBe(true);
      expect(fs.readFileSync(path.join(obsDir, 'now-playing.txt'), 'utf8')).toBe('');

      const clearedJson = JSON.parse(
        fs.readFileSync(path.join(obsDir, 'now-playing.json'), 'utf8')
      ) as { artist: string; title: string; stationId: string | null };
      expect(clearedJson.artist).toBe('');
      expect(clearedJson.title).toBe('');
      expect(clearedJson.stationId).toBeNull();
    });

    it('strictly enforces https: protocol in openExternalUrl', async () => {
      const bridge = new ShareObsBridge(path.join(tmpDir, 'obs'));

      expect(await bridge.openExternalUrl('https://ez2listen.com/station/rp')).toBe(true);
      expect(mockState.openedUrls).toEqual(['https://ez2listen.com/station/rp']);

      expect(await bridge.openExternalUrl('http://ez2listen.com')).toBe(false);
      expect(await bridge.openExternalUrl('javascript:alert(1)')).toBe(false);
      expect(await bridge.openExternalUrl('file:///C:/Windows/System32/calc.exe')).toBe(false);
      expect(await bridge.openExternalUrl('data:text/html,<h1>hi</h1>')).toBe(false);
      expect(await bridge.openExternalUrl('not-a-url')).toBe(false);
      expect(mockState.openedUrls).toHaveLength(1);
    });

    it('validates PNG data URLs for copyShareImage and copies text', () => {
      const bridge = new ShareObsBridge(path.join(tmpDir, 'obs'));

      expect(bridge.copyShareImage(SAMPLE_PNG_DATA_URL)).toBe(true);
      expect(mockState.clipboardImageWritten).toBe(true);

      expect(bridge.copyShareImage('data:image/jpeg;base64,AAAA')).toBe(false);
      expect(bridge.copyShareImage('https://example.com/image.png')).toBe(false);

      expect(bridge.copyText('Radiohead - Reckoner')).toBe(true);
      expect(mockState.clipboardText).toBe('Radiohead - Reckoner');
    });
  });

  describe('registerIpcRouter', () => {
    const createDeps = () => {
      const store = new AtomicStore(path.join(tmpDir, 'router-state.json'));
      const shareObs = new ShareObsBridge(path.join(tmpDir, 'obs'));
      const exportDir = path.join(tmpDir, 'exports');

      const telemetry: StreamTelemetry = {
        status: 'playing',
        dvrBufferedSeconds: 12,
        isLiveEdge: true,
        isRecording: false,
        adShieldActive: false,
        blockedAdsCount: 0,
      };

      const registry: CatalogRegistryLike = {
        getStations: vi.fn(async () => [SAMPLE_STATION]),
        searchStations: vi.fn(async () => [SAMPLE_STATION]),
        getNowPlaying: vi.fn(async () => SAMPLE_TRACK),
      };

      const proxy: StreamProxyLike = {
        startStream: vi.fn(async () => telemetry),
        stopStream: vi.fn(async () => undefined),
        getTelemetry: vi.fn(() => telemetry),
        triggerManualAdSkip: vi.fn(async () => ({
          isAd: true,
          confidence: 1,
          reason: 'manual',
          layer: 'manual_skip' as const,
        })),
        startRecording: vi.fn(async () => ({
          started: true,
          filePath: path.join(tmpDir, 'rec.mp3'),
        })),
        stopRecording: vi.fn(async () => null),
      };

      const windows: WindowsManagerLike = {
        openMiniPlayer: vi.fn(),
        closeMiniPlayer: vi.fn(),
        toggleFullscreen: vi.fn(),
        minimize: vi.fn(),
        maximize: vi.fn(),
        closeOrHideToTray: vi.fn(),
      };

      const openRecordingsFolder = vi.fn(async () => undefined);

      return { store, registry, proxy, windows, shareObs, exportDir, openRecordingsFolder };
    };

    it('registers every request/response IPC channel and unregisters on dispose', () => {
      const deps = createDeps();
      const dispose = registerIpcRouter(deps);

      const eventChannels = new Set<string>([
        IPC_CHANNELS.ON_METADATA_UPDATE,
        IPC_CHANNELS.ON_TELEMETRY_UPDATE,
        IPC_CHANNELS.ON_AD_SHIELD_EVENT,
        IPC_CHANNELS.ON_GLOBAL_ACTION,
        IPC_CHANNELS.ON_UPDATE_AVAILABLE,
        IPC_CHANNELS.ON_OFFLINE_DOWNLOAD_PROGRESS,
      ]);

      const expectedInvokeChannels = Object.values(IPC_CHANNELS).filter(
        (ch) => !eventChannels.has(ch)
      );

      expect(mockState.handlers.size).toBe(expectedInvokeChannels.length);
      for (const channel of expectedInvokeChannels) {
        expect(mockState.handlers.has(channel)).toBe(true);
      }

      dispose();
      expect(mockState.handlers.size).toBe(0);
      expect(mockState.removedChannels).toHaveLength(expectedInvokeChannels.length);
    });

    it('validates payloads and executes EXPORT_LIKED_SONGS, START_STREAM, START_RECORDING, and GET_NOW_PLAYING', async () => {
      const deps = createDeps();
      const dispose = registerIpcRouter(deps);

      const toggleLike = mockState.handlers.get(IPC_CHANNELS.TOGGLE_LIKE_SONG);
      const exportLiked = mockState.handlers.get(IPC_CHANNELS.EXPORT_LIKED_SONGS);
      const startStream = mockState.handlers.get(IPC_CHANNELS.START_STREAM);
      const startRecording = mockState.handlers.get(IPC_CHANNELS.START_RECORDING);
      const getNowPlaying = mockState.handlers.get(IPC_CHANNELS.GET_NOW_PLAYING);

      expect(toggleLike).toBeDefined();
      expect(exportLiked).toBeDefined();
      expect(startStream).toBeDefined();
      expect(startRecording).toBeDefined();
      expect(getNowPlaying).toBeDefined();

      await toggleLike?.({}, SAMPLE_TRACK);

      const exported = (await exportLiked?.({}, 'csv')) as { saved: boolean; filePath?: string };
      expect(exported.saved).toBe(true);
      expect(exported.filePath).toBeDefined();
      expect(fs.existsSync(exported.filePath ?? '')).toBe(true);
      const csvContent = fs.readFileSync(exported.filePath ?? '', 'utf8');
      expect(csvContent).toContain('Radiohead');
      expect(csvContent).toContain('Reckoner');

      const streamRes = (await startStream?.({}, SAMPLE_STATION, 0)) as StreamTelemetry;
      expect(streamRes.status).toBe('playing');
      expect(deps.store.getState().recentStationIds[0]).toBe(SAMPLE_STATION.id);

      const recRes = (await startRecording?.({})) as { started: boolean; filePath?: string };
      expect(recRes.started).toBe(true);

      const nowPlaying = (await getNowPlaying?.({}, SAMPLE_STATION.id)) as NowPlayingTrack | null;
      expect(nowPlaying?.title).toBe('Reckoner');

      // Invalid payload rejected by Zod
      await expect(async () => exportLiked?.({}, 'xml')).rejects.toThrow();

      dispose();
    });

    it('routes CHECK_FOR_UPDATES and GET_UPDATE_STATUS through UpdateChecker', async () => {
      const mockFetch = vi.fn(async () =>
        new Response(
          JSON.stringify({
            tag_name: 'v1.2.0',
            html_url: 'https://github.com/wilhelm-create/EZ2Listen/releases/tag/v1.2.0',
            body: 'New Apple liquid-glass UI and auto-update notifications.',
            published_at: '2026-12-09T10:00:00Z',
            assets: [
              {
                name: 'EZ2Listen-Setup-1.2.0-x64.exe',
                browser_download_url:
                  'https://github.com/wilhelm-create/EZ2Listen/releases/download/v1.2.0/EZ2Listen-Setup-1.2.0-x64.exe',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

      const updateChecker = new UpdateChecker({
        currentVersion: '1.0.0',
        fetchImpl: mockFetch as unknown as typeof fetch,
      });
      const deps = { ...createDeps(), updateChecker };
      const dispose = registerIpcRouter(deps);

      const checkHandler = mockState.handlers.get(IPC_CHANNELS.CHECK_FOR_UPDATES);
      const statusHandler = mockState.handlers.get(IPC_CHANNELS.GET_UPDATE_STATUS);
      expect(statusHandler?.({})).toBeNull();

      const checkRes = (await checkHandler?.({})) as {
        status: string;
        latestVersion: string;
        downloadUrl: string;
      };
      expect(checkRes.status).toBe('update-available');
      expect(checkRes.latestVersion).toBe('1.2.0');
      expect(checkRes.downloadUrl).toContain('EZ2Listen-Setup-1.2.0-x64.exe');
      expect(statusHandler?.({})).toEqual(checkRes);

      dispose();
    });
  });

  describe('UpdateChecker', () => {
    it('compares semver versions and handles up-to-date, update-available, and network errors', async () => {
      expect(compareSemver('1.1.0', '1.0.0')).toBe(1);
      expect(compareSemver('v1.0.0', '1.0.0')).toBe(0);
      expect(compareSemver('0.9.5', '1.0.0')).toBe(-1);

      const upToDateChecker = new UpdateChecker({
        currentVersion: '1.0.0',
        fetchImpl: vi.fn(async () =>
          new Response(
            JSON.stringify({
              tag_name: 'v1.0.0',
              html_url: 'https://github.com/wilhelm-create/EZ2Listen/releases/tag/v1.0.0',
              assets: [],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          )
        ) as unknown as typeof fetch,
      });

      const upRes = await upToDateChecker.checkForUpdates();
      expect(upRes.status).toBe('up-to-date');
      expect(upRes.latestVersion).toBe('1.0.0');

      const errorChecker = new UpdateChecker({
        currentVersion: '1.0.0',
        fetchImpl: vi.fn(async () => {
          throw new Error('Network offline');
        }) as unknown as typeof fetch,
      });

      const errRes = await errorChecker.checkForUpdates();
      expect(errRes.status).toBe('error');
      expect(errRes.errorMessage).toBe('Network offline');
    });
  });

  describe('parseDeepLinkUrl & extractDeepLinkFromArgv (ez2listen://)', () => {
    it('parses ez2listen://lobby?stay=<name> into lobbySafeOnly mode with sanitized stay label', () => {
      const parsed = parseDeepLinkUrl(
        'ez2listen://lobby?stay=Popcorn%20Hostel%0ABucharest&soundscape=soft-rain',
      );
      expect(parsed).toEqual({
        protocol: 'ez2listen',
        action: 'lobby',
        lobbySafeOnly: true,
        stayLabel: 'Popcorn Hostel Bucharest',
        stationId: null,
        soundscapeId: 'soft-rain',
        rawUrl: 'ez2listen://lobby?stay=Popcorn%20Hostel%0ABucharest&soundscape=soft-rain',
      });

      const bareLobby = parseDeepLinkUrl('ez2listen://lobby');
      expect(bareLobby?.action).toBe('lobby');
      expect(bareLobby?.lobbySafeOnly).toBe(true);
      expect(bareLobby?.stayLabel).toBeNull();
    });

    it('parses station deep-links and rejects non-ez2listen or malformed URLs', () => {
      const stationLink = parseDeepLinkUrl('ez2listen://station?id=radioparadise:main');
      expect(stationLink?.action).toBe('station');
      expect(stationLink?.lobbySafeOnly).toBe(false);
      expect(stationLink?.stationId).toBe('radioparadise:main');

      expect(parseDeepLinkUrl('https://ez2listen.com/lobby?stay=Test')).toBeNull();
      expect(parseDeepLinkUrl('javascript:alert(1)')).toBeNull();
      expect(parseDeepLinkUrl('')).toBeNull();
      expect(parseDeepLinkUrl('not-a-valid-url')).toBeNull();

      const fromArgv = extractDeepLinkFromArgv([
        'C:\\Program Files\\EZ2Listen\\EZ2Listen.exe',
        '--allow-file-access-from-files',
        'ez2listen://lobby?stay=Villa%20Luna',
      ]);
      expect(fromArgv?.lobbySafeOnly).toBe(true);
      expect(fromArgv?.stayLabel).toBe('Villa Luna');
    });
  });
});
