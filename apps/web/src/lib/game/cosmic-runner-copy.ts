import type { CosmicThemeId } from './cosmic-runner-themes';

export interface CosmicRunnerCopy {
  launchButtonLabel: string;
  launchButtonAria: string;
  dialogAria: string;
  canvasAria: string;
  title: string;
  pitch: string;
  controlsHintPrimary: string;
  controlsHintFire: string;
  controlsHintSecondary: string;
  startButton: string;
  musicSyncTip: string;
  dailySyncNotice: string;
  startMusicAction: string;
  scoreLabel: string;
  bestLabel: string;
  comboLabel: string;
  distanceLabel: string;
  orbsLabel: string;
  maxComboLabel: string;
  liveSyncBadge: string;
  demoSignalBadge: string;
  dailySignalBadge: string;
  liveSignalShort: string;
  demoSignalShort: string;
  dailySignalShort: string;
  shieldChip: string;
  slowmoChip: string;
  hyperdriveChip: string;
  zenChip: string;
  goLabel: string;
  pausedTitle: string;
  pausedHint: string;
  resumeButton: string;
  restartButton: string;
  gameOverTitle: string;
  newRecordBadge: string;
  playAgainButton: string;
  backToVisualsButton: string;
  backToMenuButton: string;
  pauseAria: string;
  resumeAria: string;
  playMusicAria: string;
  pauseMusicAria: string;
  closeAria: string;
  livesAria: string;

  // Fire & Combat
  fireButtonLabel: string;
  fireButtonAria: string;
  perfectLabel: string;
  perfectStreakLabel: string;
  perfectShotsLabel: string;
  ufosDestroyedLabel: string;
  bossesDefeatedLabel: string;

  // Modes & Themes
  themeLabel: string;
  themes: Record<CosmicThemeId, string>;
  modeClassicTitle: string;
  modeClassicDesc: string;
  modeDailyTitle: string;
  modeDailyDesc: string;
  modeZenTitle: string;
  modeZenDesc: string;
  dailyDateLabel: string;
  dailyResetsInLabel: string;
  dailyTodaysBestLabel: string;
  dailyMyRankLabel: string;
  orbBankLabel: string;
  orbsUnit: string;
  hangarButton: string;
  leaderboardButton: string;
  exitZenButton: string;
  zenSummaryTitle: string;
  zenSummarySubtitle: string;
  orbsBankedLabel: string;

  // Hangar
  hangarTitle: string;
  hangarSubtitle: string;
  shipsSectionTitle: string;
  pilotsSectionTitle: string;
  selectedBadge: string;
  unlockedBadge: string;
  lockedBadge: string;
  freeLabel: string;
  selectAction: string;
  unlockAction: string;
  confirmUnlockAction: string;
  cancelAction: string;
  needMoreOrbsLabel: string;
  closePanelAria: string;

  // Leaderboard
  leaderboardTitle: string;
  leaderboardSubtitle: string;
  boardDaily: string;
  boardWeekly: string;
  boardAlltime: string;
  leaderboardLoading: string;
  leaderboardEmpty: string;
  leaderboardOffline: string;
  leaderboardNotConfigured: string;
  retryButton: string;
  youBadge: string;
  yourRankLabel: string;
  passportHint: string;
  colPilotShip: string;
  colStats: string;

  // Score Submission
  submittingScore: string;
  scoreAcceptedPrefix: string;
  personalBestTag: string;
  submissionUnrankedOffline: string;
  submissionRateLimit: string;
  submissionRejected: string;

  // Boss HUD
  bossIncomingBanner: string;
  bossName: string;
  bossPhaseLabel: string;
  bossDefeatedBanner: string;
  bossEscapedBanner: string;
}

