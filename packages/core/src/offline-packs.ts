import type {
  OfflinePackCatalogItem,
  OfflinePackTrack,
  RadioParadiseResolvedBlock,
} from './types';

const RP_BLOCK_DEFAULTS = {
  source: 'radioparadise-block',
  estimatedTrackCount: 8,
  estimatedMinutes: 30,
  estimatedSizeMb: 72,
  licenseName: 'Radio Paradise Listener-Supported',
  licenseUrl: 'https://radioparadise.com',
  attributionText: 'Radio Paradise Official Offline Block (AAC 320k)',
  desktopOnly: true,
  commercialSafe: false,
} as const;

/** Curated offline audio packs for Web + Desktop (Archive.org CC) and Desktop-only (Radio Paradise blocks). */
export const CURATED_OFFLINE_PACKS: readonly OfflinePackCatalogItem[] = [
  {
    id: 'ia:DWK123',
    source: 'archive-cc',
    archiveIdentifier: 'DWK123',
    title: 'ProleteR — Electro-Swing & Jazz Hop',
    subtitle: 'Curses From Past Times (LP)',
    description: 'Upbeat vintage-sampled jazz-hop and electro-swing instrumentals for long drives and creative sessions.',
    moodTag: 'Jazz-Hop',
    licenseName: 'CC BY-NC-ND 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
    attributionText: 'ProleteR — Dusted Wax Kingdom (DWK123)',
    artworkUrl: 'https://archive.org/services/img/DWK123',
    estimatedMinutes: 48,
    estimatedSizeMb: 68,
    estimatedTrackCount: 12,
    desktopOnly: false,
    commercialSafe: false,
  },
  {
    id: 'ia:DWK217',
    source: 'archive-cc',
    archiveIdentifier: 'DWK217',
    title: 'Boogie Belgique — Nightwalker Chill-Hop',
    subtitle: 'Nightwalker (Vol. 1)',
    description: 'Warm nocturnal trip-hop and mellow brass-infused beats curated for late-night listening.',
    moodTag: 'Chill-Hop',
    licenseName: 'CC BY-NC-ND 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
    attributionText: 'Boogie Belgique — Dusted Wax Kingdom (DWK217)',
    artworkUrl: 'https://archive.org/services/img/DWK217',
    estimatedMinutes: 77,
    estimatedSizeMb: 95,
    estimatedTrackCount: 15,
    desktopOnly: false,
    commercialSafe: false,
  },
  {
    id: 'ia:NS050',
    source: 'archive-cc',
    archiveIdentifier: 'NS050',
    title: 'No-Source — Acoustic & Ambient Roadtrip',
    subtitle: 'Another Day, Another Way',
    description: 'Gentle acoustic guitar sketches and organic ambient textures ideal for offline travel.',
    moodTag: 'Acoustic',
    licenseName: 'CC BY-NC-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    attributionText: 'No-Source Netlabel (NS050)',
    artworkUrl: 'https://archive.org/services/img/NS050',
    estimatedMinutes: 45,
    estimatedSizeMb: 64,
    estimatedTrackCount: 15,
    desktopOnly: false,
    commercialSafe: false,
  },
  {
    id: 'ia:musopen-chopin',
    source: 'archive-cc',
    archiveIdentifier: 'musopen-chopin',
    title: 'Chopin — Complete Piano Collection',
    subtitle: 'Musopen Classical Piano',
    description: 'Public-domain solo piano nocturnes, preludes, and etudes performed by Aaron Dunn for Musopen.',
    moodTag: 'Classical Piano',
    licenseName: 'CC0 Public Domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    attributionText: 'Aaron Dunn / Musopen (CC0)',
    artworkUrl: 'https://archive.org/services/img/musopen-chopin',
    estimatedMinutes: 39,
    estimatedSizeMb: 55,
    estimatedTrackCount: 22,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:Vkrsnl037CandlegravityAMomentForMyself',
    source: 'archive-cc',
    archiveIdentifier: 'Vkrsnl037CandlegravityAMomentForMyself',
    title: 'Candlegravity — Calm Flight & Focus',
    subtitle: 'A Moment for Myself',
    description: 'Minimalist ambient soundscapes crafted for deep focus, flights, and quiet rest.',
    moodTag: 'Ambient',
    licenseName: 'CC BY-NC-ND 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
    attributionText: 'Candlegravity — VKRSNL037',
    artworkUrl: 'https://archive.org/services/img/Vkrsnl037CandlegravityAMomentForMyself',
    estimatedMinutes: 30,
    estimatedSizeMb: 42,
    estimatedTrackCount: 6,
    desktopOnly: false,
    commercialSafe: false,
  },
  {
    id: 'ia:DWK031',
    source: 'archive-cc',
    archiveIdentifier: 'DWK031',
    title: 'Aydio — Downtempo Lounge',
    subtitle: 'Deltitnu EP',
    description: 'Smooth downtempo lounge grooves and atmospheric electronica for relaxed offline playback.',
    moodTag: 'Downtempo',
    licenseName: 'CC BY-NC-ND 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-nd/3.0/',
    attributionText: 'Aydio — Dusted Wax Kingdom (DWK031)',
    artworkUrl: 'https://archive.org/services/img/DWK031',
    estimatedMinutes: 22,
    estimatedSizeMb: 32,
    estimatedTrackCount: 4,
    desktopOnly: false,
    commercialSafe: false,
  },
  {
    id: 'ia:OpenGoldbergVariations',
    source: 'archive-cc',
    archiveIdentifier: 'OpenGoldbergVariations',
    title: 'J.S. Bach — The Open Goldberg Variations',
    subtitle: 'BWV 988 (Kimiko Ishizaka, Piano)',
    description: "Studio-recorded Bösendorfer grand piano performance of Bach's Goldberg Variations dedicated to the public domain.",
    moodTag: 'Classical Piano',
    licenseName: 'CC0 1.0 Public Domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    attributionText: 'Kimiko Ishizaka — Open Goldberg Project (CC0)',
    artworkUrl: 'https://archive.org/services/img/OpenGoldbergVariations',
    estimatedMinutes: 82,
    estimatedSizeMb: 98,
    estimatedTrackCount: 31,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:bach-well-tempered-clavier-book-1',
    source: 'archive-cc',
    archiveIdentifier: 'bach-well-tempered-clavier-book-1',
    title: 'J.S. Bach — Well-Tempered Clavier, Book 1',
    subtitle: '24 Preludes & Fugues (Kimiko Ishizaka)',
    description: "Complete Book 1 of Bach's timeless solo piano preludes and fugues in public-domain studio quality.",
    moodTag: 'Classical Piano',
    licenseName: 'Public Domain Mark 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    attributionText: 'Kimiko Ishizaka — Open Well-Tempered Clavier (PDM 1.0)',
    artworkUrl: 'https://archive.org/services/img/bach-well-tempered-clavier-book-1',
    estimatedMinutes: 109,
    estimatedSizeMb: 122,
    estimatedTrackCount: 48,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:cassetteur-art-of-the-fugue-v1',
    source: 'archive-cc',
    archiveIdentifier: 'cassetteur-art-of-the-fugue-v1',
    title: 'J.S. Bach — The Art of the Fugue',
    subtitle: 'BWV 1080 (Kimiko Ishizaka, Piano)',
    description: 'Contemplative counterpoint and solo piano fugues recorded in studio fidelity under CC0.',
    moodTag: 'Classical Piano',
    licenseName: 'CC0 1.0 Public Domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    attributionText: 'Kimiko Ishizaka — Art of the Fugue (CC0)',
    artworkUrl: 'https://archive.org/services/img/cassetteur-art-of-the-fugue-v1',
    estimatedMinutes: 78,
    estimatedSizeMb: 94,
    estimatedTrackCount: 20,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:Antonio11BeethovenSonatas',
    source: 'archive-cc',
    archiveIdentifier: 'Antonio11BeethovenSonatas',
    title: 'Beethoven — Moonlight & Appassionata Sonatas',
    subtitle: 'Solo Piano Sonatas (CC0)',
    description: "Expressive solo piano recordings of Beethoven's Moonlight and Appassionata sonatas.",
    moodTag: 'Classical Piano',
    licenseName: 'CC0 1.0 Public Domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    attributionText: 'Antonio11 — Beethoven Piano Sonatas (CC0)',
    artworkUrl: 'https://archive.org/services/img/Antonio11BeethovenSonatas',
    estimatedMinutes: 36,
    estimatedSizeMb: 34,
    estimatedTrackCount: 5,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:Vivaldi_gloria2011',
    source: 'archive-cc',
    archiveIdentifier: 'Vivaldi_gloria2011',
    title: 'Vivaldi — Gloria in D Major',
    subtitle: 'St Matthews Concert Choir (CC0)',
    description: "Uplifting Baroque choral and orchestral live concert performance of Vivaldi's Gloria.",
    moodTag: 'Baroque Classical',
    licenseName: 'CC0 1.0 Public Domain',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    attributionText: 'St Matthews Concert Choir — Vivaldi Gloria (CC0)',
    artworkUrl: 'https://archive.org/services/img/Vivaldi_gloria2011',
    estimatedMinutes: 30,
    estimatedSizeMb: 56,
    estimatedTrackCount: 11,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:TheGymnopediesIterations',
    source: 'archive-cc',
    archiveIdentifier: 'TheGymnopediesIterations',
    title: 'Erik Satie — The Gymnopédies Iterations',
    subtitle: 'Ambient Minimalist Piano (PDM 1.0)',
    description: "Gentle, hypnotic minimalist piano iterations inspired by Erik Satie's Gymnopédies for calm lobbies and reading.",
    moodTag: 'Minimalist Piano',
    licenseName: 'Public Domain Mark 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    attributionText: 'Thomas Park — Satie Gymnopédies Iterations (Treetrunk, PDM 1.0)',
    artworkUrl: 'https://archive.org/services/img/TheGymnopediesIterations',
    estimatedMinutes: 49,
    estimatedSizeMb: 60,
    estimatedTrackCount: 11,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:BeethovenSymphonyNo.7_807',
    source: 'archive-cc',
    archiveIdentifier: 'BeethovenSymphonyNo.7_807',
    title: 'Beethoven — Symphony No. 7 in A Major',
    subtitle: 'Philadelphia Orchestra / Stokowski (1927 PD)',
    description: "Historic public-domain orchestral recording of Beethoven's rhythmic Seventh Symphony.",
    moodTag: 'Classical Orchestra',
    licenseName: 'Public Domain Mark 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    attributionText: 'Philadelphia Orchestra / Leopold Stokowski (PDM 1.0)',
    artworkUrl: 'https://archive.org/services/img/BeethovenSymphonyNo.7_807',
    estimatedMinutes: 36,
    estimatedSizeMb: 83,
    estimatedTrackCount: 4,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:BrahmsSymphonyNo.1',
    source: 'archive-cc',
    archiveIdentifier: 'BrahmsSymphonyNo.1',
    title: 'Brahms — Symphony No. 1 in C Minor',
    subtitle: 'Philadelphia Orchestra / Stokowski (1927 PD)',
    description: "Historic public-domain symphonic recording of Brahms' monumental First Symphony.",
    moodTag: 'Classical Orchestra',
    licenseName: 'Public Domain Mark 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
    attributionText: 'Philadelphia Orchestra / Leopold Stokowski (PDM 1.0)',
    artworkUrl: 'https://archive.org/services/img/BrahmsSymphonyNo.1',
    estimatedMinutes: 40,
    estimatedSizeMb: 93,
    estimatedTrackCount: 4,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:leerosevere_musicforpodcasts_6',
    source: 'archive-cc',
    archiveIdentifier: 'leerosevere_musicforpodcasts_6',
    title: 'Lee Rosevere — Music For Podcasts 6',
    subtitle: 'Warm Ambient & Study Instrumentals',
    description: 'Clean, unobtrusive ambient and mellow instrumental cues crafted for creators, podcasts, and focus.',
    moodTag: 'Ambient',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionText: 'Lee Rosevere — Music For Podcasts 6 (CC BY 4.0)',
    artworkUrl: 'https://archive.org/services/img/leerosevere_musicforpodcasts_6',
    estimatedMinutes: 42,
    estimatedSizeMb: 98,
    estimatedTrackCount: 17,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:leerosevere_musicforpodcasts_5',
    source: 'archive-cc',
    archiveIdentifier: 'leerosevere_musicforpodcasts_5',
    title: 'Lee Rosevere — Music For Podcasts 5',
    subtitle: 'Lo-Fi Chill & Instrumental Beds',
    description: 'Laid-back instrumental grooves and atmospheric textures built for background listening and OBS streams.',
    moodTag: 'Lo-Fi Chill',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionText: 'Lee Rosevere — Music For Podcasts 5 (CC BY 4.0)',
    artworkUrl: 'https://archive.org/services/img/leerosevere_musicforpodcasts_5',
    estimatedMinutes: 40,
    estimatedSizeMb: 92,
    estimatedTrackCount: 17,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:bof060',
    source: 'archive-cc',
    archiveIdentifier: 'bof060',
    title: 'Grove of Whispers — The Sheltering Sky',
    subtitle: 'Long-Form Deep Ambient',
    description: 'Expansive, serene ambient soundscapes designed for deep work, flights, and quiet rest.',
    moodTag: 'Deep Ambient',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionText: 'Grove of Whispers — The Sheltering Sky (CC BY 4.0)',
    artworkUrl: 'https://archive.org/services/img/bof060',
    estimatedMinutes: 52,
    estimatedSizeMb: 88,
    estimatedTrackCount: 3,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:aquatone-mental-images',
    source: 'archive-cc',
    archiveIdentifier: 'aquatone-mental-images',
    title: 'Aquatone — Mental Images',
    subtitle: 'Chill Electronic & Atmospheric',
    description: 'Melodic chillout electronica and glowing synth pads for evening coding and lounge sessions.',
    moodTag: 'Electronic',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionText: 'Aquatone — Mental Images (CC BY 4.0)',
    artworkUrl: 'https://archive.org/services/img/aquatone-mental-images',
    estimatedMinutes: 67,
    estimatedSizeMb: 154,
    estimatedTrackCount: 12,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:Lingua_Lustra_-_Violet',
    source: 'archive-cc',
    archiveIdentifier: 'Lingua_Lustra_-_Violet',
    title: 'Lingua Lustra — Violet',
    subtitle: 'Downtempo & Dub Ambient',
    description: 'Warm analog downtempo chords and gentle dub-ambient pulses for late-night focus.',
    moodTag: 'Downtempo',
    licenseName: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    attributionText: 'Lingua Lustra — Violet (CC BY 3.0)',
    artworkUrl: 'https://archive.org/services/img/Lingua_Lustra_-_Violet',
    estimatedMinutes: 48,
    estimatedSizeMb: 110,
    estimatedTrackCount: 6,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:FNet018',
    source: 'archive-cc',
    archiveIdentifier: 'FNet018',
    title: 'Fature — Choice by Definition',
    subtitle: 'Jazz-Infused Downtempo Beats',
    description: 'Smooth jazz-inflected downtempo instrumentals and mellow beats from FatureNet.',
    moodTag: 'Jazz',
    licenseName: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    attributionText: 'Fature — FatureNet [FNet018] (CC BY 3.0)',
    artworkUrl: 'https://archive.org/services/img/FNet018',
    estimatedMinutes: 37,
    estimatedSizeMb: 86,
    estimatedTrackCount: 9,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:OrquestaDePerros-RolesYOficios',
    source: 'archive-cc',
    archiveIdentifier: 'OrquestaDePerros-RolesYOficios',
    title: 'Orquesta de Perros — Roles y Oficios',
    subtitle: 'Acoustic Latin Folk & Ensemble',
    description: 'Organic acoustic folk and warm Latin ensemble arrangements with lively storytelling spirit.',
    moodTag: 'World / Folk',
    licenseName: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    attributionText: 'Orquesta de Perros — Roles y Oficios (CC BY 3.0)',
    artworkUrl: 'https://archive.org/services/img/OrquestaDePerros-RolesYOficios',
    estimatedMinutes: 43,
    estimatedSizeMb: 63,
    estimatedTrackCount: 12,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    id: 'ia:doubleinfinity',
    source: 'archive-cc',
    archiveIdentifier: 'doubleinfinity',
    title: 'Orquesta Arrecife — Double Infinity',
    subtitle: 'Acoustic & Indie Instrumental',
    description: 'Crisp acoustic guitar and chamber-indie instrumental vignettes for relaxed daytime listening.',
    moodTag: 'Acoustic',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionText: 'Orquesta Arrecife — Double Infinity (CC BY 4.0)',
    artworkUrl: 'https://archive.org/services/img/doubleinfinity',
    estimatedMinutes: 18,
    estimatedSizeMb: 41,
    estimatedTrackCount: 9,
    desktopOnly: false,
    commercialSafe: true,
  },
  {
    ...RP_BLOCK_DEFAULTS,
    id: 'rp:block:0',
    rpChannelId: '0',
    title: 'Radio Paradise — Main Mix Offline Block',
    subtitle: '~30 min AAC 320k Eclectic Block',
    description: 'Pre-cached eclectic mix block from Radio Paradise with chapter cue metadata.',
    moodTag: 'Eclectic',
    artworkUrl: 'https://img.radioparadise.com/channels/chan-0.jpg',
  },
  {
    ...RP_BLOCK_DEFAULTS,
    id: 'rp:block:1',
    rpChannelId: '1',
    title: 'Radio Paradise — Mellow Mix Offline Block',
    subtitle: '~30 min AAC 320k Mellow Block',
    description: 'Pre-cached laid-back acoustic, ambient, and mellow block from Radio Paradise.',
    moodTag: 'Mellow',
    artworkUrl: 'https://img.radioparadise.com/channels/chan-1.jpg',
  },
  {
    ...RP_BLOCK_DEFAULTS,
    id: 'rp:block:2',
    rpChannelId: '2',
    title: 'Radio Paradise — Rock Mix Offline Block',
    subtitle: '~30 min AAC 320k Rock Block',
    description: 'Pre-cached guitar-driven alternative and classic rock block from Radio Paradise.',
    moodTag: 'Rock',
    artworkUrl: 'https://img.radioparadise.com/channels/chan-2.jpg',
  },
  {
    ...RP_BLOCK_DEFAULTS,
    id: 'rp:block:3',
    rpChannelId: '3',
    title: 'Radio Paradise — Global Mix Offline Block',
    subtitle: '~30 min AAC 320k World Block',
    description: 'Pre-cached world music, Afrobeat, and global groove block from Radio Paradise.',
    moodTag: 'World',
    artworkUrl: 'https://img.radioparadise.com/channels/chan-3.jpg',
  },
  {
    ...RP_BLOCK_DEFAULTS,
    id: 'rp:block:5',
    rpChannelId: '5',
    title: 'Radio Paradise — Beyond Mix Offline Block',
    subtitle: '~30 min AAC 320k Beyond Block',
    description: 'Pre-cached ambient, electronic, and adventurous instrumental block from Radio Paradise.',
    moodTag: 'Beyond',
    artworkUrl: 'https://img.radioparadise.com/channels/chan-0.jpg',
  },
];

