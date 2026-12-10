import type {
  CircadianSlotId,
  EmbedPreset,
  SoundscapeId,
  TeleportMood,
  VisualizerModeId,
  WeatherConditionCategory,
} from '@ez2listen/core';
import type { MoreGenreGroup, MoreGenreId, PrimaryCategoryId } from '../categories';
import type { CountryRegion } from '../countries';

export type BuiltinEqPresetId =
  | 'flat'
  | 'vocal-clarity'
  | 'warm-bass'
  | 'late-night'
  | 'jazz-club'
  | 'classical-hall'
  | 'electronic'
  | 'rock-punch'
  | 'podcast-voice'
  | 'audiophile-v';

export type DownloadFeatureKey =
  | 'micaUi'
  | 'streamProxy'
  | 'hiResFlac'
  | 'parametricEq'
  | 'liveDvr'
  | 'clipRecorder'
  | 'systemTray'
  | 'obsExport';

export interface CategoryTextEntry {
  title: string;
  subtitle: string;
}

export interface SoundscapeTextEntry {
  name: string;
  description: string;
}

export interface DownloadFeatureTextEntry {
  title: string;
  description: string;
  badge: string;
}

export interface EmbedPresetTextEntry {
  label: string;
  description: string;
}

export interface AeoFaqTextEntry {
  question: string;
  answer: string;
}

