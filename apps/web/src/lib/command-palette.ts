import {
  CURATED_MIX_RECIPES,
  getSoundscapeStations,
  type CuratedMixRecipe,
  type SoundscapeId,
  type Station,
} from '@ez2listen/core';
import { ALL_CATEGORIES, type CategoryDef, type CategoryId } from './categories';
import { COUNTRY_OPTIONS, type CountryOption } from './countries';
import type { Locale } from './i18n/locales';

export type CommandPaletteQuickAction =
  | { type: 'sleep'; minutes: number | null }
  | { type: 'pomodoro' }
  | { type: 'bedside' }
  | { type: 'teleport' }
  | { type: 'passport' }
  | { type: 'worldmap' }
  | { type: 'alarm' }
  | { type: 'pip' }
  | { type: 'flac' }
  | { type: 'toggle-overlay'; soundscapeId: SoundscapeId }
  | { type: 'play-pause'; desired?: 'play' | 'pause' }
  | { type: 'like' };

export type CommandPaletteItemKind =
  | 'command'
  | 'station'
  | 'soundscape'
  | 'recipe'
  | 'country'
  | 'category';

export interface CommandPaletteBaseItem {
  id: string;
  kind: CommandPaletteItemKind;
  title: string;
  subtitle: string;
  badge?: string;
  score: number;
}

export interface CommandPaletteCommandItem extends CommandPaletteBaseItem {
  kind: 'command';
  action: CommandPaletteQuickAction;
  shortcutHint?: string;
}

export interface CommandPaletteStationItem extends CommandPaletteBaseItem {
  kind: 'station';
  station: Station;
  isLossless: boolean;
}

export interface CommandPaletteSoundscapeItem extends CommandPaletteBaseItem {
  kind: 'soundscape';
  station: Station;
  soundscapeId: SoundscapeId;
}

export interface CommandPaletteRecipeItem extends CommandPaletteBaseItem {
  kind: 'recipe';
  recipe: CuratedMixRecipe;
}

export interface CommandPaletteCountryItem extends CommandPaletteBaseItem {
  kind: 'country';
  country: CountryOption;
}

export interface CommandPaletteCategoryItem extends CommandPaletteBaseItem {
  kind: 'category';
  category: CategoryDef;
}

export type CommandPaletteItem =
  | CommandPaletteCommandItem
  | CommandPaletteStationItem
  | CommandPaletteSoundscapeItem
  | CommandPaletteRecipeItem
  | CommandPaletteCountryItem
  | CommandPaletteCategoryItem;

export interface CommandPaletteCopy {
  triggerLabel: string;
  triggerAria: string;
  pipTriggerLabel: string;
  pipTriggerAria: string;
  pipActiveLabel: string;
  dialogAria: string;
  placeholder: string;
  emptyTitle: string;
  emptySubtitle: string;
  closeAria: string;
  footerNavHint: string;
  sectionCommand: string;
  sectionStation: string;
  sectionSoundscape: string;
  sectionRecipe: string;
  sectionCountry: string;
  sectionGenre: string;
  badgeFlac: string;
  badgeZeroMb: string;
  badgeMix: string;
  badgeCommand: string;
  sleepSetTitle: (minutes: number) => string;
  sleepOffTitle: string;
  sleepSubtitle: string;
  overlayToggleTitle: (label: string) => string;
  overlayToggleSubtitle: string;
}

