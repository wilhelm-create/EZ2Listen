import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, shell } from 'electron';
import type {
  AdDetectionResult,
  AppSettings,
  NowPlayingTrack,
  StreamTelemetry,
} from '@ez2listen/core';
import { IPC_CHANNELS, type GlobalActionEvent } from '../shared/ipc-channels';
import { StreamProxyServer } from './audio/stream-proxy-server';
import { registerIpcRouter } from './ipc-router';
import { OfflinePackManager } from './offline/offline-pack-manager';
import { ShareObsBridge } from './os/share-obs-bridge';
import { TrayHotkeys } from './os/tray-hotkeys';
import { UpdateChecker } from './os/update-checker';
import { WindowsManager } from './os/windows-manager';
import { ProviderRegistry } from './providers/registry';
import { AtomicStore } from './storage/atomic-store';

const isVitest = process.env.VITEST === 'true';

export interface ParsedDeepLink {
  protocol: 'ez2listen';
  action: 'lobby' | 'station' | 'soundscape' | 'unknown';
  lobbySafeOnly: boolean;
  stayLabel: string | null;
  stationId: string | null;
  soundscapeId: string | null;
  rawUrl: string;
}

const STAY_CONTROL_CHARS = /[\r\n\t\x00-\x1f\x7f]+/g;
const SAFE_ID_PATTERN = /^[a-zA-Z0-9:._-]{1,120}$/;
const SAFE_SOUNDSCAPE_PATTERN = /^[a-z0-9-]{2,40}$/;

function sanitizeStayLabel(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(STAY_CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  return cleaned.slice(0, 80);
}

/**
 * Pure parser for `ez2listen://` protocol deep-links (e.g. `ez2listen://lobby?stay=Popcorn%20Hostel`).
 * Returns `null` when the input is not a valid `ez2listen://` URL.
 */
export function parseDeepLinkUrl(rawUrl: string): ParsedDeepLink | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'ez2listen:') {
    return null;
  }

  const route = (parsed.hostname || parsed.pathname.replace(/^\/+/, '')).toLowerCase();
  const stayLabel = sanitizeStayLabel(parsed.searchParams.get('stay'));
  const rawSoundscape = parsed.searchParams.get('soundscape')?.trim().toLowerCase() ?? '';
  const soundscapeId = SAFE_SOUNDSCAPE_PATTERN.test(rawSoundscape) ? rawSoundscape : null;
  const rawId = parsed.searchParams.get('id')?.trim() ?? '';
  const safeId = SAFE_ID_PATTERN.test(rawId) ? rawId : null;

  if (route === 'lobby') {
    return {
      protocol: 'ez2listen',
      action: 'lobby',
      lobbySafeOnly: true,
      stayLabel,
      stationId: null,
      soundscapeId,
      rawUrl: trimmed,
    };
  }

  if (route === 'soundscape') {
    const resolvedSoundscape =
      soundscapeId ?? (SAFE_SOUNDSCAPE_PATTERN.test(rawId.toLowerCase()) ? rawId.toLowerCase() : null);
    return {
      protocol: 'ez2listen',
      action: 'soundscape',
      lobbySafeOnly: parsed.searchParams.get('lobbySafe') === '1',
      stayLabel,
      stationId: null,
      soundscapeId: resolvedSoundscape,
      rawUrl: trimmed,
    };
  }

  if (route === 'station') {
    return {
      protocol: 'ez2listen',
      action: 'station',
      lobbySafeOnly: false,
      stayLabel,
      stationId: safeId,
      soundscapeId: null,
      rawUrl: trimmed,
    };
  }

  return {
    protocol: 'ez2listen',
    action: 'unknown',
    lobbySafeOnly: false,
    stayLabel,
    stationId: null,
    soundscapeId: null,
    rawUrl: trimmed,
  };
}

