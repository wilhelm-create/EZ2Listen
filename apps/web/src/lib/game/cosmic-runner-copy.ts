export interface CosmicRunnerCopy {
  launchButtonLabel: string;
  launchButtonAria: string;
  dialogAria: string;
  canvasAria: string;
  title: string;
  pitch: string;
  controlsHintPrimary: string;
  controlsHintSecondary: string;
  startButton: string;
  musicSyncTip: string;
  startMusicAction: string;
  scoreLabel: string;
  bestLabel: string;
  comboLabel: string;
  distanceLabel: string;
  orbsLabel: string;
  maxComboLabel: string;
  liveSyncBadge: string;
  demoSignalBadge: string;
  shieldChip: string;
  slowmoChip: string;
  hyperdriveChip: string;
  goLabel: string;
  pausedTitle: string;
  pausedHint: string;
  resumeButton: string;
  restartButton: string;
  gameOverTitle: string;
  newRecordBadge: string;
  playAgainButton: string;
  backToVisualsButton: string;
  pauseAria: string;
  resumeAria: string;
  playMusicAria: string;
  pauseMusicAria: string;
  closeAria: string;
  livesAria: string;
}

const EN_COPY: CosmicRunnerCopy = {
  launchButtonLabel: 'Play',
  launchButtonAria: 'Play Cosmic Beat Runner',
  dialogAria: 'Cosmic Beat Runner arcade game',
  canvasAria: 'Cosmic Beat Runner interactive game canvas',
  title: 'Cosmic Beat Runner',
  pitch:
    'Pilot your alien saucer through a live music spectrum canyon. Dodge beat spikes & UFOs, collect energy orbs, and ignite Hyperdrive on drops.',
  controlsHintPrimary: 'Hold Space / ↑ / W / Mouse / Touch to thrust upward · Release to glide down',
  controlsHintSecondary: 'P Pause · Enter Start / Restart · Esc Pause or Exit',
  startButton: 'Start',
  musicSyncTip: 'Tip: Start playing music for real-time audio sync instead of demo signal.',
  startMusicAction: 'Play music',
  scoreLabel: 'Score',
  bestLabel: 'Best',
  comboLabel: 'Combo',
  distanceLabel: 'Distance',
  orbsLabel: 'Orbs',
  maxComboLabel: 'Max Combo',
  liveSyncBadge: 'Live music sync',
  demoSignalBadge: 'Demo signal',
  shieldChip: 'SHIELD',
  slowmoChip: 'SLOW-MO',
  hyperdriveChip: 'HYPERDRIVE',
  goLabel: 'GO!',
  pausedTitle: 'Paused',
  pausedHint: 'Holding orbit in deep space. Press P or Resume when ready.',
  resumeButton: 'Resume',
  restartButton: 'Restart',
  gameOverTitle: 'Game Over',
  newRecordBadge: 'New record!',
  playAgainButton: 'Play again',
  backToVisualsButton: 'Back to visuals',
  pauseAria: 'Pause game',
  resumeAria: 'Resume game',
  playMusicAria: 'Play music',
  pauseMusicAria: 'Pause music',
  closeAria: 'Close Cosmic Beat Runner',
  livesAria: 'Lives remaining',
};

const RO_COPY: CosmicRunnerCopy = {
  launchButtonLabel: 'Joc',
  launchButtonAria: 'Joacă Cosmic Beat Runner',
  dialogAria: 'Joc arcade Cosmic Beat Runner',
  canvasAria: 'Suprafață de joc interactivă Cosmic Beat Runner',
  title: 'Cosmic Beat Runner',
  pitch:
    'Pilotează nava extraterestră printr-un canion spectral generat live din muzică. Ferește-te de țepii de beat și OZN-uri, adună sfere de energie și activează Hyperdrive pe drop.',
  controlsHintPrimary:
    'Ține apăsat Space / ↑ / W / Click / Touch pentru propulsie · Eliberează pentru coborâre',
  controlsHintSecondary: 'P Pauză · Enter Start / Reîncepe · Esc Pauză sau Ieșire',
  startButton: 'Start',
  musicSyncTip: 'Sfat: Pornește muzica pentru sincronizare audio reală în locul semnalului demo.',
  startMusicAction: 'Pornește muzica',
  scoreLabel: 'Scor',
  bestLabel: 'Record',
  comboLabel: 'Combo',
  distanceLabel: 'Distanță',
  orbsLabel: 'Sfere',
  maxComboLabel: 'Combo maxim',
  liveSyncBadge: 'Sincronizare muzică live',
  demoSignalBadge: 'Semnal demo',
  shieldChip: 'SCUT',
  slowmoChip: 'SLOW-MO',
  hyperdriveChip: 'HYPERDRIVE',
  goLabel: 'START!',
  pausedTitle: 'Joc în pauză',
  pausedHint: 'Navă pe orbită în spațiu. Apasă P sau Continuă când ești gata.',
  resumeButton: 'Continuă',
  restartButton: 'Reîncepe',
  gameOverTitle: 'Sfârșit de misiune',
  newRecordBadge: 'Record nou!',
  playAgainButton: 'Joacă din nou',
  backToVisualsButton: 'Înapoi la vizualizator',
  pauseAria: 'Pune jocul în pauză',
  resumeAria: 'Reia jocul',
  playMusicAria: 'Pornește muzica',
  pauseMusicAria: 'Pune muzica în pauză',
  closeAria: 'Închide Cosmic Beat Runner',
  livesAria: 'Vieți rămase',
};

export function getCosmicRunnerCopy(locale?: string): CosmicRunnerCopy {
  return locale === 'ro' ? RO_COPY : EN_COPY;
}
