import { buildCanonicalTrackKey, normalizeTrackText, parseStreamTitle } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';
import { getAudiophilePublicStations } from './audiophile-public';

interface FipChannelDef {
  slug: string;
  streamPrefix: string;
  apiId: string;
  name: string;
  description: string;
  tags: string[];
}

const FIP_CHANNELS: readonly FipChannelDef[] = [
  {
    slug: 'live',
    streamPrefix: 'fip',
    apiId: '7',
    name: 'FIP — Live',
    description: 'Radio France flagship eclectic station — jazz, chanson, world, rock, and soul with zero ads.',
    tags: ['eclectic', 'french', 'jazz', 'soul', 'ad-free'],
  },
  {
    slug: 'jazz',
    streamPrefix: 'fipjazz',
    apiId: '65',
    name: 'FIP Jazz',
    description: 'Curated modern and classic jazz selections from Radio France with zero commercials.',
    tags: ['jazz', 'french', 'ad-free'],
  },
  {
    slug: 'groove',
    streamPrefix: 'fipgroove',
    apiId: '66',
    name: 'FIP Groove',
    description: 'Funk, soul, R&B, disco, and rare grooves curated by FIP programmers.',
    tags: ['groove', 'funk', 'soul', 'ad-free'],
  },
  {
    slug: 'rock',
    streamPrefix: 'fiprock',
    apiId: '64',
    name: 'FIP Rock',
    description: 'Indie, classic, garage, and alternative rock curated with zero ad breaks.',
    tags: ['rock', 'indie', 'alternative', 'ad-free'],
  },
  {
    slug: 'electro',
    streamPrefix: 'fipelectro',
    apiId: '74',
    name: 'FIP Electro',
    description: 'House, downtempo, ambient, and electronic gems from Radio France.',
    tags: ['electronic', 'downtempo', 'house', 'ad-free'],
  },
  {
    slug: 'world',
    streamPrefix: 'fipworld',
    apiId: '69',
    name: 'FIP Monde',
    description: 'Global music, Afrobeat, Bossa Nova, and world sounds without commercials.',
    tags: ['world', 'global', 'latin', 'afrobeat', 'ad-free'],
  },
  {
    slug: 'hiphop',
    streamPrefix: 'fiphiphop',
    apiId: '95',
    name: 'FIP Hip-Hop',
    description: 'Classic boom-bap, jazz rap, and contemporary hip-hop curated by FIP.',
    tags: ['hip-hop', 'rap', 'beats', 'ad-free'],
  },
  {
    slug: 'pop',
    streamPrefix: 'fippop',
    apiId: '78',
    name: 'FIP Pop',
    description: 'Sophisticated indie pop, synth-pop, and timeless pop records.',
    tags: ['pop', 'indie-pop', 'ad-free'],
  },
  {
    slug: 'metal',
    streamPrefix: 'fipmetal',
    apiId: '77',
    name: 'FIP Metal',
    description: 'Heavy, stoner, doom, and progressive metal curated by Radio France.',
    tags: ['metal', 'rock', 'ad-free'],
  },
  {
    slug: 'nouveautes',
    streamPrefix: 'fipnouveautes',
    apiId: '70',
    name: 'FIP Nouveautés',
    description: 'Fresh new releases and emerging artists handpicked by FIP.',
    tags: ['new-releases', 'eclectic', 'indie', 'ad-free'],
  },
  {
    slug: 'reggae',
    streamPrefix: 'fipreggae',
    apiId: '71',
    name: 'FIP Reggae',
    description: 'Roots reggae, dub, rocksteady, and ska with zero interruptions.',
    tags: ['reggae', 'dub', 'roots', 'ad-free'],
  },
] as const;

