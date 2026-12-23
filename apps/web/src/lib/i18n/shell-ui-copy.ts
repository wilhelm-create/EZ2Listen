import type { Locale } from './locales';

export interface ShellUiCopy {
  toolsButtonLabel: string;
  toolsButtonAria: string;
  toolsDialogAria: string;
  toolsDialogTitle: string;
  closeToolsAria: string;
  sectionPlayback: string;
  sectionRoutines: string;
  sectionLibrary: string;
  sectionPreferences: string;
  mixerLabel: string;
  mixerAria: string;
  equalizerLabel: string;
  appearanceLabel: string;
  showPlayerControlsAria: string;
  hidePlayerControlsAria: string;
  expandControlsAria: string;
  collapseControlsAria: string;
  ambienceButtonLabel: string;
  sleepChipAria: string;
  sectionsNavAria: string;
  sectionGenresLabel: string;
  sectionGenresShort: string;
  sectionPassportLabel: string;
  sectionPassportShort: string;
  sectionStudioLabel: string;
  sectionStudioShort: string;
  genresCrossLinkText: string;
  openPassportFolkCta: string;
  openStudioCta: string;
  studioTitle: string;
  studioSubtitle: string;
  studioZeroMbBadge: string;
  studioEnginesHeading: string;
  studioEngineActive: string;
  studioEngineStart: string;
  studioMixerHeading: string;
  studioSleepTimerLabel: string;
  passportTabFolklore: string;
  passportTabOverview: string;
  passportOpenWorldMapCta: string;
  folkloreTitle: string;
  folkloreSubtitle: string;
  folkloreDetectedBadge: string;
  folkloreAllRegions: string;
  folkloreStampedTemplate: string;
  folkloreProgressTemplate: string;
  folkloreOfflineHint: string;
}

const EN_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Tools',
  toolsButtonAria: 'Tools & settings',
  toolsDialogAria: 'Tools & settings',
  toolsDialogTitle: 'Tools & Settings',
  closeToolsAria: 'Close tools & settings',
  sectionPlayback: 'Playback',
  sectionRoutines: 'Routines',
  sectionLibrary: 'Library',
  sectionPreferences: 'Preferences',
  mixerLabel: 'Mixer',
  mixerAria: 'Open soundscape mixer',
  equalizerLabel: 'Equalizer',
  appearanceLabel: 'Theme',
  showPlayerControlsAria: 'Show player controls',
  hidePlayerControlsAria: 'Hide player controls',
  expandControlsAria: 'More player controls & ambience',
  collapseControlsAria: 'Collapse player controls',
  ambienceButtonLabel: 'Ambience',
  sleepChipAria: 'Sleep timer active — open tools',
  sectionsNavAria: 'App sections',
  sectionGenresLabel: 'Genre Search',
  sectionGenresShort: 'Genres',
  sectionPassportLabel: 'Passport & Folk',
  sectionPassportShort: 'Passport',
  sectionStudioLabel: '0-MB Studio',
  sectionStudioShort: 'Studio',
  genresCrossLinkText: 'Looking for local folklore, passport stamps, or 0-MB generated sounds?',
  openPassportFolkCta: 'Passport & Folklore',
  openStudioCta: '0-MB Studio',
  studioTitle: 'Generated Music & Sounds',
  studioSubtitle: 'Real-time Web Audio synthesis — 0 MB data, zero ads, 100% Lobby-Safe.',
  studioZeroMbBadge: '0 MB Offline · Lobby-Safe',
  studioEnginesHeading: 'Generative Music Engines (0 MB)',
  studioEngineActive: 'Active',
  studioEngineStart: 'Play',
  studioMixerHeading: 'Multi-Layer Sound Mixer',
  studioSleepTimerLabel: 'Sleep Timer',
  passportTabFolklore: 'Local & Folklore',
  passportTabOverview: 'Passport & Badges',
  passportOpenWorldMapCta: 'World Radio Map',
  folkloreTitle: 'Local Music & Folklore',
  folkloreSubtitle: 'Authentic traditional roots, folk ensembles, and local cultural radio — listen 10m to stamp each country.',
  folkloreDetectedBadge: 'Detected location',
  folkloreAllRegions: 'All',
  folkloreStampedTemplate: '{minutes}m stamped',
  folkloreProgressTemplate: '{minutes}/{target}m to stamp',
  folkloreOfflineHint: 'You are offline. Switch to 0-MB Studio for procedural music & soundscapes.',
};

