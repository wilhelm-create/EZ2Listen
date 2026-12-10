import type { SiteDictionary } from '../types';

export const RO_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Radio global fără reclame și peisaje sonore pentru somn',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Radio global minimalist fără reclame, posturi FLAC lossless și peisaje sonore offline pentru călătorie și somn — gratuit pentru toată lumea pe iOS, Android, macOS și Windows 11.',
    ogTitle: 'EZ2Listen — Radio global fără reclame și peisaje sonore pentru somn',
    ogDescription:
      'Radio global minimalist fără reclame, posturi FLAC lossless și peisaje sonore 100% offline pentru călătorie și somn — gratuit și open-source.',
    twitterTitle: 'EZ2Listen — Radio global fără reclame și peisaje sonore pentru somn',
    twitterDescription:
      'Radio global minimalist fără reclame și peisaje sonore offline pentru călătorie și somn — gratuit și open-source.',
    downloadTitle: 'Descarcă și instalează EZ2Listen — iOS, Android, macOS PWA și Windows 11 Studio',
    downloadDescription:
      'Instalează EZ2Listen cu 1 clic ca PWA offline pe iOS, Android și macOS sau descarcă aplicația open-source Windows 11 Native Studio (EZ2Listen.exe) cu radio global FLAC, 127.0.0.1 StreamProxy, egalizator universal pe 10 benzi, Live DVR de 5 min și export OBS.',
    privacyTitle: 'Confidențialitate și informații legale — EZ2Listen',
    privacyDescription:
      'Politica de confidențialitate, detalii despre stocarea local-first, integrarea în ghidurile EZ2Stay și informațiile legale ale operatorului EZ2Listen.',
    embedTitle: 'EZ2Listen Embed Player',
    embedDescription:
      'Player integrabil fără reclame pentru radio și peisaje sonore procedurale fără drepturi de autor.',
  },
  common: {
    switchToLight: 'Comută la modul luminos',
    switchToDark: 'Comută la modul întunecat',
    backToRadio: 'Înapoi la Radio',
    navPrivacy: 'Confidențialitate',
    navDownload: 'Descărcare',
    languageLabel: 'Limbă',
    selectLanguage: 'Selectează limba',
    close: 'Închide',
    play: 'Redă',
    pause: 'Pauză',
    mute: 'Dezactivează sunetul',
    unmute: 'Activează sunetul',
    stationSingular: 'post',
    stationPlural: 'posturi',
    liveStationSingular: 'post live',
    liveStationPlural: 'posturi live',
    trackSingular: 'piesă',
    trackPlural: 'piese',
    matchSingular: 'rezultat',
    matchPlural: 'rezultate',
    activeBadge: 'Activ',
  },
  player: {
    sleepOff: 'Timer: Oprit',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Temporizator de oprire',
    searchPlaceholder: 'Caută posturi, genuri sau trupe...',
    searchAria: 'Caută posturi, genuri sau trupe',
    openEqualizerAria: 'Deschide egalizatorul pe 10 benzi',
    openVisualizerAria: 'Deschide vizualizatorul muzical pe ecran complet',
    openVisualizerLabel: 'Vizual',
    openLikedSongsAria: 'Deschide melodiile apreciate',
    accountSignedInAria: 'Cont: {email}',
    accountSignedInTitle: 'Sincronizat cu {email}',
    signInAndSync: 'Conectare și sincronizare',
    signInShort: 'Conectare',
    installApp: 'Instalează aplicația',
    radioHeading: 'Radio',
    radioSubtitle:
      'Posturi globale fără reclame și peisaje sonore offline pentru somn — gratuit pentru toată lumea.',
    offlineBadge: 'Mod Offline / Avion — Peisaje sonore procedurale active',
    stayWelcomePrefix: 'Bun venit, oaspete la',
    stayWelcomeSuffix: '— Bucură-te de audio gratuit și fără reclame pe durata șederii.',
    dismissWelcomeAria: 'Închide mesajul de bun venit',
    dockAria: 'Comenzi player audio',
    chooseCategoryPrompt: 'Alege o categorie pentru a asculta',
    connecting: 'Se conectează...',
    dockIdleSubtitle: 'Radio global fără reclame și peisaje sonore offline pentru somn',
    nextStation: 'Postul următor',
    saveStationToFavorites: 'Salvează postul la favorite',
    removeStationFromFavorites: 'Elimină postul de la favorite',
    likeCurrentTrack: 'Apreciază piesa curentă',
    shareCurrentTrack: 'Distribuie piesa curentă',
    volumeAria: 'Volum',
    eqTitle: 'Egalizator pe 10 benzi',
    eqDspActive: 'DSP pe 10 benzi activ pe fluxul curent',
    eqDspSupported: 'Activ pe peisaje sonore și fluxuri CORS',
    eqCloseAria: 'Închide egalizatorul',
    eqPresetLabel: 'Presetare studio',
    eqBandGainAria: 'Amplificare {hz} Hz',
    eqPresets: {
      flat: 'Plat (Referință)',
      'vocal-clarity': 'Claritate vocală',
      'warm-bass': 'Bas cald',
      'late-night': 'Seară târzie',
      'jazz-club': 'Club de jazz',
      'classical-hall': 'Sală de concert',
      electronic: 'Electronic',
      'rock-punch': 'Rock energic',
      'podcast-voice': 'Podcast și voce',
      'audiophile-v': 'Audiofil în V',
    },
    manualAdSkipReason: 'Salt manual peste reclamă',
    commercialBreakReason: 'Pauză publicitară detectată',
    stationGainLabel: 'Ajustare volum stație',
    stationGainReset: 'Resetează',
    stationGainAria: 'Ajustare volum per stație în decibeli',
    stationGainNoStation: 'Selectează o stație pentru ajustare',
    crossfadeLabel: 'Tranziție lină stații',
    crossfadeOff: 'Oprit',
  },
  browser: {
    stationBrowserAria: 'Navigator de posturi',
    radioCategoriesAria: 'Categorii radio',
    radioCategoriesListAria: 'Categorii radio',
    categoriesTablistAria: 'Categorii',
    subtitleFlacLossless: '{brand} · FLAC Lossless',
    subtitleOfflineSoundscape: 'Peisaj sonor offline · 0 MB',
    subtitleZeroTalk: '{brand} · 0% Discuții',
    subtitleLiveStream: 'Flux live',
    yourFavoriteStations: 'Posturile tale favorite',
    savedCount: 'Salvate: {count}',
    playingNow: 'Redat acum',
    unpinStationAria: 'Anulează fixarea pentru {name}',
    pinStationAria: 'Fixează {name}',
    removeFromFavoritesTitle: 'Elimină de la favorite',
    saveToFavoritesTitle: 'Salvează la favorite',
    unpinStationTitle: 'Anulează fixarea',
    pinStationTitle: 'Fixează postul',
    featuredLive: 'Recomandate live',
    statusLive: 'Live',
    statusListen: 'Ascultă',
    browseByCategory: 'Explorează după categorie',
    loadingLocalStations: 'Se încarcă posturile locale...',
    backToCategories: 'Categorii',
    localRadioFallback: 'Radio local',
    discoveringLocalStations: 'Se caută posturi populare în {country}...',
    popularStationsSummary: '{count} {stationWord} de top · {source}',
    selectedCountrySource: 'Țara selectată',
    yourLocationSource: 'Locația ta',
    discoveringLiveCategory: 'Se caută posturi live {category}...',
    searchResultsTitle: 'Rezultatele căutării',
    searchingGlobalDirectory: 'Se caută în directorul global ({count} găsite)...',
    searchingIndicator: 'Se caută...',
    emptyLocalTitle: 'Nu s-au găsit posturi locale live pentru {country}.',
    emptyLocalHint: 'Încearcă să alegi o altă țară mai sus sau să explorezi o altă categorie.',
    emptySearchTitle: 'Niciun post live nu corespunde căutării.',
    emptySearchHint:
      'Încearcă un alt post, gen sau nume de trupă ori revino la toate categoriile.',
    browseGenreLabel: 'Explorează genul:',
    bandMatchAria: 'Potrivire trupă: {name}',
    artistMatchGenre: 'Potrivire artist · {genre}',
    directArtistRadio: 'Radio direct pentru artist și posturi {genre}',
    liveSimilarMusic: 'Posturi live {genre} cu muzică similară',
    browseCategoryButton: 'Explorează {category}',
    stopPreviewAria: 'Oprește previzualizarea {title}',
    previewTrackAria: 'Previzualizează {title}',
    albumsHeading: 'Albume',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Deschide albumul {title}',
    moreGenresButton: 'Mai multe genuri',
    moreGenreActivePrefix: 'Alte genuri: {title}',
    moreGenresModalAria: 'Mai multe genuri muzicale',
    moreGenresSubtitle: '{count} genuri muzicale globale · director radio live',
    closeGenresAria: 'Închide genurile',
    searchGenresPlaceholder: 'Caută genuri — Tango, Salsa, Blues, anii 80...',
    filterGenresAria: 'Filtrează genurile',
    clearGenreFilterAria: 'Șterge filtrul de genuri',
    genreGroupsAria: 'Grupuri de genuri',
    allGroups: 'Toate',
    noGenreMatches: 'Niciun gen nu corespunde',
    noGenreMatchesHint: 'Caută în schimb posturi de radio live și trupe din întreaga lume.',
    searchLiveStationsFor: 'Caută posturi live și trupe pentru',
    moreGenresFooterTip:
      'Cauți un anumit post? Folosește bara de căutare de sus pentru a descoperi posturi live din toată lumea.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Groove-uri, chillhop și ritmuri relaxante',
      },
      'sleep-rain': {
        title: 'Somn și Ploaie',
        subtitle: 'Zgomot maro și roz, ploaie și liniște',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Jazz elvețian pur, FIP și soul',
      },
      'classical-piano': {
        title: 'Clasică și Pian',
        subtitle: 'Corzi FLAC, WQXR și neoclasic',
      },
      'travel-flight': {
        title: 'Călătorie și Zbor',
        subtitle: 'Mască de cabină offline, pârâu și concentrare',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP și FIP',
      },
      'electronic-synth': {
        title: 'Electronic & Synth',
        subtitle: 'FIP Electro, Nightride și NTS',
      },
      'world-pop': {
        title: 'World, Soul & Pop',
        subtitle: 'Ritmuri globale, FIP, dublab și Swiss Pop',
      },
      'local-radio': {
        title: 'Radio local',
        subtitle: 'Posturi populare din țara ta',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino & Dance',
      'Roots, Soul & Rhythm': 'Roots, Soul & Ritm',
      'Rock, Metal & Folk': 'Rock, Metal & Folk',
      'Electronic & Club': 'Electronic & Club',
      'Classical, Stage & Vocal': 'Clasic, Scenă & Vocal',
      'Decades & Global': 'Decenii & Global',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Posturi de tango argentinian, milonga și bandoneon',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano și percuție tropicală',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova din Rio, samba jazz și MPB',
      },
      latin: {
        title: 'Latino & Bachata',
        subtitle: 'Bachata, merengue, cumbia și ritmuri latino',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Chitară spaniolă, cante jondo și sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton și club latino',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta, Chicago, blues electric și acustic',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Motown clasic, neo-soul și deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk anii 70, boogie și groove-uri rare',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'R&B contemporan, voci catifelate și R&B anii 90',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots reggae, dub și sound system jamaican',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, beat-uri underground și clasice rap',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife și groove-uri africane',
      },
      'classic-rock': {
        title: 'Rock clasic',
        subtitle: 'Album rock anii 60–80 și imnuri de chitară',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressive, doom și simfonic',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Punk clasic, post-punk și garage',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw country, bluegrass și Americana',
      },
      folk: {
        title: 'Folk & Acustic',
        subtitle: 'Cantautori, acustic și folk tradițional',
      },
      celtic: {
        title: 'Muzică celtică',
        subtitle: 'Muzică tradițională irlandeză, scoțiană și bretonă',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house și club clasic',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit și techno underground berlinez',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressive și uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle și breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone și atmosferic profund',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: 'Disco anii 70, Italo disco și Nu-Disco',
      },
      opera: {
        title: 'Operă',
        subtitle: 'Arii, bel canto și vocal simfonic',
      },
      baroque: {
        title: 'Baroc',
        subtitle: 'Bach, Vivaldi, clavecin și muzică veche',
      },
      soundtracks: {
        title: 'Coloane sonore',
        subtitle: 'Muzică de film, anime și jocuri video',
      },
      chanson: {
        title: 'Chanson & Cabaret',
        subtitle: 'Chanson francez, café acustic și cabaret',
      },
      gospel: {
        title: 'Gospel & Cor',
        subtitle: 'Coruri gospel, spirituals și muzică sacră vocală',
      },
      '60s': {
        title: 'Oldies anii 60',
        subtitle: 'Rock & roll anii 60, beat și Motown',
      },
      '70s': {
        title: 'Clasice anii 70',
        subtitle: 'Rock, soul, disco și hituri soft din anii 70',
      },
      '80s': {
        title: 'Hituri anii 80 & Wave',
        subtitle: 'Synth-pop anii 80, new wave și retro',
      },
      '90s': {
        title: 'Retro anii 90',
        subtitle: 'Grunge, eurodance și R&B din anii 90',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Pop coreean, city pop japonez și J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Indian',
        subtitle: 'Muzică de film hindi, sitar clasic și ghazal',
      },
      arabic: {
        title: 'Arabă & Orientală',
        subtitle: 'Tarab, oud, rai și melodii din Orientul Mijlociu',
      },
      greek: {
        title: 'Grecească & Mediteraneană',
        subtitle: 'Laiko, rebetiko și sunete din insulele Egee',
      },
      meditation: {
        title: 'Meditație & Yoga',
        subtitle: 'Mindfulness, boluri tibetane și peisaje zen',
      },
      'flac-lossless': {
        title: 'FLAC Lossless',
        subtitle: 'Fluxuri audiofile FLAC 16/24-bit fără reclame',
      },
      'generative-music': {
        title: 'Muzică Generativă 0-MB',
        subtitle: 'Pad-uri procedurale offline, Rhodes și boluri tibetane',
      },
      balkan: {
        title: 'Balcanic & Folclor Est-European',
        subtitle: 'Fanfară balcanică, rădăcini românești și folclor est-european',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth și retro neon',
      },
      'deep-focus': {
        title: 'Concentrare Profundă & Coding',
        subtitle: 'Binaural 40Hz, drone spațiale și fluxuri pentru lucru',
      },
      'cafe-bistro': {
        title: 'Cafenea & Bistro',
        subtitle: 'Murmur cald de cafenea, vinil și lounge acustic',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Ambient Generativ Infinit (Muzică 0-MB)',
        description:
          'Pad-uri pentatonice asincrone și bucle calde de reverb — zero repetiție, 100% sigur pentru recepții.',
      },
      'gen-lofi-rhodes': {
        name: 'Lo-Fi Rhodes Generativ (Muzică 0-MB)',
        description:
          'Acorduri jazz algoritmice de pian electric FM, percuție fină și praf cald de vinil — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Armonică Spațială Profundă (Muzică 0-MB)',
        description:
          'Drone sub-bas minimalist și sclipiri armonice cristaline pentru programare și concentrare profundă.',
      },
      'gen-singing-bowls': {
        name: 'Boluri Tibetane (Muzică 0-MB)',
        description:
          'Armonici acustice de bronz și clopoței meditativi pentru spa, yoga și relaxare de seară.',
      },
      'brown-noise': {
        name: 'Zgomot maro (Scut de somn pentru cămin)',
        description:
          'Zgomot profund și cald de joasă frecvență, creat pentru a masca sunetele din cameră și de pe hol.',
      },
      'soft-rain': {
        name: 'Ploaie ușoară',
        description:
          'Textură blândă de ploaie filtrată, cu variații naturale subtile pentru odihnă și lectură.',
      },
      'ocean-waves': {
        name: 'Valurile oceanului',
        description:
          'Valuri costiere ritmice și lente sintetizate în timp real pentru relaxare profundă.',
      },
      'warm-fireplace': {
        name: 'Șemineu cald',
        description:
          'Vuiet primitor de vatră cu trosnete stocastice discrete pentru ambianța de seară.',
      },
      'binaural-40hz': {
        name: 'Concentrare binaurală 40 Hz',
        description:
          'Purtătoare binaurală subtilă în banda gamma, suprapusă peste un fundal aerisit pentru concentrare intensă.',
      },
      'pink-noise': {
        name: 'Zgomot roz (Echilibru pentru hotel și somn ușor)',
        description:
          'Zgomot echilibrat 1/f cu atenuare caldă a înaltelor, conceput pentru camere de hotel și somn sensibil.',
      },
      'cabin-flight': {
        name: 'Mască cabină de avion (Concentrare și somn în zbor)',
        description:
          'Filtru lin al zumzetului de cabină pe frecvențe joase, care maschează vocile, anunțurile și turbulențele.',
      },
      'mountain-creek': {
        name: 'Pârâu alpin și adiere (Cabană și glamping)',
        description:
          'Debit de apă alpin modulat în bandă, combinat cu o adiere blândă de munte pentru cabane și glamping.',
      },
      'rain-on-tent': {
        name: 'Ploaie pe cort / acoperiș de cabană',
        description:
          'Picături rezonante pe pânză întinsă și acoperiș de lemn pentru glamping, cabane și odihnă.',
      },
      'night-train': {
        name: 'Tren de noapte / vagon de dormit',
        description:
          'Huruit lin de boghiu și cadență ritmică de șine pentru trenuri de noapte și concentrare.',
      },
      'distant-thunder': {
        name: 'Furtună în depărtare',
        description:
          'Ploaie liniștită de seară punctată de tunete joase și calde din vale.',
      },
      'cozy-bistro': {
        name: 'Cafenea / Bistro primitor',
        description:
          'Murmur cald și neinteligibil de cafenea cu clinchete discrete de cești — ideal peste radio.',
      },
      'summer-crickets': {
        name: 'Greieri într-o noapte de vară',
        description:
          'Greieri stereo blânzi într-o seară de vară peste o adiere alpină caldă.',
      },
      'vinyl-crackle': {
        name: 'Trosnet cald de vinil',
        description:
          'Praf fin de pick-up analogic și căldură de bandă — conceput pentru a fi suprapus peste jazz sau clasic.',
      },
      'white-noise': {
        name: 'Zgomot alb (Mască spectru complet)',
        description:
          'Zgomot curat de mascare atenuat peste 10 kHz pentru confort auditiv și somn liniștit.',
      },
      'green-noise': {
        name: 'Zgomot verde (Bandă mediană naturală)',
        description:
          'Zgomot centrat pe 500 Hz, inspirat din natură, reglat pentru concentrare, lectură și somn calm.',
      },
      'binaural-4hz-sleep': {
        name: 'Unde Theta 4Hz pentru somn',
        description:
          'Antrenare binaurală blândă la 4 Hz peste aer maro cald pentru somn profund și odihnitor.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Alege țara pentru radio local',
    modalTitle: 'Țara pentru radio local',
    modalSubtitle: 'Detectată automat după locație sau alege orice țară manual',
    closeAria: 'Închide selectorul de țară',
    autoDetect: 'Detectează automat locația mea',
    autoDetectWithCountry: 'Detectează automat locația mea · {flag} {country}',
    searchPlaceholder: 'Caută țări — România, Germania, Japonia, SUA...',
    searchAria: 'Caută țări',
    clearFilterAria: 'Șterge filtrul de țări',
    regionsAria: 'Regiuni',
    allRegions: 'Toate',
    regions: {
      Europe: 'Europa',
      Americas: 'Americi',
      'Asia & Pacific': 'Asia și Pacific',
      'Middle East & Africa': 'Orientul Mijlociu și Africa',
    },
    noCountryMatchesPrefix: 'Nicio țară nu corespunde cu',
    noCountryMatchesHint:
      'Încearcă să cauți după numele complet al țării sau codul din 2 litere (de ex. RO, DE, JP).',
  },
  likedDrawer: {
    title: 'Melodii apreciate',
    savedLocally: '{count} {trackWord} · salvate local',
    closeAria: 'Închide lista de melodii apreciate',
    searchPlaceholder: 'Caută melodii apreciate...',
    exportLabel: 'Exportă:',
    emptyTitle: 'Nicio melodie apreciată încă',
    noMatchesTitle: 'Nicio melodie potrivită',
    emptyHint: 'Apasă butonul inimă din bara playerului pentru a salva piese în timp ce asculți.',
    removeSongAria: 'Elimină {title}',
    stopPreview: 'Oprește previzualizarea',
    preview30s: 'Previzualizare 30s',
    tabLiked: 'Melodii apreciate',
    tabRecent: 'Ascultate recent',
    recentSubtitle: '{count} {trackWord} în jurnalul local',
    recentSearchPlaceholder: 'Caută în piesele ascultate recent...',
    recentEmptyTitle: 'Nicio piesă ascultată recent',
    recentEmptyHint: 'Piesele de la radio apar automat aici ca să le poți salva cu o atingere.',
    clearHistory: 'Șterge istoricul',
    confirmClear: 'Confirmă ștergerea',
    cancelClear: 'Anulează',
    likeSongAria: 'Salvează {title} la melodii apreciate',
    unlikeSongAria: 'Elimină {title} din melodii apreciate',
    justNow: 'Chiar acum',
    minutesAgo: 'acum {minutes}m',
    hoursAgo: 'acum {hours}h',
    exportCsvAria: 'Descarcă CSV',
    exportM3u8Aria: 'Descarcă playlist M3U8',
    openInLabel: 'Deschide în...',
    openInTrackAria: 'Deschide {title} în serviciile de streaming',
    openOnPlatformAria: 'Deschide {title} pe {platform}',
  },
  shareModal: {
    dialogAria: 'Distribuie ce asculți acum',
    title: 'Distribuie cardul Redat acum',
    closeAria: 'Închide fereastra de distribuire',
    copyPng: 'Copiază PNG',
    pngCopied: 'PNG copiat',
    textCopied: 'Text copiat',
    downloadPng: 'Descarcă PNG',
    shareDirectlyVia: 'Distribuie direct prin',
  },
  installModal: {
    triggerNative: 'Instalare cu 1 clic PWA Web / Mobil',
    triggerFallback: 'Instalează PWA (iOS · Android · macOS)',
    dialogAria: 'Instalează aplicația EZ2Listen',
    title: 'Instalează aplicația EZ2Listen',
    subtitle: 'PWA gratuit · Funcționează offline în zbor',
    closeAria: 'Închide fereastra de instalare',
    description:
      'Adaugă EZ2Listen pe ecranul principal sau pe desktop pentru lansare instantanee pe tot ecranul, comenzi redare/pauză pe ecranul de blocare și peisaje sonore 100% offline pentru Modul Avion.',
    installedBanner:
      'EZ2Listen a fost instalată! O poți lansa acum de pe ecranul principal.',
    oneTapTitle: 'Instalare directă cu 1 atingere disponibilă',
    oneTapDesc:
      'Compatibilă cu Chrome, Edge, Brave și Android. Se instalează curat, fără magazin de aplicații.',
    openingPrompt: 'Se deschide fereastra de instalare...',
    installNow: 'Instalează aplicația acum',
    iosTitle: 'iPhone și iPad (Safari — 2 pași rapizi)',
    iosStep1Prefix: 'Apasă butonul',
    iosStep1Share: 'Partajare',
    iosStep1Suffix: 'din bara de instrumente Safari.',
    iosStep2Prefix: 'Derulează și apasă',
    iosStep2AddToHome: 'Adăugare la ecranul principal',
    iosStep2Middle: ', apoi apasă',
    iosStep2Add: 'Adaugă',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge și Brave',
    otherBrowsersDescPrefix: 'Deschide meniul browserului (',
    otherBrowsersDescMiddle1: 'sau pictograma din bara de adrese) și selectează',
    otherBrowsersInstallApp: 'Instalează aplicația',
    otherBrowsersDescOr: 'sau',
    otherBrowsersAddToHome: 'Adaugă pe ecranul principal',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 peisaje sonore offline incluse',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Cont și sincronizare Google Drive',
    title: 'Sincronizare personală',
    subtitle: 'Date aplicație Google Drive · Zero bază de date pe server',
    closeAria: 'Închide fereastra contului',
    dismissAuthNoticeAria: 'Închide notificarea de autentificare',
    favoriteStationsLabel: 'Posturi favorite',
    likedSongsLabel: 'Melodii apreciate',
    checkingSession: 'Se verifică sesiunea Google...',
    statusSyncing: 'Se sincronizează',
    statusOffline: 'Offline',
    statusError: 'Eroare',
    statusSynced: 'Sincronizat',
    statusSyncedAt: 'Sincronizat la {time}',
    syncNow: 'Sincronizează acum',
    signOut: 'Deconectare',
    signingOut: 'Se deconectează...',
    signedOutHeading: 'Sincronizează favoritele gratuit pe toate dispozitivele',
    signedOutBodyPrefix:
      'Posturile tale radio fixate, melodiile apreciate și setările egalizatorului sunt salvate în folderul privat',
    signedOutBodySuffix:
      'din contul tău personal Google Drive. EZ2Listen nu poate vedea niciun alt fișier din Drive și nu stochează date ale utilizatorilor pe serverele sale.',
    continueWithGoogle: 'Continuă cu Google',
    notConfiguredBanner:
      'Autentificarea cu Google nu este încă configurată pe acest server. Favoritele tale sunt salvate local în acest browser și le poți transfera oricând folosind backup-ul JSON de mai jos.',
    localBackupTitle: 'Fișier de backup local',
    exportBackup: 'Exportă backup (.json)',
    importBackup: 'Importă backup (.json)',
    importBackupInputAria: 'Importă fișierul de backup JSON',
    backupMergedOk: 'Backup-ul a fost îmbinat cu succes cu posturile și melodiile tale apreciate.',
    backupImportFallbackError: 'Nu s-a putut importa fișierul de backup.',
    backupReadError: 'Nu s-a putut citi fișierul selectat.',
    authErrors: {
      not_configured:
        'Autentificarea cu Google nu este încă configurată pe acest server. Poți folosi în continuare favoritele locale și backup-ul JSON.',
      cancelled: 'Autentificarea cu Google a fost anulată.',
      invalid_state: 'Verificarea autentificării a expirat. Încearcă să te conectezi din nou.',
      oauth_failed: 'Nu s-a putut finaliza autentificarea cu Google. Încearcă din nou.',
      default: 'Autentificarea cu Google a eșuat. Încearcă din nou.',
    },
    syncErrors: {
      sessionExpired: 'Sesiunea ta Google a expirat. Te rugăm să te conectezi din nou.',
      unableToSync:
        'Nu se poate sincroniza cu Google Drive momentan. Modificările locale rămân în siguranță.',
      cloudSaveFailed: 'Salvarea în cloud a eșuat. Se va reîncerca automat.',
      invalidJson: 'Fișierul selectat nu este un JSON valid.',
      invalidFormat: 'Fișierul nu respectă formatul de backup EZ2Listen.',
      importedLocalUploadFailed: 'Importat local, dar încărcarea în Google Drive a eșuat.',
    },
  },
  footer: {
    sectionAria: 'Despre EZ2Listen și EZ2Stay',
    builtAndSponsoredBy: 'Creat și susținut de',
    ez2stayTagline:
      '— platformă gratuită pentru unități de cazare și oaspeți: hosteluri, apartamente, cabane, hoteluri și glamping din toată lumea.',
    hostCta:
      'Administrezi o unitate de cazare? Oferă oaspeților audio gratuit fără reclame și un ghid digital inteligent →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Canale oficiale EZ2Listen',
    analyticsPreferences: 'Preferințe analiză',
    footerNavAria: 'Navigare subsol',
    navRadio: 'Radio',
    navInstall: 'Instalare',
    navPrivacy: 'Confidențialitate și Legal',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA & WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Ascultă oriunde — Gratuit și Open Source',
    heroDescPart1:
      'Instalează EZ2Listen cu 1 clic pe iOS, Android sau macOS pentru peisaje sonore offline în Modul Avion și comenzi pe ecranul de blocare — sau rulează',
    heroDescPart2: 'pe Windows 11 cu un proxy local',
    heroDescPart3:
      'StreamProxy, egalizator universal pe 10 benzi, Live DVR de 5 minute și înregistrare pre-roll de 30 de secunde.',
    downloadWinCta: 'Descarcă EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Deschide Web Radio',
    platformsAria: 'Platforme Mobile și Web PWA',
    iosBadge: 'iOS & iPadOS',
    iosTitle: 'PWA pentru iPhone și iPad',
    iosDescPrefix: 'Deschide',
    iosDescInSafari: 'în Safari, apasă',
    iosDescShare: 'Partajare',
    iosDescAddToHome: 'Adăugare la ecranul principal',
    iosDescSuffix:
      '. Include modul ecran complet independent, comenzi MediaSession pe ecranul de blocare și 8 peisaje sonore offline pentru Modul Avion.',
    androidBadge: 'Android 1-Tap',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Instalează cu o singură atingere prin',
    androidDescInstallApp: 'Instalează aplicația',
    androidDescSuffix:
      '— fără cont Play Store. Păstrează peisajele sonore procedurale pentru somn și zbor salvate local, pentru călătorii fără consum de date.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'Aplicație Web macOS și Desktop',
    desktopWebDesc:
      'Rulează direct în orice browser modern sau instalează ca fereastră PWA pe macOS (Safari, Chrome, Arc, Brave, Edge) cu streaming FLAC lossless și egalizator pe 10 benzi.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Fără conturi în cloud. Toate setările, melodiile apreciate, fluxurile personalizate și înregistrările DVR rămân 100% locale pe PC-ul tău.',
    verifySha256: 'Verifică SHA256SUMS.txt',
    installerTitle: 'Program de instalare Windows (NSIS Setup)',
    installerBadge: 'Recomandat',
    installerDesc:
      'Instalator standard pentru Windows 11 x64 cu scurtătură în Start Menu, integrare System Tray și pornire opțională la autentificare.',
    installerCta: 'Descarcă Installer (.exe)',
    portableTitle: 'Executabil portabil',
    portableBadge: 'Fără instalare',
    portableDesc:
      'Un singur executabil autonom care rulează direct din orice folder sau stick USB fără a modifica fișierele de sistem.',
    portableCta: 'Descarcă Portable (.exe)',
    ossAria: 'Auditabilitate Open Source',
    ossBadge: 'APACHE-2.0 · ZERO TELEMETRIE',
    ossTitle: '100% Open Source pe GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Nu te baza pe executabile opace. Fiecare linie din PWA-ul web, furnizorii fără reclame, peisajele sonore procedurale Web Audio și aplicația desktop Windows 11 este publică, auditabilă și compilată în fluxuri reproductibile GitHub Actions cu sume de verificare',
    ossDescSuffix: 'publicate.',
    ossCta: 'Inspectează codul pe GitHub',
    featuresAria: 'Funcții Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Windows 11 Mica UI și Mini-Player',
        description:
          'Estetică nativă tip sticlă fără margini, cu nuanță dinamică din coperta albumului, Mini-Player plutitor mereu deasupra și lansare instantanee.',
        badge: 'Win11 Nativ',
      },
      streamProxy: {
        title: 'StreamProxy local 127.0.0.1',
        description:
          'Fluxurile trec printr-un proxy local strict loopback pe dispozitivul tău, deblocând DSP Web Audio fără restricții CORS și extragerea precisă a metadatelor ICY.',
        badge: 'Doar Loopback',
      },
      hiResFlac: {
        title: 'FLAC Hi-Res și Director Global fără reclame',
        description:
          'Fluxuri FLAC lossless și AAC de la Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, plus Radio Browser și URL-uri personalizate.',
        badge: 'Lossless FLAC',
      },
      parametricEq: {
        title: 'Egalizator parametric universal pe 10 benzi',
        description:
          'Egalizator BiquadFilter complet 32 Hz – 16 kHz cu presetări de studio și Smart Loudness, funcțional pe orice flux, inclusiv Icecast și HLS.',
        badge: 'DSP 10 benzi',
      },
      liveDvr: {
        title: 'Derulare înapoi Live DVR de 5 minute',
        description:
          'Buffer circular local continuu care îți permite să derulezi înapoi până la 5 minute pe orice post live, fără a rata nimic.',
        badge: 'Buffer 300s',
      },
      clipRecorder: {
        title: 'Înregistrare clip cu Pre-Roll de 30 de secunde',
        description:
          'Auzi o piesă grozavă? Apasă Înregistrare și EZ2Listen salvează ultimele 30 de secunde din buffer-ul DVR direct în Music/EZ2Listen Recordings.',
        badge: 'Pre-Roll 30s',
      },
      systemTray: {
        title: 'System Tray și taste rapide globale Ctrl+Alt+L',
        description:
          'Minimizează în tray pentru ascultare toată ziua. Apasă Ctrl+Alt+L din orice joc sau aplicație pentru a aprecia piesa curentă cu o notificare Windows discretă.',
        badge: 'Taste globale',
      },
      obsExport: {
        title: 'Export now-playing.txt pentru OBS Studio',
        description:
          'Scrie automat piesa și artistul activ într-un fișier local now-playing.txt pentru overlay-uri de stream pe Twitch, YouTube și Discord.',
        badge: 'Gata de stream',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Notă: În caz de discrepanțe, versiunea în limba engleză a acestei Politici de confidențialitate și a Informațiilor privind operatorul reprezintă textul original cu valoare juridică obligatorie.',
    badge: 'ARHITECTURĂ PRIVACY-FIRST',
    heading: 'Politica de confidențialitate și informații despre operator',
    storageHeading: 'Stocare Local-First și sincronizare opțională Google Drive',
    storageP1Part1:
      'EZ2Listen nu necesită cont de utilizator și funcționează fără niciun tracker publicitar terț. Implicit, melodiile apreciate, posturile fixate, nivelul volumului și preferințele egalizatorului sunt stocate exclusiv în',
    storageP1Part2: 'al browserului tău (sau local pe disc în aplicația desktop Windows 11).',
    storageP2Part1:
      'Dacă alegi opțional să te conectezi cu Google pentru a sincroniza favoritele între dispozitive, EZ2Listen solicită exclusiv profilul tău de bază (',
    storageP2Part2: ') și folderul privat ascuns al aplicației din Google Drive (',
    storageP2Part3: ') pentru a stoca un singur fișier',
    storageP2Part4:
      'în propriul tău Google Drive. EZ2Listen nu poate accesa alte fișiere din Google Drive, nu stochează profiluri de utilizator sau favorite în nicio bază de date pe server și păstrează sesiunea OAuth într-un cookie criptat',
    storageP2Part5: '.',
    storageP3:
      'Când redai un flux radio terț, browserul tău se conectează direct la serverul HTTPS oficial al acelui radiodifuzor. Peisajele sonore procedurale pentru călătorie și somn (Zgomot maro, Zgomot roz, Mască cabină de avion, Pârâu alpin și adiere, Ploaie ușoară, Valurile oceanului, Șemineu cald, Concentrare binaurală 40 Hz) sunt sintetizate 100% local în browser folosind Web Audio API, fără nicio cerere de rețea externă.',
    hospitalityHeading: 'Ospitalitate și integrare în ghidurile digitale ez2stay.com',
    hospitalityP1Part1: 'Ruta de player',
    hospitalityP1Part2:
      'poate fi integrată în ghidurile digitale pentru oaspeți din domeniul ospitalității, inclusiv în proprietățile care utilizează',
    hospitalityP1Part3:
      '. Platforma de bază este gratuită, fără card bancar, iar widgeturile integrate nu pornesc niciodată redarea audio automat fără o apăsare explicită a oaspetelui. Nu se partajează date personale ale oaspeților între ghidul digital care integrează playerul și EZ2Listen.',
    streamsHeading: 'Fluxuri publice terțe și notificări',
    streamsP1Part1:
      'EZ2Listen acționează exclusiv ca player tehnic și index: browserele se conectează direct la fluxurile publice oficiale de origine, fără găzduire secundară sau proxy audio pe serverele noastre. Widgeturile comerciale pentru recepții (',
    streamsP1Part2:
      ') redau exclusiv peisaje sonore procedurale generate în browser. Orice titular de drepturi sau operator al unui post care dorește eliminarea unui link din directorul public indexat poate contacta',
    streamsP1Part3: '.',
    operatorHeading: 'Date legale de identificare ale operatorului',
    legalEntityLabel: 'Entitate juridică',
    taxIdLabel: 'Cod de înregistrare fiscală (CUI)',
    tradeRegisterLabel: 'Registrul Comerțului (Reg. Com.)',
    contactEmailLabel: 'E-mail de contact',
    analyticsHeading: 'Analiză opțională axată pe confidențialitate (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen funcționează fără trackere publicitare, fără personalizarea reclamelor și fără jurnalizarea adreselor IP sau a fluxurilor audio ascultate. Dacă măsurarea GA4 este configurată pe această instanță, stocarea pentru analiză rămâne implicit refuzată până când îți exprimi acordul explicit.',
    analyticsP2:
      'Dacă alegi să permiți analiza, sunt colectate exclusiv metrici agregate anonime (precum redările de posturi sau peisaje sonore, solicitările de instalare PWA și linkurile externe), cu anonimizarea IP activată și Google Signals dezactivat. Îți poți retrage sau modifica opțiunea oricând.',
    analyticsManageCta: 'Gestionează preferințele de analiză',
  },
  consent: {
    bannerAria: 'Preferințe de confidențialitate și analiză',
    title: 'Analiză fără reclame',
    description:
      'EZ2Listen nu are reclame și nu face tracking publicitar. Permiți metrici agregate anonime ca să știm ce funcții radio și de somn sunt mai utile?',
    accept: 'Permite analiza',
    decline: 'Păstrează refuzat',
    privacyLinkLabel: 'Politica de confidențialitate',
    closeAria: 'Închide preferințele de analiză',
    statusGranted: 'Opțiune curentă: Analiza anonimă este permisă',
    statusDenied: 'Opțiune curentă: Analiza este dezactivată',
  },
  aeo: {
    homeSectionAria: 'Despre EZ2Listen și întrebări frecvente',
    homeBadge: 'GHID ȘI ÎNTREBĂRI FRECVENTE',
    homeTitle: 'Ce este EZ2Listen?',
    homeSummary:
      'EZ2Listen este un player radio mondial gratuit, fără reclame și open-source (Apache-2.0) cu peisaje sonore offline pentru somn, operat de ECHIPA DE TOCILARI S.R.L. și susținut de EZ2Stay. Ascultă posturi FLAC lossless sau sintetizează local în browser 8 peisaje sonore procedurale de 0 MB pe iOS, Android, macOS și Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Este EZ2Listen cu adevărat 100% gratuit și fără reclame?',
        answer:
          'Da. EZ2Listen este complet gratuit, fără card bancar, fără abonamente și fără reclame audio sau bannere introduse. Codul este open-source sub licență Apache-2.0 și susținut de EZ2Stay.',
      },
      q2: {
        question: 'Cum funcționează peisajele sonore offline de 0 MB în Modul Avion?',
        answer:
          'Toate cele 8 peisaje sonore pentru somn și călătorie — Zgomot maro, Zgomot roz, Mască cabină de avion, Pârâu alpin și adiere, Ploaie ușoară, Valurile oceanului, Șemineu cald și Concentrare binaurală 40 Hz — sunt sintetizate în timp real pe dispozitiv prin Web Audio API, fără fișiere descărcate, funcționând complet offline în Modul Avion.',
      },
      q3: {
        question: 'Ce posturi radio FLAC lossless și fără reclame sunt incluse?',
        answer:
          'EZ2Listen reunește fluxuri publice lossless FLAC și fără reclame precum Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS și Nightride, alături de posturi locale pe țări.',
      },
      q4: {
        question: 'Pot instala EZ2Listen pe iPhone, iPad, Android sau macOS fără magazin de aplicații?',
        answer:
          'Da. EZ2Listen este o aplicație Web Progresivă (PWA). Pe iPhone sau iPad, deschide ez2listen.com în Safari și apasă Partajare apoi Adăugare la ecranul principal. Pe Android, Chrome, Edge sau macOS, apasă Instalează aplicația pentru un player dedicat cu comenzi pe ecranul de blocare.',
      },
      q5: {
        question: 'Include EZ2Listen un Sleep Timer și egalizator audio?',
        answer:
          'Da. Ai la dispoziție un egalizator parametric pe 10 benzi (32 Hz – 16 kHz) cu 10 presetări de studio și un Sleep Timer (15 – 90 minute) care reduce treptat volumul înainte de oprire.',
      },
      q6: {
        question: 'Pot hostelurile, hotelurile și apartamentele să integreze EZ2Listen pentru oaspeți?',
        answer:
          'Da. Unitățile de cazare pot integra playerul /embed în ghidurile digitale pentru oaspeți, inclusiv modul 100% fără drepturi de autor pentru recepții (preset=lobby-safe) cu peisaje sonore procedurale și fără redare automată.',
      },
    },
    downloadSectionAria: 'Întrebări frecvente despre instalare și Windows 11 Studio',
    downloadBadge: 'GHID DE INSTALARE ȘI FAQ',
    downloadTitle: 'Diferența dintre Web PWA și Windows 11 Native Studio',
    downloadSummary:
      'Folosește PWA-ul cu 1 clic pe iOS, Android, macOS și Linux pentru ascultare instantanee și peisaje sonore offline în Modul Avion, sau instalează EZ2Listen.exe pe Windows 11 pentru proxy local 127.0.0.1 StreamProxy, Live DVR de 5 minute și export OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Ce funcții în plus oferă Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio adaugă interfață Mica transparentă, Mini-Player plutitor mereu deasupra, proxy loopback local 127.0.0.1 pentru egalizator pe 10 benzi fără restricții CORS pe orice flux, derulare Live DVR de 5 minute, înregistrare pre-roll de 30s, taste globale Ctrl+Alt+L și export now-playing.txt pentru OBS.',
      },
      q2: {
        question: 'Cum pot verifica faptul că executabilul EZ2Listen.exe este sigur și autentic?',
        answer:
          'Fiecare pachet Windows 11 NSIS și versiunea portabilă sunt compilate transparent prin fluxuri reproductibile GitHub Actions din depozitul public Apache-2.0 wilhelm-create/EZ2Listen și publicate cu sume criptografice SHA256SUMS.txt.',
      },
      q3: {
        question: 'Am nevoie de un cont Play Store sau App Store pentru a instala pe telefon?',
        answer:
          'Nu. EZ2Listen se instalează direct din browser ca PWA ușor pe iPhone, iPad, Android și macOS, fără cont de magazin de aplicații și fără telemetrie.',
      },
    },
  },
  embed: {
    tapToPlay: 'Apasă pentru redare',
    playing: 'Se redă',
    zeroAdsBadge: '0% Reclame',
    lobbySafeBadge: '100% Fără drepturi de autor · Lobby Safe',
    welcomePrefix: 'Bun venit, oaspete la',
    welcomeSuffix:
      '— Bucură-te gratuit și fără reclame de audio pentru călătorie și somn în timpul șederii și în fiecare călătorie.',
    unmuteAria: 'Activează sunetul',
    muteAria: 'Dezactivează sunetul',
    pauseAudioAria: 'Pune audio pe pauză',
    playAudioAria: 'Redă audio',
    presetStationsAria: 'Posturi presetate',
    presets: {
      sleep: {
        label: 'Scut de somn pentru cămin',
        description:
          'Zgomot maro procedural, Ploaie ușoară și tonuri ambientale pentru somn neîntrerupt.',
      },
      chill: {
        label: 'Relaxare de seară',
        description: 'Ritmuri calde, downtempo și peisaje sonore fără reclame.',
      },
      jazz: {
        label: 'Jazz pentru cafeaua de dimineață',
        description: 'Jazz pur fără reclame de la Radio Swiss Jazz și FIP Jazz.',
      },
      classical: {
        label: 'Calm clasic',
        description: 'Muzică clasică neîntreruptă, fără reclame și fără discuții.',
      },
      'lobby-safe': {
        label: 'Lobby Safe (100% Fără drepturi de autor)',
        description:
          'Peisaje sonore Web Audio 100% procedurale, sigure pentru recepții și spații comerciale.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Vizualizator muzical pe ecran complet',
    canvasAria: 'Suprafață animată reactivă la muzică',
    liveAudioSync: 'Sincronizare audio live',
    ambientSync: 'Puls ambiental',
    pausedStatus: 'În pauză',
    enterFullscreen: 'Ecran complet',
    exitFullscreen: 'Ieșire din ecran complet',
    hideHud: 'Mod Zen (ascunde comenzile)',
    showHud: 'Afișează comenzile',
    zenHint: 'Mișcă cursorul sau apasă H pentru a afișa comenzile',
    closeAria: 'Închide vizualizatorul',
    previousStation: 'Postul anterior',
    nextStation: 'Postul următor',
    modeGroupAria: 'Mod vizual al vizualizatorului',
    intensityGroupAria: 'Intensitatea animației vizualizatorului',
    shortcutsHint:
      'F Ecran complet · M/Shift+M Mod · 1-9,0 Scenă · H Zen · Space Redare/Pauză · Esc Închidere',
    modes: {
      mix: 'Mix automat',
      kaleidoscope: 'Caleidoscop',
      aurora: 'Auroră',
      prism: 'Prismă',
      nebula: 'Nebuloasă',
      synthwave: 'Synthwave',
      fluid: 'Plasmă',
      wave: 'Valuri',
      vortex: 'Vortex',
      fireflies: 'Licurici',
      cyberpulse: 'Cyber EQ',
      lightning: 'Furtună',
      hypercube: 'Hipercub',
      supernova: 'Supernovă',
    },
    intensities: {
      calm: 'Calm',
      balanced: 'Echilibrat',
      vivid: 'Intens',
    },
  },
  passportModal: {
    triggerLabel: 'Pașaport',
    triggerAria: 'Deschide Pașaportul de Ascultare',
    dialogAria: 'Pașaport de Ascultare 100% Local',
    title: 'Pașaport de Ascultare',
    subtitle: 'Salvat 100% local în browserul tău, fără urmărire și fără telemetrie în cloud.',
    privacyBadge: '100% Local · Zero Urmărire',
    closeAria: 'Închide Pașaportul de Ascultare',
    adFreeHoursLabel: 'Ore Fără Reclame',
    minutesAndTracksHint: '{minutes} min · {tracks} piese',
    countriesVisitedLabel: 'Țări Vizitate',
    noCountriesYet: 'Ascultă posturi din lume pentru a colecționa ștampile de țară',
    dataSavedLabel: 'Date Economisite',
    zeroMbMinutesHint: '{minutes} min prin audio 0-MB',
    currentStreakLabel: 'Serie Curentă',
    streakDaysValue: '{days} zile',
    activeDaysHint: '{days} zile active',
    topStationsHeading: 'Top Posturi Ascultate',
    topStationsEmpty: 'Ascultă timp de un minut orice post sau peisaj sonor pentru a-ți completa pașaportul.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Previzualizare Card 1080×1080',
    cardBrandTitle: 'PAȘAPORT DE ASCULTARE',
    downloadPng: 'Descarcă Card PNG',
    shareCard: 'Distribuie',
    sharedCopied: 'Rezumatul pașaportului a fost copiat',
    shareSummaryTemplate:
      'Pașaportul meu EZ2Listen: {hours}h radio fără reclame în {countries} țări ({mb} MB economisiți cu peisaje sonore 0-MB) — https://ez2listen.com',
    resetStats: 'Resetează Statisticile',
    resetConfirmPrompt: 'Ștergi toate statisticile locale din pașaport de pe acest dispozitiv?',
    confirmReset: 'Confirmă Resetarea',
    cancelReset: 'Anulează',
  },
  pomodoro: {
    triggerLabel: 'Focus',
    triggerAria: 'Deschide Cronometrul Pomodoro Focus',
    activePillAria: 'Cronometru Pomodoro activ — atinge pentru comenzi',
    dialogAria: 'Cronometru Audio Pomodoro Focus',
    title: 'Cronometru Pomodoro Focus',
    subtitle: 'Sesiuni de concentrare fără reclame, cu unde binaurale 40Hz și boluri tibetane offline.',
    closeAria: 'Închide Cronometrul Pomodoro Focus',
    phaseFocus: 'Concentrare',
    phaseShortBreak: 'Pauză Scurtă',
    phaseLongBreak: 'Pauză Lungă',
    presetGroupAria: 'Presetări interval Pomodoro',
    presetClassic: 'Clasic 25/5',
    presetClassicDesc: '25m focus · 5m pauză',
    presetDeep: 'Lucru Profund 50/10',
    presetDeepDesc: '50m focus · 10m pauză',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m focus · 3m pauză',
    presetCustom: 'Personalizat',
    presetCustomDesc: 'Alege minutele de focus și pauză',
    customFocusLabel: 'Focus (1–180 min)',
    customBreakLabel: 'Pauză (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Pornește Focus',
    pauseTimer: 'Pauză',
    resumeTimer: 'Continuă',
    resetTimer: 'Resetează',
    skipPhase: 'Sari Etapa',
    cycleProgressTemplate: 'Ciclul {current} din {total}',
    completedCyclesTemplate: '{count} finalizate',
    automationHeading: 'Automatizare Audio Inteligentă',
    autoAmbienceLabel: 'Strat Focus 40Hz + Ploaie',
    autoAmbienceHint: 'Activează 40Hz Binaural + Ploaie Lină în timpul concentrării și reduce ușor volumul în pauză.',
    chimeLabel: 'Clopoțel Bol Tibetan',
    chimeHint: 'Sunet cald de bol tibetan (2,5s Web Audio 100% offline) la schimbarea etapelor.',
    seoGuideLinkLabel: 'Ghid Radio Pomodoro Focus',
  },
  alarm: {
    triggerLabel: 'Alarmă',
    triggerAria: 'Deschide Alarma Radio cu Fade-In de Răsărit',
    activePillAria: 'Alarmă de trezire setată la {time} — atinge pentru editare',
    dialogAria: 'Alarmă Radio de Trezire cu Fade-In',
    title: 'Alarmă Radio de Trezire',
    subtitle:
      'Creștere lină a volumului ca la răsărit, cu rezervă procedurală 0-MB offline dacă pică Wi-Fi-ul peste noapte.',
    closeAria: 'Închide Alarma de Trezire',
    enableLabel: 'Activează Alarma de Trezire',
    enableHint:
      'Păstrează fila sau aplicația PWA deschisă peste noapte pentru redarea programată.',
    timeLabel: 'Ora de Trezire',
    daysLabel: 'Zile de Repetare',
    daysHintDaily: 'Zilnic (următoarea apariție)',
    dayMon: 'L',
    dayTue: 'M',
    dayWed: 'M',
    dayThu: 'J',
    dayFri: 'V',
    daySat: 'S',
    daySun: 'D',
    dayMonAria: 'Luni',
    dayTueAria: 'Marți',
    dayWedAria: 'Miercuri',
    dayThuAria: 'Joi',
    dayFriAria: 'Vineri',
    daySatAria: 'Sâmbătă',
    daySunAria: 'Duminică',
    stationLabel: 'Post Radio sau Peisaj Sonor de Trezire',
    stationGroupRadio: 'Radio de Dimineață Fără Reclame',
    stationGroupSoundscapes: 'Peisaje Sonore 0-MB Offline',
    fallbackLabel: 'Rezervă 0-MB Offline (Fără Internet)',
    fallbackBadge: 'Rezervă 0-MB Offline Activă · Sigură în Mod Avion',
    fadeDurationLabel: 'Durată Fade-In Răsărit',
    fadeMinutesOption: '{minutes}m',
    targetVolumeLabel: 'Volum Țintă la Trezire',
    targetVolumeValue: '{volume}%',
    testFadeButton: 'Testează Fade',
    nextAlarmInHoursMinutes: 'Următoarea alarmă în {hours}h {minutes}m ({time})',
    nextAlarmInMinutes: 'Următoarea alarmă în {minutes}m ({time})',
    nextAlarmDisabled: 'Alarma este oprită în prezent',
    snoozedStatusTemplate: 'Amânată — sună din nou în {minutes}m',
    ringingBannerAria: 'Alarma de Trezire Sună',
    ringingTitle: 'Bună Dimineața — Alarmă Răsărit',
    ringingStationSubtitle: 'Creștere lină: {station}',
    ringingFallbackActiveBadge: 'Rezervă 0-MB Offline Activă',
    snoozeButtonTemplate: 'Amână {minutes}m',
    dismissAwakeButton: 'M-am Trezit (Oprește)',
  },
  bedside: {
    triggerLabel: 'Noptieră',
    triggerAria: 'Deschide Modul Ceas OLED de Noptieră',
    dialogAria: 'Ceas OLED de Noptieră',
    modeBadge: 'Ceas OLED Noptieră',
    themeGroupAria: 'Temperatură culoare OLED',
    themeAmber: 'Chihlimbar',
    themeRed: 'Roșu Nocturn',
    themeWhite: 'Alb Difuz',
    cycleThemeButton: 'Temă: {theme}',
    cycleThemeAria: 'Schimbă tema de culoare OLED (curentă: {theme})',
    dimmerLabel: 'Luminozitate',
    dimmerAria: 'Luminozitate ceas OLED',
    dimmerValue: '{percent}%',
    sleepActiveBadge: 'Somn {remaining}',
    sleepInactiveBadge: 'Somn Oprit',
    alarmActiveBadge: 'Alarmă {time}',
    alarmSnoozedBadge: 'Amânată {time}',
    alarmOffBadge: 'Alarmă Oprită',
    noStationLabel: 'Atinge Redă pentru audio nocturn',
    pausedBadge: 'În pauză',
    liveBadge: 'Redare',
    addSleep15Button: '+15m Somn',
    addSleep15Aria: 'Adaugă 15 minute la temporizatorul de somn',
    playButton: 'Redă',
    pauseButton: 'Pauză',
    exitButton: 'Ieșire',
    exitAria: 'Ieși din modul OLED de noptieră',
    wakeLockActiveBadge: 'Ecran Activ',
  },
};
