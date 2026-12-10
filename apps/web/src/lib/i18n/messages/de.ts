import type { SiteDictionary } from '../types';

export const DE_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Werbefreies Weltradio & Schlaf-Klangwelten',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Minimalistisches werbefreies Weltradio, verlustfreie FLAC-Sender und Offline-Reise- & Schlaf-Klangwelten — kostenlos für alle auf iOS, Android, macOS und Windows 11.',
    ogTitle: 'EZ2Listen — Werbefreies Weltradio & Schlaf-Klangwelten',
    ogDescription:
      'Minimalistisches werbefreies Weltradio, verlustfreie FLAC-Sender und 100 % Offline-Reise- & Schlaf-Klangwelten — kostenlos & Open Source.',
    twitterTitle: 'EZ2Listen — Werbefreies Weltradio & Schlaf-Klangwelten',
    twitterDescription:
      'Minimalistisches werbefreies Weltradio und Offline-Reise- & Schlaf-Klangwelten — kostenlos & Open Source.',
    downloadTitle: 'EZ2Listen herunterladen & installieren — iOS, Android, macOS PWA & Windows 11 Studio',
    downloadDescription:
      'Installiere EZ2Listen mit 1 Klick als Offline-PWA auf iOS, Android und macOS oder lade das Open-Source Windows 11 Native Studio (EZ2Listen.exe) herunter — mit FLAC-Weltradio, 127.0.0.1 StreamProxy, universellem 10-Band-EQ, 5-Minuten-Live-DVR und OBS-Export.',
    privacyTitle: 'Datenschutz & Rechtliche Hinweise — EZ2Listen',
    privacyDescription:
      'Datenschutzerklärung, Details zur lokalen Speicherung, EZ2Stay-Gästemappen-Einbettung und rechtliche Betreiberinformationen für EZ2Listen.',
    embedTitle: 'EZ2Listen Einbettungs-Player',
    embedDescription: 'Einbettbarer werbefreier Radio- und prozeduraler lizenzfreier Klangwelten-Player.',
  },
  common: {
    switchToLight: 'Zum hellen Modus wechseln',
    switchToDark: 'Zum dunklen Modus wechseln',
    backToRadio: 'Zurück zum Radio',
    navPrivacy: 'Datenschutz',
    navDownload: 'Herunterladen',
    languageLabel: 'Sprache',
    selectLanguage: 'Sprache wählen',
    close: 'Schließen',
    play: 'Abspielen',
    pause: 'Pause',
    mute: 'Stummschalten',
    unmute: 'Ton einschalten',
    stationSingular: 'Sender',
    stationPlural: 'Sender',
    liveStationSingular: 'Live-Sender',
    liveStationPlural: 'Live-Sender',
    trackSingular: 'Titel',
    trackPlural: 'Titel',
    matchSingular: 'Treffer',
    matchPlural: 'Treffer',
    activeBadge: 'Aktiv',
  },
  player: {
    sleepOff: 'Timer: Aus',
    sleepMinutesTemplate: '{minutes} Min.',
    sleepTimerAria: 'Sleep-Timer',
    searchPlaceholder: 'Sender, Genres oder Bands suchen...',
    searchAria: 'Sender, Genres oder Bands suchen',
    openEqualizerAria: '10-Band-Equalizer öffnen',
    openVisualizerAria: 'Musik-Visualisierer im Vollbild öffnen',
    openVisualizerLabel: 'Visuell',
    openLikedSongsAria: 'Lieblingssongs öffnen',
    accountSignedInAria: 'Konto: {email}',
    accountSignedInTitle: 'Synchronisiert mit {email}',
    signInAndSync: 'Anmelden & Sync',
    signInShort: 'Anmelden',
    installApp: 'App installieren',
    radioHeading: 'Radio',
    radioSubtitle: 'Werbefreie Weltsender & Offline-Schlaf-Klangwelten — kostenlos für alle.',
    offlineBadge: 'Offline / Flugmodus — Prozedurale Klangwelten aktiv',
    stayWelcomePrefix: 'Willkommen, Gast von',
    stayWelcomeSuffix: '— Genieße kostenloses, werbefreies Audio während deines Aufenthalts.',
    dismissWelcomeAria: 'Willkommensnachricht schließen',
    dockAria: 'Audio-Player-Steuerung',
    chooseCategoryPrompt: 'Wähle eine Kategorie zum Hören',
    connecting: 'Verbinde...',
    dockIdleSubtitle: 'Werbefreies Weltradio & Offline-Schlaf-Klangwelten',
    nextStation: 'Nächster Sender',
    saveStationToFavorites: 'Sender zu Favoriten hinzufügen',
    removeStationFromFavorites: 'Sender aus Favoriten entfernen',
    likeCurrentTrack: 'Aktuellen Titel merken',
    shareCurrentTrack: 'Aktuellen Titel teilen',
    volumeAria: 'Lautstärke',
    eqTitle: '10-Band-Equalizer',
    eqDspActive: '10-Band-DSP für aktuellen Stream aktiv',
    eqDspSupported: 'Aktiv bei Klangwelten & CORS-Streams',
    eqCloseAria: 'Equalizer schließen',
    eqPresetLabel: 'Studio-Preset',
    eqBandGainAria: '{hz} Hz Pegel',
    eqPresets: {
      flat: 'Linear (Referenz)',
      'vocal-clarity': 'Stimmklarheit',
      'warm-bass': 'Warmer Bass',
      'late-night': 'Spätabend',
      'jazz-club': 'Jazzclub',
      'classical-hall': 'Konzertsaal',
      electronic: 'Elektronisch',
      'rock-punch': 'Rock-Druck',
      'podcast-voice': 'Podcast & Sprache',
      'audiophile-v': 'Audiophil V-Kurve',
    },
    manualAdSkipReason: 'Werbung manuell übersprungen',
    commercialBreakReason: 'Werbepause erkannt',
    stationGainLabel: 'Sender-Lautstärkeabgleich',
    stationGainReset: 'Zurücksetzen',
    stationGainAria: 'Senderbezogener Lautstärkeabgleich in Dezibel',
    stationGainNoStation: 'Sender zum Abgleichen auswählen',
    crossfadeLabel: 'Sanftes Sender-Crossfade',
    crossfadeOff: 'Aus',
  },
  browser: {
    stationBrowserAria: 'Sender-Browser',
    radioCategoriesAria: 'Radiokategorien',
    radioCategoriesListAria: 'Radiokategorien',
    categoriesTablistAria: 'Kategorien',
    subtitleFlacLossless: '{brand} · FLAC Lossless',
    subtitleOfflineSoundscape: 'Offline-Klangwelt · 0 MB',
    subtitleZeroTalk: '{brand} · 0 % Moderation',
    subtitleLiveStream: 'Live-Stream',
    yourFavoriteStations: 'Deine Lieblingssender',
    savedCount: '{count} gespeichert',
    playingNow: 'Läuft gerade',
    unpinStationAria: '{name} lösen',
    pinStationAria: '{name} anpinnen',
    removeFromFavoritesTitle: 'Aus Favoriten entfernen',
    saveToFavoritesTitle: 'Zu Favoriten hinzufügen',
    unpinStationTitle: 'Sender lösen',
    pinStationTitle: 'Sender anpinnen',
    featuredLive: 'Empfohlen · Live',
    statusLive: 'Live',
    statusListen: 'Hören',
    browseByCategory: 'Nach Kategorie stöbern',
    loadingLocalStations: 'Lade lokale Sender...',
    backToCategories: 'Kategorien',
    localRadioFallback: 'Lokales Radio',
    discoveringLocalStations: 'Entdecke beliebte Sender in {country}...',
    popularStationsSummary: '{count} beliebte {stationWord} · {source}',
    selectedCountrySource: 'Gewähltes Land',
    yourLocationSource: 'Dein Standort',
    discoveringLiveCategory: 'Suche Live-Sender für {category}...',
    searchResultsTitle: 'Suchergebnisse',
    searchingGlobalDirectory: 'Durchsuche weltweites Verzeichnis ({count} gefunden)...',
    searchingIndicator: 'Suche...',
    emptyLocalTitle: 'Keine lokalen Live-Sender für {country} gefunden.',
    emptyLocalHint: 'Wähle oben ein anderes Land oder stöbere in einer anderen Kategorie.',
    emptySearchTitle: 'Keine passenden Live-Sender gefunden.',
    emptySearchHint: 'Versuche einen anderen Sender-, Genre- oder Bandnamen oder kehre zu allen Kategorien zurück.',
    browseGenreLabel: 'Genre durchsuchen:',
    bandMatchAria: 'Band-Treffer: {name}',
    artistMatchGenre: 'Künstler-Treffer · {genre}',
    directArtistRadio: 'Direktes Künstler-Radio & {genre}-Sender',
    liveSimilarMusic: 'Live-{genre}-Sender mit ähnlicher Musik',
    browseCategoryButton: '{category} öffnen',
    stopPreviewAria: 'Vorschau stoppen: {title}',
    previewTrackAria: 'Vorschau abspielen: {title}',
    albumsHeading: 'Alben',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Album {title} öffnen',
    moreGenresButton: 'Weitere Genres',
    moreGenreActivePrefix: 'Mehr: {title}',
    moreGenresModalAria: 'Weitere Musikgenres',
    moreGenresSubtitle: '{count} weltweite Musikgenres · Live-Radioverzeichnis',
    closeGenresAria: 'Genres schließen',
    searchGenresPlaceholder: 'Genres suchen — Tango, Salsa, Blues, 80er...',
    filterGenresAria: 'Genres filtern',
    clearGenreFilterAria: 'Genrefilter löschen',
    genreGroupsAria: 'Genregruppen',
    allGroups: 'Alle',
    noGenreMatches: 'Keine passenden Genres',
    noGenreMatchesHint: 'Suche stattdessen weltweit nach Live-Radiosendern & Bands.',
    searchLiveStationsFor: 'Live-Sender & Bands suchen für',
    moreGenresFooterTip:
      'Suchst du einen bestimmten Sender? Nutze die Suchleiste oben, um Live-Radio weltweit zu entdecken.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Grooves, Chillhop & entspannte Beats',
      },
      'sleep-rain': {
        title: 'Schlaf & Regen',
        subtitle: 'Braunes & rosa Rauschen, Regen & Ruhe',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Reiner Schweizer Jazz, FIP & Soul',
      },
      'classical-piano': {
        title: 'Klassik & Klavier',
        subtitle: 'FLAC-Streicher, WQXR & Neoklassik',
      },
      'travel-flight': {
        title: 'Reise & Flug',
        subtitle: 'Offline-Kabinenrauschen, Bergbach & Fokus',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP & FIP',
      },
      'electronic-synth': {
        title: 'Elektronik & Synth',
        subtitle: 'FIP Electro, Nightride & NTS',
      },
      'world-pop': {
        title: 'Weltmusik, Soul & Pop',
        subtitle: 'Globale Grooves, FIP, dublab & Swiss Pop',
      },
      'local-radio': {
        title: 'Lokales Radio',
        subtitle: 'Beliebte Sender in deinem Land',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latin & Tanz',
      'Roots, Soul & Rhythm': 'Roots, Soul & Rhythmus',
      'Rock, Metal & Folk': 'Rock, Metal & Folk',
      'Electronic & Club': 'Elektronik & Club',
      'Classical, Stage & Vocal': 'Klassik, Bühne & Gesang',
      'Decades & Global': 'Jahrzehnte & Weltweit',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Argentinischer Tango, Milonga & Bandoneon-Sender',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, Son Cubano & tropische Perkussion',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Rio Bossa Nova, Samba Jazz & MPB',
      },
      latin: {
        title: 'Latin & Bachata',
        subtitle: 'Bachata, Merengue, Cumbia & lateinamerikanische Rhythmen',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Spanische Gitarre, Cante Jondo & Sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, Reggaeton & Latin Club',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta-, Chicago-, elektrischer & akustischer Blues',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Klassischer Motown, Neo-Soul & Deep Soul',
      },
      funk: {
        title: 'Funk',
        subtitle: '70er-Funk, Boogie & seltene Grooves',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Moderner R&B, sanfte Stimmen & 90er-R&B',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots-Reggae, Dub & jamaikanischer Soundsystem-Sound',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom Bap, Underground-Beats & Rap-Klassiker',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, Highlife & afrikanische Grooves',
      },
      'classic-rock': {
        title: 'Classic Rock',
        subtitle: '60er–80er Album-Rock & Gitarrenhymnen',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy Metal, Progressive, Doom & Symphonic',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Klassischer Punk, Post-Punk & Garage',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw Country, Bluegrass & Americana',
      },
      folk: {
        title: 'Folk & Akustik',
        subtitle: 'Singer-Songwriter, Akustik & traditioneller Folk',
      },
      celtic: {
        title: 'Keltisch',
        subtitle: 'Irische, schottische & bretonische Traditionsmusik',
      },
      house: {
        title: 'House',
        subtitle: 'Deep House, Soulful House & klassischer Clubsound',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit & Berliner Underground-Techno',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal Trance, Progressive & Uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, Jungle & Breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space Ambient, Drone & tiefe Klangflächen',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: '70er-Disco, Italo Disco & Nu-Disco',
      },
      opera: {
        title: 'Oper',
        subtitle: 'Arien, Belcanto & sinfonischer Gesang',
      },
      baroque: {
        title: 'Barock',
        subtitle: 'Bach, Vivaldi, Cembalo & Alte Musik',
      },
      soundtracks: {
        title: 'Film- & Game-OST',
        subtitle: 'Filmmusik, Anime- & Videospiel-Soundtracks',
      },
      chanson: {
        title: 'Chanson & Kabarett',
        subtitle: 'Französisches Chanson, Akustik-Café & Kabarett',
      },
      gospel: {
        title: 'Gospel & Chor',
        subtitle: 'Gospelchöre, Spirituals & geistlicher Gesang',
      },
      '60s': {
        title: '60er Oldies',
        subtitle: '60er Rock ’n’ Roll, Beat & Motown',
      },
      '70s': {
        title: '70er Klassiker',
        subtitle: '70er Rock, Soul, Disco & sanfte Hits',
      },
      '80s': {
        title: '80er Hits & Wave',
        subtitle: '80er Synth-Pop, New Wave & Retro',
      },
      '90s': {
        title: '90er Throwback',
        subtitle: '90er Grunge, Eurodance & R&B',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Koreanischer Pop, japanischer City Pop & J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Indisch',
        subtitle: 'Hindi-Filmmusik, klassische Sitar & Ghaselen',
      },
      arabic: {
        title: 'Arabisch & Orientalisch',
        subtitle: 'Tarab, Oud, Raï & Melodien aus dem Nahen Osten',
      },
      greek: {
        title: 'Griechisch & Mediterran',
        subtitle: 'Laiko, Rembetiko & Klänge der Ägäis',
      },
      meditation: {
        title: 'Meditation & Yoga',
        subtitle: 'Achtsamkeit, Klangschalen & Zen-Klangwelten',
      },
      'flac-lossless': {
        title: 'FLAC Lossless',
        subtitle: 'Audiophile 16/24-Bit-FLAC-Streams ohne Werbung',
      },
      'generative-music': {
        title: '0-MB Generative Musik',
        subtitle: 'Unendliche Offline-Pads, Rhodes & Klangschalen',
      },
      balkan: {
        title: 'Balkan & Osteuropäischer Folk',
        subtitle: 'Balkan-Brass, rumänische Wurzeln & osteuropäischer Folk',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, Chillsynth, Darksynth & Retro-Neon',
      },
      'deep-focus': {
        title: 'Deep Focus & Coding',
        subtitle: '40-Hz-Binaural, Weltraum-Drones & Flow-Streams',
      },
      'cafe-bistro': {
        title: 'Café & Bistro',
        subtitle: 'Gemütliches Café-Gemurmel, Vinyl-Knistern & Akustik-Lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Generativer Ambient-Drift (0-MB Musik)',
        description:
          'Unendliche asynchrone Pentatonik-Pads und warme Hall-Schleifen — ohne Wiederholung, 100% lizenzfrei.',
      },
      'gen-lofi-rhodes': {
        name: 'Generatives Lo-Fi Rhodes (0-MB Musik)',
        description:
          'Algorithmische FM-E-Piano-Jazzakkorde, sanfte Beats und warmes Vinyl-Knistern — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Deep-Space-Harmoniebett (0-MB Musik)',
        description:
          'Minimalistischer Subbass-Drone und kristalline Oberton-Schimmer für tiefes Coding & Fokus.',
      },
      'gen-singing-bowls': {
        name: 'Tibetische Klangschalen (0-MB Musik)',
        description:
          'Modale Bronze-Klangschalen-Obertöne und sanfte Glocken für Spa, Yoga und Abendentspannung.',
      },
      'brown-noise': {
        name: 'Braunes Rauschen (Schlafschutz)',
        description:
          'Tiefes, warmes tieffrequentes Rauschen zum Überdecken von Zimmer- und Flurgeräuschen.',
      },
      'soft-rain': {
        name: 'Sanfter Regen',
        description:
          'Sanft gefilterter Regenfall mit dezenten natürlichen Wellen zum Ausruhen und Lesen.',
      },
      'ocean-waves': {
        name: 'Meereswellen',
        description: 'Langsame, rhythmische Brandung in Echtzeit synthetisiert für tiefe Entspannung.',
      },
      'warm-fireplace': {
        name: 'Warmes Kaminfeuer',
        description: 'Gemütliches Kamingrollen mit sanftem Knistern für entspannte Abende.',
      },
      'binaural-40hz': {
        name: '40 Hz Binauraler Fokus',
        description:
          'Dezenter Gamma-Binauralträger über sanftem Luftrauschen für tief konzentriertes Arbeiten.',
      },
      'pink-noise': {
        name: 'Rosa Rauschen (Hotel & Leichter Schlaf)',
        description:
          'Ausgewogenes 1/f-Rauschen mit warmem Tiefpassfilter — ideal für Hotelzimmer und leichten Schlaf.',
      },
      'cabin-flight': {
        name: 'Flugzeugkabine (Fokus & Schlaf im Flug)',
        description:
          'Sanftes tieffrequentes Kabinenbrummen zum Ausblenden von Stimmen, Durchsagen und Fluggeräuschen.',
      },
      'mountain-creek': {
        name: 'Alpenbach & Brise (Hütte & Glamping)',
        description:
          'Moduliertes Gebirgsbach-Plätschern mit sanfter Bergbrise für Hütten und Glamping.',
      },
      'rain-on-tent': {
        name: 'Regen auf Zelt / Hüttendach',
        description:
          'Resonantes Regentropfen-Prasseln auf Zeltplane und Holzdach für Glamping, Hütten und Ruhe.',
      },
      'night-train': {
        name: 'Nachtzug / Schlafwagen',
        description:
          'Sanftes Drehgestell-Rumpeln und rhythmischer Schienenstoß für Nachtzüge und späten Fokus.',
      },
      'distant-thunder': {
        name: 'Fernes Gewitter',
        description:
          'Gleichmäßiger Abendregen begleitet von warmem, tiefem Donnergrollen im Tal.',
      },
      'cozy-bistro': {
        name: 'Gemütliches Café / Bistro-Gemurmel',
        description:
          'Unverständliches warmes Café-Stimmengewirr mit dezentem Tassenklirren — ideal über Live-Radio.',
      },
      'summer-crickets': {
        name: 'Sommernacht-Grillen',
        description: 'Sanftes Stereo-Grillen-Zirpen an einem Sommerabend über warmer Bergbrise.',
      },
      'vinyl-crackle': {
        name: 'Warmes Vinyl-Knistern',
        description:
          'Feiner analoger Plattenspieler-Staub und Bandwärme — perfekt zum Überlagern über Jazz oder Klassik.',
      },
      'white-noise': {
        name: 'Weißes Rauschen (Vollspektrum-Maske)',
        description:
          'Sauberes Vollspektrum-Rauschen, oberhalb von 10 kHz sanft abgerundet für erholsamen Schlaf.',
      },
      'green-noise': {
        name: 'Grünes Rauschen (Natur-Mittenband)',
        description:
          'Naturzentriertes 500-Hz-Mittenrauschen für Fokus, Lesen und ruhigen Schlaf.',
      },
      'binaural-4hz-sleep': {
        name: '4-Hz-Theta-Schlafwellen',
        description:
          'Sanfte 4-Hz-Delta/Theta-Binauralschwingung über warmem Braunrauschen für tiefen Schlaf.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Land für lokales Radio wählen',
    modalTitle: 'Land für lokales Radio',
    modalSubtitle: 'Automatisch nach deinem Standort erkannt oder manuell wählbar',
    closeAria: 'Länderauswahl schließen',
    autoDetect: 'Standort automatisch erkennen',
    autoDetectWithCountry: 'Standort automatisch erkennen · {flag} {country}',
    searchPlaceholder: 'Länder suchen — Deutschland, Österreich, Schweiz, Japan...',
    searchAria: 'Länder suchen',
    clearFilterAria: 'Länderfilter löschen',
    regionsAria: 'Weltregionen',
    allRegions: 'Alle',
    regions: {
      Europe: 'Europa',
      Americas: 'Amerika',
      'Asia & Pacific': 'Asien & Pazifik',
      'Middle East & Africa': 'Naher Osten & Afrika',
    },
    noCountryMatchesPrefix: 'Kein Land gefunden für',
    noCountryMatchesHint:
      'Suche nach dem vollständigen Landesnamen oder dem 2-Buchstaben-Code (z. B. DE, AT, CH).',
  },
  likedDrawer: {
    title: 'Lieblingssongs',
    savedLocally: '{count} {trackWord} lokal gespeichert',
    closeAria: 'Lieblingssongs schließen',
    searchPlaceholder: 'Lieblingssongs durchsuchen...',
    exportLabel: 'Export:',
    emptyTitle: 'Noch keine Lieblingssongs',
    noMatchesTitle: 'Keine passenden Titel',
    emptyHint: 'Tippe auf das Herzsymbol in der Player-Leiste, um Titel beim Hören zu speichern.',
    removeSongAria: '{title} entfernen',
    stopPreview: 'Vorschau stoppen',
    preview30s: '30s-Vorschau',
    tabLiked: 'Lieblingssongs',
    tabRecent: 'Kürzlich gehört',
    recentSubtitle: '{count} {trackWord} im lokalen Verlauf',
    recentSearchPlaceholder: 'Kürzlich gehörte Titel durchsuchen...',
    recentEmptyTitle: 'Noch keine kürzlich gehörten Titel',
    recentEmptyHint: 'Live-Radiotitel erscheinen hier automatisch, damit du jeden Song nachträglich speichern kannst.',
    clearHistory: 'Verlauf löschen',
    confirmClear: 'Löschen bestätigen',
    cancelClear: 'Abbrechen',
    likeSongAria: '{title} zu Lieblingssongs hinzufügen',
    unlikeSongAria: '{title} aus Lieblingssongs entfernen',
    justNow: 'Gerade eben',
    minutesAgo: 'vor {minutes} Min.',
    hoursAgo: 'vor {hours} Std.',
    exportCsvAria: 'CSV herunterladen',
    exportM3u8Aria: 'M3U8-Playlist herunterladen',
    openInLabel: 'Öffnen in...',
    openInTrackAria: '{title} in Streaming-Diensten öffnen',
    openOnPlatformAria: '{title} auf {platform} öffnen',
  },
  shareModal: {
    dialogAria: 'Aktuellen Titel teilen',
    title: 'Now-Playing-Karte teilen',
    closeAria: 'Teilen-Dialog schließen',
    copyPng: 'PNG kopieren',
    pngCopied: 'PNG kopiert',
    textCopied: 'Text kopiert',
    downloadPng: 'PNG herunterladen',
    shareDirectlyVia: 'Direkt teilen über',
  },
  installModal: {
    triggerNative: '1-Klick-Installation Web / Mobile PWA',
    triggerFallback: 'PWA installieren (iOS · Android · macOS)',
    dialogAria: 'EZ2Listen-App installieren',
    title: 'EZ2Listen-App installieren',
    subtitle: 'Kostenlose PWA · Funktioniert offline im Flug',
    closeAria: 'Installationsdialog schließen',
    description:
      'Füge EZ2Listen deinem Home-Bildschirm oder Desktop hinzu — für sofortigen Vollbildstart, Sperrbildschirm-Steuerung und 100 % Offline-Reise- & Schlaf-Klangwelten im Flugmodus.',
    installedBanner: 'EZ2Listen wurde installiert! Du kannst die App jetzt vom Home-Bildschirm starten.',
    oneTapTitle: 'Direktinstallation mit 1 Tippen bereit',
    oneTapDesc:
      'Unterstützt auf Chrome, Edge, Brave und Android. Saubere Installation ohne App-Store-Umwege.',
    openingPrompt: 'Öffne Installationsdialog...',
    installNow: 'App jetzt installieren',
    iosTitle: 'iPhone & iPad (Safari — 2 schnelle Schritte)',
    iosStep1Prefix: 'Tippe auf die Schaltfläche',
    iosStep1Share: 'Teilen',
    iosStep1Suffix: 'in der Safari-Symbolleiste.',
    iosStep2Prefix: 'Scrolle und tippe auf',
    iosStep2AddToHome: 'Zum Home-Bildschirm',
    iosStep2Middle: ', dann auf',
    iosStep2Add: 'Hinzufügen',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge & Brave',
    otherBrowsersDescPrefix: 'Öffne dein Browser-Menü (',
    otherBrowsersDescMiddle1: 'oder das Symbol in der Adressleiste) und wähle',
    otherBrowsersInstallApp: 'App installieren',
    otherBrowsersDescOr: 'oder',
    otherBrowsersAddToHome: 'Zum Startbildschirm hinzufügen',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 Offline-Klangwelten enthalten',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Konto & Google Drive-Synchronisierung',
    title: 'Persönlicher Sync',
    subtitle: 'Google Drive App-Daten · Keine Server-Datenbank',
    closeAria: 'Kontodialog schließen',
    dismissAuthNoticeAria: 'Anmeldehinweis schließen',
    favoriteStationsLabel: 'Lieblingssender',
    likedSongsLabel: 'Lieblingssongs',
    checkingSession: 'Prüfe Google-Sitzung...',
    statusSyncing: 'Synchronisiere',
    statusOffline: 'Offline',
    statusError: 'Fehler',
    statusSynced: 'Synchronisiert',
    statusSyncedAt: 'Synchronisiert {time}',
    syncNow: 'Jetzt synchronisieren',
    signOut: 'Abmelden',
    signingOut: 'Melde ab...',
    signedOutHeading: 'Favoriten kostenlos auf allen Geräten synchronisieren',
    signedOutBodyPrefix:
      'Deine angepinnten Radiosender, Lieblingssongs und Equalizer-Einstellungen werden in deinem persönlichen Google Drive gespeichert (privater Ordner',
    signedOutBodySuffix:
      '). EZ2Listen kann keine anderen Drive-Dateien einsehen und speichert keinerlei Nutzerdaten auf eigenen Servern.',
    continueWithGoogle: 'Mit Google fortfahren',
    notConfiguredBanner:
      'Google-Anmeldung ist auf diesem Server noch nicht eingerichtet. Deine Favoriten bleiben lokal in diesem Browser gespeichert und lassen sich jederzeit per JSON-Backup unten übertragen.',
    localBackupTitle: 'Lokale Backup-Datei',
    exportBackup: 'Backup exportieren (.json)',
    importBackup: 'Backup importieren (.json)',
    importBackupInputAria: 'JSON-Backup-Datei importieren',
    backupMergedOk: 'Backup sauber mit deinen Sendern und Lieblingssongs zusammengeführt.',
    backupImportFallbackError: 'Backup-Datei konnte nicht importiert werden.',
    backupReadError: 'Die ausgewählte Datei konnte nicht gelesen werden.',
    authErrors: {
      not_configured:
        'Google-Anmeldung ist auf diesem Server noch nicht eingerichtet. Du kannst weiterhin lokale Favoriten und JSON-Backups nutzen.',
      cancelled: 'Die Google-Anmeldung wurde abgebrochen.',
      invalid_state: 'Die Anmeldeprüfung ist abgelaufen. Bitte melde dich erneut an.',
      oauth_failed: 'Google-Anmeldung konnte nicht abgeschlossen werden. Bitte versuche es erneut.',
      default: 'Google-Anmeldung fehlgeschlagen. Bitte versuche es erneut.',
    },
    syncErrors: {
      sessionExpired: 'Deine Google-Sitzung ist abgelaufen. Bitte melde dich erneut an.',
      unableToSync: 'Synchronisierung mit Google Drive derzeit nicht möglich. Lokale Änderungen bleiben sicher.',
      cloudSaveFailed: 'Speichern in der Cloud fehlgeschlagen. Automatischer Neuversuch folgt.',
      invalidJson: 'Die ausgewählte Datei enthält kein gültiges JSON.',
      invalidFormat: 'Die Datei entspricht nicht dem EZ2Listen-Backup-Format.',
      importedLocalUploadFailed: 'Lokal importiert, aber der Upload zu Google Drive ist fehlgeschlagen.',
    },
  },
  footer: {
    sectionAria: 'Über EZ2Listen und EZ2Stay',
    builtAndSponsoredBy: 'Entwickelt & gesponsert von',
    ez2stayTagline:
      '— kostenlose Unterkunfts- & Gästeplattform für Hostels, Apartments, Hütten, Hotels, Glamping & Unterkünfte weltweit.',
    hostCta:
      'Verwaltest du eine Unterkunft? Biete deinen Gästen kostenloses, werbefreies Audio & eine smarte digitale Gästemappe →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Offizielle EZ2Listen-Kanäle',
    analyticsPreferences: 'Analyse-Einstellungen',
    footerNavAria: 'Fußzeilen-Navigation',
    navRadio: 'Radio',
    navInstall: 'Installieren',
    navPrivacy: 'Datenschutz & Rechtliches',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA & WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Überall hören — Kostenlos & Open Source',
    heroDescPart1:
      'Installiere EZ2Listen mit 1 Klick auf iOS, Android oder macOS für Offline-Reise-Klangwelten im Flugmodus und Sperrbildschirm-Steuerung — oder starte',
    heroDescPart2: 'unter Windows 11 mit lokalem',
    heroDescPart3:
      'StreamProxy, universellem 10-Band-EQ, 5-Minuten-Live-DVR und 30-Sekunden-Pre-Roll-Aufnahme.',
    downloadWinCta: 'EZ2Listen v1.3.0 herunterladen (Windows 11 x64)',
    openWebRadio: 'Web-Radio öffnen',
    platformsAria: 'Mobile und Web-PWA-Plattformen',
    iosBadge: 'iOS & iPadOS',
    iosTitle: 'iPhone & iPad PWA',
    iosDescPrefix: 'Öffne',
    iosDescInSafari: 'in Safari und tippe auf',
    iosDescShare: 'Teilen',
    iosDescAddToHome: 'Zum Home-Bildschirm',
    iosDescSuffix:
      '. Enthält Vollbildmodus, MediaSession-Steuerung auf dem Sperrbildschirm und 8 Offline-Klangwelten für den Flugmodus.',
    androidBadge: 'Android 1-Tippen',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Mit einem Tippen über',
    androidDescInstallApp: 'App installieren',
    androidDescSuffix:
      'einrichten — ganz ohne Play-Store-Konto. Hält prozedurale Schlaf- & Flug-Klangwelten lokal zwischengespeichert für Flüge ohne mobile Daten.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'macOS & Desktop Web-App',
    desktopWebDesc:
      'Läuft direkt in jedem modernen Browser oder als eigenständiges PWA-Fenster unter macOS (Safari, Chrome, Arc, Brave, Edge) mit verlustfreiem FLAC-Streaming und 10-Band-EQ.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Kein Cloud-Konto erforderlich. Alle Einstellungen, Lieblingssongs, eigenen Streams und DVR-Aufnahmen bleiben 100 % lokal auf deinem PC.',
    verifySha256: 'SHA256SUMS.txt prüfen',
    installerTitle: 'Windows-Installer (NSIS-Setup)',
    installerBadge: 'Empfohlen',
    installerDesc:
      'Standard-Installer für Windows 11 x64 mit Startmenü-Verknüpfung, System-Tray-Integration und optionalem Autostart.',
    installerCta: 'Installer herunterladen (.exe)',
    portableTitle: 'Portable Version',
    portableBadge: 'Ohne Installation',
    portableDesc:
      'Einzelne eigenständige Datei, die direkt aus jedem Ordner oder vom USB-Stick läuft, ohne Systemdateien zu verändern.',
    portableCta: 'Portable herunterladen (.exe)',
    ossAria: 'Open-Source-Überprüfbarkeit',
    ossBadge: 'APACHE-2.0 · NULL TELEMETRIE',
    ossTitle: '100 % Open Source auf GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Vertraue keinen intransparenten Desktop-Binärdateien. Jede Zeile der Web-PWA, der werbefreien Kern-Anbieter, der prozeduralen Web Audio API-Klangwelten und des Windows 11-Electron-Studios ist öffentlich einsehbar, prüfbar und wird in reproduzierbaren GitHub Actions-Workflows mit veröffentlichten',
    ossDescSuffix: 'Prüfsummen erstellt.',
    ossCta: 'Quellcode auf GitHub prüfen',
    featuresAria: 'Funktionen von Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Windows 11 Mica-Oberfläche & Mini-Player',
        description:
          'Native rahmenlose Glas-Ästhetik mit dynamischer Album-Farbtönung, schwebendem Mini-Player im Vordergrund und sofortigem Start.',
        badge: 'Win11 Nativ',
      },
      streamProxy: {
        title: 'Lokaler 127.0.0.1 StreamProxy',
        description:
          'Streams laufen über einen streng lokalen Loopback-Proxy auf deinem Rechner — für CORS-freies Web Audio API-DSP und bytegenaues ICY-Metadaten-Demuxing.',
        badge: 'Nur Loopback',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC & Werbefreies Weltverzeichnis',
        description:
          'Verlustfreie FLAC- & AAC-Streams von Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride sowie Radio Browser & eigene URLs.',
        badge: 'FLAC Verlustfrei',
      },
      parametricEq: {
        title: 'Universeller 10-Band-Parametrik-EQ',
        description:
          'Vollständiger 32 Hz – 16 kHz BiquadFilter-Equalizer mit Studio-Presets und Smart Loudness funktioniert auf jedem Stream, einschließlich Icecast und HLS.',
        badge: '10-Band-DSP',
      },
      liveDvr: {
        title: '5-Minuten-Live-DVR-Rücklauf',
        description:
          'Ein kontinuierlicher lokaler Ringpuffer lässt dich bei jedem Live-Sender bis zu 5 Minuten zurückspulen, ohne einen Takt zu verpassen.',
        badge: '300s-Puffer',
      },
      clipRecorder: {
        title: '30-Sekunden-Pre-Roll-Clip-Rekorder',
        description:
          'Ein großartiger Song läuft gerade? Drücke auf Aufnahme und EZ2Listen speichert die letzten 30 Sekunden aus dem DVR-Ringpuffer direkt in Music/EZ2Listen Recordings.',
        badge: '30s Pre-Roll',
      },
      systemTray: {
        title: 'System-Tray & Globale Tastenkürzel Ctrl+Alt+L',
        description:
          'Ins Tray minimieren für ganztägiges Hören. Drücke Ctrl+Alt+L aus jedem Spiel oder Programm, um den aktuellen Song mit einer dezenten Windows-Benachrichtigung zu merken.',
        badge: 'Globale Hotkeys',
      },
      obsExport: {
        title: 'OBS Studio now-playing.txt-Export',
        description:
          'Schreibt den aktuellen Titel und Interpreten automatisch in eine lokale now-playing.txt-Datei für Twitch-, YouTube- und Discord-Stream-Overlays.',
        badge: 'Creator-bereit',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Hinweis: Diese deutsche Übersetzung dient lediglich der besseren Verständlichkeit. Bei Abweichungen oder Unklarheiten ist ausschließlich die englische Originalfassung der Datenschutzerklärung und Betreiberinformationen rechtlich verbindlich.',
    badge: 'DATENSCHUTZ-ARCHITEKTUR',
    heading: 'Datenschutzerklärung & Betreiberinformationen',
    storageHeading: 'Lokale Speicherung & Optionale Google Drive-Synchronisierung',
    storageP1Part1:
      'EZ2Listen erfordert kein Benutzerkonto und arbeitet ohne jegliche Werbe-Tracker von Drittanbietern. Standardmäßig werden deine Lieblingssongs, angepinnten Sender, die Lautstärke und Equalizer-Einstellungen ausschließlich im',
    storageP1Part2: '(oder lokal auf der Festplatte in der Windows 11-Desktop-App) gespeichert.',
    storageP2Part1:
      'Wenn du dich optional mit Google anmeldest, um Favoriten geräteübergreifend zu synchronisieren, fordert EZ2Listen lediglich dein Basisprofil (',
    storageP2Part2: ') und den privaten, versteckten App-Ordner von Google Drive (',
    storageP2Part3: ') an, um eine einzige Datei',
    storageP2Part4:
      'in deinem eigenen Google Drive zu speichern. EZ2Listen kann auf keine anderen Dateien in deinem Google Drive zugreifen, speichert keinerlei Benutzerprofile oder Favoriten in einer Server-Datenbank und hält deine OAuth-Sitzung in einem verschlüsselten',
    storageP2Part5: 'Cookie.',
    storageP3:
      'Wenn du einen Radiostream eines Drittanbieters abspielst, verbindet sich dein Browser direkt mit dem offiziellen HTTPS-Streamserver dieses Senders. Prozedurale Reise- & Schlaf-Klangwelten (Braunes Rauschen, Rosa Rauschen, Flugzeugkabine, Alpenbach & Brise, Sanfter Regen, Meereswellen, Warmes Kaminfeuer, 40 Hz Binauraler Fokus) werden zu 100 % lokal in deinem Browser über die Web Audio API synthetisiert — ganz ohne externe Netzwerkanfragen.',
    hospitalityHeading: 'Einbettung in Unterkunfts- & ez2stay.com-Gästemappen',
    hospitalityP1Part1: 'Die Player-Route',
    hospitalityP1Part2:
      'kann in digitale Gästemappen für Unterkünfte eingebettet werden, einschließlich Betrieben auf',
    hospitalityP1Part3:
      '. Die Kernplattform ist ohne Kreditkarte kostenlos nutzbar, und Einbettungen starten niemals automatisch die Audiowiedergabe ohne ausdrücklichen Klick des Gastes. Es werden keine personenbezogenen Gästedaten zwischen einer einbettenden Gästemappe und EZ2Listen ausgetauscht.',
    streamsHeading: 'Öffentliche Drittanbieter-Streams & Hinweis',
    streamsP1Part1:
      'EZ2Listen fungiert ausschließlich als technischer Player und Verzeichnis: Browser verbinden sich direkt mit offiziellen öffentlichen Quell-Streams, ohne dass Audio auf unseren Servern neu gehostet oder weitergeleitet wird. Kommerzielle Lobby-Einbettungen (',
    streamsP1Part2:
      ') spielen ausschließlich prozedurale Klangwelten direkt im Browser ab. Rechteinhaber oder Senderbetreiber, die einen indexierten öffentlichen Verzeichnis-Link entfernen lassen möchten, können uns kontaktieren unter',
    streamsP1Part3: '.',
    operatorHeading: 'Rechtliche Betreiberangaben',
    legalEntityLabel: 'Rechtsträger',
    taxIdLabel: 'Steuernummer (CUI)',
    tradeRegisterLabel: 'Handelsregister (Reg. Com.)',
    contactEmailLabel: 'Kontakt-E-Mail',
    analyticsHeading: 'Optionale datenschutzfreundliche Analyse (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen arbeitet ohne Werbe-Tracker, ohne Anzeigen-Personalisierung und ohne Protokollierung von IP-Adressen oder gehörten Streams. Falls in dieser Bereitstellung GA4 konfiguriert ist, bleibt die Analyse-Speicherung standardmäßig abgelehnt, bis du ausdrücklich zustimmst.',
    analyticsP2:
      'Bei Zustimmung werden ausschließlich anonyme aggregierte Signale (z. B. Sender- oder Klangwelten-Wiedergaben, PWA-Installationshinweise und ausgehende Links) mit aktivierter IP-Anonymisierung und deaktivierten Google-Signalen erfasst. Du kannst deine Wahl jederzeit ändern.',
    analyticsManageCta: 'Analyse-Einstellungen verwalten',
  },
  consent: {
    bannerAria: 'Datenschutz- und Analyse-Einstellungen',
    title: 'Datenschutzfreundliche Analyse',
    description:
      'EZ2Listen läuft werbefrei und ohne Werbe-Tracking. Möchtest du anonyme Nutzungsstatistiken erlauben, damit wir Radio- & Schlaf-Funktionen verbessern können?',
    accept: 'Analyse erlauben',
    decline: 'Abgelehnt lassen',
    privacyLinkLabel: 'Datenschutzerklärung',
    closeAria: 'Analyse-Einstellungen schließen',
    statusGranted: 'Aktuelle Wahl: Anonyme Analyse erlaubt',
    statusDenied: 'Aktuelle Wahl: Analyse deaktiviert',
  },
  aeo: {
    homeSectionAria: 'Über EZ2Listen und häufig gestellte Fragen',
    homeBadge: 'WISSEN & FAQ',
    homeTitle: 'Was ist EZ2Listen?',
    homeSummary:
      'EZ2Listen ist ein kostenloser, werbefreier Open-Source-Weltradio-Player (Apache-2.0) mit Offline-Schlaf-Klangwelten von ECHIPA DE TOCILARI S.R.L., gesponsert von EZ2Stay. Streame verlustfreie FLAC-Sender oder synthetisiere 8 prozedurale 0-MB-Klangwelten lokal im Browser auf iOS, Android, macOS und Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Ist EZ2Listen wirklich 100 % kostenlos und werbefrei?',
        answer:
          'Ja. EZ2Listen ist vollständig kostenlos — ohne Kreditkarte, ohne Abos und ohne eingeblendete Audio- oder Bannerwerbung. Der Quellcode steht unter der Apache-2.0-Lizenz und wird von EZ2Stay gesponsert.',
      },
      q2: {
        question: 'Wie funktionieren die 0-MB-Offline-Klangwelten im Flugmodus?',
        answer:
          'Alle 8 Reise- und Schlaf-Klangwelten — Braunes Rauschen, Rosa Rauschen, Flugzeugkabine, Alpenbach & Brise, Sanfter Regen, Meereswellen, Warmes Kaminfeuer und 40 Hz Binauraler Fokus — werden in Echtzeit über die Web Audio API lokal erzeugt, benötigen keine Downloads und laufen offline im Flugmodus.',
      },
      q3: {
        question: 'Welche verlustfreien FLAC- und werbefreien Radiosender sind enthalten?',
        answer:
          'EZ2Listen kuratiert verlustfreie FLAC- und werbefreie Streams wie Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS und Nightride sowie lokale Sender nach Land.',
      },
      q4: {
        question: 'Kann ich EZ2Listen ohne App Store auf iPhone, iPad, Android oder macOS installieren?',
        answer:
          'Ja. EZ2Listen ist eine installierbare Progressive Web App (PWA). Öffne ez2listen.com auf dem iPhone oder iPad in Safari und tippe auf Teilen → Zum Home-Bildschirm. Unter Android, Chrome, Edge oder macOS tippst du auf App installieren für Vollbildmodus und Sperrbildschirm-Steuerung.',
      },
      q5: {
        question: 'Bietet EZ2Listen einen Sleep-Timer und Equalizer?',
        answer:
          'Ja. Enthalten sind ein parametrischer 10-Band-Equalizer (32 Hz – 16 kHz) mit 10 Studio-Presets sowie ein Sleep-Timer (15 bis 90 Minuten), der die Lautstärke vor dem Stopp sanft ausblendet.',
      },
      q6: {
        question: 'Können Hostels, Hotels und Apartments EZ2Listen für Gäste einbetten?',
        answer:
          'Ja. Unterkünfte können den /embed-Player in digitale Gästemappen einbinden — inklusive eines 100 % lizenzfreien Lobby-Modus (preset=lobby-safe) mit prozeduralen Klangwelten ohne automatische Wiedergabe.',
      },
    },
    downloadSectionAria: 'Häufige Fragen zur Installation und zu Windows 11 Studio',
    downloadBadge: 'INSTALLATIONSGUIDE & FAQ',
    downloadTitle: 'Web-PWA oder Windows 11 Native Studio wählen',
    downloadSummary:
      'Nutze die 1-Klick-PWA auf iOS, Android, macOS und Linux für sofortiges Hören mit Offline-Klangwelten im Flugmodus, oder installiere EZ2Listen.exe unter Windows 11 für lokalen 127.0.0.1 StreamProxy-DSP, 5-Minuten-Live-DVR und OBS Studio-Export.',
    downloadFaqs: {
      q1: {
        question: 'Welche Zusatzfunktionen bietet Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio bietet eine native Mica-Glasoberfläche, einen schwebenden Mini-Player im Vordergrund, einen lokalen 127.0.0.1 Loopback-StreamProxy für CORS-freien 10-Band-EQ auf jedem Stream, 5-Minuten-Live-DVR, 30-Sekunden-Pre-Roll-Aufnahme, globale Hotkeys (Ctrl+Alt+L) und now-playing.txt-Export für OBS.',
      },
      q2: {
        question: 'Wie kann ich prüfen, ob EZ2Listen.exe sicher und authentisch ist?',
        answer:
          'Sowohl der NSIS-Installer als auch die portable Version für Windows 11 werden transparent über reproduzierbare GitHub Actions-Workflows aus dem öffentlichen Apache-2.0-Repository wilhelm-create/EZ2Listen gebaut und mit SHA256SUMS.txt-Prüfsummen veröffentlicht.',
      },
      q3: {
        question: 'Brauche ich ein Play-Store- oder App-Store-Konto für die mobile Installation?',
        answer:
          'Nein. EZ2Listen lässt sich direkt aus dem Browser als schlanke PWA auf iPhone, iPad, Android und macOS installieren — ohne App-Store-Hürden und ohne Telemetrie.',
      },
    },
  },
  embed: {
    tapToPlay: 'Zum Abspielen tippen',
    playing: 'Läuft',
    zeroAdsBadge: '0 % Werbung',
    lobbySafeBadge: '100 % Lizenzfrei · Lobby-sicher',
    welcomePrefix: 'Willkommen, Gast von',
    welcomeSuffix: '— Genieße kostenloses, werbefreies Reise- & Schlaf-Audio während deines Aufenthalts und auf jeder Reise.',
    unmuteAria: 'Ton einschalten',
    muteAria: 'Stummschalten',
    pauseAudioAria: 'Audio pausieren',
    playAudioAria: 'Audio abspielen',
    presetStationsAria: 'Voreingestellte Sender',
    presets: {
      sleep: {
        label: 'Schlafschutz',
        description: 'Prozedurales Braunes Rauschen, Sanfter Regen und ruhige Klangflächen für ungestörten Schlaf.',
      },
      chill: {
        label: 'Abend-Chill',
        description: 'Werbefreie sanfte Grooves, Downtempo und warme Klangwelten.',
      },
      jazz: {
        label: 'Morgenkaffee-Jazz',
        description: 'Reiner werbefreier Jazz von Radio Swiss Jazz und FIP Jazz.',
      },
      classical: {
        label: 'Klassische Ruhe',
        description: 'Ununterbrochene klassische Musik ganz ohne Werbung und ohne Moderation.',
      },
      'lobby-safe': {
        label: 'Lobby-sicher (100 % Lizenzfrei)',
        description:
          '100 % prozedurale Web Audio API-Klangwelten, sicher für Empfänge und gewerbliche Bereiche.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Vollbild-Musikvisualisierer',
    canvasAria: 'Musikreaktive animierte Visualisierungsfläche',
    liveAudioSync: 'Live-Audio-Sync',
    ambientSync: 'Ambient-Puls',
    pausedStatus: 'Pausiert',
    enterFullscreen: 'Vollbild aktivieren',
    exitFullscreen: 'Vollbild beenden',
    hideHud: 'Zen-Modus (Steuerung ausblenden)',
    showHud: 'Steuerung anzeigen',
    zenHint: 'Maus bewegen oder H drücken, um die Steuerung anzuzeigen',
    closeAria: 'Visualisierer schließen',
    previousStation: 'Vorheriger Sender',
    nextStation: 'Nächster Sender',
    modeGroupAria: 'Visueller Modus des Visualisierers',
    intensityGroupAria: 'Bewegungsintensität des Visualisierers',
    shortcutsHint:
      'F Vollbild · M/Shift+M Modus · 1-9,0 Szene · H Zen · Leertaste Wiedergabe/Pause · Esc Schließen',
    modes: {
      mix: 'Auto-Mix',
      kaleidoscope: 'Kaleidoskop',
      aurora: 'Aurora',
      prism: 'Prisma',
      nebula: 'Nebel',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Wellen',
      vortex: 'Vortex',
      fireflies: 'Glühwürmchen',
      cyberpulse: 'Cyber-EQ',
      lightning: 'Sturm',
      hypercube: 'Hyperwürfel',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Ruhig',
      balanced: 'Ausgewogen',
      vivid: 'Lebendig',
    },
  },
  passportModal: {
    triggerLabel: 'Hörpass',
    triggerAria: 'Hörpass öffnen',
    dialogAria: 'Privater Lokal-Hörpass',
    title: 'Hörpass',
    subtitle: 'Zu 100 % lokal in Ihrem Browser gespeichert — ohne Tracking oder Cloud-Telemetrie.',
    privacyBadge: '100 % Lokal · Kein Tracking',
    closeAria: 'Hörpass schließen',
    adFreeHoursLabel: 'Werbefreie Stunden',
    minutesAndTracksHint: '{minutes} Min. · {tracks} Titel',
    countriesVisitedLabel: 'Besuchte Länder',
    noCountriesYet: 'Hören Sie Weltsender, um Länderstempel zu sammeln',
    dataSavedLabel: 'Gesparte Daten',
    zeroMbMinutesHint: '{minutes} Min. über 0-MB-Audio',
    currentStreakLabel: 'Aktuelle Serie',
    streakDaysValue: '{days} Tage',
    activeDaysHint: '{days} aktive Tage',
    topStationsHeading: 'Top-Sender',
    topStationsEmpty: 'Hören Sie eine Minute lang einen Sender oder eine Klangwelt, um Ihren Hörpass zu füllen.',
    stationMinutesValue: '{minutes} Min.',
    cardPreviewHeading: '1080×1080 Karten-Vorschau',
    cardBrandTitle: 'LISTENING PASSPORT',
    downloadPng: 'PNG-Karte herunterladen',
    shareCard: 'Teilen',
    sharedCopied: 'Hörpass kopiert',
    shareSummaryTemplate:
      'Mein EZ2Listen-Hörpass: {hours}h werbefreies Radio durch {countries} Länder ({mb} MB mit 0-MB-Klangwelten gespart) — https://ez2listen.com',
    resetStats: 'Lokale Statistik zurücksetzen',
    resetConfirmPrompt: 'Alle lokalen Hörpass-Statistiken auf diesem Gerät löschen?',
    confirmReset: 'Zurücksetzen bestätigen',
    cancelReset: 'Abbrechen',
  },
  pomodoro: {
    triggerLabel: 'Fokus',
    triggerAria: 'Fokus-Pomodoro-Timer öffnen',
    activePillAria: 'Pomodoro-Timer aktiv — tippen zum Öffnen',
    dialogAria: 'Fokus-Pomodoro-Audio-Timer',
    title: 'Fokus-Pomodoro-Timer',
    subtitle: 'Werbefreie Fokus-Intervalle mit binauralen 40Hz-Klängen und Offline-Klangschalen.',
    closeAria: 'Fokus-Pomodoro-Timer schließen',
    phaseFocus: 'Fokus',
    phaseShortBreak: 'Kurze Pause',
    phaseLongBreak: 'Lange Pause',
    presetGroupAria: 'Pomodoro-Intervall-Vorlagen',
    presetClassic: 'Klassisch 25/5',
    presetClassicDesc: '25m Fokus · 5m Pause',
    presetDeep: 'Deep Work 50/10',
    presetDeepDesc: '50m Fokus · 10m Pause',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m Fokus · 3m Pause',
    presetCustom: 'Eigene Zeit',
    presetCustomDesc: 'Fokus- und Pausenminuten wählen',
    customFocusLabel: 'Fokus (1–180 Min.)',
    customBreakLabel: 'Pause (1–60 Min.)',
    minutesShort: 'Min.',
    startFocus: 'Fokus starten',
    pauseTimer: 'Pause',
    resumeTimer: 'Fortsetzen',
    resetTimer: 'Zurücksetzen',
    skipPhase: 'Phase überspringen',
    cycleProgressTemplate: 'Zyklus {current} von {total}',
    completedCyclesTemplate: '{count} abgeschlossen',
    automationHeading: 'Intelligente Audio-Automatik',
    autoAmbienceLabel: '40Hz + Regen Fokus-Schicht',
    autoAmbienceHint: 'Mischt 40Hz-Fokus + sanften Regen im Fokusmodus und blendet in der Pause sanft ab.',
    chimeLabel: 'Tibetische Klangschale',
    chimeHint: 'Warmer 2,5-Sekunden-Klangschalenton per Offline-Web-Audio bei Phasenwechseln.',
    seoGuideLinkLabel: 'Pomodoro-Fokus-Radio Leitfaden',
  },
};