const RO_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Instrumente',
  toolsButtonAria: 'Instrumente și setări',
  toolsDialogAria: 'Instrumente și setări',
  toolsDialogTitle: 'Instrumente și Setări',
  closeToolsAria: 'Închide instrumentele și setările',
  sectionPlayback: 'Redare',
  sectionRoutines: 'Rutine',
  sectionLibrary: 'Bibliotecă',
  sectionPreferences: 'Preferințe',
  mixerLabel: 'Mixer',
  mixerAria: 'Deschide mixerul multi-strat',
  equalizerLabel: 'Egalizator',
  appearanceLabel: 'Temă',
  showPlayerControlsAria: 'Afișează comenzile playerului',
  hidePlayerControlsAria: 'Ascunde comenzile playerului',
  expandControlsAria: 'Mai multe comenzi și ambianță',
  collapseControlsAria: 'Restrânge comenzile',
  ambienceButtonLabel: 'Ambianță',
  sleepChipAria: 'Temporizator activ — deschide instrumente',
  sectionsNavAria: 'Secțiuni aplicație',
  sectionGenresLabel: 'Genre Search',
  sectionGenresShort: 'Genuri',
  sectionPassportLabel: 'Passport & Folclor',
  sectionPassportShort: 'Passport',
  sectionStudioLabel: 'Studio 0-MB',
  sectionStudioShort: 'Studio',
  genresCrossLinkText: 'Cauți folclor local, ștampile de pașaport sau muzică generată 0 MB?',
  openPassportFolkCta: 'Passport & Folclor',
  openStudioCta: 'Studio 0-MB',
  studioTitle: 'Muzică & Sunete Generate',
  studioSubtitle: 'Sinteză Web Audio în timp real — 0 MB trafic, fără reclame, 100% Lobby-Safe.',
  studioZeroMbBadge: '0 MB Offline · Fără Taxe',
  studioEnginesHeading: 'Motoare muzicale generative (0 MB)',
  studioEngineActive: 'Activ',
  studioEngineStart: 'Pornește',
  studioMixerHeading: 'Mixer multi-strat',
  studioSleepTimerLabel: 'Temporizator Somn',
  passportTabFolklore: 'Folclor & Local',
  passportTabOverview: 'Pașaport & Insigne',
  passportOpenWorldMapCta: 'Harta Radio Mondială',
  folkloreTitle: 'Muzică Locală & Folclor',
  folkloreSubtitle: 'Tradiții muzicale autentice, folclor regional și radio cultural local — ascultă 10 min pentru a ștampila fiecare țară.',
  folkloreDetectedBadge: 'Locație detectată',
  folkloreAllRegions: 'Toate',
  folkloreStampedTemplate: '{minutes}m ștampilat',
  folkloreProgressTemplate: '{minutes}/{target}m pt. ștampilă',
  folkloreOfflineHint: 'Ești offline. Trece la Studio 0-MB pentru muzică și sunete procedurale.',
};

