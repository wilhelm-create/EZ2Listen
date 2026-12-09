import * as fs from 'node:fs';
import * as http from 'node:http';
import * as os from 'node:os';
import * as path from 'node:path';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import {
  AdShieldEngine,
  isAdUrl,
  stripHlsAds,
} from '../../src/main/audio/ad-shield';
import {
  IcyDemuxer,
  parseIcyMetadataBlock,
  type IcyMetadataEvent,
} from '../../src/main/audio/icy-demuxer';
import {
  getDefaultRecordingsDir,
  RingBufferRecorder,
} from '../../src/main/audio/ring-buffer-recorder';
import { ShareObsBridge } from '../../src/main/os/share-obs-bridge';
import { StreamProxyServer } from '../../src/main/audio/stream-proxy-server';
import {
  CustomStreamProvider,
  parsePlaylistContent,
  validateCustomStreamUrl,
} from '../../src/main/providers/custom-stream-provider';
import { HttpCache } from '../../src/main/providers/http-cache';
import { ProviderRegistry } from '../../src/main/providers/registry';
import { ProviderIdSchema } from '../../src/main/storage/atomic-store';

function buildIcyFrame(audioChunk: Buffer, streamTitle?: string): Buffer {
  if (!streamTitle) {
    return Buffer.concat([audioChunk, Buffer.from([0])]);
  }
  const metaText = `StreamTitle='${streamTitle}';`;
  const rawMeta = Buffer.from(metaText, 'utf8');
  const paddedLen = Math.ceil(rawMeta.length / 16) * 16;
  const paddedMeta = Buffer.alloc(paddedLen, 0);
  rawMeta.copy(paddedMeta, 0);
  const lenByte = Buffer.from([paddedLen / 16]);
  return Buffer.concat([audioChunk, lenByte, paddedMeta]);
}

describe('IcyDemuxer', () => {
  it('parses StreamTitle with apostrophes and StreamUrl', () => {
    const parsed = parseIcyMetadataBlock(
      "StreamTitle='Guns N' Roses - Sweet Child O' Mine';StreamUrl='https://example.com/art.jpg';\0\0\0",
    );
    expect(parsed.streamTitle).toBe("Guns N' Roses - Sweet Child O' Mine");
    expect(parsed.streamUrl).toBe('https://example.com/art.jpg');
  });

  it('demuxes cleanly when chunks are split at arbitrary byte boundaries (mid-audio, mid-length, mid-metadata)', async () => {
    const metaint = 16;
    const audio1 = Buffer.from('0123456789ABCDEF', 'ascii');
    const audio2 = Buffer.from('GHIJKLMNOPQRSTUV', 'ascii');
    const audio3 = Buffer.from('WXYZ0123456789ab', 'ascii');

    const fullWireStream = Buffer.concat([
      buildIcyFrame(audio1, 'Miles Davis - So What'),
      buildIcyFrame(audio2), // zero-length metadata block
      buildIcyFrame(audio3, 'Pink Floyd - Time'),
      Buffer.from('TAIL', 'ascii'),
    ]);

    const demuxer = new IcyDemuxer({ metaint });
    const receivedAudio: Buffer[] = [];
    const receivedMeta: IcyMetadataEvent[] = [];

    demuxer.on('data', (chunk: Buffer) => receivedAudio.push(chunk));
    demuxer.on('metadata', (event: IcyMetadataEvent) => receivedMeta.push(event));

    // Feed irregular splits hitting mid-audio, exact length byte, and mid-metadata block
    const splitSizes = [5, 11, 1, 3, 7, 20, 1, 1, 2, 13, 4, 9, 100];
    let offset = 0;
    let splitIdx = 0;
    while (offset < fullWireStream.length) {
      const size = splitSizes[splitIdx % splitSizes.length] ?? 1;
      splitIdx += 1;
      const slice = fullWireStream.subarray(offset, Math.min(fullWireStream.length, offset + size));
      demuxer.write(slice);
      offset += slice.length;
    }

    await new Promise<void>((resolve) => {
      demuxer.once('end', resolve);
      demuxer.end();
    });

    const pureAudio = Buffer.concat(receivedAudio).toString('ascii');
    expect(pureAudio).toBe('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abTAIL');
    expect(receivedMeta).toEqual([
      { rawTitle: 'Miles Davis - So What' },
      { rawTitle: 'Pink Floyd - Time' },
    ]);
  });

  it('demuxes identically when fed 1 byte at a time', async () => {
    const metaint = 8;
    const audio1 = Buffer.from('AAAAAAAA', 'ascii');
    const audio2 = Buffer.from('BBBBBBBB', 'ascii');
    const wire = Buffer.concat([
      buildIcyFrame(audio1, 'Daft Punk - Voyager'),
      buildIcyFrame(audio2, 'Air - La Femme d\'Argent'),
    ]);

    const demuxer = new IcyDemuxer({ metaint });
    const audioChunks: Buffer[] = [];
    const titles: string[] = [];

    demuxer.on('data', (chunk: Buffer) => audioChunks.push(chunk));
    demuxer.on('metadata', (event: IcyMetadataEvent) => titles.push(event.rawTitle));

    for (let i = 0; i < wire.length; i += 1) {
      demuxer.write(wire.subarray(i, i + 1));
    }

    await new Promise<void>((resolve) => {
      demuxer.once('end', resolve);
      demuxer.end();
    });

    expect(Buffer.concat(audioChunks).toString('ascii')).toBe('AAAAAAAABBBBBBBB');
    expect(titles).toEqual(['Daft Punk - Voyager', "Air - La Femme d'Argent"]);
  });
});