export function extractDeepLinkFromArgv(argv: readonly string[]): ParsedDeepLink | null {
  for (const arg of argv) {
    if (typeof arg === 'string' && arg.trim().toLowerCase().startsWith('ez2listen://')) {
      const parsed = parseDeepLinkUrl(arg);
      if (parsed) return parsed;
    }
  }
  return null;
}

// Support isolated userData directory (e.g. for Playwright E2E) BEFORE app.whenReady()
const customUserData = !isVitest ? process.env.EZ2LISTEN_USER_DATA?.trim() : undefined;
if (customUserData) {
  fs.mkdirSync(customUserData, { recursive: true });
  app.setPath('userData', customUserData);
}

if (!isVitest && process.env.ELECTRON_DISABLE_GPU === '1') {
  app.disableHardwareAcceleration();
}

const hasSingleInstanceLock = isVitest
  ? false
  : customUserData
    ? true
    : app.requestSingleInstanceLock();

if (!isVitest && !hasSingleInstanceLock) {
  app.quit();
}

interface AppRuntime {
  store: AtomicStore;
  proxy: StreamProxyServer;
  windows: WindowsManager;
  trayHotkeys: TrayHotkeys | null;
  unregisterIpc: () => void;
  updateInitialTimer: ReturnType<typeof setTimeout> | null;
  updateIntervalTimer: ReturnType<typeof setInterval> | null;
}

let runtime: AppRuntime | null = null;
let cleanedUp = false;
let pendingDeepLink: ParsedDeepLink | null = !isVitest ? extractDeepLinkFromArgv(process.argv) : null;

function registerEz2ListenProtocol(): void {
  if (typeof app?.setAsDefaultProtocolClient !== 'function') {
    return;
  }
  try {
    if (process.defaultApp && process.argv.length >= 2 && process.argv[1]) {
      app.setAsDefaultProtocolClient('ez2listen', process.execPath, [
        path.resolve(process.argv[1]),
      ]);
    } else {
      app.setAsDefaultProtocolClient('ez2listen');
    }
  } catch {
    // Non-fatal in headless/test environments
  }
}

function forwardDeepLinkToWindow(win: BrowserWindow, deepLink: ParsedDeepLink): void {
  if (win.isDestroyed()) return;
  const serialized = JSON.stringify(deepLink);
  const script = `window.__EZ2LISTEN_DEEP_LINK__ = ${serialized};
window.dispatchEvent(new CustomEvent('ez2listen:deep-link', { detail: ${serialized} }));
if (${deepLink.lobbySafeOnly ? 'true' : 'false'} && !document.querySelector('[data-ambient-fullscreen="true"]')) {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F11', bubbles: true }));
}`;
  void win.webContents.executeJavaScript(script, true).catch(() => {});
}

function handleIncomingDeepLink(deepLink: ParsedDeepLink): void {
  pendingDeepLink = deepLink;
  if (!runtime) {
    return;
  }
  if (deepLink.lobbySafeOnly) {
    runtime.proxy.stopStream();
  }
  runtime.windows.showMainWindow();
  const mainWin = runtime.windows.getMainWindow();
  if (mainWin && !mainWin.isDestroyed() && !mainWin.webContents.isLoading()) {
    forwardDeepLinkToWindow(mainWin, deepLink);
    pendingDeepLink = null;
  }
}

function cleanupRuntime(): void {
  if (cleanedUp || !runtime) {
    return;
  }
  cleanedUp = true;

  const active = runtime;
  active.windows.setQuitting(true);

  if (active.updateInitialTimer !== null) {
    clearTimeout(active.updateInitialTimer);
  }
  if (active.updateIntervalTimer !== null) {
    clearInterval(active.updateIntervalTimer);
  }

  try {
    active.trayHotkeys?.dispose();
  } catch {
    // Non-fatal on shutdown
  }

  try {
    active.unregisterIpc();
  } catch {
    // Non-fatal on shutdown
  }

  try {
    active.store.flushSync();
  } catch {
    // Non-fatal on shutdown
  }

  void active.proxy.stop().catch(() => {
    // Non-fatal on shutdown
  });
}

