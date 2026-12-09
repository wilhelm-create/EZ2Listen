import type { Station } from '@ez2listen/core';

export type PrimaryCategoryId =
  | 'chill-lofi'
  | 'sleep-rain'
  | 'jazz-lounge'
  | 'classical-piano'
  | 'travel-flight'
  | 'indie-rock'
  | 'electronic-synth'
  | 'world-pop'
  | 'romania';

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
  | 'deep-focus'
  | 'cafe-bistro'
  | 'synthwave'
  | 'balkan'
  | 'early-music'
  | 'experimental'
  | 'chiptune'
  | 'world-traditional';

export type CategoryId = PrimaryCategoryId | MoreGenreId;

export type MoreGenreGroup =
  | 'Hi-Fi, Focus & Moods'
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
    id: 'romania',
    title: 'România',
    subtitle: 'Cultural, Muzical & Actualități',
    gradientCss:
      'linear-gradient(135deg, rgba(224, 231, 255, 0.88) 0%, rgba(219, 234, 254, 0.84) 55%, rgba(255, 255, 255, 0.8) 100%)',
    darkGradientCss:
      'linear-gradient(135deg, rgba(30, 64, 175, 0.44) 0%, rgba(30, 58, 138, 0.38) 55%, rgba(15, 23, 42, 0.78) 100%)',
    iconBgCss: 'linear-gradient(135deg, #3B82F6, #6366F1)',
    accentHex: '#2563EB',
  },
] as const;

