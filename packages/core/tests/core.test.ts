import { describe, expect, it, vi } from 'vitest';
import {
  PROVIDER_METADATA,
  SoundscapeGenerator,
  buildCanonicalTrackKey,
  buildShareText,
  buildSocialShareUrls,
  classifyAdFreeTier,
  dedupeLikedSongs,
  detectAdBreak,
  enrichTrackMetadata,
  exportLikedSongs,
  exportLikedSongsCsv,
  exportLikedSongsJson,
  exportLikedSongsTxt,
  fetchFipNowPlaying,
  fetchKexpNowPlaying,
  fetchLrclibLyrics,
  fetchNtsNowPlaying,
  fetchRadioBrowserStationByUuid,
  fetchRadioBrowserStations,
  fetchRadioParadiseNowPlaying,
  fetchSomaFmNowPlaying,
  fetchSomaFmStations,
  getAudiophilePublicStations,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  isAdUrl,
  isLikelyJingle,
  isSafeExternalUrl,
  mapArtistGenreToRadioTag,
  normalizeTrackText,
  parseStreamTitle,
  renderShareCardToCanvas,
  searchArtistDiscovery,
} from '../src/index';
import {
  fetchFranceMusiqueNowPlaying,
  getWorldExpandedStations,
} from '../src/providers/world-expanded';
import type { LikedSong, NowPlayingTrack, SoundscapeId, Station } from '../src/types';

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createMockAudioContext(): {
  ctx: AudioContext;
  destination: AudioNode;
  startedCount: () => number;
  stoppedCount: () => number;
  disconnectedCount: () => number;
} {
  let started = 0;
  let stopped = 0;
  let disconnected = 0;

  const makeAudioParam = () => ({ value: 0 });
  const makeBaseNode = () => ({
    connect: vi.fn(),
    disconnect: vi.fn(() => {
      disconnected += 1;
    }),
  });

  const ctx = {
    sampleRate: 44100,
    createBuffer: vi.fn((channels: number, length: number) => {
      const channelArrays = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        getChannelData: (index: number) => channelArrays[index] ?? new Float32Array(length),
      };
    }),
    createBufferSource: vi.fn(() => ({
      ...makeBaseNode(),
      buffer: null,
      loop: false,
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
    createBiquadFilter: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'lowpass',
      frequency: makeAudioParam(),
      Q: makeAudioParam(),
    })),
    createGain: vi.fn(() => ({
      ...makeBaseNode(),
      gain: makeAudioParam(),
    })),
    createOscillator: vi.fn(() => ({
      ...makeBaseNode(),
      type: 'sine',
      frequency: makeAudioParam(),
      start: vi.fn(() => {
        started += 1;
      }),
      stop: vi.fn(() => {
        stopped += 1;
      }),
    })),
    createChannelMerger: vi.fn(() => makeBaseNode()),
  } as unknown as AudioContext;

  const destination = makeBaseNode() as unknown as AudioNode;

  return {
    ctx,
    destination,
    startedCount: () => started,
    stoppedCount: () => stopped,
    disconnectedCount: () => disconnected,
  };
}

describe('track-parser', () => {
  it('parses all supported separators and strips noise brackets', () => {
    expect(parseStreamTitle('Daft Punk - Digital Love [Explicit]')).toEqual({
      artist: 'Daft Punk',
      title: 'Digital Love',
    });
    expect(parseStreamTitle('Khruangbin – Time (You and I) (Radio Edit)')).toEqual({
      artist: 'Khruangbin',
      title: 'Time (You and I)',
    });
    expect(parseStreamTitle('Miles Davis — So What [Remastered 2013]')).toEqual({
      artist: 'Miles Davis',
      title: 'So What',
    });
    expect(parseStreamTitle('Bonobo ~ Kerala [Official Audio]')).toEqual({
      artist: 'Bonobo',
      title: 'Kerala',
    });
    expect(parseStreamTitle('Boards of Canada | Roygbiv')).toEqual({
      artist: 'Boards of Canada',
      title: 'Roygbiv',
    });
  });

  it('handles fallback and empty strings gracefully', () => {
    expect(parseStreamTitle('   ')).toEqual({ artist: '', title: '' });
    expect(parseStreamTitle('Solo Instrumental Piece')).toEqual({
      artist: '',
      title: 'Solo Instrumental Piece',
    });
  });

  it('builds normalized canonical track keys ignoring diacritics and punctuation', () => {
    expect(normalizeTrackText('  Subcarpați   [HQ]  ')).toBe('Subcarpați');
    expect(buildCanonicalTrackKey('Subcarpați', 'Răbdare!')).toBe('subcarpati::rabdare');
    expect(buildCanonicalTrackKey('Subcarpati', 'Rabdare')).toBe('subcarpati::rabdare');
  });
});

