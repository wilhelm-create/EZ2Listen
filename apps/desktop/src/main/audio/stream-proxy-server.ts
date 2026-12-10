import { randomBytes } from 'node:crypto';
import { EventEmitter } from 'node:events';
import * as fs from 'node:fs';
import * as http from 'node:http';
import * as https from 'node:https';
import type { AddressInfo } from 'node:net';
import * as path from 'node:path';
import {
  buildCanonicalTrackKey,
  parseStreamTitle,
  type AdDetectionResult,
  type AdShieldMode,
  type AudioCodec,
  type NowPlayingTrack,
  type RecordingResult,
  type Station,
  type StreamEndpoint,
  type StreamTelemetry,
} from '@ez2listen/core';
import { AdShieldEngine } from './ad-shield';
import { IcyDemuxer, type IcyMetadataEvent } from './icy-demuxer';
import {
  getDefaultRecordingsDir,
  RingBufferRecorder,
} from './ring-buffer-recorder';
import type { ObsNowPlayingPayload } from '../os/share-obs-bridge';

export interface ResolvedOfflineMedia {
  filePath: string;
  mimeType: string;
}

export type OfflineMediaResolver = (
  packId: string,
  fileName: string
) => ResolvedOfflineMedia | null;

export interface StreamProxyServerOptions {
  recordingsDir?: string;
  adShieldMode?: AdShieldMode;
  maxDvrSeconds?: number;
  maxDvrBytes?: number;
  preRollSeconds?: number;
  /**
   * For automated tests against local mock HTTP servers on 127.0.0.1.
   * Defaults to false for `/hls-proxy` & `/hls-segment` SSRF protection.
   */
  allowLoopbackHls?: boolean;
  fetchImpl?: typeof fetch;
  resolveOfflineMediaFile?: OfflineMediaResolver;
  obsDir?: string;
  getObsNowPlaying?: () => Promise<ObsNowPlayingPayload | null> | ObsNowPlayingPayload | null;
}

const CORS_HEADERS: Readonly<Record<string, string>> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Expose-Headers': '*',
  'Access-Control-Allow-Headers': 'Range, Content-Type, Accept, Origin',
};

function parseRawStreamTitle(raw: string): { artist: string; title: string } {
  const parsed = parseStreamTitle(raw);
  return {
    artist: parsed.artist || 'Live Radio',
    title: parsed.title || 'Live Stream',
  };
}

function buildCanonicalKey(artist: string, title: string): string {
  return buildCanonicalTrackKey(artist, title);
}

function inferCodecFromContentType(contentType: string | undefined, fallback?: AudioCodec): AudioCodec {
  const lower = (contentType ?? '').toLowerCase();
  if (lower.includes('flac')) return 'FLAC';
  if (lower.includes('aac') || lower.includes('mp4')) return 'AAC';
  if (lower.includes('ogg') || lower.includes('opus')) return 'OGG';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'MP3';
  return fallback ?? 'UNKNOWN';
}

function extensionForCodec(codec: AudioCodec | undefined): string {
  switch (codec) {
    case 'FLAC':
      return 'flac';
    case 'AAC':
      return 'aac';
    case 'OGG':
      return 'ogg';
    case 'MP3':
    default:
      return 'mp3';
  }
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }

  if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) {
    return true;
  }

  return false;
}

export function isValidUpstreamHttpUrl(rawUrl: string, allowLoopback: boolean): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (!allowLoopback && isPrivateOrLoopbackHost(parsed.hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function rewritePlaylistUrlsToProxy(
  playlistText: string,
  port: number,
): string {
  const lines = playlistText.split(/\r?\n/);
  const rewritten: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    if (line.startsWith('#')) {
      if (line.includes('URI="')) {
        rewritten.push(
          line.replace(/URI="([^"]+)"/i, (_m: string, uri: string) => {
            const route = uri.toLowerCase().includes('.m3u8') ? 'hls-proxy' : 'hls-segment';
            return `URI="http://127.0.0.1:${port}/${route}?url=${encodeURIComponent(uri)}"`;
          }),
        );
      } else {
        rewritten.push(line);
      }
      continue;
    }

    const isNestedPlaylist = /\.m3u8(\?|$)/i.test(line);
    const route = isNestedPlaylist ? 'hls-proxy' : 'hls-segment';
    rewritten.push(`http://127.0.0.1:${port}/${route}?url=${encodeURIComponent(line)}`);
  }

  return rewritten.join('\n');
}

function openNodeHttpStream(
  targetUrl: string,
  headers: Record<string, string>,
  signal: AbortSignal,
  maxRedirects = 5,
): Promise<{ response: http.IncomingMessage; finalUrl: string; destroy: () => void }> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Upstream request aborted'));
      return;
    }

    let currentRedirects = 0;

    const attempt = (urlString: string): void => {
      let parsed: URL;
      try {
        parsed = new URL(urlString);
      } catch {
        reject(new Error(`Invalid upstream URL: ${urlString}`));
        return;
      }

      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        reject(new Error(`Unsupported protocol: ${parsed.protocol}`));
        return;
      }

      const transport = parsed.protocol === 'https:' ? https : http;
      const req = transport.request(
        parsed,
        {
          method: 'GET',
          headers,
        },
        (res) => {
          req.removeListener('timeout', onReqTimeout);
          const status = res.statusCode ?? 0;
          const location = res.headers.location;
          if (
            status >= 300 &&
            status < 400 &&
            location &&
            currentRedirects < maxRedirects
          ) {
            currentRedirects += 1;
            res.resume();
            const nextUrl = new URL(location, parsed).toString();
            attempt(nextUrl);
            return;
          }

          if (status < 200 || status >= 300) {
            res.resume();
            reject(new Error(`Upstream responded with HTTP ${status}`));
            return;
          }

          const cleanup = (): void => {
            if (!res.destroyed) {
              res.destroy();
            }
            if (!req.destroyed) {
              req.destroy();
            }
          };

          const onAbort = (): void => {
            cleanup();
          };
          signal.addEventListener('abort', onAbort, { once: true });
          res.once('close', () => {
            signal.removeEventListener('abort', onAbort);
          });

          resolve({
            response: res,
            finalUrl: urlString,
            destroy: cleanup,
          });
        },
      );

      const onReqTimeout = (): void => {
        req.destroy(new Error('Upstream request timeout'));
      };
      req.setTimeout(15_000, onReqTimeout);

      const onAbortBeforeResponse = (): void => {
        req.removeListener('timeout', onReqTimeout);
        req.destroy(new Error('Upstream request aborted'));
      };
      signal.addEventListener('abort', onAbortBeforeResponse, { once: true });

      req.once('response', () => {
        signal.removeEventListener('abort', onAbortBeforeResponse);
      });

      req.once('error', (err) => {
        signal.removeEventListener('abort', onAbortBeforeResponse);
        req.removeListener('timeout', onReqTimeout);
        reject(err);
      });

      req.end();
    };

    attempt(targetUrl);
  });
}