const COPY_BY_LOCALE: Partial<Record<Locale, CommandPaletteCopy>> & { en: CommandPaletteCopy } = {
  en: {
    triggerLabel: 'Quick Jump',
    triggerAria: 'Open Command Palette (Ctrl+K)',
    pipTriggerLabel: 'Mini-Player',
    pipTriggerAria: 'Pop out floating Mini-Player (Picture-in-Picture)',
    pipActiveLabel: 'Mini On',
    dialogAria: 'EZ2Listen Command Palette',
    placeholder: 'Search stations, countries, genres, mixes, or type "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'No matching stations or commands',
    emptySubtitle: 'Try "flac", "sleep 30", "+rain", "jazz", "tokyo", or "teleport".',
    closeAria: 'Close command palette',
    footerNavHint: '↑↓ Navigate · Enter Select · Esc Close',
    sectionCommand: 'Command',
    sectionStation: 'Station',
    sectionSoundscape: '0-MB Soundscape',
    sectionRecipe: 'Mix Recipe',
    sectionCountry: 'Country',
    sectionGenre: 'Genre',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 MB',
    badgeMix: 'Mix',
    badgeCommand: 'Action',
    sleepSetTitle: (minutes) => `Sleep Timer: ${minutes} min`,
    sleepOffTitle: 'Turn Off Sleep Timer',
    sleepSubtitle: '10-second smooth audio fade-out',
    overlayToggleTitle: (label) => `Toggle Ambience Overlay: +${label}`,
    overlayToggleSubtitle: 'Layer 0-MB procedural ambience underneath live radio',
  },
  ro: {
    triggerLabel: 'Comenzi',
    triggerAria: 'Deschide paleta de comenzi (Ctrl+K)',
    pipTriggerLabel: 'Mini-Player',
    pipTriggerAria: 'Deschide Mini-Playerul plutitor (Picture-in-Picture)',
    pipActiveLabel: 'Mini Activ',
    dialogAria: 'Paleta de comenzi EZ2Listen',
    placeholder: 'Caută posturi, țări, genuri, mixuri sau scrie "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'Niciun post sau comandă găsită',
    emptySubtitle: 'Încearcă "flac", "sleep 30", "+rain", "jazz", "romania" sau "teleport".',
    closeAria: 'Închide paleta de comenzi',
    footerNavHint: '↑↓ Navigare · Enter Selectează · Esc Închide',
    sectionCommand: 'Comandă',
    sectionStation: 'Post Radio',
    sectionSoundscape: 'Sunet 0 MB',
    sectionRecipe: 'Rețetă Mix',
    sectionCountry: 'Țară',
    sectionGenre: 'Gen',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 MB',
    badgeMix: 'Mix',
    badgeCommand: 'Acțiune',
    sleepSetTitle: (minutes) => `Cronometru somn: ${minutes} min`,
    sleepOffTitle: 'Oprește cronometrul de somn',
    sleepSubtitle: 'Fade-out lin de 10 secunde',
    overlayToggleTitle: (label) => `Comută strat ambiental: +${label}`,
    overlayToggleSubtitle: 'Adaugă ambianță procedurală 0 MB peste radio live',
  },
  es: {
    triggerLabel: 'Paleta',
    triggerAria: 'Abrir paleta de comandos (Ctrl+K)',
    pipTriggerLabel: 'Mini-Player',
    pipTriggerAria: 'Abrir Mini-Reproductor flotante (Picture-in-Picture)',
    pipActiveLabel: 'Mini Activo',
    dialogAria: 'Paleta de comandos EZ2Listen',
    placeholder: 'Busca emisoras, países, géneros, mezclas o escribe "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'Sin emisoras ni comandos coincidentes',
    emptySubtitle: 'Prueba "flac", "sleep 30", "+rain", "jazz" o "teleport".',
    closeAria: 'Cerrar paleta de comandos',
    footerNavHint: '↑↓ Navegar · Enter Elegir · Esc Cerrar',
    sectionCommand: 'Comando',
    sectionStation: 'Emisora',
    sectionSoundscape: 'Sonido 0 MB',
    sectionRecipe: 'Receta Mix',
    sectionCountry: 'País',
    sectionGenre: 'Género',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 MB',
    badgeMix: 'Mix',
    badgeCommand: 'Acción',
    sleepSetTitle: (minutes) => `Temporizador: ${minutes} min`,
    sleepOffTitle: 'Desactivar temporizador',
    sleepSubtitle: 'Atenuación suave de 10 segundos',
    overlayToggleTitle: (label) => `Alternar ambiente: +${label}`,
    overlayToggleSubtitle: 'Superpone ambiente procedural 0 MB sobre la radio',
  },
  de: {
    triggerLabel: 'Schnellwahl',
    triggerAria: 'Befehlspalette öffnen (Ctrl+K)',
    pipTriggerLabel: 'Mini-Player',
    pipTriggerAria: 'Schwebenden Mini-Player öffnen (Picture-in-Picture)',
    pipActiveLabel: 'Mini An',
    dialogAria: 'EZ2Listen Befehlspalette',
    placeholder: 'Sender, Länder, Genres, Mixe suchen oder "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'Keine passenden Sender oder Befehle',
    emptySubtitle: 'Probiere "flac", "sleep 30", "+rain", "jazz" oder "teleport".',
    closeAria: 'Befehlspalette schließen',
    footerNavHint: '↑↓ Navigieren · Enter Wählen · Esc Schließen',
    sectionCommand: 'Befehl',
    sectionStation: 'Sender',
    sectionSoundscape: '0-MB Klangwelt',
    sectionRecipe: 'Mix-Rezept',
    sectionCountry: 'Land',
    sectionGenre: 'Genre',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 MB',
    badgeMix: 'Mix',
    badgeCommand: 'Aktion',
    sleepSetTitle: (minutes) => `Schlaf-Timer: ${minutes} Min.`,
    sleepOffTitle: 'Schlaf-Timer ausschalten',
    sleepSubtitle: 'Sanftes 10-Sekunden-Ausblenden',
    overlayToggleTitle: (label) => `Ambiente umschalten: +${label}`,
    overlayToggleSubtitle: '0-MB Klangwelt unter Live-Radio mischen',
  },
  fr: {
    triggerLabel: 'Palette',
    triggerAria: 'Ouvrir la palette de commandes (Ctrl+K)',
    pipTriggerLabel: 'Mini-Lecteur',
    pipTriggerAria: 'Ouvrir le Mini-Lecteur flottant (Picture-in-Picture)',
    pipActiveLabel: 'Mini Actif',
    dialogAria: 'Palette de commandes EZ2Listen',
    placeholder: 'Chercher stations, pays, genres, mixes ou taper "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'Aucune station ou commande trouvée',
    emptySubtitle: 'Essayez "flac", "sleep 30", "+rain", "jazz" ou "teleport".',
    closeAria: 'Fermer la palette de commandes',
    footerNavHint: '↑↓ Naviguer · Entrée Choisir · Échap Fermer',
    sectionCommand: 'Commande',
    sectionStation: 'Station',
    sectionSoundscape: 'Ambiance 0 Mo',
    sectionRecipe: 'Recette Mix',
    sectionCountry: 'Pays',
    sectionGenre: 'Genre',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 Mo',
    badgeMix: 'Mix',
    badgeCommand: 'Action',
    sleepSetTitle: (minutes) => `Minuteur sommeil : ${minutes} min`,
    sleepOffTitle: 'Désactiver le minuteur',
    sleepSubtitle: 'Fondu doux de 10 secondes',
    overlayToggleTitle: (label) => `Basculer l’ambiance : +${label}`,
    overlayToggleSubtitle: 'Superposer une ambiance 0 Mo sous la radio en direct',
  },
  it: {
    triggerLabel: 'Comandi',
    triggerAria: 'Apri la palette comandi (Ctrl+K)',
    pipTriggerLabel: 'Mini-Player',
    pipTriggerAria: 'Apri il Mini-Player fluttuante (Picture-in-Picture)',
    pipActiveLabel: 'Mini Attivo',
    dialogAria: 'Palette comandi EZ2Listen',
    placeholder: 'Cerca stazioni, paesi, generi, mix o scrivi "sleep 30", "+rain", "teleport"...',
    emptyTitle: 'Nessuna stazione o comando trovato',
    emptySubtitle: 'Prova "flac", "sleep 30", "+rain", "jazz" o "teleport".',
    closeAria: 'Chiudi palette comandi',
    footerNavHint: '↑↓ Naviga · Invio Seleziona · Esc Chiudi',
    sectionCommand: 'Comando',
    sectionStation: 'Stazione',
    sectionSoundscape: 'Suono 0 MB',
    sectionRecipe: 'Ricetta Mix',
    sectionCountry: 'Paese',
    sectionGenre: 'Genere',
    badgeFlac: 'FLAC',
    badgeZeroMb: '0 MB',
    badgeMix: 'Mix',
    badgeCommand: 'Azione',
    sleepSetTitle: (minutes) => `Timer sonno: ${minutes} min`,
    sleepOffTitle: 'Disattiva timer sonno',
    sleepSubtitle: 'Dissolvenza dolce di 10 secondi',
    overlayToggleTitle: (label) => `Attiva/disattiva ambiente: +${label}`,
    overlayToggleSubtitle: 'Aggiungi ambiente procedurale 0 MB sotto la radio live',
  },
};