export const MORE_GENRE_GROUPS: readonly MoreGenreGroup[] = [
  'Hi-Fi, Focus & Moods',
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
  // Hi-Fi, Focus & Moods
  {
    id: 'flac-lossless',
    title: 'FLAC & Hi-Res Lossless',
    subtitle: 'Radio Paradise, Radio Calico, Naim, JB Radio-2 & Rondo Classic FLAC',
    radioBrowserTag: 'flac',
    group: 'Hi-Fi, Focus & Moods',
    keywords: ['flac', 'lossless', 'audiophile', 'hi-res', 'hifi'],
    accentHex: '#0EA5E9',
  },
  {
    id: 'generative-music',
    title: '0-MB Generative Music',
    subtitle: 'Infinite Web Audio ambient drift, Lo-Fi Rhodes, deep space & singing bowls',
    radioBrowserTag: 'ambient',
    group: 'Hi-Fi, Focus & Moods',
    keywords: ['generative', 'procedural', '0-mb', 'eno', 'rhodes', 'singing bowls'],
    accentHex: '#6366F1',
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus & Study',
    subtitle: '40Hz binaural, drone, minimalist classical & zero-talk work streams',
    radioBrowserTag: 'study',
    group: 'Hi-Fi, Focus & Moods',
    keywords: ['focus', 'study', 'coding', 'binaural', 'deep', 'work', 'concentration'],
    accentHex: '#8B5CF6',
  },
  {
    id: 'cafe-bistro',
    title: 'Café, Bistro & Lounge',
    subtitle: 'Cozy bistro murmur, vinyl crackle, Paris jazz & warm acoustic',
    radioBrowserTag: 'lounge',
    group: 'Hi-Fi, Focus & Moods',
    keywords: ['cafe', 'bistro', 'coffee', 'lounge', 'vinyl', 'cozy', 'chanson'],
    accentHex: '#D97706',
  },
  {
    id: 'synthwave',
    title: 'Synthwave & Vaporwave',
    subtitle: 'Nightride FM, Chillsynth, EBSM, Horrorsynth & Nightwave Plaza',
    radioBrowserTag: 'synthwave',
    group: 'Electronic & Club',
    keywords: ['synthwave', 'chillsynth', 'vaporwave', 'retrowave', 'cyberpunk', 'ebsm'],
    accentHex: '#A855F7',
  },
  {
    id: 'balkan',
    title: 'Balkan & Eastern Folk',
    subtitle: 'Concertzender Balkan, Eastern European folk, brass & world roots',
    radioBrowserTag: 'balkan',
    group: 'Decades & Global',
    keywords: ['balkan', 'eastern', 'romanian', 'klezmer', 'gypsy', 'folk'],
    accentHex: '#2563EB',
  },
  {
    id: 'early-music',
    title: 'Early Music & Renaissance',
    subtitle: 'Concertzender Early Music, Gregorian, medieval & harpsichord',
    radioBrowserTag: 'early music',
    group: 'Classical, Stage & Vocal',
    keywords: ['early music', 'renaissance', 'medieval', 'gregorian', 'bach', 'baroque'],
    accentHex: '#4F46E5',
  },
  {
    id: 'experimental',
    title: 'Experimental & Underground',
    subtitle: 'WFMU, Resonance FM, NTS Mixtapes, Cashmere & Refuge Worldwide',
    radioBrowserTag: 'experimental',
    group: 'Electronic & Club',
    keywords: ['experimental', 'avant-garde', 'underground', 'freeform', 'community', 'leftfield'],
    accentHex: '#7C3AED',
  },
  {
    id: 'chiptune',
    title: 'Chiptune & Retro Game',
    subtitle: 'Kohina 8-bit/16-bit demos, C64, Amiga & classic game audio',
    radioBrowserTag: 'chiptune',
    group: 'Electronic & Club',
    keywords: ['chiptune', '8-bit', 'retro', 'game', 'amiga', 'c64', 'kohina'],
    accentHex: '#EC4899',
  },
  {
    id: 'world-traditional',
    title: 'World Traditional & Ocora',
    subtitle: 'France Musique Ocora, Concertzender World & global heritage audio',
    radioBrowserTag: 'world',
    group: 'Decades & Global',
    keywords: ['ocora', 'traditional', 'ethnic', 'world', 'global', 'heritage'],
    accentHex: '#0284C7',
  },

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
    keywords: ['meditation', 'yoga', 'zen', 'relax'],
    accentHex: '#6366F1',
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

export function stationMatchesCategory(station: Station, categoryId: CategoryId): boolean {
  const haystack = [
    station.name,
    station.brandName ?? '',
    station.description ?? '',
    ...station.tags,
    ...(station.moods ?? []),
  ]
    .join(' ')
    .toLowerCase();

  switch (categoryId) {
    case 'flac-lossless':
      return (
        station.providerId === 'flacradio' ||
        station.providerId === 'rondo' ||
        station.providerId === 'radioparadise' ||
        station.streams.some((s) => s.codec === 'FLAC') ||
        haystack.includes('flac') ||
        haystack.includes('lossless')
      );
    case 'generative-music':
      return (
        station.id.startsWith('soundscape:gen-') ||
        haystack.includes('generative')
      );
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
        station.id === 'soundscape:gen-eno-ambient' ||
        station.id === 'soundscape:vinyl-crackle' ||
        station.id === 'soundscape:cozy-bistro' ||
        haystack.includes('chill') ||
        haystack.includes('lofi') ||
        haystack.includes('lo-fi') ||
        haystack.includes('downtempo')
      );
    case 'sleep-rain':
      return (
        station.providerId === 'soundscape' ||
        station.id === 'radioparadise:serenity' ||
        station.id === 'somafm:dronezone' ||
        station.id === 'somafm:deepspaceone' ||
        station.id === 'indieradio:ambient-sleeping-pill' ||
        haystack.includes('sleep') ||
        haystack.includes('rain') ||
        haystack.includes('meditation')
      );
    case 'jazz-lounge':
      return (
        station.id === 'swiss:jazz' ||
        station.id === 'fip:jazz' ||
        station.id === 'fluxfm:jazzradio' ||
        station.id === 'flacradio:naim-jazz' ||
        station.id === 'publicradio:jazz24' ||
        station.id === 'publicradio:wbgo' ||
        station.id === 'publicradio:wwoz' ||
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
        station.providerId === 'francemusique' ||
        station.providerId === 'concertzender' ||
        haystack.includes('classical') ||
        haystack.includes('piano') ||
        haystack.includes('orchestral') ||
        haystack.includes('baroque')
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
        station.providerId === 'indieradio' ||
        haystack.includes('indie') ||
        haystack.includes('rock')
      );
    case 'electronic-synth':
      return (
        station.id === 'fip:electro' ||
        station.id === 'somafm:defcon' ||
        station.providerId === 'nts' ||
        (station.providerId === 'nightride' && station.id !== 'nightride:plaza') ||
        haystack.includes('electronic') ||
        haystack.includes('synthwave') ||
        haystack.includes('techno') ||
        haystack.includes('house')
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
        station.providerId === 'publicradio' ||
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