/**
 * Localhost-only HTTP stream proxy (`127.0.0.1:0`) with:
 * - Unconditional CORS `*` headers for Web Audio API 10-band EQ + AnalyserNode
 * - Live ICY demuxing (`IcyDemuxer`) + metadata emission
 * - 4-layer `AdShieldEngine` (metadata, HLS SCTE-35/CUE-OUT strip, URL/silence, manual skip)
 * - 5-min DVR ring buffer & 30s pre-roll live recording (`RingBufferRecorder`)
 * - Strict AbortController cleanup for zero leaked sockets
 */
export class StreamProxyServer extends EventEmitter {
  private readonly adShield: AdShieldEngine;
  private readonly ringBuffer: RingBufferRecorder;
  private readonly recordingsDir: string;
  private readonly allowLoopbackHls: boolean;
  private readonly fetchImpl: typeof fetch;
  private resolveOfflineMediaFile?: OfflineMediaResolver;
  private readonly obsDir?: string;
  private readonly getObsNowPlaying?: () => Promise<ObsNowPlayingPayload | null> | ObsNowPlayingPayload | null;

  private server: http.Server | null = null;
  private port = 0;

  private activeStation: Station | null = null;
  private activeEndpoint: StreamEndpoint | null = null;
  private activeToken: string | null = null;
  private activeContentType = 'audio/mpeg';
  private latestTrack: NowPlayingTrack | null = null;
  private activeAbortController: AbortController | null = null;
  private activeCleanupFns = new Set<() => void>();

  private telemetry: StreamTelemetry = {
    status: 'idle',
    dvrBufferedSeconds: 0,
    isLiveEdge: true,
    isRecording: false,
    adShieldActive: false,
    blockedAdsCount: 0,
  };

  constructor(options: StreamProxyServerOptions = {}) {
    super();
    this.recordingsDir = options.recordingsDir ?? getDefaultRecordingsDir();
    this.allowLoopbackHls = options.allowLoopbackHls ?? false;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.resolveOfflineMediaFile = options.resolveOfflineMediaFile;
    this.obsDir = options.obsDir;
    this.getObsNowPlaying = options.getObsNowPlaying;

    this.adShield = new AdShieldEngine({
      mode: options.adShieldMode ?? 'music_bridge',
    });
    this.ringBuffer = new RingBufferRecorder({
      maxDurationSeconds: options.maxDvrSeconds ?? 300,
      maxBytes: options.maxDvrBytes ?? 64 * 1024 * 1024,
      preRollSeconds: options.preRollSeconds ?? 30,
    });

    this.adShield.on('state-change', (result: AdDetectionResult) => {
      this.telemetry = {
        ...this.telemetry,
        adShieldActive: result.isAd,
        adShieldReason: result.isAd ? result.reason : undefined,
        blockedAdsCount: this.adShield.getBlockedAdsCount(),
      };
      this.emit('ad-shield', result);
      this.emitTelemetry();
    });
  }

