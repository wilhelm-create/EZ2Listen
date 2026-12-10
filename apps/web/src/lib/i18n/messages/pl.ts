import type { SiteDictionary } from '../types';

export const PL_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Radio światowe bez reklam i dźwięki do snu',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Minimalistyczne radio światowe bez reklam, bezstratne stacje FLAC oraz działające offline pejzaże dźwiękowe do podróży i snu — całkowicie za darmo na iOS, Android, macOS i Windows 11.',
    ogTitle: 'EZ2Listen — Radio światowe bez reklam i dźwięki do snu',
    ogDescription:
      'Minimalistyczne radio światowe bez reklam, bezstratne stacje FLAC i w 100% offline pejzaże dźwiękowe do snu i podróży — darmowe i open source.',
    twitterTitle: 'EZ2Listen — Radio światowe bez reklam i dźwięki do snu',
    twitterDescription:
      'Minimalistyczne radio światowe bez reklam i działające offline pejzaże dźwiękowe do snu i podróży — darmowe i open source.',
    downloadTitle: 'Pobierz i zainstaluj EZ2Listen — PWA iOS, Android, macOS i Windows 11 Studio',
    downloadDescription:
      'Zainstaluj EZ2Listen jednym kliknięciem jako aplikację PWA offline na iOS, Android i macOS lub pobierz open-source Windows 11 Native Studio (EZ2Listen.exe) ze światowym radiem FLAC, lokalnym 127.0.0.1 StreamProxy, uniwersalnym 10-pasmowym korektorem EQ, 5-minutowym Live DVR i eksportem OBS.',
    privacyTitle: 'Prywatność i informacje prawne — EZ2Listen',
    privacyDescription:
      'Polityka prywatności, szczegóły przechowywania lokalnego, integracja odtwarzacza w przewodnikach EZ2Stay oraz dane prawne operatora EZ2Listen.',
    embedTitle: 'Odtwarzacz wbudowany EZ2Listen',
    embedDescription:
      'Osadzalny odtwarzacz radia bez reklam i proceduralnych, wolnych od tantiem pejzaży dźwiękowych.',
  },
  common: {
    switchToLight: 'Przełącz na tryb jasny',
    switchToDark: 'Przełącz na tryb ciemny',
    backToRadio: 'Wróć do radia',
    navPrivacy: 'Prywatność',
    navDownload: 'Pobierz',
    languageLabel: 'Język',
    selectLanguage: 'Wybierz język',
    close: 'Zamknij',
    play: 'Odtwórz',
    pause: 'Wstrzymaj',
    mute: 'Wycisz',
    unmute: 'Wyłącz wyciszenie',
    stationSingular: 'stacja',
    stationPlural: 'stacji',
    liveStationSingular: 'stacja na żywo',
    liveStationPlural: 'stacji na żywo',
    trackSingular: 'utwór',
    trackPlural: 'utworów',
    matchSingular: 'wynik',
    matchPlural: 'wyników',
    activeBadge: 'Aktywne',
  },
  player: {
    sleepOff: 'Wyłącznik: Wył.',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Wyłącznik czasowy',
    searchPlaceholder: 'Szukaj stacji, gatunków lub zespołów...',
    searchAria: 'Szukaj stacji, gatunków lub zespołów',
    openEqualizerAria: 'Otwórz 10-pasmowy korektor',
    openVisualizerAria: 'Otwórz pełnoekranowy wizualizator muzyki',
    openVisualizerLabel: 'Wizualizacje',
    openLikedSongsAria: 'Otwórz polubione utwory',
    accountSignedInAria: 'Konto: {email}',
    accountSignedInTitle: 'Zsynchronizowano z {email}',
    signInAndSync: 'Zaloguj i synchronizuj',
    signInShort: 'Zaloguj się',
    installApp: 'Zainstaluj',
    radioHeading: 'Radio',
    radioSubtitle: 'Światowe stacje bez reklam i dźwięki do snu offline — za darmo dla każdego.',
    offlineBadge: 'Tryb offline / samolotowy — aktywne pejzaże proceduralne',
    stayWelcomePrefix: 'Witamy, gościu obiektu',
    stayWelcomeSuffix: '— Korzystaj z darmowego audio bez reklam podczas całego pobytu.',
    dismissWelcomeAria: 'Zamknij powitanie',
    dockAria: 'Sterowanie odtwarzaczem audio',
    chooseCategoryPrompt: 'Wybierz kategorię do słuchania',
    connecting: 'Łączenie...',
    dockIdleSubtitle: 'Radio światowe bez reklam i dźwięki do snu offline',
    nextStation: 'Następna stacja',
    saveStationToFavorites: 'Zapisz stację w ulubionych',
    removeStationFromFavorites: 'Usuń stację z ulubionych',
    likeCurrentTrack: 'Polub bieżący utwór',
    shareCurrentTrack: 'Udostępnij bieżący utwór',
    volumeAria: 'Głośność',
    eqTitle: 'Korektor 10-pasmowy',
    eqDspActive: '10-pasmowe DSP aktywne dla bieżącego strumienia',
    eqDspSupported: 'Aktywne dla pejzaży dźwiękowych i strumieni CORS',
    eqCloseAria: 'Zamknij korektor',
    eqPresetLabel: 'Preset studyjny',
    eqBandGainAria: 'Wzmocnienie {hz} Hz',
    eqPresets: {
      flat: 'Płaski (Referencyjny)',
      'vocal-clarity': 'Czysty wokal',
      'warm-bass': 'Ciepły bas',
      'late-night': 'Nocny odsłuch',
      'jazz-club': 'Klub jazzowy',
      'classical-hall': 'Sala koncertowa',
      electronic: 'Elektronika',
      'rock-punch': 'Rockowe uderzenie',
      'podcast-voice': 'Podcast i mowa',
      'audiophile-v': 'Audiofilskie V',
    },
    manualAdSkipReason: 'Ręczne pominięcie reklamy',
    commercialBreakReason: 'Wykryto blok reklamowy',
    stationGainLabel: 'Korekta głośności stacji',
    stationGainReset: 'Resetuj',
    stationGainAria: 'Korekta głośności stacji w decybelach',
    stationGainNoStation: 'Wybierz stację do korekty',
    crossfadeLabel: 'Płynne przejście stacji',
    crossfadeOff: 'Wył.',
  },
  browser: {
    stationBrowserAria: 'Przeglądarka stacji',
    radioCategoriesAria: 'Kategorie radiowe',
    radioCategoriesListAria: 'Lista kategorii radiowych',
    categoriesTablistAria: 'Kategorie',
    subtitleFlacLossless: '{brand} · FLAC bezstratny',
    subtitleOfflineSoundscape: 'Pejzaż offline · 0 MB',
    subtitleZeroTalk: '{brand} · 0% mowy',
    subtitleLiveStream: 'Transmisja na żywo',
    yourFavoriteStations: 'Twoje ulubione stacje',
    savedCount: 'Zapisano: {count}',
    playingNow: 'Teraz gra',
    unpinStationAria: 'Odepnij {name}',
    pinStationAria: 'Przypnij {name}',
    removeFromFavoritesTitle: 'Usuń z ulubionych',
    saveToFavoritesTitle: 'Zapisz w ulubionych',
    unpinStationTitle: 'Odepnij stację',
    pinStationTitle: 'Przypnij stację',
    featuredLive: 'Polecane na żywo',
    statusLive: 'Na żywo',
    statusListen: 'Słuchaj',
    browseByCategory: 'Przeglądaj według kategorii',
    loadingLocalStations: 'Ładowanie lokalnych stacji...',
    backToCategories: 'Kategorie',
    localRadioFallback: 'Radio lokalne',
    discoveringLocalStations: 'Wyszukiwanie popularnych stacji w kraju {country}...',
    popularStationsSummary: 'Popularne: {count} {stationWord} · {source}',
    selectedCountrySource: 'Wybrany kraj',
    yourLocationSource: 'Twoja lokalizacja',
    discoveringLiveCategory: 'Wyszukiwanie stacji na żywo z kategorii {category}...',
    searchResultsTitle: 'Wyniki wyszukiwania',
    searchingGlobalDirectory: 'Przeszukiwanie globalnego katalogu (znaleziono {count})...',
    searchingIndicator: 'Wyszukiwanie...',
    emptyLocalTitle: 'Nie znaleziono lokalnych stacji na żywo dla kraju {country}.',
    emptyLocalHint: 'Wybierz inny kraj powyżej lub przejrzyj inną kategorię.',
    emptySearchTitle: 'Brak pasujących stacji na żywo.',
    emptySearchHint: 'Wpisz inną stację, gatunek lub nazwę zespołu albo wróć do kategorii.',
    browseGenreLabel: 'Przeglądaj gatunek:',
    bandMatchAria: 'Dopasowany wykonawca: {name}',
    artistMatchGenre: 'Wykonawca · {genre}',
    directArtistRadio: 'Bezpośrednie radio artysty i stacje {genre}',
    liveSimilarMusic: 'Stacje {genre} na żywo grające podobną muzykę',
    browseCategoryButton: 'Przeglądaj {category}',
    stopPreviewAria: 'Zatrzymaj podgląd {title}',
    previewTrackAria: 'Odtwórz podgląd {title}',
    albumsHeading: 'Albumy',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Otwórz album {title}',
    moreGenresButton: 'Więcej gatunków',
    moreGenreActivePrefix: 'Więcej: {title}',
    moreGenresModalAria: 'Więcej gatunków muzycznych',
    moreGenresSubtitle: '{count} światowych gatunków muzycznych · katalog stacji na żywo',
    closeGenresAria: 'Zamknij gatunki',
    searchGenresPlaceholder: 'Szukaj gatunków — Tango, Salsa, lata 80., Blues...',
    filterGenresAria: 'Filtruj gatunki',
    clearGenreFilterAria: 'Wyczyść filtr gatunków',
    genreGroupsAria: 'Grupy gatunków',
    allGroups: 'Wszystkie',
    noGenreMatches: 'Brak pasujących gatunków',
    noGenreMatchesHint: 'Wyszukaj zamiast tego stacje radiowe na żywo i zespoły z całego świata.',
    searchLiveStationsFor: 'Szukaj stacji na żywo i zespołów dla',
    moreGenresFooterTip:
      'Szukasz konkretnej stacji? Użyj górnego paska wyszukiwania, aby odkryć radio na żywo z całego świata.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill i Lo-Fi',
        subtitle: 'Lekkie groove’y, chillhop i spokojne bity',
      },
      'sleep-rain': {
        title: 'Sen i Deszcz',
        subtitle: 'Brązowy i różowy szum, deszcz i wyciszenie',
      },
      'jazz-lounge': {
        title: 'Jazz i Lounge',
        subtitle: 'Czysty jazz ze Szwajcarii, FIP i soul',
      },
      'classical-piano': {
        title: 'Klasyka i Fortepian',
        subtitle: 'Smyczki FLAC, WQXR i neoklasyka',
      },
      'travel-flight': {
        title: 'Podróż i Lot',
        subtitle: 'Kabina samolotu offline, potok i skupienie',
      },
      'indie-rock': {
        title: 'Indie i Rock',
        subtitle: 'Radio Paradise FLAC, KEXP i FIP',
      },
      'electronic-synth': {
        title: 'Elektronika i Synth',
        subtitle: 'FIP Electro, Nightride i NTS',
      },
      'world-pop': {
        title: 'Świat, Soul i Pop',
        subtitle: 'Światowe brzmienia, FIP, dublab i Swiss Pop',
      },
      'local-radio': {
        title: 'Radio lokalne',
        subtitle: 'Popularne stacje w Twoim kraju',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino i Taneczne',
      'Roots, Soul & Rhythm': 'Roots, Soul i Rytm',
      'Rock, Metal & Folk': 'Rock, Metal i Folk',
      'Electronic & Club': 'Elektronika i Klubowe',
      'Classical, Stage & Vocal': 'Klasyka, Scena i Wokal',
      'Decades & Global': 'Dekady i Świat',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Argentyńskie tango, milonga i stacje bandoneonowe',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano i tropikalne perkusjonalia',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova z Rio, samba jazz i MPB',
      },
      latin: {
        title: 'Latino i Bachata',
        subtitle: 'Bachata, merengue, cumbia i rytmy latynoskie',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Hiszpańska gitara, cante jondo i sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton i latynoskie brzmienia klubowe',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta blues, Chicago blues, elektryczny i akustyczny',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Klasyczny Motown, neo-soul i deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk lat 70., boogie i rzadkie groove’y',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Współczesne R&B, gładkie wokale i R&B lat 90.',
      },
      reggae: {
        title: 'Reggae i Dub',
        subtitle: 'Roots reggae, dub i jamajski sound system',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, podziemne bity i klasyka rapu',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife i afrykańskie groove’y',
      },
      'classic-rock': {
        title: 'Klasyczny Rock',
        subtitle: 'Albumowy rock lat 60.–80. i gitarowe hymny',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progresywny, doom i symfoniczny',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Klasyczny punk, post-punk i garage rock',
      },
      country: {
        title: 'Country i Americana',
        subtitle: 'Outlaw country, bluegrass i Americana',
      },
      folk: {
        title: 'Folk i Akustyka',
        subtitle: 'Piosenka autorska, brzmienia akustyczne i folk tradycyjny',
      },
      celtic: {
        title: 'Muzyka celtycka',
        subtitle: 'Irlandzka, szkocka i bretońska muzyka tradycyjna',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house i klubowa klasyka',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal oraz podziemne techno z Detroit i Berlina',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressive i uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle i breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Kosmiczny ambient, drony i głębokie tła atmosferyczne',
      },
      disco: {
        title: 'Disco i Nu-Disco',
        subtitle: 'Disco lat 70., Italo disco i Nu-Disco',
      },
      opera: {
        title: 'Opera',
        subtitle: 'Arie, bel canto i wokal symfoniczny',
      },
      baroque: {
        title: 'Barok',
        subtitle: 'Bach, Vivaldi, klawesyn i muzyka dawna',
      },
      soundtracks: {
        title: 'Muzyka filmowa i z gier',
        subtitle: 'Ścieżki dźwiękowe z kina, anime i gier wideo',
      },
      chanson: {
        title: 'Chanson i Kabaret',
        subtitle: 'Francuska piosenka poetycka, kawiarniana akustyka i kabaret',
      },
      gospel: {
        title: 'Gospel i Chór',
        subtitle: 'Chóry gospel, spirituals i muzyka sakralna',
      },
      '60s': {
        title: 'Przeboje lat 60.',
        subtitle: 'Rock and roll, beat i Motown z lat sześćdziesiątych',
      },
      '70s': {
        title: 'Klasyki lat 70.',
        subtitle: 'Rock, soul, disco i łagodne hity z lat siedemdziesiątych',
      },
      '80s': {
        title: 'Hity lat 80. i Wave',
        subtitle: 'Synth-pop, new wave i retro z lat osiemdziesiątych',
      },
      '90s': {
        title: 'Powrót do lat 90.',
        subtitle: 'Grunge, eurodance i R&B z lat dziewięćdziesiątych',
      },
      kpop: {
        title: 'K-Pop i J-Pop',
        subtitle: 'Koreański pop, japoński city pop i J-Rock',
      },
      bollywood: {
        title: 'Bollywood i Indie',
        subtitle: 'Muzyka filmowa z Indii, klasyczny sitar i ghazale',
      },
      arabic: {
        title: 'Arabska i Orientalna',
        subtitle: 'Tarab, oud, raï i melodie Bliskiego Wschodu',
      },
      greek: {
        title: 'Grecka i Śródziemnomorska',
        subtitle: 'Laiko, rebetiko i dźwięki wysp Morza Egejskiego',
      },
      meditation: {
        title: 'Medytacja i Joga',
        subtitle: 'Uważność, misy tybetańskie i pejzaże zen',
      },
      'flac-lossless': {
        title: 'FLAC Bezstratny',
        subtitle: 'Audiofilskie strumienie FLAC 16/24-bit całkowicie bez reklam',
      },
      'generative-music': {
        title: 'Muzyka generatywna 0 MB',
        subtitle: 'Nieskończone proceduralne pady, Rhodes i misy offline',
      },
      balkan: {
        title: 'Bałkany i Folk Wschodni',
        subtitle: 'Bałkańskie dęciaki, rumuńskie korzenie i folk Europy Wschodniej',
      },
      synthwave: {
        title: 'Synthwave i Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth i neonowe retro',
      },
      'deep-focus': {
        title: 'Głębokie skupienie i Kodowanie',
        subtitle: 'Binauralne 40 Hz, kosmiczne drony i strumienie do pracy',
      },
      'cafe-bistro': {
        title: 'Kawiarnia i Bistro',
        subtitle: 'Przytulny gwar kawiarni, trzask winylu i akustyczny lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Generatywny dryf ambientowy (Muzyka 0 MB)',
        description:
          'Nieskończone asynchroniczne pady pentatoniczne i ciepłe pętle pogłosu — zero powtórzeń, w 100% bezpieczne dla lobby.',
      },
      'gen-lofi-rhodes': {
        name: 'Generatywne Lo-Fi Rhodes (Muzyka 0 MB)',
        description:
          'Algorytmiczne jazzowe akordy FM elektrycznego pianina, delikatne szczotki i ciepły szum winylu — w 100% offline.',
      },
      'gen-deep-space': {
        name: 'Harmoniczne tło głębokiego kosmosu (Muzyka 0 MB)',
        description:
          'Minimalistyczny dron sub-basowy i krystaliczne alikwoty stworzone do głębokiego kodowania i koncentracji.',
      },
      'gen-singing-bowls': {
        name: 'Misy tybetańskie (Muzyka 0 MB)',
        description:
          'Modalne akustyczne harmoniki mis z brązu i subtelne dzwonki medytacyjne do spa, jogi i wieczornego relaksu.',
      },
      'brown-noise': {
        name: 'Brązowy szum (Tarcza snu)',
        description:
          'Głęboki, ciepły szum niskich częstotliwości skutecznie maskujący odgłosy pokoju i korytarza.',
      },
      'soft-rain': {
        name: 'Delikatny deszcz',
        description:
          'Łagodna, filtrowana tekstura opadów deszczu z subtelnymi naturalnymi falami do odpoczynku i czytania.',
      },
      'ocean-waves': {
        name: 'Fale oceanu',
        description:
          'Powolny, rytmiczny szum przyboju morskiego syntetyzowany w czasie rzeczywistym dla głębokiego relaksu.',
      },
      'warm-fireplace': {
        name: 'Ciepły kominek',
        description:
          'Przytulne dudnienie paleniska z miękkim, stochastycznym trzaskiem drewna na wieczorny nastrój.',
      },
      'binaural-40hz': {
        name: 'Skupienie binauralne 40 Hz',
        description:
          'Subtelna fala nośna pasma gamma na tle miękkiego szumu powietrza do sesji głębokiej pracy.',
      },
      'pink-noise': {
        name: 'Różowy szum (Balans hotelowy i lekki sen)',
        description:
          'Zrównoważony szum 1/f z łagodnym filtrem niskoprzepustowym zaprojektowany z myślą o pokojach hotelowych i lekkim śnie.',
      },
      'cabin-flight': {
        name: 'Szum kabiny samolotu (Skupienie i sen w locie)',
        description:
          'Gładki filtr niskoczęstotliwościowy szumu kabiny maskujący rozmowy, komunikaty i odgłosy turbulencji.',
      },
      'mountain-creek': {
        name: 'Alpejski potok i powiew wiatru (Chata i glamping)',
        description:
          'Modulowany pasmowo szum górskiego strumienia połączony z łagodną bryzą dla domków i glampingu.',
      },
      'rain-on-tent': {
        name: 'Deszcz na namiocie / drewnianym dachu',
        description:
          'Rezonansowe krople deszczu uderzające w napięte płótno i drewniany dach — idealne na glamping i głęboki sen.',
      },
      'night-train': {
        name: 'Pociąg nocny / Wagon sypialny',
        description:
          'Łagodny pomruk wózków jezdnych i rytmiczny stukot szyn do nocnych podróży i późnej pracy.',
      },
      'distant-thunder': {
        name: 'Odległa burza',
        description:
          'Równy wieczorny deszcz przerywany ciepłym, przetaczającym się przez dolinę pomrukiem odległego grzmotu.',
      },
      'cozy-bistro': {
        name: 'Przytulny gwar kawiarni / bistro',
        description:
          'Niewyraźny, ciepły gwar rozmów z subtelnym brzękiem filiżanek — świetny towarzysz pracy lub tło pod radio.',
      },
      'summer-crickets': {
        name: 'Letnie świerszcze nocą',
        description:
          'Delikatne stereofoniczne świerszcze letniego wieczoru na tle ciepłej górskiej bryzy.',
      },
      'vinyl-crackle': {
        name: 'Ciepły trzask płyty winylowej',
        description:
          'Subtelny szum igły i ciepło taśmy analogowej — idealne jako warstwa nałożona na radio z jazzem lub klasyką.',
      },
      'white-noise': {
        name: 'Biały szum (Pełne pasmo maskujące)',
        description:
          'Czysty szum maskujący pełnego pasma złagodzony powyżej 10 kHz — pomocny przy szumach usznych i usypianiu niemowląt.',
      },
      'green-noise': {
        name: 'Zielony szum (Naturalne pasmo środkowe)',
        description:
          'Skupiony wokół 500 Hz naturalny szum pasma środkowego dostrojony pod koncentrację ADHD, czytanie i spokojny sen.',
      },
      'binaural-4hz-sleep': {
        name: 'Fale snu Theta 4 Hz',
        description:
          'Łagodna synchronizacja binauralna delta/theta 4 Hz na tle ciepłego brązowego powietrza dla głębokiej regeneracji.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Wybierz kraj dla radia lokalnego',
    modalTitle: 'Kraj radia lokalnego',
    modalSubtitle: 'Wykryty automatycznie na podstawie lokalizacji lub wybrany ręcznie',
    closeAria: 'Zamknij wybór kraju',
    autoDetect: 'Wykryj automatycznie moją lokalizację',
    autoDetectWithCountry: 'Wykryj automatycznie · {flag} {country}',
    searchPlaceholder: 'Szukaj krajów — Polska, Niemcy, Japonia, USA...',
    searchAria: 'Szukaj krajów',
    clearFilterAria: 'Wyczyść filtr krajów',
    regionsAria: 'Regiony świata',
    allRegions: 'Wszystkie',
    regions: {
      Europe: 'Europa',
      Americas: 'Ameryki',
      'Asia & Pacific': 'Azja i Pacyfik',
      'Middle East & Africa': 'Bliski Wschód i Afryka',
    },
    noCountryMatchesPrefix: 'Brak pasującego kraju dla',
    noCountryMatchesHint:
      'Spróbuj wpisać pełną nazwę kraju lub 2-literowy kod (np. PL, DE, JP, FR).',
  },
  likedDrawer: {
    title: 'Polubione utwory',
    savedLocally: 'Zapisano lokalnie: {count} {trackWord}',
    closeAria: 'Zamknij panel polubionych utworów',
    searchPlaceholder: 'Szukaj w polubionych utworach...',
    exportLabel: 'Eksportuj:',
    emptyTitle: 'Brak polubionych utworów',
    noMatchesTitle: 'Brak pasujących utworów',
    emptyHint: 'Kliknij ikonę serca na pasku odtwarzacza, aby zapisać utwory podczas słuchania.',
    removeSongAria: 'Usuń {title}',
    stopPreview: 'Zatrzymaj podgląd',
    preview30s: 'Podgląd 30s',
    tabLiked: 'Polubione utwory',
    tabRecent: 'Ostatnio odtwarzane',
    recentSubtitle: '{count} {trackWord} w dzienniku lokalnym',
    recentSearchPlaceholder: 'Szukaj w ostatnio odtwarzanych...',
    recentEmptyTitle: 'Brak ostatnio odtwarzanych utworów',
    recentEmptyHint: 'Utwory z radia na żywo pojawiają się tu automatycznie, aby można było je zapisać jednym dotknięciem.',
    clearHistory: 'Wyczyść historię',
    confirmClear: 'Potwierdź wyczyszczenie',
    cancelClear: 'Anuluj',
    likeSongAria: 'Polub {title}',
    unlikeSongAria: 'Usuń {title} z polubionych',
    justNow: 'Przed chwilą',
    minutesAgo: '{minutes} min temu',
    hoursAgo: '{hours} godz. temu',
    exportCsvAria: 'Pobierz CSV',
    exportM3u8Aria: 'Pobierz playlistę M3U8',
    openInLabel: 'Otwórz w...',
    openInTrackAria: 'Otwórz {title} w serwisach streamingowych',
    openOnPlatformAria: 'Otwórz {title} w {platform}',
  },
  shareModal: {
    dialogAria: 'Udostępnij teraz odtwarzane',
    title: 'Udostępnij kartę utworu',
    closeAria: 'Zamknij okno udostępniania',
    copyPng: 'Kopiuj PNG',
    pngCopied: 'Skopiowano PNG',
    textCopied: 'Skopiowano tekst',
    downloadPng: 'Pobierz PNG',
    shareDirectlyVia: 'Udostępnij bezpośrednio przez',
  },
  installModal: {
    triggerNative: 'Instalacja PWA jednym kliknięciem (Web / Mobile)',
    triggerFallback: 'Zainstaluj PWA (iOS · Android · macOS)',
    dialogAria: 'Zainstaluj aplikację EZ2Listen',
    title: 'Zainstaluj aplikację EZ2Listen',
    subtitle: 'Darmowe PWA · Działa offline podczas lotu',
    closeAria: 'Zamknij okno instalacji',
    description:
      'Dodaj EZ2Listen do ekranu głównego lub pulpitu, aby uruchamiać aplikację na pełnym ekranie, sterować z ekranu blokady i korzystać w 100% offline z pejzaży dźwiękowych do snu i podróży.',
    installedBanner:
      'EZ2Listen zostało zainstalowane! Możesz je teraz uruchamiać bezpośrednio z ekranu głównego.',
    oneTapTitle: 'Gotowe do bezpośredniej instalacji jednym kliknięciem',
    oneTapDesc:
      'Obsługiwane w przeglądarkach Chrome, Edge, Brave i na Androidzie. Czysta instalacja bez sklepu z aplikacjami.',
    openingPrompt: 'Otwieranie okna instalacji...',
    installNow: 'Zainstaluj aplikację teraz',
    iosTitle: 'iPhone i iPad (Safari — 2 szybkie kroki)',
    iosStep1Prefix: 'Stuknij przycisk',
    iosStep1Share: 'Udostępnij',
    iosStep1Suffix: 'na pasku narzędzi przeglądarki Safari.',
    iosStep2Prefix: 'Przewiń w dół i stuknij',
    iosStep2AddToHome: 'Do ekranu głównego',
    iosStep2Middle: ', a następnie stuknij',
    iosStep2Add: 'Dodaj',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge i Brave',
    otherBrowsersDescPrefix: 'Otwórz menu przeglądarki (',
    otherBrowsersDescMiddle1: 'lub ikonę na pasku adresu) i wybierz',
    otherBrowsersInstallApp: 'Zainstaluj aplikację',
    otherBrowsersDescOr: 'lub',
    otherBrowsersAddToHome: 'Dodaj do ekranu głównego',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 pejzaży dźwiękowych offline w zestawie',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Konto i synchronizacja Google Drive',
    title: 'Synchronizacja osobista',
    subtitle: 'Google Drive App Data · Zero bazy danych na serwerze',
    closeAria: 'Zamknij okno konta',
    dismissAuthNoticeAria: 'Zamknij powiadomienie logowania',
    favoriteStationsLabel: 'Ulubione stacje',
    likedSongsLabel: 'Polubione utwory',
    checkingSession: 'Sprawdzanie sesji Google...',
    statusSyncing: 'Synchronizacja',
    statusOffline: 'Offline',
    statusError: 'Błąd',
    statusSynced: 'Zsynchronizowano',
    statusSyncedAt: 'Zsynchronizowano {time}',
    syncNow: 'Synchronizuj teraz',
    signOut: 'Wyloguj się',
    signingOut: 'Wylogowywanie...',
    signedOutHeading: 'Synchronizuj ulubione na wszystkich urządzeniach za darmo',
    signedOutBodyPrefix:
      'Przypięte stacje radiowe, polubione utwory i ustawienia korektora są zapisywane wyłącznie w prywatnym, ukrytym folderze aplikacji Google Drive',
    signedOutBodySuffix:
      '. EZ2Listen nie ma dostępu do żadnych innych plików na Twoim Dysku i nie przechowuje danych użytkowników na swoich serwerach.',
    continueWithGoogle: 'Kontynuuj z Google',
    notConfiguredBanner:
      'Logowanie przez Google nie jest jeszcze skonfigurowane na tym serwerze. Twoje ulubione są zapisane lokalnie w przeglądarce i możesz je w każdej chwili przenieść za pomocą kopii zapasowej JSON poniżej.',
    localBackupTitle: 'Lokalny plik kopii zapasowej',
    exportBackup: 'Eksportuj kopię (.json)',
    importBackup: 'Importuj kopię (.json)',
    importBackupInputAria: 'Importuj plik kopii zapasowej JSON',
    backupMergedOk: 'Kopia zapasowa została pomyślnie połączona z Twoimi stacjami i utworami.',
    backupImportFallbackError: 'Nie udało się zaimportować pliku kopii zapasowej.',
    backupReadError: 'Nie udało się odczytać wybranego pliku.',
    authErrors: {
      not_configured:
        'Logowanie przez Google nie jest jeszcze skonfigurowane na tym serwerze. Nadal możesz korzystać z ulubionych lokalnie oraz kopii zapasowej JSON.',
      cancelled: 'Logowanie przez Google zostało anulowane.',
      invalid_state: 'Weryfikacja logowania wygasła. Spróbuj zalogować się ponownie.',
      oauth_failed: 'Nie udało się ukończyć logowania Google. Spróbuj ponownie.',
      default: 'Logowanie przez Google nie powiodło się. Spróbuj ponownie.',
    },
    syncErrors: {
      sessionExpired: 'Twoja sesja Google wygasła. Zaloguj się ponownie.',
      unableToSync:
        'Nie można teraz zsynchronizować z Google Drive. Lokalne zmiany pozostają bezpieczne.',
      cloudSaveFailed: 'Zapis w chmurze nie powiódł się. Ponowimy próbę automatycznie.',
      invalidJson: 'Wybrany plik nie jest prawidłowym plikiem JSON.',
      invalidFormat: 'Plik nie odpowiada formatowi kopii zapasowej EZ2Listen.',
      importedLocalUploadFailed:
        'Zaimportowano lokalnie, ale przesłanie na Google Drive nie powiodło się.',
    },
  },
  footer: {
    sectionAria: 'O EZ2Listen i EZ2Stay',
    builtAndSponsoredBy: 'Stworzone i sponsorowane przez',
    ez2stayTagline:
      '— darmowa platforma dla obiektów noclegowych i gości: hosteli, apartamentów, domków, hoteli i glampingów na całym świecie.',
    hostCta:
      'Prowadzisz obiekt noclegowy? Zaoferuj gościom darmowe audio bez reklam i inteligentny przewodnik cyfrowy →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Oficjalne kanały społecznościowe EZ2Listen',
    analyticsPreferences: 'Ustawienia analityki',
    footerNavAria: 'Nawigacja w stopce',
    navRadio: 'Radio',
    navInstall: 'Instalacja',
    navPrivacy: 'Prywatność i prawo',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA I WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Słuchaj wszędzie — za darmo i Open Source',
    heroDescPart1:
      'Zainstaluj EZ2Listen jednym kliknięciem na iOS, Androidzie lub macOS, aby korzystać z pejzaży dźwiękowych offline w trybie samolotowym i sterowania na ekranie blokady — albo uruchom',
    heroDescPart2: 'w systemie Windows 11 z lokalnym',
    heroDescPart3:
      'StreamProxy, uniwersalnym 10-pasmowym korektorem EQ, 5-minutowym Live DVR i nagrywaniem z 30-sekundowym buforem wstecznym.',
    downloadWinCta: 'Pobierz EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Otwórz Web Radio',
    platformsAria: 'Platformy mobilne i aplikacja PWA',
    iosBadge: 'iOS i iPadOS',
    iosTitle: 'PWA na iPhone i iPad',
    iosDescPrefix: 'Otwórz',
    iosDescInSafari: 'w Safari, stuknij',
    iosDescShare: 'Udostępnij',
    iosDescAddToHome: 'Do ekranu głównego',
    iosDescSuffix:
      '. Zawiera pełnoekranowy tryb samodzielny, sterowanie MediaSession na ekranie blokady oraz 8 pejzaży dźwiękowych offline do trybu samolotowego.',
    androidBadge: 'Android 1-Tap',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Zainstaluj jednym stuknięciem za pomocą',
    androidDescInstallApp: 'Zainstaluj aplikację',
    androidDescSuffix:
      '— bez potrzeby konta w sklepie z aplikacjami. Zapisuje proceduralne dźwięki do snu i lotu lokalnie na czas podróży bez internetu.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'macOS i aplikacja webowa',
    desktopWebDesc:
      'Uruchamiaj bezpośrednio w dowolnej nowoczesnej przeglądarce lub zainstaluj jako okno PWA w Docku na macOS (Safari, Chrome, Arc, Brave, Edge) z bezstratnym strumieniowaniem FLAC i 10-pasmowym korektorem EQ.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Bez kont w chmurze. Wszystkie ustawienia, polubione utwory, własne strumienie i nagrania DVR pozostają w 100% lokalnie na Twoim komputerze.',
    verifySha256: 'Zweryfikuj SHA256SUMS.txt',
    installerTitle: 'Instalator Windows (NSIS Setup)',
    installerBadge: 'Zalecane',
    installerDesc:
      'Standardowy instalator dla Windows 11 x64 ze skrótem w menu Start, integracją z zasobnikiem systemowym i opcjonalnym uruchamianiem przy logowaniu.',
    installerCta: 'Pobierz instalator (.exe)',
    portableTitle: 'Wersja przenośna (Portable)',
    portableBadge: 'Bez instalacji',
    portableDesc:
      'Pojedynczy samodzielny plik wykonywalny uruchamiany bezpośrednio z dowolnego folderu lub pamięci USB bez modyfikowania plików systemowych.',
    portableCta: 'Pobierz wersję Portable (.exe)',
    ossAria: 'Przejrzystość Open Source',
    ossBadge: 'APACHE-2.0 · ZERO TELEMETRII',
    ossTitle: '100% Open Source na GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Nie ufaj zamkniętym binariom typu czarna skrzynka. Każda linia kodu aplikacji Web PWA, dostawców bez reklam, proceduralnych pejzaży Web Audio oraz studia Electron dla Windows 11 jest publiczna, możliwa do audytu i budowana w powtarzalnych procesach GitHub Actions z opublikowanymi w',
    ossDescSuffix: 'sumami kontrolnymi.',
    ossCta: 'Zobacz kod źródłowy na GitHub',
    featuresAria: 'Funkcje Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Interfejs Windows 11 Mica i Mini-Player',
        description:
          'Natywna bezramkowa estetyka szkła z dynamicznym odcieniem okładki, pływającym oknem Mini-Player zawsze na wierzchu i błyskawicznym startem.',
        badge: 'Natywne Win11',
      },
      streamProxy: {
        title: 'Lokalny 127.0.0.1 StreamProxy',
        description:
          'Strumienie przechodzą przez ściśle lokalne proxy pętli zwrotnej na Twoim komputerze, odblokowując Web Audio DSP bez barier CORS oraz dokładne odczytywanie metadanych ICY.',
        badge: 'Tylko Loopback',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC i światowy katalog bez reklam',
        description:
          'Bezstratne strumienie FLAC i AAC z Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride oraz Radio Browser i własne adresy URL.',
        badge: 'Bezstratny FLAC',
      },
      parametricEq: {
        title: 'Uniwersalny 10-pasmowy korektor parametryczny',
        description:
          'Pełny korektor BiquadFilter 32 Hz – 16 kHz z presetami studyjnymi i funkcją Smart Loudness działa na każdym strumieniu, w tym Icecast i HLS.',
        badge: '10-pasmowe DSP',
      },
      liveDvr: {
        title: '5-minutowe cofanie Live DVR',
        description:
          'Ciągły lokalny bufor kołowy pozwala przewinąć dowolną stację na żywo do 5 minut wstecz, aby nie przegapić żadnego momentu.',
        badge: 'Bufor 300 s',
      },
      clipRecorder: {
        title: 'Rejestrator z 30-sekundowym buforem wstecznym',
        description:
          'Usłyszałeś świetny utwór? Kliknij Nagraj, a EZ2Listen zapisze poprzednie 30 sekund z bufora DVR prosto do folderu Music/EZ2Listen Recordings.',
        badge: '30 s Pre-Roll',
      },
      systemTray: {
        title: 'Zasobnik systemowy i skrót globalny Ctrl+Alt+L',
        description:
          'Zminimalizuj do zasobnika na cały dzień słuchania. Naciśnij Ctrl+Alt+L w dowolnej grze lub aplikacji, aby polubić bieżący utwór z dyskretnym powiadomieniem Windows.',
        badge: 'Skróty globalne',
      },
      obsExport: {
        title: 'Eksport now-playing.txt do OBS Studio',
        description:
          'Automatycznie zapisuje aktualny tytuł i wykonawcę w lokalnym pliku now-playing.txt na potrzeby nakładek na Twitch, YouTube i Discord.',
        badge: 'Dla twórców',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Niniejsze polskie tłumaczenie ma charakter wyłącznie informacyjny. W przypadku jakichkolwiek rozbieżności interpretacyjnych prawnie wiążąca pozostaje oryginalna angielska wersja Polityki prywatności i informacji o operatorze.',
    badge: 'ARCHITEKTURA STAWIAJĄCA PRYWATNOŚĆ NA PIERWSZYM MIEJSCU',
    heading: 'Polityka prywatności i informacje o operatorze',
    storageHeading: 'Przechowywanie lokalne i opcjonalna synchronizacja Google Drive',
    storageP1Part1:
      'EZ2Listen nie wymaga konta użytkownika i działa całkowicie bez zewnętrznych trackerów reklamowych. Domyślnie Twoje polubione utwory, przypięte stacje, poziom głośności i ustawienia korektora są zapisywane wyłącznie w',
    storageP1Part2: 'Twojej przeglądarki (lub lokalnie na dysku w aplikacji desktopowej Windows 11).',
    storageP2Part1:
      'Jeśli opcjonalnie zdecydujesz się zalogować przez Google, aby synchronizować ulubione między urządzeniami, EZ2Listen prosi wyłącznie o Twój podstawowy profil (',
    storageP2Part2: ') oraz prywatny, ukryty folder aplikacji w usłudze Google Drive (',
    storageP2Part3: ') w celu zapisania jednego pliku',
    storageP2Part4:
      'na Twoim własnym Dysku Google. EZ2Listen nie ma dostępu do żadnych innych plików na Google Drive, nie przechowuje profili ani ulubionych w żadnej bazie serwerowej i utrzymuje Twoją sesję OAuth w szyfrowanym pliku cookie z flagą',
    storageP2Part5: 'w przeglądarce.',
    storageP3:
      'Gdy odtwarzasz zewnętrzny strumień radiowy, przeglądarka łączy się bezpośrednio z oficjalnym serwerem HTTPS danego nadawcy. Proceduralne pejzaże dźwiękowe do podróży i snu (Brązowy szum, Różowy szum, Szum kabiny samolotu, Alpejski potok i powiew wiatru, Delikatny deszcz, Fale oceanu, Ciepły kominek, Skupienie binauralne 40 Hz) są syntetyzowane w 100% lokalnie w przeglądarce za pomocą Web Audio API bez żadnych zewnętrznych połączeń sieciowych.',
    hospitalityHeading: 'Branża hotelarska i integracja w przewodnikach ez2stay.com',
    hospitalityP1Part1: 'Ścieżka odtwarzacza',
    hospitalityP1Part2:
      'może być osadzana w cyfrowych przewodnikach dla gości obiektów noclegowych, w tym korzystających z platformy',
    hospitalityP1Part3:
      '. Podstawowa platforma jest darmowa bez podawania karty płatniczej, a osadzone odtwarzacze nigdy nie uruchamiają dźwięku automatycznie bez wyraźnego kliknięcia gościa. Między przewodnikiem a EZ2Listen nie są przekazywane żadne dane osobowe gości.',
    streamsHeading: 'Publiczne strumienie podmiotów trzecich i zgłoszenia',
    streamsP1Part1:
      'EZ2Listen działa wyłącznie jako techniczny odtwarzacz i indeks: przeglądarki łączą się bezpośrednio z oficjalnymi publicznymi strumieniami źródłowymi bez rehostingu ani pośredniczenia audio na naszych serwerach. Osadzenia komercyjne dla recepcji i lobby (',
    streamsP1Part2:
      ') odtwarzają wyłącznie generowane w przeglądarce pejzaże proceduralne. Każdy właściciel praw autorskich lub operator stacji chcący usunąć publiczny link z katalogu może skontaktować się pod adresem',
    streamsP1Part3: '.',
    operatorHeading: 'Dane prawne operatora',
    legalEntityLabel: 'Podmiot prawny',
    taxIdLabel: 'Numer podatkowy (CUI)',
    tradeRegisterLabel: 'Rejestr handlowy (Reg. Com.)',
    contactEmailLabel: 'Adres e-mail do kontaktu',
    analyticsHeading: 'Opcjonalna analityka chroniąca prywatność (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen działa bez żadnych trackerów reklamowych, bez personalizacji reklam oraz bez rejestrowania adresów IP słuchaczy czy historii odtwarzanych strumieni. Jeśli dla tego wdrożenia skonfigurowano pomiary GA4, zapis analityczny pozostaje domyślnie ściśle zablokowany do czasu Twojej wyraźnej zgody.',
    analyticsP2:
      'Po wyrażeniu zgody mierzone są wyłącznie anonimowe, zagregowane sygnały użycia (takie jak kategorie stacji, odtworzenia pejzaży offline, komunikaty instalacji PWA i linki wychodzące) z włączoną anonimizacją IP i wyłączoną funkcją Google Signals. W każdej chwili możesz zmienić lub cofnąć swoją decyzję.',
    analyticsManageCta: 'Zarządzaj ustawieniami analityki',
  },
  consent: {
    bannerAria: 'Ustawienia prywatności i analityki',
    title: 'Analityka przyjazna prywatności',
    description:
      'EZ2Listen działa bez reklam i bez śledzenia reklamowego. Czy zezwalasz na anonimowe statystyki zbiorcze, abyśmy wiedzieli, które funkcje radia i pejzaży dźwiękowych są najbardziej pomocne?',
    accept: 'Zezwól na analitykę',
    decline: 'Pozostaw wyłączone',
    privacyLinkLabel: 'Polityka prywatności',
    closeAria: 'Zamknij ustawienia analityki',
    statusGranted: 'Obecny wybór: anonimowa analityka włączona',
    statusDenied: 'Obecny wybór: analityka wyłączona',
  },
  aeo: {
    homeSectionAria: 'O EZ2Listen i najczęściej zadawane pytania',
    homeBadge: 'WIEDZA I FAQ',
    homeTitle: 'Czym jest EZ2Listen?',
    homeSummary:
      'EZ2Listen to darmowy odtwarzacz radia światowego bez reklam i aplikacja z pejzażami dźwiękowymi do snu offline, udostępniana na otwartej licencji (Apache-2.0) przez ECHIPA DE TOCILARI S.R.L. i sponsorowana przez EZ2Stay. Słuchaj bezstratnych stacji FLAC lub generuj lokalnie 8 proceduralnych pejzaży 0 MB w przeglądarce na iOS, Androidzie, macOS i Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Czy EZ2Listen jest naprawdę w 100% darmowe i bez reklam?',
        answer:
          'Tak. EZ2Listen jest całkowicie darmowe, bez podawania karty płatniczej, bez subskrypcji i bez żadnych wstrzykiwanych reklam audio ani banerów. Projekt ma otwarty kod źródłowy na licencji Apache-2.0 i jest sponsorowany przez EZ2Stay.',
      },
      q2: {
        question: 'Jak działają pejzaże dźwiękowe do snu 0 MB offline w trybie samolotowym?',
        answer:
          'Każdy z 8 pejzaży dźwiękowych do podróży i snu — Brązowy szum, Różowy szum, Szum kabiny samolotu, Alpejski potok i powiew wiatru, Delikatny deszcz, Fale oceanu, Ciepły kominek i Skupienie binauralne 40 Hz — jest syntetyzowany w czasie rzeczywistym na Twoim urządzeniu przy użyciu Web Audio API, nie wymaga pobierania plików audio i działa w trybie samolotowym.',
      },
      q3: {
        question: 'Jakie bezstratne stacje FLAC i światowe radia bez reklam są dostępne?',
        answer:
          'EZ2Listen gromadzi bezstratne strumienie FLAC i publiczne stacje bez reklam, w tym Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS i Nightride, a także popularne stacje lokalne według kraju.',
      },
      q4: {
        question: 'Czy mogę zainstalować EZ2Listen na iPhone, iPadzie, Androidzie lub macOS?',
        answer:
          'Tak. EZ2Listen to instalowalna aplikacja Progressive Web App (PWA). Na iPhone lub iPadzie otwórz ez2listen.com w Safari i stuknij Udostępnij, a następnie Do ekranu głównego. Na Androidzie, w Chrome, Edge lub na macOS kliknij Zainstaluj, aby uzyskać samodzielny odtwarzacz pełnoekranowy ze sterowaniem na ekranie blokady.',
      },
      q5: {
        question: 'Czy EZ2Listen zawiera wyłącznik czasowy i korektor dźwięku?',
        answer:
          'Tak. Otrzymujesz wbudowany 10-pasmowy korektor parametryczny (32 Hz – 16 kHz) z 10 presetami studyjnymi oraz wyłącznik czasowy (od 15 do 90 minut), który płynnie wycisza dźwięk przed zatrzymaniem odtwarzania.',
      },
      q6: {
        question: 'Czy hostele, hotele i apartamenty mogą osadzić EZ2Listen dla swoich gości?',
        answer:
          'Tak. Obiekty noclegowe mogą osadzić odtwarzacz /embed w cyfrowych przewodnikach dla gości, w tym w pełni wolny od tantiem tryb bezpieczny dla recepcji i lobby (preset=lobby-safe) z proceduralnymi pejzażami dźwiękowymi i bez automatycznego odtwarzania.',
      },
    },
    downloadSectionAria: 'FAQ instalacji i aplikacji desktopowej EZ2Listen',
    downloadBadge: 'PRZEWODNIK INSTALACJI I FAQ',
    downloadTitle: 'Wybór między Web PWA a Windows 11 Native Studio',
    downloadSummary:
      'Korzystaj z aplikacji PWA instalowanej jednym kliknięciem na iOS, Androidzie, macOS i Linuksie do natychmiastowego słuchania w przeglądarce oraz pejzaży offline w trybie samolotowym, albo zainstaluj EZ2Listen.exe na Windows 11 dla lokalnego 127.0.0.1 StreamProxy DSP, 5-minutowego cofania Live DVR i eksportu do OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Jakie dodatkowe funkcje oferuje Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio dodaje szklany interfejs Mica, pływające okno Mini-Player zawsze na wierzchu, lokalne proxy pętli zwrotnej 127.0.0.1 StreamProxy zapewniające 10-pasmowy korektor EQ bez ograniczeń CORS na każdym strumieniu, 5-minutowe cofanie Live DVR, nagrywanie z 30-sekundowym buforem wstecznym, skrót globalny Ctrl+Alt+L oraz eksport now-playing.txt do OBS.',
      },
      q2: {
        question: 'Jak mogę sprawdzić, czy plik EZ2Listen.exe jest bezpieczny i autentyczny?',
        answer:
          'Każdy instalator NSIS dla Windows 11 oraz wersja Portable są budowane w przejrzysty sposób za pomocą powtarzalnych procesów GitHub Actions z publicznego repozytorium wilhelm-create/EZ2Listen (Apache-2.0) i publikowane wraz z sumami kontrolnymi SHA256SUMS.txt.',
      },
      q3: {
        question: 'Czy potrzebuję konta w sklepie z aplikacjami, aby zainstalować EZ2Listen na telefonie?',
        answer:
          'Nie. EZ2Listen instaluje się bezpośrednio z przeglądarki jako lekka aplikacja PWA na iPhone, iPadzie, Androidzie i macOS — bez pośrednictwa sklepu z aplikacjami i bez żadnej telemetrii.',
      },
    },
  },
  embed: {
    tapToPlay: 'Stuknij, aby odtworzyć',
    playing: 'Odtwarzanie',
    zeroAdsBadge: '0% reklam',
    lobbySafeBadge: '100% bez tantiem · Bezpieczne do lobby',
    welcomePrefix: 'Witamy, gościu obiektu',
    welcomeSuffix:
      '— Korzystaj z darmowego audio do snu i podróży bez reklam podczas pobytu i w każdej trasie.',
    unmuteAria: 'Wyłącz wyciszenie',
    muteAria: 'Wycisz',
    pauseAudioAria: 'Wstrzymaj dźwięk',
    playAudioAria: 'Odtwórz dźwięk',
    presetStationsAria: 'Zdefiniowane stacje',
    presets: {
      sleep: {
        label: 'Tarcza snu',
        description: 'Proceduralny brązowy szum, delikatny deszcz i drony ambientowe dla nieprzerwanego snu.',
      },
      chill: {
        label: 'Wieczorny chill',
        description: 'Spokojne groove’y, downtempo i ciepłe pejzaże dźwiękowe bez reklam.',
      },
      jazz: {
        label: 'Poranna kawa i jazz',
        description: 'Czysty jazz bez reklam ze stacji Radio Swiss Jazz i FIP Jazz.',
      },
      classical: {
        label: 'Klasyczny spokój',
        description: 'Nieprzerwana muzyka klasyczna bez reklam i bez zbędnych rozmów.',
      },
      'lobby-safe': {
        label: 'Bezpieczne do lobby (100% bez tantiem)',
        description:
          'W 100% proceduralne pejzaże dźwiękowe Web Audio bezpieczne dla recepcji i przestrzeni komercyjnych.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Pełnoekranowy wizualizator muzyki',
    canvasAria: 'Animowane płótno wizualizatora reagujące na muzykę',
    liveAudioSync: 'Synchronizacja z dźwiękiem na żywo',
    ambientSync: 'Puls ambientowy',
    pausedStatus: 'Wstrzymano',
    enterFullscreen: 'Tryb pełnoekranowy',
    exitFullscreen: 'Wyjdź z pełnego ekranu',
    hideHud: 'Tryb Zen (ukryj sterowanie)',
    showHud: 'Pokaż sterowanie',
    zenHint: 'Porusz kursorem lub naciśnij H, aby pokazać sterowanie',
    closeAria: 'Zamknij wizualizator',
    previousStation: 'Poprzednia stacja',
    nextStation: 'Następna stacja',
    modeGroupAria: 'Tryb wizualny wizualizatora',
    intensityGroupAria: 'Intensywność ruchu wizualizatora',
    shortcutsHint:
      'F Pełny ekran · M/Shift+M Tryb · 1-9,0 Scena · H Zen · Spacja Odtwórz/Pauza · Esc Zamknij',
    modes: {
      mix: 'Auto Mix',
      kaleidoscope: 'Kalejdoskop',
      aurora: 'Zorza',
      prism: 'Pryzmat',
      nebula: 'Mgławica',
      synthwave: 'Synthwave',
      fluid: 'Plazma',
      wave: 'Fale',
      vortex: 'Wir',
      fireflies: 'Świetliki',
      cyberpulse: 'Cyber EQ',
      lightning: 'Burza',
      hypercube: 'Hipersześcian',
      supernova: 'Supernowa',
    },
    intensities: {
      calm: 'Spokojna',
      balanced: 'Zrównoważona',
      vivid: 'Żywa',
    },
  },
  passportModal: {
    triggerLabel: 'Paszport',
    triggerAria: 'Otwórz Paszport Słuchacza',
    dialogAria: 'Prywatny Paszport Słuchacza',
    title: 'Paszport Słuchacza',
    subtitle: 'Zapisywany w 100% lokalnie w Twojej przeglądarce bez śledzenia i telemetrii w chmurze.',
    privacyBadge: '100% Lokalnie · Zero Śledzenia',
    closeAria: 'Zamknij Paszport Słuchacza',
    adFreeHoursLabel: 'Godziny bez Reklam',
    minutesAndTracksHint: '{minutes} min · {tracks} utworów',
    countriesVisitedLabel: 'Odwiedzone Kraje',
    noCountriesYet: 'Włącz stacje ze świata, aby zbierać pieczątki krajów',
    dataSavedLabel: 'Zaoszczędzone Dane',
    zeroMbMinutesHint: '{minutes} min przez dźwięk 0-MB',
    currentStreakLabel: 'Aktualna Seria',
    streakDaysValue: '{days} dni',
    activeDaysHint: '{days} aktywnych dni',
    topStationsHeading: 'Najczęściej Słuchane Stacje',
    topStationsEmpty: 'Posłuchaj dowolnej stacji lub pejzażu dźwiękowego przez minutę, aby wypełnić paszport.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Podgląd Karty 1080×1080',
    cardBrandTitle: 'PASZPORT SŁUCHACZA',
    downloadPng: 'Pobierz Kartę PNG',
    shareCard: 'Udostępnij',
    sharedCopied: 'Skopiowano podsumowanie paszportu',
    shareSummaryTemplate:
      'Mój Paszport EZ2Listen: {hours}h radia bez reklam w {countries} krajach ({mb} MB zaoszczędzone dzięki dźwiękom 0-MB) — https://ez2listen.com',
    resetStats: 'Resetuj Statystyki Lokalne',
    resetConfirmPrompt: 'Wyczyścić wszystkie lokalne statystyki paszportu na tym urządzeniu?',
    confirmReset: 'Potwierdź Reset',
    cancelReset: 'Anuluj',
  },
  pomodoro: {
    triggerLabel: 'Skupienie',
    triggerAria: 'Otwórz Minutnik Pomodoro Skupienia',
    activePillAria: 'Minutnik Pomodoro aktywny — dotknij, aby otworzyć',
    dialogAria: 'Minutnik Audio Pomodoro Skupienia',
    title: 'Minutnik Pomodoro Skupienia',
    subtitle: 'Sesje skupienia bez reklam z falami binauralnymi 40Hz i misą tybetańską offline.',
    closeAria: 'Zamknij Minutnik Pomodoro Skupienia',
    phaseFocus: 'Skupienie',
    phaseShortBreak: 'Krótka Przerwa',
    phaseLongBreak: 'Długa Przerwa',
    presetGroupAria: 'Ustawienia interwałów Pomodoro',
    presetClassic: 'Klasyczne 25/5',
    presetClassicDesc: '25m skupienia · 5m przerwy',
    presetDeep: 'Głęboka Praca 50/10',
    presetDeepDesc: '50m skupienia · 10m przerwy',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m skupienia · 3m przerwy',
    presetCustom: 'Własny',
    presetCustomDesc: 'Ustaw minuty skupienia i przerwy',
    customFocusLabel: 'Skupienie (1–180 min)',
    customBreakLabel: 'Przerwa (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Start Skupienia',
    pauseTimer: 'Pauza',
    resumeTimer: 'Wznów',
    resetTimer: 'Resetuj',
    skipPhase: 'Pomiń Fazę',
    cycleProgressTemplate: 'Cykl {current} z {total}',
    completedCyclesTemplate: 'Ukończono: {count}',
    automationHeading: 'Inteligentna Automatyzacja Dźwięku',
    autoAmbienceLabel: 'Warstwa 40Hz + Deszcz',
    autoAmbienceHint: 'Włącza 40Hz Binaural + Łagodny Deszcz podczas skupienia i ścisza w trakcie przerwy.',
    chimeLabel: 'Dźwięk Misy Tybetańskiej',
    chimeHint: 'Ciepły 2,5-sekundowy dźwięk misy tybetańskiej Web Audio 100% offline przy zmianie fazy.',
    seoGuideLinkLabel: 'Przewodnik Radio Pomodoro Focus',
  },
  alarm: {
    triggerLabel: 'Budzik',
    triggerAria: 'Otwórz Radiobudzik ze Wschodem Słońca',
    activePillAria: 'Budzik ustawiony na {time} — dotknij, aby edytować',
    dialogAria: 'Radiobudzik ze Wschodem Słońca',
    title: 'Radiobudzik ze Wschodem Słońca',
    subtitle:
      'Łagodne narastanie głośności oraz proceduralny tryb awaryjny 0-MB offline, gdy w nocy zabraknie Wi-Fi.',
    closeAria: 'Zamknij Radiobudzik',
    enableLabel: 'Włącz Radiobudzik',
    enableHint:
      'Zostaw tę kartę lub zainstalowaną aplikację PWA otwartą na noc, aby uruchomić budzenie.',
    timeLabel: 'Godzina Pobudki',
    daysLabel: 'Dni Powtarzania',
    daysHintDaily: 'Codziennie (najbliższa pora)',
    dayMon: 'P',
    dayTue: 'W',
    dayWed: 'Ś',
    dayThu: 'C',
    dayFri: 'P',
    daySat: 'S',
    daySun: 'N',
    dayMonAria: 'Poniedziałek',
    dayTueAria: 'Wtorek',
    dayWedAria: 'Środa',
    dayThuAria: 'Czwartek',
    dayFriAria: 'Piątek',
    daySatAria: 'Sobota',
    daySunAria: 'Niedziela',
    stationLabel: 'Stacja lub Pejzaż Dźwiękowy',
    stationGroupRadio: 'Poranne Radio bez Reklam',
    stationGroupSoundscapes: 'Pejzaże Dźwiękowe 0-MB Offline',
    fallbackLabel: 'Awaryjny Pejzaż 0-MB Offline',
    fallbackBadge: 'Tryb Awaryjny 0-MB Offline Gotowy · Działa w Trybie Samolotowym',
    fadeDurationLabel: 'Czas Narastania Głośności',
    fadeMinutesOption: '{minutes}m',
    targetVolumeLabel: 'Docelowa Głośność Pobudki',
    targetVolumeValue: '{volume}%',
    testFadeButton: 'Testuj Narastanie',
    nextAlarmInHoursMinutes: 'Następny budzik za {hours}h {minutes}m ({time})',
    nextAlarmInMinutes: 'Następny budzik za {minutes}m ({time})',
    nextAlarmDisabled: 'Budzik jest obecnie wyłączony',
    snoozedStatusTemplate: 'Drzemka — zadzwoni ponownie za {minutes}m',
    ringingBannerAria: 'Radiobudzik Dzwoni',
    ringingTitle: 'Dzień Dobry — Budzik Wschód Słońca',
    ringingStationSubtitle: 'Łagodne narastanie: {station}',
    ringingFallbackActiveBadge: 'Tryb Awaryjny 0-MB Offline Aktywny',
    snoozeButtonTemplate: 'Drzemka {minutes}m',
    dismissAwakeButton: 'Już Nie Śpię (Stop)',
  },
};