describe('ad-classifier', () => {
  it('classifies ad-free tiers accurately across providers', () => {
    expect(classifyAdFreeTier({ providerId: 'soundscape' })).toBe('royalty_free_safe');
    expect(classifyAdFreeTier({ providerId: 'radioparadise' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'somafm' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'fip' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'swiss' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'nts' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'nightride' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'rondo' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'fluxfm' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'kexp' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'wqxr' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'dublab' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'flacradio' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'francemusique' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'concertzender' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'publicradio' })).toBe('verified_zero_ads');
    expect(classifyAdFreeTier({ providerId: 'indieradio' })).toBe('verified_zero_ads');
    expect('youradio' in PROVIDER_METADATA).toBe(false);
    for (const id of [
      'rondo',
      'fluxfm',
      'kexp',
      'wqxr',
      'dublab',
      'flacradio',
      'francemusique',
      'concertzender',
      'publicradio',
      'indieradio',
    ] as const) {
      expect(PROVIDER_METADATA[id].desktopOnly).toBe(false);
      expect(PROVIDER_METADATA[id].defaultAdFreeTier).toBe('verified_zero_ads');
    }
    expect(
      classifyAdFreeTier({
        providerId: 'radiobrowser',
        name: 'Radio România Cultural',
        tags: ['cultural', 'public radio'],
      }),
    ).toBe('curated_protected');
    expect(
      classifyAdFreeTier({
        providerId: 'radiobrowser',
        name: 'Hit FM Commercial',
        tags: ['pop', 'commercial'],
      }),
    ).toBe('unverified_commercial');
    expect(
      classifyAdFreeTier({
        providerId: 'radioparadise',
        url: 'https://adswizz.com/preroll=1',
      }),
    ).toBe('unverified_commercial');
  });

  it('detects ad breaks, ad URLs, SCTE-35 markers, and jingles', () => {
    expect(isAdUrl('https://cdn.adswizz.com/audio/spot.mp3')).toBe(true);
    expect(isAdUrl('https://stream.radioparadise.com/flac')).toBe(false);

    const roAd = detectAdBreak('Pauză de publicitate — Spot publicitar');
    expect(roAd.isAd).toBe(true);
    expect(roAd.layer).toBe('icy_metadata');

    const scteAd = detectAdBreak('#EXT-X-CUE-OUT:DURATION=30');
    expect(scteAd.isAd).toBe(true);
    expect(scteAd.layer).toBe('hls_scte35');

    const urlAd = detectAdBreak('https://targetspot.com/ad/123');
    expect(urlAd.isAd).toBe(true);

    expect(isLikelyJingle('Station ID - Top of the Hour', 'My Radio')).toBe(true);
    expect(isLikelyJingle('My Radio Live', 'My Radio')).toBe(true);
    expect(isLikelyJingle('Air - La Femme d Argent', 'FIP')).toBe(false);

    const normal = detectAdBreak('Nils Frahm - Says', 'Radio Paradise');
    expect(normal.isAd).toBe(false);
    expect(normal.layer).toBe('none');
  });
});