  public async start(): Promise<number> {
    if (this.server && this.port > 0) {
      return this.port;
    }

    const server = http.createServer((req, res) => {
      void this.handleRequest(req, res);
    });

    await new Promise<void>((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', () => {
        server.removeListener('error', reject);
        resolve();
      });
    });

    const address = server.address() as AddressInfo | null;
    if (!address || typeof address.port !== 'number') {
      server.close();
      throw new Error('Failed to resolve bound StreamProxyServer port');
    }

    this.server = server;
    this.port = address.port;
    return this.port;
  }

  public async stop(): Promise<void> {
    this.stopStream();
    if (this.ringBuffer.isRecording()) {
      try {
        await this.ringBuffer.stopRecording();
      } catch {
        // Ignore flush errors on shutdown
      }
    }

    const server = this.server;
    this.server = null;
    this.port = 0;

    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  }

  public getPort(): number {
    return this.port;
  }

  public getRecordingsDir(): string {
    return this.recordingsDir;
  }

  public setAdShieldMode(mode: AdShieldMode): void {
    this.adShield.setMode(mode);
  }

  public setOfflineMediaResolver(resolver: OfflineMediaResolver | undefined): void {
    this.resolveOfflineMediaFile = resolver;
  }

  public getOfflineMediaUrl(packId: string, fileName: string): string | null {
    if (!this.server || this.port <= 0) {
      return null;
    }
    if (this.resolveOfflineMediaFile && !this.resolveOfflineMediaFile(packId, fileName)) {
      return null;
    }
    return `http://127.0.0.1:${this.port}/offline-media/${encodeURIComponent(packId)}/${encodeURIComponent(fileName)}`;
  }

  public getTelemetry(): StreamTelemetry {
    return {
      ...this.telemetry,
      dvrBufferedSeconds: this.ringBuffer.getBufferedSeconds(),
      isRecording: this.ringBuffer.isRecording(),
      blockedAdsCount: this.adShield.getBlockedAdsCount(),
    };
  }

  public async startStream(station: Station, endpointIndex = 0): Promise<StreamTelemetry> {
    if (!this.server || this.port === 0) {
      await this.start();
    }

    this.abortActiveUpstream();
    this.ringBuffer.clear();
    this.adShield.resetStreamState();
    this.adShield.setStationAdPolicy(station.adFreeTier);

    const endpoint = station.streams[endpointIndex] ?? station.streams[0];
    if (!endpoint) {
      this.activeStation = station;
      this.activeEndpoint = null;
      this.activeToken = null;
      this.telemetry = {
        status: 'error',
        dvrBufferedSeconds: 0,
        isLiveEdge: true,
        isRecording: this.ringBuffer.isRecording(),
        adShieldActive: false,
        blockedAdsCount: this.adShield.getBlockedAdsCount(),
        errorMessage: `Station "${station.name}" has no playable streams`,
      };
      this.emitTelemetry();
      return this.getTelemetry();
    }

    this.activeStation = station;
    this.activeEndpoint = endpoint;
    this.activeToken = randomBytes(12).toString('hex');
    this.latestTrack = null;

    if (endpoint.protocol === 'procedural') {
      this.telemetry = {
        activeEndpoint: endpoint,
        status: 'playing',
        codec: endpoint.codec,
        bitrateKbps: endpoint.bitrateKbps,
        dvrBufferedSeconds: 0,
        isLiveEdge: true,
        isRecording: this.ringBuffer.isRecording(),
        adShieldActive: false,
        blockedAdsCount: this.adShield.getBlockedAdsCount(),
      };
      this.emitTelemetry();
      return this.getTelemetry();
    }

    if (endpoint.protocol === 'hls') {
      const hlsProxyBaseUrl = `http://127.0.0.1:${this.port}/hls-proxy?url=${encodeURIComponent(endpoint.url)}`;
      this.telemetry = {
        activeEndpoint: endpoint,
        localProxyUrl: hlsProxyBaseUrl,
        hlsProxyBaseUrl,
        status: 'connecting',
        codec: endpoint.codec,
        bitrateKbps: endpoint.bitrateKbps,
        dvrBufferedSeconds: 0,
        isLiveEdge: true,
        isRecording: this.ringBuffer.isRecording(),
        adShieldActive: false,
        blockedAdsCount: this.adShield.getBlockedAdsCount(),
      };
      this.emitTelemetry();
      return this.getTelemetry();
    }

    const localProxyUrl = `http://127.0.0.1:${this.port}/stream?token=${this.activeToken}`;
    this.telemetry = {
      activeEndpoint: endpoint,
      localProxyUrl,
      status: 'connecting',
      codec: endpoint.codec,
      bitrateKbps: endpoint.bitrateKbps,
      dvrBufferedSeconds: 0,
      isLiveEdge: true,
      isRecording: this.ringBuffer.isRecording(),
      adShieldActive: false,
      blockedAdsCount: this.adShield.getBlockedAdsCount(),
    };
    this.emitTelemetry();
    return this.getTelemetry();
  }

  public stopStream(): void {
    this.abortActiveUpstream();
    this.activeStation = null;
    this.activeEndpoint = null;
    this.activeToken = null;
    this.latestTrack = null;
    this.adShield.resetStreamState();
    this.telemetry = {
      status: 'idle',
      dvrBufferedSeconds: this.ringBuffer.getBufferedSeconds(),
      isLiveEdge: true,
      isRecording: this.ringBuffer.isRecording(),
      adShieldActive: false,
      blockedAdsCount: this.adShield.getBlockedAdsCount(),
    };
    this.emitTelemetry();
  }

  public triggerManualAdSkip(): AdDetectionResult {
    return this.adShield.triggerManualSkip();
  }

  public startRecording(recordingsDir?: string): { started: boolean; filePath?: string } {
    const stationName = this.activeStation?.name ?? 'EZ2Listen';
    const ext = extensionForCodec(this.telemetry.codec ?? this.activeEndpoint?.codec);
    const result = this.ringBuffer.startRecording(
      stationName,
      recordingsDir ?? this.recordingsDir,
      ext,
    );
    this.telemetry = {
      ...this.telemetry,
      isRecording: this.ringBuffer.isRecording(),
    };
    this.emitTelemetry();
    return result;
  }

  public async stopRecording(): Promise<RecordingResult | null> {
    const result = await this.ringBuffer.stopRecording();
    this.telemetry = {
      ...this.telemetry,
      isRecording: false,
    };
    this.emitTelemetry();
    return result;
  }

  private abortActiveUpstream(): void {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    for (const cleanup of this.activeCleanupFns) {
      try {
        cleanup();
      } catch {
        // Ignore cleanup errors
      }
    }
    this.activeCleanupFns.clear();
  }

  private emitTelemetry(): void {
    this.emit('telemetry', this.getTelemetry());
  }

  private writeCorsJson(
    res: http.ServerResponse,
    statusCode: number,
    payload: Record<string, unknown>,
  ): void {
    if (res.headersSent) {
      return;
    }
    res.writeHead(statusCode, {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(payload));
  }

  private async handleRequest(
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ): Promise<void> {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS_HEADERS);
      res.end();
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      this.writeCorsJson(res, 405, { error: 'Method Not Allowed' });
      return;
    }

    const requestUrl = new URL(req.url ?? '/', `http://127.0.0.1:${this.port || 80}`);

    if (requestUrl.pathname.startsWith('/offline-media/')) {
      await this.handleOfflineMedia(req, res, requestUrl);
      return;
    }

    switch (requestUrl.pathname) {
      case '/health':
        this.writeCorsJson(res, 200, { ok: true, port: this.port });
        return;
      case '/stream':
        await this.handleAudioStream(req, res, requestUrl);
        return;
      case '/hls-proxy':
        await this.handleHlsProxy(req, res, requestUrl);
        return;
      case '/hls-segment':
        await this.handleHlsSegment(req, res, requestUrl);
        return;
      case '/dvr':
        this.handleDvrStream(res, requestUrl);
        return;
      case '/obs-now-playing':
        await this.handleObsNowPlaying(req, res);
        return;
      case '/obs-overlay':
        this.handleObsOverlay(req, res, requestUrl);
        return;
      default:
        this.writeCorsJson(res, 404, { error: 'Not Found' });
    }
  }

  private async handleAudioStream(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    requestUrl: URL,
  ): Promise<void> {
    const token = requestUrl.searchParams.get('token');
    if (!token || token !== this.activeToken || !this.activeEndpoint || !this.activeStation) {
      this.writeCorsJson(res, 404, { error: 'No active stream for token' });
      return;
    }

    const station = this.activeStation;
    const endpoint = this.activeEndpoint;

    // Allow loopback upstream for /stream so desktop tests with local mock Icecast work cleanly
    if (!isValidUpstreamHttpUrl(endpoint.url, true)) {
      this.writeCorsJson(res, 400, { error: 'Invalid stream endpoint URL' });
      return;
    }

    this.abortActiveUpstream();
    const controller = new AbortController();
    this.activeAbortController = controller;
    let clientClosed = false;
    let activeUpstreamDestroy: (() => void) | null = null;

    const cleanupConnection = (): void => {
      clientClosed = true;
      if (!controller.signal.aborted) {
        controller.abort();
      }
      if (activeUpstreamDestroy) {
        activeUpstreamDestroy();
        activeUpstreamDestroy = null;
      }
      if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
    };
    this.activeCleanupFns.add(cleanupConnection);

    const onClientClose = (): void => {
      clientClosed = true;
      if (!controller.signal.aborted) {
        controller.abort();
      }
    };
    req.once('close', onClientClose);
    res.once('close', () => {
      onClientClose();
      this.activeCleanupFns.delete(cleanupConnection);
    });

    const UPSTREAM_RETRY_BACKOFF_MS = [500, 1500, 3000] as const;

    const waitBackoff = (ms: number): Promise<boolean> =>
      new Promise((resolve) => {
        if (controller.signal.aborted || clientClosed) {
          resolve(false);
          return;
        }
        const timer = setTimeout(() => {
          controller.signal.removeEventListener('abort', onAbort);
          resolve(!clientClosed && !controller.signal.aborted);
        }, ms);
        const onAbort = (): void => {
          clearTimeout(timer);
          resolve(false);
        };
        controller.signal.addEventListener('abort', onAbort, { once: true });
      });

    try {
      let retryIndex = 0;

      while (!clientClosed && !controller.signal.aborted && !res.writableEnded && !res.destroyed) {
        const attemptStartedAt = Date.now();
        let connection: { response: http.IncomingMessage; finalUrl: string; destroy: () => void };

        try {
          connection = await openNodeHttpStream(
            endpoint.url,
            {
              'Icy-MetaData': '1',
              'User-Agent': 'EZ2Listen/1.0 (Windows NT 10.0; Win64; x64)',
              Accept: '*/*',
            },
            controller.signal,
          );
        } catch (err: unknown) {
          if (clientClosed || controller.signal.aborted || res.writableEnded || res.destroyed) {
            break;
          }
          if (!res.headersSent) {
            throw err;
          }
          if (retryIndex >= UPSTREAM_RETRY_BACKOFF_MS.length) {
            break;
          }
          const delayMs = UPSTREAM_RETRY_BACKOFF_MS[retryIndex]!;
          retryIndex += 1;
          const shouldContinue = await waitBackoff(delayMs);
          if (!shouldContinue) {
            break;
          }
          continue;
        }

        const { response: upstreamRes, finalUrl, destroy } = connection;
        activeUpstreamDestroy = destroy;

        const onIdleTimeout = (): void => {
          upstreamRes.destroy(new Error('Upstream stream idle timeout'));
        };
        upstreamRes.setTimeout(15_000, onIdleTimeout);

        // Layer 3 URL check on final redirected URL
        this.adShield.evaluateUrl(finalUrl, station.adFreeTier);

        const rawMetaint = upstreamRes.headers['icy-metaint'];
        const metaintStr = Array.isArray(rawMetaint) ? rawMetaint[0] : rawMetaint;
        const metaint = metaintStr ? Number.parseInt(metaintStr, 10) : 0;
        const validMetaint = Number.isInteger(metaint) && metaint > 0 ? metaint : 0;

        const rawBitrate = upstreamRes.headers['icy-br'];
        const bitrateStr = Array.isArray(rawBitrate) ? rawBitrate[0] : rawBitrate;
        const parsedBitrate = bitrateStr ? Number.parseInt(bitrateStr, 10) : undefined;
        const bitrateKbps =
          parsedBitrate !== undefined && Number.isFinite(parsedBitrate) && parsedBitrate > 0
            ? parsedBitrate
            : endpoint.bitrateKbps;

        const rawContentType = upstreamRes.headers['content-type'];
        const contentType =
          (Array.isArray(rawContentType) ? rawContentType[0] : rawContentType) || 'audio/mpeg';
        this.activeContentType = contentType;
        const codec = inferCodecFromContentType(contentType, endpoint.codec);

        this.telemetry = {
          ...this.telemetry,
          status: 'playing',
          bitrateKbps,
          codec,
          isLiveEdge: true,
          errorMessage: undefined,
        };
        this.emitTelemetry();

        if (!res.headersSent) {
          res.writeHead(200, {
            ...CORS_HEADERS,
            'Content-Type': contentType,
            'Cache-Control': 'no-store, no-cache',
            'X-EZ2Listen-Station': encodeURIComponent(station.id),
          });
        }

        if (req.method === 'HEAD') {
          upstreamRes.removeListener('timeout', onIdleTimeout);
          destroy();
          activeUpstreamDestroy = null;
          res.end();
          return;
        }

        const handleAudioChunk = (chunk: Buffer): void => {
          if (controller.signal.aborted || clientClosed || res.destroyed || res.writableEnded) {
            return;
          }
          this.ringBuffer.pushChunk(chunk);
          res.write(chunk);
        };

        const isCleanHttpEnd = (): boolean => {
          const hasContentLength = upstreamRes.headers['content-length'] !== undefined;
          const transferEncoding = upstreamRes.headers['transfer-encoding'];
          const transferStr = Array.isArray(transferEncoding)
            ? transferEncoding.join(',')
            : (transferEncoding ?? '');
          const isChunked = transferStr.toLowerCase().includes('chunked');
          return (hasContentLength || isChunked) && upstreamRes.complete;
        };

        const outcome = await new Promise<'clean_end' | 'unexpected_drop'>((resolveOutcome) => {
          let settled = false;
          let demuxer: IcyDemuxer | null = null;

          const finishAttempt = (result: 'clean_end' | 'unexpected_drop'): void => {
            if (settled) {
              return;
            }
            settled = true;
            controller.signal.removeEventListener('abort', onAbortSignal);
            upstreamRes.removeListener('timeout', onIdleTimeout);
            if (demuxer && !demuxer.destroyed) {
              demuxer.destroy();
            }
            activeUpstreamDestroy = null;
            resolveOutcome(result);
          };

          const onAbortSignal = (): void => {
            destroy();
            finishAttempt('clean_end');
          };
          controller.signal.addEventListener('abort', onAbortSignal, { once: true });

          if (validMetaint > 0) {
            demuxer = new IcyDemuxer({ metaint: validMetaint });

            demuxer.on('metadata', (event: IcyMetadataEvent) => {
              this.handleIcyMetadata(station, event.rawTitle);
            });

            demuxer.on('data', (chunk: Buffer) => {
              handleAudioChunk(chunk);
            });

            demuxer.on('end', () => {
              finishAttempt(isCleanHttpEnd() ? 'clean_end' : 'unexpected_drop');
            });

            demuxer.on('error', () => {
              destroy();
              finishAttempt('unexpected_drop');
            });

            upstreamRes.on('error', () => {
              destroy();
              finishAttempt('unexpected_drop');
            });

            upstreamRes.on('aborted', () => {
              destroy();
              finishAttempt('unexpected_drop');
            });

            upstreamRes.pipe(demuxer);
          } else {
            upstreamRes.on('data', (chunk: Buffer) => {
              handleAudioChunk(chunk);
            });
            upstreamRes.on('end', () => {
              finishAttempt(isCleanHttpEnd() ? 'clean_end' : 'unexpected_drop');
            });
            upstreamRes.on('error', () => {
              destroy();
              finishAttempt('unexpected_drop');
            });
            upstreamRes.on('aborted', () => {
              destroy();
              finishAttempt('unexpected_drop');
            });
          }
        });

        if (
          outcome === 'clean_end' ||
          clientClosed ||
          controller.signal.aborted ||
          res.writableEnded ||
          res.destroyed
        ) {
          break;
        }

        if (Date.now() - attemptStartedAt >= 30_000) {
          retryIndex = 0;
        }

        if (retryIndex >= UPSTREAM_RETRY_BACKOFF_MS.length) {
          break;
        }

        this.telemetry = {
          ...this.telemetry,
          status: 'connecting',
        };
        this.emitTelemetry();

        const delayMs = UPSTREAM_RETRY_BACKOFF_MS[retryIndex]!;
        retryIndex += 1;
        const shouldContinue = await waitBackoff(delayMs);
        if (!shouldContinue) {
          break;
        }
      }

      if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
    } catch (err: unknown) {
      if (controller.signal.aborted || clientClosed) {
        if (!res.writableEnded && !res.destroyed) {
          res.end();
        }
        return;
      }

      const message = err instanceof Error ? err.message : 'Upstream stream connection failed';
      this.telemetry = {
        ...this.telemetry,
        status: 'error',
        errorMessage: message,
      };
      this.emitTelemetry();
      this.writeCorsJson(res, 502, { error: message });
    } finally {
      this.activeCleanupFns.delete(cleanupConnection);
    }
  }

  private handleIcyMetadata(station: Station, rawTitle: string): void {
    const adResult = this.adShield.evaluateMetadata(rawTitle, station.name, station.adFreeTier);
    const { artist, title } = parseRawStreamTitle(rawTitle);

    const track: NowPlayingTrack = {
      canonicalKey: buildCanonicalKey(artist, title),
      title,
      artist,
      rawStreamTitle: rawTitle,
      stationId: station.id,
      stationName: station.name,
      providerId: station.providerId,
      startedAtIso: new Date().toISOString(),
    };
    this.latestTrack = track;

    if (!adResult.isAd) {
      this.emit('metadata', track);
    } else {
      // Emit track metadata even during ad detection so listeners can inspect raw stream title
      this.emit('metadata', track);
    }
  }

  private async handleHlsProxy(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    requestUrl: URL,
  ): Promise<void> {
    const targetUrl = requestUrl.searchParams.get('url');
    if (!targetUrl || !isValidUpstreamHttpUrl(targetUrl, this.allowLoopbackHls)) {
      this.writeCorsJson(res, 400, { error: 'Invalid or disallowed HLS playlist URL' });
      return;
    }

    const controller = new AbortController();
    let clientAborted = false;
    const onClientClose = (): void => {
      clientAborted = true;
      controller.abort();
    };
    req.once('close', onClientClose);
    const timeoutSignal = AbortSignal.timeout(10_000);
    const onTimeout = (): void => {
      controller.abort(timeoutSignal.reason ?? new Error('HLS playlist request timed out'));
    };
    const fetchSignal =
      typeof AbortSignal.any === 'function'
        ? AbortSignal.any([controller.signal, timeoutSignal])
        : controller.signal;
    if (typeof AbortSignal.any !== 'function') {
      timeoutSignal.addEventListener('abort', onTimeout, { once: true });
    }

    try {
      const upstream = await this.fetchImpl(targetUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'EZ2Listen/1.0',
          Accept: 'application/vnd.apple.mpegurl, application/x-mpegURL, */*',
        },
        signal: fetchSignal,
      });

      if (!upstream.ok) {
        this.writeCorsJson(res, 502, { error: `HLS upstream returned ${upstream.status}` });
        return;
      }

      const rawPlaylist = await upstream.text();
      const baseUrl = upstream.url || targetUrl;
      const evaluated = this.adShield.evaluateHlsPlaylist(
        rawPlaylist,
        baseUrl,
        this.activeStation?.adFreeTier,
      );
      const rewritten = rewritePlaylistUrlsToProxy(evaluated.cleanedPlaylist, this.port);

      if (this.telemetry.status === 'connecting') {
        this.telemetry = {
          ...this.telemetry,
          status: 'playing',
          errorMessage: undefined,
        };
        this.emitTelemetry();
      }

      res.writeHead(200, {
        ...CORS_HEADERS,
        'Content-Type': 'application/vnd.apple.mpegurl; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-EZ2Listen-Stripped-Segments': String(evaluated.strippedSegments),
      });
      res.end(req.method === 'HEAD' ? undefined : rewritten);
    } catch (err: unknown) {
      if (clientAborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to fetch HLS playlist';
      this.writeCorsJson(res, 502, { error: message });
    } finally {
      req.removeListener('close', onClientClose);
      timeoutSignal.removeEventListener('abort', onTimeout);
    }
  }

  private async handleHlsSegment(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    requestUrl: URL,
  ): Promise<void> {
    const targetUrl = requestUrl.searchParams.get('url');
    if (!targetUrl || !isValidUpstreamHttpUrl(targetUrl, this.allowLoopbackHls)) {
      this.writeCorsJson(res, 400, { error: 'Invalid or disallowed HLS segment URL' });
      return;
    }

    const controller = new AbortController();
    let clientAborted = false;
    const onClientClose = (): void => {
      clientAborted = true;
      controller.abort();
    };
    req.once('close', onClientClose);
    const timeoutSignal = AbortSignal.timeout(10_000);
    const onTimeout = (): void => {
      controller.abort(timeoutSignal.reason ?? new Error('HLS segment request timed out'));
    };
    const fetchSignal =
      typeof AbortSignal.any === 'function'
        ? AbortSignal.any([controller.signal, timeoutSignal])
        : controller.signal;
    if (typeof AbortSignal.any !== 'function') {
      timeoutSignal.addEventListener('abort', onTimeout, { once: true });
    }

    try {
      const upstream = await this.fetchImpl(targetUrl, {
        method: 'GET',
        headers: { 'User-Agent': 'EZ2Listen/1.0' },
        signal: fetchSignal,
      });

      if (!upstream.ok) {
        this.writeCorsJson(res, 502, { error: `Segment upstream returned ${upstream.status}` });
        return;
      }

      const arrayBuffer = await upstream.arrayBuffer();
      const segmentBuffer = Buffer.from(arrayBuffer);
      this.ringBuffer.pushChunk(segmentBuffer);

      const contentType = upstream.headers.get('content-type') || 'video/mp2t';
      res.writeHead(200, {
        ...CORS_HEADERS,
        'Content-Type': contentType,
        'Content-Length': String(segmentBuffer.length),
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : segmentBuffer);
    } catch (err: unknown) {
      if (clientAborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      const message = err instanceof Error ? err.message : 'Failed to fetch HLS segment';
      this.writeCorsJson(res, 502, { error: message });
    } finally {
      req.removeListener('close', onClientClose);
      timeoutSignal.removeEventListener('abort', onTimeout);
    }
  }

  private handleDvrStream(res: http.ServerResponse, requestUrl: URL): void {
    const rawOffset = requestUrl.searchParams.get('offset') ?? '30';
    const parsedOffset = Number.parseFloat(rawOffset);
    const offsetSeconds = Number.isFinite(parsedOffset)
      ? Math.max(0, Math.min(300, parsedOffset))
      : 30;

    const chunks = this.ringBuffer.getDvrSlice(offsetSeconds);
    if (chunks.length === 0) {
      this.writeCorsJson(res, 404, { error: 'DVR buffer is empty' });
      return;
    }

    const combined = Buffer.concat(chunks);
    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': this.activeContentType || 'audio/mpeg',
      'Content-Length': String(combined.length),
      'Cache-Control': 'no-store',
      'X-EZ2Listen-Dvr-Offset': String(offsetSeconds),
    });
    res.end(combined);
  }

  private async handleOfflineMedia(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    requestUrl: URL
  ): Promise<void> {
    if (!this.resolveOfflineMediaFile) {
      this.writeCorsJson(res, 404, { error: 'Offline media service unavailable' });
      return;
    }

    const remainder = requestUrl.pathname.slice('/offline-media/'.length);
    const segments = remainder.split('/');
    if (segments.length !== 2 || !segments[0] || !segments[1]) {
      this.writeCorsJson(res, 400, { error: 'Invalid offline media path' });
      return;
    }

    let packId: string;
    let fileName: string;
    try {
      packId = decodeURIComponent(segments[0]);
      fileName = decodeURIComponent(segments[1]);
    } catch {
      this.writeCorsJson(res, 400, { error: 'Malformed offline media encoding' });
      return;
    }

    const resolved = this.resolveOfflineMediaFile(packId, fileName);
    if (!resolved) {
      this.writeCorsJson(res, 404, { error: 'Offline media file not found' });
      return;
    }

    let stat: fs.Stats;
    try {
      stat = await fs.promises.stat(resolved.filePath);
      if (!stat.isFile()) {
        this.writeCorsJson(res, 404, { error: 'Offline media file not found' });
        return;
      }
    } catch {
      this.writeCorsJson(res, 404, { error: 'Offline media file not found' });
      return;
    }

    const totalSize = stat.size;
    const rawRange = req.headers.range;

    if (rawRange !== undefined) {
      const parsed = parseByteRangeHeader(rawRange, totalSize);
      if (!parsed) {
        res.writeHead(416, {
          ...CORS_HEADERS,
          'Content-Range': `bytes */${totalSize}`,
          'Accept-Ranges': 'bytes',
        });
        res.end();
        return;
      }

      const { start, end } = parsed;
      const chunkLength = end - start + 1;
      res.writeHead(206, {
        ...CORS_HEADERS,
        'Content-Type': resolved.mimeType,
        'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Content-Length': String(chunkLength),
        'Cache-Control': 'no-store',
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }

      this.streamFileRange(req, res, resolved.filePath, start, end);
      return;
    }

    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': resolved.mimeType,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(totalSize),
      'Cache-Control': 'no-store',
    });

    if (req.method === 'HEAD' || totalSize === 0) {
      res.end();
      return;
    }

    this.streamFileRange(req, res, resolved.filePath, 0, totalSize - 1);
  }

  private async readObsBridgePayload(): Promise<ObsNowPlayingPayload | null> {
    if (this.getObsNowPlaying) {
      try {
        const provided = await this.getObsNowPlaying();
        if (provided) {
          return provided;
        }
      } catch {
        // Fall through to disk or in-memory metadata
      }
    }

    if (this.obsDir) {
      const jsonPath = path.join(this.obsDir, 'now-playing.json');
      try {
        const raw = await fs.promises.readFile(jsonPath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<ObsNowPlayingPayload>;
        if (parsed && typeof parsed === 'object') {
          return {
            artist: typeof parsed.artist === 'string' ? parsed.artist : '',
            title: typeof parsed.title === 'string' ? parsed.title : '',
            album: typeof parsed.album === 'string' ? parsed.album : null,
            stationId: typeof parsed.stationId === 'string' ? parsed.stationId : null,
            stationName: typeof parsed.stationName === 'string' ? parsed.stationName : null,
            artworkUrl: typeof parsed.artworkUrl === 'string' ? parsed.artworkUrl : null,
            startedAtIso: typeof parsed.startedAtIso === 'string' ? parsed.startedAtIso : null,
            updatedAtIso:
              typeof parsed.updatedAtIso === 'string'
                ? parsed.updatedAtIso
                : new Date().toISOString(),
          };
        }
      } catch {
        // File may not exist before first track
      }
    }

    return null;
  }

  private async handleObsNowPlaying(
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ): Promise<void> {
    const bridgePayload = await this.readObsBridgePayload();

    let payload: ObsNowPlayingPayload;
    if (bridgePayload && (bridgePayload.title.trim() || bridgePayload.stationName)) {
      payload = bridgePayload;
    } else if (this.latestTrack) {
      payload = {
        artist: this.latestTrack.artist,
        title: this.latestTrack.title,
        album: this.latestTrack.album ?? null,
        stationId: this.latestTrack.stationId,
        stationName: this.latestTrack.stationName,
        artworkUrl: this.latestTrack.artworkUrl ?? this.activeStation?.artworkUrl ?? null,
        startedAtIso: this.latestTrack.startedAtIso,
        updatedAtIso: new Date().toISOString(),
      };
    } else if (this.activeStation) {
      payload = {
        artist: this.activeStation.brandName ?? '',
        title: this.activeStation.name,
        album: null,
        stationId: this.activeStation.id,
        stationName: this.activeStation.name,
        artworkUrl: this.activeStation.artworkUrl ?? null,
        startedAtIso: null,
        updatedAtIso: new Date().toISOString(),
      };
    } else {
      payload = bridgePayload ?? {
        artist: '',
        title: '',
        album: null,
        stationId: null,
        stationName: null,
        artworkUrl: null,
        startedAtIso: null,
        updatedAtIso: new Date().toISOString(),
      };
    }

    const body = JSON.stringify({
      ...payload,
      status: this.telemetry.status,
      adShieldActive: this.telemetry.adShieldActive,
      isLobbySafe: Boolean(this.activeStation?.lobbySafe),
    });

    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  private handleObsOverlay(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    requestUrl: URL,
  ): void {
    const showBadge = requestUrl.searchParams.get('badge') !== '0';
    const theme = requestUrl.searchParams.get('theme') === 'light' ? 'light' : 'dark';
    const html = buildObsOverlayHtml({ showBadge, theme });

    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : html);
  }

  private streamFileRange(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    filePath: string,
    start: number,
    end: number
  ): void {
    const stream = fs.createReadStream(filePath, { start, end });
    const destroyStream = (): void => {
      if (!stream.destroyed) {
        stream.destroy();
      }
    };
    req.once('close', destroyStream);
    res.once('close', destroyStream);
    stream.once('error', () => {
      if (!res.headersSent) {
        this.writeCorsJson(res, 500, { error: 'Failed to stream offline media' });
      } else if (!res.destroyed && !res.writableEnded) {
        res.destroy();
      }
    });
    stream.pipe(res);
  }
}

