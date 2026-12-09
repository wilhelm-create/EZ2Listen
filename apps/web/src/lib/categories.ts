import type { Station } from '@ez2listen/core';

export const LOCAL_RADIO_CATEGORY_ID = 'local-radio' as const;

export type PrimaryCategoryId =
  | 'chill-lofi'
  | 'sleep-rain'
  | 'jazz-lounge'
  | 'classical-piano'
  | 'travel-flight'
  | 'indie-rock'
  | 'electronic-synth'
  | 'world-pop'
  | typeof LOCAL_RADIO_CATEGORY_ID;

export type MoreGenreId =
  | 'tango'
  | 'salsa'
  | 'bossa-nova'
  | 'latin'
  | 'flamenco'
  | 'reggaeton'
  | 'blues'
  | 'soul'
  | 'funk'
  | 'rnb'
  | 'reggae'
  | 'hip-hop'
  | 'afrobeat'
  | 'classic-rock'
  | 'metal'
  | 'punk'
  | 'country'
  | 'folk'
  | 'celtic'
  | 'house'
  | 'techno'
  | 'trance'
  | 'drum-and-bass'
  | 'ambient'
  | 'disco'
  | 'opera'
  | 'baroque'
  | 'soundtracks'
  | 'chanson'
  | 'gospel'
  | '60s'
  | '70s'
  | '80s'
  | '90s'
  | 'kpop'
  | 'bollywood'
  | 'arabic'
  | 'greek'
  | 'meditation'
  | 'flac-lossless'
  | 'generative-music'
  | 'balkan'
  | 'synthwave'
  | 'deep-focus'
  | 'cafe-bistro';

export type CategoryId = PrimaryCategoryId | MoreGenreId;

export type MoreGenreGroup =
  | 'Latin & Dance'
  | 'Roots, Soul & Rhythm'
  | 'Rock, Metal & Folk'
  | 'Electronic & Club'
  | 'Classical, Stage & Vocal'
  | 'Decades & Global';

export interface CategoryDef {
  id: CategoryId;
  title: string;
  subtitle: string;
  gradientCss: string;
  darkGradientCss: string;
  iconBgCss: string;
  accentHex: string;
  radioBrowserTag?: string;
  group?: MoreGenreGroup;
  keywords?: readonly string[];
}

