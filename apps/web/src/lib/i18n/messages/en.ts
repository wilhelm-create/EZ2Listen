import type { SiteDictionary } from '../types';

export const EN_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Minimalist ad-free world radio, lossless FLAC stations, and offline travel & sleep soundscapes — free for everyone on iOS, Android, macOS, and Windows 11.',
    ogTitle: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    ogDescription:
      'Minimalist ad-free world radio, lossless FLAC stations, and 100% offline travel & sleep soundscapes — free & open-source.',
    twitterTitle: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    twitterDescription:
      'Minimalist ad-free world radio and offline travel & sleep soundscapes — free & open-source.',
    downloadTitle: 'Download & Install EZ2Listen — iOS, Android, macOS PWA & Windows 11 Studio',
    downloadDescription:
      'Install EZ2Listen as a 1-click offline PWA on iOS, Android, and macOS, or download the open-source Windows 11 Native Studio (EZ2Listen.exe) with FLAC world radio, 127.0.0.1 StreamProxy, universal 10-band EQ, 5-min Live DVR, and OBS export.',
    privacyTitle: 'Privacy & Legal Notice — EZ2Listen',
    privacyDescription:
      'Privacy policy, local-first storage details, EZ2Stay guidebook embed integration, and operator legal information for EZ2Listen.',
    embedTitle: 'EZ2Listen Embed Player',
    embedDescription: 'Embeddable zero-ad radio and procedural royalty-free soundscape player.',
  },
  common: {
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    backToRadio: 'Back to Radio',
    navPrivacy: 'Privacy',
    navDownload: 'Download',
    languageLabel: 'Language',
    selectLanguage: 'Select language',
    close: 'Close',
    play: 'Play',
    pause: 'Pause',
    mute: 'Mute',
    unmute: 'Unmute',
    stationSingular: 'station',
    stationPlural: 'stations',
    liveStationSingular: 'live station',
    liveStationPlural: 'live stations',
    trackSingular: 'track',
    trackPlural: 'tracks',
    matchSingular: 'match',
    matchPlural: 'matches',
    activeBadge: 'Active',
  },
  player: {
    sleepOff: 'Sleep: Off',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Sleep Timer',
    searchPlaceholder: 'Search stations, genres, or bands...',
    searchAria: 'Search stations, genres, or bands',
    openEqualizerAria: 'Open 10-band Equalizer',
    openVisualizerAria: 'Open fullscreen music visualizer',
    openVisualizerLabel: 'Visuals',
    openLikedSongsAria: 'Open Liked Songs',
    accountSignedInAria: 'Account: {email}',
    accountSignedInTitle: 'Synced with {email}',
    signInAndSync: 'Sign in & Sync',
    signInShort: 'Sign in',
    installApp: 'Install App',
    radioHeading: 'Radio',
    radioSubtitle: 'Zero-ad world stations & offline sleep soundscapes — free for everyone.',
    offlineBadge: 'Offline / Airplane Mode — Procedural Soundscapes Active',
    stayWelcomePrefix: 'Welcome, guest of',
    stayWelcomeSuffix: '— Enjoy free, ad-free audio during your stay.',
    dismissWelcomeAria: 'Dismiss welcome message',
    dockAria: 'Audio Player Controls',
    chooseCategoryPrompt: 'Choose a category to listen',
    connecting: 'Connecting...',
    dockIdleSubtitle: 'Ad-free world radio & offline sleep soundscapes',
    nextStation: 'Next station',
    saveStationToFavorites: 'Save station to favorites',
    removeStationFromFavorites: 'Remove station from favorites',
    likeCurrentTrack: 'Like current track',
    shareCurrentTrack: 'Share current track',
    volumeAria: 'Volume',
    eqTitle: '10-Band Equalizer',
    eqDspActive: '10-band DSP active on current stream',
    eqDspSupported: 'Active on Soundscapes & CORS streams',
    eqCloseAria: 'Close equalizer',
    eqPresetLabel: 'Studio Preset',
    eqBandGainAria: '{hz} Hz gain',
    eqPresets: {
      flat: 'Flat (Reference)',
      'vocal-clarity': 'Vocal Clarity',
      'warm-bass': 'Warm Bass',
      'late-night': 'Late Night',
      'jazz-club': 'Jazz Club',
      'classical-hall': 'Classical Hall',
      electronic: 'Electronic',
      'rock-punch': 'Rock Punch',
      'podcast-voice': 'Podcast & Voice',
      'audiophile-v': 'Audiophile V-Shape',
    },
    manualAdSkipReason: 'Manual ad skip',
    commercialBreakReason: 'Commercial break detected',
    stationGainLabel: 'Station Volume Trim',
    stationGainReset: 'Reset',
    stationGainAria: 'Per-station volume trim in decibels',
    stationGainNoStation: 'Select a station to trim',
    crossfadeLabel: 'Station Crossfade',
    crossfadeOff: 'Off',
  },
  browser: {
    stationBrowserAria: 'Station Browser',
    radioCategoriesAria: 'Radio Categories',
    radioCategoriesListAria: 'Radio categories',
    categoriesTablistAria: 'Categories',
    subtitleFlacLossless: '{brand} · FLAC Lossless',
    subtitleOfflineSoundscape: 'Offline Soundscape · 0 MB',
    subtitleZeroTalk: '{brand} · 0% Talk',
    subtitleLiveStream: 'Live Stream',
    yourFavoriteStations: 'Your Favorite Stations',
    savedCount: '{count} saved',
    playingNow: 'Playing now',
    unpinStationAria: 'Unpin {name}',
    pinStationAria: 'Pin {name}',
    removeFromFavoritesTitle: 'Remove from favorites',
    saveToFavoritesTitle: 'Save to favorites',
    unpinStationTitle: 'Unpin station',
    pinStationTitle: 'Pin station',
    featuredLive: 'Featured Live',
    statusLive: 'Live',
    statusListen: 'Listen',
    browseByCategory: 'Browse by Category',
    loadingLocalStations: 'Loading local stations...',
    backToCategories: 'Categories',
    localRadioFallback: 'Local Radio',
    discoveringLocalStations: 'Discovering popular stations in {country}...',
    popularStationsSummary: '{count} popular {stationWord} · {source}',
    selectedCountrySource: 'Selected country',
    yourLocationSource: 'Your location',
    discoveringLiveCategory: 'Discovering live {category} stations...',
    searchResultsTitle: 'Search Results',
    searchingGlobalDirectory: 'Searching global directory ({count} found)...',
    searchingIndicator: 'Searching...',
    emptyLocalTitle: 'No live local stations found for {country}.',
    emptyLocalHint: 'Try picking another country above or browsing another category.',
    emptySearchTitle: 'No live stations match.',
    emptySearchHint: 'Try another station, genre, or band name, or return to all categories.',
    browseGenreLabel: 'Browse genre:',
    bandMatchAria: 'Band match: {name}',
    artistMatchGenre: 'Artist match · {genre}',
    directArtistRadio: 'Direct artist radio & {genre} stations',
    liveSimilarMusic: 'Live {genre} stations playing similar music',
    browseCategoryButton: 'Browse {category}',
    stopPreviewAria: 'Stop preview {title}',
    previewTrackAria: 'Preview {title}',
    albumsHeading: 'Albums',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Open album {title}',
    moreGenresButton: 'More Genres',
    moreGenreActivePrefix: 'More: {title}',
    moreGenresModalAria: 'More music genres',
    moreGenresSubtitle: '{count} global music genres · live radio directory',
    closeGenresAria: 'Close genres',
    searchGenresPlaceholder: 'Search genres — Tango, Salsa, Blues, 80s...',
    filterGenresAria: 'Filter genres',
    clearGenreFilterAria: 'Clear genre filter',
    genreGroupsAria: 'Genre groups',
    allGroups: 'All',
    noGenreMatches: 'No genre matches',
    noGenreMatchesHint: 'Search live radio stations & bands worldwide instead.',
    searchLiveStationsFor: 'Search live stations & bands for',
    moreGenresFooterTip:
      'Looking for a specific station? Use the top search bar to discover live radio worldwide.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Grooves, chillhop & mellow beats',
      },
      'sleep-rain': {
        title: 'Sleep & Rain',
        subtitle: 'Brown & pink noise, rain & calm',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Pure Swiss jazz, FIP & soul',
      },
      'classical-piano': {
        title: 'Classical & Piano',
        subtitle: 'FLAC strings, WQXR & neo-classical',
      },
      'travel-flight': {
        title: 'Travel & Flight',
        subtitle: 'Offline cabin mask, creek & focus',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP & FIP',
      },
      'electronic-synth': {
        title: 'Electronic & Synth',
        subtitle: 'FIP Electro, Nightride & NTS',
      },
      'world-pop': {
        title: 'World, Soul & Pop',
        subtitle: 'Global grooves, FIP, dublab & Swiss Pop',
      },
      'local-radio': {
        title: 'Local Radio',
        subtitle: 'Popular stations in your country',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latin & Dance',
      'Roots, Soul & Rhythm': 'Roots, Soul & Rhythm',
      'Rock, Metal & Folk': 'Rock, Metal & Folk',
      'Electronic & Club': 'Electronic & Club',
      'Classical, Stage & Vocal': 'Classical, Stage & Vocal',
      'Decades & Global': 'Decades & Global',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Argentine tango, milonga & bandoneón stations',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano & tropical percussion',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Rio bossa nova, samba jazz & MPB',
      },
      latin: {
        title: 'Latin & Bachata',
        subtitle: 'Bachata, merengue, cumbia & latin rhythms',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Spanish guitar, cante jondo & sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton & latin club',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta, Chicago, electric & acoustic blues',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Classic Motown, neo-soul & deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: '70s funk, boogie & rare grooves',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Contemporary R&B, smooth vocals & 90s R&B',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots reggae, dub & Jamaican sound system',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, underground beats & rap classics',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife & African grooves',
      },
      'classic-rock': {
        title: 'Classic Rock',
        subtitle: '60s–80s album rock & guitar anthems',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressive, doom & symphonic',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Classic punk, post-punk & garage',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw country, bluegrass & Americana',
      },
      folk: {
        title: 'Folk & Acoustic',
        subtitle: 'Singer-songwriter, acoustic & traditional folk',
      },
      celtic: {
        title: 'Celtic',
        subtitle: 'Irish, Scottish & Breton traditional music',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house & classic club',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit & Berlin underground techno',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressive & uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle & breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone & deep atmospheric',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: '70s disco, Italo disco & Nu-Disco',
      },
      opera: {
        title: 'Opera',
        subtitle: 'Arias, bel canto & symphonic vocal',
      },
      baroque: {
        title: 'Baroque',
        subtitle: 'Bach, Vivaldi, harpsichord & early music',
      },
      soundtracks: {
        title: 'Film & Game OST',
        subtitle: 'Cinema scores, anime & video game soundtracks',
      },
      chanson: {
        title: 'Chanson & Cabaret',
        subtitle: 'French chanson, acoustic café & cabaret',
      },
      gospel: {
        title: 'Gospel & Choir',
        subtitle: 'Gospel choirs, spirituals & sacred vocal',
      },
      '60s': {
        title: '60s Oldies',
        subtitle: 'Sixties rock & roll, beat & motown',
      },
      '70s': {
        title: '70s Classics',
        subtitle: 'Seventies rock, soul, disco & soft hits',
      },
      '80s': {
        title: '80s Hits & Wave',
        subtitle: 'Eighties synth-pop, new wave & retro',
      },
      '90s': {
        title: '90s Throwback',
        subtitle: 'Nineties grunge, eurodance & R&B',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Korean pop, Japanese city pop & J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Indian',
        subtitle: 'Hindi film music, classical sitar & ghazals',
      },
      arabic: {
        title: 'Arabic & Oriental',
        subtitle: 'Tarab, oud, rai & Middle Eastern melodies',
      },
      greek: {
        title: 'Greek & Mediterranean',
        subtitle: 'Laiko, rebetiko & Aegean island sounds',
      },
      meditation: {
        title: 'Meditation & Yoga',
        subtitle: 'Mindfulness, healing bowls & zen soundscapes',
      },
      'flac-lossless': {
        title: 'FLAC Lossless',
        subtitle: 'Audiophile 16/24-bit FLAC streams with zero ads',
      },
      'generative-music': {
        title: '0-MB Generative Music',
        subtitle: 'Infinite offline procedural pads, Rhodes & bowls',
      },
      balkan: {
        title: 'Balkan & Eastern Folk',
        subtitle: 'Balkan brass, Romanian roots & Eastern European folk',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth & retro neon',
      },
      'deep-focus': {
        title: 'Deep Focus & Coding',
        subtitle: '40Hz binaural, deep space drones & flow streams',
      },
      'cafe-bistro': {
        title: 'Café & Bistro',
        subtitle: 'Cozy café murmur, vinyl crackle & acoustic lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Generative Ambient Drift (0-MB Music)',
        description:
          'Infinite asynchronous pentatonic pads and warm reverb loops — zero repetition, 100% lobby-safe.',
      },
      'gen-lofi-rhodes': {
        name: 'Generative Lo-Fi Rhodes (0-MB Music)',
        description:
          'Algorithmic FM electric piano jazz chords, soft brushed beats, and warm vinyl dust — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Deep Space Harmonic Bed (0-MB Music)',
        description:
          'Minimalist sub-bass drone and crystalline harmonic shimmers engineered for deep coding & focus.',
      },
      'gen-singing-bowls': {
        name: 'Tibetan Singing Bowls (0-MB Music)',
        description:
          'Modal acoustic bronze bowl harmonics and soft meditative chimes for spa, yoga, and evening wind-down.',
      },
      'brown-noise': {
        name: 'Brown Noise (Dorm Sleep Shield)',
        description:
          'Deep, warm low-frequency noise engineered to mask ambient room and hallway sounds.',
      },
      'soft-rain': {
        name: 'Soft Rain',
        description:
          'Gentle filtered rainfall texture with subtle natural swells for rest and reading.',
      },
      'ocean-waves': {
        name: 'Ocean Waves',
        description: 'Slow rhythmic coastal surf synthesized in real time for deep relaxation.',
      },
      'warm-fireplace': {
        name: 'Warm Fireplace',
        description: 'Cozy hearth rumble with soft stochastic crackles for evening ambience.',
      },
      'binaural-40hz': {
        name: '40Hz Binaural Focus',
        description:
          'Subtle gamma-band binaural carrier layered over soft air for deep work sessions.',
      },
      'pink-noise': {
        name: 'Pink Noise (Hotel & Light-Sleeper Balance)',
        description:
          'Balanced 1/f noise with a warm low-pass shelf engineered for hotel rooms and light sleepers.',
      },
      'cabin-flight': {
        name: 'Airplane Cabin Mask (In-Flight Focus & Sleep)',
        description:
          'Smooth low-frequency cabin hum filter masking voices, announcements, and flight turbulence.',
      },
      'mountain-creek': {
        name: 'Alpine Creek & Breeze (Cabin & Glamping)',
        description:
          'Modulated bandpass alpine water flow layered with a gentle mountain breeze for cabins and glamping.',
      },
      'rain-on-tent': {
        name: 'Rain on Tent / Cabin Roof',
        description:
          'Resonant raindrop taps on taut canvas and timber roof for glamping, cabins, and deep rest.',
      },
      'night-train': {
        name: 'Night Train / Sleeper Rail',
        description:
          'Gentle bogie rumble and rhythmic rail-joint cadence for sleeper trains and late-night focus.',
      },
      'distant-thunder': {
        name: 'Distant Thunderstorm',
        description:
          'Steady evening rain bed punctuated by warm rolling low-frequency valley thunder.',
      },
      'cozy-bistro': {
        name: 'Cozy Café / Bistro Murmur',
        description:
          'Unintelligible warm cafe chatter with subtle ceramic clinks — ideal solo-work companion or radio overlay.',
      },
      'summer-crickets': {
        name: 'Summer Night Crickets',
        description: 'Gentle stereo summer evening crickets over a warm alpine breeze floor.',
      },
      'vinyl-crackle': {
        name: 'Warm Vinyl Crackle',
        description:
          'Subtle analog turntable surface dust and tape warmth — built to layer over Jazz or Classical radio.',
      },
      'white-noise': {
        name: 'White Noise (Full-Spectrum Mask)',
        description:
          'Clean full-spectrum masking noise softened above 10 kHz for tinnitus relief and nursery sleep.',
      },
      'green-noise': {
        name: 'Green Noise (Nature Mid-Band)',
        description:
          'Nature-centered 500 Hz mid-band noise tuned for ADHD focus, reading, and calm sleep.',
      },
      'binaural-4hz-sleep': {
        name: '4Hz Theta Sleep Waves',
        description:
          'Gentle 4 Hz delta/theta binaural entrainment over warm brown air for deep restorative sleep.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Choose country for local radio',
    modalTitle: 'Local Radio Country',
    modalSubtitle: 'Auto-detected from your location or choose any country manually',
    closeAria: 'Close country picker',
    autoDetect: 'Auto-detect my location',
    autoDetectWithCountry: 'Auto-detect my location · {flag} {country}',
    searchPlaceholder: 'Search countries — Romania, Germany, Japan, US...',
    searchAria: 'Search countries',
    clearFilterAria: 'Clear country filter',
    regionsAria: 'Country regions',
    allRegions: 'All',
    regions: {
      Europe: 'Europe',
      Americas: 'Americas',
      'Asia & Pacific': 'Asia & Pacific',
      'Middle East & Africa': 'Middle East & Africa',
    },
    noCountryMatchesPrefix: 'No country matches',
    noCountryMatchesHint:
      'Try searching by full country name or 2-letter code (e.g. DE, JP, FR).',
  },
  likedDrawer: {
    title: 'Liked Songs',
    savedLocally: '{count} {trackWord} saved locally',
    closeAria: 'Close liked songs drawer',
    searchPlaceholder: 'Search liked songs...',
    exportLabel: 'Export:',
    emptyTitle: 'No liked songs yet',
    noMatchesTitle: 'No matching songs',
    emptyHint: 'Tap the heart button in the player bar to save tracks as you listen.',
    removeSongAria: 'Remove {title}',
    stopPreview: 'Stop Preview',
    preview30s: '30s Preview',
    tabLiked: 'Liked Songs',
    tabRecent: 'Recently Played',
    recentSubtitle: '{count} {trackWord} in local journal',
    recentSearchPlaceholder: 'Search recently played...',
    recentEmptyTitle: 'No recently played songs yet',
    recentEmptyHint: 'Live radio tracks appear here automatically so you can rescue any song.',
    clearHistory: 'Clear History',
    confirmClear: 'Confirm Clear',
    cancelClear: 'Cancel',
    likeSongAria: 'Like {title}',
    unlikeSongAria: 'Unlike {title}',
    justNow: 'Just now',
    minutesAgo: '{minutes}m ago',
    hoursAgo: '{hours}h ago',
    exportCsvAria: 'Download CSV',
    exportM3u8Aria: 'Download M3U8 playlist',
    openInLabel: 'Open in...',
    openInTrackAria: 'Open {title} in streaming services',
    openOnPlatformAria: 'Open {title} on {platform}',
  },
  shareModal: {
    dialogAria: 'Share Now Playing',
    title: 'Share Now Playing Card',
    closeAria: 'Close share modal',
    copyPng: 'Copy PNG',
    pngCopied: 'PNG Copied',
    textCopied: 'Text Copied',
    downloadPng: 'Download PNG',
    shareDirectlyVia: 'Share directly via',
  },
  installModal: {
    triggerNative: '1-Click Install Web / Mobile PWA',
    triggerFallback: 'Install PWA (iOS · Android · macOS)',
    dialogAria: 'Install EZ2Listen App',
    title: 'Install EZ2Listen App',
    subtitle: 'Free PWA · Works Offline on Flights',
    closeAria: 'Close install modal',
    description:
      'Add EZ2Listen to your Home Screen or Desktop for instant full-screen launch, lock-screen play/pause controls, and 100% offline Airplane Mode travel & sleep soundscapes.',
    installedBanner: 'EZ2Listen has been installed! You can now launch it from your Home Screen.',
    oneTapTitle: '1-Tap Direct Install Ready',
    oneTapDesc:
      'Supported on Chrome, Edge, Brave, and Android. Installs cleanly with zero app-store friction.',
    openingPrompt: 'Opening Install Prompt...',
    installNow: 'Install App Now',
    iosTitle: 'iPhone & iPad (Safari — 2 Quick Steps)',
    iosStep1Prefix: 'Tap the',
    iosStep1Share: 'Share',
    iosStep1Suffix: "button in Safari's toolbar.",
    iosStep2Prefix: 'Scroll and tap',
    iosStep2AddToHome: 'Add to Home Screen',
    iosStep2Middle: ', then tap',
    iosStep2Add: 'Add',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge & Brave',
    otherBrowsersDescPrefix: 'Open your browser menu (',
    otherBrowsersDescMiddle1: 'or address bar icon) and select',
    otherBrowsersInstallApp: 'Install App',
    otherBrowsersDescOr: 'or',
    otherBrowsersAddToHome: 'Add to Home Screen',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 Offline Soundscapes Included',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Account & Google Drive Sync',
    title: 'Personal Sync',
    subtitle: 'Google Drive App Data · Zero server database',
    closeAria: 'Close account modal',
    dismissAuthNoticeAria: 'Dismiss auth notice',
    favoriteStationsLabel: 'Favorite Stations',
    likedSongsLabel: 'Liked Songs',
    checkingSession: 'Checking Google session...',
    statusSyncing: 'Syncing',
    statusOffline: 'Offline',
    statusError: 'Error',
    statusSynced: 'Synced',
    statusSyncedAt: 'Synced {time}',
    syncNow: 'Sync Now',
    signOut: 'Sign out',
    signingOut: 'Signing out...',
    signedOutHeading: 'Sync favorites across all your devices for free',
    signedOutBodyPrefix:
      "Your pinned radio stations, liked songs, and equalizer settings are saved inside your personal Google Drive's private",
    signedOutBodySuffix:
      '. EZ2Listen cannot see any other Drive files and stores zero user data on its servers.',
    continueWithGoogle: 'Continue with Google',
    notConfiguredBanner:
      'Google Sign-In is not configured on this server yet. Your favorites are saved locally in this browser, and you can transfer them anytime using JSON backup below.',
    localBackupTitle: 'Local Backup File',
    exportBackup: 'Export Backup (.json)',
    importBackup: 'Import Backup (.json)',
    importBackupInputAria: 'Import backup JSON file',
    backupMergedOk: 'Backup merged cleanly with your stations and liked songs.',
    backupImportFallbackError: 'Could not import backup file.',
    backupReadError: 'Could not read the selected file.',
    authErrors: {
      not_configured:
        'Google Sign-In is not configured on this server yet. You can still use local favorites and JSON backup.',
      cancelled: 'Google Sign-In was cancelled.',
      invalid_state: 'Sign-in verification expired. Please try signing in again.',
      oauth_failed: 'Could not complete Google Sign-In. Please try again.',
      default: 'Google Sign-In failed. Please try again.',
    },
    syncErrors: {
      sessionExpired: 'Your Google session expired. Please sign in again.',
      unableToSync: 'Unable to sync with Google Drive right now. Local changes remain safe.',
      cloudSaveFailed: 'Cloud save failed. Will retry automatically.',
      invalidJson: 'Selected file is not valid JSON.',
      invalidFormat: 'File does not match the EZ2Listen backup format.',
      importedLocalUploadFailed: 'Imported locally, but Google Drive upload failed.',
    },
  },
  footer: {
    sectionAria: 'About EZ2Listen and EZ2Stay',
    builtAndSponsoredBy: 'Built & sponsored by',
    ez2stayTagline:
      '— free property & guest platform for hostels, apartments, cabins, hotels, glamping & stays worldwide.',
    hostCta:
      'Manage an accommodation? Offer free ad-free audio & a smart digital guidebook to your guests →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Official EZ2Listen social channels',
    analyticsPreferences: 'Analytics Preferences',
    footerNavAria: 'Footer navigation',
    navRadio: 'Radio',
    navInstall: 'Install',
    navPrivacy: 'Privacy & Legal',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA & WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Listen Everywhere — Free & Open Source',
    heroDescPart1:
      'Install EZ2Listen in 1 click on iOS, Android, or macOS for offline Airplane Mode travel soundscapes and lock-screen controls — or run',
    heroDescPart2: 'on Windows 11 with a local',
    heroDescPart3:
      'StreamProxy, universal 10-band EQ, 5-minute Live DVR, and 30-second pre-roll recording.',
    downloadWinCta: 'Download EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Open Web Radio',
    platformsAria: 'Mobile and Web PWA Platforms',
    iosBadge: 'iOS & iPadOS',
    iosTitle: 'iPhone & iPad PWA',
    iosDescPrefix: 'Open',
    iosDescInSafari: 'in Safari, tap',
    iosDescShare: 'Share',
    iosDescAddToHome: 'Add to Home Screen',
    iosDescSuffix:
      '. Includes full-screen standalone mode, lock-screen MediaSession controls, and 8 offline Airplane Mode soundscapes.',
    androidBadge: 'Android 1-Tap',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Install in a single tap with',
    androidDescInstallApp: 'Install App',
    androidDescSuffix:
      '— no Play Store account needed. Keeps procedural sleep & flight soundscapes cached locally for zero-data flights.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'macOS & Desktop Web App',
    desktopWebDesc:
      'Run directly in any modern browser or install as a dockable PWA window on macOS (Safari, Chrome, Arc, Brave, Edge) with lossless FLAC streaming and 10-band soundscape EQ.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Zero cloud accounts required. All settings, liked songs, custom streams, and DVR recordings stay 100% local on your PC.',
    verifySha256: 'Verify SHA256SUMS.txt',
    installerTitle: 'Windows Installer (NSIS Setup)',
    installerBadge: 'Recommended',
    installerDesc:
      'Standard Windows 11 x64 installer with Start Menu shortcut, System Tray integration, and optional Launch at Login.',
    installerCta: 'Download Installer (.exe)',
    portableTitle: 'Portable Executable',
    portableBadge: 'Zero Install',
    portableDesc:
      'Single self-contained executable that runs directly from any folder or USB drive without modifying system files.',
    portableCta: 'Download Portable (.exe)',
    ossAria: 'Open Source Auditability',
    ossBadge: 'APACHE-2.0 · ZERO TELEMETRY',
    ossTitle: '100% Open Source on GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      "Don't trust black-box desktop binaries. Every line of the Web PWA, core zero-ad providers, procedural Web Audio soundscapes, and Windows 11 Electron studio is public, auditable, and built in reproducible GitHub Actions workflows with published",
    ossDescSuffix: 'checksums.',
    ossCta: 'Inspect Source on GitHub',
    featuresAria: 'Windows 11 Studio Features',
    features: {
      micaUi: {
        title: 'Windows 11 Mica UI & Mini-Player',
        description:
          'Native frameless desktop glass aesthetic with dynamic album tint, floating always-on-top Mini-Player, and instant launch.',
        badge: 'Win11 Native',
      },
      streamProxy: {
        title: 'Local 127.0.0.1 StreamProxy',
        description:
          'Streams flow through a strictly local loopback proxy on your machine, unlocking CORS-free Web Audio DSP and byte-accurate ICY metadata demuxing.',
        badge: 'Loopback Only',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC & World Zero-Ad Directory',
        description:
          'Lossless FLAC & AAC streams from Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, plus Radio Browser & custom URLs.',
        badge: 'Lossless FLAC',
      },
      parametricEq: {
        title: 'Universal 10-Band Parametric EQ',
        description:
          'Full 32 Hz – 16 kHz BiquadFilter equalizer with studio presets and Smart Loudness works on every stream, including Icecast and HLS.',
        badge: '10-Band DSP',
      },
      liveDvr: {
        title: '5-Minute Live DVR Rewind',
        description:
          'Continuous local ring buffer lets you scrub back up to 5 minutes on any live station without missing a beat.',
        badge: '300s Buffer',
      },
      clipRecorder: {
        title: '30-Second Pre-Roll Clip Recorder',
        description:
          'Hear a great track? Hit Record and EZ2Listen saves the previous 30 seconds from the DVR ring buffer straight to Music/EZ2Listen Recordings.',
        badge: '30s Pre-Roll',
      },
      systemTray: {
        title: 'System Tray & Ctrl+Alt+L Global Hotkeys',
        description:
          'Close to tray for all-day listening. Press Ctrl+Alt+L from any game or app to Like the current song with a non-intrusive Windows Toast.',
        badge: 'Global Hotkeys',
      },
      obsExport: {
        title: 'OBS Studio now-playing.txt Export',
        description:
          'Automatically writes the active track and artist to a local now-playing.txt file for Twitch, YouTube, and Discord stream overlays.',
        badge: 'Creator Ready',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote: null,
    badge: 'PRIVACY-FIRST ARCHITECTURE',
    heading: 'Privacy Policy & Operator Information',
    storageHeading: 'Local-First Storage & Optional Google Drive Sync',
    storageP1Part1:
      "EZ2Listen requires no user account and runs with zero third-party advertising trackers. By default, your liked songs, pinned stations, volume level, and equalizer preferences are stored exclusively in your browser's",
    storageP1Part2: '(or locally on disk in the Windows 11 desktop application).',
    storageP2Part1:
      'If you optionally choose to sign in with Google to sync favorites across devices, EZ2Listen requests only your basic profile (',
    storageP2Part2: ") and Google Drive's private hidden app folder (",
    storageP2Part3: ') to store a single',
    storageP2Part4:
      'file inside your own Google Drive. EZ2Listen cannot access any other files in your Google Drive, stores zero user profiles or favorites in any server database, and keeps your OAuth session in an encrypted',
    storageP2Part5: 'cookie.',
    storageP3:
      "When you play a third-party radio stream, your browser connects directly to that broadcaster's official HTTPS stream server. Procedural travel & sleep soundscapes (Brown Noise, Pink Noise, Airplane Cabin Mask, Alpine Creek & Breeze, Soft Rain, Ocean Waves, Warm Fireplace, 40Hz Binaural Focus) are synthesized 100% locally in your browser using the Web Audio API with zero external network requests.",
    hospitalityHeading: 'Hospitality & ez2stay.com Guidebook Embed Integration',
    hospitalityP1Part1: 'The',
    hospitalityP1Part2:
      'player route can be embedded inside hospitality guest guidebooks, including properties using',
    hospitalityP1Part3:
      '. The core platform is free to use without a credit card, and embeds never autoplay audio without an explicit guest click. No personal guest data is shared between an embedding guidebook and EZ2Listen.',
    streamsHeading: 'Third-Party Public Streams & Notice',
    streamsP1Part1:
      'EZ2Listen acts solely as a technical player and index: browsers connect directly to official public origin streams with zero audio re-hosting or proxying on our servers. Commercial lobby embeds (',
    streamsP1Part2:
      ') play only in-browser procedural soundscapes. Any rightsholder or station operator wishing to remove an indexed public directory link may contact',
    streamsP1Part3: '.',
    operatorHeading: 'Operator Legal Identification',
    legalEntityLabel: 'Legal Entity',
    taxIdLabel: 'Tax ID (CUI)',
    tradeRegisterLabel: 'Trade Register (Reg. Com.)',
    contactEmailLabel: 'Contact Email',
    analyticsHeading: 'Optional Privacy-First Analytics (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen operates with zero advertising trackers, zero ad personalization, and zero listener IP or audio stream logging. If GA4 measurement is configured for this deployment, analytics storage defaults strictly to denied until you explicitly opt in.',
    analyticsP2:
      'When you opt in, only anonymous aggregate usage signals (such as station category or offline soundscape plays, PWA install prompts, and outbound links) are measured with IP anonymization enabled and Google Signals disabled. You can revoke or change your choice anytime.',
    analyticsManageCta: 'Manage Analytics Preferences',
  },
  consent: {
    bannerAria: 'Privacy and analytics preferences',
    title: 'Privacy-first analytics',
    description:
      'EZ2Listen runs with zero ads and zero ad-tracking. Allow anonymous aggregate metrics so we know which radio & soundscape features help most?',
    accept: 'Allow analytics',
    decline: 'Keep denied',
    privacyLinkLabel: 'Privacy Policy',
    closeAria: 'Close analytics preferences',
    statusGranted: 'Current choice: Anonymous analytics allowed',
    statusDenied: 'Current choice: Analytics denied',
  },
  aeo: {
    homeSectionAria: 'About EZ2Listen and Frequently Asked Questions',
    homeBadge: 'KNOWLEDGE & FAQ',
    homeTitle: 'What is EZ2Listen?',
    homeSummary:
      'EZ2Listen is a free, open-source (Apache-2.0) zero-ad world radio player and offline sleep soundscape app by ECHIPA DE TOCILARI S.R.L., sponsored by EZ2Stay. Stream lossless FLAC stations or synthesize 8 procedural 0-MB soundscapes locally in your browser on iOS, Android, macOS, and Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Is EZ2Listen really 100% free and ad-free?',
        answer:
          'Yes. EZ2Listen is completely free to use with no credit card, no subscriptions, and zero inserted audio or banner ads. It is open source under the Apache-2.0 license and sponsored by EZ2Stay.',
      },
      q2: {
        question: 'How do the 0-MB offline Airplane Mode sleep soundscapes work?',
        answer:
          'All 8 travel and sleep soundscapes — Brown Noise, Pink Noise, Airplane Cabin Mask, Alpine Creek & Breeze, Soft Rain, Ocean Waves, Warm Fireplace, and 40Hz Binaural Focus — are synthesized in real time on your device using the Web Audio API, requiring zero audio downloads and working offline in Airplane Mode.',
      },
      q3: {
        question: 'Which lossless FLAC and ad-free world radio stations are included?',
        answer:
          'EZ2Listen curates lossless FLAC and zero-ad public streams including Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS, and Nightride, alongside local stations by country.',
      },
      q4: {
        question: 'Can I install EZ2Listen on iPhone, iPad, Android, or macOS?',
        answer:
          'Yes. EZ2Listen is an installable Progressive Web App (PWA). On iPhone or iPad, open ez2listen.com in Safari and tap Share then Add to Home Screen. On Android, Chrome, Edge, or macOS, tap Install App for a full-screen standalone player with lock-screen controls.',
      },
      q5: {
        question: 'Does EZ2Listen include a Sleep Timer and Equalizer?',
        answer:
          'Yes. You get a built-in 10-band parametric equalizer (32 Hz to 16 kHz) with 10 studio presets and a Sleep Timer (15 to 90 minutes) that smoothly fades audio out before stopping playback.',
      },
      q6: {
        question: 'Can hostels, hotels, and apartments embed EZ2Listen for guests?',
        answer:
          'Yes. Hospitality properties can embed the /embed player inside digital guest guidebooks, including a 100% royalty-free lobby-safe mode (preset=lobby-safe) with procedural soundscapes and zero automatic playback.',
      },
    },
    downloadSectionAria: 'EZ2Listen Install & Desktop Studio FAQ',
    downloadBadge: 'INSTALL GUIDE & FAQ',
    downloadTitle: 'Choosing between the Web PWA and Windows 11 Native Studio',
    downloadSummary:
      'Use the 1-click PWA on iOS, Android, macOS, and Linux for instant browser listening and offline Airplane Mode soundscapes, or install EZ2Listen.exe on Windows 11 for local 127.0.0.1 StreamProxy DSP, 5-minute Live DVR rewind, and OBS Studio export.',
    downloadFaqs: {
      q1: {
        question: 'What extra features does the Windows 11 Native Studio (EZ2Listen.exe) include?',
        answer:
          'Windows 11 Native Studio adds Mica glass UI, an always-on-top Mini-Player, a local 127.0.0.1 loopback StreamProxy for CORS-free 10-band EQ on any stream, 5-minute Live DVR rewind, 30-second pre-roll clip recording, Ctrl+Alt+L global hotkeys, and OBS now-playing.txt export.',
      },
      q2: {
        question: 'How can I verify that EZ2Listen.exe is safe and authentic?',
        answer:
          'Every Windows 11 NSIS installer and Portable executable is built transparently via reproducible GitHub Actions workflows from the public wilhelm-create/EZ2Listen Apache-2.0 repository and published with SHA256SUMS.txt checksums.',
      },
      q3: {
        question: 'Do I need an app store account to install EZ2Listen on mobile?',
        answer:
          'No. EZ2Listen installs directly from your browser as a lightweight PWA on iPhone, iPad, Android, and macOS with zero app-store friction and zero telemetry.',
      },
    },
  },
  embed: {
    tapToPlay: 'Tap to play',
    playing: 'Playing',
    zeroAdsBadge: '0% Ads',
    lobbySafeBadge: '100% Royalty-Free Lobby Safe',
    welcomePrefix: 'Welcome, guest of',
    welcomeSuffix: '— Enjoy free, ad-free travel & sleep audio during your stay and on every trip.',
    unmuteAria: 'Unmute',
    muteAria: 'Mute',
    pauseAudioAria: 'Pause audio',
    playAudioAria: 'Play audio',
    presetStationsAria: 'Preset stations',
    presets: {
      sleep: {
        label: 'Dorm Sleep Shield',
        description: 'Procedural Brown Noise, Soft Rain, and ambient drones for uninterrupted sleep.',
      },
      chill: {
        label: 'Evening Chill',
        description: 'Zero-ad mellow grooves, downtempo, and warm soundscapes.',
      },
      jazz: {
        label: 'Morning Coffee Jazz',
        description: 'Pure ad-free jazz from Radio Swiss Jazz and FIP Jazz.',
      },
      classical: {
        label: 'Classical Calm',
        description: 'Uninterrupted classical music with zero commercials and zero talk.',
      },
      'lobby-safe': {
        label: 'Lobby Safe (100% Royalty-Free)',
        description:
          '100% procedural Web Audio soundscapes safe for receptions and commercial spaces.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Fullscreen Music Visualizer',
    canvasAria: 'Music-reactive animated visualizer canvas',
    liveAudioSync: 'Live Audio Sync',
    ambientSync: 'Ambient Pulse',
    pausedStatus: 'Paused',
    enterFullscreen: 'Enter fullscreen',
    exitFullscreen: 'Exit fullscreen',
    hideHud: 'Zen mode (hide controls)',
    showHud: 'Show controls',
    zenHint: 'Move pointer or press H to show controls',
    closeAria: 'Close visualizer',
    previousStation: 'Previous station',
    nextStation: 'Next station',
    modeGroupAria: 'Visualizer visual mode',
    intensityGroupAria: 'Visualizer motion intensity',
    shortcutsHint:
      'F Fullscreen · M/Shift+M Mode · 1-9,0 Scene · H Zen · Space Play/Pause · Esc Close',
    modes: {
      mix: 'Auto Mix',
      kaleidoscope: 'Kaleidoscope',
      aurora: 'Aurora',
      prism: 'Prism',
      nebula: 'Nebula',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Waves',
      vortex: 'Vortex',
      fireflies: 'Fireflies',
      cyberpulse: 'Cyber EQ',
      lightning: 'Storm',
      hypercube: 'Hypercube',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Calm',
      balanced: 'Balanced',
      vivid: 'Vivid',
    },
  },
  passportModal: {
    triggerLabel: 'Passport',
    triggerAria: 'Open Listening Passport',
    dialogAria: 'Privacy-First Listening Passport',
    title: 'Listening Passport',
    subtitle: 'Stored 100% locally in your browser with zero tracking or cloud telemetry.',
    privacyBadge: '100% Local · Zero Tracking',
    closeAria: 'Close Listening Passport',
    adFreeHoursLabel: 'Ad-Free Hours',
    minutesAndTracksHint: '{minutes} min · {tracks} tracks',
    countriesVisitedLabel: 'Countries Visited',
    noCountriesYet: 'Tune into world stations to collect country stamps',
    dataSavedLabel: 'Data Saved',
    zeroMbMinutesHint: '{minutes} min via 0-MB audio',
    currentStreakLabel: 'Current Streak',
    streakDaysValue: '{days} days',
    activeDaysHint: '{days} active days',
    topStationsHeading: 'Top Stations',
    topStationsEmpty: 'Listen for a minute to any station or soundscape to build your passport.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: '1080×1080 Share Card Preview',
    cardBrandTitle: 'LISTENING PASSPORT',
    downloadPng: 'Download PNG Card',
    shareCard: 'Share',
    sharedCopied: 'Passport summary copied',
    shareSummaryTemplate:
      'My EZ2Listen Listening Passport: {hours}h ad-free radio across {countries} countries ({mb} MB saved with 0-MB soundscapes) — https://ez2listen.com',
    resetStats: 'Reset Local Stats',
    resetConfirmPrompt: 'Clear all local passport listening stats on this device?',
    confirmReset: 'Confirm Reset',
    cancelReset: 'Cancel',
  },
  pomodoro: {
    triggerLabel: 'Focus',
    triggerAria: 'Open Focus Pomodoro Timer',
    activePillAria: 'Pomodoro Timer active — tap to open controls',
    dialogAria: 'Focus Pomodoro Audio Timer',
    title: 'Focus Pomodoro Timer',
    subtitle: 'Zero-ad focus intervals paired with 40Hz binaural audio and offline singing bowl chimes.',
    closeAria: 'Close Focus Pomodoro Timer',
    phaseFocus: 'Focus',
    phaseShortBreak: 'Short Break',
    phaseLongBreak: 'Long Break',
    presetGroupAria: 'Pomodoro interval presets',
    presetClassic: 'Classic 25/5',
    presetClassicDesc: '25m focus · 5m break',
    presetDeep: 'Deep Work 50/10',
    presetDeepDesc: '50m focus · 10m break',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m focus · 3m break',
    presetCustom: 'Custom',
    presetCustomDesc: 'Set focus & break minutes',
    customFocusLabel: 'Focus (1–180 min)',
    customBreakLabel: 'Break (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Start Focus',
    pauseTimer: 'Pause',
    resumeTimer: 'Resume',
    resetTimer: 'Reset',
    skipPhase: 'Skip Phase',
    cycleProgressTemplate: 'Cycle {current} of {total}',
    completedCyclesTemplate: '{count} completed',
    automationHeading: 'Smart Audio Automation',
    autoAmbienceLabel: '40Hz + Rain Focus Layer',
    autoAmbienceHint: 'Layers 40Hz Binaural + Soft Rain during focus, ducks radio gently, and eases down on break.',
    chimeLabel: 'Singing Bowl Chimes',
    chimeHint: 'Warm 2.5s offline Web Audio Tibetan singing bowl bell on phase transitions.',
    seoGuideLinkLabel: 'Pomodoro Focus Radio Guide',
  },
};
