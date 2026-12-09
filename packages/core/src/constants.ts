import type {
  AdFreeTier,
  AppSettings,
  EmbedPreset,
  EqBandGain,
  EqPreset,
  ProviderId,
  SoundscapeConfig,
} from './types';

export const EQ_BAND_FREQUENCIES = [
  32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
] as const;

function makeBands(gains: readonly [number, number, number, number, number, number, number, number, number, number]): EqBandGain[] {
  return EQ_BAND_FREQUENCIES.map((frequencyHz, index) => ({
    frequencyHz,
    gainDb: gains[index] ?? 0,
  }));
}

export const BUILTIN_EQ_PRESETS: readonly EqPreset[] = [
  {
    id: 'flat',
    name: 'Flat (Reference)',
    isBuiltIn: true,
    preampDb: 0,
    bands: makeBands([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
  },
  {
    id: 'vocal-clarity',
    name: 'Vocal Clarity',
    isBuiltIn: true,
    preampDb: -1,
    bands: makeBands([-2, -1, 0, 1, 2.5, 3.5, 3, 2, 0.5, 0]),
  },
  {
    id: 'warm-bass',
    name: 'Warm Bass',
    isBuiltIn: true,
    preampDb: -2,
    bands: makeBands([4.5, 4, 3, 1.5, 0, -0.5, 0, 0.5, 1, 1]),
  },
  {
    id: 'late-night',
    name: 'Late Night',
    isBuiltIn: true,
    preampDb: -1.5,
    bands: makeBands([-3, -2, -0.5, 1, 1.5, 1, 0, -1, -2, -3]),
  },
  {
    id: 'jazz-club',
    name: 'Jazz Club',
    isBuiltIn: true,
    preampDb: -1,
    bands: makeBands([2, 2.5, 1.5, 0.5, -0.5, 1, 2, 2.5, 2, 1.5]),
  },
  {
    id: 'classical-hall',
    name: 'Classical Hall',
    isBuiltIn: true,
    preampDb: -1,
    bands: makeBands([1.5, 1, 0, 0, 0, 0.5, 1.5, 2.5, 3, 3.5]),
  },
  {
    id: 'electronic',
    name: 'Electronic',
    isBuiltIn: true,
    preampDb: -2.5,
    bands: makeBands([5, 4, 2, 0, -1.5, 0, 1.5, 3, 4, 3.5]),
  },
  {
    id: 'rock-punch',
    name: 'Rock Punch',
    isBuiltIn: true,
    preampDb: -2,
    bands: makeBands([3.5, 3, 1.5, -0.5, -1, 0.5, 2.5, 3.5, 3, 2]),
  },
  {
    id: 'podcast-voice',
    name: 'Podcast & Voice',
    isBuiltIn: true,
    preampDb: -1,
    bands: makeBands([-5, -3.5, -1, 1.5, 3, 4, 3, 1, -1.5, -3]),
  },
  {
    id: 'audiophile-v',
    name: 'Audiophile V-Shape',
    isBuiltIn: true,
    preampDb: -2,
    bands: makeBands([3.5, 2.5, 1, -0.5, -1.5, -1, 0.5, 2, 3, 3.5]),
  },
] as const;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'system',
  dynamicAlbumTint: true,
  closeToTray: true,
  launchAtLogin: false,
  preferredAudioOutputDeviceId: 'default',
  preferredRpQuality: 'FLAC',
  crossfadeSeconds: 1.2,
  smartLoudnessEnabled: true,
  activeEqPresetId: 'flat',
  strictAdFreeOnly: true,
  adShieldMode: 'music_bridge',
  adBridgeFallbackStationId: 'soundscape:brown-noise',
  globalHotkeyLike: 'CommandOrControl+Alt+L',
  globalHotkeyPlayPause: 'MediaPlayPause',
  globalHotkeyNextFav: 'CommandOrControl+Alt+Right',
  obsExportEnabled: false,
};

export const AD_KEYWORDS: readonly string[] = [
  'advertisement',
  'commercial break',
  'sponsored by',
  'sponsor message',
  'publicitate',
  'reclama',
  'reclamă',
  'spot publicitar',
  'ad break',
  'adbreak',
  'promo spot',
  'buy now',
  'special offer',
  'call now',
  'visit our website',
  'werbung',
  'publicite',
  'publicité',
  'anuncio',
  'pubblicita',
  'pubblicità',
  'triton digital',
  'adswizz',
  'targetspot',
  'instream ad',
  'preroll',
  'pre-roll',
  'midroll',
  'mid-roll',
] as const;

export const JINGLE_KEYWORDS: readonly string[] = [
  'station id',
  'station ident',
  'jingle',
  'sweeper',
  'bumper',
  'liner',
  'top of the hour',
  'news bulletin',
  'weather update',
  'traffic report',
  'you are listening to',
  'now playing on',
  'live stream',
  'radio jingle',
] as const;

export const AD_URL_PATTERNS: readonly string[] = [
  'adswizz.com',
  'doubleclick.net',
  'googlesyndication.com',
  'tritondigital.com/ad',
  'targetspot.com',
  'streamguys.com/ad',
  'instreamatic.com',
  'ad.doubleclick',
  'preroll=',
  'ad_break',
  'vast.xml',
] as const;

export const PROVIDER_METADATA: Record<
  ProviderId,
  {
    id: ProviderId;
    name: string;
    badge: string;
    defaultAdFreeTier: AdFreeTier;
    desktopOnly: boolean;
    description: string;
    website: string;
  }
> = {
  radioparadise: {
    id: 'radioparadise',
    name: 'Radio Paradise',
    badge: 'FLAC Lossless · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Listener-supported eclectic music radio in 16-bit FLAC Lossless and AAC 320k.',
    website: 'https://radioparadise.com',
  },
  somafm: {
    id: 'somafm',
    name: 'SomaFM',
    badge: '35+ Focus · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Independent, commercial-free underground & ambient internet radio from San Francisco.',
    website: 'https://somafm.com',
  },
  fip: {
    id: 'fip',
    name: 'FIP — Radio France',
    badge: 'AAC 192k · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: '11 curated public-service music channels from Radio France with zero commercials.',
    website: 'https://www.radiofrance.fr/fip',
  },
  swiss: {
    id: 'swiss',
    name: 'Radio Swiss',
    badge: 'Pure Music · 0% Talk',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Swiss public broadcasting Jazz, Classic, and Pop — 100% music, no ads, no presenters.',
    website: 'https://www.radioswissjazz.ch',
  },
  nts: {
    id: 'nts',
    name: 'NTS Radio',
    badge: 'Live & Mixtapes · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Global underground music radio with 2 live channels and curated infinite mixtapes.',
    website: 'https://www.nts.live',
  },
  nightride: {
    id: 'nightride',
    name: 'Nightride FM & Plaza',
    badge: '320k Synth & Lo-Fi · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'High-bitrate Synthwave, Chillsynth, Vaporwave, and Lo-Fi streams with zero ads.',
    website: 'https://nightride.fm',
  },
  motherearth: {
    id: 'motherearth',
    name: 'Mother Earth Radio',
    badge: 'Hi-Res FLAC · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Audiophile German independent radio in Hi-Res FLAC and AAC — 4 curated channels with zero ads.',
    website: 'https://motherearthradio.de',
  },
  jbradio2: {
    id: 'jbradio2',
    name: 'JB Radio-2',
    badge: 'FLAC & AAC 320k · 0% Talk',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Canadian audiophile eclectic station in lossless FLAC and 320k AAC with zero ads and zero talk.',
    website: 'https://jb-radio.net',
  },
  kexp: {
    id: 'kexp',
    name: 'KEXP 90.3 FM Seattle',
    badge: 'Non-Profit Live · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Listener-powered Seattle non-profit music discovery radio with zero commercial spots.',
    website: 'https://www.kexp.org',
  },
  wqxr: {
    id: 'wqxr',
    name: 'WQXR New York',
    badge: 'Public Classical · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'New York Public Radio classical music service — listener-supported with zero commercial breaks.',
    website: 'https://www.wqxr.org',
  },
  dublab: {
    id: 'dublab',
    name: 'dublab Los Angeles',
    badge: 'Non-Profit Chill · 0% Ads',
    defaultAdFreeTier: 'verified_zero_ads',
    desktopOnly: false,
    description: 'Non-profit Los Angeles radio exploring chill, soul, ambient, and electronic sounds with zero ads.',
    website: 'https://www.dublab.com',
  },
  radiobrowser: {
    id: 'radiobrowser',
    name: 'Radio Browser (RO & Global)',
    badge: 'Community Directory',
    defaultAdFreeTier: 'curated_protected',
    desktopOnly: false,
    description: 'Open community directory featuring Romanian public/cultural and global stations.',
    website: 'https://www.radio-browser.info',
  },
  soundscape: {
    id: 'soundscape',
    name: 'Sleep & Lobby Soundscapes',
    badge: 'Procedural · 0 MB · Lobby Safe',
    defaultAdFreeTier: 'royalty_free_safe',
    desktopOnly: false,
    description: '100% Web Audio procedural soundscapes with zero bandwidth and zero licensing fees.',
    website: 'https://ez2listen.com',
  },
  custom: {
    id: 'custom',
    name: 'Custom Streams',
    badge: 'User URLs',
    defaultAdFreeTier: 'unverified_commercial',
    desktopOnly: false,
    description: 'User-added direct Icecast, Shoutcast, or HLS stream URLs.',
    website: 'https://ez2listen.com',
  },
};

export const SOUNDSCAPE_CONFIGS: readonly SoundscapeConfig[] = [
  {
    id: 'brown-noise',
    name: 'Brown Noise (Dorm Sleep Shield)',
    description: 'Deep, warm low-frequency noise engineered to mask ambient room and hallway sounds.',
    tags: ['sleep', 'focus', 'dorm', 'lobby-safe', 'procedural'],
    accentPrimary: '#3B82F6',
    accentSecondary: '#1E3A8A',
  },
  {
    id: 'soft-rain',
    name: 'Soft Rain',
    description: 'Gentle filtered rainfall texture with subtle natural swells for rest and reading.',
    tags: ['sleep', 'rain', 'chill', 'lobby-safe', 'procedural'],
    accentPrimary: '#0EA5E9',
    accentSecondary: '#0369A1',
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    description: 'Slow rhythmic coastal surf synthesized in real time for deep relaxation.',
    tags: ['sleep', 'ocean', 'calm', 'lobby-safe', 'procedural'],
    accentPrimary: '#06B6D4',
    accentSecondary: '#155E75',
  },
  {
    id: 'warm-fireplace',
    name: 'Warm Fireplace',
    description: 'Cozy hearth rumble with soft stochastic crackles for evening ambience.',
    tags: ['chill', 'cozy', 'evening', 'lobby-safe', 'procedural'],
    accentPrimary: '#6366F1',
    accentSecondary: '#312E81',
  },
  {
    id: 'binaural-40hz',
    name: '40Hz Binaural Focus',
    description: 'Subtle gamma-band binaural carrier layered over soft air for deep work sessions.',
    tags: ['focus', 'coding', 'study', 'lobby-safe', 'procedural'],
    accentPrimary: '#8B5CF6',
    accentSecondary: '#4C1D95',
  },
  {
    id: 'pink-noise',
    name: 'Pink Noise (Hotel & Light-Sleeper Balance)',
    description: 'Balanced 1/f noise with a warm low-pass shelf engineered for hotel rooms and light sleepers.',
    tags: ['sleep', 'hotel', 'travel', 'focus', 'lobby-safe', 'procedural'],
    accentPrimary: '#38BDF8',
    accentSecondary: '#0C4A6E',
  },
  {
    id: 'cabin-flight',
    name: 'Airplane Cabin Mask (In-Flight Focus & Sleep)',
    description: 'Smooth low-frequency cabin hum filter masking voices, announcements, and flight turbulence.',
    tags: ['sleep', 'travel', 'flight', 'focus', 'lobby-safe', 'procedural'],
    accentPrimary: '#6366F1',
    accentSecondary: '#1E1B4B',
  },
  {
    id: 'mountain-creek',
    name: 'Alpine Creek & Breeze (Cabin & Glamping)',
    description: 'Modulated bandpass alpine water flow layered with a gentle mountain breeze for cabins and glamping.',
    tags: ['sleep', 'travel', 'nature', 'chill', 'lobby-safe', 'procedural'],
    accentPrimary: '#22D3EE',
    accentSecondary: '#164E63',
  },
] as const;

export const EMBED_PRESET_META: Record<
  EmbedPreset,
  {
    labelEn: string;
    labelRo: string;
    descriptionEn: string;
    descriptionRo: string;
    lobbySafeOnly: boolean;
    preferredStationIds: string[];
  }
> = {
  sleep: {
    labelEn: 'Dorm Sleep Shield',
    labelRo: 'Scut de Somn',
    descriptionEn: 'Procedural Brown Noise, Soft Rain, and ambient drones for uninterrupted sleep.',
    descriptionRo: 'Zgomot brun procedural, ploaie liniștită și ambient pentru un somn odihnitor.',
    lobbySafeOnly: false,
    preferredStationIds: ['soundscape:brown-noise', 'soundscape:soft-rain', 'somafm:dronezone'],
  },
  chill: {
    labelEn: 'Evening Chill',
    labelRo: 'Relaxare de Seară',
    descriptionEn: 'Zero-ad mellow grooves, downtempo, and warm soundscapes.',
    descriptionRo: 'Muzică relaxantă fără reclame, downtempo și sunete ambientale calde.',
    lobbySafeOnly: false,
    preferredStationIds: ['radioparadise:mellow', 'somafm:groovesalad', 'soundscape:warm-fireplace'],
  },
  jazz: {
    labelEn: 'Morning Coffee Jazz',
    labelRo: 'Jazz de Dimineață',
    descriptionEn: 'Pure ad-free jazz from Radio Swiss Jazz and FIP Jazz.',
    descriptionRo: 'Jazz pur fără reclame și fără vorbărie de la Radio Swiss Jazz și FIP Jazz.',
    lobbySafeOnly: false,
    preferredStationIds: ['swiss:jazz', 'fip:jazz', 'somafm:sonicuniverse'],
  },
  classical: {
    labelEn: 'Classical Calm',
    labelRo: 'Clasic Liniștitor',
    descriptionEn: 'Uninterrupted classical music with zero commercials and zero talk.',
    descriptionRo: 'Muzică clasică neîntreruptă, fără reclame și fără prezentatori.',
    lobbySafeOnly: false,
    preferredStationIds: ['swiss:classic', 'soundscape:ocean-waves'],
  },
  'lobby-safe': {
    labelEn: 'Lobby Safe (100% Royalty-Free)',
    labelRo: 'Recepție & Lobby (100% Fără Taxe)',
    descriptionEn: '100% procedural Web Audio soundscapes safe for receptions and commercial spaces.',
    descriptionRo: 'Peisaje sonore 100% procedurale, sigure pentru recepții și spații comerciale.',
    lobbySafeOnly: true,
    preferredStationIds: [
      'soundscape:brown-noise',
      'soundscape:soft-rain',
      'soundscape:ocean-waves',
      'soundscape:warm-fireplace',
      'soundscape:binaural-40hz',
      'soundscape:pink-noise',
      'soundscape:cabin-flight',
      'soundscape:mountain-creek',
    ],
  },
};
