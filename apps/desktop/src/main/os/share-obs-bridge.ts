import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { clipboard, nativeImage, shell } from 'electron';
import type { NowPlayingTrack } from '@ez2listen/core';

interface WriteFileAtomicModule {
  (
    filename: string,
    data: string | Buffer,
    options?: { encoding?: BufferEncoding; mode?: number }
  ): Promise<void>;
  sync: (
    filename: string,
    data: string | Buffer,
    options?: { encoding?: BufferEncoding; mode?: number }
  ) => void;
}

const require = createRequire(import.meta.url);
const writeFileAtomic = require('write-file-atomic') as WriteFileAtomicModule;

const PNG_DATA_URL_PREFIX = 'data:image/png;base64,';
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

export interface ObsNowPlayingPayload {
  artist: string;
  title: string;
  album: string | null;
  stationId: string | null;
  stationName: string | null;
  artworkUrl: string | null;
  startedAtIso: string | null;
  updatedAtIso: string;
}

export class ShareObsBridge {
  private readonly obsDir: string;

  constructor(obsDir: string) {
    this.obsDir = obsDir;
  }

  public getObsDir(): string {
    return this.obsDir;
  }

  public copyShareImage(pngDataUrl: string): boolean {
    if (!pngDataUrl.startsWith(PNG_DATA_URL_PREFIX)) {
      return false;
    }

    const base64Payload = pngDataUrl.slice(PNG_DATA_URL_PREFIX.length).trim();
    if (base64Payload.length === 0 || !BASE64_PATTERN.test(base64Payload)) {
      return false;
    }

    try {
      const image = nativeImage.createFromDataURL(pngDataUrl);
      if (image.isEmpty()) {
        return false;
      }
      clipboard.writeImage(image);
      return true;
    } catch {
      return false;
    }
  }

  public copyText(text: string): boolean {
    try {
      clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  public async openExternalUrl(url: string): Promise<boolean> {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return false;
    }

    if (parsed.protocol !== 'https:') {
      return false;
    }

    await shell.openExternal(parsed.toString());
    return true;
  }

  public async writeObsNowPlaying(track: NowPlayingTrack | null): Promise<boolean> {
    fs.mkdirSync(this.obsDir, { recursive: true });

    const txtPath = path.join(this.obsDir, 'now-playing.txt');
    const jsonPath = path.join(this.obsDir, 'now-playing.json');

    const txtContent = track
      ? track.artist.trim().length > 0
        ? `${track.artist.trim()} - ${track.title.trim()}`
        : track.title.trim()
      : '';

    const jsonPayload: ObsNowPlayingPayload = track
      ? {
          artist: track.artist,
          title: track.title,
          album: track.album ?? null,
          stationId: track.stationId,
          stationName: track.stationName,
          artworkUrl: track.artworkUrl ?? null,
          startedAtIso: track.startedAtIso,
          updatedAtIso: new Date().toISOString(),
        }
      : {
          artist: '',
          title: '',
          album: null,
          stationId: null,
          stationName: null,
          artworkUrl: null,
          startedAtIso: null,
          updatedAtIso: new Date().toISOString(),
        };

    await writeFileAtomic(txtPath, txtContent, { encoding: 'utf8' });
    await writeFileAtomic(jsonPath, JSON.stringify(jsonPayload, null, 2), { encoding: 'utf8' });
    return true;
  }
}