describe('AdShieldEngine & stripHlsAds', () => {
  it('strips #EXT-X-CUE-OUT, SCTE35-OUT DATERANGE, Apple interstitials, and ad URL segments while preserving clean segments', () => {
    const playlist = [
      '#EXTM3U',
      '#EXT-X-VERSION:3',
      '#EXT-X-TARGETDURATION:6',
      '#EXTINF:6.0,',
      'segments/music-001.ts',
      '#EXT-X-CUE-OUT:30',
      '#EXTINF:6.0,',
      'segments/ad-001.ts',
      '#EXTINF:6.0,',
      'segments/ad-002.ts',
      '#EXT-X-CUE-IN',
      '#EXT-X-DATERANGE:ID="ad-interstitial",CLASS="com.apple.hls.interstitial",X-ASSET-URI="https://ads.example.com/spot.m3u8"',
      '#EXT-X-DATERANGE:ID="scte-1",SCTE35-OUT=0xFC3011',
      '#EXTINF:6.0,',
      'segments/scte-ad-003.ts',
      '#EXT-X-DATERANGE:ID="scte-1-end",SCTE35-IN=0xFC3011',
      '#EXTINF:6.0,',
      'https://cdn.adswizz.com/audio/preroll-spot.aac',
      '#EXTINF:6.0,',
      'segments/music-002.ts',
      '#EXT-X-ENDLIST',
    ].join('\n');

    const result = stripHlsAds(playlist, 'https://stream.example.com/live/master.m3u8');

    expect(result.strippedSegments).toBe(4);
    expect(result.cleanedPlaylist).toContain('https://stream.example.com/live/segments/music-001.ts');
    expect(result.cleanedPlaylist).toContain('https://stream.example.com/live/segments/music-002.ts');
    expect(result.cleanedPlaylist).not.toContain('ad-001.ts');
    expect(result.cleanedPlaylist).not.toContain('ad-002.ts');
    expect(result.cleanedPlaylist).not.toContain('scte-ad-003.ts');
    expect(result.cleanedPlaylist).not.toContain('adswizz.com');
    expect(result.cleanedPlaylist).not.toContain('EXT-X-CUE-OUT');
    expect(result.cleanedPlaylist).not.toContain('com.apple.hls.interstitial');
    expect(result.cleanedPlaylist).not.toContain('SCTE35-OUT');
  });

  it('runs all 4 AdShieldEngine layers and enforces manual skip cooldown', () => {
    const engine = new AdShieldEngine({
      mode: 'music_bridge',
      manualSkipCooldownMs: 10_000,
      silenceDropConsecutiveThreshold: 3,
    });

    // Layer 1: ICY Metadata
    const adMeta = engine.evaluateMetadata('Commercial Break - Special Offer');
    expect(adMeta.isAd).toBe(true);
    expect(adMeta.layer).toBe('icy_metadata');
    expect(engine.getBlockedAdsCount()).toBe(1);

    const cleanMeta = engine.evaluateMetadata('Radiohead - Everything In Its Right Place');
    expect(cleanMeta.isAd).toBe(false);
    expect(engine.getCurrentState().isAd).toBe(false);

    // Layer 2: HLS SCTE-35
    const hlsEval = engine.evaluateHlsPlaylist(
      '#EXTM3U\n#EXT-X-CUE-OUT:10\n#EXTINF:5.0,\nad1.ts\n#EXT-X-CUE-IN\n#EXTINF:5.0,\nmusic1.ts',
      'https://cdn.example.com/index.m3u8',
    );
    expect(hlsEval.strippedSegments).toBe(1);
    expect(hlsEval.result.isAd).toBe(true);
    expect(hlsEval.result.layer).toBe('hls_scte35');
    expect(engine.getBlockedAdsCount()).toBe(2);

    // Layer 3: URL & audio silence/drop signature
    expect(isAdUrl('https://delivery.adswizz.com/spot.mp3')).toBe(true);
    expect(isAdUrl('https://stream.radioparadise.com/flac')).toBe(false);

    engine.clearAdState();
    const silentChunk = Buffer.alloc(128, 0x00);
    expect(engine.evaluateChunkSignature(silentChunk, 128).isAd).toBe(false);
    expect(engine.evaluateChunkSignature(silentChunk, 128).isAd).toBe(false);
    const thirdDrop = engine.evaluateChunkSignature(silentChunk, 128);
    expect(thirdDrop.isAd).toBe(true);
    expect(thirdDrop.layer).toBe('audio_signature');
    expect(engine.getBlockedAdsCount()).toBe(3);

    // Layer 4: Manual Skip with cooldown
    const skip1 = engine.triggerManualSkip(100_000);
    expect(skip1.isAd).toBe(true);
    expect(skip1.layer).toBe('manual_skip');
    expect(engine.getBlockedAdsCount()).toBe(4);

    // Within cooldown window -> does not double count
    const skip2 = engine.triggerManualSkip(105_000);
    expect(skip2.isAd).toBe(true);
    expect(engine.getBlockedAdsCount()).toBe(4);

    // After cooldown -> counts again
    const skip3 = engine.triggerManualSkip(115_000);
    expect(skip3.isAd).toBe(true);
    expect(engine.getBlockedAdsCount()).toBe(5);
  });
});