const DE_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Tools',
  toolsButtonAria: 'Tools & Einstellungen',
  toolsDialogAria: 'Tools & Einstellungen',
  toolsDialogTitle: 'Tools & Einstellungen',
  closeToolsAria: 'Tools & Einstellungen schließen',
  sectionPlayback: 'Wiedergabe',
  sectionRoutines: 'Routinen',
  sectionLibrary: 'Bibliothek',
  sectionPreferences: 'Einstellungen',
  mixerLabel: 'Mixer',
  mixerAria: 'Klangwelten-Mixer öffnen',
  equalizerLabel: 'Equalizer',
  appearanceLabel: 'Design',
  showPlayerControlsAria: 'Player-Steuerung anzeigen',
  hidePlayerControlsAria: 'Player-Steuerung ausblenden',
  expandControlsAria: 'Weitere Steuerung & Ambiente',
  collapseControlsAria: 'Steuerung einklappen',
  ambienceButtonLabel: 'Ambiente',
  sleepChipAria: 'Sleep-Timer aktiv — Tools öffnen',
  sectionsNavAria: 'App-Bereiche',
  sectionGenresLabel: 'Genresuche',
  sectionGenresShort: 'Genres',
  sectionPassportLabel: 'Pass & Folklore',
  sectionPassportShort: 'Pass',
  sectionStudioLabel: '0-MB-Studio',
  sectionStudioShort: 'Studio',
  genresCrossLinkText: 'Auf der Suche nach Folklore, Reisepass-Stempeln oder 0-MB-Klängen?',
  openPassportFolkCta: 'Pass & Folklore',
  openStudioCta: '0-MB-Studio',
  studioTitle: 'Generierte Musik & Klänge',
  studioSubtitle: 'Echtzeit-Web-Audio-Synthese — 0 MB Daten, werbefrei, 100 % Lobby-sicher.',
  studioZeroMbBadge: '0 MB Offline · Lobby-sicher',
  studioEnginesHeading: 'Generative Musik-Engines (0 MB)',
  studioEngineActive: 'Aktiv',
  studioEngineStart: 'Starten',
  studioMixerHeading: 'Mehrspur-Klangmixer',
  studioSleepTimerLabel: 'Sleep-Timer',
  passportTabFolklore: 'Lokal & Folklore',
  passportTabOverview: 'Pass & Abzeichen',
  passportOpenWorldMapCta: 'Welt-Radiokarte',
  folkloreTitle: 'Lokale Musik & Folklore',
  folkloreSubtitle: 'Authentische Traditionen, Volksmusik und lokales Kulturradio — 10 Min. hören für den Länderstempel.',
  folkloreDetectedBadge: 'Erkannter Standort',
  folkloreAllRegions: 'Alle',
  folkloreStampedTemplate: '{minutes} Min. gestempelt',
  folkloreProgressTemplate: '{minutes}/{target} Min. bis Stempel',
  folkloreOfflineHint: 'Du bist offline. Wechsle zum 0-MB-Studio für prozedurale Musik & Klänge.',
};

