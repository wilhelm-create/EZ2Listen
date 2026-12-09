import {
  resolveArchivePackTracks,
  type DownloadedOfflinePack,
  type DownloadedOfflineTrack,
  type OfflineDownloadProgress,
  type OfflinePackCatalogItem,
} from '@ez2listen/core';

const DB_NAME = 'ez2listen-offline-v1';
const DB_VERSION = 1;
const PACKS_STORE = 'packs';
const BLOBS_STORE = 'blobs';
const PACK_ID_INDEX = 'by_packId';

interface StoredBlobRecord {
  trackKey: string;
  packId: string;
  trackId: string;
  blob: Blob;
}

export interface OfflineStorageStats {
  packCount: number;
  trackCount: number;
  totalBytes: number;
}

export interface DownloadArchivePackOptions {
  onProgress?: (progress: OfflineDownloadProgress) => void;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
}

const memoryPacks = new Map<string, DownloadedOfflinePack>();
const memoryBlobs = new Map<string, StoredBlobRecord>();

function makeTrackKey(packId: string, trackId: string): string {
  return `${packId}::${trackId}`;
}

function createAbortError(message = 'Offline pack download cancelled'): Error {
  if (typeof DOMException !== 'undefined') {
    return new DOMException(message, 'AbortError');
  }
  const err = new Error(message);
  err.name = 'AbortError';
  return err;
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (err instanceof DOMException && err.name === 'AbortError') return true;
  if (err instanceof Error && err.name === 'AbortError') return true;
  return false;
}

function clonePack(pack: DownloadedOfflinePack): DownloadedOfflinePack {
  return {
    ...pack,
    tracks: pack.tracks.map((track) => ({ ...track })),
  };
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) {
    return Promise.resolve(null);
  }
  return new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PACKS_STORE)) {
          db.createObjectStore(PACKS_STORE, { keyPath: 'packId' });
        }
        if (!db.objectStoreNames.contains(BLOBS_STORE)) {
          const blobStore = db.createObjectStore(BLOBS_STORE, { keyPath: 'trackKey' });
          blobStore.createIndex(PACK_ID_INDEX, 'packId', { unique: false });
        } else if (request.transaction) {
          const blobStore = request.transaction.objectStore(BLOBS_STORE);
          if (!blobStore.indexNames.contains(PACK_ID_INDEX)) {
            blobStore.createIndex(PACK_ID_INDEX, 'packId', { unique: false });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
  });
}