export function getCommandPaletteCopy(locale: Locale | null | undefined): CommandPaletteCopy {
  if (!locale) return COPY_BY_LOCALE.en;
  return COPY_BY_LOCALE[locale] ?? COPY_BY_LOCALE.en;
}

const OVERLAY_ALIAS_MAP: Readonly<Record<string, { id: SoundscapeId; label: string }>> = {
  rain: { id: 'soft-rain', label: 'Soft Rain' },
  'soft-rain': { id: 'soft-rain', label: 'Soft Rain' },
  tent: { id: 'rain-on-tent', label: 'Rain on Tent' },
  'rain-on-tent': { id: 'rain-on-tent', label: 'Rain on Tent' },
  thunder: { id: 'distant-thunder', label: 'Distant Thunder' },
  'distant-thunder': { id: 'distant-thunder', label: 'Distant Thunder' },
  vinyl: { id: 'vinyl-crackle', label: 'Vinyl Crackle' },
  'vinyl-crackle': { id: 'vinyl-crackle', label: 'Vinyl Crackle' },
  cafe: { id: 'cozy-bistro', label: 'Cozy Café' },
  café: { id: 'cozy-bistro', label: 'Cozy Café' },
  bistro: { id: 'cozy-bistro', label: 'Cozy Café' },
  'cozy-bistro': { id: 'cozy-bistro', label: 'Cozy Café' },
  '40hz': { id: 'binaural-40hz', label: '40Hz Focus' },
  focus: { id: 'binaural-40hz', label: '40Hz Focus' },
  'binaural-40hz': { id: 'binaural-40hz', label: '40Hz Focus' },
  '4hz': { id: 'binaural-4hz-sleep', label: '4Hz Sleep' },
  theta: { id: 'binaural-4hz-sleep', label: '4Hz Sleep' },
  'binaural-4hz-sleep': { id: 'binaural-4hz-sleep', label: '4Hz Sleep' },
  brown: { id: 'brown-noise', label: 'Brown Noise' },
  'brown-noise': { id: 'brown-noise', label: 'Brown Noise' },
  pink: { id: 'pink-noise', label: 'Pink Noise' },
  'pink-noise': { id: 'pink-noise', label: 'Pink Noise' },
  white: { id: 'white-noise', label: 'White Noise' },
  'white-noise': { id: 'white-noise', label: 'White Noise' },
  fireplace: { id: 'warm-fireplace', label: 'Warm Fireplace' },
  fire: { id: 'warm-fireplace', label: 'Warm Fireplace' },
  'warm-fireplace': { id: 'warm-fireplace', label: 'Warm Fireplace' },
  ocean: { id: 'ocean-waves', label: 'Ocean Waves' },
  waves: { id: 'ocean-waves', label: 'Ocean Waves' },
  'ocean-waves': { id: 'ocean-waves', label: 'Ocean Waves' },
  creek: { id: 'mountain-creek', label: 'Alpine Creek' },
  'mountain-creek': { id: 'mountain-creek', label: 'Alpine Creek' },
  crickets: { id: 'summer-crickets', label: 'Summer Crickets' },
  'summer-crickets': { id: 'summer-crickets', label: 'Summer Crickets' },
  cabin: { id: 'cabin-flight', label: 'Cabin Flight' },
  flight: { id: 'cabin-flight', label: 'Cabin Flight' },
  'cabin-flight': { id: 'cabin-flight', label: 'Cabin Flight' },
  train: { id: 'night-train', label: 'Night Train' },
  'night-train': { id: 'night-train', label: 'Night Train' },
  rhodes: { id: 'gen-lofi-rhodes', label: 'Lo-Fi Rhodes' },
  'gen-lofi-rhodes': { id: 'gen-lofi-rhodes', label: 'Lo-Fi Rhodes' },
  bowls: { id: 'gen-singing-bowls', label: 'Singing Bowls' },
  'gen-singing-bowls': { id: 'gen-singing-bowls', label: 'Singing Bowls' },
  ambient: { id: 'gen-eno-ambient', label: 'Ambient Drift' },
  'gen-eno-ambient': { id: 'gen-eno-ambient', label: 'Ambient Drift' },
  space: { id: 'gen-deep-space', label: 'Deep Space Bed' },
  'gen-deep-space': { id: 'gen-deep-space', label: 'Deep Space Bed' },
};