export const RADIO_CATEGORIES: readonly CategoryDef[] = [
  {
    id: 'chill-lofi',
    title: 'Chill & Lo-Fi',
    subtitle: 'Grooves, chillhop & mellow beats',
    gradientCss:
      'linear-gradient(135deg, rgba(224, 242, 254, 0.86) 0%, rgba(238, 242, 255, 0.82) 55%, rgba(255, 255, 255, 0.78) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(30, 58, 138, 0.42) 0%, rgba(49, 46, 129, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #60A5FA, #818CF8)',
    accentHex: '#3B6DF6',
  },
  {
    id: 'sleep-rain',
    title: 'Sleep & Rain',
    subtitle: 'Brown & pink noise, rain & calm',
    gradientCss:
      'linear-gradient(135deg, rgba(237, 233, 254, 0.88) 0%, rgba(224, 231, 255, 0.84) 55%, rgba(248, 250, 252, 0.82) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(76, 29, 149, 0.42) 0%, rgba(49, 46, 129, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #818CF8, #A78BFA)',
    accentHex: '#6366F1',
  },
  {
    id: 'jazz-lounge',
    title: 'Jazz & Lounge',
    subtitle: 'Pure Swiss jazz, FIP & soul',
    gradientCss:
      'linear-gradient(135deg, rgba(252, 231, 243, 0.86) 0%, rgba(243, 232, 255, 0.82) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(131, 24, 67, 0.4) 0%, rgba(88, 28, 135, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #F472B6, #A78BFA)',
    accentHex: '#DB2777',
  },
  {
    id: 'classical-piano',
    title: 'Classical & Piano',
    subtitle: 'FLAC strings, WQXR & neo-classical',
    gradientCss:
      'linear-gradient(135deg, rgba(238, 242, 255, 0.9) 0%, rgba(224, 242, 254, 0.82) 55%, rgba(255, 255, 255, 0.82) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(49, 46, 129, 0.44) 0%, rgba(12, 74, 110, 0.38) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #6366F1, #38BDF8)',
    accentHex: '#4F46E5',
  },
  {
    id: 'travel-flight',
    title: 'Travel & Flight',
    subtitle: 'Offline cabin mask, creek & focus',
    gradientCss:
      'linear-gradient(135deg, rgba(219, 234, 254, 0.88) 0%, rgba(224, 242, 254, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(12, 74, 110, 0.44) 0%, rgba(30, 58, 138, 0.38) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #38BDF8, #60A5FA)',
    accentHex: '#0284C7',
  },
  {
    id: 'indie-rock',
    title: 'Indie & Rock',
    subtitle: 'Radio Paradise FLAC, KEXP & FIP',
    gradientCss:
      'linear-gradient(135deg, rgba(255, 228, 230, 0.86) 0%, rgba(252, 231, 243, 0.82) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(136, 19, 55, 0.42) 0%, rgba(131, 24, 67, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #FB7185, #F472B6)',
    accentHex: '#E11D48',
  },
  {
    id: 'electronic-synth',
    title: 'Electronic & Synth',
    subtitle: 'FIP Electro, Nightride & NTS',
    gradientCss:
      'linear-gradient(135deg, rgba(243, 232, 255, 0.88) 0%, rgba(238, 242, 255, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(88, 28, 135, 0.44) 0%, rgba(49, 46, 129, 0.38) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
    accentHex: '#7C3AED',
  },
  {
    id: 'world-pop',
    title: 'World, Soul & Pop',
    subtitle: 'Global grooves, FIP, dublab & Swiss Pop',
    gradientCss:
      'linear-gradient(135deg, rgba(254, 226, 226, 0.84) 0%, rgba(252, 231, 243, 0.82) 55%, rgba(238, 242, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(131, 24, 67, 0.4) 0%, rgba(136, 19, 55, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #F472B6, #FB7185)',
    accentHex: '#BE185D',
  },
  {
    id: LOCAL_RADIO_CATEGORY_ID,
    title: 'Local Radio',
    subtitle: 'Popular stations in your country',
    gradientCss:
      'linear-gradient(135deg, rgba(224, 231, 255, 0.88) 0%, rgba(219, 234, 254, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(30, 64, 175, 0.44) 0%, rgba(30, 58, 138, 0.38) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #3B82F6, #6366F1)',
    accentHex: '#2563EB',
  },
] as const;

export const MORE_GENRE_GROUPS: readonly MoreGenreGroup[] = [
  'Latin & Dance',
  'Roots, Soul & Rhythm',
  'Rock, Metal & Folk',
  'Electronic & Club',
  'Classical, Stage & Vocal',
  'Decades & Global',
] as const;

interface MoreGenreSeed {
  id: MoreGenreId;
  title: string;
  subtitle: string;
  radioBrowserTag: string;
  group: MoreGenreGroup;
  keywords?: readonly string[];
  accentHex?: string;
}