function parseByteRangeHeader(
  rawRange: string,
  totalSize: number
): { start: number; end: number } | null {
  if (totalSize <= 0) {
    return null;
  }
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rawRange.trim());
  if (!match) {
    return null;
  }
  const rawStart = match[1] ?? '';
  const rawEnd = match[2] ?? '';
  if (rawStart === '' && rawEnd === '') {
    return null;
  }

  if (rawStart === '') {
    const suffixLength = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return null;
    }
    const start = Math.max(0, totalSize - suffixLength);
    return { start, end: totalSize - 1 };
  }

  const start = Number.parseInt(rawStart, 10);
  if (!Number.isFinite(start) || start < 0 || start >= totalSize) {
    return null;
  }

  if (rawEnd === '') {
    return { start, end: totalSize - 1 };
  }

  const requestedEnd = Number.parseInt(rawEnd, 10);
  if (!Number.isFinite(requestedEnd) || requestedEnd < start) {
    return null;
  }
  return { start, end: Math.min(requestedEnd, totalSize - 1) };
}

function buildObsOverlayHtml(options: { showBadge: boolean; theme: 'dark' | 'light' }): string {
  const isLight = options.theme === 'light';
  const badgeHtml = options.showBadge
    ? '<div class="ez-badge" id="ez-badge">&#9834; EZ2Listen &middot; Zero-Ad</div>'
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>EZ2Listen OBS Now Playing Overlay</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      background: transparent;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: ${isLight ? '#0f172a' : '#f8fafc'};
    }
    .ez-wrap {
      display: flex;
      align-items: center;
      padding: 12px;
    }
    .ez-glass-pill {
      display: flex;
      align-items: center;
      gap: 14px;
      max-width: 520px;
      min-width: 280px;
      padding: 12px 16px;
      border-radius: 24px;
      background: ${isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(15, 23, 42, 0.72)'};
      border: 1px solid ${isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.16)'};
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.24);
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
      transition: opacity 280ms ease, transform 280ms ease;
    }
    .ez-glass-pill.is-idle {
      opacity: 0.55;
    }
    .ez-art {
      width: 54px;
      height: 54px;
      border-radius: 14px;
      flex-shrink: 0;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #3b6df6, #818cf8);
      color: #ffffff;
      font-size: 24px;
      font-weight: 700;
      box-shadow: 0 6px 16px rgba(59, 109, 246, 0.35);
    }
    .ez-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: none;
    }
    .ez-meta {
      min-width: 0;
      flex: 1;
    }
    .ez-station {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: ${isLight ? '#3b6df6' : '#60a5fa'};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ez-title {
      margin-top: 2px;
      font-size: 16px;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ez-artist {
      margin-top: 2px;
      font-size: 13px;
      font-weight: 500;
      color: ${isLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(226, 232, 240, 0.84)'};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ez-badge {
      margin-top: 6px;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.02em;
      background: ${isLight ? 'rgba(59, 109, 246, 0.12)' : 'rgba(96, 165, 250, 0.16)'};
      color: ${isLight ? '#2b5ce6' : '#93c5fd'};
      border: 1px solid ${isLight ? 'rgba(59, 109, 246, 0.22)' : 'rgba(96, 165, 250, 0.25)'};
    }
  </style>
</head>
<body>
  <div class="ez-wrap">
    <div class="ez-glass-pill is-idle" id="ez-pill">
      <div class="ez-art" id="ez-art-box">
        <img id="ez-art-img" alt="" />
        <span id="ez-art-fallback">&#9834;</span>
      </div>
      <div class="ez-meta">
        <div class="ez-station" id="ez-station">EZ2Listen</div>
        <div class="ez-title" id="ez-title">Waiting for live stream...</div>
        <div class="ez-artist" id="ez-artist">Zero-Ad Radio &amp; Soundscapes</div>
        ${badgeHtml}
      </div>
    </div>
  </div>
  <script>
    (function () {
      var pill = document.getElementById('ez-pill');
      var stationEl = document.getElementById('ez-station');
      var titleEl = document.getElementById('ez-title');
      var artistEl = document.getElementById('ez-artist');
      var artImg = document.getElementById('ez-art-img');
      var artFallback = document.getElementById('ez-art-fallback');

      function isSafeHttpUrl(raw) {
        if (!raw || typeof raw !== 'string') return false;
        return /^https?:\\/\\//i.test(raw.trim());
      }

      function applyPayload(data) {
        if (!data || typeof data !== 'object') return;
        var title = typeof data.title === 'string' ? data.title.trim() : '';
        var artist = typeof data.artist === 'string' ? data.artist.trim() : '';
        var station = typeof data.stationName === 'string' ? data.stationName.trim() : '';

        if (!title && !station) {
          pill.classList.add('is-idle');
          stationEl.textContent = 'EZ2Listen';
          titleEl.textContent = 'Waiting for live stream...';
          artistEl.textContent = 'Zero-Ad Radio & Soundscapes';
          artImg.style.display = 'none';
          artFallback.style.display = 'inline';
          return;
        }

        pill.classList.remove('is-idle');
        stationEl.textContent = station || 'EZ2Listen Live';
        titleEl.textContent = title || station || 'Live Stream';
        artistEl.textContent = artist || (data.isLobbySafe ? 'Procedural Soundscape (PRO-Free)' : 'Zero-Ad Stream');

        if (isSafeHttpUrl(data.artworkUrl)) {
          if (artImg.getAttribute('src') !== data.artworkUrl) {
            artImg.setAttribute('src', data.artworkUrl);
          }
          artImg.style.display = 'block';
          artFallback.style.display = 'none';
        } else {
          artImg.style.display = 'none';
          artFallback.style.display = 'inline';
        }
      }

      async function poll() {
        try {
          var res = await fetch('/obs-now-playing', { cache: 'no-store' });
          if (res.ok) {
            var json = await res.json();
            applyPayload(json);
          }
        } catch (_err) {
          // Keep current overlay state if proxy is momentarily busy
        }
      }

      poll();
      setInterval(poll, 2500);
    })();
  </script>
</body>
</html>`;
}