export function resolveOverlayAliasLabel(soundscapeId: SoundscapeId): string {
  const entry = Object.values(OVERLAY_ALIAS_MAP).find((item) => item.id === soundscapeId);
  return entry?.label ?? soundscapeId;
}

/**
 * Pure quick-command parser for Ctrl+K palette inputs such as:
 * "sleep 30", "sleep off", "teleport", "+rain", "flac", "pomodoro", "bedside",
 * "worldmap", "passport", "alarm", "pip", "play", "pause", "like".
 */
export function parseQuickCommand(rawQuery: string): CommandPaletteQuickAction | null {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return null;

  // +<soundscape> overlay toggle (e.g. "+rain", "+vinyl", "+40hz", "+soft-rain")
  if (trimmed.startsWith('+')) {
    const token = trimmed.slice(1).trim();
    if (!token) return null;
    const direct = OVERLAY_ALIAS_MAP[token];
    if (direct) {
      return { type: 'toggle-overlay', soundscapeId: direct.id };
    }
    const prefixMatch = Object.entries(OVERLAY_ALIAS_MAP).find(([alias]) => alias.startsWith(token));
    if (prefixMatch) {
      return { type: 'toggle-overlay', soundscapeId: prefixMatch[1].id };
    }
    return null;
  }

  // sleep <minutes> | sleep off | sleep 0
  const sleepMatch = trimmed.match(/^sleep(?:\s+(off|cancel|stop|\d{1,3})\s*(?:m|min|mins|minutes)?)?$/);
  if (sleepMatch) {
    const arg = sleepMatch[1];
    if (!arg) {
      return { type: 'sleep', minutes: 30 };
    }
    if (arg === 'off' || arg === 'cancel' || arg === 'stop' || arg === '0') {
      return { type: 'sleep', minutes: null };
    }
    const mins = Math.max(1, Math.min(240, Number(arg)));
    if (Number.isFinite(mins)) {
      return { type: 'sleep', minutes: mins };
    }
  }

  if (trimmed === 'pomodoro' || trimmed === 'pomo' || trimmed === 'focus timer') {
    return { type: 'pomodoro' };
  }
  if (trimmed === 'bedside' || trimmed === 'oled' || trimmed === 'night clock') {
    return { type: 'bedside' };
  }
  if (trimmed === 'teleport' || trimmed === 'roulette' || trimmed === 'surprise') {
    return { type: 'teleport' };
  }
  if (trimmed === 'passport' || trimmed === 'stats' || trimmed === 'badges') {
    return { type: 'passport' };
  }
  if (trimmed === 'worldmap' || trimmed === 'world map' || trimmed === 'map') {
    return { type: 'worldmap' };
  }
  if (trimmed === 'alarm' || trimmed === 'wakeup' || trimmed === 'wake up' || trimmed === 'sunrise') {
    return { type: 'alarm' };
  }
  if (trimmed === 'pip' || trimmed === 'mini' || trimmed === 'miniplayer' || trimmed === 'mini-player') {
    return { type: 'pip' };
  }
  if (trimmed === 'flac' || trimmed === 'lossless' || trimmed === 'hires' || trimmed === 'hi-res') {
    return { type: 'flac' };
  }
  if (trimmed === 'play') {
    return { type: 'play-pause', desired: 'play' };
  }
  if (trimmed === 'pause' || trimmed === 'stop') {
    return { type: 'play-pause', desired: 'pause' };
  }
  if (trimmed === 'like' || trimmed === 'heart' || trimmed === 'favorite') {
    return { type: 'like' };
  }

  return null;
}