const MORE_GENRE_SEEDS: readonly MoreGenreSeed[] = [
  // Latin & Dance
  {
    id: 'tango',
    title: 'Tango',
    subtitle: 'Argentine tango, milonga & bandoneón stations',
    radioBrowserTag: 'tango',
    group: 'Latin & Dance',
    keywords: ['tango', 'milonga', 'piazzolla', 'buenos aires'],
    accentHex: '#E11D48',
  },
  {
    id: 'salsa',
    title: 'Salsa',
    subtitle: 'Salsa, son cubano & tropical percussion',
    radioBrowserTag: 'salsa',
    group: 'Latin & Dance',
    keywords: ['salsa', 'cuban', 'tropical'],
    accentHex: '#DB2777',
  },
  {
    id: 'bossa-nova',
    title: 'Bossa Nova',
    subtitle: 'Rio bossa nova, samba jazz & MPB',
    radioBrowserTag: 'bossa nova',
    group: 'Latin & Dance',
    keywords: ['bossa', 'bossa nova', 'brazil', 'samba'],
    accentHex: '#4F46E5',
  },
  {
    id: 'latin',
    title: 'Latin & Bachata',
    subtitle: 'Bachata, merengue, cumbia & latin rhythms',
    radioBrowserTag: 'latin',
    group: 'Latin & Dance',
    keywords: ['latin', 'bachata', 'cumbia', 'merengue'],
    accentHex: '#E11D48',
  },
  {
    id: 'flamenco',
    title: 'Flamenco',
    subtitle: 'Spanish guitar, cante jondo & sevillanas',
    radioBrowserTag: 'flamenco',
    group: 'Latin & Dance',
    keywords: ['flamenco', 'spanish guitar'],
    accentHex: '#BE185D',
  },
  {
    id: 'reggaeton',
    title: 'Reggaeton',
    subtitle: 'Urbano, reggaeton & latin club',
    radioBrowserTag: 'reggaeton',
    group: 'Latin & Dance',
    keywords: ['reggaeton', 'urbano'],
    accentHex: '#7C3AED',
  },

  // Roots, Soul & Rhythm
  {
    id: 'blues',
    title: 'Blues',
    subtitle: 'Delta, Chicago, electric & acoustic blues',
    radioBrowserTag: 'blues',
    group: 'Roots, Soul & Rhythm',
    keywords: ['blues'],
    accentHex: '#2563EB',
  },
  {
    id: 'soul',
    title: 'Soul',
    subtitle: 'Classic Motown, neo-soul & deep soul',
    radioBrowserTag: 'soul',
    group: 'Roots, Soul & Rhythm',
    keywords: ['soul', 'motown'],
    accentHex: '#DB2777',
  },
  {
    id: 'funk',
    title: 'Funk',
    subtitle: '70s funk, boogie & rare grooves',
    radioBrowserTag: 'funk',
    group: 'Roots, Soul & Rhythm',
    keywords: ['funk', 'boogie', 'groove'],
    accentHex: '#7C3AED',
  },
  {
    id: 'rnb',
    title: 'R&B',
    subtitle: 'Contemporary R&B, smooth vocals & 90s R&B',
    radioBrowserTag: 'rnb',
    group: 'Roots, Soul & Rhythm',
    keywords: ['rnb', 'r&b'],
    accentHex: '#6366F1',
  },
  {
    id: 'reggae',
    title: 'Reggae & Dub',
    subtitle: 'Roots reggae, dub & Jamaican sound system',
    radioBrowserTag: 'reggae',
    group: 'Roots, Soul & Rhythm',
    keywords: ['reggae', 'dub', 'ska'],
    accentHex: '#3B6DF6',
  },
  {
    id: 'hip-hop',
    title: 'Hip-Hop',
    subtitle: 'Boom bap, underground beats & rap classics',
    radioBrowserTag: 'hiphop',
    group: 'Roots, Soul & Rhythm',
    keywords: ['hiphop', 'hip-hop', 'hip hop', 'rap'],
    accentHex: '#4F46E5',
  },
  {
    id: 'afrobeat',
    title: 'Afrobeat',
    subtitle: 'Afrobeats, highlife & African grooves',
    radioBrowserTag: 'afrobeat',
    group: 'Roots, Soul & Rhythm',
    keywords: ['afrobeat', 'afrobeats', 'african'],
    accentHex: '#0284C7',
  },

  // Rock, Metal & Folk
  {
    id: 'classic-rock',
    title: 'Classic Rock',
    subtitle: '60s–80s album rock & guitar anthems',
    radioBrowserTag: 'classic rock',
    group: 'Rock, Metal & Folk',
    keywords: ['classic rock', 'rock'],
    accentHex: '#E11D48',
  },
  {
    id: 'metal',
    title: 'Metal',
    subtitle: 'Heavy metal, progressive, doom & symphonic',
    radioBrowserTag: 'metal',
    group: 'Rock, Metal & Folk',
    keywords: ['metal', 'heavy metal'],
    accentHex: '#4F46E5',
  },
  {
    id: 'punk',
    title: 'Punk',
    subtitle: 'Classic punk, post-punk & garage',
    radioBrowserTag: 'punk',
    group: 'Rock, Metal & Folk',
    keywords: ['punk', 'post-punk'],
    accentHex: '#E11D48',
  },
  {
    id: 'country',
    title: 'Country & Americana',
    subtitle: 'Outlaw country, bluegrass & Americana',
    radioBrowserTag: 'country',
    group: 'Rock, Metal & Folk',
    keywords: ['country', 'americana', 'bluegrass'],
    accentHex: '#0284C7',
  },
  {
    id: 'folk',
    title: 'Folk & Acoustic',
    subtitle: 'Singer-songwriter, acoustic & traditional folk',
    radioBrowserTag: 'folk',
    group: 'Rock, Metal & Folk',
    keywords: ['folk', 'acoustic'],
    accentHex: '#3B6DF6',
  },
  {
    id: 'celtic',
    title: 'Celtic',
    subtitle: 'Irish, Scottish & Breton traditional music',
    radioBrowserTag: 'celtic',
    group: 'Rock, Metal & Folk',
    keywords: ['celtic', 'irish'],
    accentHex: '#6366F1',
  },

  // Electronic & Club
  {
    id: 'house',
    title: 'House',
    subtitle: 'Deep house, soulful house & classic club',
    radioBrowserTag: 'house',
    group: 'Electronic & Club',
    keywords: ['house', 'deep house'],
    accentHex: '#7C3AED',
  },
  {
    id: 'techno',
    title: 'Techno',
    subtitle: 'Minimal, Detroit & Berlin underground techno',
    radioBrowserTag: 'techno',
    group: 'Electronic & Club',
    keywords: ['techno', 'minimal'],
    accentHex: '#4F46E5',
  },
  {
    id: 'trance',
    title: 'Trance',
    subtitle: 'Vocal trance, progressive & uplifting',
    radioBrowserTag: 'trance',
    group: 'Electronic & Club',
    keywords: ['trance', 'progressive'],
    accentHex: '#3B6DF6',
  },
  {
    id: 'drum-and-bass',
    title: 'Drum & Bass',
    subtitle: 'Liquid DnB, jungle & breakbeat',
    radioBrowserTag: 'drum and bass',
    group: 'Electronic & Club',
    keywords: ['drum and bass', 'dnb', 'jungle'],
    accentHex: '#6366F1',
  },
  {
    id: 'ambient',
    title: 'Ambient',
    subtitle: 'Space ambient, drone & deep atmospheric',
    radioBrowserTag: 'ambient',
    group: 'Electronic & Club',
    keywords: ['ambient', 'drone', 'space'],
    accentHex: '#0284C7',
  },
  {
    id: 'disco',
    title: 'Disco & Nu-Disco',
    subtitle: '70s disco, Italo disco & Nu-Disco',
    radioBrowserTag: 'disco',
    group: 'Electronic & Club',
    keywords: ['disco', 'italo'],
    accentHex: '#DB2777',
  },

  // Classical, Stage & Vocal
  {
    id: 'opera',
    title: 'Opera',
    subtitle: 'Arias, bel canto & symphonic vocal',
    radioBrowserTag: 'opera',
    group: 'Classical, Stage & Vocal',
    keywords: ['opera', 'vocal'],
    accentHex: '#6366F1',
  },
  {
    id: 'baroque',
    title: 'Baroque',
    subtitle: 'Bach, Vivaldi, harpsichord & early music',
    radioBrowserTag: 'baroque',
    group: 'Classical, Stage & Vocal',
    keywords: ['baroque', 'early music'],
    accentHex: '#4F46E5',
  },
  {
    id: 'soundtracks',
    title: 'Film & Game OST',
    subtitle: 'Cinema scores, anime & video game soundtracks',
    radioBrowserTag: 'soundtrack',
    group: 'Classical, Stage & Vocal',
    keywords: ['soundtrack', 'cinema', 'film', 'ost'],
    accentHex: '#3B6DF6',
  },
  {
    id: 'chanson',
    title: 'Chanson & Cabaret',
    subtitle: 'French chanson, acoustic café & cabaret',
    radioBrowserTag: 'chanson',
    group: 'Classical, Stage & Vocal',
    keywords: ['chanson', 'french'],
    accentHex: '#DB2777',
  },
  {
    id: 'gospel',
    title: 'Gospel & Choir',
    subtitle: 'Gospel choirs, spirituals & sacred vocal',
    radioBrowserTag: 'gospel',
    group: 'Classical, Stage & Vocal',
    keywords: ['gospel', 'choir'],
    accentHex: '#6366F1',
  },

  // Decades & Global
  {
    id: '60s',
    title: '60s Oldies',
    subtitle: 'Sixties rock & roll, beat & motown',
    radioBrowserTag: '60s',
    group: 'Decades & Global',
    keywords: ['60s', 'sixties', 'oldies'],
    accentHex: '#3B6DF6',
  },
  {
    id: '70s',
    title: '70s Classics',
    subtitle: 'Seventies rock, soul, disco & soft hits',
    radioBrowserTag: '70s',
    group: 'Decades & Global',
    keywords: ['70s', 'seventies'],
    accentHex: '#6366F1',
  },
  {
    id: '80s',
    title: '80s Hits & Wave',
    subtitle: 'Eighties synth-pop, new wave & retro',
    radioBrowserTag: '80s',
    group: 'Decades & Global',
    keywords: ['80s', 'eighties', 'new wave'],
    accentHex: '#7C3AED',
  },
  {
    id: '90s',
    title: '90s Throwback',
    subtitle: 'Nineties grunge, eurodance & R&B',
    radioBrowserTag: '90s',
    group: 'Decades & Global',
    keywords: ['90s', 'nineties'],
    accentHex: '#DB2777',
  },
  {
    id: 'kpop',
    title: 'K-Pop & J-Pop',
    subtitle: 'Korean pop, Japanese city pop & J-Rock',
    radioBrowserTag: 'kpop',
    group: 'Decades & Global',
    keywords: ['kpop', 'k-pop', 'jpop', 'city pop'],
    accentHex: '#E11D48',
  },
  {
    id: 'bollywood',
    title: 'Bollywood & Indian',
    subtitle: 'Hindi film music, classical sitar & ghazals',
    radioBrowserTag: 'bollywood',
    group: 'Decades & Global',
    keywords: ['bollywood', 'indian', 'hindi'],
    accentHex: '#4F46E5',
  },
  {
    id: 'arabic',
    title: 'Arabic & Oriental',
    subtitle: 'Tarab, oud, rai & Middle Eastern melodies',
    radioBrowserTag: 'arabic',
    group: 'Decades & Global',
    keywords: ['arabic', 'oriental', 'oud'],
    accentHex: '#0284C7',
  },
  {
    id: 'greek',
    title: 'Greek & Mediterranean',
    subtitle: 'Laiko, rebetiko & Aegean island sounds',
    radioBrowserTag: 'greek',
    group: 'Decades & Global',
    keywords: ['greek', 'rebetiko', 'laiko'],
    accentHex: '#2563EB',
  },
  {
    id: 'meditation',
    title: 'Meditation & Yoga',
    subtitle: 'Mindfulness, healing bowls & zen soundscapes',
    radioBrowserTag: 'meditation',
    group: 'Decades & Global',
    keywords: ['meditation', 'yoga', 'zen', 'relax', 'singing bowls'],
    accentHex: '#6366F1',
  },
  {
    id: 'flac-lossless',
    title: 'FLAC Lossless',
    subtitle: 'Audiophile 16/24-bit FLAC streams with zero ads',
    radioBrowserTag: 'flac',
    group: 'Classical, Stage & Vocal',
    keywords: ['flac', 'lossless', 'audiophile', 'hi-res'],
    accentHex: '#0284C7',
  },
  {
    id: 'generative-music',
    title: '0-MB Generative Music',
    subtitle: 'Infinite offline procedural pads, Rhodes & bowls',
    radioBrowserTag: 'ambient',
    group: 'Electronic & Club',
    keywords: ['generative', 'procedural', '0-mb', 'rhodes', 'eno'],
    accentHex: '#6366F1',
  },
  {
    id: 'balkan',
    title: 'Balkan & Eastern Folk',
    subtitle: 'Balkan brass, Romanian roots & Eastern European folk',
    radioBrowserTag: 'balkan',
    group: 'Decades & Global',
    keywords: ['balkan', 'romanian', 'eastern', 'folk', 'oriental'],
    accentHex: '#EA580C',
  },
  {
    id: 'synthwave',
    title: 'Synthwave & Vaporwave',
    subtitle: 'Outrun, chillsynth, darksynth & retro neon',
    radioBrowserTag: 'synthwave',
    group: 'Electronic & Club',
    keywords: ['synthwave', 'vaporwave', 'chillsynth', 'retrowave', 'nightride'],
    accentHex: '#7C3AED',
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus & Coding',
    subtitle: '40Hz binaural, deep space drones & flow streams',
    radioBrowserTag: 'focus',
    group: 'Electronic & Club',
    keywords: ['focus', 'coding', 'study', 'binaural', 'deep', 'drone'],
    accentHex: '#3B6DF6',
  },
  {
    id: 'cafe-bistro',
    title: 'Café & Bistro',
    subtitle: 'Cozy café murmur, vinyl crackle & acoustic lounge',
    radioBrowserTag: 'lounge',
    group: 'Roots, Soul & Rhythm',
    keywords: ['cafe', 'café', 'bistro', 'vinyl', 'cozy', 'coffee'],
    accentHex: '#D97706',
  },
];

