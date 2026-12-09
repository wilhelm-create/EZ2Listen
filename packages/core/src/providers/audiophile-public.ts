import { buildCanonicalTrackKey, normalizeTrackText } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';

const RONDO_STATIONS: readonly Station[] = [
  {
    id: 'rondo:klasu-pro',
    providerId: 'rondo',
    remoteId: 'klasu-pro',
    slug: 'klasu-pro',
    name: 'Rondo Classic Klasu Pro',
    brandName: 'Rondo Classic',
    description: 'Lossless FLAC classical, baroque, and chamber recordings from Finland — 0% ads.',
    countryCode: 'FI',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'audiophile', 'flac', 'piano', 'calm', 'ad-free'],
    moods: ['calm', 'focus', 'sleep'],
    accentPrimary: '#60A5FA',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://rondo.fi',
    streams: [
      {
        url: 'https://iradio.fi/klasupro.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'FLAC Lossless',
      },
      {
        url: 'https://iradio.fi/klasu.flac',
        protocol: 'icecast',
        codec: 'FLAC',
        label: 'FLAC Mirror',
      },
    ],
  },
] as const;

const FLUXFM_STATIONS: readonly Station[] = [
  {
    id: 'fluxfm:chillhop',
    providerId: 'fluxfm',
    remoteId: 'chillhop',
    slug: 'chillhop',
    name: 'FluxFM — Chillhop',
    brandName: 'FluxFM Berlin',
    description: 'Warm chillhop beats, lo-fi grooves, and downtempo instrumentals at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['chill', 'chillhop', 'lofi', 'beats', 'focus', 'ad-free'],
    moods: ['chill', 'focus', 'coding'],
    accentPrimary: '#818CF8',
    accentSecondary: '#3730A3',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/chillhop/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:lofi',
    providerId: 'fluxfm',
    remoteId: 'lofi',
    slug: 'lofi',
    name: 'FluxFM — Lo-Fi Focus',
    brandName: 'FluxFM Berlin',
    description: 'Soft study beats and mellow lo-fi soundtracks for deep work & travel — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['lofi', 'lo-fi', 'focus', 'study', 'chill', 'ad-free'],
    moods: ['focus', 'chill', 'coding'],
    accentPrimary: '#A78BFA',
    accentSecondary: '#4C1D95',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/lofi/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:jazzradio',
    providerId: 'fluxfm',
    remoteId: 'jazzradio',
    slug: 'jazzradio',
    name: 'FluxFM — Jazzradio',
    brandName: 'FluxFM Berlin',
    description: 'Curated modern jazz, soul-jazz, and lounge classics at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'lounge', 'soul', 'chill', 'ad-free'],
    moods: ['lounge', 'chill', 'warm'],
    accentPrimary: '#F472B6',
    accentSecondary: '#831843',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/jazzradio/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:neoklassik',
    providerId: 'fluxfm',
    remoteId: 'neoklassik',
    slug: 'neoklassik',
    name: 'FluxFM — Neo-Klassik',
    brandName: 'FluxFM Berlin',
    description: 'Modern piano, ambient strings, and contemporary classical calm at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'piano', 'neoclassical', 'calm', 'sleep', 'ad-free'],
    moods: ['calm', 'sleep', 'focus'],
    accentPrimary: '#7DD3FC',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/neoklassik/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:live',
    providerId: 'fluxfm',
    remoteId: 'live',
    slug: 'live',
    name: 'FluxFM — Berlin Live',
    brandName: 'FluxFM Berlin',
    description: 'FluxFM Berlin flagship indie, alternative, and eclectic discovery stream at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['indie', 'alternative', 'berlin', 'eclectic', 'ad-free'],
    moods: ['discovery', 'morning', 'energy'],
    accentPrimary: '#F43F5E',
    accentSecondary: '#881337',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/live/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:clubsandwich',
    providerId: 'fluxfm',
    remoteId: 'clubsandwich',
    slug: 'clubsandwich',
    name: 'FluxFM — Clubsandwich',
    brandName: 'FluxFM Berlin',
    description: 'Berlin electronic, house, techno, and club sets at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['electronic', 'house', 'techno', 'club', 'ad-free'],
    moods: ['club', 'energy', 'night'],
    accentPrimary: '#EC4899',
    accentSecondary: '#831843',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/clubsandwich/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:xjazz',
    providerId: 'fluxfm',
    remoteId: 'xjazz',
    slug: 'xjazz',
    name: 'FluxFM — XJAZZ',
    brandName: 'FluxFM Berlin',
    description: 'Contemporary Berlin nu-jazz, neo-soul, and modern jazz festival vibes at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'nu-jazz', 'neo-soul', 'modern-jazz', 'ad-free'],
    moods: ['lounge', 'focus', 'warm'],
    accentPrimary: '#F59E0B',
    accentSecondary: '#78350F',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/xjazz/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:elektro',
    providerId: 'fluxfm',
    remoteId: 'elektro',
    slug: 'elektro',
    name: 'FluxFM — ElektroFlux',
    brandName: 'FluxFM Berlin',
    description: 'Indie-electro, synth, and sleek Berlin electronic grooves at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['electronic', 'indie-electro', 'synth', 'ad-free'],
    moods: ['coding', 'energy', 'night'],
    accentPrimary: '#06B6D4',
    accentSecondary: '#164E63',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/elektro/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:chillout',
    providerId: 'fluxfm',
    remoteId: 'chillout',
    slug: 'chillout',
    name: 'FluxFM — Chillout',
    brandName: 'FluxFM Berlin',
    description: 'Downtempo, ambient, and relaxing electronic textures at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['chill', 'downtempo', 'ambient', 'relax', 'ad-free'],
    moods: ['chill', 'calm', 'sleep'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/chillout/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:lounge',
    providerId: 'fluxfm',
    remoteId: 'lounge',
    slug: 'lounge',
    name: 'FluxFM — FluxLounge',
    brandName: 'FluxFM Berlin',
    description: 'Smooth lounge, downtempo, and late-night bar selections at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['lounge', 'downtempo', 'chill', 'bar', 'ad-free'],
    moods: ['lounge', 'chill', 'night'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#3B0764',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/lounge/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:indiedisco',
    providerId: 'fluxfm',
    remoteId: 'indiedisco',
    slug: 'indiedisco',
    name: 'FluxFM — Indie Disco',
    brandName: 'FluxFM Berlin',
    description: 'Upbeat indie dance, synth-pop, and nu-disco floorfillers at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['indie', 'dance', 'synth-pop', 'party', 'ad-free'],
    moods: ['party', 'energy', 'sunny'],
    accentPrimary: '#D946EF',
    accentSecondary: '#701A75',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/indiedisco/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:soundofberlin',
    providerId: 'fluxfm',
    remoteId: 'soundofberlin',
    slug: 'soundofberlin',
    name: 'FluxFM — Sound of Berlin',
    brandName: 'FluxFM Berlin',
    description: 'Curated Berlin electronic, indie, and local club culture at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['berlin', 'electronic', 'indie', 'club', 'ad-free'],
    moods: ['discovery', 'night', 'club'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/soundofberlin/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:fluxkompensator',
    providerId: 'fluxfm',
    remoteId: 'fluxkompensator',
    slug: 'fluxkompensator',
    name: 'FluxFM — FluxKompensator',
    brandName: 'FluxFM Berlin',
    description: 'Alternative classics, retro indie anthems, and guitar rock at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['alternative', 'retro', 'indie-classics', 'rock', 'ad-free'],
    moods: ['nostalgia', 'energy', 'morning'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/fluxkompensator/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:metalfm',
    providerId: 'fluxfm',
    remoteId: 'metalfm',
    slug: 'metalfm',
    name: 'FluxFM — MetalFM',
    brandName: 'FluxFM Berlin',
    description: 'Heavy metal, hard rock, and riff-driven power at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['metal', 'hard-rock', 'heavy', 'ad-free'],
    moods: ['heavy', 'energy', 'dark'],
    accentPrimary: '#DC2626',
    accentSecondary: '#450A0A',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/metalfm/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:60er',
    providerId: 'fluxfm',
    remoteId: '60er',
    slug: '60er',
    name: 'FluxFM — 60er',
    brandName: 'FluxFM Berlin',
    description: 'Golden 1960s oldies, classic rock, beat, and vintage soul at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['60s', 'oldies', 'classic-rock', 'soul', 'ad-free'],
    moods: ['nostalgia', 'warm', 'sunny'],
    accentPrimary: '#F59E0B',
    accentSecondary: '#78350F',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/60er/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:70er',
    providerId: 'fluxfm',
    remoteId: '70er',
    slug: '70er',
    name: 'FluxFM — 70er',
    brandName: 'FluxFM Berlin',
    description: '1970s classic rock, funk, disco, and analog grooves at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['70s', 'classic-rock', 'funk', 'disco', 'ad-free'],
    moods: ['nostalgia', 'warm', 'energy'],
    accentPrimary: '#EA580C',
    accentSecondary: '#7C2D12',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/70er/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'fluxfm:80er',
    providerId: 'fluxfm',
    remoteId: '80er',
    slug: '80er',
    name: 'FluxFM — 80er',
    brandName: 'FluxFM Berlin',
    description: '1980s new wave, synth-pop, post-punk, and retro hits at 320 kbps — 0% ads.',
    countryCode: 'DE',
    adFreeTier: 'verified_zero_ads',
    tags: ['80s', 'new-wave', 'synth-pop', 'retro', 'ad-free'],
    moods: ['nostalgia', 'energy', 'night'],
    accentPrimary: '#A855F7',
    accentSecondary: '#3B0764',
    externalWebUrl: 'https://www.fluxfm.de',
    streams: [
      {
        url: 'https://streams.fluxfm.de/80er/mp3-320/audio/',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
] as const;

const PUBLIC_NONPROFIT_NETWORKS: readonly Station[] = [
  {
    id: 'kexp:seattle',
    providerId: 'kexp',
    remoteId: 'seattle',
    slug: 'seattle',
    name: 'KEXP 90.3 FM Seattle',
    brandName: 'KEXP',
    description: 'Non-profit listener-powered Seattle music discovery radio — 0% commercial spots.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['indie', 'alternative', 'eclectic', 'discovery', 'live', 'ad-free'],
    moods: ['discovery', 'morning', 'energy'],
    accentPrimary: '#F472B6',
    accentSecondary: '#4C1D95',
    externalWebUrl: 'https://www.kexp.org',
    streams: [
      {
        url: 'https://kexp.streamguys1.com/kexp160.aac',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 160,
        label: 'AAC 160 kbps',
      },
      {
        url: 'https://kexp-mp3-128.streamguys1.com/kexp128.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  },
  {
    id: 'wqxr:classical',
    providerId: 'wqxr',
    remoteId: 'classical',
    slug: 'classical',
    name: 'WQXR New York Public Classical',
    brandName: 'WQXR',
    description: 'New York Public Radio classical music stream — listener-supported with zero ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'public-radio', 'orchestral', 'calm', 'ad-free'],
    moods: ['calm', 'focus', 'sleep'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.wqxr.org',
    streams: [
      {
        url: 'https://stream.wqxr.org/wqxr-web',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3/AAC Web Stream',
      },
    ],
  },
  {
    id: 'dublab:la',
    providerId: 'dublab',
    remoteId: 'la',
    slug: 'la',
    name: 'dublab Los Angeles',
    brandName: 'dublab',
    description: 'Non-profit Los Angeles radio exploring chill, soul, ambient, and future roots — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['chill', 'soul', 'ambient', 'electronic', 'eclectic', 'ad-free'],
    moods: ['chill', 'discovery', 'night'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://www.dublab.com',
    streams: [
      {
        url: 'https://dublab.out.airtime.pro/dublab_a',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 192,
        label: 'MP3 192 kbps',
      },
    ],
  },
] as const;

function cloneStation(station: Station): Station {
  return {
    ...station,
    tags: [...station.tags],
    ...(station.moods ? { moods: [...station.moods] } : {}),
    streams: station.streams.map((stream) => ({ ...stream })),
  };
}

export function getAudiophilePublicStations(): Station[] {
  return [
    ...RONDO_STATIONS.map(cloneStation),
    ...FLUXFM_STATIONS.map(cloneStation),
    ...PUBLIC_NONPROFIT_NETWORKS.map(cloneStation),
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

export async function fetchKexpNowPlaying(
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  try {
    const response = await fetchImpl('https://api.kexp.org/v2/plays/?format=json&limit=1', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.results) || payload.results.length === 0) {
      return null;
    }

    const latest = payload.results[0];
    if (!isRecord(latest)) {
      return null;
    }

    const playType = readString(latest.play_type)?.toLowerCase();
    if (playType === 'airbreak') {
      return null;
    }

    const artist = normalizeTrackText(readString(latest.artist) ?? '');
    const title = normalizeTrackText(readString(latest.song) ?? '');
    if (!artist && !title) {
      return null;
    }

    const album = readString(latest.album);
    const rawArtwork = readString(latest.image_uri) ?? readString(latest.thumbnail_uri);
    const artworkUrl = rawArtwork ? rawArtwork.replace(/^http:\/\//i, 'https://') : undefined;
    const releaseDate = readString(latest.release_date);
    const parsedYear = releaseDate ? Number.parseInt(releaseDate.slice(0, 4), 10) : Number.NaN;
    const releaseYear =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= 2100
        ? parsedYear
        : undefined;

    const rawStreamTitle = artist && title ? `${artist} - ${title}` : title || artist;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle,
      ...(album ? { album } : {}),
      ...(releaseYear !== undefined ? { releaseYear } : {}),
      ...(artworkUrl ? { artworkUrl } : {}),
      stationId: 'kexp:seattle',
      stationName: 'KEXP 90.3 FM Seattle',
      providerId: 'kexp',
      startedAtIso: readString(latest.airdate) ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