describe('soundscapes', () => {
  it('returns all 21 procedural lobby-safe soundscape stations', () => {
    const stations = getSoundscapeStations();
    expect(stations).toHaveLength(21);
    const ids = new Set(stations.map((s) => s.id));
    for (const requiredId of [
      'soundscape:brown-noise',
      'soundscape:soft-rain',
      'soundscape:ocean-waves',
      'soundscape:warm-fireplace',
      'soundscape:binaural-40hz',
      'soundscape:pink-noise',
      'soundscape:cabin-flight',
      'soundscape:mountain-creek',
      'soundscape:gen-eno-ambient',
      'soundscape:gen-lofi-rhodes',
      'soundscape:gen-deep-space',
      'soundscape:gen-singing-bowls',
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }
    for (const station of stations) {
      expect(station.providerId).toBe('soundscape');
      expect(station.adFreeTier).toBe('royalty_free_safe');
      expect(station.lobbySafe).toBe(true);
      expect(station.streams[0]?.protocol).toBe('procedural');
      expect(station.streams[0]?.codec).toBe('WEBAUDIO');
      expect(station.streams[0]?.url).toBe(`procedural://soundscape/${station.remoteId}`);
    }
  });

  it('starts and stops all 8 procedural soundscapes using Web Audio API', () => {
    const generator = new SoundscapeGenerator();
    const { ctx, destination, startedCount, stoppedCount, disconnectedCount } =
      createMockAudioContext();

    const ids: SoundscapeId[] = [
      'brown-noise',
      'soft-rain',
      'ocean-waves',
      'warm-fireplace',
      'binaural-40hz',
      'pink-noise',
      'cabin-flight',
      'mountain-creek',
    ];

    expect(generator.isRunning()).toBe(false);
    expect(generator.getActiveId()).toBeNull();

    for (const id of ids) {
      generator.start(id, ctx, destination);
      expect(generator.isRunning()).toBe(true);
      expect(generator.getActiveId()).toBe(id);
    }

    generator.stop();
    expect(generator.isRunning()).toBe(false);
    expect(generator.getActiveId()).toBeNull();
    expect(startedCount()).toBeGreaterThanOrEqual(8);
    expect(stoppedCount()).toBe(startedCount());
    expect(disconnectedCount()).toBeGreaterThan(0);
  });
});

describe('providers/radioparadise', () => {
  it('exposes all 6 lossless verified-zero-ad channels', () => {
    const stations = getRadioParadiseStations();
    expect(stations).toHaveLength(6);
    expect(stations.map((s) => s.id)).toEqual([
      'radioparadise:main',
      'radioparadise:mellow',
      'radioparadise:rock',
      'radioparadise:global',
      'radioparadise:beyond',
      'radioparadise:serenity',
    ]);
    for (const station of stations) {
      expect(station.adFreeTier).toBe('verified_zero_ads');
      expect(station.streams.some((s) => s.codec === 'FLAC')).toBe(true);
      expect(station.streams.some((s) => s.codec === 'AAC' && s.bitrateKbps === 320)).toBe(true);
      expect(station.streams.some((s) => s.codec === 'AAC' && s.bitrateKbps === 128)).toBe(true);
    }
  });

  it('fetches and parses now playing metadata via mocked fetch', async () => {
    const mockFetch = vi.fn(async () =>
      makeJsonResponse({
        artist: 'Radiohead',
        title: 'Reckoner',
        album: 'In Rainbows',
        year: '2007',
        cover_large: 'http://img.radioparadise.com/covers/l/123.jpg',
      }),
    ) as unknown as typeof fetch;

    const track = await fetchRadioParadiseNowPlaying('radioparadise:mellow', mockFetch);
    expect(track).not.toBeNull();
    expect(track?.artist).toBe('Radiohead');
    expect(track?.title).toBe('Reckoner');
    expect(track?.album).toBe('In Rainbows');
    expect(track?.releaseYear).toBe(2007);
    expect(track?.artworkUrl).toBe('https://img.radioparadise.com/covers/l/123.jpg');
    expect(track?.stationId).toBe('radioparadise:mellow');

    const failFetch = vi.fn(async () => makeJsonResponse({}, 503)) as unknown as typeof fetch;
    expect(await fetchRadioParadiseNowPlaying('main', failFetch)).toBeNull();
  });
});

describe('providers/somafm', () => {
  it('provides rich fallback stations including all required IDs', () => {
    const stations = getSomaFmFallbackStations();
    const ids = new Set(stations.map((s) => s.id));
    for (const requiredId of [
      'somafm:groovesalad',
      'somafm:dronezone',
      'somafm:defcon',
      'somafm:sonicuniverse',
      'somafm:spacestation',
      'somafm:lush',
      'somafm:secretagent',
      'somafm:deepspaceone',
      'somafm:beatblender',
      'somafm:indiepop',
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }
  });

  it('fetches SomaFM channels and falls back on network error', async () => {
    const okFetch = vi.fn(async () =>
      makeJsonResponse({
        channels: [
          {
            id: 'groovesalad',
            title: 'Groove Salad',
            description: 'Chilled beats',
            genre: 'ambient|electronica',
            xlimage: 'http://api.somafm.com/img3/groovesalad-400.jpg',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const fetched = await fetchSomaFmStations(okFetch);
    expect(fetched).toHaveLength(1);
    expect(fetched[0]?.id).toBe('somafm:groovesalad');
    expect(fetched[0]?.artworkUrl).toBe('https://api.somafm.com/img3/groovesalad-400.jpg');

    const errorFetch = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    const fallback = await fetchSomaFmStations(errorFetch);
    expect(fallback.length).toBeGreaterThanOrEqual(10);
  });

  it('fetches SomaFM now playing track', async () => {
    const mockFetch = vi.fn(async () =>
      makeJsonResponse({
        songs: [{ artist: 'Tycho', title: 'Awake', album: 'Awake' }],
      }),
    ) as unknown as typeof fetch;

    const track = await fetchSomaFmNowPlaying('somafm:groovesalad', mockFetch);
    expect(track?.artist).toBe('Tycho');
    expect(track?.title).toBe('Awake');
    expect(track?.stationId).toBe('somafm:groovesalad');
  });
});

describe('providers/fip-swiss-nts', () => {
  it('returns expanded curated zero-ad catalog with unique IDs, HTTPS-only URLs, and moods', () => {
    const stations = getCuratedZeroAdStations();
    const fip = stations.filter((s) => s.providerId === 'fip');
    const swiss = stations.filter((s) => s.providerId === 'swiss');
    const nts = stations.filter((s) => s.providerId === 'nts');
    const nightride = stations.filter((s) => s.providerId === 'nightride');

    expect(fip).toHaveLength(14);
    expect(swiss).toHaveLength(3);
    expect(nts).toHaveLength(18);
    expect(nightride).toHaveLength(10);

    // Extra FIP & Mouv' channels
    expect(fip.some((s) => s.id === 'fip:cultes')).toBe(true);
    expect(fip.some((s) => s.id === 'fip:sacrefrancais')).toBe(true);
    expect(fip.some((s) => s.id === 'fip:mouv')).toBe(true);

    // Radio Swiss URLs preserved
    const swissJazz = swiss.find((s) => s.id === 'swiss:jazz');
    expect(swissJazz?.streams[0]?.url).toBe('https://stream.srg-ssr.ch/m/rsj/mp3_128');
    const swissClassic = swiss.find((s) => s.id === 'swiss:classic');
    expect(swissClassic?.streams[0]?.url).toBe('https://stream.srg-ssr.ch/m/rsc_de/mp3_128');
    const swissPop = swiss.find((s) => s.id === 'swiss:pop');
    expect(swissPop?.streams[0]?.url).toBe('https://stream.srg-ssr.ch/m/rsp/mp3_128');

    // All 16 NTS Infinite Mixtapes (15 at 256k, feelings at 128k)
    const ntsMixtapes = nts.filter((s) => s.id !== 'nts:1' && s.id !== 'nts:2');
    expect(ntsMixtapes).toHaveLength(16);
    expect(ntsMixtapes.filter((s) => s.streams[0]?.bitrateKbps === 256)).toHaveLength(15);
    const feelings = nts.find((s) => s.id === 'nts:feelings');
    expect(feelings?.streams[0]?.bitrateKbps).toBe(128);
    expect(feelings?.streams[0]?.url).toBe('https://stream-mixtape-geo.ntslive.net/mixtape27');

    // Nightride FM + 4 extra 320k channels + Nightwave Plaza
    for (const extraId of ['nightride:ebsm', 'nightride:horrorsynth', 'nightride:rekt', 'nightride:rektory', 'nightride:plaza']) {
      expect(nightride.some((s) => s.id === extraId)).toBe(true);
    }

    // Audiophile, public & world expanded zero-ad networks included automatically
    expect(stations.filter((s) => s.providerId === 'rondo')).toHaveLength(1);
    expect(stations.filter((s) => s.providerId === 'fluxfm')).toHaveLength(17);
    expect(stations.filter((s) => s.providerId === 'kexp')).toHaveLength(1);
    expect(stations.filter((s) => s.providerId === 'wqxr')).toHaveLength(1);
    expect(stations.filter((s) => s.providerId === 'dublab')).toHaveLength(1);
    expect(stations.filter((s) => s.providerId === 'flacradio')).toHaveLength(6);
    expect(stations.filter((s) => s.providerId === 'francemusique')).toHaveLength(10);
    expect(stations.filter((s) => s.providerId === 'concertzender')).toHaveLength(9);
    expect(stations.filter((s) => s.providerId === 'publicradio')).toHaveLength(31);
    expect(stations.filter((s) => s.providerId === 'indieradio')).toHaveLength(9);
    expect(stations).toHaveLength(131);

    // Global invariants: unique IDs, HTTPS-only streams, verified_zero_ads, moods & metadata
    const ids = new Set(stations.map((s) => s.id));
    expect(ids.size).toBe(stations.length);
    for (const station of stations) {
      expect(station.adFreeTier).toBe('verified_zero_ads');
      expect(station.streams.length).toBeGreaterThanOrEqual(1);
      for (const stream of station.streams) {
        expect(stream.url.startsWith('https://')).toBe(true);
      }
      expect(station.moods && station.moods.length > 0).toBe(true);
      expect(station.tags.length).toBeGreaterThan(0);
      expect(station.countryCode?.length).toBe(2);
      expect(station.accentPrimary).toBeTruthy();
      expect(station.accentSecondary).toBeTruthy();
      expect(station.externalWebUrl?.startsWith('https://')).toBe(true);
    }
  });

  it('fetches FIP and NTS now playing metadata', async () => {
    const fipFetch = vi.fn(async () =>
      makeJsonResponse({
        now: {
          firstLine: { title: 'La Ritournelle' },
          secondLine: { title: 'Sébastien Tellier' },
          song: { release: { title: 'Politics' } },
          visuals: { card: { src: 'https://cdn.radiofrance.fr/art.jpg' } },
        },
      }),
    ) as unknown as typeof fetch;

    const fipTrack = await fetchFipNowPlaying('fip:jazz', fipFetch);
    expect(fipTrack?.artist).toBe('Sébastien Tellier');
    expect(fipTrack?.title).toBe('La Ritournelle');
    expect(fipTrack?.album).toBe('Politics');

    const ntsFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            channel_name: '1',
            now: {
              broadcast_title: 'Floating Points - Morning Session',
              embeds: {
                details: {
                  media: { picture_large: 'https://media.nts.live/show.jpg' },
                },
              },
            },
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const ntsTrack = await fetchNtsNowPlaying('1', ntsFetch);
    expect(ntsTrack?.artist).toBe('Floating Points');
    expect(ntsTrack?.title).toBe('Morning Session');
    expect(ntsTrack?.stationId).toBe('nts:1');
  });
});

describe('providers/audiophile-public', () => {
  it('exposes Rondo Classic FLAC (1), FluxFM 320k (17), KEXP (1), WQXR (1), and dublab (1)', () => {
    const stations = getAudiophilePublicStations();
    expect(stations).toHaveLength(21);
    expect(stations.every((s) => s.adFreeTier === 'verified_zero_ads')).toBe(true);
    expect(stations.every((s) => (s.moods?.length ?? 0) > 0)).toBe(true);

    const byId = new Map(stations.map((s) => [s.id, s]));
    expect(byId.get('rondo:klasu-pro')?.streams.map((s) => s.url)).toEqual([
      'https://iradio.fi/klasupro.flac',
      'https://iradio.fi/klasu.flac',
    ]);
    for (const slug of [
      'chillhop',
      'lofi',
      'jazzradio',
      'neoklassik',
      'live',
      'clubsandwich',
      'xjazz',
      'elektro',
      'chillout',
      'lounge',
      'indiedisco',
      'soundofberlin',
      'fluxkompensator',
      'metalfm',
      '60er',
      '70er',
      '80er',
    ]) {
      const station = byId.get(`fluxfm:${slug}`);
      expect(station?.streams[0]?.url).toBe(`https://streams.fluxfm.de/${slug}/mp3-320/audio/`);
      expect(station?.streams[0]?.bitrateKbps).toBe(320);
    }
    expect(byId.get('kexp:seattle')?.streams.map((s) => s.url)).toEqual([
      'https://kexp.streamguys1.com/kexp160.aac',
      'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
    ]);
    expect(byId.get('wqxr:classical')?.streams[0]?.url).toBe('https://stream.wqxr.org/wqxr-web');
    expect(byId.get('dublab:la')?.streams[0]?.url).toBe('https://dublab.out.airtime.pro/dublab_a');
  });

  it('fetches KEXP now playing metadata and ignores airbreak items', async () => {
    const trackFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            play_type: 'trackplay',
            artist: 'Khruangbin',
            song: 'Time (You and I)',
            album: 'Mordechai',
            release_date: '2020-06-26',
            image_uri: 'http://cdn.kexp.org/art/mordechai.jpg',
            airdate: '2026-04-01T12:00:00Z',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const track = await fetchKexpNowPlaying(trackFetch);
    expect(track).not.toBeNull();
    expect(track?.artist).toBe('Khruangbin');
    expect(track?.title).toBe('Time (You and I)');
    expect(track?.album).toBe('Mordechai');
    expect(track?.releaseYear).toBe(2020);
    expect(track?.artworkUrl).toBe('https://cdn.kexp.org/art/mordechai.jpg');
    expect(track?.stationId).toBe('kexp:seattle');
    expect(track?.providerId).toBe('kexp');

    const thumbFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            play_type: 'trackplay',
            artist: 'Fontaines D.C.',
            song: 'Starburster',
            thumbnail_uri: 'https://cdn.kexp.org/thumb.jpg',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const thumbTrack = await fetchKexpNowPlaying(thumbFetch);
    expect(thumbTrack?.artworkUrl).toBe('https://cdn.kexp.org/thumb.jpg');

    const airbreakFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [{ play_type: 'airbreak', artist: null, song: null }],
      }),
    ) as unknown as typeof fetch;

    expect(await fetchKexpNowPlaying(airbreakFetch)).toBeNull();

    const errorFetch = vi.fn(async () => makeJsonResponse({}, 500)) as unknown as typeof fetch;
    expect(await fetchKexpNowPlaying(errorFetch)).toBeNull();
  });
});

describe('providers/world-expanded', () => {
  it('exposes all 65 expanded stations across flacradio, francemusique, concertzender, publicradio, and indieradio', () => {
    const stations = getWorldExpandedStations();
    expect(stations).toHaveLength(65);

    const byProvider = (pid: Station['providerId']) => stations.filter((s) => s.providerId === pid);
    expect(byProvider('flacradio')).toHaveLength(6);
    expect(byProvider('francemusique')).toHaveLength(10);
    expect(byProvider('concertzender')).toHaveLength(9);
    expect(byProvider('publicradio')).toHaveLength(31);
    expect(byProvider('indieradio')).toHaveLength(9);

    const byId = new Map(stations.map((s) => [s.id, s]));
    expect(byId.get('flacradio:radio-calico')?.streams[0]?.codec).toBe('FLAC');
    expect(byId.get('flacradio:naim-jazz')?.streams.map((s) => s.codec)).toEqual(['FLAC', 'AAC']);
    expect(byId.get('flacradio:intense-radio')?.streams.map((s) => s.codec)).toEqual(['FLAC', 'MP3']);
    expect(byId.get('publicradio:sr-p2')?.streams.map((s) => s.codec)).toEqual([
      'FLAC',
      'MP3',
      'AAC',
    ]);
    expect(byId.get('publicradio:rne-radio3')?.streams[0]?.protocol).toBe('hls');
    expect(byId.get('publicradio:abc-classic')?.streams[0]?.protocol).toBe('hls');
    expect(byId.get('publicradio:srr-cultural')?.streams[0]).toMatchObject({
      codec: 'AAC',
      bitrateKbps: 96,
    });
    expect(byId.get('publicradio:srr-antena-satelor')?.streams[0]).toMatchObject({
      url: 'https://stream4.srr.ro:8443/antena-satelor',
      codec: 'AAC',
      bitrateKbps: 128,
    });
    expect(byId.get('indieradio:kohina')?.streams[0]).toMatchObject({
      url: 'https://kohina.duckdns.org/icecast/stream.ogg',
      codec: 'OGG',
    });

    for (const fm of byProvider('francemusique')) {
      expect(fm.streams).toHaveLength(2);
      expect(fm.streams[0]?.codec).toBe('AAC');
      expect(fm.streams[0]?.bitrateKbps).toBe(192);
      expect(fm.streams[1]?.codec).toBe('MP3');
      expect(fm.streams[1]?.bitrateKbps).toBe(128);
    }
  });

  it('fetches France Musique now playing metadata via Radio France livemeta API', async () => {
    const stations = getWorldExpandedStations();
    const jazzStation = stations.find((s) => s.id === 'francemusique:jazz')!;
    const pianoZenStation = stations.find((s) => s.id === 'francemusique:piano-zen')!;

    const okFetch = vi.fn(async (input: RequestInfo | URL) => {
      expect(String(input)).toBe('https://api.radiofrance.fr/livemeta/pull/405');
      return makeJsonResponse({
        stationId: 405,
        levels: [{ items: ['step-1'], position: 0 }],
        steps: {
          'step-1': {
            title: 'Elévation',
            authors: 'Ludivine Issambourg',
            titreAlbum: 'Supernova',
            anneeEditionMusique: 2022,
            visual: 'http://www.radiofrance.fr/s3/art.jpg',
            start: 1700000000,
          },
        },
      });
    }) as unknown as typeof fetch;

    const track = await fetchFranceMusiqueNowPlaying(jazzStation, okFetch);
    expect(track).not.toBeNull();
    expect(track?.artist).toBe('Ludivine Issambourg');
    expect(track?.title).toBe('Elévation');
    expect(track?.album).toBe('Supernova');
    expect(track?.releaseYear).toBe(2022);
    expect(track?.artworkUrl).toBe('https://www.radiofrance.fr/s3/art.jpg');
    expect(track?.stationId).toBe('francemusique:jazz');
    expect(track?.providerId).toBe('francemusique');

    // Unmapped apiId (piano-zen) cleanly returns null without fetching so ICY fallback runs
    const neverFetch = vi.fn() as unknown as typeof fetch;
    expect(await fetchFranceMusiqueNowPlaying(pianoZenStation, neverFetch)).toBeNull();
    expect(neverFetch).not.toHaveBeenCalled();

    const failFetch = vi.fn(async () => makeJsonResponse({}, 503)) as unknown as typeof fetch;
    expect(await fetchFranceMusiqueNowPlaying(jazzStation, failFetch)).toBeNull();
  });
});

describe('providers/radiobrowser', () => {
  it('provides Romanian fallback stations with corrected SRR codecs and Antena Satelor', () => {
    const ro = getRomaniaFallbackStations();
    expect(ro).toHaveLength(6);
    const cultural = ro.find((s) => s.id === 'radiobrowser:ro-cultural');
    const muzical = ro.find((s) => s.id === 'radiobrowser:ro-muzical');
    const antena = ro.find((s) => s.id === 'radiobrowser:ro-antena-satelor');
    expect(cultural?.adFreeTier).toBe('curated_protected');
    expect(cultural?.streams[0]).toMatchObject({ codec: 'AAC', bitrateKbps: 96 });
    expect(muzical?.streams[0]).toMatchObject({ codec: 'AAC', bitrateKbps: 96 });
    expect(antena?.adFreeTier).toBe('curated_protected');
    expect(antena?.streams[0]).toMatchObject({
      url: 'https://stream4.srr.ro:8443/antena-satelor',
      codec: 'AAC',
      bitrateKbps: 128,
    });
  });

  it('fails over across mirrors and enforces strictAdFree & HTTPS', async () => {
    let calls = 0;
    const failoverFetch = vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        throw new Error('mirror 1 down');
      }
      return makeJsonResponse([
        {
          stationuuid: 'uuid-1',
          name: 'Radio România Muzical',
          url_resolved: 'https://stream4.srr.ro:8443/romania-muzical',
          tags: 'classical,public radio,cultural',
          countrycode: 'RO',
          codec: 'MP3',
          bitrate: 128,
        },
        {
          stationuuid: 'uuid-2',
          name: 'Commercial Hits FM',
          url_resolved: 'https://hits.example.com/live',
          tags: 'pop,commercial',
          countrycode: 'RO',
          codec: 'AAC',
          bitrate: 128,
        },
        {
          stationuuid: 'uuid-3',
          name: 'Insecure HTTP Station',
          url_resolved: 'http://insecure.example.com/live',
          tags: 'cultural',
          countrycode: 'RO',
          codec: 'MP3',
          bitrate: 128,
        },
      ]);
    }) as unknown as typeof fetch;

    const stations = await fetchRadioBrowserStations(
      { countryCode: 'RO', strictAdFree: true },
      failoverFetch,
    );
    expect(calls).toBe(2);
    expect(stations).toHaveLength(1);
    expect(stations[0]?.name).toBe('Radio România Muzical');

    const allDownFetch = vi.fn(async () => {
      throw new Error('all down');
    }) as unknown as typeof fetch;
    const roFallback = await fetchRadioBrowserStations(
      { countryCode: 'RO', strictAdFree: true },
      allDownFetch,
    );
    expect(roFallback.length).toBeGreaterThanOrEqual(2);
    expect(roFallback.every((s) => s.adFreeTier !== 'unverified_commercial')).toBe(true);
  });
});

describe('enricher', () => {
  it('enriches metadata from iTunes API and upgrades artwork to 600x600bb', async () => {
    const itunesFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            artistName: 'Daft Punk',
            trackName: 'Veridis Quo',
            collectionName: 'Discovery',
            artworkUrl100: 'http://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
            previewUrl: 'https://audio-ssl.itunes.apple.com/preview.m4a',
            trackViewUrl: 'https://music.apple.com/track/123',
            releaseDate: '2001-03-12T08:00:00Z',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const meta = await enrichTrackMetadata('Daft Punk', 'Veridis Quo', itunesFetch);
    expect(meta.artworkUrl).toBe('https://is1-ssl.mzstatic.com/image/thumb/600x600bb.jpg');
    expect(meta.album).toBe('Discovery');
    expect(meta.releaseYear).toBe(2001);
    expect(meta.previewUrl).toBe('https://audio-ssl.itunes.apple.com/preview.m4a');
    expect(meta.appleMusicUrl).toBe('https://music.apple.com/track/123');
  });

  it('fetches lyrics from LRCLIB and handles 404 gracefully', async () => {
    const okFetch = vi.fn(async () =>
      makeJsonResponse({
        plainLyrics: 'Hello world',
        syncedLyrics: '[00:01.00] Hello world',
      }),
    ) as unknown as typeof fetch;

    const found = await fetchLrclibLyrics('Artist', 'Song', okFetch);
    expect(found.source).toBe('lrclib');
    expect(found.plainLyrics).toBe('Hello world');
    expect(found.syncedLyrics).toBe('[00:01.00] Hello world');

    const notFoundFetch = vi.fn(async () => makeJsonResponse({}, 404)) as unknown as typeof fetch;
    const missing = await fetchLrclibLyrics('Unknown', 'Track', notFoundFetch);
    expect(missing.source).toBe('none');
  });

  it('maps artist genres to Radio Browser tags and discovers bands while skipping pure genre terms', async () => {
    expect(mapArtistGenreToRadioTag('Metal')).toBe('metal');
    expect(mapArtistGenreToRadioTag('Alternative')).toBe('alternative');
    expect(mapArtistGenreToRadioTag('Hard Rock')).toBe('metal');
    expect(mapArtistGenreToRadioTag('Worldwide')).toBe('world');
    expect(mapArtistGenreToRadioTag('Afro-Pop')).toBe('afrobeat');
    expect(mapArtistGenreToRadioTag('French Pop')).toBe('chanson');
    expect(mapArtistGenreToRadioTag('Unknown Weirdness')).toBeUndefined();

    // Pure genre query must return null without calling fetch
    const neverFetch = vi.fn() as unknown as typeof fetch;
    expect(await searchArtistDiscovery('tango', neverFetch)).toBeNull();
    expect(neverFetch).not.toHaveBeenCalled();

    // Exact band match ("Metallica") with song-fallback album extraction
    const metallicaFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            artistName: 'Metallica',
            trackName: 'Master of Puppets',
            collectionName: 'Master of Puppets',
            primaryGenreName: 'Metal',
            artworkUrl100: 'http://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
            previewUrl: 'https://audio-ssl.itunes.apple.com/metallica-mop.m4a',
            trackViewUrl: 'http://music.apple.com/us/album/master-of-puppets/1',
            releaseDate: '1986-03-03T00:00:00Z',
          },
          {
            artistName: 'Metallica',
            trackName: 'Nothing Else Matters',
            collectionName: 'Metallica',
            primaryGenreName: 'Metal',
            artworkUrl100: 'http://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
            previewUrl: 'https://audio-ssl.itunes.apple.com/metallica-nem.m4a',
            releaseDate: '1991-08-12T00:00:00Z',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const metallica = await searchArtistDiscovery('Metallica', metallicaFetch);
    expect(metallica).not.toBeNull();
    expect(metallica?.name).toBe('Metallica');
    expect(metallica?.genre).toBe('Metal');
    expect(metallica?.mappedTag).toBe('metal');
    expect(metallica?.artworkUrl).toBe('https://is1-ssl.mzstatic.com/image/thumb/600x600bb.jpg');
    expect(metallica?.tracks).toHaveLength(2);
    expect(metallica?.tracks[0]?.previewUrl).toContain('metallica-mop.m4a');
    expect(metallica?.albums).toHaveLength(2);
    expect(metallica?.albums?.[0]?.title).toBe('Metallica');
    expect(metallica?.albums?.[1]?.title).toBe('Master of Puppets');
    expect(metallica?.albums?.[1]?.artworkUrl).toBe(
      'https://is1-ssl.mzstatic.com/image/thumb/600x600bb.jpg',
    );
    expect(metallica?.albums?.[1]?.appleMusicUrl).toBe(
      'https://music.apple.com/us/album/master-of-puppets/1',
    );

    // Leading "The" match ("beatles" -> "The Beatles")
    const beatlesFetch = vi.fn(async () =>
      makeJsonResponse({
        results: [
          {
            artistName: 'The Beatles',
            trackName: 'Come Together',
            primaryGenreName: 'Rock',
            previewUrl: 'https://audio-ssl.itunes.apple.com/beatles-ct.m4a',
          },
        ],
      }),
    ) as unknown as typeof fetch;

    const beatles = await searchArtistDiscovery('beatles', beatlesFetch);
    expect(beatles).not.toBeNull();
    expect(beatles?.name).toBe('The Beatles');
    expect(beatles?.mappedTag).toBe('rock');

    // Dedicated entity=album + entity=song discovery ("Shasa" / Worldwide genre)
    const shasaFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('entity=album')) {
        return makeJsonResponse({
          results: [
            {
              wrapperType: 'collection',
              collectionId: 1001,
              artistName: 'Shasa',
              collectionName: 'Horizon - Single',
              collectionViewUrl: 'https://music.apple.com/album/horizon-single/1001',
              artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/horizon/100x100bb.jpg',
              trackCount: 1,
              releaseDate: '2025-05-01T00:00:00Z',
            },
            {
              wrapperType: 'collection',
              collectionId: 1002,
              artistName: 'Shasa',
              collectionName: 'Roots & Echoes',
              collectionViewUrl: 'http://music.apple.com/album/roots-and-echoes/1002',
              artworkUrl100: 'http://is1-ssl.mzstatic.com/image/thumb/roots/100x100bb.jpg',
              trackCount: 10,
              releaseDate: '2022-09-14T00:00:00Z',
            },
            {
              wrapperType: 'collection',
              collectionId: 1003,
              artistName: 'Other Artist',
              collectionName: 'Ignore Me',
              trackCount: 12,
              releaseDate: '2024-01-01T00:00:00Z',
            },
          ],
        });
      }
      return makeJsonResponse({
        results: [
          {
            artistName: 'Shasa',
            trackName: 'Rhythm of Dawn',
            collectionName: 'Roots & Echoes',
            primaryGenreName: 'Worldwide',
            artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/roots/100x100bb.jpg',
            previewUrl: 'https://audio-ssl.itunes.apple.com/shasa-dawn.m4a',
            releaseDate: '2022-09-14T00:00:00Z',
          },
        ],
      });
    }) as unknown as typeof fetch;

    const shasa = await searchArtistDiscovery('shasa', shasaFetch);
    expect(shasa?.name).toBe('Shasa');
    expect(shasa?.genre).toBe('Worldwide');
    expect(shasa?.mappedTag).toBe('world');
    expect(shasa?.albums).toHaveLength(2);
    expect(shasa?.albums?.[0]).toEqual({
      id: '1002',
      title: 'Roots & Echoes',
      artist: 'Shasa',
      releaseYear: 2022,
      trackCount: 10,
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/roots/600x600bb.jpg',
      appleMusicUrl: 'https://music.apple.com/album/roots-and-echoes/1002',
    });
    expect(shasa?.albums?.[1]?.title).toBe('Horizon - Single');
  });
});