describe('RingBufferRecorder', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir && fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it('writes the 30-second pre-roll buffer plus live chunks into a recording file', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2listen-rec-'));
    tempDirs.push(tempDir);

    const recorder = new RingBufferRecorder({
      maxDurationSeconds: 300,
      maxBytes: 1024 * 1024,
      preRollSeconds: 30,
    });

    const baseTime = 1_700_000_000_000;
    // Older than 30s -> should NOT be included in pre-roll
    recorder.pushChunk(Buffer.from('OLD_45S_', 'ascii'), baseTime - 45_000);
    // Inside 30s pre-roll window -> MUST be flushed immediately on startRecording
    recorder.pushChunk(Buffer.from('PRE_20S_', 'ascii'), baseTime - 20_000);
    recorder.pushChunk(Buffer.from('PRE_05S_', 'ascii'), baseTime - 5_000);
    recorder.pushChunk(Buffer.from('PRE_00S_', 'ascii'), baseTime);

    expect(recorder.getBufferedSeconds()).toBe(45);
    expect(recorder.getDvrSlice(30).length).toBe(3);

    const started = recorder.startRecording('Radio Paradise: Main', tempDir, 'mp3');
    expect(started.started).toBe(true);
    expect(started.filePath.startsWith(tempDir)).toBe(true);
    expect(recorder.isRecording()).toBe(true);

    // Push live chunks after recording starts
    recorder.pushChunk(Buffer.from('LIVE_1_', 'ascii'), baseTime + 1_000);
    recorder.pushChunk(Buffer.from('LIVE_2', 'ascii'), baseTime + 2_000);

    const result = await recorder.stopRecording();
    expect(result).not.toBeNull();
    expect(recorder.isRecording()).toBe(false);

    if (result) {
      const diskContents = fs.readFileSync(result.filePath, 'ascii');
      expect(diskContents).toBe('PRE_20S_PRE_05S_PRE_00S_LIVE_1_LIVE_2');
      expect(result.bytesWritten).toBe(Buffer.byteLength('PRE_20S_PRE_05S_PRE_00S_LIVE_1_LIVE_2', 'ascii'));
      expect(result.stationName).toBe('Radio Paradise: Main');
    }
  });

  it('defaults recordings directory to Music/EZ2Listen Recordings', () => {
    const defaultDir = getDefaultRecordingsDir();
    expect(defaultDir).toBe(path.join(os.homedir(), 'Music', 'EZ2Listen Recordings'));
  });
});

