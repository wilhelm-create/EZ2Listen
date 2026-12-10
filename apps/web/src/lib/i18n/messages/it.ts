import type { SiteDictionary } from '../types';

export const IT_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Radio mondiale senza pubblicità e paesaggi sonori per dormire',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Radio mondiale minimalista senza pubblicità, stazioni FLAC lossless e paesaggi sonori offline per il viaggio e il sonno — gratuito per tutti su iOS, Android, macOS e Windows 11.',
    ogTitle: 'EZ2Listen — Radio mondiale senza pubblicità e paesaggi sonori per dormire',
    ogDescription:
      'Radio mondiale minimalista senza pubblicità, stazioni FLAC lossless e paesaggi sonori offline al 100% per il viaggio e il sonno — gratuito e open source.',
    twitterTitle: 'EZ2Listen — Radio mondiale senza pubblicità e paesaggi sonori per dormire',
    twitterDescription:
      'Radio mondiale minimalista senza pubblicità e paesaggi sonori offline per il viaggio e il sonno — gratuito e open source.',
    downloadTitle: 'Scarica e installa EZ2Listen — PWA iOS, Android, macOS e Windows 11 Studio',
    downloadDescription:
      'Installa EZ2Listen in 1 clic come PWA offline su iOS, Android e macOS, oppure scarica Windows 11 Native Studio open source (EZ2Listen.exe) con radio mondiale FLAC, StreamProxy 127.0.0.1, EQ universale a 10 bande, Live DVR da 5 min ed esportazione OBS.',
    privacyTitle: 'Privacy e note legali — EZ2Listen',
    privacyDescription:
      'Informativa sulla privacy, dettagli sull’archiviazione locale prioritaria, integrazione nelle guide digitali EZ2Stay e informazioni legali dell’operatore per EZ2Listen.',
    embedTitle: 'Lettore integrato EZ2Listen',
    embedDescription: 'Lettore integrabile di radio senza pubblicità e paesaggi sonori procedurali privi di diritti.',
  },
  common: {
    switchToLight: 'Passa al tema chiaro',
    switchToDark: 'Passa al tema scuro',
    backToRadio: 'Torna alla Radio',
    navPrivacy: 'Privacy',
    navDownload: 'Scarica',
    languageLabel: 'Lingua',
    selectLanguage: 'Seleziona lingua',
    close: 'Chiudi',
    play: 'Riproduci',
    pause: 'Pausa',
    mute: 'Disattiva audio',
    unmute: 'Riattiva audio',
    stationSingular: 'stazione',
    stationPlural: 'stazioni',
    liveStationSingular: 'stazione in diretta',
    liveStationPlural: 'stazioni in diretta',
    trackSingular: 'brano',
    trackPlural: 'brani',
    matchSingular: 'risultato',
    matchPlural: 'risultati',
    activeBadge: 'Attivo',
  },
  player: {
    sleepOff: 'Timer: Disattivato',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Timer di spegnimento',
    searchPlaceholder: 'Cerca stazioni, generi o artisti...',
    searchAria: 'Cerca stazioni, generi o artisti',
    openEqualizerAria: 'Apri equalizzatore a 10 bande',
    openVisualizerAria: 'Apri visualizzatore musicale a schermo intero',
    openVisualizerLabel: 'Visual',
    openLikedSongsAria: 'Apri brani preferiti',
    accountSignedInAria: 'Account: {email}',
    accountSignedInTitle: 'Sincronizzato con {email}',
    signInAndSync: 'Accedi e sincronizza',
    signInShort: 'Accedi',
    installApp: 'Installa app',
    radioHeading: 'Radio',
    radioSubtitle: 'Stazioni mondiali senza pubblicità e paesaggi sonori offline per il sonno — gratis per tutti.',
    offlineBadge: 'Offline / Modalità Aereo — Paesaggi sonori procedurali attivi',
    stayWelcomePrefix: 'Benvenuto, ospite di',
    stayWelcomeSuffix: '— Goditi audio gratuito e senza pubblicità durante il tuo soggiorno.',
    dismissWelcomeAria: 'Chiudi messaggio di benvenuto',
    dockAria: 'Controlli del lettore audio',
    chooseCategoryPrompt: 'Scegli una categoria da ascoltare',
    connecting: 'Connessione in corso...',
    dockIdleSubtitle: 'Radio mondiale senza pubblicità e paesaggi sonori offline per il sonno',
    nextStation: 'Stazione successiva',
    saveStationToFavorites: 'Salva stazione nei preferiti',
    removeStationFromFavorites: 'Rimuovi stazione dai preferiti',
    likeCurrentTrack: 'Aggiungi il brano ai preferiti',
    shareCurrentTrack: 'Condividi il brano attuale',
    volumeAria: 'Volume',
    eqTitle: 'Equalizzatore a 10 bande',
    eqDspActive: 'DSP a 10 bande attivo sul flusso corrente',
    eqDspSupported: 'Attivo su paesaggi sonori e flussi CORS',
    eqCloseAria: 'Chiudi equalizzatore',
    eqPresetLabel: 'Preset Studio',
    eqBandGainAria: 'Guadagno {hz} Hz',
    eqPresets: {
      flat: 'Flat (Riferimento)',
      'vocal-clarity': 'Chiarezza vocale',
      'warm-bass': 'Bassi caldi',
      'late-night': 'Ascolto notturno',
      'jazz-club': 'Jazz Club',
      'classical-hall': 'Sala classica',
      electronic: 'Elettronica',
      'rock-punch': 'Rock energico',
      'podcast-voice': 'Podcast e voce',
      'audiophile-v': 'Curva V audiofila',
    },
    manualAdSkipReason: 'Salto manuale annuncio',
    commercialBreakReason: 'Pausa pubblicitaria rilevata',
    stationGainLabel: 'Regolazione volume stazione',
    stationGainReset: 'Ripristina',
    stationGainAria: 'Regolazione volume per stazione in decibel',
    stationGainNoStation: 'Seleziona una stazione da regolare',
    crossfadeLabel: 'Dissolvenza incrociata stazioni',
    crossfadeOff: 'Disattivato',
  },
  browser: {
    stationBrowserAria: 'Esplora stazioni',
    radioCategoriesAria: 'Categorie radio',
    radioCategoriesListAria: 'Elenco categorie radio',
    categoriesTablistAria: 'Categorie',
    subtitleFlacLossless: '{brand} · FLAC Lossless',
    subtitleOfflineSoundscape: 'Paesaggio sonoro offline · 0 MB',
    subtitleZeroTalk: '{brand} · 0% Parlato',
    subtitleLiveStream: 'Diretta streaming',
    yourFavoriteStations: 'Le tue stazioni preferite',
    savedCount: '{count} salvate',
    playingNow: 'In riproduzione',
    unpinStationAria: 'Rimuovi {name} dai fissati',
    pinStationAria: 'Fissa {name}',
    removeFromFavoritesTitle: 'Rimuovi dai preferiti',
    saveToFavoritesTitle: 'Salva nei preferiti',
    unpinStationTitle: 'Rimuovi dai fissati',
    pinStationTitle: 'Fissa stazione',
    featuredLive: 'In evidenza dal vivo',
    statusLive: 'In diretta',
    statusListen: 'Ascolta',
    browseByCategory: 'Esplora per categoria',
    loadingLocalStations: 'Caricamento stazioni locali...',
    backToCategories: 'Categorie',
    localRadioFallback: 'Radio locale',
    discoveringLocalStations: 'Ricerca delle stazioni popolari in {country}...',
    popularStationsSummary: '{count} {stationWord} popolari · {source}',
    selectedCountrySource: 'Paese selezionato',
    yourLocationSource: 'La tua posizione',
    discoveringLiveCategory: 'Ricerca stazioni live di {category}...',
    searchResultsTitle: 'Risultati della ricerca',
    searchingGlobalDirectory: 'Ricerca nella directory globale ({count} trovate)...',
    searchingIndicator: 'Ricerca in corso...',
    emptyLocalTitle: 'Nessuna stazione locale in diretta trovata per {country}.',
    emptyLocalHint: 'Prova a selezionare un altro paese sopra o esplora un’altra categoria.',
    emptySearchTitle: 'Nessuna stazione in diretta corrispondente.',
    emptySearchHint: 'Prova un altro nome di stazione, genere o artista, oppure torna a tutte le categorie.',
    browseGenreLabel: 'Esplora genere:',
    bandMatchAria: 'Corrispondenza artista: {name}',
    artistMatchGenre: 'Artista corrispondente · {genre}',
    directArtistRadio: 'Radio diretta dell’artista e stazioni {genre}',
    liveSimilarMusic: 'Stazioni {genre} dal vivo con musica simile',
    browseCategoryButton: 'Esplora {category}',
    stopPreviewAria: 'Ferma anteprima {title}',
    previewTrackAria: 'Anteprima {title}',
    albumsHeading: 'Album',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Apri album {title}',
    moreGenresButton: 'Altri generi',
    moreGenreActivePrefix: 'Altro: {title}',
    moreGenresModalAria: 'Altri generi musicali',
    moreGenresSubtitle: '{count} generi musicali globali · directory radio live',
    closeGenresAria: 'Chiudi generi',
    searchGenresPlaceholder: 'Cerca generi — Tango, Salsa, Blues, 80s...',
    filterGenresAria: 'Filtra generi',
    clearGenreFilterAria: 'Cancella filtro generi',
    genreGroupsAria: 'Gruppi di generi',
    allGroups: 'Tutti',
    noGenreMatches: 'Nessun genere corrispondente',
    noGenreMatchesHint: 'Cerca invece stazioni radio live e artisti in tutto il mondo.',
    searchLiveStationsFor: 'Cerca stazioni live e artisti per',
    moreGenresFooterTip:
      'Cerchi una stazione specifica? Usa la barra di ricerca in alto per scoprire radio live in tutto il mondo.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Groove rilassati, chillhop e ritmi morbidi',
      },
      'sleep-rain': {
        title: 'Sonno e Pioggia',
        subtitle: 'Rumore marrone e rosa, pioggia e calma',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Puro jazz svizzero, FIP e soul',
      },
      'classical-piano': {
        title: 'Classica & Pianoforte',
        subtitle: 'Archi in FLAC, WQXR e neoclassica',
      },
      'travel-flight': {
        title: 'Viaggio e Volo',
        subtitle: 'Cabina aerea offline, ruscello e focus',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP e FIP',
      },
      'electronic-synth': {
        title: 'Elettronica & Synth',
        subtitle: 'FIP Electro, Nightride e NTS',
      },
      'world-pop': {
        title: 'World, Soul & Pop',
        subtitle: 'Ritmi dal mondo, FIP, dublab e Swiss Pop',
      },
      'local-radio': {
        title: 'Radio locali',
        subtitle: 'Stazioni popolari nel tuo paese',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino & Dance',
      'Roots, Soul & Rhythm': 'Roots, Soul & Ritmo',
      'Rock, Metal & Folk': 'Rock, Metal & Folk',
      'Electronic & Club': 'Elettronica & Club',
      'Classical, Stage & Vocal': 'Classica, Palco & Voce',
      'Decades & Global': 'Decenni & Mondo',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Tango argentino, milonga e stazioni di bandoneón',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano e percussioni tropicali',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova di Rio, samba jazz e MPB',
      },
      latin: {
        title: 'Latino & Bachata',
        subtitle: 'Bachata, merengue, cumbia e ritmi latini',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Chitarra spagnola, cante jondo e sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton e club latino',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Blues del Delta, di Chicago, elettrico e acustico',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Motown classico, neo-soul e deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk anni ’70, boogie e groove rari',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'R&B contemporaneo, voci vellutate e R&B anni ’90',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots reggae, dub e sound system giamaicano',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, beat underground e classici rap',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife e ritmi africani',
      },
      'classic-rock': {
        title: 'Classic Rock',
        subtitle: 'Album rock anni ’60–’80 e inni di chitarra',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressive, doom e sinfonico',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Punk classico, post-punk e garage',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw country, bluegrass e Americana',
      },
      folk: {
        title: 'Folk & Acustica',
        subtitle: 'Cantautori, musica acustica e folk tradizionale',
      },
      celtic: {
        title: 'Celtica',
        subtitle: 'Musica tradizionale irlandese, scozzese e bretone',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house e club classico',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit e techno underground berlinese',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressive e uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle e breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone e atmosfere profonde',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: 'Disco anni ’70, Italo disco e Nu-Disco',
      },
      opera: {
        title: 'Opera',
        subtitle: 'Arie liriche, bel canto e canto sinfonico',
      },
      baroque: {
        title: 'Barocca',
        subtitle: 'Bach, Vivaldi, clavicembalo e musica antica',
      },
      soundtracks: {
        title: 'Colonne sonore',
        subtitle: 'Musiche da film, anime e videogiochi',
      },
      chanson: {
        title: 'Chanson & Cabaret',
        subtitle: 'Chanson francese, café acustico e cabaret',
      },
      gospel: {
        title: 'Gospel & Cori',
        subtitle: 'Cori gospel, spiritual e canto sacro',
      },
      '60s': {
        title: 'Classici anni ’60',
        subtitle: 'Rock & roll anni ’60, beat e Motown',
      },
      '70s': {
        title: 'Classici anni ’70',
        subtitle: 'Rock, soul, disco e successi anni ’70',
      },
      '80s': {
        title: 'Hit anni ’80 & Wave',
        subtitle: 'Synth-pop anni ’80, new wave e retro',
      },
      '90s': {
        title: 'Ritorno agli anni ’90',
        subtitle: 'Grunge anni ’90, eurodance e R&B',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Pop coreano, city pop giapponese e J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Indiana',
        subtitle: 'Musica da film hindi, sitar classico e ghazal',
      },
      arabic: {
        title: 'Araba & Orientale',
        subtitle: 'Tarab, oud, rai e melodie mediorientali',
      },
      greek: {
        title: 'Greca & Mediterranea',
        subtitle: 'Laiko, rebetiko e sonorità dell’Egeo',
      },
      meditation: {
        title: 'Meditazione & Yoga',
        subtitle: 'Mindfulness, campane tibetane e suoni zen',
      },
      'flac-lossless': {
        title: 'FLAC Lossless',
        subtitle: 'Flussi audiofili FLAC 16/24-bit senza pubblicità',
      },
      'generative-music': {
        title: 'Musica generativa 0 MB',
        subtitle: 'Pad procedurali infiniti offline, Rhodes e campane',
      },
      balkan: {
        title: 'Balcanica & Folk dell’Est',
        subtitle: 'Ottoni balcanici, radici romene e folk dell’Est Europa',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth e neon retro',
      },
      'deep-focus': {
        title: 'Focus profondo & Coding',
        subtitle: 'Binaurale 40 Hz, droni spaziali e flussi per concentrarsi',
      },
      'cafe-bistro': {
        title: 'Caffetteria & Bistrot',
        subtitle: 'Mormorio accogliente di caffè, fruscio di vinile e lounge acustico',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Deriva Ambient Generativa (Musica 0 MB)',
        description:
          'Pad pentatonici asincroni infiniti e riverberi caldi — zero ripetizioni, 100% sicuro per lobby.',
      },
      'gen-lofi-rhodes': {
        name: 'Lo-Fi Rhodes Generativo (Musica 0 MB)',
        description:
          'Accordi jazz di piano elettrico FM algoritmico, spazzole morbide e caldo fruscio di vinile — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Letto Armonico Spazio Profondo (Musica 0 MB)',
        description:
          'Drone sub-basso minimalista e bagliori armonici cristallini progettati per coding e concentrazione profonda.',
      },
      'gen-singing-bowls': {
        name: 'Campane Tibetane (Musica 0 MB)',
        description:
          'Armoniche modali di campane acustiche in bronzo e rintocchi meditativi per spa, yoga e relax serale.',
      },
      'brown-noise': {
        name: 'Rumore Marrone (Scudo Sonno Ostello)',
        description:
          'Rumore caldo e profondo a bassa frequenza progettato per mascherare i suoni di stanza e corridoio.',
      },
      'soft-rain': {
        name: 'Pioggia Leggera',
        description:
          'Trama delicata di pioggia filtrata con leggere variazioni naturali per riposo e lettura.',
      },
      'ocean-waves': {
        name: 'Onde dell’Oceano',
        description: 'Risacca costiera lenta e ritmica sintetizzata in tempo reale per un rilassamento profondo.',
      },
      'warm-fireplace': {
        name: 'Camino Caldo',
        description: 'Crepitio morbido e stocastico del focolare per un’atmosfera serale accogliente.',
      },
      'binaural-40hz': {
        name: 'Focus Binaurale 40 Hz',
        description:
          'Sottile portante binaurale in banda gamma su soffio d’aria morbido per sessioni di lavoro profondo.',
      },
      'pink-noise': {
        name: 'Rumore Rosa (Equilibrio Hotel & Sonno Leggero)',
        description:
          'Rumore 1/f bilanciato con filtro passa-basso caldo pensato per camere d’hotel e chi ha il sonno leggero.',
      },
      'cabin-flight': {
        name: 'Maschera Cabina Aerea (Focus & Sonno in Volo)',
        description:
          'Filtro uniforme a bassa frequenza che maschera voci, annunci di bordo e turbolenze del volo.',
      },
      'mountain-creek': {
        name: 'Torrente Alpino e Brezza (Chalet & Glamping)',
        description:
          'Flusso d’acqua alpina modulato con una leggera brezza di montagna ideale per chalet e glamping.',
      },
      'rain-on-tent': {
        name: 'Pioggia su Tenda / Tetto in Legno',
        description:
          'Gocce risonanti su tela tesa e tetto in legno per glamping, baite e riposo profondo.',
      },
      'night-train': {
        name: 'Treno Notturno / Vagone Letto',
        description:
          'Dolce rullio dei carrelli e cadenza ritmica dei binari per treni notturni e concentrazione tarda.',
      },
      'distant-thunder': {
        name: 'Temporale Lontano',
        description:
          'Pioggia serale costante accompagnata da tuoni caldi e lontani a bassa frequenza nella valle.',
      },
      'cozy-bistro': {
        name: 'Mormorio di Caffè / Bistrot Accogliente',
        description:
          'Voci calde e indistinte da caffetteria con sottili tintinnii di tazze — ideale per lavorare o sovrapporre alla radio.',
      },
      'summer-crickets': {
        name: 'Grilli Notturni Estivi',
        description: 'Delicati grilli estivi in stereo su un morbido tappeto di brezza alpina.',
      },
      'vinyl-crackle': {
        name: 'Caldo Crepitio di Vinile',
        description:
          'Sottile fruscio analogico da giradischi e calore di nastro — pensato per accompagnare radio Jazz o Classica.',
      },
      'white-noise': {
        name: 'Rumore Bianco (Maschera a Spettro Completo)',
        description:
          'Rumore di mascheramento pulito a spettro completo attenuato sopra i 10 kHz per acufeni e sonno dei neonati.',
      },
      'green-noise': {
        name: 'Rumore Verde (Banda Media Naturale)',
        description:
          'Rumore naturale centrato sui 500 Hz calibrato per focus ADHD, lettura e sonno sereno.',
      },
      'binaural-4hz-sleep': {
        name: 'Onde Theta 4 Hz per il Sonno',
        description:
          'Delicato trascinamento binaurale delta/theta a 4 Hz su aria calda marrone per un sonno profondo e rigenerante.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Scegli il paese per la radio locale',
    modalTitle: 'Paese Radio Locale',
    modalSubtitle: 'Rilevato automaticamente dalla posizione o scegli manualmente qualsiasi paese',
    closeAria: 'Chiudi selettore paese',
    autoDetect: 'Rileva automaticamente la mia posizione',
    autoDetectWithCountry: 'Rileva automaticamente · {flag} {country}',
    searchPlaceholder: 'Cerca paesi — Italia, Germania, Giappone, USA...',
    searchAria: 'Cerca paesi',
    clearFilterAria: 'Cancella filtro paese',
    regionsAria: 'Regioni geografiche',
    allRegions: 'Tutte',
    regions: {
      Europe: 'Europa',
      Americas: 'Americhe',
      'Asia & Pacific': 'Asia e Pacifico',
      'Middle East & Africa': 'Medio Oriente e Africa',
    },
    noCountryMatchesPrefix: 'Nessun paese corrisponde a',
    noCountryMatchesHint:
      'Prova a cercare il nome completo del paese o il codice a 2 lettere (es. IT, DE, JP).',
  },
  likedDrawer: {
    title: 'Brani preferiti',
    savedLocally: '{count} {trackWord} salvati localmente',
    closeAria: 'Chiudi pannello brani preferiti',
    searchPlaceholder: 'Cerca tra i brani preferiti...',
    exportLabel: 'Esporta:',
    emptyTitle: 'Nessun brano preferito ancora',
    noMatchesTitle: 'Nessun brano corrispondente',
    emptyHint: 'Tocca il cuore nella barra del lettore per salvare i brani mentre ascolti.',
    removeSongAria: 'Rimuovi {title}',
    stopPreview: 'Ferma anteprima',
    preview30s: 'Anteprima 30s',
    tabLiked: 'Brani preferiti',
    tabRecent: 'Ascoltati di recente',
    recentSubtitle: '{count} {trackWord} nel diario locale',
    recentSearchPlaceholder: 'Cerca tra i brani recenti...',
    recentEmptyTitle: 'Nessun brano ascoltato di recente',
    recentEmptyHint: 'I brani radio dal vivo appaiono qui automaticamente così puoi salvarli con un tocco.',
    clearHistory: 'Cancella cronologia',
    confirmClear: 'Conferma cancellazione',
    cancelClear: 'Annulla',
    likeSongAria: 'Salva {title} nei preferiti',
    unlikeSongAria: 'Rimuovi {title} dai preferiti',
    justNow: 'Proprio ora',
    minutesAgo: '{minutes}m fa',
    hoursAgo: '{hours}h fa',
    exportCsvAria: 'Scarica CSV',
    exportM3u8Aria: 'Scarica playlist M3U8',
    openInLabel: 'Apri in...',
    openInTrackAria: 'Apri {title} nei servizi di streaming',
    openOnPlatformAria: 'Apri {title} su {platform}',
  },
  shareModal: {
    dialogAria: 'Condividi brano in riproduzione',
    title: 'Condividi scheda in riproduzione',
    closeAria: 'Chiudi finestra condivisione',
    copyPng: 'Copia PNG',
    pngCopied: 'PNG copiato',
    textCopied: 'Testo copiato',
    downloadPng: 'Scarica PNG',
    shareDirectlyVia: 'Condividi direttamente tramite',
  },
  installModal: {
    triggerNative: 'Installa Web / Mobile PWA in 1 clic',
    triggerFallback: 'Installa PWA (iOS · Android · macOS)',
    dialogAria: 'Installa app EZ2Listen',
    title: 'Installa l’app EZ2Listen',
    subtitle: 'PWA gratuita · Funziona offline in volo',
    closeAria: 'Chiudi finestra installazione',
    description:
      'Aggiungi EZ2Listen alla schermata Home o al Desktop per l’avvio istantaneo a schermo intero, i controlli nella schermata di blocco e paesaggi sonori 100% offline per Modalità Aereo e sonno.',
    installedBanner: 'EZ2Listen è stato installato! Ora puoi avviarlo dalla schermata Home.',
    oneTapTitle: 'Installazione diretta in 1 tocco pronta',
    oneTapDesc:
      'Supportato su Chrome, Edge, Brave e Android. Si installa pulitamente senza passare dagli app store.',
    openingPrompt: 'Apertura richiesta di installazione...',
    installNow: 'Installa app ora',
    iosTitle: 'iPhone e iPad (Safari — 2 rapidi passaggi)',
    iosStep1Prefix: 'Tocca il pulsante',
    iosStep1Share: 'Condividi',
    iosStep1Suffix: 'nella barra degli strumenti di Safari.',
    iosStep2Prefix: 'Scorri e tocca',
    iosStep2AddToHome: 'Aggiungi alla schermata Home',
    iosStep2Middle: ', poi tocca',
    iosStep2Add: 'Aggiungi',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge e Brave',
    otherBrowsersDescPrefix: 'Apri il menu del browser (',
    otherBrowsersDescMiddle1: 'o l’icona nella barra degli indirizzi) e seleziona',
    otherBrowsersInstallApp: 'Installa app',
    otherBrowsersDescOr: 'oppure',
    otherBrowsersAddToHome: 'Aggiungi alla schermata Home',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 paesaggi sonori offline inclusi',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Account e sincronizzazione Google Drive',
    title: 'Sincronizzazione personale',
    subtitle: 'Dati app Google Drive · Zero database sul server',
    closeAria: 'Chiudi finestra account',
    dismissAuthNoticeAria: 'Chiudi avviso autenticazione',
    favoriteStationsLabel: 'Stazioni preferite',
    likedSongsLabel: 'Brani preferiti',
    checkingSession: 'Verifica sessione Google...',
    statusSyncing: 'Sincronizzazione',
    statusOffline: 'Offline',
    statusError: 'Errore',
    statusSynced: 'Sincronizzato',
    statusSyncedAt: 'Sincronizzato {time}',
    syncNow: 'Sincronizza ora',
    signOut: 'Disconnetti',
    signingOut: 'Disconnessione...',
    signedOutHeading: 'Sincronizza i preferiti su tutti i tuoi dispositivi gratuitamente',
    signedOutBodyPrefix:
      'Le tue stazioni radio fissate, i brani preferiti e le impostazioni dell’equalizzatore sono salvati nella cartella privata nascosta',
    signedOutBodySuffix:
      ' del tuo Google Drive personale. EZ2Listen non può vedere alcun altro file di Drive e non conserva alcun dato utente sui propri server.',
    continueWithGoogle: 'Continua con Google',
    notConfiguredBanner:
      'L’accesso con Google non è ancora configurato su questo server. I tuoi preferiti restano salvati localmente in questo browser e puoi trasferirli in qualsiasi momento tramite il backup JSON qui sotto.',
    localBackupTitle: 'File di backup locale',
    exportBackup: 'Esporta backup (.json)',
    importBackup: 'Importa backup (.json)',
    importBackupInputAria: 'Importa file di backup JSON',
    backupMergedOk: 'Backup unito correttamente alle tue stazioni e ai brani preferiti.',
    backupImportFallbackError: 'Impossibile importare il file di backup.',
    backupReadError: 'Impossibile leggere il file selezionato.',
    authErrors: {
      not_configured:
        'L’accesso con Google non è ancora configurato su questo server. Puoi continuare a usare i preferiti locali e il backup JSON.',
      cancelled: 'L’accesso con Google è stato annullato.',
      invalid_state: 'La verifica dell’accesso è scaduta. Riprova ad accedere.',
      oauth_failed: 'Impossibile completare l’accesso con Google. Riprova.',
      default: 'Accesso con Google non riuscito. Riprova.',
    },
    syncErrors: {
      sessionExpired: 'La tua sessione Google è scaduta. Accedi nuovamente.',
      unableToSync: 'Impossibile sincronizzare con Google Drive in questo momento. Le modifiche locali restano al sicuro.',
      cloudSaveFailed: 'Salvataggio sul cloud non riuscito. Nuovo tentativo automatico.',
      invalidJson: 'Il file selezionato non è un JSON valido.',
      invalidFormat: 'Il file non corrisponde al formato di backup EZ2Listen.',
      importedLocalUploadFailed: 'Importato localmente, ma il caricamento su Google Drive non è riuscito.',
    },
  },
  footer: {
    sectionAria: 'Informazioni su EZ2Listen ed EZ2Stay',
    builtAndSponsoredBy: 'Creato e sponsorizzato da',
    ez2stayTagline:
      '— piattaforma gratuita per strutture e ospiti dedicata a ostelli, appartamenti, baite, hotel, glamping e soggiorni in tutto il mondo.',
    hostCta:
      'Gestisci una struttura ricettiva? Offri ai tuoi ospiti audio gratuito senza pubblicità e una guida digitale intelligente →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Canali social ufficiali di EZ2Listen',
    analyticsPreferences: 'Preferenze di analisi',
    footerNavAria: 'Navigazione piè di pagina',
    navRadio: 'Radio',
    navInstall: 'Installa',
    navPrivacy: 'Privacy e note legali',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA & WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Ascolta ovunque — Gratuito e Open Source',
    heroDescPart1:
      'Installa EZ2Listen in 1 clic su iOS, Android o macOS per paesaggi sonori di viaggio offline in Modalità Aereo e controlli sulla schermata di blocco — oppure esegui',
    heroDescPart2: 'su Windows 11 con',
    heroDescPart3:
      'StreamProxy locale, EQ universale a 10 bande, Live DVR da 5 minuti e registrazione pre-roll da 30 secondi.',
    downloadWinCta: 'Scarica EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Apri Web Radio',
    platformsAria: 'Piattaforme Mobile e Web PWA',
    iosBadge: 'iOS e iPadOS',
    iosTitle: 'PWA per iPhone e iPad',
    iosDescPrefix: 'Apri',
    iosDescInSafari: 'in Safari, tocca',
    iosDescShare: 'Condividi',
    iosDescAddToHome: 'Aggiungi alla schermata Home',
    iosDescSuffix:
      '. Include modalità autonoma a schermo intero, controlli MediaSession sulla schermata di blocco e 8 paesaggi sonori offline in Modalità Aereo.',
    androidBadge: 'Android 1-Tap',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Installa con un solo tocco tramite',
    androidDescInstallApp: 'Installa app',
    androidDescSuffix:
      '— nessun account Play Store necessario. Mantiene i paesaggi sonori procedurali per il sonno e il volo nella cache locale per voli senza consumo dati.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'App Web per macOS e Desktop',
    desktopWebDesc:
      'Esegui direttamente in qualsiasi browser moderno o installa come finestra PWA agganciabile su macOS (Safari, Chrome, Arc, Brave, Edge) con streaming FLAC lossless ed EQ a 10 bande sui paesaggi sonori.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Nessun account cloud richiesto. Tutte le impostazioni, i brani preferiti, i flussi personalizzati e le registrazioni DVR restano al 100% locali sul tuo PC.',
    verifySha256: 'Verifica SHA256SUMS.txt',
    installerTitle: 'Programma di installazione Windows (NSIS Setup)',
    installerBadge: 'Consigliato',
    installerDesc:
      'Installer standard per Windows 11 x64 con collegamento nel menu Start, integrazione nell’area di notifica e avvio automatico facoltativo.',
    installerCta: 'Scarica Installer (.exe)',
    portableTitle: 'Eseguibile portatile',
    portableBadge: 'Zero installazione',
    portableDesc:
      'Un singolo eseguibile autonomo che si avvia direttamente da qualsiasi cartella o chiavetta USB senza modificare i file di sistema.',
    portableCta: 'Scarica Portable (.exe)',
    ossAria: 'Verificabilità Open Source',
    ossBadge: 'APACHE-2.0 · ZERO TELEMETRIA',
    ossTitle: '100% Open Source su GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Non fidarti di binari desktop opachi. Ogni riga della Web PWA, dei provider principali senza pubblicità, dei paesaggi sonori procedurali Web Audio e dello studio Electron per Windows 11 è pubblica, verificabile e compilata con workflow riproducibili su GitHub Actions e checksum',
    ossDescSuffix: 'pubblicati.',
    ossCta: 'Ispeziona il codice su GitHub',
    featuresAria: 'Funzionalità di Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Interfaccia Mica Windows 11 e Mini-Lettore',
        description:
          'Estetica desktop traslucida nativa senza bordi con tinta dinamica dall’album, Mini-Lettore sempre in primo piano e avvio istantaneo.',
        badge: 'Nativo Win11',
      },
      streamProxy: {
        title: 'StreamProxy locale su 127.0.0.1',
        description:
          'I flussi passano attraverso un proxy di loopback strettamente locale sul tuo PC, sbloccando il DSP Web Audio senza limiti CORS e il demuxing accurato dei metadati ICY.',
        badge: 'Solo Loopback',
      },
      hiResFlac: {
        title: 'FLAC Hi-Res e Directory Mondiale senza pubblicità',
        description:
          'Flussi lossless FLAC e AAC da Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, oltre a Radio Browser e URL personalizzati.',
        badge: 'FLAC Lossless',
      },
      parametricEq: {
        title: 'Equalizzatore parametrico universale a 10 bande',
        description:
          'Equalizzatore BiquadFilter completo da 32 Hz a 16 kHz con preset da studio e Smart Loudness su ogni flusso, inclusi Icecast e HLS.',
        badge: 'DSP 10 bande',
      },
      liveDvr: {
        title: 'Riavvolgimento Live DVR da 5 minuti',
        description:
          'Il buffer circolare locale continuo ti consente di tornare indietro fino a 5 minuti su qualsiasi stazione live senza perdere una nota.',
        badge: 'Buffer 300s',
      },
      clipRecorder: {
        title: 'Registratore clip pre-roll da 30 secondi',
        description:
          'Senti un gran brano? Premi Registra ed EZ2Listen salva gli ultimi 30 secondi dal buffer DVR direttamente nella cartella Musica/EZ2Listen Recordings.',
        badge: 'Pre-Roll 30s',
      },
      systemTray: {
        title: 'Area di notifica e scorciatoie globali Ctrl+Alt+L',
        description:
          'Riduci a icona nell’area di notifica per ascoltare tutto il giorno. Premi Ctrl+Alt+L da qualsiasi gioco o app per aggiungere ai preferiti il brano corrente con una notifica Windows discreta.',
        badge: 'Tasti globali',
      },
      obsExport: {
        title: 'Esportazione now-playing.txt per OBS Studio',
        description:
          'Scrive automaticamente il titolo e l’artista in riproduzione in un file locale now-playing.txt per gli overlay di Twitch, YouTube e Discord.',
        badge: 'Pronto per Creator',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Questa traduzione in italiano è fornita a scopo informativo. In caso di discrepanze o divergenze interpretative, fa fede ed è giuridicamente vincolante esclusivamente la versione originale in lingua inglese dell’Informativa sulla privacy e delle Informazioni sull’operatore.',
    badge: 'ARCHITETTURA PRIVACY-FIRST',
    heading: 'Informativa sulla privacy e informazioni sull’operatore',
    storageHeading: 'Archiviazione locale prioritaria e sincronizzazione Google Drive facoltativa',
    storageP1Part1:
      'EZ2Listen non richiede alcun account utente e funziona con zero tracker pubblicitari di terze parti. Per impostazione predefinita, i brani preferiti, le stazioni fissate, il livello del volume e le preferenze dell’equalizzatore sono memorizzati esclusivamente nel',
    storageP1Part2: '(o localmente su disco nell’applicazione desktop per Windows 11).',
    storageP2Part1:
      'Se scegli facoltativamente di accedere con Google per sincronizzare i preferiti tra più dispositivi, EZ2Listen richiede solo il tuo profilo di base (',
    storageP2Part2: ') e la cartella nascosta privata dell’app su Google Drive (',
    storageP2Part3: ') per archiviare un singolo file',
    storageP2Part4:
      'all’interno del tuo Google Drive. EZ2Listen non può accedere a nessun altro file del tuo Google Drive, non memorizza profili utente né preferiti in alcun database server e protegge la tua sessione OAuth in un cookie',
    storageP2Part5: 'cifrato.',
    storageP3:
      'Quando riproduci un flusso radio di terze parti, il browser si connette direttamente al server di streaming HTTPS ufficiale dell’emittente. I paesaggi sonori procedurali per il viaggio e il sonno (Rumore Marrone, Rumore Rosa, Maschera Cabina Aerea, Torrente Alpino e Brezza, Pioggia Leggera, Onde dell’Oceano, Camino Caldo, Focus Binaurale 40 Hz) sono sintetizzati al 100% localmente nel browser tramite la Web Audio API, senza alcuna richiesta di rete esterna.',
    hospitalityHeading: 'Ospitalità e integrazione nelle guide digitali ez2stay.com',
    hospitalityP1Part1: 'La route del lettore',
    hospitalityP1Part2:
      'può essere integrata all’interno delle guide digitali per gli ospiti delle strutture ricettive, incluse le proprietà che utilizzano',
    hospitalityP1Part3:
      '. La piattaforma principale è gratuita senza carta di credito e i lettori integrati non avviano mai l’audio automaticamente senza un clic esplicito dell’ospite. Nessun dato personale dell’ospite viene condiviso tra la guida integrata ed EZ2Listen.',
    streamsHeading: 'Flussi pubblici di terze parti e segnalazioni',
    streamsP1Part1:
      'EZ2Listen agisce esclusivamente come lettore tecnico e indice: i browser si connettono direttamente ai flussi pubblici ufficiali di origine senza alcun re-hosting o proxying audio sui nostri server. Le integrazioni commerciali per lobby (',
    streamsP1Part2:
      ') riproducono esclusivamente paesaggi sonori procedurali generati nel browser. Qualsiasi titolare dei diritti o gestore di stazione che desideri rimuovere un collegamento pubblico indicizzato può contattare',
    streamsP1Part3: '.',
    operatorHeading: 'Identificazione legale dell’operatore',
    legalEntityLabel: 'Entità giuridica',
    taxIdLabel: 'Codice fiscale (CUI)',
    tradeRegisterLabel: 'Registro delle imprese (Reg. Com.)',
    contactEmailLabel: 'Email di contatto',
    analyticsHeading: 'Analisi facoltativa orientata alla privacy (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen opera con zero tracker pubblicitari, zero personalizzazione degli annunci e zero registrazione degli indirizzi IP degli ascoltatori o dei flussi audio ascoltati. Se la misurazione GA4 è configurata per questa distribuzione, l’archiviazione analitica rimane rigorosamente negata per impostazione predefinita fino al tuo consenso esplicito.',
    analyticsP2:
      'Quando acconsenti, vengono misurati solo segnali aggregati anonimi (come le categorie di stazioni o le riproduzioni di paesaggi sonori offline, i prompt di installazione PWA e i collegamenti in uscita) con anonimizzazione IP attiva e Google Signals disabilitato. Puoi revocare o modificare la tua scelta in qualsiasi momento.',
    analyticsManageCta: 'Gestisci preferenze di analisi',
  },
  consent: {
    bannerAria: 'Preferenze di privacy e analisi',
    title: 'Analisi rispettosa della privacy',
    description:
      'EZ2Listen funziona senza pubblicità e senza tracciamento pubblicitario. Vuoi consentire metriche aggregate anonime per aiutarci a capire quali funzioni radio e paesaggi sonori sono più utili?',
    accept: 'Consenti analisi',
    decline: 'Mantieni negato',
    privacyLinkLabel: 'Informativa sulla privacy',
    closeAria: 'Chiudi preferenze di analisi',
    statusGranted: 'Scelta attuale: Analisi anonime consentite',
    statusDenied: 'Scelta attuale: Analisi negate',
  },
  aeo: {
    homeSectionAria: 'Informazioni su EZ2Listen e domande frequenti',
    homeBadge: 'INFORMAZIONI E FAQ',
    homeTitle: 'Cos’è EZ2Listen?',
    homeSummary:
      'EZ2Listen è un lettore radio mondiale gratuito e open source (Apache-2.0) senza pubblicità e un’app di paesaggi sonori offline per il sonno sviluppata da ECHIPA DE TOCILARI S.R.L. e sponsorizzata da EZ2Stay. Ascolta stazioni FLAC lossless o sintetizza localmente nel browser 8 paesaggi sonori procedurali da 0 MB su iOS, Android, macOS e Windows 11.',
    homeFaqs: {
      q1: {
        question: 'EZ2Listen è davvero gratuito al 100% e senza pubblicità?',
        answer:
          'Sì. EZ2Listen è completamente gratuito senza carta di credito, senza abbonamenti e senza annunci audio o banner inseriti. È open source con licenza Apache-2.0 e sponsorizzato da EZ2Stay.',
      },
      q2: {
        question: 'Come funzionano i paesaggi sonori offline da 0 MB per la Modalità Aereo?',
        answer:
          'Tutti gli 8 paesaggi sonori per il viaggio e il sonno — Rumore Marrone, Rumore Rosa, Maschera Cabina Aerea, Torrente Alpino e Brezza, Pioggia Leggera, Onde dell’Oceano, Camino Caldo e Focus Binaurale 40 Hz — vengono sintetizzati in tempo reale sul tuo dispositivo tramite la Web Audio API, senza richiedere alcun download audio e funzionando offline in Modalità Aereo.',
      },
      q3: {
        question: 'Quali stazioni radio mondiali FLAC lossless e senza pubblicità sono incluse?',
        answer:
          'EZ2Listen seleziona flussi pubblici FLAC lossless e senza pubblicità tra cui Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS e Nightride, oltre alle stazioni locali per paese.',
      },
      q4: {
        question: 'Posso installare EZ2Listen su iPhone, iPad, Android o macOS?',
        answer:
          'Sì. EZ2Listen è una Progressive Web App (PWA) installabile. Su iPhone o iPad, apri ez2listen.com in Safari e tocca Condividi poi Aggiungi alla schermata Home. Su Android, Chrome, Edge o macOS, tocca Installa app per ottenere un lettore autonomo a schermo intero con controlli nella schermata di blocco.',
      },
      q5: {
        question: 'EZ2Listen include un timer di spegnimento e un equalizzatore?',
        answer:
          'Sì. Hai a disposizione un equalizzatore parametrico integrato a 10 bande (da 32 Hz a 16 kHz) con 10 preset da studio e un timer di spegnimento (da 15 a 90 minuti) che sfuma dolcemente l’audio prima di interrompere la riproduzione.',
      },
      q6: {
        question: 'Ostelli, hotel e appartamenti possono integrare EZ2Listen per gli ospiti?',
        answer:
          'Sì. Le strutture ricettive possono integrare il lettore /embed nelle guide digitali per gli ospiti, inclusa una modalità 100% priva di diritti sicura per le lobby (preset=lobby-safe) con paesaggi sonori procedurali e zero riproduzione automatica.',
      },
    },
    downloadSectionAria: 'FAQ su installazione EZ2Listen e Desktop Studio',
    downloadBadge: 'GUIDA ALL’INSTALLAZIONE E FAQ',
    downloadTitle: 'Scegliere tra la Web PWA e Windows 11 Native Studio',
    downloadSummary:
      'Usa la PWA in 1 clic su iOS, Android, macOS e Linux per ascolto istantaneo dal browser e paesaggi sonori offline in Modalità Aereo, oppure installa EZ2Listen.exe su Windows 11 per DSP StreamProxy locale su 127.0.0.1, riavvolgimento Live DVR da 5 minuti ed esportazione verso OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Quali funzioni extra include Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio aggiunge interfaccia in vetro Mica, Mini-Lettore sempre in primo piano, un proxy locale di loopback 127.0.0.1 StreamProxy per EQ a 10 bande senza limiti CORS su qualsiasi flusso, riavvolgimento Live DVR da 5 minuti, registrazione clip pre-roll di 30 secondi, scorciatoie globali Ctrl+Alt+L ed esportazione now-playing.txt per OBS.',
      },
      q2: {
        question: 'Come posso verificare che EZ2Listen.exe sia sicuro e autentico?',
        answer:
          'Ogni programma di installazione NSIS per Windows 11 ed eseguibile Portable è compilato in modo trasparente tramite workflow riproducibili di GitHub Actions dal repository pubblico Apache-2.0 wilhelm-create/EZ2Listen e pubblicato con i checksum SHA256SUMS.txt.',
      },
      q3: {
        question: 'Serve un account su un app store per installare EZ2Listen su mobile?',
        answer:
          'No. EZ2Listen si installa direttamente dal browser come leggera PWA su iPhone, iPad, Android e macOS senza passaggi da app store e con zero telemetria.',
      },
    },
  },
  embed: {
    tapToPlay: 'Tocca per ascoltare',
    playing: 'In riproduzione',
    zeroAdsBadge: '0% Pubblicità',
    lobbySafeBadge: '100% Senza Diritti Lobby Safe',
    welcomePrefix: 'Benvenuto, ospite di',
    welcomeSuffix: '— Goditi audio gratuito e senza pubblicità per il viaggio e il sonno durante il soggiorno e in ogni spostamento.',
    unmuteAria: 'Riattiva audio',
    muteAria: 'Disattiva audio',
    pauseAudioAria: 'Metti in pausa l’audio',
    playAudioAria: 'Riproduci audio',
    presetStationsAria: 'Stazioni preimpostate',
    presets: {
      sleep: {
        label: 'Scudo Sonno Ostello',
        description: 'Rumore Marrone procedurale, Pioggia Leggera e droni ambientali per un sonno ininterrotto.',
      },
      chill: {
        label: 'Relax Serale',
        description: 'Groove morbidi senza pubblicità, downtempo e paesaggi sonori caldi.',
      },
      jazz: {
        label: 'Jazz del Mattino',
        description: 'Puro jazz senza pubblicità da Radio Swiss Jazz e FIP Jazz.',
      },
      classical: {
        label: 'Calma Classica',
        description: 'Musica classica senza interruzioni, con zero pubblicità e zero parlato.',
      },
      'lobby-safe': {
        label: 'Lobby Safe (100% Privo di Diritti)',
        description:
          'Paesaggi sonori procedurali al 100% via Web Audio sicuri per reception e spazi commerciali.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Visualizzatore musicale a schermo intero',
    canvasAria: 'Tela animata reattiva alla musica',
    liveAudioSync: 'Sincronia audio live',
    ambientSync: 'Impulso ambientale',
    pausedStatus: 'In pausa',
    enterFullscreen: 'Schermo intero',
    exitFullscreen: 'Esci da schermo intero',
    hideHud: 'Modalità Zen (nascondi controlli)',
    showHud: 'Mostra controlli',
    zenHint: 'Muovi il puntatore o premi H per mostrare i controlli',
    closeAria: 'Chiudi visualizzatore',
    previousStation: 'Stazione precedente',
    nextStation: 'Stazione successiva',
    modeGroupAria: 'Modalità visiva del visualizzatore',
    intensityGroupAria: 'Intensità movimento del visualizzatore',
    shortcutsHint:
      'F Schermo intero · M/Shift+M Modalità · 1-9,0 Scena · H Zen · Spazio Riproduci/Pausa · Esc Chiudi',
    modes: {
      mix: 'Mix Automatico',
      kaleidoscope: 'Caleidoscopio',
      aurora: 'Aurora',
      prism: 'Prisma',
      nebula: 'Nebulosa',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Onde',
      vortex: 'Vortice',
      fireflies: 'Lucciole',
      cyberpulse: 'Cyber EQ',
      lightning: 'Tempesta',
      hypercube: 'Ipercubo',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Calmo',
      balanced: 'Bilanciato',
      vivid: 'Vivido',
    },
  },
  passportModal: {
    triggerLabel: 'Passaporto',
    triggerAria: 'Apri Passaporto di Ascolto',
    dialogAria: 'Passaporto di Ascolto Privato',
    title: 'Passaporto di Ascolto',
    subtitle: 'Salvato al 100% localmente nel tuo browser con zero tracciamento e zero telemetria cloud.',
    privacyBadge: '100% Locale · Zero Tracciamento',
    closeAria: 'Chiudi Passaporto di Ascolto',
    adFreeHoursLabel: 'Ore Senza Pubblicità',
    minutesAndTracksHint: '{minutes} min · {tracks} brani',
    countriesVisitedLabel: 'Paesi Visitati',
    noCountriesYet: 'Ascolta stazioni dal mondo per collezionare paesi',
    dataSavedLabel: 'Dati Risparmiati',
    zeroMbMinutesHint: '{minutes} min tramite audio 0-MB',
    currentStreakLabel: 'Serie Attuale',
    streakDaysValue: '{days} giorni',
    activeDaysHint: '{days} giorni attivi',
    topStationsHeading: 'Stazioni Principali',
    topStationsEmpty: 'Ascolta per un minuto qualsiasi stazione o paesaggio sonoro per iniziare il passaporto.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Anteprima Scheda 1080×1080',
    cardBrandTitle: 'PASSAPORTO DI ASCOLTO',
    downloadPng: 'Scarica Scheda PNG',
    shareCard: 'Condividi',
    sharedCopied: 'Riepilogo del passaporto copiato',
    shareSummaryTemplate:
      'Il mio Passaporto EZ2Listen: {hours}h di radio senza pubblicità in {countries} paesi ({mb} MB risparmiati con audio 0-MB) — https://ez2listen.com',
    resetStats: 'Azzera Statistiche Locali',
    resetConfirmPrompt: 'Cancellare tutte le statistiche locali del passaporto su questo dispositivo?',
    confirmReset: 'Conferma Azzeramento',
    cancelReset: 'Annulla',
  },
  pomodoro: {
    triggerLabel: 'Focus',
    triggerAria: 'Apri Timer Pomodoro Focus',
    activePillAria: 'Timer Pomodoro attivo — tocca per aprire i controlli',
    dialogAria: 'Timer Audio Pomodoro Focus',
    title: 'Timer Pomodoro Focus',
    subtitle: 'Intervalli di concentrazione senza pubblicità con onde binaurali 40Hz e campane tibetane offline.',
    closeAria: 'Chiudi Timer Pomodoro Focus',
    phaseFocus: 'Concentrazione',
    phaseShortBreak: 'Pausa Breve',
    phaseLongBreak: 'Pausa Lunga',
    presetGroupAria: 'Preimpostazioni intervallo Pomodoro',
    presetClassic: 'Classico 25/5',
    presetClassicDesc: '25m focus · 5m pausa',
    presetDeep: 'Lavoro Profondo 50/10',
    presetDeepDesc: '50m focus · 10m pausa',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m focus · 3m pausa',
    presetCustom: 'Personalizzato',
    presetCustomDesc: 'Imposta minuti di focus e pausa',
    customFocusLabel: 'Focus (1–180 min)',
    customBreakLabel: 'Pausa (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Avvia Focus',
    pauseTimer: 'Pausa',
    resumeTimer: 'Riprendi',
    resetTimer: 'Reimposta',
    skipPhase: 'Salta Fase',
    cycleProgressTemplate: 'Ciclo {current} di {total}',
    completedCyclesTemplate: '{count} completati',
    automationHeading: 'Automazione Audio Intelligente',
    autoAmbienceLabel: 'Livello Focus 40Hz + Pioggia',
    autoAmbienceHint: 'Attiva 40Hz Binaurale + Pioggia Leggera durante il focus e attenua in pausa.',
    chimeLabel: 'Campana Tibetana',
    chimeHint: 'Suono caldo di campana tibetana da 2,5 s generato offline al cambio di fase.',
    seoGuideLinkLabel: 'Guida Radio Pomodoro Focus',
  },
};