const EN_COPY: CosmicRunnerCopy = {
  launchButtonLabel: 'Play',
  launchButtonAria: 'Play Cosmic Beat Runner',
  dialogAria: 'Cosmic Beat Runner arcade game',
  canvasAria: 'Cosmic Beat Runner interactive game canvas',
  title: 'Cosmic Beat Runner',
  pitch:
    'Pilot your alien saucer through a live music spectrum canyon. Dodge beat spikes & UFOs, blast bosses on the beat, and ignite Hyperdrive on drops.',
  controlsHintPrimary: 'Hold Space / ↑ / W / Click / Touch to thrust upward · Release to glide',
  controlsHintFire: 'Press F / J / X / Right-click / FIRE to shoot · Time shots to the beat for PERFECT!',
  controlsHintSecondary: 'P Pause · Enter Start / Fire (in flight) · Esc Close panel or Pause',
  startButton: 'Launch Mission',
  musicSyncTip: 'Tip: Start playing music for real-time audio sync instead of demo signal.',
  dailySyncNotice: 'Daily Challenge uses a synchronized daily beat signal so every pilot plays the same chart.',
  startMusicAction: 'Play music',
  scoreLabel: 'Score',
  bestLabel: 'Best',
  comboLabel: 'Combo',
  distanceLabel: 'Distance',
  orbsLabel: 'Orbs',
  maxComboLabel: 'Max Combo',
  liveSyncBadge: 'Live music sync',
  demoSignalBadge: 'Demo signal',
  dailySignalBadge: 'Daily signal',
  liveSignalShort: 'LIVE',
  demoSignalShort: 'DEMO',
  dailySignalShort: 'DAILY',
  shieldChip: 'SHIELD',
  slowmoChip: 'SLOW-MO',
  hyperdriveChip: 'HYPERDRIVE',
  zenChip: 'ZEN',
  goLabel: 'GO!',
  pausedTitle: 'Paused',
  pausedHint: 'Holding orbit in deep space. Press P or Resume when ready.',
  resumeButton: 'Resume',
  restartButton: 'Restart',
  gameOverTitle: 'Game Over',
  newRecordBadge: 'New record!',
  playAgainButton: 'Play again',
  backToVisualsButton: 'Back to visuals',
  backToMenuButton: 'Modes',
  pauseAria: 'Pause game',
  resumeAria: 'Resume game',
  playMusicAria: 'Play music',
  pauseMusicAria: 'Pause music',
  closeAria: 'Close Cosmic Beat Runner',
  livesAria: 'Lives remaining',

  fireButtonLabel: 'FIRE',
  fireButtonAria: 'Fire laser cannon',
  perfectLabel: 'PERFECT!',
  perfectStreakLabel: 'Perfect streak',
  perfectShotsLabel: 'Perfect shots',
  ufosDestroyedLabel: 'UFOs destroyed',
  bossesDefeatedLabel: 'Bosses defeated',

  themeLabel: 'Theme',
  themes: {
    synthwave: 'Synthwave',
    lofi: 'Lo-fi',
    techno: 'Techno',
    ambient: 'Ambient',
  },
  modeClassicTitle: 'Classic',
  modeClassicDesc: '3 lives · Mothership boss · Weekly & All-Time ranks',
  modeDailyTitle: 'Daily Challenge',
  modeDailyDesc: 'Same deterministic track & seed for everyone today · Daily rank',
  modeZenTitle: 'Zen',
  modeZenDesc: 'No lives · Chill pace · Bank orbs on exit · Unranked',
  dailyDateLabel: 'UTC Date',
  dailyResetsInLabel: 'Resets 00:00 UTC',
  dailyTodaysBestLabel: "Today's best",
  dailyMyRankLabel: 'My rank',
  orbBankLabel: 'Orb bank',
  orbsUnit: 'orbs',
  hangarButton: 'Hangar',
  leaderboardButton: 'Leaderboard',
  exitZenButton: 'Finish Zen',
  zenSummaryTitle: 'Zen Flight Complete',
  zenSummarySubtitle: 'Your collected energy orbs have been banked in the Hangar.',
  orbsBankedLabel: 'orbs banked',

  hangarTitle: 'Cosmic Hangar',
  hangarSubtitle: 'Spend energy orbs to unlock custom starships and alien pilots.',
  shipsSectionTitle: 'Starships',
  pilotsSectionTitle: 'Alien Pilots',
  selectedBadge: 'Selected',
  unlockedBadge: 'Unlocked',
  lockedBadge: 'Locked',
  freeLabel: 'Free',
  selectAction: 'Select',
  unlockAction: 'Unlock',
  confirmUnlockAction: 'Confirm',
  cancelAction: 'Cancel',
  needMoreOrbsLabel: 'Not enough orbs',
  closePanelAria: 'Close panel',

  leaderboardTitle: 'Global Leaderboard',
  leaderboardSubtitle: 'Top Cosmic Beat Runner pilots across EZ2Listen.',
  boardDaily: 'Daily',
  boardWeekly: 'Weekly',
  boardAlltime: 'All-time',
  leaderboardLoading: 'Loading leaderboard…',
  leaderboardEmpty: 'No runs recorded on this board yet. Be the first to claim #1!',
  leaderboardOffline: 'Could not reach the leaderboard right now.',
  leaderboardNotConfigured: 'Global leaderboard is not configured in this environment.',
  retryButton: 'Retry',
  youBadge: 'YOU',
  yourRankLabel: 'Your rank',
  passportHint: 'Join the Listening Passport to appear on the global leaderboard',
  colPilotShip: 'Pilot · Ship',
  colStats: 'Stats',

  submittingScore: 'Submitting…',
  scoreAcceptedPrefix: 'Rank',
  personalBestTag: 'New personal best!',
  submissionUnrankedOffline: 'Run completed offline (unranked).',
  submissionRateLimit: 'Rate limit reached — please try again shortly.',
  submissionRejected: 'Score not ranked',

  bossIncomingBanner: '⚠ MOTHERSHIP INCOMING',
  bossName: 'Mothership',
  bossPhaseLabel: 'Phase',
  bossDefeatedBanner: 'MOTHERSHIP DEFEATED! +5,000',
  bossEscapedBanner: 'Mothership escaped',
};