export const MORE_GENRE_CATEGORIES: readonly CategoryDef[] = MORE_GENRE_SEEDS.map((seed) => ({
  id: seed.id,
  title: seed.title,
  subtitle: seed.subtitle,
  gradientCss:
    'linear-gradient(135deg, rgba(224, 242, 254, 0.86) 0%, rgba(238, 242, 255, 0.82) 55%, rgba(255, 255, 255, 0.8) 100%)',
  darkGradientCss:
    'linear-gradient(135deg, rgba(30, 58, 138, 0.42) 0%, rgba(49, 46, 129, 0.36) 55%, rgba(15, 23, 42, 0.78) 100%)',
  iconBgCss: `linear-gradient(135deg, ${seed.accentHex ?? '#3B6DF6'}, #818CF8)`,
  accentHex: seed.accentHex ?? '#3B6DF6',
  radioBrowserTag: seed.radioBrowserTag,
  group: seed.group,
  keywords: seed.keywords,
}));

export const ALL_CATEGORIES: readonly CategoryDef[] = [
  ...RADIO_CATEGORIES,
  ...MORE_GENRE_CATEGORIES,
];

const CATEGORY_MAP = new Map<CategoryId, CategoryDef>(
  ALL_CATEGORIES.map((category) => [category.id, category]),
);