describe('StreamProxyServer', () => {
  const serversToClose: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (serversToClose.length > 0) {
      const closeFn = serversToClose.pop();
      if (closeFn) {
        await closeFn();
      }
    }
  });

  it('binds to 127.0.0.1, proxies local mock Icecast with CORS *, strips ICY metadata, and emits metadata events', async () => {
    const metaint = 16;
    const expectedAudio = 'AUDIO_FRAME_0001AUDIO_FRAME_0002';
    const wirePayload = Buffer.concat([
      buildIcyFrame(Buffer.from('AUDIO_FRAME_0001', 'ascii'), 'Daft Punk - Instant Crush'),
      buildIcyFrame(Buffer.from('AUDIO_FRAME_0002', 'ascii'), 'Air - All I Need'),
    ]);

    let receivedIcyHeader: string | undefined;
    const mockIcecast = http.createServer((req, res) => {
      receivedIcyHeader = Array.isArray(req.headers['icy-metadata'])
        ? req.headers['icy-metadata'][0]
        : req.headers['icy-metadata'];
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'icy-metaint': String(metaint),
        'icy-br': '192',
        'icy-name': 'Mock Icecast Station',
      });
      // Send in two chunks splitting mid-metadata
      res.write(wirePayload.subarray(0, 22));
      setTimeout(() => {
        res.end(wirePayload.subarray(22));
      }, 10);
    });

    await new Promise<void>((resolve) => mockIcecast.listen(0, '127.0.0.1', resolve));
    const mockPort = (mockIcecast.address() as AddressInfo).port;
    serversToClose.push(
      () => new Promise<void>((resolve) => mockIcecast.close(() => resolve())),
    );

    const proxy = new StreamProxyServer();
    const proxyPort = await proxy.start();
    serversToClose.push(() => proxy.stop());

    expect(proxyPort).toBeGreaterThan(0);
    expect(proxy.getPort()).toBe(proxyPort);

    // Verify OPTIONS CORS preflight
    const optionsRes = await fetch(`http://127.0.0.1:${proxyPort}/stream`, {
      method: 'OPTIONS',
    });
    expect(optionsRes.status).toBe(204);
    expect(optionsRes.headers.get('access-control-allow-origin')).toBe('*');
    expect(optionsRes.headers.get('access-control-allow-methods')).toContain('GET');

    const station: Station = {
      id: 'test:mock-icecast',
      providerId: 'custom',
      remoteId: 'mock-icecast',
      name: 'Mock Icecast Station',
      adFreeTier: 'verified_zero_ads',
      tags: ['test'],
      streams: [
        {
          url: `http://127.0.0.1:${mockPort}/live.mp3`,
          protocol: 'icecast',
          codec: 'MP3',
          bitrateKbps: 192,
        },
      ],
    };

    const emittedTracks: NowPlayingTrack[] = [];
    proxy.on('metadata', (track: NowPlayingTrack) => emittedTracks.push(track));

    const telemetry = await proxy.startStream(station, 0);
    expect(telemetry.localProxyUrl).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/stream\?token=/);

    const streamResponse = await fetch(telemetry.localProxyUrl!);
    expect(streamResponse.status).toBe(200);
    expect(streamResponse.headers.get('access-control-allow-origin')).toBe('*');
    expect(streamResponse.headers.get('access-control-expose-headers')).toBe('*');

    const receivedBuffer = Buffer.from(await streamResponse.arrayBuffer());
    expect(receivedBuffer.toString('ascii')).toBe(expectedAudio);
    expect(receivedIcyHeader).toBe('1');
    expect(emittedTracks.length).toBe(2);
    expect(emittedTracks[0]?.artist).toBe('Daft Punk');
    expect(emittedTracks[0]?.title).toBe('Instant Crush');
    expect(emittedTracks[1]?.artist).toBe('Air');
    expect(emittedTracks[1]?.title).toBe('All I Need');

    // DVR endpoint should serve buffered pure audio with CORS *
    const dvrRes = await fetch(`http://127.0.0.1:${proxyPort}/dvr?offset=30`);
    expect(dvrRes.status).toBe(200);
    expect(dvrRes.headers.get('access-control-allow-origin')).toBe('*');
    const dvrAudio = Buffer.from(await dvrRes.arrayBuffer()).toString('ascii');
    expect(dvrAudio).toBe(expectedAudio);
  });

  it('rejects private/loopback URLs on /hls-proxy by default and rewrites clean segments with CORS * when allowed', async () => {
    const defaultProxy = new StreamProxyServer();
    const defaultPort = await defaultProxy.start();
    serversToClose.push(() => defaultProxy.stop());

    const blockedRes = await fetch(
      `http://127.0.0.1:${defaultPort}/hls-proxy?url=${encodeURIComponent('http://127.0.0.1:9999/secret.m3u8')}`,
    );
    expect(blockedRes.status).toBe(400);
    expect(blockedRes.headers.get('access-control-allow-origin')).toBe('*');

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        [
          '#EXTM3U',
          '#EXTINF:6.0,',
          'clean-1.ts',
          '#EXT-X-CUE-OUT:12',
          '#EXTINF:6.0,',
          'ad-1.ts',
          '#EXT-X-CUE-IN',
          '#EXTINF:6.0,',
          'clean-2.ts',
        ].join('\n'),
        { status: 200, headers: { 'Content-Type': 'application/vnd.apple.mpegurl' } },
      ),
    );

    const hlsProxy = new StreamProxyServer({ fetchImpl: mockFetch });
    const hlsPort = await hlsProxy.start();
    serversToClose.push(() => hlsProxy.stop());

    const res = await fetch(
      `http://127.0.0.1:${hlsPort}/hls-proxy?url=${encodeURIComponent('https://cdn.example.com/hls/live.m3u8')}`,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('x-ez2listen-stripped-segments')).toBe('1');

    const rewritten = await res.text();
    expect(rewritten).toContain(
      `http://127.0.0.1:${hlsPort}/hls-segment?url=${encodeURIComponent('https://cdn.example.com/hls/clean-1.ts')}`,
    );
    expect(rewritten).toContain(
      `http://127.0.0.1:${hlsPort}/hls-segment?url=${encodeURIComponent('https://cdn.example.com/hls/clean-2.ts')}`,
    );
    expect(rewritten).not.toContain('ad-1.ts');
  });

  it('serves Liquid-Glass /obs-overlay HTML and /obs-now-playing JSON powered by ShareObsBridge', async () => {
    const obsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ez2listen-obs-test-'));
    serversToClose.push(async () => {
      fs.rmSync(obsDir, { recursive: true, force: true });
    });

    const obsBridge = new ShareObsBridge(obsDir);
    const proxy = new StreamProxyServer({ obsDir: obsBridge.getObsDir() });
    const port = await proxy.start();
    serversToClose.push(() => proxy.stop());

    // Idle state before any track is written
    const idleRes = await fetch(`http://127.0.0.1:${port}/obs-now-playing`);
    expect(idleRes.status).toBe(200);
    expect(idleRes.headers.get('access-control-allow-origin')).toBe('*');
    const idleJson = (await idleRes.json()) as { title: string; status: string };
    expect(idleJson.title).toBe('');
    expect(idleJson.status).toBe('idle');

    // Write via ShareObsBridge and verify /obs-now-playing reflects it
    await obsBridge.writeObsNowPlaying({
      canonicalKey: 'boards-of-canada::roscoe',
      title: 'Dayvan Cowboy',
      artist: 'Boards of Canada',
      rawStreamTitle: 'Boards of Canada - Dayvan Cowboy',
      stationId: 'somafm:groovesalad',
      stationName: 'SomaFM Groove Salad',
      providerId: 'somafm',
      artworkUrl: 'https://api.somafm.com/img/groovesalad.jpg',
      startedAtIso: '2026-12-09T12:00:00.000Z',
    });

    const liveRes = await fetch(`http://127.0.0.1:${port}/obs-now-playing`);
    expect(liveRes.status).toBe(200);
    const liveJson = (await liveRes.json()) as {
      title: string;
      artist: string;
      stationName: string;
      artworkUrl: string;
    };
    expect(liveJson.title).toBe('Dayvan Cowboy');
    expect(liveJson.artist).toBe('Boards of Canada');
    expect(liveJson.stationName).toBe('SomaFM Groove Salad');
    expect(liveJson.artworkUrl).toBe('https://api.somafm.com/img/groovesalad.jpg');

    // Verify Liquid-Glass Browser Source HTML with badge and optional ?badge=0
    const overlayRes = await fetch(`http://127.0.0.1:${port}/obs-overlay`);
    expect(overlayRes.status).toBe(200);
    expect(overlayRes.headers.get('content-type')).toContain('text/html');
    const overlayHtml = await overlayRes.text();
    expect(overlayHtml).toContain('/obs-now-playing');
    expect(overlayHtml).toContain('EZ2Listen');
    expect(overlayHtml).toContain('Zero-Ad');
    expect(overlayHtml).toContain('backdrop-filter');

    const noBadgeRes = await fetch(`http://127.0.0.1:${port}/obs-overlay?badge=0&theme=light`);
    expect(noBadgeRes.status).toBe(200);
    const noBadgeHtml = await noBadgeRes.text();
    expect(noBadgeHtml).not.toContain('id="ez-badge"');
  });
});