export interface SiteDictionary {
  meta: {
    siteTitleDefault: string;
    siteTitleTemplate: string;
    siteDescription: string;
    ogTitle: string;
    ogDescription: string;
    twitterTitle: string;
    twitterDescription: string;
    downloadTitle: string;
    downloadDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    embedTitle: string;
    embedDescription: string;
  };
  common: {
    switchToLight: string;
    switchToDark: string;
    backToRadio: string;
    navPrivacy: string;
    navDownload: string;
    languageLabel: string;
    selectLanguage: string;
    close: string;
    play: string;
    pause: string;
    mute: string;
    unmute: string;
    stationSingular: string;
    stationPlural: string;
    liveStationSingular: string;
    liveStationPlural: string;
    trackSingular: string;
    trackPlural: string;
    matchSingular: string;
    matchPlural: string;
    activeBadge: string;
  };
  player: {
    sleepOff: string;
    sleepMinutesTemplate: string;
    sleepTimerAria: string;
    searchPlaceholder: string;
    searchAria: string;
    openEqualizerAria: string;
    openVisualizerAria: string;
    openVisualizerLabel: string;
    openLikedSongsAria: string;
    accountSignedInAria: string;
    accountSignedInTitle: string;
    signInAndSync: string;
    signInShort: string;
    installApp: string;
    radioHeading: string;
    radioSubtitle: string;
    offlineBadge: string;
    stayWelcomePrefix: string;
    stayWelcomeSuffix: string;
    dismissWelcomeAria: string;
    dockAria: string;
    chooseCategoryPrompt: string;
    connecting: string;
    dockIdleSubtitle: string;
    nextStation: string;
    saveStationToFavorites: string;
    removeStationFromFavorites: string;
    likeCurrentTrack: string;
    shareCurrentTrack: string;
    volumeAria: string;
    eqTitle: string;
    eqDspActive: string;
    eqDspSupported: string;
    eqCloseAria: string;
    eqPresetLabel: string;
    eqBandGainAria: string;
    eqPresets: Record<BuiltinEqPresetId, string>;
    manualAdSkipReason: string;
    commercialBreakReason: string;
    stationGainLabel: string;
    stationGainReset: string;
    stationGainAria: string;
    stationGainNoStation: string;
    crossfadeLabel: string;
    crossfadeOff: string;
    headphoneCrossfeedLabel: string;
    headphoneCrossfeedDesc: string;
    tubeWarmthLabel: string;
    tubeWarmthDesc: string;
  };
  browser: {
    stationBrowserAria: string;
    radioCategoriesAria: string;
    radioCategoriesListAria: string;
    categoriesTablistAria: string;
    subtitleFlacLossless: string;
    subtitleOfflineSoundscape: string;
    subtitleZeroTalk: string;
    subtitleLiveStream: string;
    yourFavoriteStations: string;
    savedCount: string;
    playingNow: string;
    unpinStationAria: string;
    pinStationAria: string;
    removeFromFavoritesTitle: string;
    saveToFavoritesTitle: string;
    unpinStationTitle: string;
    pinStationTitle: string;
    featuredLive: string;
    statusLive: string;
    statusListen: string;
    browseByCategory: string;
    loadingLocalStations: string;
    backToCategories: string;
    localRadioFallback: string;
    discoveringLocalStations: string;
    popularStationsSummary: string;
    selectedCountrySource: string;
    yourLocationSource: string;
    discoveringLiveCategory: string;
    searchResultsTitle: string;
    searchingGlobalDirectory: string;
    searchingIndicator: string;
    emptyLocalTitle: string;
    emptyLocalHint: string;
    emptySearchTitle: string;
    emptySearchHint: string;
    browseGenreLabel: string;
    bandMatchAria: string;
    artistMatchGenre: string;
    directArtistRadio: string;
    liveSimilarMusic: string;
    browseCategoryButton: string;
    stopPreviewAria: string;
    previewTrackAria: string;
    albumsHeading: string;
    appleMusicLabel: string;
    openAlbumAria: string;
    moreGenresButton: string;
    moreGenreActivePrefix: string;
    moreGenresModalAria: string;
    moreGenresSubtitle: string;
    closeGenresAria: string;
    searchGenresPlaceholder: string;
    filterGenresAria: string;
    clearGenreFilterAria: string;
    genreGroupsAria: string;
    allGroups: string;
    noGenreMatches: string;
    noGenreMatchesHint: string;
    searchLiveStationsFor: string;
    moreGenresFooterTip: string;
  };
  categories: {
    primary: Record<PrimaryCategoryId, CategoryTextEntry>;
    moreGroups: Record<MoreGenreGroup, string>;
    moreGenres: Record<MoreGenreId, CategoryTextEntry>;
    soundscapes: Record<SoundscapeId, SoundscapeTextEntry>;
  };
  countryPicker: {
    triggerAria: string;
    modalTitle: string;
    modalSubtitle: string;
    closeAria: string;
    autoDetect: string;
    autoDetectWithCountry: string;
    searchPlaceholder: string;
    searchAria: string;
    clearFilterAria: string;
    regionsAria: string;
    allRegions: string;
    regions: Record<CountryRegion, string>;
    noCountryMatchesPrefix: string;
    noCountryMatchesHint: string;
  };
  likedDrawer: {
    title: string;
    savedLocally: string;
    closeAria: string;
    searchPlaceholder: string;
    exportLabel: string;
    emptyTitle: string;
    noMatchesTitle: string;
    emptyHint: string;
    removeSongAria: string;
    stopPreview: string;
    preview30s: string;
    tabLiked: string;
    tabRecent: string;
    recentSubtitle: string;
    recentSearchPlaceholder: string;
    recentEmptyTitle: string;
    recentEmptyHint: string;
    clearHistory: string;
    confirmClear: string;
    cancelClear: string;
    likeSongAria: string;
    unlikeSongAria: string;
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
    exportCsvAria: string;
    exportM3u8Aria: string;
    openInLabel: string;
    openInTrackAria: string;
    openOnPlatformAria: string;
  };
  shareModal: {
    dialogAria: string;
    title: string;
    closeAria: string;
    copyPng: string;
    pngCopied: string;
    textCopied: string;
    downloadPng: string;
    shareDirectlyVia: string;
  };
  installModal: {
    triggerNative: string;
    triggerFallback: string;
    dialogAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    description: string;
    installedBanner: string;
    oneTapTitle: string;
    oneTapDesc: string;
    openingPrompt: string;
    installNow: string;
    iosTitle: string;
    iosStep1Prefix: string;
    iosStep1Share: string;
    iosStep1Suffix: string;
    iosStep2Prefix: string;
    iosStep2AddToHome: string;
    iosStep2Middle: string;
    iosStep2Add: string;
    iosStep2Suffix: string;
    otherBrowsersTitle: string;
    otherBrowsersDescPrefix: string;
    otherBrowsersDescMiddle1: string;
    otherBrowsersInstallApp: string;
    otherBrowsersDescOr: string;
    otherBrowsersAddToHome: string;
    otherBrowsersDescSuffix: string;
    offlineSoundscapesIncluded: string;
    windowsStudioLink: string;
  };
  accountModal: {
    dialogAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    dismissAuthNoticeAria: string;
    favoriteStationsLabel: string;
    likedSongsLabel: string;
    checkingSession: string;
    statusSyncing: string;
    statusOffline: string;
    statusError: string;
    statusSynced: string;
    statusSyncedAt: string;
    syncNow: string;
    signOut: string;
    signingOut: string;
    signedOutHeading: string;
    signedOutBodyPrefix: string;
    signedOutBodySuffix: string;
    continueWithGoogle: string;
    notConfiguredBanner: string;
    localBackupTitle: string;
    exportBackup: string;
    importBackup: string;
    importBackupInputAria: string;
    backupMergedOk: string;
    backupImportFallbackError: string;
    backupReadError: string;
    authErrors: {
      not_configured: string;
      cancelled: string;
      invalid_state: string;
      oauth_failed: string;
      default: string;
    };
    syncErrors: {
      sessionExpired: string;
      unableToSync: string;
      cloudSaveFailed: string;
      invalidJson: string;
      invalidFormat: string;
      importedLocalUploadFailed: string;
    };
  };
  footer: {
    sectionAria: string;
    builtAndSponsoredBy: string;
    ez2stayTagline: string;
    hostCta: string;
    openSourceLabel: string;
    socialHeadingAria: string;
    analyticsPreferences: string;
    footerNavAria: string;
    navRadio: string;
    navInstall: string;
    navPrivacy: string;
  };
  downloadPage: {
    heroBadge: string;
    heroTitle: string;
    heroDescPart1: string;
    heroDescPart2: string;
    heroDescPart3: string;
    downloadWinCta: string;
    openWebRadio: string;
    platformsAria: string;
    iosBadge: string;
    iosTitle: string;
    iosDescPrefix: string;
    iosDescInSafari: string;
    iosDescShare: string;
    iosDescAddToHome: string;
    iosDescSuffix: string;
    androidBadge: string;
    androidTitle: string;
    androidDescPrefix: string;
    androidDescInstallApp: string;
    androidDescSuffix: string;
    desktopWebBadge: string;
    desktopWebTitle: string;
    desktopWebDesc: string;
    packagesHeading: string;
    packagesSubtitle: string;
    verifySha256: string;
    installerTitle: string;
    installerBadge: string;
    installerDesc: string;
    installerCta: string;
    portableTitle: string;
    portableBadge: string;
    portableDesc: string;
    portableCta: string;
    ossAria: string;
    ossBadge: string;
    ossTitle: string;
    ossDescPrefix: string;
    ossDescSuffix: string;
    ossCta: string;
    featuresAria: string;
    features: Record<DownloadFeatureKey, DownloadFeatureTextEntry>;
  };
  privacyPage: {
    bindingLanguageNote: string | null;
    badge: string;
    heading: string;
    storageHeading: string;
    storageP1Part1: string;
    storageP1Part2: string;
    storageP2Part1: string;
    storageP2Part2: string;
    storageP2Part3: string;
    storageP2Part4: string;
    storageP2Part5: string;
    storageP3: string;
    hospitalityHeading: string;
    hospitalityP1Part1: string;
    hospitalityP1Part2: string;
    hospitalityP1Part3: string;
    streamsHeading: string;
    streamsP1Part1: string;
    streamsP1Part2: string;
    streamsP1Part3: string;
    operatorHeading: string;
    legalEntityLabel: string;
    taxIdLabel: string;
    tradeRegisterLabel: string;
    contactEmailLabel: string;
    analyticsHeading: string;
    analyticsP1: string;
    analyticsP2: string;
    analyticsManageCta: string;
  };
  consent: {
    bannerAria: string;
    title: string;
    description: string;
    accept: string;
    decline: string;
    privacyLinkLabel: string;
    closeAria: string;
    statusGranted: string;
    statusDenied: string;
  };
  aeo: {
    homeSectionAria: string;
    homeBadge: string;
    homeTitle: string;
    homeSummary: string;
    homeFaqs: Record<'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6', AeoFaqTextEntry>;
    downloadSectionAria: string;
    downloadBadge: string;
    downloadTitle: string;
    downloadSummary: string;
    downloadFaqs: Record<'q1' | 'q2' | 'q3', AeoFaqTextEntry>;
  };
  embed: {
    tapToPlay: string;
    playing: string;
    zeroAdsBadge: string;
    lobbySafeBadge: string;
    welcomePrefix: string;
    welcomeSuffix: string;
    unmuteAria: string;
    muteAria: string;
    pauseAudioAria: string;
    playAudioAria: string;
    presetStationsAria: string;
    presets: Record<EmbedPreset, EmbedPresetTextEntry>;
  };
  visualizer: {
    dialogAria: string;
    canvasAria: string;
    liveAudioSync: string;
    ambientSync: string;
    pausedStatus: string;
    enterFullscreen: string;
    exitFullscreen: string;
    hideHud: string;
    showHud: string;
    zenHint: string;
    closeAria: string;
    previousStation: string;
    nextStation: string;
    modeGroupAria: string;
    intensityGroupAria: string;
    shortcutsHint: string;
    modes: Record<VisualizerModeId, string>;
    intensities: {
      calm: string;
      balanced: string;
      vivid: string;
    };
  };
  passportModal: {
    triggerLabel: string;
    triggerAria: string;
    dialogAria: string;
    title: string;
    subtitle: string;
    privacyBadge: string;
    closeAria: string;
    adFreeHoursLabel: string;
    minutesAndTracksHint: string;
    countriesVisitedLabel: string;
    noCountriesYet: string;
    dataSavedLabel: string;
    zeroMbMinutesHint: string;
    currentStreakLabel: string;
    streakDaysValue: string;
    activeDaysHint: string;
    topStationsHeading: string;
    topStationsEmpty: string;
    stationMinutesValue: string;
    cardPreviewHeading: string;
    cardBrandTitle: string;
    downloadPng: string;
    shareCard: string;
    sharedCopied: string;
    shareSummaryTemplate: string;
    resetStats: string;
    resetConfirmPrompt: string;
    confirmReset: string;
    cancelReset: string;
    competition: {
      tabOverview: string;
      tabExplore: string;
      tabDuel: string;
      tabLeaderboard: string;
      levelLabel: string;
      xpProgressTemplate: string;
      maxLevelLabel: string;
      badgesHeading: string;
      badgeUnlocked: string;
      badgeLocked: string;
      newcomerBadge: { title: string; hint: string };
      levels: Record<
        | 'listener'
        | 'frequent_flyer'
        | 'globe_trotter'
        | 'signal_hunter'
        | 'world_ambassador'
        | 'radio_legend',
        string
      >;
      badges: Record<
        | 'first_hour'
        | 'marathon_10h'
        | 'country_hopper_3'
        | 'euro_tour_10'
        | 'global_nomad_25'
        | 'streak_3'
        | 'streak_7'
        | 'zero_mb_hero',
        { title: string; hint: string }
      >;
      exploreHeading: string;
      exploreSubtitle: string;
      regionAll: string;
      regionEurope: string;
      regionAmericas: string;
      regionAsiaPacific: string;
      regionMiddleEastAfrica: string;
      unvisitedOnly: string;
      stampedLabel: string;
      stampProgressTemplate: string;
      newCountryLabel: string;
      representativeChannelsHeading: string;
      loadingChannels: string;
      noChannelsFound: string;
      listenNow: string;
      duelHeading: string;
      duelSubtitle: string;
      challengeFriendBtn: string;
      nicknameLabel: string;
      nicknamePlaceholder: string;
      copyChallengeLink: string;
      challengeCopied: string;
      shareChallengeBtn: string;
      incomingChallengeTitle: string;
      verifiedBadge: string;
      youLabel: string;
      challengerLabel: string;
      verdictWin: string;
      verdictLoss: string;
      verdictTie: string;
      metricMinutes: string;
      metricCountries: string;
      metricStreak: string;
      metricXp: string;
      sendScoreBack: string;
      dismissDuel: string;
      leaderboardOptInTitle: string;
      leaderboardOptInBody: string;
      countryOptionalLabel: string;
      joinCompetitionBtn: string;
      joiningLabel: string;
      boardWeekly: string;
      boardExplorers: string;
      boardStreaks: string;
      boardXp: string;
      yourRankTemplate: string;
      participantsTemplate: string;
      emptyLeaderboard: string;
      memoryPersistenceNote: string;
      leaveLeaderboardBtn: string;
      confirmLeaveBtn: string;
      cancelLeaveBtn: string;
      nicknameError: string;
    };
  };
  pomodoro: {
    triggerLabel: string;
    triggerAria: string;
    activePillAria: string;
    dialogAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    phaseFocus: string;
    phaseShortBreak: string;
    phaseLongBreak: string;
    presetGroupAria: string;
    presetClassic: string;
    presetClassicDesc: string;
    presetDeep: string;
    presetDeepDesc: string;
    presetSprint: string;
    presetSprintDesc: string;
    presetCustom: string;
    presetCustomDesc: string;
    customFocusLabel: string;
    customBreakLabel: string;
    minutesShort: string;
    startFocus: string;
    pauseTimer: string;
    resumeTimer: string;
    resetTimer: string;
    skipPhase: string;
    cycleProgressTemplate: string;
    completedCyclesTemplate: string;
    automationHeading: string;
    autoAmbienceLabel: string;
    autoAmbienceHint: string;
    chimeLabel: string;
    chimeHint: string;
    seoGuideLinkLabel: string;
  };
  alarm: {
    triggerLabel: string;
    triggerAria: string;
    activePillAria: string;
    dialogAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    enableLabel: string;
    enableHint: string;
    timeLabel: string;
    daysLabel: string;
    daysHintDaily: string;
    dayMon: string;
    dayTue: string;
    dayWed: string;
    dayThu: string;
    dayFri: string;
    daySat: string;
    daySun: string;
    dayMonAria: string;
    dayTueAria: string;
    dayWedAria: string;
    dayThuAria: string;
    dayFriAria: string;
    daySatAria: string;
    daySunAria: string;
    stationLabel: string;
    stationGroupRadio: string;
    stationGroupSoundscapes: string;
    fallbackLabel: string;
    fallbackBadge: string;
    fadeDurationLabel: string;
    fadeMinutesOption: string;
    targetVolumeLabel: string;
    targetVolumeValue: string;
    testFadeButton: string;
    nextAlarmInHoursMinutes: string;
    nextAlarmInMinutes: string;
    nextAlarmDisabled: string;
    snoozedStatusTemplate: string;
    ringingBannerAria: string;
    ringingTitle: string;
    ringingStationSubtitle: string;
    ringingFallbackActiveBadge: string;
    snoozeButtonTemplate: string;
    dismissAwakeButton: string;
  };
  bedside: {
    triggerLabel: string;
    triggerAria: string;
    dialogAria: string;
    modeBadge: string;
    themeGroupAria: string;
    themeAmber: string;
    themeRed: string;
    themeWhite: string;
    cycleThemeButton: string;
    cycleThemeAria: string;
    dimmerLabel: string;
    dimmerAria: string;
    dimmerValue: string;
    sleepActiveBadge: string;
    sleepInactiveBadge: string;
    alarmActiveBadge: string;
    alarmSnoozedBadge: string;
    alarmOffBadge: string;
    noStationLabel: string;
    pausedBadge: string;
    liveBadge: string;
    addSleep15Button: string;
    addSleep15Aria: string;
    playButton: string;
    pauseButton: string;
    exitButton: string;
    exitAria: string;
    wakeLockActiveBadge: string;
  };
  circadian: {
    triggerLabel: string;
    triggerAria: string;
    activePillAria: string;
    dialogAria: string;
    title: string;
    subtitle: string;
    closeAria: string;
    masterEnableLabel: string;
    masterEnableHint: string;
    statusActiveSlot: string;
    statusPausedOverride: string;
    statusInactive: string;
    timelineHeading: string;
    timelineAria: string;
    currentHourMarkerTemplate: string;
    slotEnabledAria: string;
    startHourLabel: string;
    endHourLabel: string;
    stationLabel: string;
    stationGroupRadio: string;
    stationGroupSoundscapes: string;
    overlayLabel: string;
    overlayNoneOption: string;
    overlayGainTemplate: string;
    applyNowButton: string;
    applyNowAria: string;
    resetDefaultsButton: string;
    activeNowBadge: string;
    pausedOverrideBadge: string;
    disabledBadge: string;
    slots: Record<
      CircadianSlotId,
      {
        label: string;
        moodHint: string;
      }
    >;
  };
  weather: {
    syncLabel: string;
    syncToggleAria: string;
    syncActiveAria: string;
    syncingStatus: string;
    privacyHint: string;
    categories: Record<WeatherConditionCategory, string>;
  };
  teleport: {
    regionAria: string;
    buttonLabel: string;
    buttonAria: string;
    moodSelectAria: string;
    tunerSoundLabel: string;
    tunerSoundOnAria: string;
    tunerSoundOffAria: string;
    moods: Record<TeleportMood, string>;
  };
  worldLocalRadio: {
    heading: string;
    subtitle: string;
    sortAlphabetical: string;
    sortTourism: string;
    sortPopulation: string;
    searchPlaceholder: string;
    touristsBadgeTemplate: string;
    populationBadgeTemplate: string;
    recommendedHeadingTemplate: string;
    loadingStations: string;
    noStations: string;
    listenButton: string;
    playingBadge: string;
    localMusicBadge: string;
  };
  feedback: {
    likeAria: string;
    dislikeAria: string;
    brokenCheckboxLabel: string;
    brokenAria: string;
    reportedBrokenToast: string;
    undo: string;
    streamErrorPrompt: string;
    markBrokenAction: string;
    dismiss: string;
    warningReportsTemplate: string;
    sortTopRated: string;
    sortDefault: string;
    reasonNoAudio: string;
    reasonBuffering: string;
    reasonHasAds: string;
    dailyCapReached: string;
  };
}