async function putTrackBlob(packId: string, trackId: string, blob: Blob): Promise<void> {
  const trackKey = makeTrackKey(packId, trackId);
  const record: StoredBlobRecord = { trackKey, packId, trackId, blob };
  const db = await openVaultDb();
  if (!db) {
    memoryBlobs.set(trackKey, record);
    return;
  }
  try {
    const tx = db.transaction(BLOBS_STORE, 'readwrite');
    tx.objectStore(BLOBS_STORE).put(record);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

async function deleteBlobsForPack(packId: string): Promise<void> {
  for (const [key, entry] of memoryBlobs.entries()) {
    if (entry.packId === packId) {
      memoryBlobs.delete(key);
    }
  }

  const db = await openVaultDb();
  if (!db) return;

  try {
    const tx = db.transaction(BLOBS_STORE, 'readwrite');
    const store = tx.objectStore(BLOBS_STORE);
    if (store.indexNames.contains(PACK_ID_INDEX)) {
      const keys = await requestToPromise(store.index(PACK_ID_INDEX).getAllKeys(packId));
      for (const key of keys) {
        store.delete(key);
      }
    } else {
      const all = (await requestToPromise(store.getAll())) as StoredBlobRecord[];
      for (const item of all) {
        if (item.packId === packId) {
          store.delete(item.trackKey);
        }
      }
    }
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function listDownloadedPacks(): Promise<DownloadedOfflinePack[]> {
  const db = await openVaultDb();
  if (!db) {
    return Array.from(memoryPacks.values())
      .map(clonePack)
      .sort((a, b) => Date.parse(b.downloadedAtIso) - Date.parse(a.downloadedAtIso));
  }

  try {
    const tx = db.transaction(PACKS_STORE, 'readonly');
    const records = (await requestToPromise(
      tx.objectStore(PACKS_STORE).getAll(),
    )) as DownloadedOfflinePack[];
    await transactionDone(tx);
    return records
      .map(clonePack)
      .sort((a, b) => Date.parse(b.downloadedAtIso) - Date.parse(a.downloadedAtIso));
  } finally {
    db.close();
  }
}

export async function getDownloadedPack(packId: string): Promise<DownloadedOfflinePack | null> {
  const db = await openVaultDb();
  if (!db) {
    const found = memoryPacks.get(packId);
    return found ? clonePack(found) : null;
  }

  try {
    const tx = db.transaction(PACKS_STORE, 'readonly');
    const record = (await requestToPromise(
      tx.objectStore(PACKS_STORE).get(packId),
    )) as DownloadedOfflinePack | undefined;
    await transactionDone(tx);
    return record ? clonePack(record) : null;
  } finally {
    db.close();
  }
}

export async function getTrackBlob(packId: string, trackId: string): Promise<Blob | null> {
  const trackKey = makeTrackKey(packId, trackId);
  const db = await openVaultDb();
  if (!db) {
    return memoryBlobs.get(trackKey)?.blob ?? null;
  }

  try {
    const tx = db.transaction(BLOBS_STORE, 'readonly');
    const record = (await requestToPromise(
      tx.objectStore(BLOBS_STORE).get(trackKey),
    )) as StoredBlobRecord | undefined;
    await transactionDone(tx);
    return record?.blob ?? null;
  } finally {
    db.close();
  }
}

export async function saveOfflinePack(
  pack: DownloadedOfflinePack,
  blobsByTrackId?: ReadonlyMap<string, Blob> | Readonly<Record<string, Blob>>,
): Promise<void> {
  const cloned = clonePack(pack);
  const blobEntries: Array<[string, Blob]> = [];
  if (blobsByTrackId instanceof Map) {
    for (const [trackId, blob] of blobsByTrackId.entries()) {
      blobEntries.push([trackId, blob]);
    }
  } else if (blobsByTrackId) {
    for (const [trackId, blob] of Object.entries(blobsByTrackId)) {
      blobEntries.push([trackId, blob]);
    }
  }

  const db = await openVaultDb();
  if (!db) {
    memoryPacks.set(cloned.packId, cloned);
    for (const [trackId, blob] of blobEntries) {
      const trackKey = makeTrackKey(cloned.packId, trackId);
      memoryBlobs.set(trackKey, {
        trackKey,
        packId: cloned.packId,
        trackId,
        blob,
      });
    }
    return;
  }

  try {
    const tx = db.transaction([PACKS_STORE, BLOBS_STORE], 'readwrite');
    tx.objectStore(PACKS_STORE).put(cloned);
    const blobStore = tx.objectStore(BLOBS_STORE);
    for (const [trackId, blob] of blobEntries) {
      const trackKey = makeTrackKey(cloned.packId, trackId);
      blobStore.put({
        trackKey,
        packId: cloned.packId,
        trackId,
        blob,
      } satisfies StoredBlobRecord);
    }
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function deleteOfflinePack(packId: string): Promise<void> {
  memoryPacks.delete(packId);
  await deleteBlobsForPack(packId);

  const db = await openVaultDb();
  if (!db) return;

  try {
    const tx = db.transaction(PACKS_STORE, 'readwrite');
    tx.objectStore(PACKS_STORE).delete(packId);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function clearAllOfflinePacks(): Promise<void> {
  memoryPacks.clear();
  memoryBlobs.clear();

  const db = await openVaultDb();
  if (!db) return;

  try {
    const tx = db.transaction([PACKS_STORE, BLOBS_STORE], 'readwrite');
    tx.objectStore(PACKS_STORE).clear();
    tx.objectStore(BLOBS_STORE).clear();
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function getOfflineStorageStats(): Promise<OfflineStorageStats> {
  const packs = await listDownloadedPacks();
  let trackCount = 0;
  let totalBytes = 0;
  for (const pack of packs) {
    trackCount += pack.tracks.length;
    totalBytes += pack.totalBytes;
  }
  return {
    packCount: packs.length,
    trackCount,
    totalBytes,
  };
}

function readContentLength(response: Response): number {
  const raw = response.headers?.get?.('content-length');
  if (!raw) return 0;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed) : 0;
}

async function fetchTrackBlobWithProgress(
  url: string,
  trackTitle: string,
  fetchImpl: typeof fetch,
  signal: AbortSignal | undefined,
  onChunk: (deltaBytes: number, knownTrackTotalBytes: number) => void,
): Promise<Blob> {
  if (signal?.aborted) {
    throw createAbortError();
  }
  const response = await fetchImpl(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to download "${trackTitle}" (HTTP ${response.status}).`);
  }

  const contentType = response.headers?.get?.('content-type') || 'audio/mpeg';
  const headerLength = readContentLength(response);

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const parts: BlobPart[] = [];
    try {
      while (true) {
        if (signal?.aborted) {
          await reader.cancel().catch(() => {});
          throw createAbortError();
        }
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          parts.push(Uint8Array.from(value));
          onChunk(value.byteLength, headerLength);
        }
      }
    } catch (err) {
      await reader.cancel().catch(() => {});
      throw err;
    }

    if (signal?.aborted) {
      throw createAbortError();
    }
    return new Blob(parts, { type: contentType });
  }

  const blob = await response.blob();
  if (signal?.aborted) {
    throw createAbortError();
  }
  onChunk(blob.size, headerLength || blob.size);
  return blob;
}

export async function downloadArchivePackToIndexedDb(
  pack: OfflinePackCatalogItem,
  options?: DownloadArchivePackOptions,
): Promise<DownloadedOfflinePack> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const signal = options?.signal;
  const onProgress = options?.onProgress;

  const fallbackTotalBytes = Math.max(0, Math.round(pack.estimatedSizeMb * 1024 * 1024));
  let currentTrackIndex = 0;
  let totalTracks = pack.estimatedTrackCount;
  let currentTrackTitle: string | undefined;
  let bytesDownloaded = 0;
  let totalBytesEstimate = fallbackTotalBytes;

  const emit = (patch: Partial<OfflineDownloadProgress>): void => {
    if (!onProgress) return;
    const rawPercent =
      totalBytesEstimate > 0
        ? Math.min(99, Math.round((bytesDownloaded / totalBytesEstimate) * 100))
        : totalTracks > 0
          ? Math.min(99, Math.round((currentTrackIndex / totalTracks) * 100))
          : 0;
    onProgress({
      packId: pack.id,
      status: 'downloading',
      currentTrackIndex,
      totalTracks,
      currentTrackTitle,
      bytesDownloaded,
      totalBytesEstimate,
      percent: rawPercent,
      ...patch,
    });
  };

  if (signal?.aborted) {
    emit({ status: 'cancelled', percent: 0 });
    throw createAbortError();
  }

  emit({ status: 'resolving', percent: 0 });

  try {
    const resolvedTracks = await resolveArchivePackTracks(pack, fetchImpl, signal);
    totalTracks = resolvedTracks.length;

    const knownSizesSum = resolvedTracks.reduce((sum, t) => sum + (t.sizeBytes ?? 0), 0);
    if (knownSizesSum > 0) {
      totalBytesEstimate = knownSizesSum;
    }

    const downloadedTracks: DownloadedOfflineTrack[] = [];
    const perTrackEstimatedSizes = resolvedTracks.map((t) => t.sizeBytes ?? 0);

    for (let i = 0; i < resolvedTracks.length; i += 1) {
      const track = resolvedTracks[i];
      if (!track) continue;

      if (signal?.aborted) {
        throw createAbortError();
      }

      currentTrackIndex = i;
      currentTrackTitle = track.title;
      emit({ status: 'downloading' });

      const blob = await fetchTrackBlobWithProgress(
        track.remoteUrl,
        track.title,
        fetchImpl,
        signal,
        (deltaBytes, knownTrackTotalBytes) => {
          bytesDownloaded += deltaBytes;
          if (knownTrackTotalBytes > 0 && perTrackEstimatedSizes[i] === 0) {
            perTrackEstimatedSizes[i] = knownTrackTotalBytes;
            const updatedKnownSum = perTrackEstimatedSizes.reduce((sum, s) => sum + s, 0);
            if (updatedKnownSum > totalBytesEstimate) {
              totalBytesEstimate = updatedKnownSum;
            }
          }
          if (bytesDownloaded > totalBytesEstimate) {
            totalBytesEstimate = bytesDownloaded;
          }
          emit({ status: 'downloading' });
        },
      );

      await putTrackBlob(pack.id, track.id, blob);
      downloadedTracks.push({
        ...track,
        storedBytes: blob.size,
      });
    }

    const totalBytes = downloadedTracks.reduce((sum, t) => sum + t.storedBytes, 0);
    const totalDurationSeconds = downloadedTracks.reduce(
      (sum, t) => sum + (t.durationSeconds ?? 0),
      0,
    );

    const completedPack: DownloadedOfflinePack = {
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
      totalBytes,
      totalDurationSeconds,
      tracks: downloadedTracks,
    };

    await saveOfflinePack(completedPack);

    emit({
      status: 'completed',
      currentTrackIndex: Math.max(0, totalTracks - 1),
      totalTracks,
      bytesDownloaded: totalBytes,
      totalBytesEstimate: totalBytes,
      percent: 100,
    });

    return completedPack;
  } catch (err) {
    await deleteBlobsForPack(pack.id);
    if (isAbortError(err, signal)) {
      emit({ status: 'cancelled' });
      throw createAbortError();
    }
    const errorMessage = err instanceof Error ? err.message : 'Unknown offline download error';
    emit({ status: 'error', errorMessage });
    throw err;
  }
}