export function isLosslessStation(station: Station): boolean {
  if (station.providerId === 'flacradio') return true;
  if (station.tags?.some((t) => t.toLowerCase().includes('flac') || t.toLowerCase().includes('lossless'))) {
    return true;
  }
  return station.streams.some(
    (stream) =>
      stream.codec.toUpperCase().includes('FLAC') ||
      (stream.label ?? '').toLowerCase().includes('flac') ||
      (stream.label ?? '').toLowerCase().includes('lossless'),
  );
}

interface StaticCommandDef {
  id: string;
  title: string;
  subtitle: string;
  keywords: readonly string[];
  shortcutHint: string;
  action: CommandPaletteQuickAction;
}

const STATIC_COMMANDS: readonly StaticCommandDef[] = [
  {
    id: 'cmd:teleport',
    title: 'Teleport Radio Roulette',
    subtitle: 'Jump to a verified zero-ad world station',
    keywords: ['teleport', 'roulette', 'random', 'surprise', 'shuffle'],
    shortcutHint: 'teleport',
    action: { type: 'teleport' },
  },
  {
    id: 'cmd:sleep-30',
    title: 'Sleep Timer: 30 min',
    subtitle: '10-second smooth audio fade-out (or type "sleep 45", "sleep off")',
    keywords: ['sleep', 'timer', 'fade', 'bed'],
    shortcutHint: 'sleep 30',
    action: { type: 'sleep', minutes: 30 },
  },
  {
    id: 'cmd:pip',
    title: 'Pop Out Mini-Player (PiP)',
    subtitle: 'Floating Document Picture-in-Picture window with Play, Teleport & Like',
    keywords: ['pip', 'mini', 'mini-player', 'floating', 'window', 'picture'],
    shortcutHint: 'pip',
    action: { type: 'pip' },
  },
  {
    id: 'cmd:flac',
    title: 'Browse Lossless FLAC Stations',
    subtitle: 'Filter audiophile 16/24-bit FLAC streams',
    keywords: ['flac', 'lossless', 'audiophile', 'hires', 'hi-res'],
    shortcutHint: 'flac',
    action: { type: 'flac' },
  },
  {
    id: 'cmd:overlay-rain',
    title: 'Toggle Ambience Overlay: +Soft Rain',
    subtitle: 'Layer 0-MB procedural rain under live radio (or type "+vinyl", "+40hz")',
    keywords: ['+rain', 'rain', 'overlay', 'ambience', 'layer'],
    shortcutHint: '+rain',
    action: { type: 'toggle-overlay', soundscapeId: 'soft-rain' },
  },
  {
    id: 'cmd:pomodoro',
    title: 'Open Focus Pomodoro Timer',
    subtitle: '25/5 & 50/10 focus cycles with 40Hz binaural audio transitions',
    keywords: ['pomodoro', 'focus', 'study', 'work', '40hz', 'timer'],
    shortcutHint: 'pomodoro',
    action: { type: 'pomodoro' },
  },
  {
    id: 'cmd:bedside',
    title: 'Open Bedside OLED Night Clock',
    subtitle: 'True-black night display with warm amber & red dim themes',
    keywords: ['bedside', 'oled', 'clock', 'night', 'dim'],
    shortcutHint: 'bedside',
    action: { type: 'bedside' },
  },
  {
    id: 'cmd:worldmap',
    title: 'Open Day/Night World Radio Map',
    subtitle: 'Live solar terminator map with 22 global radio hubs & local times',
    keywords: ['worldmap', 'world', 'map', 'globe', 'timezone', 'local time'],
    shortcutHint: 'worldmap',
    action: { type: 'worldmap' },
  },
  {
    id: 'cmd:alarm',
    title: 'Open Sunrise Wake-Up Radio Alarm',
    subtitle: 'Gentle fade-in radio alarm with 0-MB offline fallback',
    keywords: ['alarm', 'wake', 'sunrise', 'morning'],
    shortcutHint: 'alarm',
    action: { type: 'alarm' },
  },
  {
    id: 'cmd:passport',
    title: 'Open Listening Passport & Stats',
    subtitle: '100% local listening minutes, countries visited & 1080x1080 share card',
    keywords: ['passport', 'stats', 'badges', 'streak', 'countries'],
    shortcutHint: 'passport',
    action: { type: 'passport' },
  },
  {
    id: 'cmd:play-pause',
    title: 'Play / Pause Audio',
    subtitle: 'Toggle current radio stream or soundscape playback',
    keywords: ['play', 'pause', 'stop', 'resume'],
    shortcutHint: 'play',
    action: { type: 'play-pause' },
  },
  {
    id: 'cmd:like',
    title: 'Like Current Track',
    subtitle: 'Save now-playing track to local Liked Songs',
    keywords: ['like', 'heart', 'save', 'favorite', 'song'],
    shortcutHint: 'like',
    action: { type: 'like' },
  },
];