const MORE_GENRE_ID_SET = new Set<CategoryId>(MORE_GENRE_CATEGORIES.map((c) => c.id));

export function getCategoryById(id: CategoryId | null | undefined): CategoryDef | null {
  if (!id) return null;
  return CATEGORY_MAP.get(id) ?? null;
}

export function isMoreGenreCategory(id: CategoryId | null | undefined): boolean {
  if (!id) return false;
  return MORE_GENRE_ID_SET.has(id);
}

export function getMatchingMoreGenres(query: string): CategoryDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MORE_GENRE_CATEGORIES.filter((genre) => {
    if (genre.title.toLowerCase().includes(q)) return true;
    if (genre.subtitle.toLowerCase().includes(q)) return true;
    if (genre.radioBrowserTag?.toLowerCase().includes(q)) return true;
    return genre.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false;
  });
}

export function stationMatchesCategory(
  station: Station,
  categoryId: CategoryId,
  options?: { countryCode?: string | null },
): boolean {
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
        station.id === 'soundscape:gen-lofi-rhodes' ||
        station.id === 'soundscape:cozy-bistro' ||
        station.id === 'soundscape:vinyl-crackle' ||
        station.providerId === 'dublab' ||
        haystack.includes('chill') ||
        haystack.includes('lofi') ||
        haystack.includes('lo-fi') ||
        haystack.includes('downtempo') ||
        haystack.includes('vinyl') ||
        haystack.includes('bistro') ||
        haystack.includes('cafe')
      );
    case 'sleep-rain':
      return (
        station.id === 'soundscape:brown-noise' ||
        station.id === 'soundscape:pink-noise' ||
        station.id === 'soundscape:soft-rain' ||
        station.id === 'soundscape:ocean-waves' ||
        station.id === 'soundscape:gen-eno-ambient' ||
        station.id === 'soundscape:gen-singing-bowls' ||
        station.id === 'soundscape:rain-on-tent' ||
        station.id === 'soundscape:distant-thunder' ||
        station.id === 'soundscape:summer-crickets' ||
        station.id === 'soundscape:white-noise' ||
        station.id === 'soundscape:green-noise' ||
        station.id === 'soundscape:binaural-4hz-sleep' ||
        station.id === 'francemusique:piano-zen' ||
        station.id === 'indieradio:ambient-sleeping-pill' ||
        station.id === 'radioparadise:serenity' ||
        station.id === 'somafm:dronezone' ||
        station.id === 'somafm:deepspaceone' ||
        haystack.includes('sleep') ||
        haystack.includes('rain') ||
        haystack.includes('meditation') ||
        haystack.includes('thunder') ||
        haystack.includes('crickets') ||
        haystack.includes('drone')
      );
    case 'jazz-lounge':
      return (
        station.id === 'swiss:jazz' ||
        station.id === 'fip:jazz' ||
        station.id === 'fluxfm:jazzradio' ||
        station.id === 'somafm:sonicuniverse' ||
        station.id === 'somafm:secretagent' ||
        station.id === 'radioparadise:beyond' ||
        station.id === 'flacradio:naim-jazz' ||
        station.id === 'francemusique:jazz' ||
        station.id === 'concertzender:jazz' ||
        station.id === 'publicradio:jazz24' ||
        station.id === 'publicradio:wbgo' ||
        station.id === 'publicradio:wwoz' ||
        haystack.includes('jazz') ||
        haystack.includes('lounge') ||
        haystack.includes('blues') ||
        haystack.includes('swing')
      );
    case 'classical-piano':
      return (
        station.id === 'swiss:classic' ||
        station.id === 'wqxr:classical' ||
        station.id === 'rondo:klasu-pro' ||
        station.id === 'fluxfm:neoklassik' ||
        (station.providerId === 'francemusique' &&
          station.id !== 'francemusique:ocora' &&
          station.id !== 'francemusique:jazz') ||
        station.id === 'concertzender:klassiek' ||
        station.id === 'concertzender:barok' ||
        station.id === 'concertzender:bach' ||
        station.id === 'concertzender:oudemuziek' ||
        station.id === 'publicradio:all-classical' ||
        station.id === 'publicradio:classical-mpr' ||
        station.id === 'publicradio:venice-classic' ||
        haystack.includes('classical') ||
        haystack.includes('piano') ||
        haystack.includes('orchestral') ||
        haystack.includes('baroque') ||
        haystack.includes('opera') ||
        haystack.includes('early-music') ||
        haystack.includes('bach')
      );
    case 'travel-flight':
      return (
        station.providerId === 'soundscape' ||
        station.id === 'somafm:spacestation' ||
        haystack.includes('travel') ||
        haystack.includes('flight') ||
        haystack.includes('cabin') ||
        haystack.includes('train')
      );
    case 'indie-rock':
      return (
        station.id === 'radioparadise:main' ||
        station.id === 'radioparadise:rock' ||
        station.id === 'kexp:seattle' ||
        station.id === 'fip:rock' ||
        station.id === 'fip:metal' ||
        station.id === 'somafm:indiepop' ||
        station.id === 'flacradio:radio-calico' ||
        station.id === 'flacradio:jb-radio2' ||
        station.id === 'flacradio:blues-flac' ||
        station.id === 'publicradio:wfmu' ||
        station.id === 'publicradio:kcrw-eclectic24' ||
        station.id === 'publicradio:kcrw-live' ||
        station.id === 'publicradio:kutx' ||
        station.providerId === 'indieradio' ||
        haystack.includes('indie') ||
        haystack.includes('rock') ||
        haystack.includes('freeform') ||
        haystack.includes('americana') ||
        haystack.includes('blues')
      );
    case 'electronic-synth':
      return (
        station.id === 'fip:electro' ||
        station.id === 'somafm:defcon' ||
        station.id === 'nts:1' ||
        station.id === 'nts:2' ||
        station.id === 'flacradio:intense-radio' ||
        (station.providerId === 'nightride' && station.id !== 'nightride:plaza') ||
        haystack.includes('electronic') ||
        haystack.includes('synthwave') ||
        haystack.includes('chillsynth') ||
        haystack.includes('vaporwave')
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
        station.id === 'flacradio:naim-radio' ||
        station.id === 'francemusique:ocora' ||
        station.id === 'concertzender:wereldmuziek' ||
        station.id === 'concertzender:folkit' ||
        station.id === 'concertzender:orientexpress' ||
        station.providerId === 'publicradio' ||
        haystack.includes('world') ||
        haystack.includes('soul') ||
        haystack.includes('groove') ||
        haystack.includes('pop') ||
        haystack.includes('folk') ||
        haystack.includes('balkan') ||
        haystack.includes('chanson')
      );
    case 'local-radio': {
      const targetCode = options?.countryCode?.trim().toUpperCase();
      if (!targetCode || !/^[A-Z]{2}$/.test(targetCode)) {
        return false;
      }
      return station.countryCode?.trim().toUpperCase() === targetCode;
    }
    case 'flac-lossless':
      return (
        station.providerId === 'flacradio' ||
        station.streams.some((stream) => stream.codec === 'FLAC') ||
        haystack.includes('flac') ||
        haystack.includes('lossless')
      );
    case 'generative-music':
      return (
        station.id.startsWith('soundscape:gen-') ||
        haystack.includes('generative')
      );
    default: {
      const def = CATEGORY_MAP.get(categoryId);
      if (!def) return false;
      const terms = [def.radioBrowserTag ?? '', ...(def.keywords ?? [])]
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      return terms.some((term) => haystack.includes(term));
    }
  }
}

