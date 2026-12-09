import type { Station } from '@ez2listen/core';

export type CategoryId =
  | 'chill-lofi'
  | 'sleep-rain'
  | 'jazz-lounge'
  | 'classical-piano'
  | 'travel-flight'
  | 'indie-rock'
  | 'electronic-synth'
  | 'world-pop'
  | 'romania';

export interface CategoryDef {
  id: CategoryId;
  title: string;
  subtitle: string;
  gradientCss: string;
  iconBgCss: string;
  accentHex: string;
}

export const RADIO_CATEGORIES: readonly CategoryDef[] = [
  {
    id: 'chill-lofi',
    title: 'Chill & Lo-Fi',
    subtitle: 'Grooves, chillhop & mellow beats',
    gradientCss:
      'linear-gradient(135deg, rgba(224, 242, 254, 0.86) 0%, rgba(238, 242, 255, 0.82) 55%, rgba(255, 255, 255, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #60A5FA, #818CF8)',
    accentHex: '#3B6DF6',
  },
  {
    id: 'sleep-rain',
    title: 'Sleep & Rain',
    subtitle: 'Brown & pink noise, rain & calm',
    gradientCss:
      'linear-gradient(135deg, rgba(237, 233, 254, 0.88) 0%, rgba(224, 231, 255, 0.84) 55%, rgba(248, 250, 252, 0.82) 100%)',
    iconBgCss: 'linear-gradient(135deg, #818CF8, #A78BFA)',
    accentHex: '#6366F1',
  },
  {
    id: 'jazz-lounge',
    title: 'Jazz & Lounge',
    subtitle: 'Pure Swiss jazz, FIP & soul',
    gradientCss:
      'linear-gradient(135deg, rgba(252, 231, 243, 0.86) 0%, rgba(243, 232, 255, 0.82) 55%, rgba(255, 255, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #F472B6, #A78BFA)',
    accentHex: '#DB2777',
  },
  {
    id: 'classical-piano',
    title: 'Classical & Piano',
    subtitle: 'FLAC strings, WQXR & neo-classical',
    gradientCss:
      'linear-gradient(135deg, rgba(238, 242, 255, 0.9) 0%, rgba(224, 242, 254, 0.82) 55%, rgba(255, 255, 255, 0.82) 100%)',
    iconBgCss: 'linear-gradient(135deg, #6366F1, #38BDF8)',
    accentHex: '#4F46E5',
  },
  {
    id: 'travel-flight',
    title: 'Travel & Flight',
    subtitle: 'Offline cabin mask, creek & focus',
    gradientCss:
      'linear-gradient(135deg, rgba(219, 234, 254, 0.88) 0%, rgba(224, 242, 254, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #38BDF8, #60A5FA)',
    accentHex: '#0284C7',
  },
  {
    id: 'indie-rock',
    title: 'Indie & Rock',
    subtitle: 'Radio Paradise FLAC, KEXP & FIP',
    gradientCss:
      'linear-gradient(135deg, rgba(255, 228, 230, 0.86) 0%, rgba(252, 231, 243, 0.82) 55%, rgba(255, 255, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #FB7185, #F472B6)',
    accentHex: '#E11D48',
  },
  {
    id: 'electronic-synth',
    title: 'Electronic & Synth',
    subtitle: 'FIP Electro, Nightride & NTS',
    gradientCss:
      'linear-gradient(135deg, rgba(243, 232, 255, 0.88) 0%, rgba(238, 242, 255, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
    accentHex: '#7C3AED',
  },
  {
    id: 'world-pop',
    title: 'World, Soul & Pop',
    subtitle: 'Global grooves, FIP, dublab & Swiss Pop',
    gradientCss:
      'linear-gradient(135deg, rgba(254, 226, 226, 0.84) 0%, rgba(252, 231, 243, 0.82) 55%, rgba(238, 242, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #F472B6, #FB7185)',
    accentHex: '#BE185D',
  },
  {
    id: 'romania',
    title: 'România',
    subtitle: 'Cultural, Muzical & Actualități',
    gradientCss:
      'linear-gradient(135deg, rgba(224, 231, 255, 0.88) 0%, rgba(219, 234, 254, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    iconBgCss: 'linear-gradient(135deg, #3B82F6, #6366F1)',
    accentHex: '#2563EB',
  },
] as const;

export function stationMatchesCategory(station: Station, categoryId: CategoryId): boolean {
  const haystack = [
    station.name,
    station.brandName ?? '',
    station.description ?? '',
    ...station.tags,
  ]
    .join(' ')
    .toLowerCase();

  switch (categoryId) {
    case 'chill-lofi':
      return (
        station.id === 'fluxfm:chillhop' ||
        station.id === 'fluxfm:lofi' ||
        station.id === 'radioparadise:mellow' ||
        station.id === 'somafm:groovesalad' ||
        station.id === 'somafm:lush' ||
        station.id === 'somafm:beatblender' ||
        station.id === 'nightride:plaza' ||
        station.id === 'soundscape:warm-fireplace' ||
        haystack.includes('chill') ||
        haystack.includes('lofi') ||
        haystack.includes('lo-fi') ||
        haystack.includes('downtempo')
      );
    case 'sleep-rain':
      return (
        station.id === 'soundscape:brown-noise' ||
        station.id === 'soundscape:pink-noise' ||
        station.id === 'soundscape:soft-rain' ||
        station.id === 'soundscape:ocean-waves' ||
        station.id === 'radioparadise:serenity' ||
        station.id === 'somafm:dronezone' ||
        station.id === 'somafm:deepspaceone' ||
        haystack.includes('sleep') ||
        haystack.includes('rain')
      );
    case 'jazz-lounge':
      return (
        station.id === 'swiss:jazz' ||
        station.id === 'fip:jazz' ||
        station.id === 'fluxfm:jazzradio' ||
        station.id === 'somafm:sonicuniverse' ||
        station.id === 'somafm:secretagent' ||
        station.id === 'radioparadise:beyond' ||
        haystack.includes('jazz') ||
        haystack.includes('lounge')
      );
    case 'classical-piano':
      return (
        station.id === 'swiss:classic' ||
        station.id === 'wqxr:classical' ||
        station.id === 'rondo:klasu-pro' ||
        station.id === 'fluxfm:neoklassik' ||
        haystack.includes('classical') ||
        haystack.includes('piano') ||
        haystack.includes('orchestral')
      );
    case 'travel-flight':
      return (
        station.providerId === 'soundscape' ||
        station.id === 'somafm:spacestation' ||
        haystack.includes('travel') ||
        haystack.includes('flight') ||
        haystack.includes('cabin')
      );
    case 'indie-rock':
      return (
        station.id === 'radioparadise:main' ||
        station.id === 'radioparadise:rock' ||
        station.id === 'kexp:seattle' ||
        station.id === 'fip:rock' ||
        station.id === 'fip:metal' ||
        station.id === 'somafm:indiepop' ||
        haystack.includes('indie') ||
        haystack.includes('rock')
      );
    case 'electronic-synth':
      return (
        station.id === 'fip:electro' ||
        station.id === 'somafm:defcon' ||
        station.id === 'nts:1' ||
        station.id === 'nts:2' ||
        (station.providerId === 'nightride' && station.id !== 'nightride:plaza') ||
        haystack.includes('electronic') ||
        haystack.includes('synthwave')
      );
    case 'world-pop':
      return (
        station.id === 'fip:live' ||
        station.id === 'fip:groove' ||
        station.id === 'fip:world' ||
        station.id === 'fip:hiphop' ||
        station.id === 'fip:reggae' ||
        station.id === 'fip:pop' ||
        station.id === 'fip:nouveautes' ||
        station.id === 'swiss:pop' ||
        station.id === 'radioparadise:global' ||
        station.id === 'dublab:la' ||
        haystack.includes('world') ||
        haystack.includes('soul') ||
        haystack.includes('groove') ||
        haystack.includes('pop')
      );
    case 'romania':
      return (
        station.countryCode?.toUpperCase() === 'RO' ||
        station.providerId === 'radiobrowser' ||
        station.tags.some((t) => t.toLowerCase() === 'romania' || t.toLowerCase() === 'ro')
      );
  }
}

export function getStationsForCategory(
  stations: readonly Station[],
  categoryId: CategoryId,
  pinnedSet: ReadonlySet<string> = new Set(),
): Station[] {
  const matched = stations.filter((station) => stationMatchesCategory(station, categoryId));
  return [...matched].sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    return a.name.localeCompare(b.name);
  });
}

export interface CategoryWithStations {
  category: CategoryDef;
  stations: Station[];
}

export function getCategoriesWithStations(
  stations: readonly Station[],
  pinnedSet: ReadonlySet<string> = new Set(),
): CategoryWithStations[] {
  return RADIO_CATEGORIES.map((category) => ({
    category,
    stations: getStationsForCategory(stations, category.id, pinnedSet),
  })).filter((entry) => entry.stations.length > 0);
}

const FEATURED_STATION_IDS = [
  'radioparadise:main',
  'swiss:jazz',
  'soundscape:brown-noise',
] as const;

export function getFeaturedStations(stations: readonly Station[]): Station[] {
  const byId = new Map(stations.map((s) => [s.id, s]));
  const picked: Station[] = [];
  for (const id of FEATURED_STATION_IDS) {
    const found = byId.get(id);
    if (found) picked.push(found);
  }
  if (picked.length < 3) {
    for (const s of stations) {
      if (!picked.some((p) => p.id === s.id)) {
        picked.push(s);
        if (picked.length >= 3) break;
      }
    }
  }
  return picked;
}
