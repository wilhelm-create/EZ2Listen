import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NowPlayingTrack, Station } from '@ez2listen/core';
import {
  MAX_ICY_BURST_BYTES,
  fetchLiveNowPlaying,
  isSafePublicHttpsUrl,
} from '../src/lib/now-playing-fetcher';
import { GET as healthGet } from '../src/app/api/health/route';
import { GET as geoGet } from '../src/app/api/geo/route';
import { GET as stationsGet } from '../src/app/api/stations/route';
import { GET as nowPlayingGet } from '../src/app/api/now-playing/route';
import { GET as lyricsGet } from '../src/app/api/lyrics/route';
import {
  COUNTRY_OPTIONS,
  COUNTRY_REGIONS,
  countryCodeToFlag,
  detectCountryFromBrowserSignals,
  detectCountryFromHeaders,
  getCountryName,
  normalizeCountryCode,
} from '../src/lib/countries';
import { clearStationHealthCache, filterOnlineStations } from '../src/lib/station-health';
import { useWebPlayerStore } from '../src/lib/web-store';
import { WebAudioEngine, extractSoundscapeId } from '../src/lib/web-audio-engine';

function buildIcyPayload(metaint: number, streamTitle: string): Uint8Array {
  const metaString = `StreamTitle='${streamTitle}';`;
  const encoder = new TextEncoder();
  const metaBytes = encoder.encode(metaString);
  const blocks = Math.ceil(metaBytes.byteLength / 16);
  const paddedMetaLen = blocks * 16;

  const total = metaint + 1 + paddedMetaLen;
  const buf = new Uint8Array(total);
  // Fill audio frames with dummy bytes
  buf.fill(0x55, 0, metaint);
  buf[metaint] = blocks;
  buf.set(metaBytes, metaint + 1);
  return buf;
}

describe('Country utilities (countries.ts)', () => {
  it('exposes regions and ~90-110 unique country options', () => {
    expect(COUNTRY_REGIONS).toEqual([
      'Europe',
      'Americas',
      'Asia & Pacific',
      'Middle East & Africa',
    ]);
    expect(COUNTRY_OPTIONS.length).toBeGreaterThanOrEqual(90);
    expect(COUNTRY_OPTIONS.length).toBeLessThanOrEqual(110);
    const codes = new Set(COUNTRY_OPTIONS.map((c) => c.code));
    expect(codes.size).toBe(COUNTRY_OPTIONS.length);
  });

  it('normalizes valid ISO-2 codes and rejects placeholders', () => {
    expect(normalizeCountryCode(' ro ')).toBe('RO');
    expect(normalizeCountryCode('de')).toBe('DE');
    expect(normalizeCountryCode('US')).toBe('US');
    for (const invalid of [null, undefined, '', 'USA', 'R', '12', 'XX', 'xx', 'T1', 'ZZ', '00', 'A1', 'A2', 'O1']) {
      expect(normalizeCountryCode(invalid)).toBeNull();
    }
  });

  it('resolves country names and flag emojis with safe fallbacks', () => {
    expect(getCountryName('ro')).toBe('Romania');
    expect(getCountryName('DE')).toBe('Germany');
    expect(getCountryName('US')).toBe('United States');
    expect(getCountryName('XX')).toBe('Local Radio');
    expect(getCountryName(null)).toBe('Local Radio');

    expect(countryCodeToFlag('RO')).toBe('🇷🇴');
    expect(countryCodeToFlag('de')).toBe('🇩🇪');
    expect(countryCodeToFlag('XX')).toBe('🌍');
    expect(countryCodeToFlag('')).toBe('🌍');
  });

  it('detects country from geo headers, accept-language, and rejects invalid codes like XX', () => {
    expect(
      detectCountryFromHeaders(new Headers({ 'x-vercel-ip-country': 'de' })),
    ).toEqual({ countryCode: 'DE', source: 'geo-header' });

    expect(
      detectCountryFromHeaders(new Headers({ 'cf-ipcountry': 'JP' })),
    ).toEqual({ countryCode: 'JP', source: 'geo-header' });

    expect(
      detectCountryFromHeaders(
        new Headers({
          'x-vercel-ip-country': 'XX',
          'cf-ipcountry': 'T1',
          'accept-language': 'en;q=0.5, de-AT;q=0.9',
        }),
      ),
    ).toEqual({ countryCode: 'AT', source: 'accept-language' });

    expect(
      detectCountryFromHeaders(new Headers({ 'accept-language': 'hu,en;q=0.8' })),
    ).toEqual({ countryCode: 'HU', source: 'accept-language' });

    expect(
      detectCountryFromHeaders(new Headers({ 'x-vercel-ip-country': 'XX' })),
    ).toEqual({ countryCode: null, source: 'none' });
  });

  it('detects country from browser timezone and falls back to navigator languages', () => {
    const dtfSpy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
      () =>
        ({
          resolvedOptions: () => ({ timeZone: 'Europe/Berlin' }),
        }) as unknown as Intl.DateTimeFormat,
    );
    expect(detectCountryFromBrowserSignals()).toBe('DE');
    dtfSpy.mockRestore();

    const utcSpy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(
      () =>
        ({
          resolvedOptions: () => ({ timeZone: 'UTC' }),
        }) as unknown as Intl.DateTimeFormat,
    );
    const origLanguages = Object.getOwnPropertyDescriptor(navigator, 'languages');
    Object.defineProperty(navigator, 'languages', {
      configurable: true,
      value: ['en-GB', 'en'],
    });
    try {
      expect(detectCountryFromBrowserSignals()).toBe('GB');
    } finally {
      utcSpy.mockRestore();
      if (origLanguages) {
        Object.defineProperty(navigator, 'languages', origLanguages);
      }
    }
  });
});

describe('SSRF Guard (isSafePublicHttpsUrl)', () => {
  it('rejects non-HTTPS, localhost, RFC1918, link-local, metadata IPs, and IPv6 loopback', () => {
    const unsafeUrls = [
      'http://stream.radioparadise.com/flac',
      'ftp://stream.radioparadise.com/flac',
      'https://127.0.0.1/stream',
      'https://127.0.0.1:8000/live',
      'https://localhost/stream',
      'https://radio.local/stream',
      'https://metadata.google.internal/computeMetadata/v1/',
      'https://10.0.0.5/stream',
      'https://172.16.0.1/stream',
      'https://172.31.255.254/stream',
      'https://192.168.1.1/stream',
      'https://169.254.169.254/latest/meta-data/',
      'https://[::1]/stream',
      'https://[fe80::1]/stream',
      'https://user:pass@stream.radioparadise.com/flac',
      'https://2130706433/stream',
      'not-a-url',
      '',
    ];

    for (const url of unsafeUrls) {
      expect(isSafePublicHttpsUrl(url), `Expected ${url} to be rejected`).toBe(false);
    }
  });

  it('allows valid public HTTPS radio stream URLs', () => {
    const safeUrls = [
      'https://stream.radioparadise.com/flac',
      'https://ice1.somafm.com/groovesalad-128-aac',
      'https://stream.srg-ssr.ch/m/rsj/mp3_128',
      'https://stream.nightride.fm/nightride.m4a',
    ];

    for (const url of safeUrls) {
      expect(isSafePublicHttpsUrl(url), `Expected ${url} to be allowed`).toBe(true);
    }
  });
});

