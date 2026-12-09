import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { OfflineDownloadProgress } from '@ez2listen/core';
import { OfflinePackManager } from '../../src/main/offline/offline-pack-manager';
import { StreamProxyServer } from '../../src/main/audio/stream-proxy-server';

function makeStreamResponse(
  chunks: Uint8Array[],
  headers: Record<string, string> = {}
): Response {
  const totalLen = chunks.reduce((sum, c) => sum + c.byteLength, 0);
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
      'Content-Length': String(totalLen),
      ...headers,
    },
  });
}

describe('OfflinePackManager & StreamProxyServer offline-media', () => {
  let tmpDir: string;
  let packsDir: string;
  let proxy: StreamProxyServer | null = null;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2listen-offline-test-'));
    packsDir = path.join(tmpDir, 'offline-packs');
  });

  afterEach(async () => {
    if (proxy) {
      await proxy.stop();
      proxy = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('downloads an Archive CC pack, writes manifest.json, lists it, and deletes it cleanly', async () => {
    const track1Bytes = Buffer.from('MP3DATA-TRACK-01');
    const track2Bytes = Buffer.from('MP3DATA-TRACK-02-LONGER');

    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('archive.org/metadata/DWK031')) {
        return new Response(
          JSON.stringify({
            metadata: { creator: 'Aydio', title: 'Deltitnu EP' },
            files: [
              {
                name: '01 - Deltitnu.mp3',
                source: 'original',
                title: 'Deltitnu',
                track: '1',
                length: '3:45',
                size: String(track1Bytes.length),
              },
              {
                name: '02 - Horizon.mp3',
                source: 'original',
                title: 'Horizon',
                track: '2',
                length: '210',
                size: String(track2Bytes.length),
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('01%20-%20Deltitnu.mp3')) {
        return makeStreamResponse([track1Bytes]);
      }
      if (url.endsWith('02%20-%20Horizon.mp3')) {
        return makeStreamResponse([track2Bytes]);
      }
      return new Response('Not found', { status: 404 });
    };

    const manager = new OfflinePackManager({ offlinePacksDir: packsDir, fetchImpl: mockFetch });
    const progressEvents: OfflineDownloadProgress[] = [];

    const downloaded = await manager.downloadPack('ia:DWK031', (p) => progressEvents.push(p));

    expect(downloaded.packId).toBe('ia:DWK031');
    expect(downloaded.source).toBe('archive-cc');
    expect(downloaded.tracks).toHaveLength(2);
    expect(downloaded.tracks[0]?.fileName).toBe('01 - Deltitnu.mp3');
    expect(downloaded.tracks[0]?.storedBytes).toBe(track1Bytes.length);
    expect(downloaded.tracks[1]?.storedBytes).toBe(track2Bytes.length);
    expect(downloaded.totalBytes).toBe(track1Bytes.length + track2Bytes.length);
    expect(downloaded.totalDurationSeconds).toBe(225 + 210);

    expect(progressEvents[0]?.status).toBe('resolving');
    expect(progressEvents.some((p) => p.status === 'downloading')).toBe(true);
    expect(progressEvents[progressEvents.length - 1]?.status).toBe('completed');
    expect(progressEvents[progressEvents.length - 1]?.percent).toBe(100);

    const listed = await manager.listDownloadedPacks();
    expect(listed.packs).toHaveLength(1);
    expect(listed.totalBytes).toBe(track1Bytes.length + track2Bytes.length);
    expect(listed.storageDir).toBe(path.resolve(packsDir));

    const resolved = manager.resolveMediaFile('ia:DWK031', '01 - Deltitnu.mp3');
    expect(resolved).not.toBeNull();
    expect(resolved?.mimeType).toBe('audio/mpeg');
    expect(fs.readFileSync(resolved!.filePath)).toEqual(track1Bytes);

    await manager.deletePack('ia:DWK031');
    const afterDelete = await manager.listDownloadedPacks();
    expect(afterDelete.packs).toHaveLength(0);
    expect(afterDelete.totalBytes).toBe(0);
    expect(manager.resolveMediaFile('ia:DWK031', '01 - Deltitnu.mp3')).toBeNull();
  });

  it('cancels an in-flight download via AbortController and cleans up partial files', async () => {
    let cancelRequested = false;

    const mockFetch: typeof fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('archive.org/metadata/DWK031')) {
        return new Response(
          JSON.stringify({
            metadata: { creator: 'Aydio', title: 'Deltitnu EP' },
            files: [
              {
                name: '01 - SlowTrack.mp3',
                source: 'original',
                title: 'Slow Track',
                length: '4:00',
                size: '10000',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const stream = new ReadableStream<Uint8Array>({
        async pull(controller) {
          if (init?.signal?.aborted || cancelRequested) {
            controller.error(new DOMException('Aborted', 'AbortError'));
            return;
          }
          controller.enqueue(new Uint8Array([1, 2, 3, 4]));
          await new Promise((resolve) => setTimeout(resolve, 25));
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { 'Content-Length': '10000' },
      });
    };

    const manager = new OfflinePackManager({ offlinePacksDir: packsDir, fetchImpl: mockFetch });
    const events: OfflineDownloadProgress[] = [];

    const downloadPromise = manager.downloadPack('ia:DWK031', (p) => {
      events.push(p);
      if (p.status === 'downloading' && !cancelRequested) {
        cancelRequested = true;
        manager.cancelDownload('ia:DWK031');
      }
    });

    await expect(downloadPromise).rejects.toThrow(/cancelled/i);
    expect(events[events.length - 1]?.status).toBe('cancelled');

    const packDir = path.join(packsDir, 'ia_DWK031');
    expect(fs.existsSync(packDir)).toBe(false);
    const listed = await manager.listDownloadedPacks();
    expect(listed.packs).toHaveLength(0);
  });

  it('downloads a Radio Paradise block with cueOffsetSeconds and durationSeconds in manifest.json', async () => {
    const m4aBytes = Buffer.from('FAKE-M4A-AAC-BLOCK-PAYLOAD-0123456789');

    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('api.radioparadise.com/api/get_block')) {
        return new Response(
          JSON.stringify({
            block_id: 98765,
            url: 'https://audio.radioparadise.com/blocks/chan-0/98765.m4a',
            ext: 'm4a',
            length: 1800,
            bitrate: 320,
            song: {
              '0': {
                artist: 'Radiohead',
                title: 'Nude',
                album: 'In Rainbows',
                elapsed: 0,
                duration: 255000,
                cover: 'covers/l/inrainbows.jpg',
              },
              '1': {
                artist: 'Khruangbin',
                title: 'Time (You and I)',
                album: 'Mordechai',
                elapsed: 255000,
                duration: 342000,
                cover: 'http://img.radioparadise.com/covers/l/mordechai.jpg',
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url === 'https://audio.radioparadise.com/blocks/chan-0/98765.m4a') {
        return makeStreamResponse([m4aBytes]);
      }
      return new Response('Not found', { status: 404 });
    };

    const manager = new OfflinePackManager({ offlinePacksDir: packsDir, fetchImpl: mockFetch });
    const pack = await manager.downloadPack('rp:block:0', () => {});

    expect(pack.packId).toBe('rp:block:0');
    expect(pack.source).toBe('radioparadise-block');
    expect(pack.blockAudioFileName).toBe('rp-chan-0-98765.m4a');
    expect(pack.totalBytes).toBe(m4aBytes.length);
    expect(pack.totalDurationSeconds).toBe(1800);
    expect(pack.tracks).toHaveLength(2);
    expect(pack.tracks[0]?.cueOffsetSeconds).toBe(0);
    expect(pack.tracks[0]?.durationSeconds).toBe(255);
    expect(pack.tracks[1]?.cueOffsetSeconds).toBe(255);
    expect(pack.tracks[1]?.durationSeconds).toBe(342);
    expect(pack.tracks[1]?.artworkUrl).toBe('https://img.radioparadise.com/covers/l/mordechai.jpg');

    const resolved = manager.resolveMediaFile('rp:block:0', 'rp-chan-0-98765.m4a');
    expect(resolved?.mimeType).toBe('audio/mp4');

    const listed = await manager.listDownloadedPacks();
    expect(listed.packs).toHaveLength(1);
    expect(listed.packs[0]?.blockAudioFileName).toBe('rp-chan-0-98765.m4a');
  });

  it('rejects path traversal attempts and non-audio files in resolveMediaFile', () => {
    fs.mkdirSync(path.join(packsDir, 'ia_DWK031'), { recursive: true });
    fs.writeFileSync(path.join(packsDir, 'ia_DWK031', 'track.mp3'), 'audio');
    fs.writeFileSync(path.join(packsDir, 'ia_DWK031', 'manifest.json'), '{}');
    fs.writeFileSync(path.join(tmpDir, 'secret.mp3'), 'secret');

    const manager = new OfflinePackManager({ offlinePacksDir: packsDir });

    expect(manager.resolveMediaFile('ia:DWK031', 'track.mp3')?.mimeType).toBe('audio/mpeg');
    expect(manager.resolveMediaFile('../', 'secret.mp3')).toBeNull();
    expect(manager.resolveMediaFile('..', 'secret.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031', '../../secret.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031', 'sub/track.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031', 'sub\\track.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031', 'track\0.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031/..', 'track.mp3')).toBeNull();
    expect(manager.resolveMediaFile('ia:DWK031', 'manifest.json')).toBeNull();
  });

  it('serves /offline-media with 200 OK, 206 Partial Content Range requests, and 400/404 on invalid paths', async () => {
    const payload = Buffer.from('0123456789ABCDEF');
    fs.mkdirSync(path.join(packsDir, 'rp_block_0'), { recursive: true });
    fs.writeFileSync(path.join(packsDir, 'rp_block_0', 'block.m4a'), payload);

    const manager = new OfflinePackManager({ offlinePacksDir: packsDir });
    proxy = new StreamProxyServer({
      resolveOfflineMediaFile: (packId, fileName) => manager.resolveMediaFile(packId, fileName),
    });
    const port = await proxy.start();

    const mediaUrl = proxy.getOfflineMediaUrl('rp:block:0', 'block.m4a');
    expect(mediaUrl).toBe(`http://127.0.0.1:${port}/offline-media/rp%3Ablock%3A0/block.m4a`);
    expect(proxy.getOfflineMediaUrl('../evil', 'block.m4a')).toBeNull();

    // Full 200 response
    const fullRes = await fetch(mediaUrl!);
    expect(fullRes.status).toBe(200);
    expect(fullRes.headers.get('accept-ranges')).toBe('bytes');
    expect(fullRes.headers.get('content-type')).toBe('audio/mp4');
    expect(fullRes.headers.get('access-control-allow-origin')).toBe('*');
    expect(Buffer.from(await fullRes.arrayBuffer()).toString('ascii')).toBe('0123456789ABCDEF');

    // 206 Partial Content explicit range
    const rangeRes = await fetch(mediaUrl!, {
      headers: { Range: 'bytes=4-9' },
    });
    expect(rangeRes.status).toBe(206);
    expect(rangeRes.headers.get('content-range')).toBe('bytes 4-9/16');
    expect(rangeRes.headers.get('content-length')).toBe('6');
    expect(Buffer.from(await rangeRes.arrayBuffer()).toString('ascii')).toBe('456789');

    // 206 Suffix range
    const suffixRes = await fetch(mediaUrl!, {
      headers: { Range: 'bytes=-4' },
    });
    expect(suffixRes.status).toBe(206);
    expect(suffixRes.headers.get('content-range')).toBe('bytes 12-15/16');
    expect(Buffer.from(await suffixRes.arrayBuffer()).toString('ascii')).toBe('CDEF');

    // 416 Out of bounds range
    const invalidRangeRes = await fetch(mediaUrl!, {
      headers: { Range: 'bytes=999-1005' },
    });
    expect(invalidRangeRes.status).toBe(416);

    // 404 on traversal / missing file
    const traversalRes = await fetch(
      `http://127.0.0.1:${port}/offline-media/rp%3Ablock%3A0/..%2Fsecret.mp3`
    );
    expect(traversalRes.status).toBe(404);

    // 400 on malformed extra segments
    const badPathRes = await fetch(
      `http://127.0.0.1:${port}/offline-media/rp%3Ablock%3A0/a/b.mp3`
    );
    expect(badPathRes.status).toBe(400);
  });
});
