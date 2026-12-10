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
