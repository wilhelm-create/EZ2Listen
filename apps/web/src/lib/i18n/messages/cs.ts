import type { SiteDictionary } from '../types';

export const CS_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Světová rádia bez reklam a zvukové kulisy pro spánek',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Minimalistické světové rádio bez reklam, bezztrátové stanice FLAC a offline zvukové kulisy pro cestování a spánek — zdarma pro každého na iOS, Androidu, macOS a Windows 11.',
    ogTitle: 'EZ2Listen — Světová rádia bez reklam a zvukové kulisy pro spánek',
    ogDescription:
      'Minimalistické světové rádio bez reklam, bezztrátové stanice FLAC a 100% offline zvukové kulisy pro cestování a spánek — zdarma a open-source.',
    twitterTitle: 'EZ2Listen — Světová rádia bez reklam a zvukové kulisy pro spánek',
    twitterDescription:
      'Minimalistické světové rádio bez reklam a offline zvukové kulisy pro cestování a spánek — zdarma a open-source.',
    downloadTitle: 'Stáhnout a nainstalovat EZ2Listen — PWA pro iOS, Android, macOS a Windows 11 Studio',
    downloadDescription:
      'Nainstalujte si EZ2Listen jedním kliknutím jako offline PWA na iOS, Android a macOS, nebo si stáhněte open-source aplikaci Windows 11 Native Studio (EZ2Listen.exe) se světovými rádii FLAC, lokálním 127.0.0.1 StreamProxy, 10pásmovým ekvalizérem, 5min Live DVR a exportem pro OBS.',
    privacyTitle: 'Ochrana soukromí a právní informace — EZ2Listen',
    privacyDescription:
      'Zásady ochrany osobních údajů, podrobnosti o lokálním úložišti, integrace přehrávače do průvodců EZ2Stay a právní informace o provozovateli služby EZ2Listen.',
    embedTitle: 'Vložený přehrávač EZ2Listen',
    embedDescription: 'Vložitelný přehrávač rádií bez reklam a procedurálních zvukových kulis bez licenčních poplatků.',
  },
  common: {
    switchToLight: 'Přepnout na světlý režim',
    switchToDark: 'Přepnout na tmavý režim',
    backToRadio: 'Zpět na rádio',
    navPrivacy: 'Soukromí',
    navDownload: 'Stáhnout',
    languageLabel: 'Jazyk',
    selectLanguage: 'Vybrat jazyk',
    close: 'Zavřít',
    play: 'Přehrát',
    pause: 'Pozastavit',
    mute: 'Ztlumit',
    unmute: 'Zapnout zvuk',
    stationSingular: 'stanice',
    stationPlural: 'stanic',
    liveStationSingular: 'živá stanice',
    liveStationPlural: 'živých stanic',
    trackSingular: 'skladba',
    trackPlural: 'skladeb',
    matchSingular: 'shoda',
    matchPlural: 'shod',
    activeBadge: 'Aktivní',
  },
  player: {
    sleepOff: 'Časovač: Vyp.',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Časovač vypnutí',
    searchPlaceholder: 'Hledat stanice, žánry nebo kapely...',
    searchAria: 'Hledat stanice, žánry nebo kapely',
    openEqualizerAria: 'Otevřít 10pásmový ekvalizér',
    openVisualizerAria: 'Otevřít celoobrazovkový hudební vizualizér',
    openVisualizerLabel: 'Vizualizace',
    openLikedSongsAria: 'Otevřít oblíbené skladby',
    accountSignedInAria: 'Účet: {email}',
    accountSignedInTitle: 'Synchronizováno s {email}',
    signInAndSync: 'Přihlásit a synchronizovat',
    signInShort: 'Přihlásit',
    installApp: 'Nainstalovat aplikaci',
    radioHeading: 'Rádio',
    radioSubtitle: 'Světové stanice bez reklam a offline zvukové kulisy pro spánek — zdarma pro každého.',
    offlineBadge: 'Offline / Režim letadlo — Procedurální zvukové kulisy aktivní',
    stayWelcomePrefix: 'Vítejte, hosté ubytování',
    stayWelcomeSuffix: '— užijte si během pobytu bezplatný poslech bez reklam.',
    dismissWelcomeAria: 'Skrýt uvítací zprávu',
    dockAria: 'Ovládání přehrávače zvuku',
    chooseCategoryPrompt: 'Vyberte kategorii pro poslech',
    connecting: 'Připojování...',
    dockIdleSubtitle: 'Světová rádia bez reklam a offline zvukové kulisy pro spánek',
    nextStation: 'Další stanice',
    saveStationToFavorites: 'Uložit stanici do oblíbených',
    removeStationFromFavorites: 'Odebrat stanici z oblíbených',
    likeCurrentTrack: 'Přidat aktuální skladbu k oblíbeným',
    shareCurrentTrack: 'Sdílet aktuální skladbu',
    volumeAria: 'Hlasitost',
    eqTitle: '10pásmový ekvalizér',
    eqDspActive: '10pásmový DSP aktivní na aktuálním streamu',
    eqDspSupported: 'Aktivní pro zvukové kulisy a streamy s CORS',
    eqCloseAria: 'Zavřít ekvalizér',
    eqPresetLabel: 'Studiová předvolba',
    eqBandGainAria: 'Zisk pásma {hz} Hz',
    eqPresets: {
      flat: 'Plochý (Referenční)',
      'vocal-clarity': 'Čistota vokálů',
      'warm-bass': 'Teplé basy',
      'late-night': 'Noční poslech',
      'jazz-club': 'Jazzový klub',
      'classical-hall': 'Koncertní sál',
      electronic: 'Elektronika',
      'rock-punch': 'Rockový náboj',
      'podcast-voice': 'Podcast a mluvené slovo',
      'audiophile-v': 'Audiofilské V',
    },
    manualAdSkipReason: 'Ruční přeskočení reklamy',
    commercialBreakReason: 'Zjištěn reklamní blok',
    stationGainLabel: 'Korekce hlasitosti stanice',
    stationGainReset: 'Obnovit',
    stationGainAria: 'Korekce hlasitosti stanice v decibelech',
    stationGainNoStation: 'Vyberte stanici pro úpravu',
    crossfadeLabel: 'Plynulý přechod stanic',
    crossfadeOff: 'Vypnuto',
  },
  browser: {
    stationBrowserAria: 'Prohlížeč stanic',
    radioCategoriesAria: 'Kategorie rádií',
    radioCategoriesListAria: 'Kategorie rádií',
    categoriesTablistAria: 'Kategorie',
    subtitleFlacLossless: '{brand} · Bezztrátový FLAC',
    subtitleOfflineSoundscape: 'Offline kulisa · 0 MB',
    subtitleZeroTalk: '{brand} · 0 % mluveného slova',
    subtitleLiveStream: 'Živý přenos',
    yourFavoriteStations: 'Vaše oblíbené stanice',
    savedCount: '{count} uloženo',
    playingNow: 'Právě hraje',
    unpinStationAria: 'Odepnout {name}',
    pinStationAria: 'Připnout {name}',
    removeFromFavoritesTitle: 'Odebrat z oblíbených',
    saveToFavoritesTitle: 'Uložit do oblíbených',
    unpinStationTitle: 'Odepnout stanici',
    pinStationTitle: 'Připnout stanici',
    featuredLive: 'Doporučené živě',
    statusLive: 'Živě',
    statusListen: 'Poslouchat',
    browseByCategory: 'Procházet podle kategorie',
    loadingLocalStations: 'Načítání místních stanic...',
    backToCategories: 'Kategorie',
    localRadioFallback: 'Místní rádio',
    discoveringLocalStations: 'Vyhledávání oblíbených stanic v zemi {country}...',
    popularStationsSummary: 'Oblíbené: {count} {stationWord} · {source}',
    selectedCountrySource: 'Vybraná země',
    yourLocationSource: 'Vaše poloha',
    discoveringLiveCategory: 'Vyhledávání živých stanic v kategorii {category}...',
    searchResultsTitle: 'Výsledky vyhledávání',
    searchingGlobalDirectory: 'Prohledávání světového katalogu (nalezeno {count})...',
    searchingIndicator: 'Vyhledávání...',
    emptyLocalTitle: 'Pro zemi {country} nebyly nalezeny žádné živé místní stanice.',
    emptyLocalHint: 'Zkuste nahoře vybrat jinou zemi nebo prohlížet jinou kategorii.',
    emptySearchTitle: 'Žádné živé stanice neodpovídají dotazu.',
    emptySearchHint: 'Zkuste jinou stanici, žánr nebo název kapely, případně se vraťte ke všem kategoriím.',
    browseGenreLabel: 'Procházet žánr:',
    bandMatchAria: 'Shoda interpreta: {name}',
    artistMatchGenre: 'Nalezený interpret · {genre}',
    directArtistRadio: 'Přímé rádio interpreta a stanice žánru {genre}',
    liveSimilarMusic: 'Živé stanice žánru {genre} hrající podobnou hudbu',
    browseCategoryButton: 'Procházet {category}',
    stopPreviewAria: 'Zastavit ukázku {title}',
    previewTrackAria: 'Přehrát ukázku {title}',
    albumsHeading: 'Alba',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Otevřít album {title}',
    moreGenresButton: 'Další žánry',
    moreGenreActivePrefix: 'Další: {title}',
    moreGenresModalAria: 'Další hudební žánry',
    moreGenresSubtitle: '{count} světových hudebních žánrů · katalog živých rádií',
    closeGenresAria: 'Zavřít žánry',
    searchGenresPlaceholder: 'Hledat žánry — Tango, Salsa, Blues, 80. léta...',
    filterGenresAria: 'Filtrovat žánry',
    clearGenreFilterAria: 'Vymazat filtr žánrů',
    genreGroupsAria: 'Skupiny žánrů',
    allGroups: 'Vše',
    noGenreMatches: 'Žádný žánr neodpovídá dotazu',
    noGenreMatchesHint: 'Vyhledejte místo toho živé rozhlasové stanice a kapely po celém světě.',
    searchLiveStationsFor: 'Vyhledat živé stanice a kapely pro',
    moreGenresFooterTip:
      'Hledáte konkrétní stanici? Použijte horní vyhledávací pole a objevujte živá rádia z celého světa.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill a Lo-Fi',
        subtitle: 'Pohodové beaty, chillhop a jemné rytmy',
      },
      'sleep-rain': {
        title: 'Spánek a déšť',
        subtitle: 'Hnědý a růžový šum, déšť a klid',
      },
      'jazz-lounge': {
        title: 'Jazz a Lounge',
        subtitle: 'Čistý švýcarský jazz, FIP a soul',
      },
      'classical-piano': {
        title: 'Klasika a klavír',
        subtitle: 'Smyčce ve FLAC, WQXR a neoklasika',
      },
      'travel-flight': {
        title: 'Cestování a let',
        subtitle: 'Offline maska kabiny, potok a soustředění',
      },
      'indie-rock': {
        title: 'Indie a Rock',
        subtitle: 'Radio Paradise FLAC, KEXP a FIP',
      },
      'electronic-synth': {
        title: 'Elektronika a Synth',
        subtitle: 'FIP Electro, Nightride a NTS',
      },
      'world-pop': {
        title: 'Světová hudba, Soul a Pop',
        subtitle: 'Světové rytmy, FIP, dublab a Swiss Pop',
      },
      'local-radio': {
        title: 'Místní rádio',
        subtitle: 'Oblíbené stanice ve vaší zemi',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino a tanec',
      'Roots, Soul & Rhythm': 'Kořeny, Soul a rytmus',
      'Rock, Metal & Folk': 'Rock, Metal a Folk',
      'Electronic & Club': 'Elektronika a klubová scéna',
      'Classical, Stage & Vocal': 'Klasika, scéna a vokály',
      'Decades & Global': 'Dekády a svět',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Stanice s argentinským tangem, milongou a bandoneonem',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano a tropické perkuse',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova z Ria, samba jazz a MPB',
      },
      latin: {
        title: 'Latino a Bachata',
        subtitle: 'Bachata, merengue, cumbia a latinskoamerické rytmy',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Španělská kytara, cante jondo a sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton a latino kluby',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta, chicagské, elektrické i akustické blues',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Klasický Motown, neo-soul a hluboký soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk 70. let, boogie a vzácné groove nahrávky',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Současné R&B, hladké vokály a R&B 90. let',
      },
      reggae: {
        title: 'Reggae a Dub',
        subtitle: 'Roots reggae, dub a jamajský sound system',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, undergroundové beaty a rapové klasiky',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife a africké rytmy',
      },
      'classic-rock': {
        title: 'Klasický rock',
        subtitle: 'Albový rock 60.–80. let a kytarové hymny',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progresivní, doom a symfonický metal',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Klasický punk, post-punk a garage rock',
      },
      country: {
        title: 'Country a Americana',
        subtitle: 'Outlaw country, bluegrass a Americana',
      },
      folk: {
        title: 'Folk a akustika',
        subtitle: 'Písničkáři, akustická hudba a tradiční folk',
      },
      celtic: {
        title: 'Keltská hudba',
        subtitle: 'Irská, skotská a bretonská tradiční hudba',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house a klubová klasika',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, detroitské a berlínské undergroundové techno',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vokální trance, progressive a uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle a breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Vesmírný ambient, drony a hluboká atmosféra',
      },
      disco: {
        title: 'Disco a Nu-Disco',
        subtitle: 'Disco 70. let, Italo disco a Nu-Disco',
      },
      opera: {
        title: 'Opera',
        subtitle: 'Árie, bel canto a symfonický zpěv',
      },
      baroque: {
        title: 'Baroko',
        subtitle: 'Bach, Vivaldi, cembalo a stará hudba',
      },
      soundtracks: {
        title: 'Filmová a herní hudba',
        subtitle: 'Filmové soundtracky, anime a hudba z videoher',
      },
      chanson: {
        title: 'Šanson a kabaret',
        subtitle: 'Francouzský šanson, akustická kavárna a kabaret',
      },
      gospel: {
        title: 'Gospel a sbory',
        subtitle: 'Gospelové sbory, spirituály a duchovní zpěv',
      },
      '60s': {
        title: 'Oldies 60. let',
        subtitle: 'Rock & roll, beat a Motown šedesátých let',
      },
      '70s': {
        title: 'Klasika 70. let',
        subtitle: 'Rock, soul, disco a jemné hity sedmdesátých let',
      },
      '80s': {
        title: 'Hity 80. let a Wave',
        subtitle: 'Synth-pop, nová vlna a retro osmdesátých let',
      },
      '90s': {
        title: 'Návrat do 90. let',
        subtitle: 'Grunge, eurodance a R&B devadesátých let',
      },
      kpop: {
        title: 'K-Pop a J-Pop',
        subtitle: 'Korejský pop, japonský city pop a J-Rock',
      },
      bollywood: {
        title: 'Bollywood a indická hudba',
        subtitle: 'Hindská filmová hudba, klasický sitár a ghazaly',
      },
      arabic: {
        title: 'Arabská a orientální hudba',
        subtitle: 'Tarab, oud, rai a blízkovýchodní melodie',
      },
      greek: {
        title: 'Řecká a středomořská',
        subtitle: 'Laiko, rebetiko a zvuky egejských ostrovů',
      },
      meditation: {
        title: 'Meditace a jóga',
        subtitle: 'Všímavost, léčivé mísy a zenové zvukové kulisy',
      },
      'flac-lossless': {
        title: 'Bezztrátový FLAC',
        subtitle: 'Audiofilské 16/24bitové streamy FLAC bez reklam',
      },
      'generative-music': {
        title: '0-MB generativní hudba',
        subtitle: 'Nekonečné offline procedurální plochy, Rhodes a mísy',
      },
      balkan: {
        title: 'Balkánský a východní folk',
        subtitle: 'Balkánská dechovka, rumunské kořeny a východoevropský folk',
      },
      synthwave: {
        title: 'Synthwave a Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth a retro neon',
      },
      'deep-focus': {
        title: 'Hluboké soustředění a programování',
        subtitle: 'Binaurální 40Hz vlny, hluboký vesmír a streamy pro flow',
      },
      'cafe-bistro': {
        title: 'Kavárna a bistro',
        subtitle: 'Útulný kavárenský šum, praskot vinylu a akustický lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Generativní ambientní drift (0-MB hudba)',
        description:
          'Nekonečné asynchronní pentatonické plochy a teplé dozvuky — bez opakování, 100% vhodné do recepcí.',
      },
      'gen-lofi-rhodes': {
        name: 'Generativní Lo-Fi Rhodes (0-MB hudba)',
        description:
          'Algoritmické jazzové akordy elektrického piana FM, jemné metličky a hřejivý prach vinylu — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Harmonický podkres hlubokého vesmíru (0-MB hudba)',
        description:
          'Minimalistický subbasový dron a krystalické harmonické odlesky navržené pro programování a hlubokou práci.',
      },
      'gen-singing-bowls': {
        name: 'Tibetské zpívající mísy (0-MB hudba)',
        description:
          'Modální akustické harmonické tóny bronzových mís a jemné meditační zvonky pro wellness, jógu a večerní zklidnění.',
      },
      'brown-noise': {
        name: 'Hnědý šum (Štít pro spánek v pokoji)',
        description:
          'Hluboký, teplý nízkofrekvenční šum navržený k zamaskování okolních zvuků z místnosti a chodby.',
      },
      'soft-rain': {
        name: 'Jemný déšť',
        description:
          'Něžná filtrovaná textura deště s jemnými přirozenými vlnami pro odpočinek a čtení.',
      },
      'ocean-waves': {
        name: 'Vlny oceánu',
        description: 'Pomalý rytmický pobřežní příboj syntetizovaný v reálném čase pro hlubokou relaxaci.',
      },
      'warm-fireplace': {
        name: 'Teplý krb',
        description: 'Útulné hučení ohniště s jemným přirozeným praskáním pro večerní atmosféru.',
      },
      'binaural-40hz': {
        name: '40Hz binaurální soustředění',
        description:
          'Jemná nosná binaurální vlna v pásmu gama nad měkkým vzdušným šumem pro hluboké soustředění.',
      },
      'pink-noise': {
        name: 'Růžový šum (Vyvážení pro hotely a lehký spánek)',
        description:
          'Vyvážený šum 1/f s teplou dolní propustí navržený pro hotelové pokoje a citlivé spáče.',
      },
      'cabin-flight': {
        name: 'Maska kabiny letadla (Soustředění a spánek v letadle)',
        description:
          'Hladký nízkofrekvenční filtr hluku kabiny maskující hlasy, hlášení a turbulence během letu.',
      },
      'mountain-creek': {
        name: 'Alpský potok a vánek (Chata a glamping)',
        description:
          'Modulovaný průtok horské vody s jemným horským vánkem pro chaty, sruby a glamping.',
      },
      'rain-on-tent': {
        name: 'Déšť na stanu / střeše chaty',
        description:
          'Rezonanční dopad dešťových kapek na napnuté plátno a dřevěnou střechu pro glamping, chaty a hluboký odpočinek.',
      },
      'night-train': {
        name: 'Noční vlak / Lůžkový vůz',
        description:
          'Jemné hučení podvozku a rytmický klapot kolejnic pro noční vlaky a pozdní soustředění.',
      },
      'distant-thunder': {
        name: 'Vzdálená bouřka',
        description:
          'Vyrovnaný večerní déšť doprovázený teplým vzdáleným hřměním v údolí.',
      },
      'cozy-bistro': {
        name: 'Útulný šum kavárny / bistra',
        description:
          'Nesrozumitelný teplý ruch kavárny s jemným cinkáním šálků — ideální pro samostatnou práci nebo jako vrstva k rádiu.',
      },
      'summer-crickets': {
        name: 'Letní noční cvrčci',
        description: 'Jemní stereofonní cvrčci letního večera nad hřejivým podkladem horského vánku.',
      },
      'vinyl-crackle': {
        name: 'Teplý praskot vinylu',
        description:
          'Jemný analogový šum gramofonové desky a páskové teplo — ideální jako vrstva přes jazzové nebo klasické rádio.',
      },
      'white-noise': {
        name: 'Bílý šum (Celospektrální maska)',
        description:
          'Čistý celospektrální maskovací šum změkčený nad 10 kHz pro úlevu od tinnitu a spánek dětí.',
      },
      'green-noise': {
        name: 'Zelený šum (Přírodní střední pásmo)',
        description:
          'Přírodně laděný šum ve středním pásmu 500 Hz pro soustředění s ADHD, čtení a klidný spánek.',
      },
      'binaural-4hz-sleep': {
        name: '4Hz spánkové vlny théta',
        description:
          'Jemná binaurální stimulace 4 Hz delta/théta nad teplým hnědým šumem pro hluboký regenerační spánek.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Vybrat zemi pro místní rádio',
    modalTitle: 'Země pro místní rádio',
    modalSubtitle: 'Automaticky zjištěno z vaší polohy, nebo vyberte libovolnou zemi ručně',
    closeAria: 'Zavřít výběr země',
    autoDetect: 'Automaticky zjistit mou polohu',
    autoDetectWithCountry: 'Automaticky zjistit mou polohu · {flag} {country}',
    searchPlaceholder: 'Hledat země — Česko, Německo, Japonsko, USA...',
    searchAria: 'Hledat země',
    clearFilterAria: 'Vymazat filtr zemí',
    regionsAria: 'Regiony světa',
    allRegions: 'Vše',
    regions: {
      Europe: 'Evropa',
      Americas: 'Amerika',
      'Asia & Pacific': 'Asie a Tichomoří',
      'Middle East & Africa': 'Blízký východ a Afrika',
    },
    noCountryMatchesPrefix: 'Žádná země neodpovídá dotazu',
    noCountryMatchesHint:
      'Zkuste hledat podle celého názvu země nebo dvoupísmenného kódu (např. CZ, DE, JP, FR).',
  },
  likedDrawer: {
    title: 'Oblíbené skladby',
    savedLocally: 'Uloženo lokálně: {count} {trackWord}',
    closeAria: 'Zavřít panel oblíbených skladeb',
    searchPlaceholder: 'Hledat v oblíbených skladbách...',
    exportLabel: 'Export:',
    emptyTitle: 'Zatím žádné oblíbené skladby',
    noMatchesTitle: 'Žádné odpovídající skladby',
    emptyHint: 'Klepněte během poslechu na tlačítko srdce v liště přehrávače a skladby si uložte.',
    removeSongAria: 'Odebrat {title}',
    stopPreview: 'Zastavit ukázku',
    preview30s: '30s ukázka',
    tabLiked: 'Oblíbené skladby',
    tabRecent: 'Nedávno hrané',
    recentSubtitle: '{count} {trackWord} v místním deníku',
    recentSearchPlaceholder: 'Hledat v nedávno hraných...',
    recentEmptyTitle: 'Zatím žádné nedávno hrané skladby',
    recentEmptyHint: 'Živé rozhlasové skladby se zde zobrazují automaticky, abyste si je mohli jedním klepnutím uložit.',
    clearHistory: 'Vymazat historii',
    confirmClear: 'Potvrdit vymazání',
    cancelClear: 'Zrušit',
    likeSongAria: 'Přidat {title} do oblíbených',
    unlikeSongAria: 'Odebrat {title} z oblíbených',
    justNow: 'Právě teď',
    minutesAgo: 'před {minutes} min',
    hoursAgo: 'před {hours} h',
    exportCsvAria: 'Stáhnout CSV',
    exportM3u8Aria: 'Stáhnout playlist M3U8',
    openInLabel: 'Otevřít v...',
    openInTrackAria: 'Otevřít {title} ve streamovacích službách',
    openOnPlatformAria: 'Otevřít {title} na {platform}',
  },
  shareModal: {
    dialogAria: 'Sdílet právě hranou skladbu',
    title: 'Sdílet kartu právě hrané skladby',
    closeAria: 'Zavřít okno sdílení',
    copyPng: 'Kopírovat PNG',
    pngCopied: 'PNG zkopírováno',
    textCopied: 'Text zkopírován',
    downloadPng: 'Stáhnout PNG',
    shareDirectlyVia: 'Sdílet přímo přes',
  },
  installModal: {
    triggerNative: 'Instalace webové / mobilní PWA jedním kliknutím',
    triggerFallback: 'Nainstalovat PWA (iOS · Android · macOS)',
    dialogAria: 'Nainstalovat aplikaci EZ2Listen',
    title: 'Nainstalovat aplikaci EZ2Listen',
    subtitle: 'Bezplatná PWA · Funguje offline v letadle',
    closeAria: 'Zavřít okno instalace',
    description:
      'Přidejte si EZ2Listen na plochu nebo domovskou obrazovku pro okamžité spuštění na celou obrazovku, ovládání přehrávání ze zamčené obrazovky a 100% offline zvukové kulisy pro cestování a spánek v režimu letadlo.',
    installedBanner: 'EZ2Listen je nainstalováno! Nyní aplikaci můžete spustit z domovské obrazovky.',
    oneTapTitle: 'Přímá instalace jedním klepnutím je připravena',
    oneTapDesc:
      'Podporováno v prohlížečích Chrome, Edge, Brave a na Androidu. Čistá instalace bez obchodu s aplikacemi.',
    openingPrompt: 'Otevírání výzvy k instalaci...',
    installNow: 'Nainstalovat aplikaci nyní',
    iosTitle: 'iPhone a iPad (Safari — 2 rychlé kroky)',
    iosStep1Prefix: 'Klepněte na tlačítko',
    iosStep1Share: 'Sdílet',
    iosStep1Suffix: 'na panelu nástrojů prohlížeče Safari.',
    iosStep2Prefix: 'Posuňte se níže a klepněte na',
    iosStep2AddToHome: 'Přidat na plochu',
    iosStep2Middle: ', poté klepněte na',
    iosStep2Add: 'Přidat',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge a Brave',
    otherBrowsersDescPrefix: 'Otevřete nabídku prohlížeče (',
    otherBrowsersDescMiddle1: 'nebo ikonu v adresním řádku) a vyberte',
    otherBrowsersInstallApp: 'Nainstalovat aplikaci',
    otherBrowsersDescOr: 'nebo',
    otherBrowsersAddToHome: 'Přidat na plochu',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: 'Obsahuje 8 offline zvukových kulis',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Účet a synchronizace Google Drive',
    title: 'Osobní synchronizace',
    subtitle: 'Data aplikace Google Drive · Žádná databáze na serveru',
    closeAria: 'Zavřít okno účtu',
    dismissAuthNoticeAria: 'Skrýt upozornění přihlášení',
    favoriteStationsLabel: 'Oblíbené stanice',
    likedSongsLabel: 'Oblíbené skladby',
    checkingSession: 'Ověřování relace Google...',
    statusSyncing: 'Synchronizace',
    statusOffline: 'Offline',
    statusError: 'Chyba',
    statusSynced: 'Synchronizováno',
    statusSyncedAt: 'Synchronizováno v {time}',
    syncNow: 'Synchronizovat nyní',
    signOut: 'Odhlásit se',
    signingOut: 'Odhlašování...',
    signedOutHeading: 'Synchronizujte oblíbené na všech zařízeních zdarma',
    signedOutBodyPrefix:
      'Vaše připnuté rozhlasové stanice, oblíbené skladby a nastavení ekvalizéru jsou uloženy na vašem osobním účtu Google Drive v soukromé skryté složce',
    signedOutBodySuffix:
      '. EZ2Listen nemá přístup k žádným dalším souborům na vašem Google Drive a na svých serverech neukládá žádná uživatelská data.',
    continueWithGoogle: 'Pokračovat přes Google',
    notConfiguredBanner:
      'Přihlášení přes Google zatím není na tomto serveru nakonfigurováno. Vaše oblíbené položky jsou uloženy lokálně v tomto prohlížeči a kdykoli je můžete přenést pomocí zálohy JSON níže.',
    localBackupTitle: 'Místní záložní soubor',
    exportBackup: 'Exportovat zálohu (.json)',
    importBackup: 'Importovat zálohu (.json)',
    importBackupInputAria: 'Importovat záložní soubor JSON',
    backupMergedOk: 'Záloha byla bez problémů sloučena s vašimi stanicemi a oblíbenými skladbami.',
    backupImportFallbackError: 'Záložní soubor se nepodařilo importovat.',
    backupReadError: 'Vybraný soubor se nepodařilo přečíst.',
    authErrors: {
      not_configured:
        'Přihlášení přes Google zatím není na tomto serveru nakonfigurováno. Stále můžete používat místní oblíbené položky a zálohu JSON.',
      cancelled: 'Přihlášení přes Google bylo zrušeno.',
      invalid_state: 'Ověření přihlášení vypršelo. Zkuste se prosím přihlásit znovu.',
      oauth_failed: 'Přihlášení přes Google se nepodařilo dokončit. Zkuste to prosím znovu.',
      default: 'Přihlášení přes Google selhalo. Zkuste to prosím znovu.',
    },
    syncErrors: {
      sessionExpired: 'Vaše relace Google vypršela. Přihlaste se prosím znovu.',
      unableToSync: 'Nyní se nelze synchronizovat s Google Drive. Místní změny zůstávají v bezpečí.',
      cloudSaveFailed: 'Uložení do cloudu se nezdařilo. Pokus bude automaticky opakován.',
      invalidJson: 'Vybraný soubor není platný soubor JSON.',
      invalidFormat: 'Soubor neodpovídá formátu zálohy EZ2Listen.',
      importedLocalUploadFailed: 'Importováno lokálně, ale nahrání na Google Drive selhalo.',
    },
  },
  footer: {
    sectionAria: 'O aplikaci EZ2Listen a platformě EZ2Stay',
    builtAndSponsoredBy: 'Vytvořeno a sponzorováno službou',
    ez2stayTagline:
      '— bezplatná platforma pro ubytovací zařízení a hosty: hostely, apartmány, chaty, hotely a glampingy po celém světě.',
    hostCta:
      'Spravujete ubytování? Nabídněte hostům bezplatný poslech bez reklam a chytrý digitální průvodce →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Oficiální sociální kanály EZ2Listen',
    analyticsPreferences: 'Předvolby analytiky',
    footerNavAria: 'Navigace v zápatí',
    navRadio: 'Rádio',
    navInstall: 'Instalace',
    navPrivacy: 'Soukromí a právo',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA A WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Poslouchejte kdekoli — zdarma a Open Source',
    heroDescPart1:
      'Nainstalujte si EZ2Listen jedním kliknutím na iOS, Android nebo macOS pro offline cestovní zvukové kulisy v režimu letadlo a ovládání na zamčené obrazovce — nebo spusťte',
    heroDescPart2: 've Windows 11 s lokálním',
    heroDescPart3:
      'StreamProxy, univerzálním 10pásmovým ekvalizérem, 5minutovým Live DVR a záznamem 30 sekund zpětně.',
    downloadWinCta: 'Stáhnout EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Otevřít webové rádio',
    platformsAria: 'Mobilní a webové platformy PWA',
    iosBadge: 'iOS a iPadOS',
    iosTitle: 'PWA pro iPhone a iPad',
    iosDescPrefix: 'Otevřete',
    iosDescInSafari: 'v Safari, klepněte na',
    iosDescShare: 'Sdílet',
    iosDescAddToHome: 'Přidat na plochu',
    iosDescSuffix:
      '. Obsahuje celoobrazovkový samostatný režim, ovládání MediaSession na zamčené obrazovce a 8 offline zvukových kulis pro režim letadlo.',
    androidBadge: 'Android na 1 klepnutí',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Nainstalujte jediným klepnutím volbou',
    androidDescInstallApp: 'Nainstalovat aplikaci',
    androidDescSuffix:
      '— bez potřeby účtu v obchodě s aplikacemi. Ukládá procedurální kulisy pro spánek a let lokálně pro lety bez datového připojení.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'macOS a desktopová webová aplikace',
    desktopWebDesc:
      'Spusťte přímo v libovolném moderním prohlížeči nebo nainstalujte jako okno PWA do Docku na macOS (Safari, Chrome, Arc, Brave, Edge) s bezztrátovým streamováním FLAC a 10pásmovým ekvalizérem.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Nevyžaduje žádné cloudové účty. Veškerá nastavení, oblíbené skladby, vlastní streamy i záznamy DVR zůstávají 100% lokálně ve vašem počítači.',
    verifySha256: 'Ověřit SHA256SUMS.txt',
    installerTitle: 'Instalátor Windows (NSIS Setup)',
    installerBadge: 'Doporučeno',
    installerDesc:
      'Standardní instalátor pro Windows 11 x64 se zástupcem v nabídce Start, integrací do oznamovací oblasti a volitelným spuštěním po přihlášení.',
    installerCta: 'Stáhnout instalátor (.exe)',
    portableTitle: 'Přenosná verze (Portable)',
    portableBadge: 'Bez instalace',
    portableDesc:
      'Jediný samostatný spustitelný soubor, který běží přímo z libovolné složky nebo USB disku bez úprav systémových souborů.',
    portableCta: 'Stáhnout verzi Portable (.exe)',
    ossAria: 'Ověřitelnost otevřeného zdrojového kódu',
    ossBadge: 'APACHE-2.0 · NULOVÁ TELEMETRIE',
    ossTitle: '100% Open Source na GitHubu (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Nedůvěřujte uzavřeným binárním souborům jako černé skříňce. Každý řádek webové PWA, poskytovatelů bez reklam, procedurálních zvukových kulis Web Audio i desktopového studia Electron pro Windows 11 je veřejný, auditovatelný a sestavovaný v reprodukovatelných procesech GitHub Actions se souborem',
    ossDescSuffix: 'pro ověření kontrolních součtů.',
    ossCta: 'Prohlédnout zdrojový kód na GitHubu',
    featuresAria: 'Funkce Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Rozhraní Windows 11 Mica a Mini-Player',
        description:
          'Nativní bezrámečková skleněná estetika s dynamickým tónováním podle obalu alba, plovoucím oknem Mini-Player vždy nahoře a okamžitým spuštěním.',
        badge: 'Nativní Win11',
      },
      streamProxy: {
        title: 'Lokální 127.0.0.1 StreamProxy',
        description:
          'Streamy procházejí přísně lokální zpětnou proxy ve vašem počítači, což odemyká Web Audio DSP bez omezení CORS a přesné čtení metadat ICY.',
        badge: 'Pouze Loopback',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC a světový katalog bez reklam',
        description:
          'Bezztrátové streamy FLAC a AAC ze stanic Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride a navíc z Radio Browser i vlastních URL.',
        badge: 'Bezztrátový FLAC',
      },
      parametricEq: {
        title: 'Univerzální 10pásmový parametrický ekvalizér',
        description:
          'Plnohodnotný ekvalizér BiquadFilter 32 Hz – 16 kHz se studiovými předvolbami a funkcí Smart Loudness funguje na každém streamu včetně Icecast a HLS.',
        badge: '10pásmový DSP',
      },
      liveDvr: {
        title: '5minutové zpětné přetáčení Live DVR',
        description:
          'Průběžná lokální kruhová vyrovnávací paměť umožňuje vrátit se u jakékoli živé stanice až o 5 minut zpět, aniž by vám unikl jediný tón.',
        badge: 'Vyrovnávací paměť 300 s',
      },
      clipRecorder: {
        title: 'Záznamník s 30sekundovou předvyrovnávací pamětí',
        description:
          'Zaujala vás skvělá skladba? Stiskněte Nahrát a EZ2Listen uloží předchozích 30 sekund z vyrovnávací paměti DVR přímo do složky Music/EZ2Listen Recordings.',
        badge: '30s Pre-Roll',
      },
      systemTray: {
        title: 'Oznamovací oblast a globální zkratka Ctrl+Alt+L',
        description:
          'Minimalizujte do oznamovací oblasti pro celodenní poslech. Stiskněte Ctrl+Alt+L z jakékoli hry nebo aplikace a přidejte aktuální skladbu do oblíbených s nenápadným oznámením Windows.',
        badge: 'Globální zkratky',
      },
      obsExport: {
        title: 'Export now-playing.txt pro OBS Studio',
        description:
          'Automaticky zapisuje aktuální název skladby a interpreta do lokálního souboru now-playing.txt pro překryvné vrstvy na Twitch, YouTube a Discord.',
        badge: 'Pro tvůrce',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Tento český překlad má pouze informativní charakter. V případě jakéhokoli rozporu nebo nejasnosti je právně závazná původní anglická verze Zásad ochrany osobních údajů a údajů o provozovateli.',
    badge: 'ARCHITEKTURA ZAMĚŘENÁ NA SOUKROMÍ',
    heading: 'Zásady ochrany osobních údajů a údaje o provozovateli',
    storageHeading: 'Lokální úložiště a volitelná synchronizace Google Drive',
    storageP1Part1:
      'EZ2Listen nevyžaduje žádný uživatelský účet a funguje bez jakýchkoli reklamních sledovacích nástrojů třetích stran. Ve výchozím nastavení jsou vaše oblíbené skladby, připnuté stanice, úroveň hlasitosti a předvolby ekvalizéru uloženy výhradně v úložišti',
    storageP1Part2: 'vašeho prohlížeče (nebo lokálně na disku v desktopové aplikaci pro Windows 11).',
    storageP2Part1:
      'Pokud se volitelně rozhodnete přihlásit přes Google pro synchronizaci oblíbených položek mezi zařízeními, EZ2Listen vyžaduje pouze váš základní profil (',
    storageP2Part2: ') a soukromou skrytou složku aplikací na vašem Google Drive (',
    storageP2Part3: ') pro uložení jediného souboru',
    storageP2Part4:
      'přímo na vašem vlastním Google Drive. EZ2Listen nemá přístup k žádným dalším souborům na vašem Google Drive, neukládá žádné uživatelské profily ani oblíbené položky v žádné databázi na serveru a uchovává vaši relaci OAuth v šifrovaném',
    storageP2Part5: 'souboru cookie.',
    storageP3:
      'Při přehrávání rozhlasového streamu třetí strany se váš prohlížeč připojuje přímo k oficiálnímu serveru HTTPS daného vysílatele. Procedurální zvukové kulisy pro cestování a spánek (Hnědý šum, Růžový šum, Maska kabiny letadla, Alpský potok a vánek, Jemný déšť, Vlny oceánu, Teplý krb, 40Hz binaurální soustředění) jsou syntetizovány 100% lokálně ve vašem prohlížeči pomocí Web Audio API bez jakýchkoli externích síťových požadavků.',
    hospitalityHeading: 'Pohostinství a integrace do průvodců ez2stay.com',
    hospitalityP1Part1: 'Cesta přehrávače',
    hospitalityP1Part2:
      'může být vložena do digitálních průvodců pro hosty ubytovacích zařízení, včetně objektů využívajících platformu',
    hospitalityP1Part3:
      '. Základní platforma je zdarma bez nutnosti platební karty a vložené přehrávače nikdy automaticky nespouštějí zvuk bez výslovného kliknutí hosta. Mezi vkládajícím průvodcem a službou EZ2Listen se nepředávají žádné osobní údaje hostů.',
    streamsHeading: 'Veřejné streamy třetích stran a upozornění',
    streamsP1Part1:
      'EZ2Listen slouží výhradně jako technický přehrávač a katalog: prohlížeče se připojují přímo k oficiálním veřejným zdrojovým streamům bez jakéhokoli opětovného hostování nebo zprostředkování zvuku na našich serverech. Komerční vložení pro recepce a lobby (',
    streamsP1Part2:
      ') přehrávají pouze procedurální zvukové kulisy generované v prohlížeči. Každý držitel práv nebo provozovatel stanice, který si přeje odstranit odkaz z veřejného katalogu, nás může kontaktovat na adrese',
    streamsP1Part3: '.',
    operatorHeading: 'Právní identifikace provozovatele',
    legalEntityLabel: 'Právnická osoba',
    taxIdLabel: 'Daňové identifikační číslo (CUI)',
    tradeRegisterLabel: 'Obchodní rejstřík (Reg. Com.)',
    contactEmailLabel: 'Kontaktní e-mail',
    analyticsHeading: 'Volitelná analytika šetrná k soukromí (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen funguje bez jakýchkoli reklamních trackerů, bez personalizace reklam a bez protokolování IP adres posluchačů nebo poslouchaných audio streamů. Pokud je pro toto nasazení nakonfigurováno měření GA4, ukládání analytických dat zůstává přísně zamítnuto, dokud výslovně neudělíte souhlas.',
    analyticsP2:
      'Pokud udělíte souhlas, měří se pouze anonymní souhrnné signály využití (např. kategorie stanic nebo spuštění offline zvukových kulis, výzvy k instalaci PWA a odchozí odkazy) se zapnutou anonymizací IP a vypnutou funkcí Google Signals. Svou volbu můžete kdykoli odvolat nebo změnit.',
    analyticsManageCta: 'Spravovat předvolby analytiky',
  },
  consent: {
    bannerAria: 'Předvolby soukromí a analytiky',
    title: 'Analytika šetrná k soukromí',
    description:
      'EZ2Listen funguje zcela bez reklam a bez sledování pro reklamu. Povolíte anonymní souhrnné statistiky, abychom věděli, které funkce rádií a zvukových kulis nejvíce pomáhají?',
    accept: 'Povolit analytiku',
    decline: 'Ponechat zamítnuto',
    privacyLinkLabel: 'Zásady ochrany osobních údajů',
    closeAria: 'Zavřít předvolby analytiky',
    statusGranted: 'Aktuální volba: Anonymní analytika povolena',
    statusDenied: 'Aktuální volba: Analytika zamítnuta',
  },
  aeo: {
    homeSectionAria: 'O službě EZ2Listen a často kladené otázky',
    homeBadge: 'ZNALOSTI A FAQ',
    homeTitle: 'Co je EZ2Listen?',
    homeSummary:
      'EZ2Listen je bezplatný, open-source (Apache-2.0) přehrávač světových rádií bez reklam a aplikace s offline zvukovými kulisami pro spánek od společnosti ECHIPA DE TOCILARI S.R.L., sponzorovaný platformou EZ2Stay. Streamujte bezztrátové stanice FLAC nebo lokálně v prohlížeči syntetizujte 8 procedurálních 0-MB zvukových kulis na iOS, Androidu, macOS a Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Je EZ2Listen opravdu 100% zdarma a bez reklam?',
        answer:
          'Ano. Používání služby EZ2Listen je zcela zdarma bez platební karty, bez předplatného a bez jakýchkoli vložených zvukových či bannerových reklam. Jde o open-source projekt pod licencí Apache-2.0 sponzorovaný platformou EZ2Stay.',
      },
      q2: {
        question: 'Jak fungují 0-MB offline zvukové kulisy pro spánek v režimu letadlo?',
        answer:
          'Všech 8 zvukových kulis pro cestování a spánek — Hnědý šum, Růžový šum, Maska kabiny letadla, Alpský potok a vánek, Jemný déšť, Vlny oceánu, Teplý krb a 40Hz binaurální soustředění — je syntetizováno v reálném čase přímo ve vašem zařízení pomocí Web Audio API, nevyžaduje stahování zvuku a funguje offline v režimu letadlo.',
      },
      q3: {
        question: 'Které bezztrátové stanice FLAC a světová rádia bez reklam jsou zahrnuty?',
        answer:
          'EZ2Listen vybírá bezztrátové streamy FLAC a veřejné streamy bez reklam včetně Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS a Nightride spolu s místními stanicemi podle zemí.',
      },
      q4: {
        question: 'Mohu si EZ2Listen nainstalovat na iPhone, iPad, Android nebo macOS?',
        answer:
          'Ano. EZ2Listen je instalovatelná progresivní webová aplikace (PWA). Na iPhonu nebo iPadu otevřete ez2listen.com v Safari, klepněte na Sdílet a vyberte Přidat na plochu. Na Androidu, v prohlížečích Chrome, Edge nebo na macOS klepněte na Nainstalovat aplikaci a získejte samostatný přehrávač na celou obrazovku s ovládáním na zamčené obrazovce.',
      },
      q5: {
        question: 'Obsahuje EZ2Listen časovač vypnutí a ekvalizér?',
        answer:
          'Ano. K dispozici máte vestavěný 10pásmový parametrický ekvalizér (32 Hz až 16 kHz) s 10 studiovými předvolbami a časovač vypnutí (15 až 90 minut), který před zastavením přehrávání plynule ztlumí zvuk.',
      },
      q6: {
        question: 'Mohou hostely, hotely a apartmány vložit EZ2Listen pro své hosty?',
        answer:
          'Ano. Ubytovací zařízení mohou vložit přehrávač /embed do digitálních průvodců pro hosty, včetně 100% bezlicenčního režimu bezpečného pro recepce (preset=lobby-safe) s procedurálními zvukovými kulisami a bez automatického přehrávání.',
      },
    },
    downloadSectionAria: 'Časté otázky k instalaci EZ2Listen a desktopovému studiu',
    downloadBadge: 'PRŮVODCE INSTALACÍ A FAQ',
    downloadTitle: 'Výběr mezi webovou PWA a Windows 11 Native Studio',
    downloadSummary:
      'Použijte webovou PWA na jedno kliknutí na iOS, Android, macOS a Linux pro okamžitý poslech v prohlížeči a offline zvukové kulisy v režimu letadlo, nebo si nainstalujte EZ2Listen.exe na Windows 11 pro lokální 127.0.0.1 StreamProxy DSP, 5minutové zpětné přetáčení Live DVR a export pro OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Jaké funkce navíc přináší Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio přidává skleněné rozhraní Mica, plovoucí Mini-Player vždy nahoře, lokální zpětný 127.0.0.1 StreamProxy pro 10pásmový ekvalizér bez omezení CORS na každém streamu, 5minutové zpětné přetáčení Live DVR, záznam 30 sekund zpětně, globální klávesovou zkratku Ctrl+Alt+L a export now-playing.txt pro OBS.',
      },
      q2: {
        question: 'Jak mohu ověřit, že je EZ2Listen.exe bezpečný a pravý?',
        answer:
          'Každý instalátor NSIS pro Windows 11 i přenosná verze Portable jsou sestavovány transparentně prostřednictvím reprodukovatelných procesů GitHub Actions z veřejného repozitáře wilhelm-create/EZ2Listen pod licencí Apache-2.0 a publikovány s kontrolními součty SHA256SUMS.txt.',
      },
      q3: {
        question: 'Potřebuji k instalaci EZ2Listen na mobilu účet v obchodě s aplikacemi?',
        answer:
          'Ne. EZ2Listen se instaluje přímo z vašeho prohlížeče jako lehká PWA na iPhone, iPad, Android i macOS zcela bez obchodu s aplikacemi a bez telemetrie.',
      },
    },
  },
  embed: {
    tapToPlay: 'Klepněte pro přehrání',
    playing: 'Přehrává se',
    zeroAdsBadge: '0 % reklam',
    lobbySafeBadge: '100% bez licenčních poplatků pro recepce',
    welcomePrefix: 'Vítejte, hosté ubytování',
    welcomeSuffix: '— užijte si během pobytu i na každé cestě bezplatný poslech pro spánek a cestování bez reklam.',
    unmuteAria: 'Zapnout zvuk',
    muteAria: 'Ztlumit',
    pauseAudioAria: 'Pozastavit zvuk',
    playAudioAria: 'Přehrát zvuk',
    presetStationsAria: 'Předvolené stanice',
    presets: {
      sleep: {
        label: 'Štít pro spánek v pokoji',
        description: 'Procedurální hnědý šum, jemný déšť a ambientní drony pro nerušený spánek.',
      },
      chill: {
        label: 'Večerní pohoda',
        description: 'Jemné rytmy bez reklam, downtempo a teplé zvukové kulisy.',
      },
      jazz: {
        label: 'Ranní káva s jazzem',
        description: 'Čistý jazz bez reklam ze stanic Radio Swiss Jazz a FIP Jazz.',
      },
      classical: {
        label: 'Klasický klid',
        description: 'Nerušivá klasická hudba zcela bez reklam a bez mluveného slova.',
      },
      'lobby-safe': {
        label: 'Bezpečné pro lobby (100% bez licenčních poplatků)',
        description:
          '100% procedurální zvukové kulisy Web Audio bezpečné pro recepce a komerční prostory.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Celoobrazovkový hudební vizualizér',
    canvasAria: 'Animované plátno vizualizéru reagující na hudbu',
    liveAudioSync: 'Živá synchronizace se zvukem',
    ambientSync: 'Ambientní pulz',
    pausedStatus: 'Pozastaveno',
    enterFullscreen: 'Celá obrazovka',
    exitFullscreen: 'Ukončit celou obrazovku',
    hideHud: 'Zen režim (skrýt ovládání)',
    showHud: 'Zobrazit ovládání',
    zenHint: 'Pohněte ukazatelem nebo stiskněte H pro zobrazení ovládání',
    closeAria: 'Zavřít vizualizér',
    previousStation: 'Předchozí stanice',
    nextStation: 'Další stanice',
    modeGroupAria: 'Vizuální režim vizualizéru',
    intensityGroupAria: 'Intenzita pohybu vizualizéru',
    shortcutsHint:
      'F Celá obrazovka · M/Shift+M Režim · 1-9,0 Scéna · H Zen · Mezerník Přehrát/Pozastavit · Esc Zavřít',
    modes: {
      mix: 'Automatický mix',
      kaleidoscope: 'Kaleidoskop',
      aurora: 'Polární záře',
      prism: 'Hranol',
      nebula: 'Mlhovina',
      synthwave: 'Synthwave',
      fluid: 'Plazma',
      wave: 'Vlny',
      vortex: 'Vír',
      fireflies: 'Světlušky',
      cyberpulse: 'Kyber EQ',
      lightning: 'Bouře',
      hypercube: 'Hyperkrychle',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Klidná',
      balanced: 'Vyvážená',
      vivid: 'Výrazná',
    },
  },
  passportModal: {
    triggerLabel: 'Pas',
    triggerAria: 'Otevřít Poslechový pas',
    dialogAria: 'Soukromý Poslechový pas',
    title: 'Poslechový pas',
    subtitle: 'Uloženo 100% lokálně ve vašem prohlížeči bez sledování a cloudové telemetrie.',
    privacyBadge: '100% Lokální · Nulové sledování',
    closeAria: 'Zavřít Poslechový pas',
    adFreeHoursLabel: 'Hodiny bez reklam',
    minutesAndTracksHint: '{minutes} min · {tracks} skladeb',
    countriesVisitedLabel: 'Navštívené země',
    noCountriesYet: 'Nalaďte světové stanice a sbírejte razítka zemí',
    dataSavedLabel: 'Ušetřená data',
    zeroMbMinutesHint: '{minutes} min přes 0-MB zvuk',
    currentStreakLabel: 'Aktuální série',
    streakDaysValue: '{days} dní',
    activeDaysHint: '{days} aktivních dní',
    topStationsHeading: 'Nejposlouchanější stanice',
    topStationsEmpty: 'Poslouchejte minutu libovolnou stanici nebo zvukovou kulisu a vyplňte svůj pas.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Náhled karty 1080×1080',
    cardBrandTitle: 'POSLECHOVÝ PAS',
    downloadPng: 'Stáhnout PNG kartu',
    shareCard: 'Sdílet',
    sharedCopied: 'Souhrn pasu zkopírován',
    shareSummaryTemplate:
      'Můj Poslechový pas EZ2Listen: {hours}h rádia bez reklam napříč {countries} zeměmi ({mb} MB ušetřeno s 0-MB kulisami) — https://ez2listen.com',
    resetStats: 'Resetovat lokální statistiky',
    resetConfirmPrompt: 'Vymazat všechny lokální statistiky poslechového pasu v tomto zařízení?',
    confirmReset: 'Potvrdit reset',
    cancelReset: 'Zrušit',
  },
  pomodoro: {
    triggerLabel: 'Soustředění',
    triggerAria: 'Otevřít Časovač Pomodoro',
    activePillAria: 'Časovač Pomodoro je aktivní — klepnutím otevřete ovládání',
    dialogAria: 'Zvukový Časovač Soustředění Pomodoro',
    title: 'Časovač Soustředění Pomodoro',
    subtitle: 'Bloky soustředění bez reklam s binaurálními vlnami 40Hz a tibetskou mísou offline.',
    closeAria: 'Zavřít Časovač Pomodoro',
    phaseFocus: 'Soustředění',
    phaseShortBreak: 'Krátká Pauza',
    phaseLongBreak: 'Dlouhá Pauza',
    presetGroupAria: 'Předvolby intervalů Pomodoro',
    presetClassic: 'Klasika 25/5',
    presetClassicDesc: '25m fokus · 5m pauza',
    presetDeep: 'Hluboká Práce 50/10',
    presetDeepDesc: '50m fokus · 10m pauza',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m fokus · 3m pauza',
    presetCustom: 'Vlastní',
    presetCustomDesc: 'Nastavte minuty fokusu a pauzy',
    customFocusLabel: 'Fokus (1–180 min)',
    customBreakLabel: 'Pauza (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Spustit Fokus',
    pauseTimer: 'Pozastavit',
    resumeTimer: 'Pokračovat',
    resetTimer: 'Resetovat',
    skipPhase: 'Přeskočit Fázi',
    cycleProgressTemplate: 'Cyklus {current} z {total}',
    completedCyclesTemplate: 'Dokončeno: {count}',
    automationHeading: 'Chytrá Zvuková Automatizace',
    autoAmbienceLabel: 'Vrstva 40Hz + Jemný Déšť',
    autoAmbienceHint: 'Zapne 40Hz Binaurální fokus + Jemný déšť při práci a ztiší je během přestávky.',
    chimeLabel: 'Zvuk Tibetské Mísy',
    chimeHint: 'Jemný 2,5s tón tibetské mísy přes offline Web Audio při změně fáze.',
    seoGuideLinkLabel: 'Průvodce Pomodoro Focus Rádiem',
  },
};
