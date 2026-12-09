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

// Support isolated userData directory (e.g. for Playwright E2E) BEFORE app.whenReady()
const customUserData = process.env.EZ2LISTEN_USER_DATA?.trim();
if (customUserData) {
  fs.mkdirSync(customUserData, { recursive: true });
  app.setPath('userData', customUserData);
}

if (process.env.ELECTRON_DISABLE_GPU === '1') {
  app.disableHardwareAcceleration();
}

const hasSingleInstanceLock = customUserData
  ? true
  : app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
}

interface AppRuntime {
  proxy: StreamProxyServer;
  windows: WindowsManager;
  trayHotkeys: TrayHotkeys | null;
  unregisterIpc: () => void;
  updateInitialTimer: ReturnType<typeof setTimeout> | null;
  updateIntervalTimer: ReturnType<typeof setInterval> | null;
}

let runtime: AppRuntime | null = null;
let cleanedUp = false;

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
    proxy,
    windows,
    trayHotkeys,
    unregisterIpc,
    updateInitialTimer,
    updateIntervalTimer,
  };

  windows.createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      windows.createMainWindow();
    } else {
      windows.showMainWindow();
    }
  });
}

if (hasSingleInstanceLock) {
  app.on('second-instance', () => {
    runtime?.windows.showMainWindow();
  });

  void app.whenReady().then(() => {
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