const RO_COPY: CosmicRunnerCopy = {
  launchButtonLabel: 'Joc',
  launchButtonAria: 'Joacă Cosmic Beat Runner',
  dialogAria: 'Joc arcade Cosmic Beat Runner',
  canvasAria: 'Suprafață de joc interactivă Cosmic Beat Runner',
  title: 'Cosmic Beat Runner',
  pitch:
    'Pilotează nava extraterestră printr-un canion spectral generat din muzică. Ferește-te de țepi și OZN-uri, doboară boși pe beat și activează Hyperdrive pe drop.',
  controlsHintPrimary:
    'Ține apăsat Space / ↑ / W / Click / Touch pentru propulsie · Eliberează pentru coborâre',
  controlsHintFire:
    'Apasă F / J / X / Click dreapta / FOC pentru a trage · Trage pe beat pentru PERFECT!',
  controlsHintSecondary: 'P Pauză · Enter Start / Foc (în zbor) · Esc Închide panou sau Pauză',
  startButton: 'Pornește misiunea',
  musicSyncTip: 'Sfat: Pornește muzica pentru sincronizare audio reală în locul semnalului demo.',
  dailySyncNotice: 'Provocarea Zilei folosește un semnal zilnic sincronizat pentru toți piloții.',
  startMusicAction: 'Pornește muzica',
  scoreLabel: 'Scor',
  bestLabel: 'Record',
  comboLabel: 'Combo',
  distanceLabel: 'Distanță',
  orbsLabel: 'Sfere',
  maxComboLabel: 'Combo maxim',
  liveSyncBadge: 'Sincronizare muzică live',
  demoSignalBadge: 'Semnal demo',
  dailySignalBadge: 'Semnal zilnic',
  liveSignalShort: 'LIVE',
  demoSignalShort: 'DEMO',
  dailySignalShort: 'ZILNIC',
  shieldChip: 'SCUT',
  slowmoChip: 'SLOW-MO',
  hyperdriveChip: 'HYPERDRIVE',
  zenChip: 'ZEN',
  goLabel: 'START!',
  pausedTitle: 'Joc în pauză',
  pausedHint: 'Navă pe orbită în spațiu. Apasă P sau Continuă când ești gata.',
  resumeButton: 'Continuă',
  restartButton: 'Reîncepe',
  gameOverTitle: 'Sfârșit de misiune',
  newRecordBadge: 'Record nou!',
  playAgainButton: 'Joacă din nou',
  backToVisualsButton: 'Înapoi la vizualizator',
  backToMenuButton: 'Moduri',
  pauseAria: 'Pune jocul în pauză',
  resumeAria: 'Reia jocul',
  playMusicAria: 'Pornește muzica',
  pauseMusicAria: 'Pune muzica în pauză',
  closeAria: 'Închide Cosmic Beat Runner',
  livesAria: 'Vieți rămase',

  fireButtonLabel: 'FOC',
  fireButtonAria: 'Trage cu tunul laser',
  perfectLabel: 'PERFECT!',
  perfectStreakLabel: 'Serie perfectă',
  perfectShotsLabel: 'Lovituri perfecte',
  ufosDestroyedLabel: 'OZN-uri distruse',
  bossesDefeatedLabel: 'Boși învinși',

  themeLabel: 'Temă',
  themes: {
    synthwave: 'Synthwave',
    lofi: 'Lo-fi',
    techno: 'Techno',
    ambient: 'Ambient',
  },
  modeClassicTitle: 'Clasic',
  modeClassicDesc: '3 vieți · Boss Mothership · Clasament săptămânal și general',
  modeDailyTitle: 'Provocarea Zilei',
  modeDailyDesc: 'Același nivel și seed pentru toți azi · Clasament zilnic',
  modeZenTitle: 'Zen',
  modeZenDesc: 'Fără vieți · Ritm relaxat · Sfere salvate la ieșire · Neclasat',
  dailyDateLabel: 'Data UTC',
  dailyResetsInLabel: 'Resetare 00:00 UTC',
  dailyTodaysBestLabel: 'Recordul zilei',
  dailyMyRankLabel: 'Locul meu',
  orbBankLabel: 'Bancă sfere',
  orbsUnit: 'sfere',
  hangarButton: 'Hangar',
  leaderboardButton: 'Clasament',
  exitZenButton: 'Încheie Zen',
  zenSummaryTitle: 'Zbor Zen încheiat',
  zenSummarySubtitle: 'Sferele de energie adunate au fost depuse în Hangar.',
  orbsBankedLabel: 'sfere salvate',

  hangarTitle: 'Hangar Cosmic',
  hangarSubtitle: 'Folosește sferele de energie pentru a debloca nave și piloți extratereștri.',
  shipsSectionTitle: 'Nave spațiale',
  pilotsSectionTitle: 'Piloți extratereștri',
  selectedBadge: 'Selectat',
  unlockedBadge: 'Deblocat',
  lockedBadge: 'Blocat',
  freeLabel: 'Gratuit',
  selectAction: 'Selectează',
  unlockAction: 'Deblochează',
  confirmUnlockAction: 'Confirmă',
  cancelAction: 'Anulează',
  needMoreOrbsLabel: 'Sfere insuficiente',
  closePanelAria: 'Închide panoul',

  leaderboardTitle: 'Clasament Global',
  leaderboardSubtitle: 'Cei mai buni piloți Cosmic Beat Runner din EZ2Listen.',
  boardDaily: 'Zilnic',
  boardWeekly: 'Săptămânal',
  boardAlltime: 'General',
  leaderboardLoading: 'Se încarcă clasamentul…',
  leaderboardEmpty: 'Nu există scoruri pe acest clasament încă. Fii primul pe locul #1!',
  leaderboardOffline: 'Clasamentul nu poate fi accesat momentan.',
  leaderboardNotConfigured: 'Clasamentul global nu este configurat în acest mediu.',
  retryButton: 'Reîncearcă',
  youBadge: 'TU',
  yourRankLabel: 'Locul tău',
  passportHint: 'Alătură-te Pașaportului de Ascultare pentru a apărea în clasamentul global',
  colPilotShip: 'Pilot · Navă',
  colStats: 'Statistici',

  submittingScore: 'Se trimite…',
  scoreAcceptedPrefix: 'Locul',
  personalBestTag: 'Record personal nou!',
  submissionUnrankedOffline: 'Cursă finalizată offline (neclasată).',
  submissionRateLimit: 'Limită de trimiteri atinsă — încearcă din nou în curând.',
  submissionRejected: 'Scor neînregistrat',

  bossIncomingBanner: '⚠ NAVA-MAMĂ SE APROPIE',
  bossName: 'Nava-Mamă',
  bossPhaseLabel: 'Faza',
  bossDefeatedBanner: 'NAVA-MAMĂ ÎNVINSĂ! +5.000',
  bossEscapedBanner: 'Nava-Mamă a scăpat',
};

export function getCosmicRunnerCopy(locale?: string): CosmicRunnerCopy {
  return locale === 'ro' ? RO_COPY : EN_COPY;
}