function scoreTextMatch(query: string, candidate: string, boost = 0): number {
  const hay = candidate.toLowerCase();
  if (!hay) return 0;
  if (hay === query) return 300 + boost;
  if (hay.startsWith(query)) return 220 + boost;
  const wordBoundaryIdx = hay.indexOf(` ${query}`);
  if (wordBoundaryIdx !== -1) return 170 + boost;
  if (hay.includes(query)) return 110 + boost;
  return 0;
}

function buildQuickActionItem(
  action: CommandPaletteQuickAction,
  copy: CommandPaletteCopy,
): CommandPaletteCommandItem {
  switch (action.type) {
    case 'sleep':
      return {
        id: `cmd:parsed-sleep:${action.minutes ?? 'off'}`,
        kind: 'command',
        title: action.minutes === null ? copy.sleepOffTitle : copy.sleepSetTitle(action.minutes),
        subtitle: copy.sleepSubtitle,
        badge: copy.badgeCommand,
        shortcutHint: action.minutes === null ? 'sleep off' : `sleep ${action.minutes}`,
        action,
        score: 1000,
      };
    case 'toggle-overlay': {
      const label = resolveOverlayAliasLabel(action.soundscapeId);
      return {
        id: `cmd:parsed-overlay:${action.soundscapeId}`,
        kind: 'command',
        title: copy.overlayToggleTitle(label),
        subtitle: copy.overlayToggleSubtitle,
        badge: copy.badgeZeroMb,
        shortcutHint: `+${action.soundscapeId}`,
        action,
        score: 1000,
      };
    }
    default: {
      const matched = STATIC_COMMANDS.find((cmd) => cmd.action.type === action.type);
      return {
        id: `cmd:parsed-${action.type}`,
        kind: 'command',
        title: matched?.title ?? action.type,
        subtitle: matched?.subtitle ?? copy.sectionCommand,
        badge: copy.badgeCommand,
        shortcutHint: matched?.shortcutHint,
        action,
        score: 1000,
      };
    }
  }
}