describe('share-utils', () => {
  it('validates https-only external URLs', () => {
    expect(isSafeExternalUrl('https://ez2listen.com/listen')).toBe(true);
    expect(isSafeExternalUrl('http://ez2listen.com')).toBe(false);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,hi')).toBe(false);
    expect(isSafeExternalUrl('not-a-url')).toBe(false);
  });

  it('builds share text, social links, and renders 1080x1080 canvas card', () => {
    const station: Station = getRadioParadiseStations()[0]!;
    const track: NowPlayingTrack = {
      canonicalKey: 'air::la femme d argent',
      title: "La Femme d'Argent",
      artist: 'Air',
      rawStreamTitle: "Air - La Femme d'Argent",
      stationId: station.id,
      stationName: station.name,
      providerId: 'radioparadise',
      startedAtIso: '2026-01-01T00:00:00.000Z',
    };

    const text = buildShareText(track, station);
    expect(text).toContain('Air');
    expect(text).toContain("La Femme d'Argent");
    expect(text).toContain(station.name);
    expect(text).toContain('https://ez2listen.com');

    const links = buildSocialShareUrls(text, 'javascript:bad()');
    expect(links.x).toContain(encodeURIComponent('https://ez2listen.com'));
    expect(links.whatsapp).toContain('https://wa.me/?text=');
    expect(links.telegram).toContain('https://t.me/share/url');
    expect(links.email).toContain('mailto:?subject=');

    const mockCtx = {
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      fillRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      clip: vi.fn(),
      drawImage: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((t: string) => ({ width: t.length * 14 })),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'center',
      textBaseline: 'alphabetic',
    };

    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
      toDataURL: vi.fn(() => 'data:image/png;base64,MOCK_PNG'),
    } as unknown as HTMLCanvasElement;

    const dataUrl = renderShareCardToCanvas(mockCanvas, { track, station });
    expect(mockCanvas.width).toBe(1080);
    expect(mockCanvas.height).toBe(1080);
    expect(dataUrl).toBe('data:image/png;base64,MOCK_PNG');
    expect(mockCtx.fillText).toHaveBeenCalledWith(
      'ez2listen.com · Free Zero-Ad Radio & Travel Soundscapes',
      540,
      948,
    );
  });

  it('builds localized Listen Together share captions and handles RadioBrowser UUID lookups', async () => {
    const station = getRadioParadiseStations()[0]!;
    const track: NowPlayingTrack = {
      canonicalKey: 'm83::midnight city',
      title: 'Midnight City',
      artist: 'M83',
      rawStreamTitle: 'M83 - Midnight City',
      stationId: station.id,
      stationName: station.name,
      providerId: 'radioparadise',
      startedAtIso: '2026-01-01T00:00:00.000Z',
    };
    const deepUrl = 'https://ez2listen.com/ro/?station=rp-main&together=1';

    const roText = buildShareText(track, station, { shareUrl: deepUrl, locale: 'ro' });
    expect(roText).toContain('Ascultăm împreună aceeași muzică');
    expect(roText).toContain('Midnight City');
    expect(roText).toContain('M83');
    expect(roText).toContain(station.name);
    expect(roText).toContain(deepUrl);
    expect(roText).not.toMatch(/[\u015f\u0163\u015e\u0162]/);

    const roStationOnly = buildShareText(null, station, { shareUrl: deepUrl, locale: 'ro' });
    expect(roStationOnly).toContain('Ascultăm împreună aceeași muzică');
    expect(roStationOnly).toContain(station.name);

    const enText = buildShareText(track, station);
    expect(enText.toLowerCase()).toContain('listen to the same music together');

    // Invalid UUID returns null without calling fetch
    const neverFetch = vi.fn<typeof fetch>();
    expect(await fetchRadioBrowserStationByUuid('not-a-uuid', neverFetch)).toBeNull();
    expect(neverFetch).not.toHaveBeenCalled();

    // Romania fallback resolves locally without calling fetch
    const roFallback = await fetchRadioBrowserStationByUuid('radiobrowser:ro-cultural', neverFetch);
    expect(roFallback?.id).toBe('radiobrowser:ro-cultural');
    expect(neverFetch).not.toHaveBeenCalled();

    // Valid UUID strips radiobrowser: prefix and falls back across mirrors
    const sampleUuid = '123e4567-e89b-12d3-a456-426614174000';
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(makeJsonResponse([], 503))
      .mockResolvedValueOnce(
        makeJsonResponse([
          {
            stationuuid: sampleUuid,
            name: 'Radio Jazz FM',
            url_resolved: 'https://stream.example.com/jazz.mp3',
            codec: 'MP3',
            bitrate: 192,
            countrycode: 'RO',
            tags: 'jazz,smooth',
          },
        ]),
      );

    const resolved = await fetchRadioBrowserStationByUuid(`radiobrowser:${sampleUuid}`, fetchMock);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain(
      `/json/stations/byuuid/${sampleUuid}`,
    );
    expect(resolved?.id).toBe(`radiobrowser:${sampleUuid}`);
    expect(resolved?.name).toBe('Radio Jazz FM');
    expect(resolved?.streams[0]?.url).toBe('https://stream.example.com/jazz.mp3');
  });
});

