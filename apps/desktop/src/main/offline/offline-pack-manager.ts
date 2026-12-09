import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import {
  getOfflinePackById,
  resolveArchivePackTracks,
  resolveRadioParadiseBlock,
  type DownloadedOfflinePack,
  type DownloadedOfflineTrack,
  type OfflineDownloadProgress,
  type OfflinePackCatalogItem,
  type OfflinePackSource,
  type OfflinePackTrack,
} from '@ez2listen/core';

export interface OfflinePackManagerOptions {
  offlinePacksDir: string;
  fetchImpl?: typeof fetch;
}

export interface OfflinePacksList {
  packs: DownloadedOfflinePack[];
  totalBytes: number;
  storageDir: string;
}

export interface ResolvedOfflineMediaFile {
  filePath: string;
  mimeType: string;
}

const MIME_TYPES_BY_EXT: Readonly<Record<string, string>> = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/mp4',
  '.flac': 'audio/flac',
  '.ogg': 'audio/ogg',
};

const MANIFEST_FILE_NAME = 'manifest.json';

/**
 * Sanitizes a catalog packId into a safe directory slug matching `^[a-zA-Z0-9._-]+$`.
 * Rejects path traversal tokens (`..`, `/`, `\`, null bytes).
 */
export function sanitizePackSlug(packId: string): string | null {
  if (
    typeof packId !== 'string' ||
    packId.length === 0 ||
    packId.includes('\0') ||
    packId.includes('/') ||
    packId.includes('\\') ||
    packId.includes('..')
  ) {
    return null;
  }

  const slug = packId.replace(/:/g, '_');
  if (slug === '.' || slug === '..' || !/^[a-zA-Z0-9._-]+$/.test(slug)) {
    return null;
  }
  return slug;
}

/**
 * Validates that a media fileName is a strict single-segment basename without traversal characters.
 */