const SWISS_STATIONS: readonly Station[] = [
  {
    id: 'swiss:jazz',
    providerId: 'swiss',
    remoteId: 'rsj',
    slug: 'jazz',
    name: 'Radio Swiss Jazz',
    brandName: 'Radio Swiss',
    description: 'Pure jazz, soul, and blues from Swiss public broadcasting — 0% ads, 0% talk.',
    countryCode: 'CH',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'soul', 'blues', 'morning', 'ad-free'],
    accentPrimary: '#2563EB',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.radioswissjazz.ch',
    streams: [
      {
        url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
      {
        url: 'https://stream.srg-ssr.ch/m/rsj/aacp_96',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 96,
        label: 'AAC+ 96 kbps',
      },
    ],
  },
  {
    id: 'swiss:classic',
    providerId: 'swiss',
    remoteId: 'rsc_de',
    slug: 'classic',
    name: 'Radio Swiss Classic',
    brandName: 'Radio Swiss',
    description: 'Uninterrupted classical masterpieces from SRG SSR — zero commercials, zero presenters.',
    countryCode: 'CH',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'calm', 'focus', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.radioswissclassic.ch',
    streams: [
      {
        url: 'https://stream.srg-ssr.ch/m/rsc_de/mp3_128',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
      {
        url: 'https://stream.srg-ssr.ch/m/rsc_de/aacp_96',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 96,
        label: 'AAC+ 96 kbps',
      },
    ],
  },
  {
    id: 'swiss:pop',
    providerId: 'swiss',
    remoteId: 'rsp',
    slug: 'pop',
    name: 'Radio Swiss Pop',
    brandName: 'Radio Swiss',
    description: 'Relaxed pop and soft-rock favorites from Swiss public radio with zero ads.',
    countryCode: 'CH',
    adFreeTier: 'verified_zero_ads',
    tags: ['pop', 'soft-rock', 'chill', 'ad-free'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    externalWebUrl: 'https://www.radioswisspop.ch',
    streams: [
      {
        url: 'https://stream.srg-ssr.ch/m/rsp/mp3_128',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
      {
        url: 'https://stream.srg-ssr.ch/m/rsp/aacp_96',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 96,
        label: 'AAC+ 96 kbps',
      },
    ],
  },
] as const;

const NTS_STATIONS: readonly Station[] = [
  {
    id: 'nts:1',
    providerId: 'nts',
    remoteId: '1',
    slug: '1',
    name: 'NTS Radio — Channel 1',
    brandName: 'NTS Radio',
    description: 'Global underground radio broadcasting live from London and worldwide — 0% ads.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['underground', 'electronic', 'eclectic', 'live', 'ad-free'],
    accentPrimary: '#6366F1',
    accentSecondary: '#0F172A',
    externalWebUrl: 'https://www.nts.live',
    streams: [
      {
        url: 'https://stream-relay-geo.ntslive.net/stream',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'NTS 1 Live',
      },
    ],
  },
  {
    id: 'nts:2',
    providerId: 'nts',
    remoteId: '2',
    slug: '2',
    name: 'NTS Radio — Channel 2',
    brandName: 'NTS Radio',
    description: 'Second live channel from NTS exploring leftfield, ambient, jazz, and club sounds.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['underground', 'ambient', 'club', 'live', 'ad-free'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.nts.live',
    streams: [
      {
        url: 'https://stream-relay-geo.ntslive.net/stream2',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'NTS 2 Live',
      },
    ],
  },
] as const;

const NIGHTRIDE_STATIONS: readonly Station[] = [
  {
    id: 'nightride:nightride',
    providerId: 'nightride',
    remoteId: 'nightride',
    slug: 'nightride',
    name: 'Nightride FM — Synthwave',
    brandName: 'Nightride FM',
    description: 'High-bitrate 320 kbps Synthwave, Outrun, and Retrowave with zero ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['synthwave', 'retrowave', 'coding', 'night', 'ad-free'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/nightride.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
      {
        url: 'https://stream.nightride.fm/nightride.m4a',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 320,
        label: 'AAC 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:chillsynth',
    providerId: 'nightride',
    remoteId: 'chillsynth',
    slug: 'chillsynth',
    name: 'Nightride FM — Chillsynth',
    brandName: 'Nightride FM',
    description: 'Warm nostalgic chillsynth and dreamy analog synths for late-night focus.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['chillsynth', 'synthwave', 'chill', 'focus', 'ad-free'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0F172A',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/chillsynth.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
      {
        url: 'https://stream.nightride.fm/chillsynth.m4a',
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 320,
        label: 'AAC 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:datawave',
    providerId: 'nightride',
    remoteId: 'datawave',
    slug: 'datawave',
    name: 'Nightride FM — Datawave',
    brandName: 'Nightride FM',
    description: 'Cyberpunk, electro, and futuristic datawave grooves at 320 kbps.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['datawave', 'cyberpunk', 'electronic', 'coding', 'ad-free'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#172554',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/datawave.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:spacesynth',
    providerId: 'nightride',
    remoteId: 'spacesynth',
    slug: 'spacesynth',
    name: 'Nightride FM — Spacesynth',
    brandName: 'Nightride FM',
    description: 'Cosmic spacesynth and interstellar electronic melodies without ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['spacesynth', 'space', 'synthwave', 'ad-free'],
    accentPrimary: '#7DD3FC',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/spacesynth.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:darksynth',
    providerId: 'nightride',
    remoteId: 'darksynth',
    slug: 'darksynth',
    name: 'Nightride FM — Darksynth',
    brandName: 'Nightride FM',
    description: 'High-energy darksynth and industrial cyberpunk electronics.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['darksynth', 'cyberpunk', 'electronic', 'ad-free'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/darksynth.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:plaza',
    providerId: 'nightride',
    remoteId: 'plaza',
    slug: 'plaza',
    name: 'Nightwave Plaza',
    brandName: 'Nightwave Plaza',
    description: '24/7 Vaporwave, Future Funk, and Lo-Fi aesthetic radio with zero ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['vaporwave', 'lofi', 'chill', 'aesthetic', 'ad-free'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#312E81',
    externalWebUrl: 'https://plaza.one',
    streams: [
      {
        url: 'https://radio.plaza.one/mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
      {
        url: 'https://radio.plaza.one/ogg',
        protocol: 'icecast',
        codec: 'OGG',
        bitrateKbps: 96,
        label: 'OGG Opus',
      },
    ],
  },
] as const;

export function getCuratedZeroAdStations(): Station[] {
  const fipStations: Station[] = FIP_CHANNELS.map((ch) => ({
    id: `fip:${ch.slug}`,
    providerId: 'fip',
    remoteId: ch.apiId,
    slug: ch.slug,
    name: ch.name,
    brandName: 'FIP — Radio France',
    description: ch.description,
    countryCode: 'FR',
    adFreeTier: 'verified_zero_ads',
    tags: [...ch.tags],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.radiofrance.fr/fip',
    streams: [
      {
        url: `https://icecast.radiofrance.fr/${ch.streamPrefix}-hifi.aac`,
        protocol: 'icecast',
        codec: 'AAC',
        bitrateKbps: 192,
        label: 'AAC 192 kbps (Hi-Fi)',
      },
      {
        url: `https://icecast.radiofrance.fr/${ch.streamPrefix}-midfi.mp3`,
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  }));

  return [
    ...fipStations,
    ...SWISS_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...NTS_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...NIGHTRIDE_STATIONS.map((s) => ({ ...s, tags: [...s.tags], streams: [...s.streams] })),
    ...getAudiophilePublicStations(),
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

export async function fetchFipNowPlaying(
  slug: string,
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  const cleanSlug = slug.trim().toLowerCase().replace(/^fip:/, '') || 'live';
  const channel = FIP_CHANNELS.find((c) => c.slug === cleanSlug || c.apiId === cleanSlug) ?? FIP_CHANNELS[0];
  if (!channel) {
    return null;
  }

  try {
    const url = `https://www.radiofrance.fr/api/v2.0/stations/fip/webradios/${encodeURIComponent(channel.streamPrefix)}`;
    const response = await fetchImpl(url, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload)) {
      return null;
    }

    let artist = '';
    let title = '';
    let album: string | undefined;
    let artworkUrl: string | undefined;

    if (isRecord(payload.now)) {
      const now = payload.now;
      const firstLine = isRecord(now.firstLine) ? readString(now.firstLine.title) : undefined;
      const secondLine = isRecord(now.secondLine) ? readString(now.secondLine.title) : undefined;
      title = normalizeTrackText(firstLine ?? '');
      artist = normalizeTrackText(secondLine ?? '');
      if (isRecord(now.song)) {
        const songTitle = readString(now.song.title);
        if (songTitle) {
          title = normalizeTrackText(songTitle);
        }
        if (isRecord(now.song.release)) {
          album = readString(now.song.release.title);
        }
      }
      if (isRecord(now.visuals) && isRecord(now.visuals.card)) {
        artworkUrl = readString(now.visuals.card.src);
      } else {
        artworkUrl = readString(now.cover);
      }
    } else {
      artist = normalizeTrackText(readString(payload.artist) ?? '');
      title = normalizeTrackText(readString(payload.title) ?? '');
      album = readString(payload.album);
      artworkUrl = readString(payload.artworkUrl) ?? readString(payload.cover);
    }

    if (!title && !artist) {
      return null;
    }

    const rawStreamTitle = artist && title ? `${artist} - ${title}` : title || artist;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle,
      ...(album ? { album } : {}),
      ...(artworkUrl ? { artworkUrl: artworkUrl.replace(/^http:\/\//i, 'https://') } : {}),
      stationId: `fip:${channel.slug}`,
      stationName: channel.name,
      providerId: 'fip',
      startedAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function fetchNtsNowPlaying(
  channel: '1' | '2',
  fetchImpl: typeof fetch = fetch,
): Promise<NowPlayingTrack | null> {
  try {
    const response = await fetchImpl('https://www.nts.live/api/v2/live', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !Array.isArray(payload.results)) {
      return null;
    }

    const match = payload.results.find((entry) => {
      if (!isRecord(entry)) {
        return false;
      }
      return String(entry.channel_name ?? '') === channel;
    });

    if (!isRecord(match) || !isRecord(match.now)) {
      return null;
    }

    const broadcastTitle = readString(match.now.broadcast_title);
    if (!broadcastTitle) {
      return null;
    }

    const parsed = parseStreamTitle(broadcastTitle);
    let artworkUrl: string | undefined;
    if (isRecord(match.now.embeds) && isRecord(match.now.embeds.details) && isRecord(match.now.embeds.details.media)) {
      artworkUrl =
        readString(match.now.embeds.details.media.picture_large) ??
        readString(match.now.embeds.details.media.picture_medium);
    }

    const artist = parsed.artist || 'NTS Live';
    const title = parsed.title || broadcastTitle;

    return {
      canonicalKey: buildCanonicalTrackKey(artist, title),
      title,
      artist,
      rawStreamTitle: broadcastTitle,
      ...(artworkUrl ? { artworkUrl: artworkUrl.replace(/^http:\/\//i, 'https://') } : {}),
      stationId: `nts:${channel}`,
      stationName: `NTS Radio — Channel ${channel}`,
      providerId: 'nts',
      startedAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