describe('export-utils', () => {
  const sampleSongs: LikedSong[] = [
    {
      canonicalKey: 'bonobo::kerala',
      title: 'Kerala, "Live"\nVersion',
      artist: 'Bonobo',
      rawStreamTitle: 'Bonobo - Kerala',
      album: 'Migration',
      releaseYear: 2017,
      stationId: 'radioparadise:main',
      stationName: 'Radio Paradise — Main Mix',
      providerId: 'radioparadise',
      startedAtIso: '2026-01-01T10:00:00.000Z',
      likedAtIso: '2026-01-01T10:01:00.000Z',
      userTags: ['chill'],
      userNote: 'Great intro',
    },
    {
      canonicalKey: 'bonobo::kerala',
      title: 'Kerala, "Live"\nVersion',
      artist: 'Bonobo',
      rawStreamTitle: 'Bonobo - Kerala',
      album: 'Migration',
      releaseYear: 2017,
      stationId: 'radioparadise:main',
      stationName: 'Radio Paradise — Main Mix',
      providerId: 'radioparadise',
      startedAtIso: '2026-01-02T10:00:00.000Z',
      likedAtIso: '2026-01-02T10:01:00.000Z',
      userTags: ['focus'],
    },
  ];

  it('dedupes liked songs merging tags and preserving notes', () => {
    const deduped = dedupeLikedSongs(sampleSongs);
    expect(deduped).toHaveLength(1);
    expect(deduped[0]?.userTags).toEqual(['chill', 'focus']);
    expect(deduped[0]?.userNote).toBe('Great intro');
    expect(deduped[0]?.likedAtIso).toBe('2026-01-02T10:01:00.000Z');
  });

  it('exports RFC-4180 CSV, JSON, and TXT formats cleanly', () => {
    const csv = exportLikedSongsCsv(sampleSongs);
    expect(csv).toContain('"Kerala, ""Live""\nVersion"');
    expect(csv).toContain('\r\n');

    const json = exportLikedSongsJson(sampleSongs);
    const parsed = JSON.parse(json) as LikedSong[];
    expect(parsed).toHaveLength(1);

    const txt = exportLikedSongsTxt(sampleSongs);
    expect(txt).toContain('Bonobo — Kerala');

    const bundle = exportLikedSongs(sampleSongs, 'csv');
    expect(bundle.extension).toBe('csv');
    expect(bundle.mimeType).toContain('text/csv');
    expect(bundle.content).toBe(csv);
  });
});