export function validateMediaFileName(fileName: string): string | null {
  if (
    typeof fileName !== 'string' ||
    fileName.length === 0 ||
    fileName.includes('\0') ||
    fileName.includes('/') ||
    fileName.includes('\\') ||
    fileName.includes('..') ||
    fileName === '.' ||
    fileName === '..'
  ) {
    return null;
  }

  // Reject control characters and Windows-invalid filename characters
  if (/[\x00-\x1f<>:"|?*]/.test(fileName)) {
    return null;
  }

  if (path.basename(fileName) !== fileName) {
    return null;
  }

  return fileName;
}

function sanitizeStoredFileName(rawName: string, fallbackName: string): string {
  const base = path.basename(rawName).replace(/[\x00-\x1f<>:"/\\|?*]/g, '_').trim();
  const safeBase = base.replace(/\.\.+/g, '.');
  if (!safeBase || safeBase === '.' || safeBase === '..') {
    return fallbackName;
  }
  return safeBase;
}

function getMimeTypeForFileName(fileName: string): string | null {
  const ext = path.extname(fileName).toLowerCase();
  return MIME_TYPES_BY_EXT[ext] ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidPackSource(value: unknown): value is OfflinePackSource {
  return value === 'archive-cc' || value === 'radioparadise-block';
}

function parseManifest(raw: unknown): DownloadedOfflinePack | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (
    typeof raw.packId !== 'string' ||
    !isValidPackSource(raw.source) ||
    typeof raw.title !== 'string' ||
    typeof raw.subtitle !== 'string' ||
    typeof raw.moodTag !== 'string' ||
    typeof raw.licenseName !== 'string' ||
    typeof raw.licenseUrl !== 'string' ||
    typeof raw.attributionText !== 'string' ||
    typeof raw.downloadedAtIso !== 'string' ||
    typeof raw.totalBytes !== 'number' ||
    typeof raw.totalDurationSeconds !== 'number' ||
    !Array.isArray(raw.tracks)
  ) {
    return null;
  }

  const tracks: DownloadedOfflineTrack[] = [];
  for (const item of raw.tracks) {
    if (!isRecord(item)) {
      return null;
    }
    if (
      typeof item.id !== 'string' ||
      typeof item.title !== 'string' ||
      typeof item.artist !== 'string' ||
      typeof item.remoteUrl !== 'string' ||
      typeof item.fileName !== 'string' ||
      typeof item.storedBytes !== 'number'
    ) {
      return null;
    }
    tracks.push({
      id: item.id,
      title: item.title,
      artist: item.artist,
      ...(typeof item.album === 'string' ? { album: item.album } : {}),
      ...(typeof item.durationSeconds === 'number' ? { durationSeconds: item.durationSeconds } : {}),
      remoteUrl: item.remoteUrl,
      fileName: item.fileName,
      ...(typeof item.sizeBytes === 'number' ? { sizeBytes: item.sizeBytes } : {}),
      ...(typeof item.artworkUrl === 'string' ? { artworkUrl: item.artworkUrl } : {}),
      ...(typeof item.cueOffsetSeconds === 'number' ? { cueOffsetSeconds: item.cueOffsetSeconds } : {}),
      storedBytes: item.storedBytes,
    });
  }

  if (tracks.length === 0) {
    return null;
  }

  return {
    packId: raw.packId,
    source: raw.source,
    title: raw.title,
    subtitle: raw.subtitle,
    moodTag: raw.moodTag,
    licenseName: raw.licenseName,
    licenseUrl: raw.licenseUrl,
    attributionText: raw.attributionText,
    ...(typeof raw.artworkUrl === 'string' ? { artworkUrl: raw.artworkUrl } : {}),
    downloadedAtIso: raw.downloadedAtIso,
    totalBytes: raw.totalBytes,
    totalDurationSeconds: raw.totalDurationSeconds,
    ...(typeof raw.blockAudioFileName === 'string' ? { blockAudioFileName: raw.blockAudioFileName } : {}),
    tracks,
  };
}

/**
 * Manages offline audio packs stored under `offlinePacksDir` with atomic `.part` downloads,
 * AbortController cancellation, disk manifest verification, and strict path-traversal protection.
 */
export class OfflinePackManager {
  private readonly offlinePacksDir: string;
  private readonly fetchImpl: typeof fetch;
  private readonly activeDownloads = new Map<string, AbortController>();

  constructor(options: OfflinePackManagerOptions) {
    this.offlinePacksDir = path.resolve(options.offlinePacksDir);
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  }

  public getStorageDir(): string {
    return this.offlinePacksDir;
  }

  public resolveMediaFile(packId: string, fileName: string): ResolvedOfflineMediaFile | null {
    const slug = sanitizePackSlug(packId);
    if (!slug) {
      return null;
    }

    const safeFile = validateMediaFileName(fileName);
    if (!safeFile) {
      return null;
    }

    const mimeType = getMimeTypeForFileName(safeFile);
    if (!mimeType) {
      return null;
    }

    const baseDir = path.resolve(this.offlinePacksDir);
    const packDir = path.resolve(baseDir, slug);
    if (!packDir.startsWith(baseDir + path.sep)) {
      return null;
    }

    const filePath = path.resolve(packDir, safeFile);
    if (!filePath.startsWith(packDir + path.sep)) {
      return null;
    }

    try {
      const stat = fs.statSync(filePath);
      if (!stat.isFile()) {
        return null;
      }
      return { filePath, mimeType };
    } catch {
      return null;
    }
  }

  public async listDownloadedPacks(): Promise<OfflinePacksList> {
    if (!fs.existsSync(this.offlinePacksDir)) {
      return {
        packs: [],
        totalBytes: 0,
        storageDir: this.offlinePacksDir,
      };
    }

    const entries = await fsPromises.readdir(this.offlinePacksDir, { withFileTypes: true });
    const packs: DownloadedOfflinePack[] = [];
    let totalBytes = 0;

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue;
      }
      const slug = sanitizePackSlug(entry.name);
      if (!slug) {
        continue;
      }
      const packDir = path.resolve(this.offlinePacksDir, slug);
      const manifestPath = path.join(packDir, MANIFEST_FILE_NAME);
      if (!fs.existsSync(manifestPath)) {
        continue;
      }

      try {
        const rawText = await fsPromises.readFile(manifestPath, 'utf8');
        const parsed = parseManifest(JSON.parse(rawText));
        if (!parsed) {
          continue;
        }
        // Ensure manifest packId maps to this directory slug
        if (sanitizePackSlug(parsed.packId) !== slug) {
          continue;
        }

        const verified = await this.verifyPackOnDisk(packDir, parsed);
        if (!verified) {
          continue;
        }

        packs.push(verified);
        totalBytes += verified.totalBytes;
      } catch {
        // Ignore corrupt or incomplete pack manifests
      }
    }

    packs.sort((a, b) => b.downloadedAtIso.localeCompare(a.downloadedAtIso));

    return {
      packs,
      totalBytes,
      storageDir: this.offlinePacksDir,
    };
  }

  private async verifyPackOnDisk(
    packDir: string,
    manifest: DownloadedOfflinePack
  ): Promise<DownloadedOfflinePack | null> {
    if (manifest.source === 'radioparadise-block') {
      const blockFile = manifest.blockAudioFileName ?? manifest.tracks[0]?.fileName;
      if (!blockFile) {
        return null;
      }
      const safeFile = validateMediaFileName(blockFile);
      if (!safeFile || !getMimeTypeForFileName(safeFile)) {
        return null;
      }
      const resolved = path.resolve(packDir, safeFile);
      if (!resolved.startsWith(packDir + path.sep)) {
        return null;
      }
      try {
        const stat = await fsPromises.stat(resolved);
        if (!stat.isFile() || stat.size <= 0) {
          return null;
        }
        return {
          ...manifest,
          blockAudioFileName: safeFile,
          totalBytes: stat.size,
          tracks: manifest.tracks.map((t) => ({
            ...t,
            fileName: safeFile,
            storedBytes: stat.size,
          })),
        };
      } catch {
        return null;
      }
    }

    // Archive CC: verify every track file exists on disk
    let computedBytes = 0;
    const verifiedTracks: DownloadedOfflineTrack[] = [];

    for (const track of manifest.tracks) {
      const safeFile = validateMediaFileName(track.fileName);
      if (!safeFile || !getMimeTypeForFileName(safeFile)) {
        return null;
      }
      const resolved = path.resolve(packDir, safeFile);
      if (!resolved.startsWith(packDir + path.sep)) {
        return null;
      }
      try {
        const stat = await fsPromises.stat(resolved);
        if (!stat.isFile() || stat.size <= 0) {
          return null;
        }
        computedBytes += stat.size;
        verifiedTracks.push({
          ...track,
          fileName: safeFile,
          storedBytes: stat.size,
        });
      } catch {
        return null;
      }
    }

    return {
      ...manifest,
      totalBytes: computedBytes,
      tracks: verifiedTracks,
    };
  }

  public cancelDownload(packId: string): boolean {
    const controller = this.activeDownloads.get(packId);
    if (!controller) {
      return false;
    }
    controller.abort();
    return true;
  }

  public async deletePack(packId: string): Promise<boolean> {
    this.cancelDownload(packId);

    const slug = sanitizePackSlug(packId);
    if (!slug) {
      return false;
    }
    const baseDir = path.resolve(this.offlinePacksDir);
    const packDir = path.resolve(baseDir, slug);
    if (!packDir.startsWith(baseDir + path.sep)) {
      return false;
    }

    await fsPromises.rm(packDir, { recursive: true, force: true });
    return true;
  }

  public async downloadPack(
    packId: string,
    onProgress: (progress: OfflineDownloadProgress) => void
  ): Promise<DownloadedOfflinePack> {
    const pack = getOfflinePackById(packId);
    if (!pack) {
      throw new Error(`Unknown offline pack "${packId}".`);
    }

    const slug = sanitizePackSlug(pack.id);
    if (!slug) {
      throw new Error(`Invalid offline pack id "${packId}".`);
    }

    if (this.activeDownloads.has(packId)) {
      throw new Error(`Download already in progress for "${packId}".`);
    }

    const controller = new AbortController();
    this.activeDownloads.set(packId, controller);

    const baseDir = path.resolve(this.offlinePacksDir);
    const packDir = path.resolve(baseDir, slug);
    if (!packDir.startsWith(baseDir + path.sep)) {
      this.activeDownloads.delete(packId);
      throw new Error(`Resolved offline pack directory escapes storage root.`);
    }

    const fallbackEstimateBytes = Math.max(1, pack.estimatedSizeMb) * 1024 * 1024;
    onProgress({
      packId: pack.id,
      status: 'resolving',
      currentTrackIndex: 0,
      totalTracks: pack.estimatedTrackCount,
      bytesDownloaded: 0,
      totalBytesEstimate: fallbackEstimateBytes,
      percent: 0,
    });

    try {
      await fsPromises.rm(packDir, { recursive: true, force: true });
      await fsPromises.mkdir(packDir, { recursive: true });

      const manifest =
        pack.source === 'radioparadise-block'
          ? await this.downloadRadioParadiseBlockPack(pack, packDir, controller.signal, onProgress)
          : await this.downloadArchiveCcPack(pack, packDir, controller.signal, onProgress);

      await this.writeManifestAtomically(packDir, manifest);

      onProgress({
        packId: pack.id,
        status: 'completed',
        currentTrackIndex: manifest.tracks.length,
        totalTracks: manifest.tracks.length,
        bytesDownloaded: manifest.totalBytes,
        totalBytesEstimate: manifest.totalBytes,
        percent: 100,
      });

      return manifest;
    } catch (err: unknown) {
      await fsPromises.rm(packDir, { recursive: true, force: true }).catch(() => {});

      const isAborted =
        controller.signal.aborted || (err instanceof Error && err.name === 'AbortError');
      if (isAborted) {
        onProgress({
          packId: pack.id,
          status: 'cancelled',
          currentTrackIndex: 0,
          totalTracks: 0,
          bytesDownloaded: 0,
          totalBytesEstimate: fallbackEstimateBytes,
          percent: 0,
        });
        throw new Error(`Download cancelled for "${pack.id}".`);
      }

      const errorMessage = err instanceof Error ? err.message : 'Offline download failed.';
      onProgress({
        packId: pack.id,
        status: 'error',
        currentTrackIndex: 0,
        totalTracks: 0,
        bytesDownloaded: 0,
        totalBytesEstimate: fallbackEstimateBytes,
        percent: 0,
        errorMessage,
      });
      throw err instanceof Error ? err : new Error(errorMessage);
    } finally {
      if (this.activeDownloads.get(packId) === controller) {
        this.activeDownloads.delete(packId);
      }
    }
  }

  private async downloadArchiveCcPack(
    pack: OfflinePackCatalogItem,
    packDir: string,
    signal: AbortSignal,
    onProgress: (progress: OfflineDownloadProgress) => void
  ): Promise<DownloadedOfflinePack> {
    const resolvedTracks = await resolveArchivePackTracks(pack, this.fetchImpl, signal);
    const knownSizesSum = resolvedTracks.reduce((sum, t) => sum + (t.sizeBytes ?? 0), 0);
    let totalBytesEstimate =
      knownSizesSum > 0 ? knownSizesSum : Math.max(1, pack.estimatedSizeMb) * 1024 * 1024;

    const usedFileNames = new Set<string>();
    const downloadedTracks: DownloadedOfflineTrack[] = [];
    let cumulativeBytes = 0;
    let totalDurationSeconds = 0;

    for (let i = 0; i < resolvedTracks.length; i += 1) {
      if (signal.aborted) {
        throw new Error('Download aborted');
      }

      const track = resolvedTracks[i]!;
      let safeFileName = sanitizeStoredFileName(track.fileName, `track-${i + 1}.mp3`);
      if (!getMimeTypeForFileName(safeFileName)) {
        safeFileName = `${safeFileName}.mp3`;
      }
      if (usedFileNames.has(safeFileName.toLowerCase())) {
        const ext = path.extname(safeFileName);
        const stem = safeFileName.slice(0, safeFileName.length - ext.length);
        safeFileName = `${stem}-${i + 1}${ext}`;
      }
      usedFileNames.add(safeFileName.toLowerCase());

      const targetPath = path.resolve(packDir, safeFileName);
      if (!targetPath.startsWith(packDir + path.sep)) {
        throw new Error(`Invalid target path for "${safeFileName}".`);
      }

      onProgress({
        packId: pack.id,
        status: 'downloading',
        currentTrackIndex: i + 1,
        totalTracks: resolvedTracks.length,
        currentTrackTitle: track.title,
        bytesDownloaded: cumulativeBytes,
        totalBytesEstimate,
        percent: Math.min(99, Math.round((cumulativeBytes / Math.max(1, totalBytesEstimate)) * 100)),
      });

      const storedBytes = await this.downloadFileAtomically(
        track.remoteUrl,
        targetPath,
        signal,
        (fileBytesLoaded, fileContentLength) => {
          const effectiveTotal = Math.max(
            totalBytesEstimate,
            cumulativeBytes + (fileContentLength ?? fileBytesLoaded)
          );
          totalBytesEstimate = effectiveTotal;
          const bytesNow = cumulativeBytes + fileBytesLoaded;
          onProgress({
            packId: pack.id,
            status: 'downloading',
            currentTrackIndex: i + 1,
            totalTracks: resolvedTracks.length,
            currentTrackTitle: track.title,
            bytesDownloaded: bytesNow,
            totalBytesEstimate: effectiveTotal,
            percent: Math.min(99, Math.round((bytesNow / Math.max(1, effectiveTotal)) * 100)),
          });
        }
      );

      cumulativeBytes += storedBytes;
      totalDurationSeconds += track.durationSeconds ?? 0;

      downloadedTracks.push({
        ...track,
        fileName: safeFileName,
        storedBytes,
      });
    }

    return {
      packId: pack.id,
      source: pack.source,
      title: pack.title,
      subtitle: pack.subtitle,
      moodTag: pack.moodTag,
      licenseName: pack.licenseName,
      licenseUrl: pack.licenseUrl,
      attributionText: pack.attributionText,
      artworkUrl: pack.artworkUrl,
      downloadedAtIso: new Date().toISOString(),
      totalBytes: cumulativeBytes,
      totalDurationSeconds,
      tracks: downloadedTracks,
    };
  }

  private async downloadRadioParadiseBlockPack(
    pack: OfflinePackCatalogItem,
    packDir: string,
    signal: AbortSignal,
    onProgress: (progress: OfflineDownloadProgress) => void
  ): Promise<DownloadedOfflinePack> {
    const channelId = pack.rpChannelId ?? pack.id.replace('rp:block:', '');
    const resolved = await resolveRadioParadiseBlock(channelId, this.fetchImpl, signal);

    const fallbackName = `rp-chan-${resolved.channelId}-${resolved.blockId}.${resolved.ext || 'm4a'}`;
    const rawFileName = resolved.tracks[0]?.fileName ?? fallbackName;
    let safeBlockFile = sanitizeStoredFileName(rawFileName, fallbackName);
    if (!getMimeTypeForFileName(safeBlockFile)) {
      safeBlockFile = `rp-chan-${resolved.channelId}-${resolved.blockId}.m4a`;
    }

    const targetPath = path.resolve(packDir, safeBlockFile);
    if (!targetPath.startsWith(packDir + path.sep)) {
      throw new Error(`Invalid target path for "${safeBlockFile}".`);
    }

    let totalBytesEstimate = Math.max(1, pack.estimatedSizeMb) * 1024 * 1024;
    const totalTracks = Math.max(1, resolved.tracks.length);

    onProgress({
      packId: pack.id,
      status: 'downloading',
      currentTrackIndex: 1,
      totalTracks,
      currentTrackTitle: pack.title,
      bytesDownloaded: 0,
      totalBytesEstimate,
      percent: 0,
    });

    const storedBytes = await this.downloadFileAtomically(
      resolved.audioUrl,
      targetPath,
      signal,
      (bytesLoaded, contentLength) => {
        if (contentLength && contentLength > 0) {
          totalBytesEstimate = contentLength;
        } else if (bytesLoaded > totalBytesEstimate) {
          totalBytesEstimate = bytesLoaded;
        }
        onProgress({
          packId: pack.id,
          status: 'downloading',
          currentTrackIndex: 1,
          totalTracks,
          currentTrackTitle: pack.title,
          bytesDownloaded: bytesLoaded,
          totalBytesEstimate,
          percent: Math.min(99, Math.round((bytesLoaded / Math.max(1, totalBytesEstimate)) * 100)),
        });
      }
    );

    const baseTracks: OfflinePackTrack[] =
      resolved.tracks.length > 0
        ? resolved.tracks
        : [
            {
              id: `${pack.id}:${resolved.blockId}:0`,
              title: pack.title,
              artist: 'Radio Paradise',
              durationSeconds: resolved.durationSeconds,
              remoteUrl: resolved.audioUrl,
              fileName: safeBlockFile,
              artworkUrl: pack.artworkUrl,
              cueOffsetSeconds: 0,
            },
          ];

    const downloadedTracks: DownloadedOfflineTrack[] = baseTracks.map((track) => ({
      ...track,
      fileName: safeBlockFile,
      storedBytes,
    }));

    const summedTrackDurations = downloadedTracks.reduce(
      (sum, t) => sum + (t.durationSeconds ?? 0),
      0
    );
    const totalDurationSeconds =
      resolved.durationSeconds > 0 ? resolved.durationSeconds : summedTrackDurations;

    return {
      packId: pack.id,
      source: pack.source,
      title: pack.title,
      subtitle: pack.subtitle,
      moodTag: pack.moodTag,
      licenseName: pack.licenseName,
      licenseUrl: pack.licenseUrl,
      attributionText: pack.attributionText,
      artworkUrl: pack.artworkUrl,
      downloadedAtIso: new Date().toISOString(),
      totalBytes: storedBytes,
      totalDurationSeconds,
      blockAudioFileName: safeBlockFile,
      tracks: downloadedTracks,
    };
  }

  private async downloadFileAtomically(
    url: string,
    targetPath: string,
    signal: AbortSignal,
    onChunkProgress: (bytesLoaded: number, contentLength: number | null) => void
  ): Promise<number> {
    const response = await this.fetchImpl(url, { signal });
    if (!response.ok) {
      throw new Error(`Failed to download "${url}" (HTTP ${response.status}).`);
    }

    const rawContentLength = response.headers.get('content-length');
    const parsedLength = rawContentLength ? Number.parseInt(rawContentLength, 10) : Number.NaN;
    const contentLength =
      Number.isFinite(parsedLength) && parsedLength > 0 ? parsedLength : null;

    const partPath = `${targetPath}.part`;
    let fileHandle: fsPromises.FileHandle | null = null;
    let bytesWritten = 0;
    let lastReportedBytes = 0;

    try {
      fileHandle = await fsPromises.open(partPath, 'w');

      if (response.body) {
        const reader = response.body.getReader();
        while (true) {
          if (signal.aborted) {
            await reader.cancel().catch(() => {});
            throw new Error('Download aborted');
          }
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          if (value && value.byteLength > 0) {
            await fileHandle.write(value);
            bytesWritten += value.byteLength;
            if (bytesWritten - lastReportedBytes >= 65536 || bytesWritten === contentLength) {
              lastReportedBytes = bytesWritten;
              onChunkProgress(bytesWritten, contentLength);
            }
          }
        }
      } else {
        const buffer = Buffer.from(await response.arrayBuffer());
        if (signal.aborted) {
          throw new Error('Download aborted');
        }
        await fileHandle.write(buffer);
        bytesWritten = buffer.byteLength;
      }

      await fileHandle.close();
      fileHandle = null;

      if (bytesWritten > lastReportedBytes) {
        onChunkProgress(bytesWritten, contentLength);
      }

      await fsPromises.rename(partPath, targetPath);
      return bytesWritten;
    } catch (err) {
      if (fileHandle) {
        await fileHandle.close().catch(() => {});
      }
      await fsPromises.rm(partPath, { force: true }).catch(() => {});
      throw err;
    }
  }

  private async writeManifestAtomically(
    packDir: string,
    manifest: DownloadedOfflinePack
  ): Promise<void> {
    const manifestPath = path.join(packDir, MANIFEST_FILE_NAME);
    const partPath = `${manifestPath}.part`;
    await fsPromises.writeFile(partPath, JSON.stringify(manifest, null, 2), 'utf8');
    await fsPromises.rename(partPath, manifestPath);
  }
}
