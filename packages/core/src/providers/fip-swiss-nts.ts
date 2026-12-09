import { buildCanonicalTrackKey, normalizeTrackText, parseStreamTitle } from '../track-parser';
import type { NowPlayingTrack, Station } from '../types';
import { getAudiophilePublicStations } from './audiophile-public';
import { getWorldExpandedStations } from './world-expanded';

interface FipChannelDef {
  slug: string;
  streamPrefix: string;
  apiId: string;
  name: string;
  brandName?: string;
  externalWebUrl?: string;
  description: string;
  tags: string[];
  moods: string[];
}

const FIP_CHANNELS: readonly FipChannelDef[] = [
  {
    slug: 'live',
    streamPrefix: 'fip',
    apiId: '7',
    name: 'FIP — Live',
    description: 'Radio France flagship eclectic station — jazz, chanson, world, rock, and soul with zero ads.',
    tags: ['eclectic', 'french', 'jazz', 'soul', 'ad-free'],
    moods: ['discovery', 'chill', 'morning'],
  },
  {
    slug: 'jazz',
    streamPrefix: 'fipjazz',
    apiId: '65',
    name: 'FIP Jazz',
    description: 'Curated modern and classic jazz selections from Radio France with zero commercials.',
    tags: ['jazz', 'french', 'ad-free'],
    moods: ['lounge', 'calm', 'focus'],
  },
  {
    slug: 'groove',
    streamPrefix: 'fipgroove',
    apiId: '66',
    name: 'FIP Groove',
    description: 'Funk, soul, R&B, disco, and rare grooves curated by FIP programmers.',
    tags: ['groove', 'funk', 'soul', 'ad-free'],
    moods: ['warm', 'energy', 'chill'],
  },
  {
    slug: 'rock',
    streamPrefix: 'fiprock',
    apiId: '64',
    name: 'FIP Rock',
    description: 'Indie, classic, garage, and alternative rock curated with zero ad breaks.',
    tags: ['rock', 'indie', 'alternative', 'ad-free'],
    moods: ['energy', 'discovery', 'morning'],
  },
  {
    slug: 'electro',
    streamPrefix: 'fipelectro',
    apiId: '74',
    name: 'FIP Electro',
    description: 'House, downtempo, ambient, and electronic gems from Radio France.',
    tags: ['electronic', 'downtempo', 'house', 'ad-free'],
    moods: ['focus', 'coding', 'night'],
  },
  {
    slug: 'world',
    streamPrefix: 'fipworld',
    apiId: '69',
    name: 'FIP Monde',
    description: 'Global music, Afrobeat, Bossa Nova, and world sounds without commercials.',
    tags: ['world', 'global', 'latin', 'afrobeat', 'ad-free'],
    moods: ['warm', 'sunny', 'discovery'],
  },
  {
    slug: 'hiphop',
    streamPrefix: 'fiphiphop',
    apiId: '95',
    name: 'FIP Hip-Hop',
    description: 'Classic boom-bap, jazz rap, and contemporary hip-hop curated by FIP.',
    tags: ['hip-hop', 'rap', 'beats', 'ad-free'],
    moods: ['energy', 'chill', 'night'],
  },
  {
    slug: 'pop',
    streamPrefix: 'fippop',
    apiId: '78',
    name: 'FIP Pop',
    description: 'Sophisticated indie pop, synth-pop, and timeless pop records.',
    tags: ['pop', 'indie-pop', 'ad-free'],
    moods: ['morning', 'sunny', 'chill'],
  },
  {
    slug: 'metal',
    streamPrefix: 'fipmetal',
    apiId: '77',
    name: 'FIP Metal',
    description: 'Heavy, stoner, doom, and progressive metal curated by Radio France.',
    tags: ['metal', 'rock', 'ad-free'],
    moods: ['heavy', 'energy', 'night'],
  },
  {
    slug: 'nouveautes',
    streamPrefix: 'fipnouveautes',
    apiId: '70',
    name: 'FIP Nouveautés',
    description: 'Fresh new releases and emerging artists handpicked by FIP.',
    tags: ['new-releases', 'eclectic', 'indie', 'ad-free'],
    moods: ['discovery', 'morning', 'energy'],
  },
  {
    slug: 'reggae',
    streamPrefix: 'fipreggae',
    apiId: '71',
    name: 'FIP Reggae',
    description: 'Roots reggae, dub, rocksteady, and ska with zero interruptions.',
    tags: ['reggae', 'dub', 'roots', 'ad-free'],
    moods: ['chill', 'warm', 'sunny'],
  },
  {
    slug: 'cultes',
    streamPrefix: 'fipcultes',
    apiId: 'fipcultes',
    name: 'FIP Cultes',
    description: 'Timeless iconic tracks, classics, and landmark recordings curated by FIP — 0% ads.',
    tags: ['classics', 'eclectic', 'retro', 'french', 'ad-free'],
    moods: ['nostalgia', 'warm', 'chill'],
  },
  {
    slug: 'sacrefrancais',
    streamPrefix: 'fipsacrefrancais',
    apiId: 'fipsacrefrancais',
    name: 'FIP Sacré Français !',
    description: 'French-language chanson, French touch, indie, and pop treasures curated by FIP — 0% ads.',
    tags: ['chanson', 'french', 'indie', 'pop', 'ad-free'],
    moods: ['warm', 'chill', 'morning'],
  },
  {
    slug: 'mouv',
    streamPrefix: 'mouv',
    apiId: '6',
    name: "Mouv' — Radio France",
    brandName: "Mouv' — Radio France",
    externalWebUrl: 'https://www.radiofrance.fr/mouv',
    description: 'Radio France urban music station dedicated to hip-hop, rap, R&B, and afro sounds — 0% ads.',
    tags: ['hip-hop', 'rap', 'rnb', 'french', 'ad-free'],
    moods: ['energy', 'party', 'night'],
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
    moods: ['lounge', 'morning', 'warm'],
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
    moods: ['calm', 'focus', 'sleep'],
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
    moods: ['chill', 'morning', 'sunny'],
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
    moods: ['discovery', 'energy', 'night'],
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
    moods: ['discovery', 'chill', 'night'],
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
  {
    id: 'nts:slow-focus',
    providerId: 'nts',
    remoteId: 'slow-focus',
    slug: 'slow-focus',
    name: 'NTS — Slow Focus',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Meditative, relaxing and beatless: ambient, drone and ragas.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['ambient', 'drone', 'ragas', 'beatless', 'ad-free'],
    moods: ['calm', 'sleep', 'focus'],
    accentPrimary: '#6366F1',
    accentSecondary: '#0F172A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/slow-focus',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:100-percent-hip-hop',
    providerId: 'nts',
    remoteId: '100-percent-hip-hop',
    slug: '100-percent-hip-hop',
    name: 'NTS — Low Key',
    brandName: 'NTS Infinite Mixtapes',
    description: "Keeping it simple with lo-fi hip-hop and smooth R'n'B.",
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['lofi', 'hip-hop', 'rnb', 'smooth', 'ad-free'],
    moods: ['chill', 'focus'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/100-percent-hip-hop',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape2',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:expansions',
    providerId: 'nts',
    remoteId: 'expansions',
    slug: 'expansions',
    name: 'NTS — Expansions',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Jazz and its many mind-expanding variations.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['jazz', 'spiritual-jazz', 'fusion', 'cosmic', 'ad-free'],
    moods: ['jazz', 'deep', 'focus'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/expansions',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:poolside',
    providerId: 'nts',
    remoteId: 'poolside',
    slug: 'poolside',
    name: 'NTS — Poolside',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Balearic, boogie, and sophisti-pop for poolsides, beaches and car stereos.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['balearic', 'boogie', 'sophisti-pop', 'chill', 'ad-free'],
    moods: ['chill', 'sunny'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0C4A6E',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/poolside',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape4',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:4-to-the-floor',
    providerId: 'nts',
    remoteId: '4-to-the-floor',
    slug: '4-to-the-floor',
    name: 'NTS — 4 To The Floor',
    brandName: 'NTS Infinite Mixtapes',
    description: 'House and techno from past to present.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['house', 'techno', 'electronic', 'club', 'ad-free'],
    moods: ['energy', 'club'],
    accentPrimary: '#EC4899',
    accentSecondary: '#831843',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/4-to-the-floor',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape5',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:memory-lane',
    providerId: 'nts',
    remoteId: 'memory-lane',
    slug: 'memory-lane',
    name: 'NTS — Memory Lane',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Turn on, tune in, drop out.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['psychedelic', 'folk', 'classic-rock', 'eclectic', 'ad-free'],
    moods: ['nostalgia', 'warm'],
    accentPrimary: '#F59E0B',
    accentSecondary: '#78350F',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/memory-lane',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape6',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:island-time',
    providerId: 'nts',
    remoteId: 'island-time',
    slug: 'island-time',
    name: 'NTS — Island Time',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Easy skanking - reggae, dub, and plenty more.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['reggae', 'dub', 'ska', 'roots', 'ad-free'],
    moods: ['chill', 'warm'],
    accentPrimary: '#10B981',
    accentSecondary: '#064E3B',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/island-time',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape21',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:rap-house',
    providerId: 'nts',
    remoteId: 'rap-house',
    slug: 'rap-house',
    name: 'NTS — Rap House',
    brandName: 'NTS Infinite Mixtapes',
    description: '808s and champagne.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['hip-hop', 'trap', 'rap', '808', 'ad-free'],
    moods: ['energy', 'night'],
    accentPrimary: '#9333EA',
    accentSecondary: '#3B0764',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/rap-house',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape22',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:field-recordings',
    providerId: 'nts',
    remoteId: 'field-recordings',
    slug: 'field-recordings',
    name: 'NTS — Field Recordings',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Natural ambience from NTS listeners around the world.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['field-recordings', 'nature', 'ambient', 'soundscape', 'ad-free'],
    moods: ['sleep', 'calm'],
    accentPrimary: '#14B8A6',
    accentSecondary: '#134E4A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/field-recordings',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape23',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:sweat',
    providerId: 'nts',
    remoteId: 'sweat',
    slug: 'sweat',
    name: 'NTS — Sweat',
    brandName: 'NTS Infinite Mixtapes',
    description: 'A new wave of international party music.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['club', 'global-bass', 'dance', 'afrobeats', 'ad-free'],
    moods: ['energy', 'party'],
    accentPrimary: '#F97316',
    accentSecondary: '#7C2D12',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/sweat',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape24',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:the-tube',
    providerId: 'nts',
    remoteId: 'the-tube',
    slug: 'the-tube',
    name: 'NTS — The Tube',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Oddball post-punk, industrial provocation, and minimal wave.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['post-punk', 'industrial', 'minimal-wave', 'darkwave', 'ad-free'],
    moods: ['dark', 'night'],
    accentPrimary: '#64748B',
    accentSecondary: '#0F172A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/the-tube',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape26',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:feelings',
    providerId: 'nts',
    remoteId: 'feelings',
    slug: 'feelings',
    name: 'NTS — Feelings',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Sweet soul, gospel, boogie, and beyond.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['soul', 'gospel', 'boogie', 'rnb', 'ad-free'],
    moods: ['warm', 'soul'],
    accentPrimary: '#F43F5E',
    accentSecondary: '#881337',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/feelings',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape27',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  },
  {
    id: 'nts:labyrinth',
    providerId: 'nts',
    remoteId: 'labyrinth',
    slug: 'labyrinth',
    name: 'NTS — Labyrinth',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Enter the void.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['experimental', 'techno', 'leftfield', 'electronic', 'ad-free'],
    moods: ['dark', 'focus'],
    accentPrimary: '#4F46E5',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/labyrinth',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape31',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:the-pit',
    providerId: 'nts',
    remoteId: 'the-pit',
    slug: 'the-pit',
    name: 'NTS — The Pit',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Behold the songs of the ancient metal bards.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['metal', 'doom', 'heavy', 'rock', 'ad-free'],
    moods: ['heavy', 'dark'],
    accentPrimary: '#DC2626',
    accentSecondary: '#450A0A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/the-pit',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape34',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:sheet-music',
    providerId: 'nts',
    remoteId: 'sheet-music',
    slug: 'sheet-music',
    name: 'NTS — Sheet Music',
    brandName: 'NTS Infinite Mixtapes',
    description: 'The best of classical and contemporary composition.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['classical', 'contemporary', 'orchestral', 'soundtrack', 'ad-free'],
    moods: ['calm', 'focus'],
    accentPrimary: '#60A5FA',
    accentSecondary: '#1E3A8A',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/sheet-music',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape35',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
      },
    ],
  },
  {
    id: 'nts:otaku',
    providerId: 'nts',
    remoteId: 'otaku',
    slug: 'otaku',
    name: 'NTS — Otaku',
    brandName: 'NTS Infinite Mixtapes',
    description: 'Video game and anime soundtracks, for fanboys and fangirls.',
    countryCode: 'GB',
    adFreeTier: 'verified_zero_ads',
    tags: ['vgm', 'anime', 'soundtrack', 'electronic', 'ad-free'],
    moods: ['focus', 'coding'],
    accentPrimary: '#A855F7',
    accentSecondary: '#3B0764',
    externalWebUrl: 'https://www.nts.live/infinite-mixtapes/otaku',
    streams: [
      {
        url: 'https://stream-mixtape-geo.ntslive.net/mixtape36',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 256,
        label: 'MP3 256 kbps',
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
    moods: ['coding', 'night', 'energy'],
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
    moods: ['chill', 'focus', 'night'],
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
    moods: ['coding', 'focus', 'night'],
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
    moods: ['focus', 'chill', 'night'],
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
    moods: ['dark', 'energy', 'night'],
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
    id: 'nightride:ebsm',
    providerId: 'nightride',
    remoteId: 'ebsm',
    slug: 'ebsm',
    name: 'Nightride FM — EBSM',
    brandName: 'Nightride FM',
    description: 'High-impact EBM, industrial, and dark-electro electronics at 320 kbps — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['ebm', 'industrial', 'dark-electro', 'coding', 'ad-free'],
    moods: ['dark', 'coding', 'energy'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/ebsm.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:horrorsynth',
    providerId: 'nightride',
    remoteId: 'horrorsynth',
    slug: 'horrorsynth',
    name: 'Nightride FM — Horrorsynth',
    brandName: 'Nightride FM',
    description: 'Cinematic horrorsynth, slasherwave, and dark analog scores at 320 kbps — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['horrorsynth', 'darksynth', 'cinematic', 'night', 'ad-free'],
    moods: ['dark', 'night', 'focus'],
    accentPrimary: '#DC2626',
    accentSecondary: '#450A0A',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/horrorsynth.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:rekt',
    providerId: 'nightride',
    remoteId: 'rekt',
    slug: 'rekt',
    name: 'Nightride FM — Rekt',
    brandName: 'Nightride FM',
    description: 'High-energy drum & bass, dubstep, and cyberpunk bass music at 320 kbps — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['electronic', 'drum-and-bass', 'dubstep', 'cyberpunk', 'ad-free'],
    moods: ['energy', 'coding', 'club'],
    accentPrimary: '#A855F7',
    accentSecondary: '#3B0764',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/rekt.mp3',
        protocol: 'icecast',
        codec: 'MP3',
        bitrateKbps: 320,
        label: 'MP3 320 kbps',
      },
    ],
  },
  {
    id: 'nightride:rektory',
    providerId: 'nightride',
    remoteId: 'rektory',
    slug: 'rektory',
    name: 'Nightride FM — Rektory',
    brandName: 'Nightride FM',
    description: 'Underground breaks, bass, and futuristic electronic rhythms at 320 kbps — 0% ads.',
    countryCode: 'US',
    adFreeTier: 'verified_zero_ads',
    tags: ['electronic', 'breaks', 'underground', 'bass', 'ad-free'],
    moods: ['energy', 'night', 'club'],
    accentPrimary: '#7C3AED',
    accentSecondary: '#2E1065',
    externalWebUrl: 'https://nightride.fm',
    streams: [
      {
        url: 'https://stream.nightride.fm/rektory.mp3',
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
    moods: ['chill', 'nostalgia', 'night'],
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

function cloneStation(station: Station): Station {
  return {
    ...station,
    tags: [...station.tags],
    ...(station.moods ? { moods: [...station.moods] } : {}),
    streams: station.streams.map((stream) => ({ ...stream })),
  };
}

export function getCuratedZeroAdStations(): Station[] {
  const fipStations: Station[] = FIP_CHANNELS.map((ch) => ({
    id: `fip:${ch.slug}`,
    providerId: 'fip',
    remoteId: ch.apiId,
    slug: ch.slug,
    name: ch.name,
    brandName: ch.brandName ?? 'FIP — Radio France',
    description: ch.description,
    countryCode: 'FR',
    adFreeTier: 'verified_zero_ads',
    tags: [...ch.tags],
    moods: [...ch.moods],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
    externalWebUrl: ch.externalWebUrl ?? 'https://www.radiofrance.fr/fip',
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
    ...SWISS_STATIONS.map(cloneStation),
    ...NTS_STATIONS.map(cloneStation),
    ...NIGHTRIDE_STATIONS.map(cloneStation),
    ...getAudiophilePublicStations(),
    ...getWorldExpandedStations(),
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