async function bootstrapDesktopApp(): Promise<void> {
  const userDataDir = app.getPath('userData');
  const stateFilePath = path.join(userDataDir, 'ez2listen-state.json');
  const recordingsDir = path.join(userDataDir, 'recordings');
  const offlinePacksDir = path.join(userDataDir, 'offline-packs');
  const obsDir = path.join(userDataDir, 'obs');
  const exportDir = path.join(userDataDir, 'exports');

  const store = new AtomicStore(stateFilePath);
  const initialState = store.getState();
  const offlinePackManager = new OfflinePackManager({ offlinePacksDir });

  const offlineMode =
    process.env.EZ2LISTEN_OFFLINE_MODE === '1' || process.env.EZ2LISTEN_OFFLINE_MODE === 'true';

  const registry = new ProviderRegistry({
    initialCustomStations: initialState.customStations,
    offlineMode,
  });

  const proxy = new StreamProxyServer({
    recordingsDir,
    obsDir,
    adShieldMode: initialState.settings.adShieldMode,
    resolveOfflineMediaFile: (packId, fileName) =>
      offlinePackManager.resolveMediaFile(packId, fileName),
  });
  await proxy.start();

  const shareObs = new ShareObsBridge(obsDir);

  const windows = new WindowsManager({
    preloadPath: path.join(__dirname, '../preload/index.js'),
    rendererUrl: process.env.ELECTRON_RENDERER_URL,
    rendererHtmlPath: path.join(__dirname, '../renderer/index.html'),
    shouldHideToTrayOnClose: () => store.getState().settings.closeToTray,
  });

  let latestTrack: NowPlayingTrack | null = null;

  proxy.on('metadata', (track: NowPlayingTrack) => {
    latestTrack = track;
    windows.broadcast(IPC_CHANNELS.ON_METADATA_UPDATE, track);
    if (store.getState().settings.obsExportEnabled) {
      void shareObs.writeObsNowPlaying(track).catch(() => {
        // Non-fatal OBS export failure
      });
    }
  });

  proxy.on('telemetry', (telemetry: StreamTelemetry) => {
    windows.broadcast(IPC_CHANNELS.ON_TELEMETRY_UPDATE, telemetry);
  });

  proxy.on('ad-shield', (event: AdDetectionResult) => {
    if (event.isAd) {
      store.incrementBlockedAds(1);
    }
    windows.broadcast(IPC_CHANNELS.ON_AD_SHIELD_EVENT, event);
  });

  const skipTray =
    process.env.EZ2LISTEN_DISABLE_TRAY === '1' || process.env.EZ2LISTEN_HEADLESS === '1';

  let trayHotkeys: TrayHotkeys | null = null;
  if (!skipTray) {
    try {
      trayHotkeys = new TrayHotkeys({
        onToggleShowHide: () => {
          windows.toggleMainWindowVisibility();
        },
        onOpenMiniPlayer: () => {
          windows.openMiniPlayer();
        },
        onQuit: () => {
          windows.setQuitting(true);
          app.quit();
        },
        onGlobalAction: (action: GlobalActionEvent) => {
          windows.broadcast(IPC_CHANNELS.ON_GLOBAL_ACTION, action);
        },
        getCurrentTrackSummary: () =>
          latestTrack
            ? latestTrack.artist
              ? `${latestTrack.artist} - ${latestTrack.title}`
              : latestTrack.title
            : null,
        accelerators: {
          like: initialState.settings.globalHotkeyLike,
          playPause: initialState.settings.globalHotkeyPlayPause,
          nextFav: initialState.settings.globalHotkeyNextFav,
        },
      });
      trayHotkeys.init();
    } catch {
      trayHotkeys = null;
    }
  }

  const applyUpdatedSettings = (settings: AppSettings): void => {
    proxy.setAdShieldMode(settings.adShieldMode);
    trayHotkeys?.updateHotkeys({
      like: settings.globalHotkeyLike,
      playPause: settings.globalHotkeyPlayPause,
      nextFav: settings.globalHotkeyNextFav,
    });
    if (typeof app.setLoginItemSettings === 'function') {
      try {
        app.setLoginItemSettings({ openAtLogin: settings.launchAtLogin });
      } catch {
        // Ignore in headless/test environments
      }
    }
  };

  const updateChecker = new UpdateChecker({
    currentVersion: app.getVersion(),
  });

  const runAndBroadcastUpdateCheck = async () => {
    const result = await updateChecker.checkForUpdates();
    if (result.status === 'update-available') {
      windows.broadcast(IPC_CHANNELS.ON_UPDATE_AVAILABLE, result);
    }
    return result;
  };

  const unregisterIpc = registerIpcRouter({
    store,
    registry,
    proxy,
    windows,
    shareObs,
    exportDir,
    openRecordingsFolder: async () => {
      fs.mkdirSync(recordingsDir, { recursive: true });
      await shell.openPath(recordingsDir);
    },
    onSettingsUpdated: applyUpdatedSettings,
    updateChecker: {
      checkForUpdates: runAndBroadcastUpdateCheck,
      getLastResult: () => updateChecker.getLastResult(),
    },
    offlinePacks: offlinePackManager,
    openOfflineFolder: async () => {
      fs.mkdirSync(offlinePacksDir, { recursive: true });
      await shell.openPath(offlinePacksDir);
    },
    onOfflineDownloadProgress: (progress) => {
      windows.broadcast(IPC_CHANNELS.ON_OFFLINE_DOWNLOAD_PROGRESS, progress);
    },
  });

  let updateInitialTimer: ReturnType<typeof setTimeout> | null = null;
  let updateIntervalTimer: ReturnType<typeof setInterval> | null = null;
  if (!offlineMode && process.env.EZ2LISTEN_HEADLESS !== '1') {
    updateInitialTimer = setTimeout(() => {
      void runAndBroadcastUpdateCheck();
    }, 5000);
    updateIntervalTimer = setInterval(() => {
      void runAndBroadcastUpdateCheck();
    }, 6 * 60 * 60 * 1000);
  }

  runtime = {
    store,
    proxy,
    windows,
    trayHotkeys,
    unregisterIpc,
    updateInitialTimer,
    updateIntervalTimer,
  };

  const mainWin = windows.createMainWindow();
  const proxyPort = proxy.getPort();
  mainWin.webContents.on('did-finish-load', () => {
    if (mainWin.isDestroyed()) return;
    if (Number.isInteger(proxyPort) && proxyPort > 0) {
      void mainWin.webContents
        .executeJavaScript(`window.__EZ2LISTEN_PROXY_PORT__ = ${proxyPort};`, true)
        .catch(() => {});
    }
    if (pendingDeepLink) {
      const nextDeepLink = pendingDeepLink;
      pendingDeepLink = null;
      if (nextDeepLink.lobbySafeOnly) {
        proxy.stopStream();
      }
      forwardDeepLinkToWindow(mainWin, nextDeepLink);
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      windows.createMainWindow();
    } else {
      windows.showMainWindow();
    }
  });
}

if (!isVitest) {
  app.on('open-url', (event, rawUrl) => {
    event.preventDefault();
    const parsed = parseDeepLinkUrl(rawUrl);
    if (parsed) {
      handleIncomingDeepLink(parsed);
    }
  });

  if (hasSingleInstanceLock) {
    app.on('second-instance', (_event, argv) => {
      const parsed = Array.isArray(argv) ? extractDeepLinkFromArgv(argv) : null;
      if (parsed) {
        handleIncomingDeepLink(parsed);
      } else {
        runtime?.windows.showMainWindow();
      }
    });

    void app.whenReady().then(() => {
      registerEz2ListenProtocol();
      void bootstrapDesktopApp();
    });
  }

  app.on('before-quit', () => {
    cleanupRuntime();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      cleanupRuntime();
      app.quit();
    }
  });
}
