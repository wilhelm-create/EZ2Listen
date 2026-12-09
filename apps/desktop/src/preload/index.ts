import { contextBridge, ipcRenderer } from 'electron';
import {
  IPC_CHANNELS,
  type EZ2ListenBridgeApi,
  type GlobalActionEvent,
  type UpdateCheckResult,
} from '../shared/ipc-channels';
import type {
  AdDetectionResult,
  NowPlayingTrack,
  OfflineDownloadProgress,
  StreamTelemetry,
} from '@ez2listen/core';

const bridgeApi: EZ2ListenBridgeApi = {
  getStations: (options) => ipcRenderer.invoke(IPC_CHANNELS.GET_STATIONS, options),
  searchStations: (query, options) => ipcRenderer.invoke(IPC_CHANNELS.SEARCH_STATIONS, query, options),
  searchArtist: (query) => ipcRenderer.invoke(IPC_CHANNELS.SEARCH_ARTIST, query),
  addCustomStation: (input) => ipcRenderer.invoke(IPC_CHANNELS.ADD_CUSTOM_STATION, input),
  removeCustomStation: (stationId) => ipcRenderer.invoke(IPC_CHANNELS.REMOVE_CUSTOM_STATION, stationId),
  getNowPlaying: (stationId) => ipcRenderer.invoke(IPC_CHANNELS.GET_NOW_PLAYING, stationId),

  startStream: (station, endpointIndex) =>
    ipcRenderer.invoke(IPC_CHANNELS.START_STREAM, station, endpointIndex),
  stopStream: () => ipcRenderer.invoke(IPC_CHANNELS.STOP_STREAM),
  getStreamTelemetry: () => ipcRenderer.invoke(IPC_CHANNELS.GET_STREAM_TELEMETRY),
  triggerManualAdSkip: () => ipcRenderer.invoke(IPC_CHANNELS.TRIGGER_MANUAL_AD_SKIP),
  startRecording: () => ipcRenderer.invoke(IPC_CHANNELS.START_RECORDING),
  stopRecording: () => ipcRenderer.invoke(IPC_CHANNELS.STOP_RECORDING),
  openRecordingsFolder: () => ipcRenderer.invoke(IPC_CHANNELS.OPEN_RECORDINGS_FOLDER),
  onMetadataUpdate: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, track: NowPlayingTrack) => listener(track);
    ipcRenderer.on(IPC_CHANNELS.ON_METADATA_UPDATE, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_METADATA_UPDATE, handler);
    };
  },
  onTelemetryUpdate: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, telemetry: StreamTelemetry) => listener(telemetry);
    ipcRenderer.on(IPC_CHANNELS.ON_TELEMETRY_UPDATE, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_TELEMETRY_UPDATE, handler);
    };
  },
  onAdShieldEvent: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, event: AdDetectionResult) => listener(event);
    ipcRenderer.on(IPC_CHANNELS.ON_AD_SHIELD_EVENT, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_AD_SHIELD_EVENT, handler);
    };
  },

  getState: () => ipcRenderer.invoke(IPC_CHANNELS.GET_STATE),
  toggleLikeSong: (track) => ipcRenderer.invoke(IPC_CHANNELS.TOGGLE_LIKE_SONG, track),
  updateLikedSongMeta: (canonicalKey, patch) =>
    ipcRenderer.invoke(IPC_CHANNELS.UPDATE_LIKED_SONG_META, canonicalKey, patch),
  pinStation: (station, folderId) => ipcRenderer.invoke(IPC_CHANNELS.PIN_STATION, station, folderId),
  unpinStation: (stationId) => ipcRenderer.invoke(IPC_CHANNELS.UNPIN_STATION, stationId),
  saveFolders: (folders) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_FOLDERS, folders),
  saveEqPresets: (presets) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_EQ_PRESETS, presets),
  updateSettings: (patch) => ipcRenderer.invoke(IPC_CHANNELS.UPDATE_SETTINGS, patch),
  exportLikedSongs: (format) => ipcRenderer.invoke(IPC_CHANNELS.EXPORT_LIKED_SONGS, format),

  openMiniPlayer: () => ipcRenderer.invoke(IPC_CHANNELS.OPEN_MINI_PLAYER),
  closeMiniPlayer: () => ipcRenderer.invoke(IPC_CHANNELS.CLOSE_MINI_PLAYER),
  toggleFullscreen: () => ipcRenderer.invoke(IPC_CHANNELS.TOGGLE_FULLSCREEN),
  minimizeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.MINIMIZE_WINDOW),
  maximizeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.MAXIMIZE_WINDOW),
  closeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.CLOSE_WINDOW),
  copyShareImage: (pngDataUrl) => ipcRenderer.invoke(IPC_CHANNELS.COPY_SHARE_IMAGE, pngDataUrl),
  copyText: (text) => ipcRenderer.invoke(IPC_CHANNELS.COPY_TEXT, text),
  openExternalUrl: (url) => ipcRenderer.invoke(IPC_CHANNELS.OPEN_EXTERNAL_URL, url),
  writeObsNowPlaying: (track) => ipcRenderer.invoke(IPC_CHANNELS.WRITE_OBS_NOW_PLAYING, track),
  onGlobalAction: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, action: GlobalActionEvent) => listener(action);
    ipcRenderer.on(IPC_CHANNELS.ON_GLOBAL_ACTION, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_GLOBAL_ACTION, handler);
    };
  },

  checkForUpdates: () => ipcRenderer.invoke(IPC_CHANNELS.CHECK_FOR_UPDATES),
  getUpdateStatus: () => ipcRenderer.invoke(IPC_CHANNELS.GET_UPDATE_STATUS),
  onUpdateAvailable: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, info: UpdateCheckResult) => listener(info);
    ipcRenderer.on(IPC_CHANNELS.ON_UPDATE_AVAILABLE, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_UPDATE_AVAILABLE, handler);
    };
  },

  getOfflinePacks: () => ipcRenderer.invoke(IPC_CHANNELS.GET_OFFLINE_PACKS),
  downloadOfflinePack: (packId) => ipcRenderer.invoke(IPC_CHANNELS.DOWNLOAD_OFFLINE_PACK, packId),
  cancelOfflineDownload: (packId) => ipcRenderer.invoke(IPC_CHANNELS.CANCEL_OFFLINE_DOWNLOAD, packId),
  deleteOfflinePack: (packId) => ipcRenderer.invoke(IPC_CHANNELS.DELETE_OFFLINE_PACK, packId),
  openOfflineFolder: () => ipcRenderer.invoke(IPC_CHANNELS.OPEN_OFFLINE_FOLDER),
  getOfflineMediaUrl: (packId, fileName) =>
    ipcRenderer.invoke(IPC_CHANNELS.GET_OFFLINE_MEDIA_URL, packId, fileName),
  onOfflineDownloadProgress: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, progress: OfflineDownloadProgress) =>
      listener(progress);
    ipcRenderer.on(IPC_CHANNELS.ON_OFFLINE_DOWNLOAD_PROGRESS, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.ON_OFFLINE_DOWNLOAD_PROGRESS, handler);
    };
  },
};

contextBridge.exposeInMainWorld('ez2listen', bridgeApi);