export interface BuildCommandPaletteResultsInput {
  query: string;
  stations: readonly Station[];
  soundscapes?: readonly Station[];
  locale?: Locale;
  maxResults?: number;
}

export function buildCommandPaletteResults(
  input: BuildCommandPaletteResultsInput,
): CommandPaletteItem[] {
  const copy = getCommandPaletteCopy(input.locale);
  const maxResults = Math.max(4, Math.min(40, input.maxResults ?? 18));
  const rawQuery = input.query.trim();
  const q = rawQuery.toLowerCase();

  const soundscapeList = input.soundscapes ?? getSoundscapeStations();
  const radioStations = input.stations.filter((s) => s.providerId !== 'soundscape');

  if (!q) {
    const starter: CommandPaletteItem[] = [];

    for (const cmd of STATIC_COMMANDS.slice(0, 6)) {
      starter.push({
        id: cmd.id,
        kind: 'command',
        title: cmd.title,
        subtitle: cmd.subtitle,
        badge: copy.badgeCommand,
        shortcutHint: cmd.shortcutHint,
        action: cmd.action,
        score: 500,
      });
    }

    for (const station of radioStations.slice(0, 4)) {
      const lossless = isLosslessStation(station);
      starter.push({
        id: `station:${station.id}`,
        kind: 'station',
        title: station.name,
        subtitle: [station.brandName, station.countryCode].filter(Boolean).join(' · '),
        badge: lossless ? copy.badgeFlac : undefined,
        station,
        isLossless: lossless,
        score: 400,
      });
    }

    for (const recipe of CURATED_MIX_RECIPES.slice(0, 3)) {
      starter.push({
        id: `recipe:${recipe.id}`,
        kind: 'recipe',
        title: recipe.name,
        subtitle: recipe.tagline,
        badge: copy.badgeMix,
        recipe,
        score: 350,
      });
    }

    for (const sc of soundscapeList.slice(0, 3)) {
      starter.push({
        id: `soundscape:${sc.id}`,
        kind: 'soundscape',
        title: sc.name,
        subtitle: sc.description ?? '',
        badge: copy.badgeZeroMb,
        station: sc,
        soundscapeId: sc.remoteId as SoundscapeId,
        score: 300,
      });
    }

    return starter.slice(0, maxResults);
  }

  const results: CommandPaletteItem[] = [];
  const parsedAction = parseQuickCommand(rawQuery);
  const parsedActionType = parsedAction?.type ?? null;

  if (parsedAction) {
    results.push(buildQuickActionItem(parsedAction, copy));
  }

  // Commands
  for (const cmd of STATIC_COMMANDS) {
    if (parsedActionType && cmd.action.type === parsedActionType) continue;
    let best = Math.max(
      scoreTextMatch(q, cmd.title, 40),
      scoreTextMatch(q, cmd.subtitle, 10),
      scoreTextMatch(q, cmd.shortcutHint, 55),
    );
    for (const kw of cmd.keywords) {
      best = Math.max(best, scoreTextMatch(q, kw, 50));
    }
    if (best > 0) {
      results.push({
        id: cmd.id,
        kind: 'command',
        title: cmd.title,
        subtitle: cmd.subtitle,
        badge: copy.badgeCommand,
        shortcutHint: cmd.shortcutHint,
        action: cmd.action,
        score: best,
      });
    }
  }

  // Radio stations
  const seenStationIds = new Set<string>();
  for (const station of radioStations) {
    if (seenStationIds.has(station.id)) continue;
    seenStationIds.add(station.id);

    const lossless = isLosslessStation(station);
    let best = Math.max(
      scoreTextMatch(q, station.name, 60),
      scoreTextMatch(q, station.slug ?? '', 45),
      scoreTextMatch(q, station.brandName ?? '', 30),
      scoreTextMatch(q, station.description ?? '', 5),
      station.countryCode ? scoreTextMatch(q, station.countryCode, 15) : 0,
    );
    if (station.tags) {
      for (const tag of station.tags) {
        best = Math.max(best, scoreTextMatch(q, tag, 20));
      }
    }
    if ((q === 'flac' || q === 'lossless') && lossless) {
      best = Math.max(best, 260);
    }

    if (best > 0) {
      results.push({
        id: `station:${station.id}`,
        kind: 'station',
        title: station.name,
        subtitle: [station.brandName, station.countryCode, station.tags?.slice(0, 2).join(', ')]
          .filter(Boolean)
          .join(' · '),
        badge: lossless ? copy.badgeFlac : undefined,
        station,
        isLossless: lossless,
        score: best,
      });
    }
  }

  // 0-MB Soundscapes
  for (const sc of soundscapeList) {
    let best = Math.max(
      scoreTextMatch(q, sc.name, 48),
      scoreTextMatch(q, sc.remoteId, 44),
      scoreTextMatch(q, sc.description ?? '', 10),
    );
    if (sc.tags) {
      for (const tag of sc.tags) {
        best = Math.max(best, scoreTextMatch(q, tag, 18));
      }
    }
    if (best > 0) {
      results.push({
        id: `soundscape:${sc.id}`,
        kind: 'soundscape',
        title: sc.name,
        subtitle: sc.description ?? '',
        badge: copy.badgeZeroMb,
        station: sc,
        soundscapeId: sc.remoteId as SoundscapeId,
        score: best,
      });
    }
  }

  // Curated Mix Recipes
  for (const recipe of CURATED_MIX_RECIPES) {
    const best = Math.max(
      scoreTextMatch(q, recipe.name, 42),
      scoreTextMatch(q, recipe.id, 35),
      scoreTextMatch(q, recipe.tagline, 18),
      scoreTextMatch(q, recipe.mood, 20),
    );
    if (best > 0) {
      results.push({
        id: `recipe:${recipe.id}`,
        kind: 'recipe',
        title: recipe.name,
        subtitle: recipe.tagline,
        badge: copy.badgeMix,
        recipe,
        score: best,
      });
    }
  }

  // Countries
  for (const country of COUNTRY_OPTIONS) {
    const best = Math.max(
      scoreTextMatch(q, country.name, 36),
      scoreTextMatch(q, country.code, 30),
    );
    if (best > 0) {
      results.push({
        id: `country:${country.code}`,
        kind: 'country',
        title: country.name,
        subtitle: `${country.region} · ${country.code}`,
        badge: country.code,
        country,
        score: best,
      });
    }
  }

  // Categories / Genres
  for (const category of ALL_CATEGORIES) {
    let best = Math.max(
      scoreTextMatch(q, category.title, 34),
      scoreTextMatch(q, category.id, 28),
      scoreTextMatch(q, category.subtitle, 10),
    );
    if (category.keywords) {
      for (const kw of category.keywords) {
        best = Math.max(best, scoreTextMatch(q, kw, 20));
      }
    }
    if (best > 0) {
      results.push({
        id: `category:${category.id}`,
        kind: 'category',
        title: category.title,
        subtitle: category.subtitle,
        badge: copy.sectionGenre,
        category,
        score: best,
      });
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.title.localeCompare(b.title);
  });

  return results.slice(0, maxResults);
}

export const COMMAND_PALETTE_QUICK_CHIPS: readonly { label: string; query: string }[] = [
  { label: 'teleport', query: 'teleport' },
  { label: 'sleep 30', query: 'sleep 30' },
  { label: '+rain', query: '+rain' },
  { label: 'flac', query: 'flac' },
  { label: 'pomodoro', query: 'pomodoro' },
  { label: 'pip', query: 'pip' },
] as const;

export type CommandPaletteCategorySelectHandler = (categoryId: CategoryId) => void;