const FR_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Outils',
  toolsButtonAria: 'Outils et paramètres',
  toolsDialogAria: 'Outils et paramètres',
  toolsDialogTitle: 'Outils et Paramètres',
  closeToolsAria: 'Fermer les outils et paramètres',
  sectionPlayback: 'Lecture',
  sectionRoutines: 'Routines',
  sectionLibrary: 'Bibliothèque',
  sectionPreferences: 'Préférences',
  mixerLabel: 'Mixeur',
  mixerAria: 'Ouvrir le mixeur sonore',
  equalizerLabel: 'Égaliseur',
  appearanceLabel: 'Thème',
  showPlayerControlsAria: 'Afficher les contrôles du lecteur',
  hidePlayerControlsAria: 'Masquer les contrôles du lecteur',
  expandControlsAria: 'Plus de contrôles et ambiance',
  collapseControlsAria: 'Réduire les contrôles',
  ambienceButtonLabel: 'Ambiance',
  sleepChipAria: 'Minuterie active — ouvrir les outils',
  sectionsNavAria: 'Sections de l’application',
  sectionGenresLabel: 'Genres',
  sectionGenresShort: 'Genres',
  sectionPassportLabel: 'Passeport & Folk',
  sectionPassportShort: 'Passeport',
  sectionStudioLabel: 'Studio 0-Mo',
  sectionStudioShort: 'Studio',
  genresCrossLinkText: 'Envie de folklore local, de tampons de passeport ou de sons 0 Mo ?',
  openPassportFolkCta: 'Passeport & Folklore',
  openStudioCta: 'Studio 0-Mo',
  studioTitle: 'Musique & Sons Générés',
  studioSubtitle: 'Synthèse Web Audio en temps réel — 0 Mo de données, sans pub, 100 % Lobby-Safe.',
  studioZeroMbBadge: '0 Mo Hors ligne · Lobby-Safe',
  studioEnginesHeading: 'Moteurs musicaux génératifs (0 Mo)',
  studioEngineActive: 'Actif',
  studioEngineStart: 'Lire',
  studioMixerHeading: 'Mixeur multicouche',
  studioSleepTimerLabel: 'Minuterie de sommeil',
  passportTabFolklore: 'Local & Folklore',
  passportTabOverview: 'Passeport & Badges',
  passportOpenWorldMapCta: 'Carte Radio Mondiale',
  folkloreTitle: 'Musique Locale & Folklore',
  folkloreSubtitle: 'Traditions authentiques et radios culturelles locales — écoutez 10 min pour tamponner chaque pays.',
  folkloreDetectedBadge: 'Position détectée',
  folkloreAllRegions: 'Toutes',
  folkloreStampedTemplate: '{minutes}m tamponné',
  folkloreProgressTemplate: '{minutes}/{target}m pour le tampon',
  folkloreOfflineHint: 'Vous êtes hors ligne. Passez au Studio 0-Mo pour la musique procédurale.',
};

const ES_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Herramientas',
  toolsButtonAria: 'Herramientas y ajustes',
  toolsDialogAria: 'Herramientas y ajustes',
  toolsDialogTitle: 'Herramientas y Ajustes',
  closeToolsAria: 'Cerrar herramientas y ajustes',
  sectionPlayback: 'Reproducción',
  sectionRoutines: 'Rutinas',
  sectionLibrary: 'Biblioteca',
  sectionPreferences: 'Preferencias',
  mixerLabel: 'Mezclador',
  mixerAria: 'Abrir mezclador de sonidos',
  equalizerLabel: 'Ecualizador',
  appearanceLabel: 'Tema',
  showPlayerControlsAria: 'Mostrar controles del reproductor',
  hidePlayerControlsAria: 'Ocultar controles del reproductor',
  expandControlsAria: 'Más controles y ambiente',
  collapseControlsAria: 'Contraer controles',
  ambienceButtonLabel: 'Ambiente',
  sleepChipAria: 'Temporizador activo — abrir herramientas',
  sectionsNavAria: 'Secciones de la aplicación',
  sectionGenresLabel: 'Géneros',
  sectionGenresShort: 'Géneros',
  sectionPassportLabel: 'Pasaporte y Folk',
  sectionPassportShort: 'Pasaporte',
  sectionStudioLabel: 'Estudio 0-MB',
  sectionStudioShort: 'Estudio',
  genresCrossLinkText: '¿Buscas folclore local, sellos de pasaporte o sonidos generados 0 MB?',
  openPassportFolkCta: 'Pasaporte y Folclore',
  openStudioCta: 'Estudio 0-MB',
  studioTitle: 'Música y Sonidos Generados',
  studioSubtitle: 'Síntesis Web Audio en tiempo real — 0 MB de datos, sin anuncios, 100 % Lobby-Safe.',
  studioZeroMbBadge: '0 MB Sin conexión · Lobby-Safe',
  studioEnginesHeading: 'Motores de música generativa (0 MB)',
  studioEngineActive: 'Activo',
  studioEngineStart: 'Reproducir',
  studioMixerHeading: 'Mezclador multicapa',
  studioSleepTimerLabel: 'Temporizador',
  passportTabFolklore: 'Local y Folclore',
  passportTabOverview: 'Pasaporte e Insignias',
  passportOpenWorldMapCta: 'Mapa Mundial de Radio',
  folkloreTitle: 'Música Local y Folclore',
  folkloreSubtitle: 'Raíces tradicionales y radio cultural local — escucha 10 min para sellar cada país.',
  folkloreDetectedBadge: 'Ubicación detectada',
  folkloreAllRegions: 'Todas',
  folkloreStampedTemplate: '{minutes}m sellado',
  folkloreProgressTemplate: '{minutes}/{target}m para sello',
  folkloreOfflineHint: 'Estás sin conexión. Cambia al Estudio 0-MB para música y sonidos procedurales.',
};