/** Returns curated offline packs, excluding desktop-only packs unless `includeDesktopOnly` is true. */
export function getOfflinePackCatalog(options?: {
  includeDesktopOnly?: boolean;
}): OfflinePackCatalogItem[] {
  const includeDesktopOnly = options?.includeDesktopOnly ?? false;
  return CURATED_OFFLINE_PACKS.filter((pack) => includeDesktopOnly || !pack.desktopOnly).map(
    (pack) => ({ ...pack }),
  );
}

/** Looks up a curated offline pack by its catalog ID. */
export function getOfflinePackById(id: string): OfflinePackCatalogItem | undefined {
  const found = CURATED_OFFLINE_PACKS.find((pack) => pack.id === id);
  return found ? { ...found } : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function readFiniteNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length === 0) {
      return undefined;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

function parseArchiveLengthSeconds(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : undefined;
  }
  const str = readString(value);
  if (!str) {
    return undefined;
  }

  if (str.includes(':')) {
    const parts = str.split(':').map((part) => Number(part.trim()));
    if (parts.some((part) => !Number.isFinite(part) || part < 0)) {
      return undefined;
    }
    if (parts.length === 2) {
      return parts[0] * 60 + parts[1];
    }
    if (parts.length === 3) {
      return parts[0] * 3600 + parts[1] * 60 + parts[2];
    }
    return undefined;
  }

  const parsed = Number(str);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseTrackNumber(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  const str = readString(value);
  if (!str) {
    return undefined;
  }
  const match = /^\s*(\d+)/.exec(str);
  if (!match) {
    return undefined;
  }
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function getBaseFileName(filePath: string): string {
  const segments = filePath.split('/');
  return segments[segments.length - 1] ?? filePath;
}

function isDotfilePath(filePath: string): boolean {
  return filePath.split('/').some((segment) => segment.startsWith('.'));
}

function getNormalizedMp3Stem(filePath: string): { stem: string; isVbrDerivative: boolean } {
  const baseName = getBaseFileName(filePath);
  const withoutExt = baseName.replace(/\.mp3$/i, '');
  const isVbrDerivative = /_vbr$/i.test(withoutExt);
  const stem = withoutExt.replace(/_vbr$/i, '').trim().toLowerCase();
  return { stem, isVbrDerivative };
}

function cleanTrackText(raw: string): string {
  const withoutExt = raw.replace(/\.mp3$/i, '');
  const withoutTrackPrefix = withoutExt
    .replace(/^\s*\d{1,3}\s*[-–._]+\s*/, '')
    .replace(/^\s*0\d{1,2}\s+/, '');
  return withoutTrackPrefix.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

function cleanTrackTitleFromFilename(filePath: string): string {
  const baseName = getBaseFileName(filePath);
  const withoutExt = baseName.replace(/\.mp3$/i, '');
  const cleaned = cleanTrackText(baseName);
  return cleaned || withoutExt.replace(/_/g, ' ').trim() || baseName;
}

function cleanTrackTitle(rawTitle: string | undefined, filePath: string): string {
  if (rawTitle) {
    const cleaned = cleanTrackText(rawTitle);
    if (cleaned.length > 0) {
      return cleaned;
    }
  }
  return cleanTrackTitleFromFilename(filePath);
}

function deriveFallbackArtist(pack: OfflinePackCatalogItem, itemCreator?: string): string {
  if (itemCreator) {
    return itemCreator;
  }
  const fromAttribution = pack.attributionText.split('—')[0]?.trim();
  if (fromAttribution) {
    return fromAttribution;
  }
  const fromTitle = pack.title.split('—')[0]?.trim();
  return fromTitle || pack.attributionText;
}

interface ArchiveFileEntry {
  name: string;
  source?: string;
  format?: string;
  title?: string;
  artist?: string;
  creator?: string;
  album?: string;
  track?: unknown;
  length?: unknown;
  size?: unknown;
}

function parseArchiveFileEntry(raw: unknown): ArchiveFileEntry | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = readString(raw.name);
  if (!name) {
    return null;
  }
  return {
    name,
    source: readString(raw.source),
    format: readString(raw.format),
    title: readString(raw.title),
    artist: readString(raw.artist),
    creator: readString(raw.creator),
    album: readString(raw.album),
    track: raw.track,
    length: raw.length,
    size: raw.size,
  };
}

/** Resolves downloadable MP3 tracks for an Archive.org offline pack from its metadata API. */
export async function resolveArchivePackTracks(
  pack: OfflinePackCatalogItem,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<OfflinePackTrack[]> {
  const identifier =
    readString(pack.archiveIdentifier) ??
    (pack.id.startsWith('ia:') ? readString(pack.id.slice(3)) : undefined);
  if (!identifier) {
    throw new Error(`Archive.org pack "${pack.id}" is missing archiveIdentifier.`);
  }

  const metadataUrl = `https://archive.org/metadata/${encodeURIComponent(identifier)}`;
  const response = await fetchImpl(metadataUrl, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(
      `Archive.org metadata request failed (${response.status}) for "${identifier}".`,
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error(`Invalid Archive.org metadata response for "${identifier}".`);
  }

  const rawFiles = Array.isArray(payload.files) ? payload.files : [];
  const mp3Files = rawFiles
    .map(parseArchiveFileEntry)
    .filter((entry): entry is ArchiveFileEntry => {
      if (!entry) {
        return false;
      }
      if (isDotfilePath(entry.name)) {
        return false;
      }
      return /\.mp3$/i.test(entry.name);
    });

  const originalMp3s = mp3Files.filter((file) => file.source?.toLowerCase() === 'original');
  let selectedPool =
    originalMp3s.length > 0
      ? originalMp3s
      : mp3Files.filter(
          (file) =>
            (file.format ? /mp3/i.test(file.format) : false) || /\.mp3$/i.test(file.name),
        );

  const nonVbrStems = new Set<string>();
  for (const file of selectedPool) {
    const { stem, isVbrDerivative } = getNormalizedMp3Stem(file.name);
    if (!isVbrDerivative) {
      nonVbrStems.add(stem);
    }
  }

  selectedPool = selectedPool.filter((file) => {
    const { stem, isVbrDerivative } = getNormalizedMp3Stem(file.name);
    return !(isVbrDerivative && nonVbrStems.has(stem));
  });

  const seenStems = new Set<string>();
  const deduped: ArchiveFileEntry[] = [];
  for (const file of selectedPool) {
    const { stem } = getNormalizedMp3Stem(file.name);
    if (seenStems.has(stem)) {
      continue;
    }
    seenStems.add(stem);
    deduped.push(file);
  }

  if (deduped.length === 0) {
    throw new Error(`No downloadable MP3 tracks found for Archive.org item "${identifier}".`);
  }

  deduped.sort((a, b) => {
    const aTrack = parseTrackNumber(a.track);
    const bTrack = parseTrackNumber(b.track);
    if (aTrack !== undefined && bTrack !== undefined && aTrack !== bTrack) {
      return aTrack - bTrack;
    }
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  });

  const itemMeta = isRecord(payload.metadata) ? payload.metadata : undefined;
  const itemCreator = itemMeta ? readString(itemMeta.creator) : undefined;
  const itemAlbum = itemMeta ? readString(itemMeta.title) : undefined;
  const fallbackArtist = deriveFallbackArtist(pack, itemCreator);

  return deduped.map((file, index) => {
    const durationSeconds = parseArchiveLengthSeconds(file.length);
    const parsedSize = readFiniteNumber(file.size);
    const sizeBytes =
      parsedSize !== undefined && parsedSize >= 0 ? Math.trunc(parsedSize) : undefined;
    const encodedPath = file.name.split('/').map(encodeURIComponent).join('/');
    const remoteUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedPath}`;
    const album = file.album ?? itemAlbum ?? pack.subtitle;

    return {
      id: `${pack.id}:${index + 1}`,
      title: cleanTrackTitle(file.title, file.name),
      artist: file.artist ?? file.creator ?? fallbackArtist,
      ...(album ? { album } : {}),
      ...(durationSeconds !== undefined ? { durationSeconds } : {}),
      remoteUrl,
      fileName: getBaseFileName(file.name),
      ...(sizeBytes !== undefined ? { sizeBytes } : {}),
      artworkUrl: pack.artworkUrl,
    };
  });
}

function normalizeRadioParadiseCoverUrl(rawCover: string | undefined): string | undefined {
  if (!rawCover) {
    return undefined;
  }
  if (/^http:\/\//i.test(rawCover)) {
    return rawCover.replace(/^http:\/\//i, 'https://');
  }
  if (/^https:\/\//i.test(rawCover)) {
    return rawCover;
  }
  return `https://img.radioparadise.com/${rawCover.replace(/^\/+/, '')}`;
}

function readBlockId(payload: Record<string, unknown>): string {
  const fromBlockId =
    readString(payload.block_id) ??
    (typeof payload.block_id === 'number' && Number.isFinite(payload.block_id)
      ? String(payload.block_id)
      : undefined);
  if (fromBlockId) {
    return fromBlockId;
  }
  const fromEvent =
    readString(payload.event) ??
    (typeof payload.event === 'number' && Number.isFinite(payload.event)
      ? String(payload.event)
      : undefined);
  return fromEvent ?? 'block';
}

/** Resolves a Radio Paradise offline block (single AAC audio file + timed track cue points). */
export async function resolveRadioParadiseBlock(
  channelRemoteId: string,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<RadioParadiseResolvedBlock> {
  const channelId = channelRemoteId.trim();
  if (!channelId) {
    throw new Error('Radio Paradise channelRemoteId is required.');
  }

  const endpoint = `https://api.radioparadise.com/api/get_block?chan=${encodeURIComponent(channelId)}&bitrate=3&info=true`;
  const response = await fetchImpl(endpoint, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(
      `Radio Paradise get_block failed (${response.status}) for channel "${channelId}".`,
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error(`Invalid Radio Paradise block payload for channel "${channelId}".`);
  }

  const rawAudioUrl = readString(payload.url);
  if (!rawAudioUrl) {
    throw new Error(`Radio Paradise block for channel "${channelId}" did not include audio url.`);
  }
  const audioUrl = rawAudioUrl.replace(/^http:\/\//i, 'https://');
  const blockId = readBlockId(payload);
  const rawExt = readString(payload.ext) ?? 'm4a';
  const ext = rawExt.replace(/^\.+/, '') || 'm4a';
  const durationSeconds = Math.max(0, readFiniteNumber(payload.length) ?? 0);

  let bitrateLabel = 'AAC 320k';
  const bitrateStr = readString(payload.bitrate);
  if (bitrateStr) {
    bitrateLabel = bitrateStr;
  } else {
    const bitrateNum = readFiniteNumber(payload.bitrate);
    if (bitrateNum !== undefined && bitrateNum > 0) {
      bitrateLabel = `${Math.trunc(bitrateNum)}k`;
    }
  }

  const songEntries: Array<{ key: string; record: Record<string, unknown> }> = [];
  if (isRecord(payload.song)) {
    for (const [key, value] of Object.entries(payload.song)) {
      if (isRecord(value)) {
        songEntries.push({ key, record: value });
      }
    }
  }

  songEntries.sort((a, b) => {
    const aKeyNum = Number(a.key);
    const bKeyNum = Number(b.key);
    if (Number.isFinite(aKeyNum) && Number.isFinite(bKeyNum) && aKeyNum !== bKeyNum) {
      return aKeyNum - bKeyNum;
    }
    const aElapsed = readFiniteNumber(a.record.elapsed) ?? 0;
    const bElapsed = readFiniteNumber(b.record.elapsed) ?? 0;
    return aElapsed - bElapsed;
  });

  const blockFileName = `rp-chan-${channelId}-${blockId}.${ext}`;
  const tracks: OfflinePackTrack[] = songEntries.map(({ key, record }, index) => {
    const elapsedMs = Math.max(0, readFiniteNumber(record.elapsed) ?? 0);
    const durationMs = readFiniteNumber(record.duration);
    const trackDurationSeconds =
      durationMs !== undefined && durationMs > 0 ? durationMs / 1000 : undefined;
    const album = readString(record.album);
    const artworkUrl = normalizeRadioParadiseCoverUrl(readString(record.cover));

    return {
      id: `rp:block:${channelId}:${blockId}:${key || index}`,
      title: readString(record.title) ?? 'Untitled Track',
      artist: readString(record.artist) ?? 'Radio Paradise',
      ...(album ? { album } : {}),
      ...(trackDurationSeconds !== undefined ? { durationSeconds: trackDurationSeconds } : {}),
      remoteUrl: audioUrl,
      fileName: blockFileName,
      ...(artworkUrl ? { artworkUrl } : {}),
      cueOffsetSeconds: elapsedMs / 1000,
    };
  });

  return {
    channelId,
    blockId,
    audioUrl,
    ext,
    durationSeconds,
    bitrateLabel,
    tracks,
  };
}

/** Formats a duration in seconds as `M:SS` or `H:MM:SS`, safely handling NaN or negative values. */
export function formatOfflineDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

/** Formats a byte count into a human-readable storage string (B, KB, MB, GB). */
export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  const kb = 1024;
  const mb = kb * 1024;
  const gb = mb * 1024;

  if (bytes < kb) {
    return `${Math.round(bytes)} B`;
  }
  if (bytes < mb) {
    return `${Math.round(bytes / kb)} KB`;
  }
  if (bytes < gb) {
    return `${(bytes / mb).toFixed(1)} MB`;
  }
  return `${(bytes / gb).toFixed(1)} GB`;
}

export interface SearchArchiveCcPacksOptions {
  commercialOnly?: boolean;
  limit?: number;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}

function readFirstString(value: unknown): string | undefined {
  const direct = readString(value);
  if (direct) {
    return direct;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const candidate = readString(item);
      if (candidate) {
        return candidate;
      }
    }
  }
  return undefined;
}

function stripHtmlAndTruncate(raw: string, maxLength = 220): string {
  const plain = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLength) {
    return plain;
  }
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

function normalizeArchiveLicenseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) {
    return 'https://creativecommons.org/';
  }
  const trimmed = rawUrl.trim();
  if (/^http:\/\/creativecommons\.org\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\//i, 'https://');
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return 'https://creativecommons.org/';
}

function classifyArchiveLicense(licenseUrl: string): {
  licenseName: string;
  commercialSafe: boolean;
} {
  const lower = licenseUrl.toLowerCase();
  const versionMatch = /\/(\d+\.\d+)(?:\/|$)/.exec(lower);
  const versionSuffix = versionMatch ? ` ${versionMatch[1]}` : '';

  if (lower.includes('/publicdomain/zero')) {
    return {
      licenseName: `CC0${versionSuffix || ' 1.0'} Public Domain`,
      commercialSafe: true,
    };
  }
  if (lower.includes('/publicdomain/mark')) {
    return {
      licenseName: `Public Domain Mark${versionSuffix || ' 1.0'}`,
      commercialSafe: true,
    };
  }
  if (lower.includes('publicdomain')) {
    return {
      licenseName: 'Public Domain',
      commercialSafe: true,
    };
  }
  if (lower.includes('by-nc-nd')) {
    return {
      licenseName: `CC BY-NC-ND${versionSuffix}`,
      commercialSafe: false,
    };
  }
  if (lower.includes('by-nc-sa')) {
    return {
      licenseName: `CC BY-NC-SA${versionSuffix}`,
      commercialSafe: false,
    };
  }
  if (lower.includes('by-nc') || lower.includes('/nc/') || lower.includes('-nc')) {
    return {
      licenseName: `CC BY-NC${versionSuffix}`,
      commercialSafe: false,
    };
  }
  if (lower.includes('by-sa')) {
    return {
      licenseName: `CC BY-SA${versionSuffix}`,
      commercialSafe: true,
    };
  }
  if (lower.includes('by-nd')) {
    return {
      licenseName: `CC BY-ND${versionSuffix}`,
      commercialSafe: true,
    };
  }
  if (lower.includes('creativecommons.org/licenses/by')) {
    return {
      licenseName: `CC BY${versionSuffix}`,
      commercialSafe: true,
    };
  }
  return {
    licenseName: 'Creative Commons',
    commercialSafe: false,
  };
}

/**
 * Searches Archive.org for Creative Commons / Public Domain audio items and maps them
 * into `OfflinePackCatalogItem` entries.
 */
export async function searchArchiveCcPacks(
  query: string,
  options?: SearchArchiveCcPacksOptions,
): Promise<OfflinePackCatalogItem[]> {
  const commercialOnly = options?.commercialOnly ?? false;
  const rawLimit = options?.limit ?? 20;
  const limit = Math.max(1, Math.min(50, Math.trunc(Number.isFinite(rawLimit) ? rawLimit : 20)));
  const fetchImpl = options?.fetchImpl ?? fetch;

  const trimmedQuery = query.trim().replace(/[\r\n]+/g, ' ');
  const queryParts: string[] = [];
  if (trimmedQuery.length > 0) {
    queryParts.push(`(${trimmedQuery})`);
  }
  queryParts.push('mediatype:audio');
  queryParts.push('(licenseurl:*creativecommons* OR licenseurl:*publicdomain*)');
  if (commercialOnly) {
    queryParts.push('-licenseurl:*nc*');
  }

  const params = new URLSearchParams();
  params.set('q', queryParts.join(' AND '));
  for (const field of [
    'identifier',
    'title',
    'creator',
    'description',
    'licenseurl',
    'subject',
    'item_size',
  ]) {
    params.append('fl[]', field);
  }
  params.append('sort[]', 'downloads desc');
  params.set('rows', String(limit));
  params.set('page', '1');
  params.set('output', 'json');

  const url = `https://archive.org/advancedsearch.php?${params.toString()}`;
  const response = await fetchImpl(url, {
    signal: options?.signal,
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Archive.org search request failed (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !isRecord(payload.response) || !Array.isArray(payload.response.docs)) {
    return [];
  }

  const seenIds = new Set<string>();
  const results: OfflinePackCatalogItem[] = [];

  for (const rawDoc of payload.response.docs) {
    if (!isRecord(rawDoc)) {
      continue;
    }
    const identifier = readFirstString(rawDoc.identifier);
    if (!identifier || seenIds.has(identifier)) {
      continue;
    }

    const title = readFirstString(rawDoc.title) ?? identifier;
    const creator = readFirstString(rawDoc.creator);
    const rawDescription = readFirstString(rawDoc.description);
    const rawLicenseUrl = readFirstString(rawDoc.licenseurl);
    const licenseUrl = normalizeArchiveLicenseUrl(rawLicenseUrl);
    const { licenseName, commercialSafe } = classifyArchiveLicense(licenseUrl);

    if (commercialOnly && !commercialSafe) {
      continue;
    }

    seenIds.add(identifier);

    const rawSubject = readFirstString(rawDoc.subject);
    const moodTag =
      rawSubject && rawSubject.length <= 32 ? rawSubject : 'Archive CC';
    const itemSizeBytes = readFiniteNumber(rawDoc.item_size);
    const estimatedSizeMb =
      itemSizeBytes !== undefined && itemSizeBytes > 0
        ? Math.max(1, Math.round(itemSizeBytes / (1024 * 1024)))
        : 45;
    const estimatedMinutes = Math.max(5, Math.min(180, Math.round(estimatedSizeMb * 0.7)));
    const description = rawDescription
      ? stripHtmlAndTruncate(rawDescription)
      : `Creative Commons audio pack from Archive.org (${licenseName}).`;
    const attributionText = creator
      ? `${creator} (${licenseName})`
      : `${title} (${licenseName})`;

    results.push({
      id: `ia:${identifier}`,
      source: 'archive-cc',
      archiveIdentifier: identifier,
      title,
      subtitle: creator ?? 'Archive.org Creative Commons',
      description,
      moodTag,
      licenseName,
      licenseUrl,
      attributionText,
      artworkUrl: `https://archive.org/services/img/${encodeURIComponent(identifier)}`,
      estimatedMinutes,
      estimatedSizeMb,
      estimatedTrackCount: 8,
      desktopOnly: false,
      commercialSafe,
    });
  }

  return results;
}
