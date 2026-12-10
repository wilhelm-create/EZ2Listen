import type { SiteDictionary } from '../types';

export const HR_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Svjetski radio bez oglasa i zvučne kulise za spavanje',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Minimalistički svjetski radio bez oglasa, FLAC postaje bez gubitaka i izvanmrežne zvučne kulise za putovanja i spavanje — besplatno za sve na sustavima iOS, Android, macOS i Windows 11.',
    ogTitle: 'EZ2Listen — Svjetski radio bez oglasa i zvučne kulise za spavanje',
    ogDescription:
      'Minimalistički svjetski radio bez oglasa, FLAC postaje bez gubitaka i 100 % izvanmrežne zvučne kulise za putovanja i spavanje — besplatno i otvorenog koda.',
    twitterTitle: 'EZ2Listen — Svjetski radio bez oglasa i zvučne kulise za spavanje',
    twitterDescription:
      'Minimalistički svjetski radio bez oglasa i izvanmrežne zvučne kulise za putovanja i spavanje — besplatno i otvorenog koda.',
    downloadTitle: 'Preuzmite i instalirajte EZ2Listen — iOS, Android, macOS PWA i Windows 11 Studio',
    downloadDescription:
      'Instalirajte EZ2Listen jednim klikom kao izvanmrežni PWA na sustavima iOS, Android i macOS ili preuzmite Windows 11 Native Studio otvorenog koda (EZ2Listen.exe) uz FLAC svjetski radio, 127.0.0.1 StreamProxy, univerzalni 10-pojasni ekvilajzer, 5-minutni Live DVR i OBS izvoz.',
    privacyTitle: 'Privatnost i pravne obavijesti — EZ2Listen',
    privacyDescription:
      'Politika privatnosti, pojedinosti o lokalnoj pohrani, integracija u digitalne vodiče EZ2Stay i pravni podaci operatera za EZ2Listen.',
    embedTitle: 'EZ2Listen ugradbeni reproduktor',
    embedDescription:
      'Ugradbeni reproduktor radija bez oglasa i proceduralnih zvučnih kulisa bez autorskih naknada.',
  },
  common: {
    switchToLight: 'Prebaci na svijetli način',
    switchToDark: 'Prebaci na tamni način',
    backToRadio: 'Natrag na radio',
    navPrivacy: 'Privatnost',
    navDownload: 'Preuzimanje',
    languageLabel: 'Jezik',
    selectLanguage: 'Odaberi jezik',
    close: 'Zatvori',
    play: 'Reproduciraj',
    pause: 'Pauziraj',
    mute: 'Isključi zvuk',
    unmute: 'Uključi zvuk',
    stationSingular: 'postaja',
    stationPlural: 'postaje',
    liveStationSingular: 'postaja uživo',
    liveStationPlural: 'postaje uživo',
    trackSingular: 'pjesma',
    trackPlural: 'pjesme',
    matchSingular: 'podudaranje',
    matchPlural: 'podudaranja',
    activeBadge: 'Aktivno',
  },
  player: {
    sleepOff: 'Spavanje: Isključeno',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Mjerač vremena za spavanje',
    searchPlaceholder: 'Pretraži postaje, žanrove ili bendove...',
    searchAria: 'Pretraži postaje, žanrove ili bendove',
    openEqualizerAria: 'Otvori 10-pojasni ekvilajzer',
    openVisualizerAria: 'Otvori glazbeni vizualizator na cijelom zaslonu',
    openVisualizerLabel: 'Vizualizacija',
    openLikedSongsAria: 'Otvori omiljene pjesme',
    accountSignedInAria: 'Račun: {email}',
    accountSignedInTitle: 'Sinkronizirano s {email}',
    signInAndSync: 'Prijava i sinkronizacija',
    signInShort: 'Prijava',
    installApp: 'Instaliraj aplikaciju',
    radioHeading: 'Radio',
    radioSubtitle: 'Svjetske postaje bez oglasa i izvanmrežne zvučne kulise za spavanje — besplatno za sve.',
    offlineBadge: 'Izvanmrežno / Zrakoplovni način — Aktivne proceduralne zvučne kulise',
    stayWelcomePrefix: 'Dobrodošli, goste objekta',
    stayWelcomeSuffix: '— Uživajte u besplatnom zvuku bez oglasa tijekom boravka.',
    dismissWelcomeAria: 'Odbaci poruku dobrodošlice',
    dockAria: 'Kontrole audioreproduktora',
    chooseCategoryPrompt: 'Odaberite kategoriju za slušanje',
    connecting: 'Povezivanje...',
    dockIdleSubtitle: 'Svjetski radio bez oglasa i izvanmrežne zvučne kulise za spavanje',
    nextStation: 'Sljedeća postaja',
    saveStationToFavorites: 'Spremi postaju u favorite',
    removeStationFromFavorites: 'Ukloni postaju iz favorita',
    likeCurrentTrack: 'Označi trenutnu pjesmu kao omiljenu',
    shareCurrentTrack: 'Podijeli trenutnu pjesmu',
    volumeAria: 'Glasnoća',
    eqTitle: '10-pojasni ekvilajzer',
    eqDspActive: '10-pojasni DSP aktivan na trenutnom prijenosu',
    eqDspSupported: 'Aktivno na zvučnim kulisama i CORS prijenosima',
    eqCloseAria: 'Zatvori ekvilajzer',
    eqPresetLabel: 'Studijski predložak',
    eqBandGainAria: '{hz} Hz pojačanje',
    eqPresets: {
      flat: 'Ravno (Referenca)',
      'vocal-clarity': 'Čistoća vokala',
      'warm-bass': 'Topli bas',
      'late-night': 'Kasna noć',
      'jazz-club': 'Jazz klub',
      'classical-hall': 'Koncertna dvorana',
      electronic: 'Elektronička',
      'rock-punch': 'Rock udar',
      'podcast-voice': 'Podcast i glas',
      'audiophile-v': 'Audiofilski V-oblik',
    },
    manualAdSkipReason: 'Ručno preskakanje oglasa',
    commercialBreakReason: 'Otkrivena reklamna stanka',
    stationGainLabel: 'Podešavanje glasnoće postaje',
    stationGainReset: 'Vrati',
    stationGainAria: 'Podešavanje glasnoće po postaji u decibelima',
    stationGainNoStation: 'Odaberite postaju za podešavanje',
    crossfadeLabel: 'Prijelaz između postaja',
    crossfadeOff: 'Isključeno',
  },
  browser: {
    stationBrowserAria: 'Preglednik postaja',
    radioCategoriesAria: 'Kategorije radija',
    radioCategoriesListAria: 'Kategorije radija',
    categoriesTablistAria: 'Kategorije',
    subtitleFlacLossless: '{brand} · FLAC bez gubitaka',
    subtitleOfflineSoundscape: 'Izvanmrežna kulisa · 0 MB',
    subtitleZeroTalk: '{brand} · 0 % govora',
    subtitleLiveStream: 'Prijenos uživo',
    yourFavoriteStations: 'Vaše omiljene postaje',
    savedCount: 'Spremljeno: {count}',
    playingNow: 'Trenutno svira',
    unpinStationAria: 'Otkvači {name}',
    pinStationAria: 'Prikvači {name}',
    removeFromFavoritesTitle: 'Ukloni iz favorita',
    saveToFavoritesTitle: 'Spremi u favorite',
    unpinStationTitle: 'Otkvači postaju',
    pinStationTitle: 'Prikvači postaju',
    featuredLive: 'Istaknuto uživo',
    statusLive: 'Uživo',
    statusListen: 'Slušaj',
    browseByCategory: 'Pregledaj po kategorijama',
    loadingLocalStations: 'Učitavanje lokalnih postaja...',
    backToCategories: 'Kategorije',
    localRadioFallback: 'Lokalni radio',
    discoveringLocalStations: 'Otkrivanje popularnih postaja za {country}...',
    popularStationsSummary: 'Popularno ({count} {stationWord}) · {source}',
    selectedCountrySource: 'Odabrana država',
    yourLocationSource: 'Vaša lokacija',
    discoveringLiveCategory: 'Otkrivanje postaja uživo u kategoriji {category}...',
    searchResultsTitle: 'Rezultati pretraživanja',
    searchingGlobalDirectory: 'Pretraživanje globalnog direktorija (pronađeno: {count})...',
    searchingIndicator: 'Pretraživanje...',
    emptyLocalTitle: 'Nema pronađenih lokalnih postaja uživo za {country}.',
    emptyLocalHint: 'Pokušajte gore odabrati drugu državu ili pregledajte drugu kategoriju.',
    emptySearchTitle: 'Nema podudarnih postaja uživo.',
    emptySearchHint: 'Pokušajte s drugim nazivom postaje, žanrom ili bendom ili se vratite na sve kategorije.',
    browseGenreLabel: 'Pregledaj žanr:',
    bandMatchAria: 'Podudaranje benda: {name}',
    artistMatchGenre: 'Podudaranje izvođača · {genre}',
    directArtistRadio: 'Izravni radio izvođača i postaje žanra {genre}',
    liveSimilarMusic: 'Postaje uživo žanra {genre} sa sličnom glazbom',
    browseCategoryButton: 'Pregledaj {category}',
    stopPreviewAria: 'Zaustavi pregled za {title}',
    previewTrackAria: 'Preslušaj {title}',
    albumsHeading: 'Albumi',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Otvori album {title}',
    moreGenresButton: 'Više žanrova',
    moreGenreActivePrefix: 'Više: {title}',
    moreGenresModalAria: 'Više glazbenih žanrova',
    moreGenresSubtitle: '{count} svjetskih glazbenih žanrova · direktorij radija uživo',
    closeGenresAria: 'Zatvori žanrove',
    searchGenresPlaceholder: 'Pretraži žanrove — Tango, Salsa, Blues, 80s...',
    filterGenresAria: 'Filtriraj žanrove',
    clearGenreFilterAria: 'Očisti filtar žanrova',
    genreGroupsAria: 'Skupine žanrova',
    allGroups: 'Sve',
    noGenreMatches: 'Nema podudarnih žanrova',
    noGenreMatchesHint: 'Umjesto toga pretražite radijske postaje uživo i bendove diljem svijeta.',
    searchLiveStationsFor: 'Pretraži postaje uživo i bendove za',
    moreGenresFooterTip:
      'Tražite određenu postaju? Koristite gornju traku za pretraživanje za otkrivanje radija uživo diljem svijeta.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill i Lo-Fi',
        subtitle: 'Groove, chillhop i lagani ritmovi',
      },
      'sleep-rain': {
        title: 'San i kiša',
        subtitle: 'Smeđi i ružičasti šum, kiša i smirenje',
      },
      'jazz-lounge': {
        title: 'Jazz i Lounge',
        subtitle: 'Čisti švicarski jazz, FIP i soul',
      },
      'classical-piano': {
        title: 'Klasika i klavir',
        subtitle: 'FLAC gudači, WQXR i neoklasika',
      },
      'travel-flight': {
        title: 'Putovanje i let',
        subtitle: 'Izvanmrežna maska kabine, potok i fokus',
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
        title: 'Svijet, Soul i Pop',
        subtitle: 'Globalni ritmovi, FIP, dublab i Swiss Pop',
      },
      'local-radio': {
        title: 'Lokalni radio',
        subtitle: 'Popularne postaje u vašoj državi',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino i plesna',
      'Roots, Soul & Rhythm': 'Korijeni, Soul i ritam',
      'Rock, Metal & Folk': 'Rock, Metal i Folk',
      'Electronic & Club': 'Elektronika i klupska',
      'Classical, Stage & Vocal': 'Klasika, scena i vokal',
      'Decades & Global': 'Desetljeća i svijet',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Argentinski tango, milonga i bandoneon postaje',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano i tropske udaraljke',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova iz Rija, samba jazz i MPB',
      },
      latin: {
        title: 'Latino i Bachata',
        subtitle: 'Bachata, merengue, cumbia i latino ritmovi',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Španjolska gitara, cante jondo i sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton i latino klupski ritmovi',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta, Chicago, električni i akustični blues',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Klasični Motown, neo-soul i duboki soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk 70-ih, boogie i rijetki grooveovi',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Suvremeni R&B, glatki vokali i R&B 90-ih',
      },
      reggae: {
        title: 'Reggae i Dub',
        subtitle: 'Roots reggae, dub i jamajčanski sound system',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, underground ritmovi i rap klasici',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife i afrički ritmovi',
      },
      'classic-rock': {
        title: 'Klasični Rock',
        subtitle: 'Albumski rock 60-ih–80-ih i gitarske himne',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progresivni, doom i simfonijski',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Klasični punk, post-punk i garage',
      },
      country: {
        title: 'Country i Americana',
        subtitle: 'Outlaw country, bluegrass i Americana',
      },
      folk: {
        title: 'Folk i akustika',
        subtitle: 'Kantautorska, akustična i tradicijska glazba',
      },
      celtic: {
        title: 'Keltska glazba',
        subtitle: 'Irska, škotska i bretonska tradicijska glazba',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house i klupski klasici',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, detroitski i berlinski underground techno',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vokalni trance, progresivni i uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle i breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Svemirski ambient, drone i duboka atmosfera',
      },
      disco: {
        title: 'Disco i Nu-Disco',
        subtitle: 'Disco 70-ih, Italo disco i Nu-Disco',
      },
      opera: {
        title: 'Opera',
        subtitle: 'Arije, bel canto i simfonijski vokali',
      },
      baroque: {
        title: 'Barok',
        subtitle: 'Bach, Vivaldi, čembalo i rana glazba',
      },
      soundtracks: {
        title: 'Filmska i glazba iz igara',
        subtitle: 'Filmske partiture, anime i glazba videoigara',
      },
      chanson: {
        title: 'Šansona i kabaret',
        subtitle: 'Francuska šansona, akustični bistro i kabaret',
      },
      gospel: {
        title: 'Gospel i zborovi',
        subtitle: 'Gospel zborovi, duhovne pjesme i sakralni vokali',
      },
      '60s': {
        title: 'Oldies 60-ih',
        subtitle: 'Rock & roll, beat i Motown šezdesetih',
      },
      '70s': {
        title: 'Klasici 70-ih',
        subtitle: 'Rock, soul, disco i lagani hitovi sedamdesetih',
      },
      '80s': {
        title: 'Hitovi 80-ih i Wave',
        subtitle: 'Synth-pop osamdesetih, novi val i retro',
      },
      '90s': {
        title: 'Povratak u 90-e',
        subtitle: 'Grunge, eurodance i R&B devedesetih',
      },
      kpop: {
        title: 'K-Pop i J-Pop',
        subtitle: 'Korejski pop, japanski city pop i J-Rock',
      },
      bollywood: {
        title: 'Bollywood i indijska',
        subtitle: 'Hindi filmska glazba, klasični sitar i gazeli',
      },
      arabic: {
        title: 'Arapska i orijentalna',
        subtitle: 'Tarab, oud, rai i bliskoistočne melodije',
      },
      greek: {
        title: 'Grčka i mediteranska',
        subtitle: 'Laiko, rebetiko i egejski otočni zvuci',
      },
      meditation: {
        title: 'Meditacija i joga',
        subtitle: 'Svjesnost, zvučne zdjele i zen kulise',
      },
      'flac-lossless': {
        title: 'FLAC bez gubitaka',
        subtitle: 'Audiofilski 16/24-bitni FLAC prijenosi bez oglasa',
      },
      'generative-music': {
        title: 'Generativna glazba 0 MB',
        subtitle: 'Beskonačni izvanmrežni proceduralni padovi, Rhodes i zdjele',
      },
      balkan: {
        title: 'Balkanska i istočna etno',
        subtitle: 'Balkanski trubači, korijenska i istočnoeuropska etno glazba',
      },
      synthwave: {
        title: 'Synthwave i Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth i retro neon',
      },
      'deep-focus': {
        title: 'Duboki fokus i kodiranje',
        subtitle: 'Binauralnih 40 Hz, svemirski droneovi i tok koncentracije',
      },
      'cafe-bistro': {
        title: 'Kafić i bistro',
        subtitle: 'Ugodni žamor kafića, pucketanje vinila i akustični lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Generativni ambijentalni val (0 MB glazba)',
        description:
          'Beskonačni asinkroni pentatonski padovi i tople jeke — bez ponavljanja, 100 % prikladno za predvorja.',
      },
      'gen-lofi-rhodes': {
        name: 'Generativni Lo-Fi Rhodes (0 MB glazba)',
        description:
          'Algoritamski jazz akordi električnog klavira, nježne metlice i topla patina vinila — 100 % izvanmrežno.',
      },
      'gen-deep-space': {
        name: 'Harmonijski sloj dubokog svemira (0 MB glazba)',
        description:
          'Minimalistički sub-bas drone i kristalni harmonijski odsjaji stvoreni za duboko kodiranje i fokus.',
      },
      'gen-singing-bowls': {
        name: 'Tibetanske zvučne zdjele (0 MB glazba)',
        description:
          'Modalni harmonici akustičnih brončanih zdjela i nježni meditativni zvončići za spa, jogu i večernje opuštanje.',
      },
      'brown-noise': {
        name: 'Smeđi šum (Štit za san u hostelu)',
        description:
          'Duboki, topli niskofrekventni šum oblikovan za prigušivanje zvukova sobe i hodnika.',
      },
      'soft-rain': {
        name: 'Lagana kiša',
        description:
          'Nježna filtrirana tekstura kiše sa suptilnim prirodnim valovima za odmor i čitanje.',
      },
      'ocean-waves': {
        name: 'Morski valovi',
        description: 'Spori ritmični obalni valovi sintetizirani u stvarnom vremenu za duboko opuštanje.',
      },
      'warm-fireplace': {
        name: 'Topli kamin',
        description: 'Ugodno pucketanje vatre u kaminu za opušteni večernji ugođaj.',
      },
      'binaural-40hz': {
        name: 'Binauralni fokus 40 Hz',
        description:
          'Suptilni binauralni nosač gama pojasa preko mekog zraka za sesije dubokog rada.',
      },
      'pink-noise': {
        name: 'Ružičasti šum (Hotelska ravnoteža za lagan san)',
        description:
          'Uravnoteženi 1/f šum s toplim niskopropusnim filtrom za hotelske sobe i osobe lakog sna.',
      },
      'cabin-flight': {
        name: 'Maska avionske kabine (Fokus i san u letu)',
        description:
          'Glatki niskofrekventni šum kabine koji prigušuje glasove, objave i turbulencije tijekom leta.',
      },
      'mountain-creek': {
        name: 'Alpski potok i povjetarac (Koliba i glamping)',
        description:
          'Modulirani planinski tok vode uz nježni planinski povjetarac za planinske kolibe i glamping.',
      },
      'rain-on-tent': {
        name: 'Kiša na šatoru / krovu kolibe',
        description:
          'Rezonantno dobovanje kišnih kapi po zategnutom platnu i drvenom krovu za glamping, kolibe i dubok odmor.',
      },
      'night-train': {
        name: 'Noćni vlak / Spavaća kola',
        description:
          'Nježna tutnjava postolja i ritmični zvuk tračnica za noćne vlakove i kasnonoćni fokus.',
      },
      'distant-thunder': {
        name: 'Udaljena grmljavina',
        description:
          'Postojana večernja kiša isprekidana toplom niskofrekventnom grmljavinom u daljini.',
      },
      'cozy-bistro': {
        name: 'Ugodni žamor kafića / bistroa',
        description:
          'Nerazgovjetni topli žamor kafića uz suptilni zveket šalica — idealan pratitelj za rad ili podloga uz radio.',
      },
      'summer-crickets': {
        name: 'Ljetni noćni cvrčci',
        description: 'Nježni stereo cvrčci ljetne večeri iznad toplog planinskog povjetarca.',
      },
      'vinyl-crackle': {
        name: 'Toplo pucketanje vinila',
        description:
          'Suptilna analogna prašina gramofonske ploče i toplina vrpce — stvoreno kao sloj preko Jazza ili Klasike.',
      },
      'white-noise': {
        name: 'Bijeli šum (Puni spektar)',
        description:
          'Čisti šum punog spektra za maskiranje zvuka, ublažen iznad 10 kHz za olakšanje tinitusa i miran san.',
      },
      'green-noise': {
        name: 'Zeleni šum (Prirodni srednji pojas)',
        description:
          'Prirodno uravnotežen šum srednjeg pojasa od 500 Hz podešen za ADHD fokus, čitanje i miran san.',
      },
      'binaural-4hz-sleep': {
        name: 'Theta valovi za san od 4 Hz',
        description:
          'Nježno 4 Hz delta/theta binauralno usklađivanje uz topli smeđi šum za dubok okrepljujući san.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Odaberite državu za lokalni radio',
    modalTitle: 'Država lokalnog radija',
    modalSubtitle: 'Automatski otkriveno prema vašoj lokaciji ili ručno odaberite bilo koju državu',
    closeAria: 'Zatvori odabir države',
    autoDetect: 'Automatski otkrij moju lokaciju',
    autoDetectWithCountry: 'Automatski otkrij moju lokaciju · {flag} {country}',
    searchPlaceholder: 'Pretraži države — Hrvatska, Njemačka, Japan, SAD...',
    searchAria: 'Pretraži države',
    clearFilterAria: 'Očisti filtar država',
    regionsAria: 'Regije država',
    allRegions: 'Sve',
    regions: {
      Europe: 'Europa',
      Americas: 'Amerike',
      'Asia & Pacific': 'Azija i Pacifik',
      'Middle East & Africa': 'Bliski istok i Afrika',
    },
    noCountryMatchesPrefix: 'Nijedna država ne odgovara upitu',
    noCountryMatchesHint:
      'Pokušajte pretražiti puni naziv države ili dvoslovni kod (npr. HR, DE, JP).',
  },
  likedDrawer: {
    title: 'Omiljene pjesme',
    savedLocally: 'Lokalno spremljeno: {count} ({trackWord})',
    closeAria: 'Zatvori ladicu omiljenih pjesama',
    searchPlaceholder: 'Pretraži omiljene pjesme...',
    exportLabel: 'Izvoz:',
    emptyTitle: 'Još nema omiljenih pjesama',
    noMatchesTitle: 'Nema podudarnih pjesama',
    emptyHint: 'Dodirnite gumb srca u traci reproduktora kako biste spremili pjesme dok slušate.',
    removeSongAria: 'Ukloni {title}',
    stopPreview: 'Zaustavi pregled',
    preview30s: 'Pregled 30 s',
    tabLiked: 'Omiljene pjesme',
    tabRecent: 'Nedavno slušano',
    recentSubtitle: 'U lokalnom dnevniku: {count} ({trackWord})',
    recentSearchPlaceholder: 'Pretraži nedavno slušano...',
    recentEmptyTitle: 'Još nema nedavno slušanih pjesama',
    recentEmptyHint:
      'Pjesme s radija uživo pojavljuju se ovdje automatski kako biste mogli sačuvati svaku skladbu.',
    clearHistory: 'Očisti povijest',
    confirmClear: 'Potvrdi brisanje',
    cancelClear: 'Odustani',
    likeSongAria: 'Sviđa mi se {title}',
    unlikeSongAria: 'Ukloni iz omiljenih: {title}',
    justNow: 'Upravo sada',
    minutesAgo: 'prije {minutes} min',
    hoursAgo: 'prije {hours} h',
    exportCsvAria: 'Preuzmi CSV',
    exportM3u8Aria: 'Preuzmi M3U8 popis za reprodukciju',
    openInLabel: 'Otvori u...',
    openInTrackAria: 'Otvori {title} u servisima za streaming',
    openOnPlatformAria: 'Otvori {title} na platformi {platform}',
  },
  shareModal: {
    dialogAria: 'Podijeli što trenutno svira',
    title: 'Podijeli karticu trenutne reprodukcije',
    closeAria: 'Zatvori prozor za dijeljenje',
    copyPng: 'Kopiraj PNG',
    pngCopied: 'PNG kopiran',
    textCopied: 'Tekst kopiran',
    downloadPng: 'Preuzmi PNG',
    shareDirectlyVia: 'Podijeli izravno putem',
  },
  installModal: {
    triggerNative: 'Instaliraj web / mobilni PWA u 1 klik',
    triggerFallback: 'Instaliraj PWA (iOS · Android · macOS)',
    dialogAria: 'Instaliraj aplikaciju EZ2Listen',
    title: 'Instaliraj aplikaciju EZ2Listen',
    subtitle: 'Besplatni PWA · Radi izvanmrežno na letovima',
    closeAria: 'Zatvori prozor za instalaciju',
    description:
      'Dodajte EZ2Listen na početni zaslon ili radnu površinu za trenutačno pokretanje na cijelom zaslonu, kontrole reprodukcije na zaključanom zaslonu te 100 % izvanmrežne zvučne kulise za putovanja i spavanje u zrakoplovnom načinu.',
    installedBanner: 'EZ2Listen je instaliran! Sada ga možete pokrenuti izravno s početnog zaslona.',
    oneTapTitle: 'Izravna instalacija jednim dodirom spremna',
    oneTapDesc:
      'Podržano u preglednicima Chrome, Edge, Brave i na sustavu Android. Instalira se čisto bez trgovina aplikacija.',
    openingPrompt: 'Otvaranje upita za instalaciju...',
    installNow: 'Instaliraj aplikaciju sada',
    iosTitle: 'iPhone i iPad (Safari — 2 brza koraka)',
    iosStep1Prefix: 'Dodirnite gumb',
    iosStep1Share: 'Dijeli',
    iosStep1Suffix: 'u alatnoj traci preglednika Safari.',
    iosStep2Prefix: 'Pomaknite se i dodirnite',
    iosStep2AddToHome: 'Dodaj na početni zaslon',
    iosStep2Middle: ', a zatim dodirnite',
    iosStep2Add: 'Dodaj',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge i Brave',
    otherBrowsersDescPrefix: 'Otvorite izbornik preglednika (',
    otherBrowsersDescMiddle1: 'ili ikonu u adresnoj traci) i odaberite',
    otherBrowsersInstallApp: 'Instaliraj aplikaciju',
    otherBrowsersDescOr: 'ili',
    otherBrowsersAddToHome: 'Dodaj na početni zaslon',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: 'Uključeno 8 izvanmrežnih zvučnih kulisa',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Račun i Google Drive sinkronizacija',
    title: 'Osobna sinkronizacija',
    subtitle: 'Podaci aplikacije na Google Driveu · Bez baze na poslužitelju',
    closeAria: 'Zatvori prozor računa',
    dismissAuthNoticeAria: 'Odbaci obavijest o prijavi',
    favoriteStationsLabel: 'Omiljene postaje',
    likedSongsLabel: 'Omiljene pjesme',
    checkingSession: 'Provjera Google sesije...',
    statusSyncing: 'Sinkronizacija',
    statusOffline: 'Izvanmrežno',
    statusError: 'Pogreška',
    statusSynced: 'Sinkronizirano',
    statusSyncedAt: 'Sinkronizirano u {time}',
    syncNow: 'Sinkroniziraj sada',
    signOut: 'Odjavi se',
    signingOut: 'Odjava...',
    signedOutHeading: 'Besplatno sinkronizirajte favorite na svim svojim uređajima',
    signedOutBodyPrefix:
      'Vaše prikvačene radijske postaje, omiljene pjesme i postavke ekvilajzera spremaju se unutar privatne skrivene mape',
    signedOutBodySuffix:
      ' na vašem osobnom servisu Google Drive. EZ2Listen ne može vidjeti nijednu drugu datoteku na Driveu i ne pohranjuje nikakve korisničke podatke na svojim poslužiteljima.',
    continueWithGoogle: 'Nastavi uz Google',
    notConfiguredBanner:
      'Prijava putem servisa Google još nije konfigurirana na ovom poslužitelju. Vaši favoriti spremaju se lokalno u ovom pregledniku i možete ih prenijeti u bilo kojem trenutku pomoću JSON sigurnosne kopije u nastavku.',
    localBackupTitle: 'Lokalna sigurnosna kopija',
    exportBackup: 'Izvezi kopiju (.json)',
    importBackup: 'Uvezi kopiju (.json)',
    importBackupInputAria: 'Uvezi JSON datoteku sigurnosne kopije',
    backupMergedOk: 'Sigurnosna kopija uspješno je spojena s vašim postajama i omiljenim pjesmama.',
    backupImportFallbackError: 'Nije moguće uvesti datoteku sigurnosne kopije.',
    backupReadError: 'Nije moguće pročitati odabranu datoteku.',
    authErrors: {
      not_configured:
        'Prijava putem servisa Google još nije konfigurirana na ovom poslužitelju. I dalje možete koristiti lokalne favorite i JSON sigurnosnu kopiju.',
      cancelled: 'Prijava putem servisa Google je otkazana.',
      invalid_state: 'Provjera prijave je istekla. Pokušajte se ponovno prijaviti.',
      oauth_failed: 'Nije moguće dovršiti prijavu putem servisa Google. Pokušajte ponovno.',
      default: 'Prijava putem servisa Google nije uspjela. Pokušajte ponovno.',
    },
    syncErrors: {
      sessionExpired: 'Vaša Google sesija je istekla. Prijavite se ponovno.',
      unableToSync:
        'Trenutačno nije moguće sinkronizirati s Google Driveom. Lokalne promjene ostaju sigurne.',
      cloudSaveFailed: 'Spremanje u oblak nije uspjelo. Ponovno ćemo pokušati automatski.',
      invalidJson: 'Odabrana datoteka nije valjani JSON.',
      invalidFormat: 'Datoteka ne odgovara EZ2Listen formatu sigurnosne kopije.',
      importedLocalUploadFailed: 'Uvezeno lokalno, ali prijenos na Google Drive nije uspio.',
    },
  },
  footer: {
    sectionAria: 'O uslugama EZ2Listen i EZ2Stay',
    builtAndSponsoredBy: 'Izradio i sponzorira',
    ez2stayTagline:
      '— besplatna platforma za smještajne objekte i goste za hostele, apartmane, kolibe, hotele, glamping i smještaje diljem svijeta.',
    hostCta:
      'Upravljate smještajem? Ponudite svojim gostima besplatan zvuk bez oglasa i pametni digitalni vodič →',
    openSourceLabel: 'Otvoreni kod (Apache-2.0)',
    socialHeadingAria: 'Službeni EZ2Listen društveni kanali',
    analyticsPreferences: 'Postavke analitike',
    footerNavAria: 'Navigacija podnožja',
    navRadio: 'Radio',
    navInstall: 'Instalacija',
    navPrivacy: 'Privatnost i pravne obavijesti',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA i WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Slušajte posvuda — besplatno i otvorenog koda',
    heroDescPart1:
      'Instalirajte EZ2Listen u 1 klik na sustavima iOS, Android ili macOS za izvanmrežne zvučne kulise u zrakoplovnom načinu i kontrole na zaključanom zaslonu — ili pokrenite',
    heroDescPart2: 'na sustavu Windows 11 s lokalnim',
    heroDescPart3:
      'StreamProxyjem, univerzalnim 10-pojasnim ekvilajzerom, 5-minutnim Live DVR-om i snimanjem 30-sekundnog predzapisa.',
    downloadWinCta: 'Preuzmi EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Otvori Web Radio',
    platformsAria: 'Mobilne i web PWA platforme',
    iosBadge: 'iOS i iPadOS',
    iosTitle: 'iPhone i iPad PWA',
    iosDescPrefix: 'Otvorite',
    iosDescInSafari: 'u pregledniku Safari, dodirnite',
    iosDescShare: 'Dijeli',
    iosDescAddToHome: 'Dodaj na početni zaslon',
    iosDescSuffix:
      '. Uključuje samostalni prikaz preko cijelog zaslona, MediaSession kontrole na zaključanom zaslonu i 8 izvanmrežnih zvučnih kulisa za zrakoplovni način.',
    androidBadge: 'Android na 1 dodir',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Instalirajte jednim dodirom putem opcije',
    androidDescInstallApp: 'Instaliraj aplikaciju',
    androidDescSuffix:
      '— bez računa u trgovini Play Store. Proceduralne zvučne kulise za spavanje i let pohranjuje lokalno u predmemoriju za letove bez interneta.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'macOS i web aplikacija za računala',
    desktopWebDesc:
      'Pokrenite izravno u bilo kojem modernom pregledniku ili instalirajte kao samostalni PWA prozor na sustavu macOS (Safari, Chrome, Arc, Brave, Edge) uz FLAC prijenos bez gubitaka i 10-pojasni ekvilajzer.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Računi u oblaku nisu potrebni. Sve postavke, omiljene pjesme, prilagođeni prijenosi i DVR snimke ostaju 100 % lokalno na vašem računalu.',
    verifySha256: 'Provjeri SHA256SUMS.txt',
    installerTitle: 'Windows instalacijski program (NSIS Setup)',
    installerBadge: 'Preporučeno',
    installerDesc:
      'Standardni Windows 11 x64 instalacijski program s prečacem u izborniku Start, integracijom u programsku traku i opcijskim pokretanjem pri prijavi.',
    installerCta: 'Preuzmi instalacijski program (.exe)',
    portableTitle: 'Prijenosna izvršna verzija',
    portableBadge: 'Bez instalacije',
    portableDesc:
      'Jedna samostalna izvršna datoteka koja se pokreće izravno iz bilo koje mape ili USB pogona bez izmjene sistemskih datoteka.',
    portableCta: 'Preuzmi prijenosnu verziju (.exe)',
    ossAria: 'Provjerljivost otvorenog koda',
    ossBadge: 'APACHE-2.0 · BEZ TELEMETRIJE',
    ossTitle: '100 % otvoreni kod na servisu GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Ne vjerujte zatvorenim izvršnim datotekama. Svaki redak web PWA aplikacije, osnovnih izvora bez oglasa, proceduralnih Web Audio zvučnih kulisa i Windows 11 studija javan je, provjerljiv i izgrađen u ponovljivim GitHub Actions tijekovima s objavljenim',
    ossDescSuffix: 'kontrolnim zbrojevima.',
    ossCta: 'Pregledaj kod na GitHubu',
    featuresAria: 'Značajke za Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Windows 11 Mica sučelje i Mini-reproduktor',
        description:
          'Izvorna staklena estetika radne površine bez okvira s dinamičnim tonom naslovnice, plutajućim Mini-reproduktorom uvijek na vrhu i trenutnim pokretanjem.',
        badge: 'Izvorni Win11',
      },
      streamProxy: {
        title: 'Lokalni 127.0.0.1 StreamProxy',
        description:
          'Prijenosi prolaze isključivo kroz lokalni povratni poslužitelj na vašem računalu, omogućujući Web Audio DSP bez CORS ograničenja i točno dekodiranje ICY metapodataka.',
        badge: 'Samo loopback',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC i svjetski direktorij bez oglasa',
        description:
          'FLAC i AAC prijenosi bez gubitaka s postaja Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride te Radio Browser i prilagođeni URL-ovi.',
        badge: 'FLAC bez gubitaka',
      },
      parametricEq: {
        title: 'Univerzalni 10-pojasni parametarski ekvilajzer',
        description:
          'Puni 32 Hz – 16 kHz BiquadFilter ekvilajzer sa studijskim predlošcima i pametnom glasnoćom radi na svakom prijenosu, uključujući Icecast i HLS.',
        badge: '10-pojasni DSP',
      },
      liveDvr: {
        title: '5-minutno premotavanje uživo (Live DVR)',
        description:
          'Kontinuirani lokalni prstenasti međuspremnik omogućuje vam premotavanje do 5 minuta unatrag na bilo kojoj postaji uživo bez propuštenog takta.',
        badge: '300 s međuspremnik',
      },
      clipRecorder: {
        title: 'Snimač isječaka s 30-sekundnim predzapisom',
        description:
          'Čuli ste odličnu pjesmu? Pritisnite Snimi i EZ2Listen sprema prethodnih 30 sekundi iz DVR međuspremnika izravno u mapu Music/EZ2Listen Recordings.',
        badge: '30 s predzapis',
      },
      systemTray: {
        title: 'Programska traka i globalni prečaci Ctrl+Alt+L',
        description:
          'Smanjite u programsku traku za cjelodnevno slušanje. Pritisnite Ctrl+Alt+L iz bilo koje igre ili aplikacije da označite trenutnu pjesmu uz nenametljivu Windows obavijest.',
        badge: 'Globalni prečaci',
      },
      obsExport: {
        title: 'OBS Studio now-playing.txt izvoz',
        description:
          'Automatski zapisuje aktivnu pjesmu i izvođača u lokalnu datoteku now-playing.txt za preklapanja u prijenosima na servisima Twitch, YouTube i Discord.',
        badge: 'Spremno za stream',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Ovaj hrvatski prijevod pružen je isključivo u informativne svrhe. U slučaju bilo kakvog odstupanja ili razlike u tumačenju, izvorna verzija Politike privatnosti i podataka o operateru na engleskom jeziku jedina je pravno obvezujuća.',
    badge: 'ARHITEKTURA USMJERENA NA PRIVATNOST',
    heading: 'Politika privatnosti i podaci o operateru',
    storageHeading: 'Prvenstveno lokalna pohrana i opcijska sinkronizacija putem servisa Google Drive',
    storageP1Part1:
      'EZ2Listen ne zahtijeva korisnički račun i radi bez ikakvih alata trećih strana za praćenje oglasa. Prema zadanim postavkama, vaše omiljene pjesme, prikvačene postaje, razina glasnoće i postavke ekvilajzera pohranjuju se isključivo u',
    storageP1Part2: 'vašeg preglednika (ili lokalno na disku u aplikaciji za računala Windows 11).',
    storageP2Part1:
      'Ako se po želji odlučite prijaviti putem servisa Google radi sinkronizacije favorita među uređajima, EZ2Listen traži samo vaš osnovni profil (',
    storageP2Part2: ') i privatnu skrivenu mapu aplikacije na servisu Google Drive (',
    storageP2Part3: ') za spremanje jedne datoteke',
    storageP2Part4:
      'unutar vašeg vlastitog servisa Google Drive. EZ2Listen ne može pristupiti nijednoj drugoj datoteci na vašem Google Driveu, ne pohranjuje korisničke profile ni favorite ni u jednoj bazi podataka na poslužitelju te čuva vašu OAuth sesiju u šifriranom',
    storageP2Part5: 'kolačiću.',
    storageP3:
      'Kada reproducirate radijski prijenos treće strane, vaš preglednik izravno se povezuje sa službenim HTTPS poslužiteljem za prijenos tog nakladnika. Proceduralne zvučne kulise za putovanja i spavanje (Smeđi šum, Ružičasti šum, Maska avionske kabine, Alpski potok i povjetarac, Lagana kiša, Morski valovi, Topli kamin, Binauralni fokus 40 Hz) sintetiziraju se 100 % lokalno u vašem pregledniku pomoću tehnologije Web Audio API bez ikakvih vanjskih mrežnih zahtjeva.',
    hospitalityHeading: 'Ugostiteljstvo i integracija u digitalne vodiče ez2stay.com',
    hospitalityP1Part1: 'Ruta reproduktora',
    hospitalityP1Part2:
      'može se ugraditi u digitalne vodiče za goste u ugostiteljstvu, uključujući objekte koji koriste',
    hospitalityP1Part3:
      '. Osnovna platforma besplatna je za korištenje bez kreditne kartice, a ugrađeni reproduktori nikada ne pokreću zvuk automatski bez izričitog klika gosta. Nikakvi osobni podaci gostiju ne razmjenjuju se između ugrađenog vodiča i usluge EZ2Listen.',
    streamsHeading: 'Javni prijenosi trećih strana i obavijest',
    streamsP1Part1:
      'EZ2Listen djeluje isključivo kao tehnički reproduktor i kazalo: preglednici se izravno povezuju sa službenim javnim izvornim prijenosima bez ponovnog ugošćavanja ili posredovanja zvuka na našim poslužiteljima. Komercijalni ugrađeni reproduktori za predvorja (',
    streamsP1Part2:
      ') reproduciraju isključivo proceduralne zvučne kulise unutar preglednika. Svaki nositelj prava ili operater postaje koji želi ukloniti indeksiranu poveznicu javnog direktorija može kontaktirati',
    streamsP1Part3: '.',
    operatorHeading: 'Pravna identifikacija operatera',
    legalEntityLabel: 'Pravna osoba',
    taxIdLabel: 'Porezni broj (CUI)',
    tradeRegisterLabel: 'Sudski registar (Reg. Com.)',
    contactEmailLabel: 'E-pošta za kontakt',
    analyticsHeading: 'Opcijska analitika usmjerena na privatnost (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen radi bez alata za praćenje oglasa, bez personalizacije oglasa i bez bilježenja IP adresa slušatelja ili zvučnih prijenosa. Ako je za ovu instalaciju konfigurirano GA4 mjerenje, pohrana analitike zadano je strogo odbijena dok izričito ne pristanete.',
    analyticsP2:
      'Kada pristanete, mjere se samo anonimni zbirni signali korištenja (kao što su reprodukcije kategorija postaja ili izvanmrežnih zvučnih kulisa, upiti za instalaciju PWA-a i vanjske poveznice) uz uključenu anonimizaciju IP adrese i isključenu uslugu Google Signals. Svoj izbor možete opozvati ili promijeniti u bilo kojem trenutku.',
    analyticsManageCta: 'Upravljaj postavkama analitike',
  },
  consent: {
    bannerAria: 'Postavke privatnosti i analitike',
    title: 'Analitika usmjerena na privatnost',
    description:
      'EZ2Listen radi bez oglasa i bez praćenja oglasa. Dopuštate li anonimne zbirne metrike kako bismo znali koje su radijske i zvučne značajke najkorisnije?',
    accept: 'Dopusti analitiku',
    decline: 'Ostavi odbijeno',
    privacyLinkLabel: 'Politika privatnosti',
    closeAria: 'Zatvori postavke analitike',
    statusGranted: 'Trenutni odabir: Anonimna analitika dopuštena',
    statusDenied: 'Trenutni odabir: Analitika odbijena',
  },
  aeo: {
    homeSectionAria: 'O aplikaciji EZ2Listen i često postavljana pitanja',
    homeBadge: 'ZNANJE I ČESTA PITANJA',
    homeTitle: 'Što je EZ2Listen?',
    homeSummary:
      'EZ2Listen je besplatan svjetski radijski reproduktor i aplikacija za izvanmrežne zvučne kulise za spavanje otvorenog koda (Apache-2.0) bez oglasa, koju izrađuje ECHIPA DE TOCILARI S.R.L. uz sponzorstvo platforme EZ2Stay. Slušajte FLAC postaje bez gubitaka ili lokalno u pregledniku sintetizirajte 8 proceduralnih zvučnih kulisa od 0 MB na sustavima iOS, Android, macOS i Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Je li EZ2Listen doista 100 % besplatan i bez oglasa?',
        answer:
          'Da. EZ2Listen je potpuno besplatan za korištenje bez kreditne kartice, bez pretplata i bez ubačenih zvučnih ili slikovnih oglasa. Objavljen je pod licencom otvorenog koda Apache-2.0 uz sponzorstvo platforme EZ2Stay.',
      },
      q2: {
        question: 'Kako rade izvanmrežne zvučne kulise od 0 MB za spavanje u zrakoplovnom načinu?',
        answer:
          'Svih 8 zvučnih kulisa za putovanja i spavanje — Smeđi šum, Ružičasti šum, Maska avionske kabine, Alpski potok i povjetarac, Lagana kiša, Morski valovi, Topli kamin i Binauralni fokus 40 Hz — sintetizira se u stvarnom vremenu na vašem uređaju pomoću tehnologije Web Audio API, bez preuzimanja zvučnih datoteka i s potpunim radom izvan mreže u zrakoplovnom načinu.',
      },
      q3: {
        question: 'Koje su FLAC postaje bez gubitaka i svjetske radijske postaje bez oglasa uključene?',
        answer:
          'EZ2Listen okuplja FLAC prijenose bez gubitaka i javne prijenose bez oglasa uključujući Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS i Nightride, uz lokalne postaje prema državi.',
      },
      q4: {
        question: 'Mogu li instalirati EZ2Listen na iPhone, iPad, Android ili macOS?',
        answer:
          'Da. EZ2Listen je progresivna web aplikacija (PWA) koja se može instalirati. Na uređaju iPhone ili iPad otvorite ez2listen.com u pregledniku Safari te dodirnite Dijeli i zatim Dodaj na početni zaslon. Na sustavima Android, Chrome, Edge ili macOS dodirnite Instaliraj aplikaciju za samostalni reproduktor preko cijelog zaslona s kontrolama na zaključanom zaslonu.',
      },
      q5: {
        question: 'Uključuje li EZ2Listen mjerač vremena za spavanje i ekvilajzer?',
        answer:
          'Da. Dobivate ugrađeni 10-pojasni parametarski ekvilajzer (od 32 Hz do 16 kHz) s 10 studijskih predložaka i mjerač vremena za spavanje (od 15 do 90 minuta) koji postupno utišava zvuk prije zaustavljanja reprodukcije.',
      },
      q6: {
        question: 'Mogu li hosteli, hoteli i apartmani ugraditi EZ2Listen za svoje goste?',
        answer:
          'Da. Ugostiteljski objekti mogu ugraditi reproduktor /embed unutar digitalnih vodiča za goste, uključujući 100 % besplatni način za predvorja bez autorskih naknada (preset=lobby-safe) s proceduralnim zvučnim kulisama i bez automatske reprodukcije.',
      },
    },
    downloadSectionAria: 'Česta pitanja o instalaciji aplikacije EZ2Listen i za Windows 11 Studio',
    downloadBadge: 'VODIČ ZA INSTALACIJU I PITANJA',
    downloadTitle: 'Odabir između web PWA aplikacije i Windows 11 Native Studija',
    downloadSummary:
      'Koristite PWA jednim klikom na sustavima iOS, Android, macOS i Linux za trenutno slušanje u pregledniku i izvanmrežne kulise u zrakoplovnom načinu ili instalirajte EZ2Listen.exe na sustavu Windows 11 za lokalni 127.0.0.1 StreamProxy DSP, 5-minutno premotavanje Live DVR-a i izvoz za OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Koje dodatne značajke uključuje Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio dodaje Mica stakleno sučelje, plutajući Mini-reproduktor uvijek na vrhu, lokalni 127.0.0.1 povratni StreamProxy za 10-pojasni ekvilajzer bez CORS ograničenja na svakom prijenosu, 5-minutno premotavanje uživo (Live DVR), snimanje 30-sekundnog predzapisa isječaka, globalne prečace Ctrl+Alt+L i izvoz datoteke now-playing.txt za OBS.',
      },
      q2: {
        question: 'Kako mogu provjeriti je li EZ2Listen.exe siguran i autentičan?',
        answer:
          'Svaki Windows 11 NSIS instalacijski program i prijenosna izvršna datoteka izrađuju se transparentno putem ponovljivih GitHub Actions tijekova iz javnog Apache-2.0 repozitorija wilhelm-create/EZ2Listen i objavljuju uz kontrolne zbrojeve SHA256SUMS.txt.',
      },
      q3: {
        question: 'Trebam li korisnički račun trgovine aplikacija za instalaciju EZ2Listen na mobitelu?',
        answer:
          'Ne. EZ2Listen se instalira izravno iz vašeg preglednika kao lagana PWA aplikacija na uređajima iPhone, iPad, Android i macOS bez trgovina aplikacija i bez ikakve telemetrije.',
      },
    },
  },
  embed: {
    tapToPlay: 'Dodirnite za reprodukciju',
    playing: 'Reproducira se',
    zeroAdsBadge: '0 % oglasa',
    lobbySafeBadge: '100 % bez autorskih naknada za predvorja',
    welcomePrefix: 'Dobrodošli, goste objekta',
    welcomeSuffix: '— Uživajte u besplatnom zvuku bez oglasa za putovanja i spavanje tijekom boravka i na svakom putovanju.',
    unmuteAria: 'Uključi zvuk',
    muteAria: 'Isključi zvuk',
    pauseAudioAria: 'Pauziraj zvuk',
    playAudioAria: 'Reproduciraj zvuk',
    presetStationsAria: 'Unaprijed postavljene postaje',
    presets: {
      sleep: {
        label: 'Štit za san u hostelu',
        description: 'Proceduralni smeđi šum, lagana kiša i ambijentalni valovi za neprekidan san.',
      },
      chill: {
        label: 'Večernje opuštanje',
        description: 'Lagani ritmovi bez oglasa, downtempo i tople zvučne kulise.',
      },
      jazz: {
        label: 'Jutarnji jazz uz kavu',
        description: 'Čisti jazz bez oglasa s postaja Radio Swiss Jazz i FIP Jazz.',
      },
      classical: {
        label: 'Klasični mir',
        description: 'Neprekidna klasična glazba bez ikakvih reklama i bez govora.',
      },
      'lobby-safe': {
        label: 'Sigurno za predvorje (100 % bez autorskih naknada)',
        description:
          '100 % proceduralne Web Audio zvučne kulise sigurne za recepcije i komercijalne prostore.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Glazbeni vizualizator na cijelom zaslonu',
    canvasAria: 'Animirano platno vizualizatora usklađeno s glazbom',
    liveAudioSync: 'Sinkronizacija zvuka uživo',
    ambientSync: 'Ambijentalni puls',
    pausedStatus: 'Pauzirano',
    enterFullscreen: 'Prikaz preko cijelog zaslona',
    exitFullscreen: 'Izađi iz prikaza preko cijelog zaslona',
    hideHud: 'Zen način (sakrij kontrole)',
    showHud: 'Prikaži kontrole',
    zenHint: 'Pomaknite pokazivač ili pritisnite H za prikaz kontrola',
    closeAria: 'Zatvori vizualizator',
    previousStation: 'Prethodna postaja',
    nextStation: 'Sljedeća postaja',
    modeGroupAria: 'Vizualni način vizualizatora',
    intensityGroupAria: 'Intenzitet pokreta vizualizatora',
    shortcutsHint:
      'F Cijeli zaslon · M/Shift+M Način · 1-9,0 Scena · H Zen · Razmaknica Reproduciraj/Pauza · Esc Zatvori',
    modes: {
      mix: 'Automatski miks',
      kaleidoscope: 'Kaleidoskop',
      aurora: 'Aurora',
      prism: 'Prizma',
      nebula: 'Maglica',
      synthwave: 'Synthwave',
      fluid: 'Plazma',
      wave: 'Valovi',
      vortex: 'Vrtlog',
      fireflies: 'Krijesnice',
      cyberpulse: 'Cyber EQ',
      lightning: 'Oluja',
      hypercube: 'Hiperkocka',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Mirno',
      balanced: 'Uravnoteženo',
      vivid: 'Živopisno',
    },
  },
  passportModal: {
    triggerLabel: 'Putovnica',
    triggerAria: 'Otvori Putovnicu slušanja',
    dialogAria: 'Privatna Putovnica slušanja',
    title: 'Putovnica slušanja',
    subtitle: 'Pohranjeno 100 % lokalno u vašem pregledniku bez praćenja ili telemetrije u oblaku.',
    privacyBadge: '100 % Lokalno · Bez praćenja',
    closeAria: 'Zatvori Putovnicu slušanja',
    adFreeHoursLabel: 'Sati bez oglasa',
    minutesAndTracksHint: '{minutes} min · {tracks} pjesama',
    countriesVisitedLabel: 'Posjećene države',
    noCountriesYet: 'Slušajte svjetske postaje za prikupljanje država',
    dataSavedLabel: 'Ušteđeni podaci',
    zeroMbMinutesHint: '{minutes} min uz 0-MB zvuk',
    currentStreakLabel: 'Trenutni niz',
    streakDaysValue: '{days} dana',
    activeDaysHint: '{days} aktivnih dana',
    topStationsHeading: 'Najslušanije postaje',
    topStationsEmpty: 'Slušajte bilo koju postaju ili zvučnu kulisu jednu minutu kako biste ispunili putovnicu.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Pregled kartice 1080×1080',
    cardBrandTitle: 'PUTOVNICA SLUŠANJA',
    downloadPng: 'Preuzmi PNG karticu',
    shareCard: 'Podijeli',
    sharedCopied: 'Sažetak putovnice kopiran',
    shareSummaryTemplate:
      'Moja EZ2Listen Putovnica slušanja: {hours}h radija bez oglasa kroz {countries} država ({mb} MB ušteđeno uz 0-MB zvučne kulise) — https://ez2listen.com',
    resetStats: 'Poništi lokalnu statistiku',
    resetConfirmPrompt: 'Izbrisati svu lokalnu statistiku putovnice na ovom uređaju?',
    confirmReset: 'Potvrdi poništavanje',
    cancelReset: 'Odustani',
  },
  pomodoro: {
    triggerLabel: 'Fokus',
    triggerAria: 'Otvori Pomodoro mjerač fokusa',
    activePillAria: 'Pomodoro mjerač je aktivan — dodirnite za kontrole',
    dialogAria: 'Audio Pomodoro mjerač fokusa',
    title: 'Pomodoro mjerač fokusa',
    subtitle: 'Intervali koncentracije bez oglasa uz binauralne valove od 40Hz i tibetansku zdjelu offline.',
    closeAria: 'Zatvori Pomodoro mjerač fokusa',
    phaseFocus: 'Fokus',
    phaseShortBreak: 'Kratka stanka',
    phaseLongBreak: 'Duga stanka',
    presetGroupAria: 'Predlošci Pomodoro intervala',
    presetClassic: 'Klasični 25/5',
    presetClassicDesc: '25m fokus · 5m stanka',
    presetDeep: 'Duboki rad 50/10',
    presetDeepDesc: '50m fokus · 10m stanka',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m fokus · 3m stanka',
    presetCustom: 'Prilagođeno',
    presetCustomDesc: 'Postavite minute fokusa i stanke',
    customFocusLabel: 'Fokus (1–180 min)',
    customBreakLabel: 'Stanka (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Pokreni fokus',
    pauseTimer: 'Pauza',
    resumeTimer: 'Nastavi',
    resetTimer: 'Poništi',
    skipPhase: 'Preskoči fazu',
    cycleProgressTemplate: 'Ciklus {current} od {total}',
    completedCyclesTemplate: 'Završeno: {count}',
    automationHeading: 'Pametna audio automatizacija',
    autoAmbienceLabel: 'Fokus sloj 40Hz + Kiša',
    autoAmbienceHint: 'Uključuje 40Hz Binaural + Blagu kišu tijekom fokusa te stišava tijekom stanke.',
    chimeLabel: 'Zvono tibetanske zdjele',
    chimeHint: 'Topli 2,5-sekundni ton tibetanske zdjele (100 % offline Web Audio) pri prijelazu faza.',
    seoGuideLinkLabel: 'Vodič za Pomodoro Focus Radio',
  },
  alarm: {
    triggerLabel: 'Budilica',
    triggerAria: 'Otvori Radio Budilicu Zora',
    activePillAria: 'Budilica postavljena za {time} — dodirnite za uređivanje',
    dialogAria: 'Radio Budilica s Postupnim Pojačavanjem',
    title: 'Radio Budilica Zora',
    subtitle:
      'Nježno pojačavanje glasnoće poput izlaska sunca uz 0-MB offline pričuvu ako Wi-Fi padne tijekom noći.',
    closeAria: 'Zatvori Radio Budilicu',
    enableLabel: 'Uključi Radio Budilicu',
    enableHint:
      'Ostavite ovu karticu ili instaliranu PWA aplikaciju otvorenu preko noći za zakazano buđenje.',
    timeLabel: 'Vrijeme Buđenja',
    daysLabel: 'Dani Ponavljanja',
    daysHintDaily: 'Svaki dan (sljedeći termin)',
    dayMon: 'P',
    dayTue: 'U',
    dayWed: 'S',
    dayThu: 'Č',
    dayFri: 'P',
    daySat: 'S',
    daySun: 'N',
    dayMonAria: 'Ponedjeljak',
    dayTueAria: 'Utorak',
    dayWedAria: 'Srijeda',
    dayThuAria: 'Četvrtak',
    dayFriAria: 'Petak',
    daySatAria: 'Subota',
    daySunAria: 'Nedjelja',
    stationLabel: 'Postaja ili Zvučna Kulisa za Buđenje',
    stationGroupRadio: 'Jutarnji Radio bez Oglasa',
    stationGroupSoundscapes: '0-MB Offline Zvučne Kulise',
    fallbackLabel: '0-MB Offline Pričuvna Kulisa',
    fallbackBadge: '0-MB Offline Pričuva Spremna · Sigurno u Zrakoplovnom Načinu',
    fadeDurationLabel: 'Trajanje Postupnog Pojačavanja',
    fadeMinutesOption: '{minutes}m',
    targetVolumeLabel: 'Ciljana Glasnoća Buđenja',
    targetVolumeValue: '{volume}%',
    testFadeButton: 'Isprobaj Fade',
    nextAlarmInHoursMinutes: 'Sljedeća budilica za {hours}h {minutes}m ({time})',
    nextAlarmInMinutes: 'Sljedeća budilica za {minutes}m ({time})',
    nextAlarmDisabled: 'Budilica je trenutno isključena',
    snoozedStatusTemplate: 'Odgođeno — zvoni ponovno za {minutes}m',
    ringingBannerAria: 'Radio Budilica Zvoni',
    ringingTitle: 'Dobro Jutro — Budilica Zora',
    ringingStationSubtitle: 'Postupno pojačavanje: {station}',
    ringingFallbackActiveBadge: '0-MB Offline Pričuva Aktivna',
    snoozeButtonTemplate: 'Odgodi {minutes}m',
    dismissAwakeButton: 'Budan sam (Zaustavi)',
  },
};