describe('16 KB ICY Burst Metadata Reader (fetchLiveNowPlaying)', () => {
  it('extracts StreamTitle and immediately aborts without downloading continuous stream', async () => {
    const metaint = 4096;
    const icyHeaderAndMeta = buildIcyPayload(metaint, 'Miles Davis - Blue in Green');
    let chunksPulled = 0;
    let totalBytesEmitted = 0;
    let streamCancelled = false;
    let capturedSignal: AbortSignal | undefined;
    let capturedIcyHeader: string | null = null;

    const mockFetch: typeof fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      // Enrichment iTunes Search call
      if (urlStr.includes('api.kexp.org/v2/plays')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                play_type: 'trackplay',
                artist: 'Khruangbin',
                song: 'Time (You and I)',
                album: 'Mordechai',
                release_date: '2020-06-26',
                image_uri: 'https://ia800100.us.archive.org/cover.jpg',
                airdate: '2026-04-01T12:00:00Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('itunes.apple.com')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
                previewUrl: 'https://audio-ssl.itunes.apple.com/preview.m4a',
                collectionName: 'Kind of Blue',
                releaseDate: '1959-08-17T00:00:00Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      capturedSignal = init?.signal ?? undefined;
      const headers = new Headers(init?.headers);
      capturedIcyHeader = headers.get('Icy-MetaData');

      // Simulate an infinite Icecast audio stream yielding 2048-byte chunks
      const stream = new ReadableStream<Uint8Array>({
        pull(controller) {
          chunksPulled += 1;
          const offset = (chunksPulled - 1) * 2048;
          if (offset < icyHeaderAndMeta.byteLength) {
            const end = Math.min(offset + 2048, icyHeaderAndMeta.byteLength);
            const slice = icyHeaderAndMeta.subarray(offset, end);
            totalBytesEmitted += slice.byteLength;
            controller.enqueue(slice);
          } else {
            // Continuous audio after metadata block
            const filler = new Uint8Array(2048).fill(0xaa);
            totalBytesEmitted += filler.byteLength;
            controller.enqueue(filler);
          }
        },
        cancel() {
          streamCancelled = true;
        },
      });

      return new Response(stream, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'icy-metaint': String(metaint),
        },
      });
    });

    const result = await fetchLiveNowPlaying({
      stationId: 'swiss:jazz',
      providerId: 'swiss',
      streamUrl: 'https://stream.srg-ssr.ch/m/rsj/mp3_128',
      stationName: 'Radio Swiss Jazz',
      fetchImpl: mockFetch,
    });

    expect(capturedIcyHeader).toBe('1');
    expect(result.source).toBe('icy');
    expect(result.isAdBreak).toBe(false);
    expect(result.track?.artist).toBe('Miles Davis');
    expect(result.track?.title).toBe('Blue in Green');
    expect(result.track?.artworkUrl).toContain('600x600bb');
    expect(streamCancelled).toBe(true);
    expect(capturedSignal?.aborted).toBe(true);
    expect(totalBytesEmitted).toBeLessThanOrEqual(MAX_ICY_BURST_BYTES);
  });

  it('caps reading strictly at 16384 bytes on infinite streams without icy-metaint', async () => {
    let bytesDelivered = 0;
    let cancelled = false;
    let aborted = false;

    const mockFetch: typeof fetch = vi.fn(async (_input, init) => {
      init?.signal?.addEventListener('abort', () => {
        aborted = true;
      });
      const stream = new ReadableStream<Uint8Array>({
        pull(controller) {
          const chunk = new Uint8Array(4096).fill(0x11);
          bytesDelivered += chunk.byteLength;
          controller.enqueue(chunk);
        },
        cancel() {
          cancelled = true;
        },
      });

      return new Response(stream, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      });
    });

    const result = await fetchLiveNowPlaying({
      stationId: 'custom:test',
      providerId: 'custom',
      streamUrl: 'https://example.org/live.mp3',
      fetchImpl: mockFetch,
    });

    expect(result.source).toBe('none');
    expect(result.track).toBeNull();
    expect(cancelled).toBe(true);
    expect(aborted).toBe(true);
    // Pull stops immediately upon reaching 16384 bytes (at most 4-5 pulls depending on ReadableStream queue)
    expect(bytesDelivered).toBeLessThanOrEqual(MAX_ICY_BURST_BYTES + 4096);
  });

  it('detects ad breaks from ICY metadata and returns isAdBreak: true', async () => {
    const metaint = 1024;
    const payload = buildIcyPayload(metaint, 'Commercial Break - Sponsored by Acme');

    const mockFetch: typeof fetch = vi.fn(async () => {
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(payload);
          controller.close();
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { 'icy-metaint': String(metaint) },
      });
    });

    const result = await fetchLiveNowPlaying({
      stationId: 'custom:ad-test',
      providerId: 'custom',
      streamUrl: 'https://example.org/radio.mp3',
      fetchImpl: mockFetch,
    });

    expect(result.isAdBreak).toBe(true);
    expect(result.track).toBeNull();
    expect(result.source).toBe('icy');
  });

  it('returns procedural metadata without network calls for soundscape stations', async () => {
    const mockFetch = vi.fn();
    const result = await fetchLiveNowPlaying({
      stationId: 'soundscape:brown-noise',
      providerId: 'soundscape',
      streamUrl: 'procedural://soundscape/brown-noise',
      stationName: 'Brown Noise (Dorm Sleep Shield)',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });

    expect(mockFetch).not.toHaveBeenCalled();
    expect(result.source).toBe('procedural');
    expect(result.isAdBreak).toBe(false);
    expect(result.track?.title).toBe('Brown Noise (Dorm Sleep Shield)');
  });
});