function sortStationsForCategory(
  stations: readonly Station[],
  pinnedSet: ReadonlySet<string>,
  preserveOrder: boolean,
): Station[] {
  return [...stations].sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    if (preserveOrder) return 0;
    return a.name.localeCompare(b.name);
  });
}

export function getStationsForCategory(
  stations: readonly Station[],
  categoryId: CategoryId,
  pinnedSet: ReadonlySet<string> = new Set(),
  options?: { countryCode?: string | null; preserveOrder?: boolean },
): Station[] {
  const matched = stations.filter((station) =>
    stationMatchesCategory(station, categoryId, options),
  );
  const preserveOrder =
    categoryId === LOCAL_RADIO_CATEGORY_ID || Boolean(options?.preserveOrder);
  return sortStationsForCategory(matched, pinnedSet, preserveOrder);
}

export interface CategoryWithStations {
  category: CategoryDef;
  stations: Station[];
}

export function getCategoriesWithStations(
  stations: readonly Station[],
  pinnedSet: ReadonlySet<string> = new Set(),
  options?: {
    countryCode?: string | null;
    countryName?: string | null;
    localStations?: readonly Station[];
  },
): CategoryWithStations[] {
  return RADIO_CATEGORIES.map((category) => {
    if (category.id === LOCAL_RADIO_CATEGORY_ID) {
      const dynamicCategory: CategoryDef = {
        ...category,
        title: options?.countryName?.trim() || 'Local Radio',
      };
      const localList =
        options?.localStations !== undefined
          ? sortStationsForCategory(options.localStations, pinnedSet, true)
          : getStationsForCategory(stations, LOCAL_RADIO_CATEGORY_ID, pinnedSet, {
              countryCode: options?.countryCode,
              preserveOrder: true,
            });
      return {
        category: dynamicCategory,
        stations: localList,
      };
    }

    return {
      category,
      stations: getStationsForCategory(stations, category.id, pinnedSet),
    };
  }).filter(
    (entry) =>
      entry.category.id === LOCAL_RADIO_CATEGORY_ID || entry.stations.length > 0,
  );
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