const IT_COPY: ShellUiCopy = {
  toolsButtonLabel: 'Strumenti',
  toolsButtonAria: 'Strumenti e impostazioni',
  toolsDialogAria: 'Strumenti e impostazioni',
  toolsDialogTitle: 'Strumenti e Impostazioni',
  closeToolsAria: 'Chiudi strumenti e impostazioni',
  sectionPlayback: 'Riproduzione',
  sectionRoutines: 'Routine',
  sectionLibrary: 'Libreria',
  sectionPreferences: 'Preferenze',
  mixerLabel: 'Mixer',
  mixerAria: 'Apri mixer ambientale',
  equalizerLabel: 'Equalizzatore',
  appearanceLabel: 'Tema',
  showPlayerControlsAria: 'Mostra controlli lettore',
  hidePlayerControlsAria: 'Nascondi controlli lettore',
  expandControlsAria: 'Altri controlli e atmosfera',
  collapseControlsAria: 'Comprimi controlli',
  ambienceButtonLabel: 'Atmosfera',
  sleepChipAria: 'Timer attivo — apri strumenti',
  sectionsNavAria: 'Sezioni dell’app',
  sectionGenresLabel: 'Generi',
  sectionGenresShort: 'Generi',
  sectionPassportLabel: 'Passaporto & Folk',
  sectionPassportShort: 'Passaporto',
  sectionStudioLabel: 'Studio 0-MB',
  sectionStudioShort: 'Studio',
  genresCrossLinkText: 'Cerchi folklore locale, timbri passaporto o suoni generati da 0 MB?',
  openPassportFolkCta: 'Passaporto & Folklore',
  openStudioCta: 'Studio 0-MB',
  studioTitle: 'Musica e Suoni Generati',
  studioSubtitle: 'Sintesi Web Audio in tempo reale — 0 MB dati, zero pubblicità, 100% Lobby-Safe.',
  studioZeroMbBadge: '0 MB Offline · Lobby-Safe',
  studioEnginesHeading: 'Motori musicali generativi (0 MB)',
  studioEngineActive: 'Attivo',
  studioEngineStart: 'Avvia',
  studioMixerHeading: 'Mixer multistrato',
  studioSleepTimerLabel: 'Timer Sonno',
  passportTabFolklore: 'Locale & Folklore',
  passportTabOverview: 'Passaporto & Badge',
  passportOpenWorldMapCta: 'Mappa Radio Mondiale',
  folkloreTitle: 'Musica Locale & Folklore',
  folkloreSubtitle: 'Tradizioni autentiche e radio culturali locali — ascolta 10 min per timbrare ogni paese.',
  folkloreDetectedBadge: 'Posizione rilevata',
  folkloreAllRegions: 'Tutte',
  folkloreStampedTemplate: '{minutes}m timbrato',
  folkloreProgressTemplate: '{minutes}/{target}m per il timbro',
  folkloreOfflineHint: 'Sei offline. Passa a Studio 0-MB per musica e suoni procedurali.',
};

const SHELL_UI_COPY_MAP: Partial<Record<Locale, ShellUiCopy>> = {
  en: EN_COPY,
  ro: RO_COPY,
  de: DE_COPY,
  fr: FR_COPY,
  es: ES_COPY,
  it: IT_COPY,
};

export function getShellUiCopy(locale: Locale | string): ShellUiCopy {
  return SHELL_UI_COPY_MAP[locale as Locale] ?? EN_COPY;
}