describe('Next.js API Route Handlers', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    clearStationHealthCache();
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (urlStr.includes('somafm.com/channels.json')) {
        return new Response(
          JSON.stringify({
            channels: [
              {
                id: 'groovesalad',
                title: 'Groove Salad',
                description: 'Chilled ambient/downtempo beats.',
                genre: 'ambient|chill',
                playlists: [],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('api.radioparadise.com')) {
        return new Response(
          JSON.stringify({
            artist: 'Radiohead',
            title: 'Everything In Its Right Place',
            album: 'Kid A',
            year: 2000,
            cover: 'https://img.radioparadise.com/covers/l/12345.jpg',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('api.kexp.org/v2/plays')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                play_type: 'trackplay',
                artist: 'Khruangbin',
                song: 'Time (You and I)',
                album: 'Mordechai',
                release_date: '2020-06-26',
                image_uri: 'https://ia800100.us.archive.org/cover.jpg',
                airdate: '2026-04-01T12:00:00Z',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('itunes.apple.com')) {
        if (urlStr.includes('Metallica')) {
          return new Response(
            JSON.stringify({
              results: [
                {
                  artistName: 'Metallica',
                  trackName: 'One',
                  collectionName: '...And Justice for All',
                  primaryGenreName: 'Metal',
                  artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
                  previewUrl: 'https://audio-ssl.itunes.apple.com/metallica-one.m4a',
                },
                {
                  artistName: 'Metallica',
                  trackName: 'Master of Puppets',
                  collectionName: 'Master of Puppets',
                  primaryGenreName: 'Metal',
                  artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
                  previewUrl: 'https://audio-ssl.itunes.apple.com/metallica-mop.m4a',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('Alternosfera')) {
          return new Response(
            JSON.stringify({
              results: [
                {
                  artistName: 'Alternosfera',
                  trackName: 'Ploile Nu Vin',
                  collectionName: 'Virgula',
                  primaryGenreName: 'Rock',
                  artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
                  previewUrl: 'https://audio-ssl.itunes.apple.com/alternosfera-ploile.m4a',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('Shasa')) {
          if (urlStr.includes('entity=album')) {
            return new Response(
              JSON.stringify({
                results: [
                  {
                    wrapperType: 'collection',
                    collectionId: 777,
                    artistName: 'Shasa',
                    collectionName: 'Worldwide Echoes',
                    collectionViewUrl: 'https://music.apple.com/album/worldwide-echoes/777',
                    artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/shasa/100x100bb.jpg',
                    trackCount: 9,
                    releaseDate: '2023-04-10T00:00:00Z',
                  },
                ],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(
            JSON.stringify({
              results: [
                {
                  artistName: 'Shasa',
                  trackName: 'Sunset Groove',
                  collectionName: 'Worldwide Echoes',
                  primaryGenreName: 'Worldwide',
                  artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/shasa/100x100bb.jpg',
                  previewUrl: 'https://audio-ssl.itunes.apple.com/shasa-sunset.m4a',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response(JSON.stringify({ results: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (urlStr.includes('lrclib.net')) {
        return new Response(
          JSON.stringify({
            plainLyrics: 'Yesterday I woke up sucking a lemon',
            syncedLyrics: '[00:15.00] Yesterday I woke up sucking a lemon',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('radio-browser.info')) {
        if (urlStr.includes('name=Metallica')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-metallica-bob',
                name: 'BOB! Metallica',
                url_resolved: 'https://metallica.example.org/bob.mp3',
                tags: 'metal,rock',
                countrycode: 'DE',
                codec: 'MP3',
                bitrate: 192,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('tag=metallica')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-metallica-tag-spam',
                name: 'DrGnu - 80th Rock II',
                url_resolved: 'https://metallica.example.org/80s.mp3',
                tags: 'rock,metallica,80s',
                countrycode: 'DE',
                codec: 'MP3',
                bitrate: 192,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('tag=metal') || urlStr.includes('tag=rock')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-genre-rock-1',
                name: 'Rock FM Classic & Alternative',
                url_resolved: 'https://rock.example.org/live.mp3',
                tags: 'rock,metal,alternative',
                countrycode: 'RO',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('tag=world')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-genre-world-1',
                name: 'World Grooves Live',
                url_resolved: 'https://world.example.org/live.mp3',
                tags: 'world,global,fusion',
                countrycode: 'FR',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('tango')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-tango-ba-1',
                name: 'La 2x4 Tango Buenos Aires',
                url_resolved: 'https://tango.example.org/la2x4.mp3',
                tags: 'tango,milonga,argentina',
                countrycode: 'AR',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('countrycode=DE')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-de-1live',
                name: '1LIVE',
                url_resolved: 'https://de.example.org/1live.mp3',
                tags: 'pop,rock,germany',
                countrycode: 'DE',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
              {
                stationuuid: 'rb-de-1live-dup',
                name: '  1live  ',
                url_resolved: 'https://de.example.org/1live-alt.mp3',
                tags: 'pop,germany',
                countrycode: 'DE',
                codec: 'AAC',
                bitrate: 96,
                hls: 0,
              },
              {
                stationuuid: 'rb-de-dlf',
                name: 'Deutschlandfunk',
                url_resolved: 'https://de.example.org/dlf.mp3',
                tags: 'news,culture,public',
                countrycode: 'DE',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (urlStr.includes('countrycode=RO')) {
          return new Response(
            JSON.stringify([
              {
                stationuuid: 'rb-ro-kiss',
                name: 'Kiss FM Romania',
                url_resolved: 'https://ro.example.org/kiss.mp3',
                tags: 'pop,hits,romania',
                countrycode: 'RO',
                codec: 'MP3',
                bitrate: 128,
                hls: 0,
              },
            ]),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (
        urlStr.includes('stream.radioparadise.com') ||
        urlStr.includes('somafm.com/') ||
        urlStr.includes('radiofrance.fr') ||
        urlStr.includes('srg-ssr.ch') ||
        urlStr.includes('ntslive.net') ||
        urlStr.includes('nightride.fm') ||
        urlStr.includes('plaza.one') ||
        urlStr.includes('iradio.fi') ||
        urlStr.includes('fluxfm.de') ||
        urlStr.includes('streamguys1.com') ||
        urlStr.includes('wqxr.org') ||
        urlStr.includes('dublab.out.airtime.pro') ||
        urlStr.includes('stream4.srr.ro') ||
        urlStr.includes('live.guerrillaradio.ro') ||
        urlStr.includes('live.tananana.ro') ||
        urlStr.includes('de.example.org') ||
        urlStr.includes('ro.example.org') ||
        urlStr.includes('tango.example.org') ||
        urlStr.includes('metallica.example.org') ||
        urlStr.includes('rock.example.org') ||
        urlStr.includes('world.example.org')
      ) {
        return new Response('', {
          status: 200,
          headers: { 'Content-Type': 'audio/mpeg' },
        });
      }

      return new Response(JSON.stringify({}), { status: 404 });
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('GET /api/health returns ok: true and ez2listen-web service metadata', async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; service: string; timestamp: string };
    expect(body.ok).toBe(true);
    expect(body.service).toBe('ez2listen-web');
    expect(Date.parse(body.timestamp)).not.toBeNaN();
  });

  it('GET /api/stations returns zero-ad stations with proper Cache-Control header', async () => {
    const req = new Request('https://ez2listen.com/api/stations');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe(
      'public, s-maxage=300, stale-while-revalidate=600',
    );
    const body = (await res.json()) as { stations: Station[]; count: number };
    expect(body.count).toBeGreaterThan(10);
    expect(body.stations.length).toBe(body.count);
    expect(body.stations.some((s) => s.providerId === 'soundscape')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'radioparadise')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'somafm')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'rondo')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'fluxfm')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'kexp')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'wqxr')).toBe(true);
    expect(body.stations.some((s) => s.providerId === 'dublab')).toBe(true);
    expect(body.stations.every((s) => (s.providerId as string) !== 'youradio')).toBe(true);
  });

  it('GET /api/stations?preset=lobby-safe returns ONLY lobbySafe === true stations (all 8 soundscapes)', async () => {
    const req = new Request('https://ez2listen.com/api/stations?preset=lobby-safe');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { stations: Station[]; preset: string };
    expect(body.preset).toBe('lobby-safe');
    expect(body.stations.length).toBe(21);
    for (const station of body.stations) {
      expect(station.lobbySafe).toBe(true);
      expect(station.adFreeTier).toBe('royalty_free_safe');
    }
    expect(body.stations.some((s) => s.id === 'soundscape:pink-noise')).toBe(true);
    expect(body.stations.some((s) => s.id === 'soundscape:cabin-flight')).toBe(true);
    expect(body.stations.some((s) => s.id === 'soundscape:mountain-creek')).toBe(true);
  });

  it('GET /api/stations?country=RO falls back cleanly to Romanian stations', async () => {
    const req = new Request('https://ez2listen.com/api/stations?country=RO');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { stations: Station[] };
    expect(body.stations.length).toBeGreaterThan(0);
    expect(body.stations.every((s) => s.countryCode === 'RO' || s.providerId === 'radiobrowser')).toBe(
      true,
    );
  });

  it('GET /api/geo detects country from edge headers, accept-language, or returns none', async () => {
    const deRes = await geoGet(
      new Request('https://ez2listen.com/api/geo', {
        headers: { 'x-vercel-ip-country': 'de' },
      }),
    );
    expect(deRes.status).toBe(200);
    expect(deRes.headers.get('Cache-Control')).toBe('private, no-store');
    expect(await deRes.json()).toEqual({
      countryCode: 'DE',
      countryName: 'Germany',
      source: 'geo-header',
    });

    const roRes = await geoGet(
      new Request('https://ez2listen.com/api/geo', {
        headers: { 'x-vercel-ip-country': 'RO' },
      }),
    );
    expect(roRes.status).toBe(200);
    expect(await roRes.json()).toEqual({
      countryCode: 'RO',
      countryName: 'Romania',
      source: 'geo-header',
    });

    const frRes = await geoGet(
      new Request('https://ez2listen.com/api/geo', {
        headers: { 'accept-language': 'fr-FR,fr;q=0.9' },
      }),
    );
    expect(frRes.status).toBe(200);
    expect(await frRes.json()).toEqual({
      countryCode: 'FR',
      countryName: 'France',
      source: 'accept-language',
    });

    const emptyRes = await geoGet(new Request('https://ez2listen.com/api/geo'));
    expect(emptyRes.status).toBe(200);
    expect(await emptyRes.json()).toEqual({
      countryCode: null,
      countryName: null,
      source: 'none',
    });
  });

  it('GET /api/stations?country=DE&strictAdFree=0 returns deduplicated German stations without Romanian fallback', async () => {
    const req = new Request('https://ez2listen.com/api/stations?country=DE&strictAdFree=0');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      stations: Station[];
      count: number;
      country: string;
      strictAdFree: boolean;
    };
    expect(body.country).toBe('DE');
    expect(body.strictAdFree).toBe(false);
    expect(body.count).toBe(body.stations.length);
    expect(body.stations.length).toBeGreaterThanOrEqual(2);
    expect(body.stations.filter((s) => s.name.trim().toLowerCase() === '1live')).toHaveLength(1);
    expect(body.stations.some((s) => s.name === 'Deutschlandfunk')).toBe(true);
    expect(body.stations.some((s) => s.countryCode === 'RO')).toBe(false);
    expect(body.stations.some((s) => s.id.startsWith('radiobrowser:ro-'))).toBe(false);
  });

  it('GET /api/stations?country=RO&strictAdFree=0 returns Romanian stations with fallback resilience', async () => {
    const req = new Request('https://ez2listen.com/api/stations?country=RO&strictAdFree=0');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      stations: Station[];
      count: number;
      country: string;
      strictAdFree: boolean;
    };
    expect(body.country).toBe('RO');
    expect(body.strictAdFree).toBe(false);
    expect(body.count).toBeGreaterThan(0);
    expect(body.stations.every((s) => s.countryCode === 'RO')).toBe(true);
    expect(body.stations.some((s) => s.name === 'Kiss FM Romania')).toBe(true);
    expect(body.stations.some((s) => s.id === 'radiobrowser:ro-cultural')).toBe(true);
  });

  it('GET /api/stations?tag=tango discovers live Tango stations from Radio Browser', async () => {
    const req = new Request('https://ez2listen.com/api/stations?tag=tango');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { stations: Station[]; tag: string };
    expect(body.tag).toBe('tango');
    expect(body.stations.some((s) => s.name === 'La 2x4 Tango Buenos Aires')).toBe(true);
  });

  it('GET /api/stations?q=tango&discover=1 discovers live stations matching search query', async () => {
    const req = new Request('https://ez2listen.com/api/stations?q=tango&discover=1');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { stations: Station[]; q: string };
    expect(body.q).toBe('tango');
    expect(body.stations.some((s) => s.name === 'La 2x4 Tango Buenos Aires')).toBe(true);
  });

  it('GET /api/stations?q=Metallica&discover=1 returns artistMatch and ranks direct band stations ahead of tag-only stations', async () => {
    const req = new Request('https://ez2listen.com/api/stations?q=Metallica&discover=1');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      stations: Station[];
      q: string;
      artistMatch: {
        name: string;
        genre: string;
        mappedTag?: string;
        directStationCount: number;
        tracks: Array<{ title: string; previewUrl?: string }>;
      } | null;
    };
    expect(body.q).toBe('Metallica');
    expect(body.artistMatch).not.toBeNull();
    expect(body.artistMatch?.name).toBe('Metallica');
    expect(body.artistMatch?.mappedTag).toBe('metal');
    expect(body.artistMatch?.tracks.some((t) => Boolean(t.previewUrl))).toBe(true);
    const bobIndex = body.stations.findIndex((s) => s.name === 'BOB! Metallica');
    const tagSpamIndex = body.stations.findIndex((s) => s.name === 'DrGnu - 80th Rock II');
    expect(bobIndex).toBeGreaterThanOrEqual(0);
    expect(tagSpamIndex).toBeGreaterThan(bobIndex);
  });

  it('GET /api/stations?q=Alternosfera&discover=1 expands via artistMatch.mappedTag when direct stations are 0', async () => {
    const req = new Request('https://ez2listen.com/api/stations?q=Alternosfera&discover=1');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      stations: Station[];
      artistMatch: {
        name: string;
        genre: string;
        mappedTag?: string;
        directStationCount: number;
      } | null;
    };
    expect(body.artistMatch?.name).toBe('Alternosfera');
    expect(body.artistMatch?.mappedTag).toBe('rock');
    expect(body.artistMatch?.directStationCount).toBe(0);
    expect(body.stations.length).toBeGreaterThan(0);
    expect(body.stations.some((s) => s.name === 'Rock FM Classic & Alternative')).toBe(true);
  });

  it('GET /api/stations?q=Shasa&discover=1 maps Worldwide genre to world, returns albums, and expands to live radio stations', async () => {
    const req = new Request('https://ez2listen.com/api/stations?q=Shasa&discover=1');
    const res = await stationsGet(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      stations: Station[];
      artistMatch: {
        name: string;
        genre: string;
        mappedTag?: string;
        directStationCount: number;
        albums?: Array<{ id: string; title: string; releaseYear?: number; trackCount?: number }>;
      } | null;
    };
    expect(body.artistMatch?.name).toBe('Shasa');
    expect(body.artistMatch?.genre).toBe('Worldwide');
    expect(body.artistMatch?.mappedTag).toBe('world');
    expect(body.artistMatch?.albums?.[0]).toMatchObject({
      id: '777',
      title: 'Worldwide Echoes',
      releaseYear: 2023,
      trackCount: 9,
    });
    expect(body.stations.length).toBeGreaterThan(0);
    expect(body.stations.some((s) => s.name === 'World Grooves Live')).toBe(true);
  });

  it('GET /api/now-playing rejects unsafe SSRF streamUrl with 400', async () => {
    const req = new Request(
      'https://ez2listen.com/api/now-playing?stationId=custom:1&providerId=custom&streamUrl=https://192.168.1.1/stream',
    );
    const res = await nowPlayingGet(req);
    expect(res.status).toBe(400);

    const reqHttp = new Request(
      'https://ez2listen.com/api/now-playing?stationId=custom:2&providerId=custom&streamUrl=http://127.0.0.1/stream',
    );
    const resHttp = await nowPlayingGet(reqHttp);
    expect(resHttp.status).toBe(400);
  });

  it('GET /api/now-playing resolves provider JSON API with Cache-Control', async () => {
    const req = new Request(
      'https://ez2listen.com/api/now-playing?stationId=radioparadise:main&providerId=radioparadise&stationName=Radio+Paradise',
    );
    const res = await nowPlayingGet(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe(
      'public, s-maxage=10, stale-while-revalidate=20',
    );
    const body = (await res.json()) as {
      stationId: string;
      source: string;
      track: NowPlayingTrack | null;
    };
    expect(body.stationId).toBe('radioparadise:main');
    expect(body.source).toBe('json');
    expect(body.track?.artist).toBe('Radiohead');
  });

  it('GET /api/now-playing resolves KEXP JSON API and rejects removed youradio provider', async () => {
    const kexpReq = new Request(
      'https://ez2listen.com/api/now-playing?stationId=kexp:seattle&providerId=kexp&stationName=KEXP+90.3+FM',
    );
    const kexpRes = await nowPlayingGet(kexpReq);
    expect(kexpRes.status).toBe(200);
    const kexpBody = (await kexpRes.json()) as {
      source: string;
      track: NowPlayingTrack | null;
    };
    expect(kexpBody.source).toBe('json');
    expect(kexpBody.track?.artist).toBe('Khruangbin');
    expect(kexpBody.track?.title).toBe('Time (You and I)');

    const removedReq = new Request(
      'https://ez2listen.com/api/now-playing?stationId=youradio:1&providerId=youradio',
    );
    const removedRes = await nowPlayingGet(removedReq);
    expect(removedRes.status).toBe(400);
  });

  it('GET /api/lyrics validates inputs and proxies fetchLrclibLyrics with 3600s cache', async () => {
    const badReq = new Request('https://ez2listen.com/api/lyrics?artist=Radiohead');
    const badRes = await lyricsGet(badReq);
    expect(badRes.status).toBe(400);

    const req = new Request(
      'https://ez2listen.com/api/lyrics?artist=Radiohead&title=Everything+In+Its+Right+Place',
    );
    const res = await lyricsGet(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, s-maxage=3600');
    const body = (await res.json()) as { plainLyrics?: string; source: string };
    expect(body.source).toBe('lrclib');
    expect(body.plainLyrics).toContain('Yesterday I woke up');
  });
});

describe('useWebPlayerStore & WebAudioEngine', () => {
  it('pre-seeds initial store state with all 8 offline procedural Soundscapes for Airplane Mode', () => {
    const initialStations = useWebPlayerStore.getInitialState().stations;
    expect(initialStations.length).toBeGreaterThanOrEqual(8);
    expect(initialStations.some((s) => s.id === 'soundscape:pink-noise')).toBe(true);
    expect(initialStations.some((s) => s.id === 'soundscape:cabin-flight')).toBe(true);
    expect(initialStations.some((s) => s.id === 'soundscape:mountain-creek')).toBe(true);
  });

  beforeEach(() => {
    useWebPlayerStore.setState({
      stations: [],
      activeStation: null,
      nowPlaying: null,
      isPlaying: false,
      isBuffering: false,
      dspActive: false,
      adShieldActive: false,
      adShieldReason: undefined,
      blockedAdsCount: 0,
      likedSongs: [],
      pinnedStationIds: [],
      volume: 0.85,
      muted: false,
      strictAdFreeOnly: true,
      adShieldMode: 'music_bridge',
      activeEqPresetId: 'flat',
      sleepTimerMinutes: null,
      sleepTimerEndsAt: null,
      sleepEndsAtMs: null,
      previewingKey: null,
    });
  });

  it('handles like/unlike, pin/unpin, strictAdFreeOnly, and EQ presets', () => {
    const sampleTrack: NowPlayingTrack = {
      canonicalKey: 'radiohead::everything in its right place',
      title: 'Everything In Its Right Place',
      artist: 'Radiohead',
      rawStreamTitle: 'Radiohead - Everything In Its Right Place',
      stationId: 'radioparadise:main',
      stationName: 'Radio Paradise — Main Mix',
      providerId: 'radioparadise',
      startedAtIso: '2026-01-01T00:00:00.000Z',
    };

    const store = useWebPlayerStore.getState();
    expect(store.strictAdFreeOnly).toBe(true);

    // Like & unlike
    store.toggleLikeSong(sampleTrack);
    expect(useWebPlayerStore.getState().likedSongs).toHaveLength(1);
    expect(useWebPlayerStore.getState().likedSongs[0]?.canonicalKey).toBe(
      sampleTrack.canonicalKey,
    );

    useWebPlayerStore.getState().toggleLikeSong(sampleTrack);
    expect(useWebPlayerStore.getState().likedSongs).toHaveLength(0);

    // Pin & unpin
    useWebPlayerStore.getState().togglePinStation('radioparadise:main');
    expect(useWebPlayerStore.getState().pinnedStationIds).toContain('radioparadise:main');

    useWebPlayerStore.getState().togglePinStation('radioparadise:main');
    expect(useWebPlayerStore.getState().pinnedStationIds).not.toContain('radioparadise:main');

    // strictAdFreeOnly toggle
    useWebPlayerStore.getState().setStrictAdFreeOnly(false);
    expect(useWebPlayerStore.getState().strictAdFreeOnly).toBe(false);

    // EQ preset & custom band adjustment
    useWebPlayerStore.getState().setEqPreset('jazz-club');
    expect(useWebPlayerStore.getState().activeEqPresetId).toBe('jazz-club');
    const band64 = useWebPlayerStore
      .getState()
      .eqBands.find((b) => b.frequencyHz === 64);
    expect(band64?.gainDb).toBe(2.5);

    useWebPlayerStore.getState().setEqBandGain(64, 6);
    expect(useWebPlayerStore.getState().activeEqPresetId).toBe('custom');
    expect(
      useWebPlayerStore.getState().eqBands.find((b) => b.frequencyHz === 64)?.gainDb,
    ).toBe(6);

    // Manual ad skip & restore
    useWebPlayerStore.getState().triggerManualAdSkip();
    expect(useWebPlayerStore.getState().adShieldActive).toBe(true);
    expect(useWebPlayerStore.getState().blockedAdsCount).toBe(1);

    useWebPlayerStore.getState().restoreFromAdShield();
    expect(useWebPlayerStore.getState().adShieldActive).toBe(false);
  });

  it('enables live CORS FFT on CORS-ready external streams and falls back cleanly without crossOrigin when rejected', async () => {
    const engine = new WebAudioEngine();

    const soundscapeStation: Station = {
      id: 'soundscape:brown-noise',
      providerId: 'soundscape',
      remoteId: 'brown-noise',
      name: 'Brown Noise',
      adFreeTier: 'royalty_free_safe',
      lobbySafe: true,
      tags: ['sleep', 'lobby-safe'],
      streams: [
        {
          url: 'procedural://soundscape/brown-noise',
          protocol: 'procedural',
          codec: 'WEBAUDIO',
        },
      ],
    };

    await engine.playStation(soundscapeStation);
    expect(engine.getState().dspActive).toBe(true);
    expect(engine.getState().isPlaying).toBe(true);
    expect(engine.getFrequencyData()).toBeInstanceOf(Uint8Array);
    expect(engine.getFrequencyData().length).toBeGreaterThan(0);

    // 1. Without AudioContext/createMediaElementSource, external streams stay on non-CORS HTMLAudioElement
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const loadSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'load')
      .mockImplementation(() => undefined);

    const createdAudios: HTMLAudioElement[] = [];
    const OriginalAudio = globalThis.Audio;
    function TrackedAudio(src?: string): HTMLAudioElement {
      const el = new OriginalAudio(src);
      createdAudios.push(el);
      return el;
    }
    globalThis.Audio = TrackedAudio as unknown as typeof Audio;

    try {
      const externalStation: Station = {
        id: 'swiss:jazz',
        providerId: 'swiss',
        remoteId: 'rsj',
        name: 'Radio Swiss Jazz',
        adFreeTier: 'verified_zero_ads',
        tags: ['jazz'],
        streams: [
          {
            url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128',
            protocol: 'icecast',
            codec: 'MP3',
          },
        ],
      };

      await engine.playStation(externalStation);
      expect(engine.getState().dspActive).toBe(false);
      expect(createdAudios.length).toBe(1);
      expect(createdAudios[0]?.crossOrigin).toBeNull();

      // 30s track preview check
      await engine.playPreview('https://audio-ssl.itunes.apple.com/preview.m4a');
      expect(engine.isPreviewPlaying()).toBe(true);
      engine.stopPreview();
      expect(engine.isPreviewPlaying()).toBe(false);
    } finally {
      globalThis.Audio = OriginalAudio;
      engine.destroy();
      playSpy.mockRestore();
      pauseSpy.mockRestore();
      loadSpy.mockRestore();
    }

    // 2. With AudioContext + createMediaElementSource: CORS stream gets live 512-bin FFT;
    //    if CORS play() fails, falls back to non-CORS HTMLAudioElement and caches origin.
    const origWindowAudioCtx = (window as unknown as { AudioContext?: unknown }).AudioContext;
    const origGlobalAudioCtx = (globalThis as unknown as { AudioContext?: unknown }).AudioContext;
    const createdCorsAudios: HTMLAudioElement[] = [];
    let failCorsPlay = false;

    class MockGainNode {
      gain = {
        value: 1,
        setValueAtTime: vi.fn(),
        setTargetAtTime: vi.fn(),
        cancelScheduledValues: vi.fn(),
        linearRampToValueAtTime: vi.fn(),
      };
      connect = vi.fn();
      disconnect = vi.fn();
    }
    class MockBiquadFilter {
      type = 'peaking';
      frequency = { value: 1000 };
      Q = { value: 1 };
      gain = { value: 0, setTargetAtTime: vi.fn() };
      connect = vi.fn();
    }
    class MockAnalyserNode {
      fftSize = 1024;
      smoothingTimeConstant = 0.55;
      minDecibels = -85;
      maxDecibels = -12;
      get frequencyBinCount() {
        return this.fftSize / 2;
      }
      connect = vi.fn();
      getByteFrequencyData = vi.fn((arr: Uint8Array) => {
        arr[2] = 210;
        arr[20] = 140;
      });
    }
    class MockAudioContext {
      state = 'running';
      currentTime = 0;
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      suspend = vi.fn().mockResolvedValue(undefined);
      close = vi.fn().mockResolvedValue(undefined);
      createGain = vi.fn(() => new MockGainNode());
      createBiquadFilter = vi.fn(() => new MockBiquadFilter());
      createAnalyser = vi.fn(() => new MockAnalyserNode());
      createMediaElementSource = vi.fn(() => ({ connect: vi.fn() }));
    }

    (window as unknown as { AudioContext?: unknown }).AudioContext = MockAudioContext;
    (globalThis as unknown as { AudioContext?: unknown }).AudioContext = MockAudioContext;

    function TrackedCorsAudio(src?: string): HTMLAudioElement {
      const el = new OriginalAudio(src);
      createdCorsAudios.push(el);
      return el;
    }
    globalThis.Audio = TrackedCorsAudio as unknown as typeof Audio;

    const playSpy2 = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(function (this: HTMLMediaElement) {
        if (failCorsPlay && this.crossOrigin === 'anonymous') {
          return Promise.reject(new Error('CORS blocked'));
        }
        return Promise.resolve();
      });
    const pauseSpy2 = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);
    const loadSpy2 = vi
      .spyOn(HTMLMediaElement.prototype, 'load')
      .mockImplementation(() => undefined);

    const corsEngine = new WebAudioEngine();
    try {
      const corsStation: Station = {
        id: 'somafm:groovesalad',
        providerId: 'somafm',
        remoteId: 'groovesalad',
        name: 'SomaFM Groove Salad',
        adFreeTier: 'verified_zero_ads',
        tags: ['ambient'],
        streams: [
          {
            url: 'https://ice2.somafm.com/groovesalad-128-mp3',
            protocol: 'icecast',
            codec: 'MP3',
          },
        ],
      };

      await corsEngine.playStation(corsStation);
      expect(corsEngine.getState().isPlaying).toBe(true);
      expect(corsEngine.getState().dspActive).toBe(true);
      expect(createdCorsAudios[0]?.crossOrigin).toBe('anonymous');
      const liveBins = corsEngine.getLiveFrequencyData();
      expect(liveBins).toBeInstanceOf(Uint8Array);
      expect(liveBins?.length).toBe(512);
      expect(liveBins?.[2]).toBe(210);

      // Non-CORS station falls back to plain HTMLAudioElement (crossOrigin === null, dspActive === false)
      failCorsPlay = true;
      const nonCorsStation: Station = {
        id: 'custom:nocors',
        providerId: 'custom',
        remoteId: 'nocors',
        name: 'No CORS Radio',
        adFreeTier: 'verified_zero_ads',
        tags: ['radio'],
        streams: [
          {
            url: 'https://nocors.example.com/stream.mp3',
            protocol: 'http',
            codec: 'MP3',
          },
        ],
      };

      await corsEngine.playStation(nonCorsStation);
      expect(corsEngine.getState().isPlaying).toBe(true);
      expect(corsEngine.getState().dspActive).toBe(false);
      expect(corsEngine.getLiveFrequencyData()).toBeNull();
      const plainAudio = createdCorsAudios.find((a) => a.crossOrigin === null);
      expect(plainAudio).toBeTruthy();

      // Second play from same non-CORS origin skips CORS attempt immediately
      const beforeCount = createdCorsAudios.length;
      await corsEngine.playStation(nonCorsStation);
      expect(createdCorsAudios.length).toBe(beforeCount);
      expect(corsEngine.getState().dspActive).toBe(false);
    } finally {
      globalThis.Audio = OriginalAudio;
      (window as unknown as { AudioContext?: unknown }).AudioContext = origWindowAudioCtx;
      (globalThis as unknown as { AudioContext?: unknown }).AudioContext = origGlobalAudioCtx;
      corsEngine.destroy();
      playSpy2.mockRestore();
      pauseSpy2.mockRestore();
      loadSpy2.mockRestore();
    }
  });

  it('recognizes all 8 Soundscape IDs, sets sleepEndsAtMs, wires MediaSession, and fades out smoothly', async () => {
    expect(extractSoundscapeId('procedural://soundscape/pink-noise')).toBe('pink-noise');
    expect(extractSoundscapeId('procedural://soundscape/cabin-flight')).toBe('cabin-flight');
    expect(extractSoundscapeId('soundscape:mountain-creek')).toBe('mountain-creek');

    // Sleep timer sets sleepEndsAtMs and cancels cleanly
    useWebPlayerStore.getState().setSleepTimer(30);
    const afterSet = useWebPlayerStore.getState();
    expect(afterSet.sleepTimerMinutes).toBe(30);
    expect(afterSet.sleepEndsAtMs).not.toBeNull();
    expect(afterSet.sleepEndsAtMs).toBe(afterSet.sleepTimerEndsAt);

    useWebPlayerStore.getState().setSleepTimer(null);
    expect(useWebPlayerStore.getState().sleepEndsAtMs).toBeNull();

    // MediaSession wiring check
    const registeredActions = new Map<string, MediaSessionActionHandler | null>();
    const fakeMediaSession = {
      metadata: null as MediaMetadata | null,
      playbackState: 'none' as MediaSessionPlaybackState,
      setActionHandler: vi.fn((action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
        registeredActions.set(action, handler);
      }),
    };
    const originalMediaSessionDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      'mediaSession',
    );
    const originalMediaMetadata = globalThis.MediaMetadata;

    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: fakeMediaSession,
    });
    class MockMediaMetadata {
      public title: string;
      public artist: string;
      public album: string;
      public artwork: MediaImage[];
      constructor(init: MediaMetadataInit) {
        this.title = init.title ?? '';
        this.artist = init.artist ?? '';
        this.album = init.album ?? '';
        this.artwork = init.artwork ?? [];
      }
    }
    globalThis.MediaMetadata = MockMediaMetadata as unknown as typeof MediaMetadata;

    const engine = new WebAudioEngine();
    const onPrev = vi.fn();
    const onNext = vi.fn();
    engine.setMediaSessionNavigationHandlers({
      onPreviousTrack: onPrev,
      onNextTrack: onNext,
    });

    try {
      const soundscape: Station = {
        id: 'soundscape:cabin-flight',
        providerId: 'soundscape',
        remoteId: 'cabin-flight',
        name: 'Airplane Cabin Mask',
        adFreeTier: 'royalty_free_safe',
        lobbySafe: true,
        tags: ['flight', 'sleep'],
        streams: [
          {
            url: 'procedural://soundscape/cabin-flight',
            protocol: 'procedural',
            codec: 'WEBAUDIO',
          },
        ],
      };

      await engine.playStation(soundscape);
      expect(fakeMediaSession.metadata?.title).toBe('Airplane Cabin Mask');
      expect(fakeMediaSession.metadata?.artwork.some((a) => a.src === '/icons/icon-512.png')).toBe(
        true,
      );
      expect(fakeMediaSession.playbackState).toBe('playing');
      expect(registeredActions.has('play')).toBe(true);
      expect(registeredActions.has('pause')).toBe(true);
      expect(registeredActions.has('stop')).toBe(true);
      expect(registeredActions.has('previoustrack')).toBe(true);
      expect(registeredActions.has('nexttrack')).toBe(true);

      // Trigger previoustrack / nexttrack action handlers
      registeredActions.get('previoustrack')?.({ action: 'previoustrack' });
      registeredActions.get('nexttrack')?.({ action: 'nexttrack' });
      expect(onPrev).toHaveBeenCalledTimes(1);
      expect(onNext).toHaveBeenCalledTimes(1);

      // Sleep fade-out pauses cleanly and preserves user volume on resume
      vi.useFakeTimers();
      engine.setVolume(0.7);
      engine.startSleepFadeOut(200);
      vi.advanceTimersByTime(260);
      expect(engine.getState().isPlaying).toBe(false);
      expect(engine.getState().status).toBe('paused');
      expect(engine.getState().volume).toBe(0.7);
      vi.useRealTimers();
    } finally {
      vi.useRealTimers();
      engine.destroy();
      globalThis.MediaMetadata = originalMediaMetadata;
      if (originalMediaSessionDescriptor) {
        Object.defineProperty(navigator, 'mediaSession', originalMediaSessionDescriptor);
      }
    }
  });
});

describe('filterOnlineStations live health checker', () => {
  it('excludes offline 404/HTML stations, promotes working fallback stream, and keeps procedural soundscapes', async () => {
    clearStationHealthCache();
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('dead.example.com')) {
        return new Response('Not Found', { status: 404 });
      }
      if (url.includes('html-error.example.com')) {
        return new Response('<html>blocked</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        });
      }
      return new Response('', {
        status: 200,
        headers: { 'Content-Type': 'audio/aac' },
      });
    }) as unknown as typeof fetch;

    const stations: Station[] = [
      {
        id: 'soundscape:brown-noise',
        providerId: 'soundscape',
        remoteId: 'brown-noise',
        name: 'Brown Noise',
        adFreeTier: 'royalty_free_safe',
        lobbySafe: true,
        tags: ['sleep'],
        streams: [{ url: 'procedural://soundscape/brown-noise', protocol: 'procedural', codec: 'WEBAUDIO' }],
      },
      {
        id: 'offline:station',
        providerId: 'custom',
        remoteId: 'offline',
        name: 'Offline Station',
        adFreeTier: 'verified_zero_ads',
        tags: ['test'],
        streams: [
          { url: 'https://dead.example.com/1', protocol: 'icecast', codec: 'MP3' },
          { url: 'https://html-error.example.com/2', protocol: 'icecast', codec: 'MP3' },
        ],
      },
      {
        id: 'partial:station',
        providerId: 'somafm',
        remoteId: 'partial',
        name: 'Partial Failover Station',
        adFreeTier: 'verified_zero_ads',
        tags: ['chill'],
        streams: [
          { url: 'https://dead.example.com/primary', protocol: 'icecast', codec: 'AAC' },
          { url: 'https://live.example.com/backup', protocol: 'icecast', codec: 'MP3' },
        ],
      },
    ];

    const online = await filterOnlineStations(stations, { fetchImpl: mockFetch, bypassCache: true });
    expect(online.map((s) => s.id)).toEqual(['soundscape:brown-noise', 'partial:station']);
    expect(online[1]?.streams).toEqual([
      { url: 'https://live.example.com/backup', protocol: 'icecast', codec: 'MP3' },
    ]);
  });

  it('enforces mutual exclusion between main playback and track previews without stale-error or blip races', async () => {
    const engine = new WebAudioEngine();
    const OriginalAudio = globalThis.Audio;
    const createdAudios: HTMLAudioElement[] = [];

    function TrackedAudio() {
      const el = new OriginalAudio();
      Object.defineProperty(el, 'readyState', { value: 4, configurable: true });
      vi.spyOn(el, 'play').mockResolvedValue(undefined);
      vi.spyOn(el, 'pause').mockImplementation(() => {});
      vi.spyOn(el, 'load').mockImplementation(() => {});
      createdAudios.push(el);
      return el;
    }
    globalThis.Audio = TrackedAudio as unknown as typeof Audio;

    const previewEvents: boolean[] = [];
    const unsubscribe = engine.subscribe((state) => {
      previewEvents.push(state.isPreviewPlaying);
    });

    const stationA: Station = {
      id: 'custom:station-a',
      providerId: 'custom',
      remoteId: 'a',
      name: 'Station A',
      adFreeTier: 'verified_zero_ads',
      tags: ['rock'],
      streams: [{ url: 'https://example.com/a.mp3', protocol: 'icecast', codec: 'MP3' }],
    };
    const stationB: Station = {
      id: 'custom:station-b',
      providerId: 'custom',
      remoteId: 'b',
      name: 'Station B',
      adFreeTier: 'verified_zero_ads',
      tags: ['jazz'],
      streams: [{ url: 'https://example.com/b.mp3', protocol: 'icecast', codec: 'MP3' }],
    };

    try {
      await engine.playStation(stationA);
      const mainEl = createdAudios[0]!;
      expect(engine.getState().isPlaying).toBe(true);
      expect(engine.getState().status).toBe('playing');

      // 1. Starting preview pauses main station immediately
      previewEvents.length = 0;
      await engine.playPreview('https://audio-ssl.itunes.apple.com/preview-1.m4a');
      const preview1 = createdAudios[1]!;
      expect(mainEl.pause).toHaveBeenCalledTimes(1);
      expect(engine.getState().status).toBe('paused');
      expect(engine.getState().isPlaying).toBe(false);
      expect(engine.isPreviewPlaying()).toBe(true);
      expect(previewEvents).not.toContain(false);

      // 2. Switching directly from preview 1 -> preview 2 emits no false blip
      //    and ignores stale error fired on preview 1 after teardown
      previewEvents.length = 0;
      await engine.playPreview('https://audio-ssl.itunes.apple.com/preview-2.m4a');
      const preview2 = createdAudios[2]!;
      expect(preview1.pause).toHaveBeenCalledTimes(1);
      expect(previewEvents).not.toContain(false);
      preview1.dispatchEvent(new Event('error'));
      expect(engine.isPreviewPlaying()).toBe(true);
      expect(engine.getState().isPlaying).toBe(false);

      // 3. Ending preview 2 stops preview and auto-resumes main station
      const playCallsBeforeEnd = vi.mocked(mainEl.play).mock.calls.length;
      preview2.dispatchEvent(new Event('ended'));
      await Promise.resolve();
      expect(engine.isPreviewPlaying()).toBe(false);
      expect(vi.mocked(mainEl.play).mock.calls.length).toBeGreaterThan(playCallsBeforeEnd);
      expect(engine.getState().isPlaying).toBe(true);

      // 4. Calling resume() while a preview is playing stops the preview immediately
      await engine.playPreview('https://audio-ssl.itunes.apple.com/preview-3.m4a');
      const preview3 = createdAudios[3]!;
      expect(engine.isPreviewPlaying()).toBe(true);
      expect(engine.getState().isPlaying).toBe(false);
      await engine.resume();
      expect(preview3.pause).toHaveBeenCalledTimes(1);
      expect(engine.isPreviewPlaying()).toBe(false);
      expect(engine.getState().isPlaying).toBe(true);

      // 5. Starting a different station while a preview is playing stops preview
      //    without resuming the previous station (reused audioEl plays only stationB once)
      const playedSrcs: string[] = [];
      const srcSpy = vi.mocked(mainEl.play).mockImplementation(function (this: HTMLAudioElement) {
        playedSrcs.push(this.src);
        return Promise.resolve();
      });
      await engine.playPreview('https://audio-ssl.itunes.apple.com/preview-4.m4a');
      const preview4 = createdAudios[4]!;
      const mainAPlayCallsBeforeSwitch = vi.mocked(mainEl.play).mock.calls.length;
      await engine.playStation(stationB);
      expect(preview4.pause).toHaveBeenCalledTimes(1);
      expect(engine.isPreviewPlaying()).toBe(false);
      expect(engine.getState().activeStationId).toBe(stationB.id);
      expect(vi.mocked(mainEl.play).mock.calls.length).toBe(mainAPlayCallsBeforeSwitch + 1);
      expect(playedSrcs).toEqual(['https://example.com/b.mp3']);
      srcSpy.mockRestore();
    } finally {
      unsubscribe();
      globalThis.Audio = OriginalAudio;
      engine.destroy();
    }
  });
});