describe('HttpCache', () => {
  it('caches fresh responses and falls back to stale entry when refetch fails', async () => {
    const cache = new HttpCache({ defaultTtlMs: 50 });
    let calls = 0;

    const first = await cache.getOrFetch('key-1', async () => {
      calls += 1;
      return { count: calls };
    }, 10);
    expect(first).toEqual({ count: 1 });

    // Expire entry manually by overwriting with expired timestamp
    cache.set('key-1', { count: 1 }, 1, Date.now() - 100);

    const staleFallback = await cache.getOrFetch('key-1', async () => {
      throw new Error('upstream offline');
    });
    expect(staleFallback).toEqual({ count: 1 });
  });
});

describe('CustomStreamProvider & ProviderRegistry', () => {
  it('validates http/https URLs strictly and rejects dangerous schemes', () => {
    expect(validateCustomStreamUrl('https://stream.example.com/live.mp3')).toBe(
      'https://stream.example.com/live.mp3',
    );
    expect(() => validateCustomStreamUrl('file:///C:/Windows/win.ini')).toThrow();
    expect(() => validateCustomStreamUrl('javascript:alert(1)')).toThrow();
    expect(() => validateCustomStreamUrl('ftp://example.com/audio.mp3')).toThrow();
  });

  it('parses .m3u and .pls playlist formats accurately', () => {
    const m3u = [
      '#EXTM3U',
      '#EXTINF:-1,Jazz Stream HQ',
      'https://radio.example.com/jazz.aac',
      '#EXTINF:-1,Backup Mirror',
      '/backup/jazz.mp3',
    ].join('\n');

    const m3uEntries = parsePlaylistContent(m3u, 'https://radio.example.com/listen.m3u');
    expect(m3uEntries).toEqual([
      { url: 'https://radio.example.com/jazz.aac', title: 'Jazz Stream HQ', durationSeconds: -1 },
      { url: 'https://radio.example.com/backup/jazz.mp3', title: 'Backup Mirror', durationSeconds: -1 },
    ]);

    const pls = [
      '[playlist]',
      'NumberOfEntries=2',
      'File2=https://radio.example.com/mirror2.mp3',
      'Title2=Mirror Two',
      'Length2=-1',
      'File1=https://radio.example.com/primary.flac',
      'Title1=Primary Lossless',
      'Length1=-1',
      'Version=2',
    ].join('\n');

    const plsEntries = parsePlaylistContent(pls, 'https://radio.example.com/station.pls');
    expect(plsEntries).toEqual([
      { url: 'https://radio.example.com/primary.flac', title: 'Primary Lossless', durationSeconds: -1 },
      { url: 'https://radio.example.com/mirror2.mp3', title: 'Mirror Two', durationSeconds: -1 },
    ]);
  });

  it('expands a remote .pls playlist into normalized custom Station endpoints', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        '[playlist]\nFile1=https://ice.example.com/stream.ogg\nTitle1=Indie OGG\n',
        { status: 200 },
      ),
    );
    const provider = new CustomStreamProvider({ fetchImpl: mockFetch });
    const station = await provider.createCustomStation({
      name: 'My Indie Station',
      url: 'https://ice.example.com/listen.pls',
      tags: ['indie', 'lo-fi'],
    });

    expect(station.providerId).toBe('custom');
    expect(station.streams[0]?.url).toBe('https://ice.example.com/stream.ogg');
    expect(station.streams[0]?.codec).toBe('OGG');
    expect(station.tags).toContain('custom');
    expect(station.tags).toContain('indie');
  });

  it('combines core zero-ad providers (FLAC, public radio, soundscapes) and custom stations in ProviderRegistry', async () => {
    const registry = new ProviderRegistry({ offlineMode: true });

    const strictStations = await registry.getStations({ strictAdFreeOnly: true });
    expect(strictStations.length).toBeGreaterThanOrEqual(30);
    expect(strictStations.every((s) => s.adFreeTier !== 'unverified_commercial')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'soundscape')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'radioparadise')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'rondo')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'fluxfm')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'somafm')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'fip')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'kexp')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'wqxr')).toBe(true);
    expect(strictStations.some((s) => s.providerId === 'dublab')).toBe(true);

    const added = await registry.addCustomStation({
      name: 'Studio Feed',
      url: 'https://studio.example.com/live.aac',
      tags: ['studio'],
    });
    expect(added.providerId).toBe('custom');

    const searchRes = await registry.searchStations('Studio Feed', { strictAdFreeOnly: false });
    expect(searchRes.some((s) => s.id === added.id)).toBe(true);

    const soundscapeNow = await registry.getNowPlaying('soundscape:brown-noise');
    expect(soundscapeNow?.providerId).toBe('soundscape');
    expect(soundscapeNow?.title).toContain('Brown Noise');

    expect(registry.removeCustomStation(added.id)).toBe(true);
  });

  it('validates all 5 new ProviderIds in ProviderIdSchema and loads them via ProviderRegistry', async () => {
    const newProviders = [
      'flacradio',
      'francemusique',
      'concertzender',
      'publicradio',
      'indieradio',
    ] as const;

    for (const providerId of newProviders) {
      expect(ProviderIdSchema.safeParse(providerId).success).toBe(true);
    }

    const registry = new ProviderRegistry({ offlineMode: true });
    for (const providerId of newProviders) {
      const list = await registry.getStations({ providerId });
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((s) => s.providerId === providerId)).toBe(true);
    }

    const soundscapes = await registry.getStations({ providerId: 'soundscape' });
    expect(soundscapes.length).toBe(21);
    expect(soundscapes.some((s) => s.id === 'soundscape:gen-eno-ambient')).toBe(true);
    expect(soundscapes.some((s) => s.id === 'soundscape:vinyl-crackle')).toBe(true);

    const allZeroAd = await registry.getStations({ strictAdFreeOnly: true });
    expect(allZeroAd.length).toBeGreaterThanOrEqual(131);
  });

  it('wires fetchFranceMusiqueNowPlaying in ProviderRegistry.getNowPlaying with null fallback for ICY', async () => {
    const mockFetchOk = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          levels: [{ position: 0, items: ['step-1'] }],
          steps: {
            'step-1': {
              title: 'Clair de Lune',
              authors: 'Claude Debussy',
              titreAlbum: 'Suite bergamasque',
              start: 1700000000,
            },
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    const registryOk = new ProviderRegistry({ offlineMode: true, fetchImpl: mockFetchOk });
    const fmStations = await registryOk.getStations({ providerId: 'francemusique' });
    const targetFm = fmStations[0];
    expect(targetFm).toBeDefined();

    const nowPlaying = await registryOk.getNowPlaying(targetFm!.id);
    expect(nowPlaying).not.toBeNull();
    expect(nowPlaying?.providerId).toBe('francemusique');
    expect(nowPlaying?.title).toBe('Clair de Lune');
    expect(nowPlaying?.artist).toBe('Claude Debussy');

    // Failure returns null so desktop proxy ICY metadata can take over cleanly
    const mockFetchFail = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 503 }));
    const registryFail = new ProviderRegistry({ offlineMode: true, fetchImpl: mockFetchFail });
    const fallbackNow = await registryFail.getNowPlaying(targetFm!.id);
    expect(fallbackNow).toBeNull();
  });
});
