import type { SiteDictionary } from '../types';

export const EL_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις & ηχοτοπία ύπνου',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Μινιμαλιστικό παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις, σταθμοί FLAC χωρίς απώλειες και ηχοτοπία ταξιδιού & ύπνου εκτός σύνδεσης — δωρεάν για όλους σε iOS, Android, macOS και Windows 11.',
    ogTitle: 'EZ2Listen — Παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις & ηχοτοπία ύπνου',
    ogDescription:
      'Μινιμαλιστικό παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις, σταθμοί FLAC χωρίς απώλειες και ηχοτοπία ταξιδιού & ύπνου 100% εκτός σύνδεσης — δωρεάν και ανοιχτού κώδικα.',
    twitterTitle: 'EZ2Listen — Παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις & ηχοτοπία ύπνου',
    twitterDescription:
      'Μινιμαλιστικό παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις και ηχοτοπία ταξιδιού & ύπνου εκτός σύνδεσης — δωρεάν και ανοιχτού κώδικα.',
    downloadTitle: 'Λήψη & Εγκατάσταση EZ2Listen — PWA για iOS, Android, macOS & Windows 11 Studio',
    downloadDescription:
      'Εγκαταστήστε το EZ2Listen με 1 κλικ ως PWA εκτός σύνδεσης σε iOS, Android και macOS ή κατεβάστε το ανοιχτού κώδικα Windows 11 Native Studio (EZ2Listen.exe) με παγκόσμιο ραδιόφωνο FLAC, 127.0.0.1 StreamProxy, καθολικό ισοσταθμιστή 10 ζωνών, Live DVR 5 λεπτών και εξαγωγή OBS.',
    privacyTitle: 'Πολιτική Απορρήτου & Νομικές Πληροφορίες — EZ2Listen',
    privacyDescription:
      'Πολιτική απορρήτου, λεπτομέρειες τοπικής αποθήκευσης, ενσωμάτωση στους οδηγούς φιλοξενίας EZ2Stay και νομικές πληροφορίες διαχειριστή για το EZ2Listen.',
    embedTitle: 'Ενσωματωμένο πρόγραμμα αναπαραγωγής EZ2Listen',
    embedDescription:
      'Ενσωματώσιμο πρόγραμμα αναπαραγωγής ραδιοφώνου χωρίς διαφημίσεις και διαδικαστικών ηχοτοπίων ελεύθερων δικαιωμάτων.',
  },
  common: {
    switchToLight: 'Αλλαγή σε φωτεινή λειτουργία',
    switchToDark: 'Αλλαγή σε σκοτεινή λειτουργία',
    backToRadio: 'Επιστροφή στο Ραδιόφωνο',
    navPrivacy: 'Απόρρητο',
    navDownload: 'Λήψη',
    languageLabel: 'Γλώσσα',
    selectLanguage: 'Επιλογή γλώσσας',
    close: 'Κλείσιμο',
    play: 'Αναπαραγωγή',
    pause: 'Παύση',
    mute: 'Σίγαση',
    unmute: 'Κατάργηση σίγασης',
    stationSingular: 'σταθμός',
    stationPlural: 'σταθμοί',
    liveStationSingular: 'ζωντανός σταθμός',
    liveStationPlural: 'ζωντανοί σταθμοί',
    trackSingular: 'κομμάτι',
    trackPlural: 'κομμάτια',
    matchSingular: 'αποτέλεσμα',
    matchPlural: 'αποτελέσματα',
    activeBadge: 'Ενεργό',
  },
  player: {
    sleepOff: 'Ύπνος: Ανενεργό',
    sleepMinutesTemplate: '{minutes} λεπτά',
    sleepTimerAria: 'Χρονοδιακόπτης ύπνου',
    searchPlaceholder: 'Αναζήτηση σταθμών, ειδών ή συγκροτημάτων...',
    searchAria: 'Αναζήτηση σταθμών, ειδών ή συγκροτημάτων',
    openEqualizerAria: 'Άνοιγμα ισοσταθμιστή 10 ζωνών',
    openVisualizerAria: 'Άνοιγμα οπτικοποίησης μουσικής σε πλήρη οθόνη',
    openVisualizerLabel: 'Εφέ',
    openLikedSongsAria: 'Άνοιγμα αγαπημένων τραγουδιών',
    accountSignedInAria: 'Λογαριασμός: {email}',
    accountSignedInTitle: 'Συγχρονισμένο με {email}',
    signInAndSync: 'Σύνδεση & Συγχρονισμός',
    signInShort: 'Σύνδεση',
    installApp: 'Εγκατάσταση',
    radioHeading: 'Ραδιόφωνο',
    radioSubtitle: 'Παγκόσμιοι σταθμοί χωρίς διαφημίσεις & ηχοτοπία ύπνου εκτός σύνδεσης — δωρεάν για όλους.',
    offlineBadge: 'Εκτός σύνδεσης / Λειτουργία πτήσης — Ενεργά διαδικαστικά ηχοτοπία',
    stayWelcomePrefix: 'Καλώς ήρθατε, επισκέπτη του',
    stayWelcomeSuffix: '— Απολαύστε δωρεάν ήχο χωρίς διαφημίσεις κατά τη διαμονή σας.',
    dismissWelcomeAria: 'Απόρριψη μηνύματος καλωσορίσματος',
    dockAria: 'Χειριστήρια αναπαραγωγής ήχου',
    chooseCategoryPrompt: 'Επιλέξτε μια κατηγορία για ακρόαση',
    connecting: 'Σύνδεση...',
    dockIdleSubtitle: 'Παγκόσμιο ραδιόφωνο χωρίς διαφημίσεις & ηχοτοπία ύπνου εκτός σύνδεσης',
    nextStation: 'Επόμενος σταθμός',
    saveStationToFavorites: 'Αποθήκευση σταθμού στα αγαπημένα',
    removeStationFromFavorites: 'Αφαίρεση σταθμού από τα αγαπημένα',
    likeCurrentTrack: 'Προσθήκη τρέχοντος κομματιού στα αγαπημένα',
    shareCurrentTrack: 'Κοινοποίηση τρέχοντος κομματιού',
    volumeAria: 'Ένταση ήχου',
    eqTitle: 'Ισοσταθμιστής 10 ζωνών',
    eqDspActive: 'DSP 10 ζωνών ενεργό στην τρέχουσα ροή',
    eqDspSupported: 'Ενεργό σε ηχοτοπία & ροές CORS',
    eqCloseAria: 'Κλείσιμο ισοσταθμιστή',
    eqPresetLabel: 'Προεπιλογή Studio',
    eqBandGainAria: 'Ενίσχυση {hz} Hz',
    eqPresets: {
      flat: 'Επίπεδη (Αναφορά)',
      'vocal-clarity': 'Καθαρότητα φωνής',
      'warm-bass': 'Ζεστό μπάσο',
      'late-night': 'Νυχτερινή ακρόαση',
      'jazz-club': 'Jazz Club',
      'classical-hall': 'Αίθουσα κλασικής',
      electronic: 'Ηλεκτρονική',
      'rock-punch': 'Δυναμικό Rock',
      'podcast-voice': 'Podcast & Φωνή',
      'audiophile-v': 'Audiophile καμπύλη V',
    },
    manualAdSkipReason: 'Χειροκίνητη παράλειψη διαφήμισης',
    commercialBreakReason: 'Εντοπίστηκε διαφημιστικό διάλειμμα',
    stationGainLabel: 'Ρύθμιση έντασης σταθμού',
    stationGainReset: 'Επαναφορά',
    stationGainAria: 'Ρύθμιση έντασης ανά σταθμό σε ντεσιμπέλ',
    stationGainNoStation: 'Επιλέξτε σταθμό για ρύθμιση',
    crossfadeLabel: 'Ομαλή μετάβαση σταθμών',
    crossfadeOff: 'Ανενεργό',
  },
  browser: {
    stationBrowserAria: 'Περιηγητής σταθμών',
    radioCategoriesAria: 'Κατηγορίες ραδιοφώνου',
    radioCategoriesListAria: 'Κατηγορίες ραδιοφώνου',
    categoriesTablistAria: 'Κατηγορίες',
    subtitleFlacLossless: '{brand} · FLAC χωρίς απώλειες',
    subtitleOfflineSoundscape: 'Ηχοτοπίο εκτός σύνδεσης · 0 MB',
    subtitleZeroTalk: '{brand} · 0% Ομιλία',
    subtitleLiveStream: 'Ζωντανή ροή',
    yourFavoriteStations: 'Οι αγαπημένοι σας σταθμοί',
    savedCount: '{count} αποθηκευμένοι',
    playingNow: 'Αναπαραγωγή τώρα',
    unpinStationAria: 'Ξεκαρφίτσωμα {name}',
    pinStationAria: 'Καρφίτσωμα {name}',
    removeFromFavoritesTitle: 'Αφαίρεση από τα αγαπημένα',
    saveToFavoritesTitle: 'Αποθήκευση στα αγαπημένα',
    unpinStationTitle: 'Ξεκαρφίτσωμα σταθμού',
    pinStationTitle: 'Καρφίτσωμα σταθμού',
    featuredLive: 'Προτεινόμενοι ζωντανοί',
    statusLive: 'Ζωντανά',
    statusListen: 'Ακρόαση',
    browseByCategory: 'Περιήγηση ανά κατηγορία',
    loadingLocalStations: 'Φόρτωση τοπικών σταθμών...',
    backToCategories: 'Κατηγορίες',
    localRadioFallback: 'Τοπικό Ραδιόφωνο',
    discoveringLocalStations: 'Αναζήτηση δημοφιλών σταθμών σε {country}...',
    popularStationsSummary: '{count} δημοφιλείς {stationWord} · {source}',
    selectedCountrySource: 'Επιλεγμένη χώρα',
    yourLocationSource: 'Η τοποθεσία σας',
    discoveringLiveCategory: 'Αναζήτηση ζωντανών σταθμών {category}...',
    searchResultsTitle: 'Αποτελέσματα αναζήτησης',
    searchingGlobalDirectory: 'Αναζήτηση στον παγκόσμιο κατάλογο ({count} βρέθηκαν)...',
    searchingIndicator: 'Αναζήτηση...',
    emptyLocalTitle: 'Δεν βρέθηκαν ζωντανοί τοπικοί σταθμοί για {country}.',
    emptyLocalHint: 'Δοκιμάστε να επιλέξετε άλλη χώρα παραπάνω ή περιηγηθείτε σε άλλη κατηγορία.',
    emptySearchTitle: 'Δεν ταιριάζει κανένας ζωντανός σταθμός.',
    emptySearchHint: 'Δοκιμάστε άλλο όνομα σταθμού, είδους ή συγκροτήματος, ή επιστρέψτε στις κατηγορίες.',
    browseGenreLabel: 'Εξερεύνηση είδους:',
    bandMatchAria: 'Αντιστοίχιση συγκροτήματος: {name}',
    artistMatchGenre: 'Αντιστοίχιση καλλιτέχνη · {genre}',
    directArtistRadio: 'Άμεσο ραδιόφωνο καλλιτέχνη & σταθμοί {genre}',
    liveSimilarMusic: 'Ζωντανοί σταθμοί {genre} με παρόμοια μουσική',
    browseCategoryButton: 'Περιήγηση σε {category}',
    stopPreviewAria: 'Διακοπή προεπισκόπησης {title}',
    previewTrackAria: 'Προεπισκόπηση {title}',
    albumsHeading: 'Άλμπουμ',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Άνοιγμα άλμπουμ {title}',
    moreGenresButton: 'Περισσότερα είδη',
    moreGenreActivePrefix: 'Περισσότερα: {title}',
    moreGenresModalAria: 'Περισσότερα είδη μουσικής',
    moreGenresSubtitle: '{count} παγκόσμια είδη μουσικής · κατάλογος ζωντανού ραδιοφώνου',
    closeGenresAria: 'Κλείσιμο ειδών',
    searchGenresPlaceholder: 'Αναζήτηση ειδών — Tango, Salsa, Blues, 80s...',
    filterGenresAria: 'Φιλτράρισμα ειδών',
    clearGenreFilterAria: 'Εκκαθάριση φίλτρου ειδών',
    genreGroupsAria: 'Ομάδες ειδών',
    allGroups: 'Όλα',
    noGenreMatches: 'Δεν βρέθηκαν είδη',
    noGenreMatchesHint: 'Αναζητήστε αντ’ αυτού ζωντανούς ραδιοφωνικούς σταθμούς & συγκροτήματα παγκοσμίως.',
    searchLiveStationsFor: 'Αναζήτηση ζωντανών σταθμών & συγκροτημάτων για',
    moreGenresFooterTip:
      'Αναζητάτε έναν συγκεκριμένο σταθμό; Χρησιμοποιήστε την επάνω γραμμή αναζήτησης για παγκόσμιο ζωντανό ραδιόφωνο.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Grooves, chillhop & χαλαροί ρυθμοί',
      },
      'sleep-rain': {
        title: 'Ύπνος & Βροχή',
        subtitle: 'Καφέ & ροζ θόρυβος, βροχή & ηρεμία',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Αυθεντική ελβετική τζαζ, FIP & soul',
      },
      'classical-piano': {
        title: 'Κλασική & Πιάνο',
        subtitle: 'Έγχορδα FLAC, WQXR & νεοκλασική',
      },
      'travel-flight': {
        title: 'Ταξίδι & Πτήση',
        subtitle: 'Ήχος καμπίνας εκτός σύνδεσης, ρυάκι & συγκέντρωση',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP & FIP',
      },
      'electronic-synth': {
        title: 'Ηλεκτρονική & Synth',
        subtitle: 'FIP Electro, Nightride & NTS',
      },
      'world-pop': {
        title: 'World, Soul & Pop',
        subtitle: 'Παγκόσμιοι ρυθμοί, FIP, dublab & Swiss Pop',
      },
      'local-radio': {
        title: 'Τοπικό Ραδιόφωνο',
        subtitle: 'Δημοφιλείς σταθμοί στη χώρα σας',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Λάτιν & Χορευτική',
      'Roots, Soul & Rhythm': 'Roots, Soul & Ρυθμός',
      'Rock, Metal & Folk': 'Rock, Metal & Φολκ',
      'Electronic & Club': 'Ηλεκτρονική & Club',
      'Classical, Stage & Vocal': 'Κλασική, Σκηνή & Φωνητική',
      'Decades & Global': 'Δεκαετίες & Παγκόσμια',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Αργεντίνικο τάνγκο, μιλόνγκα & σταθμοί μπαντονεόν',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Σάλσα, κουβανέζικο son & τροπικά κρουστά',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Μπόσα νόβα του Ρίο, σάμπα τζαζ & MPB',
      },
      latin: {
        title: 'Latin & Bachata',
        subtitle: 'Μπατσάτα, μερένγκε, κούμπια & λάτιν ρυθμοί',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Ισπανική κιθάρα, cante jondo & σεβιγιάνας',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton & λάτιν club',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta, Chicago, ηλεκτρικό & ακουστικό μπλουζ',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Κλασικό Motown, neo-soul & deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk δεκαετίας ’70, boogie & σπάνια grooves',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'Σύγχρονο R&B, απαλά φωνητικά & R&B των ’90s',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots reggae, dub & τζαμαϊκανό sound system',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, underground ρυθμοί & κλασικό ραπ',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife & αφρικανικά grooves',
      },
      'classic-rock': {
        title: 'Classic Rock',
        subtitle: 'Album rock ’60s–’80s & ύμνοι κιθάρας',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressive, doom & συμφωνικό',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Κλασικό punk, post-punk & garage',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw country, bluegrass & Americana',
      },
      folk: {
        title: 'Folk & Ακουστική',
        subtitle: 'Τραγουδοποιοί, ακουστική & παραδοσιακή φολκ',
      },
      celtic: {
        title: 'Κέλτικη',
        subtitle: 'Ιρλανδική, σκωτσέζικη & βρετονική παραδοσιακή μουσική',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house & κλασικό club',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit & underground techno του Βερολίνου',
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
        subtitle: 'Space ambient, drone & βαθιά ατμοσφαιρική μουσική',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: 'Disco των ’70s, Italo disco & Nu-Disco',
      },
      opera: {
        title: 'Όπερα',
        subtitle: 'Άριες, μπελ κάντο & συμφωνική φωνητική',
      },
      baroque: {
        title: 'Μπαρόκ',
        subtitle: 'Μπαχ, Βιβάλντι, τσέμπαλο & παλαιά μουσική',
      },
      soundtracks: {
        title: 'OST Ταινιών & Παιχνιδιών',
        subtitle: 'Κινηματογραφική μουσική, anime & soundtracks βιντεοπαιχνιδιών',
      },
      chanson: {
        title: 'Chanson & Καμπαρέ',
        subtitle: 'Γαλλικό chanson, ακουστικό καφέ & καμπαρέ',
      },
      gospel: {
        title: 'Gospel & Χορωδία',
        subtitle: 'Χορωδίες gospel, spirituals & ιερή φωνητική μουσική',
      },
      '60s': {
        title: 'Επιτυχίες ’60s',
        subtitle: 'Rock & roll δεκαετίας ’60, beat & Motown',
      },
      '70s': {
        title: 'Κλασικά ’70s',
        subtitle: 'Rock, soul, disco & απαλές επιτυχίες των ’70s',
      },
      '80s': {
        title: 'Επιτυχίες ’80s & Wave',
        subtitle: 'Synth-pop δεκαετίας ’80, new wave & retro',
      },
      '90s': {
        title: 'Αναδρομή ’90s',
        subtitle: 'Grunge δεκαετίας ’90, eurodance & R&B',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Κορεατική pop, ιαπωνικό city pop & J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Ινδική',
        subtitle: 'Μουσική ταινιών Χίντι, κλασικό σιτάρ & γκαζάλ',
      },
      arabic: {
        title: 'Αραβική & Ανατολίτικη',
        subtitle: 'Tarab, ούτι, rai & μελωδίες Μέσης Ανατολής',
      },
      greek: {
        title: 'Ελληνικά & Μεσογειακά',
        subtitle: 'Λαϊκά, ρεμπέτικα & νησιώτικοι ήχοι του Αιγαίου',
      },
      meditation: {
        title: 'Διαλογισμός & Γιόγκα',
        subtitle: 'Ενσυνειδητότητα, θεραπευτικές κούπες & ηχοτοπία ζεν',
      },
      'flac-lossless': {
        title: 'FLAC χωρίς απώλειες',
        subtitle: 'Audiophile ροές FLAC 16/24-bit χωρίς διαφημίσεις',
      },
      'generative-music': {
        title: 'Γενετική Μουσική 0-MB',
        subtitle: 'Ατέρμονα διαδικαστικά pads, Rhodes & θιβετιανές κούπες εκτός σύνδεσης',
      },
      balkan: {
        title: 'Βαλκανική & Ανατολικοευρωπαϊκή Φολκ',
        subtitle: 'Βαλκανικά χάλκινα, ρουμανικές ρίζες & παραδοσιακή φολκ',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth & ρετρό νέον',
      },
      'deep-focus': {
        title: 'Βαθιά Συγκέντρωση & Προγραμματισμός',
        subtitle: 'Διακροτηματικοί ήχοι 40Hz, drones βαθέος διαστήματος & ροές συγκέντρωσης',
      },
      'cafe-bistro': {
        title: 'Καφέ & Μπιστρό',
        subtitle: 'Ζεστή βουή καφέ, τριγμός βινυλίου & ακουστικό lounge',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Γενετική Ατμοσφαιρική Ροή (Μουσική 0-MB)',
        description:
          'Ατέρμονα ασύγχρονα πεντατονικά pads και ζεστοί βρόχοι αντήχησης — μηδενική επανάληψη, 100% κατάλληλο για χώρους υποδοχής.',
      },
      'gen-lofi-rhodes': {
        name: 'Γενετικό Lo-Fi Rhodes (Μουσική 0-MB)',
        description:
          'Αλγοριθμικές συγχορδίες τζαζ ηλεκτρικού πιάνου FM, απαλοί ρυθμοί και ζεστή υφή βινυλίου — 100% εκτός σύνδεσης.',
      },
      'gen-deep-space': {
        name: 'Αρμονικό Στρώμα Βαθέος Διαστήματος (Μουσική 0-MB)',
        description:
          'Μινιμαλιστικό drone υπομπάσων και κρυστάλλινες αρμονικές λάμψεις σχεδιασμένες για βαθύ προγραμματισμό & συγκέντρωση.',
      },
      'gen-singing-bowls': {
        name: 'Θιβετιανές Κούπες Ήχου (Μουσική 0-MB)',
        description:
          'Ακουστικές αρμονικές χάλκινης κούπας και απαλές καμπάνες διαλογισμού για σπα, γιόγκα και βραδινή χαλάρωση.',
      },
      'brown-noise': {
        name: 'Καφέ Θόρυβος (Ασπίδα Ύπνου Δωματίου)',
        description:
          'Βαθύς, ζεστός θόρυβος χαμηλών συχνοτήτων σχεδιασμένος για να καλύπτει ήχους δωματίου και διαδρόμου.',
      },
      'soft-rain': {
        name: 'Απαλή Βροχή',
        description:
          'Ήπια φιλτραρισμένη υφή βροχής με διακριτικές φυσικές αυξομειώσεις για ξεκούραση και διάβασμα.',
      },
      'ocean-waves': {
        name: 'Κύματα Ωκεανού',
        description: 'Αργά ρυθμικά κύματα ακτής που συντίθενται σε πραγματικό χρόνο για βαθιά χαλάρωση.',
      },
      'warm-fireplace': {
        name: 'Ζεστό Τζάκι',
        description: 'Χαλαρωτικός ήχος εστίας με απαλά τυχαία τριξίματα για βραδινή ατμόσφαιρα.',
      },
      'binaural-40hz': {
        name: 'Διακροτηματική Συγκέντρωση 40Hz',
        description:
          'Διακριτικός φέρων ήχος ζώνης γάμμα πάνω σε απαλή ροή αέρα για περιόδους βαθιάς εργασίας.',
      },
      'pink-noise': {
        name: 'Ροζ Θόρυβος (Ισορροπία Ξενοδοχείου & Ελαφριού Ύπνου)',
        description:
          'Ισορροπημένος θόρυβος 1/f με ζεστό φίλτρο χαμηλών διελεύσεων για δωμάτια ξενοδοχείων και ελαφρύ ύπνο.',
      },
      'cabin-flight': {
        name: 'Κάλυψη Καμπίνας Αεροπλάνου (Συγκέντρωση & Ύπνος Πτήσης)',
        description:
          'Ομαλό φίλτρο βόμβου καμπίνας χαμηλών συχνοτήτων που καλύπτει ομιλίες, ανακοινώσεις και αναταράξεις.',
      },
      'mountain-creek': {
        name: 'Αλπικό Ρυάκι & Αεράκι (Σαλέ & Glamping)',
        description:
          'Διαμορφωμένη ροή αλπικού νερού σε συνδυασμό με απαλό βουνίσιο αεράκι για σαλέ και glamping.',
      },
      'rain-on-tent': {
        name: 'Βροχή σε Σκηνή / Ξύλινη Στέγη',
        description:
          'Ηχηρές σταγόνες βροχής πάνω σε τεντωμένο καμβά και ξύλινη στέγη για glamping, σαλέ και βαθιά ξεκούραση.',
      },
      'night-train': {
        name: 'Νυχτερινό Τρένο / Κλινοθέσιο',
        description:
          'Απαλός βόμβος σιδηροτροχιών και ρυθμικός ήχος αρμών ράγας για νυχτερινά τρένα και βραδινή συγκέντρωση.',
      },
      'distant-thunder': {
        name: 'Μακρινή Καταιγίδα',
        description:
          'Σταθερή βραδινή βροχή που διακόπτεται από ζεστές κυλιόμενες βροντές χαμηλών συχνοτήτων στην κοιλάδα.',
      },
      'cozy-bistro': {
        name: 'Ζεστή Βουή Καφέ / Μπιστρό',
        description:
          'Ακατάληπτη ζεστή ομιλία καφέ με διακριτικούς ήχους φλιτζανιών — ιδανική συντροφιά για ατομική εργασία ή υπόκρουση ραδιοφώνου.',
      },
      'summer-crickets': {
        name: 'Καλοκαιρινοί Γρύλοι Νύχτας',
        description: 'Απαλοί στερεοφωνικοί καλοκαιρινοί γρύλοι πάνω σε ένα ζεστό αλπικό βραδινό αεράκι.',
      },
      'vinyl-crackle': {
        name: 'Ζεστός Τριγμός Βινυλίου',
        description:
          'Διακριτική σκόνη αναλογικού πικάπ και ζεστασιά ταινίας — ιδανικό για επικάλυψη πάνω από ραδιόφωνο Jazz ή Κλασικής.',
      },
      'white-noise': {
        name: 'Λευκός Θόρυβος (Κάλυψη Πλήρους Φάσματος)',
        description:
          'Καθαρός θόρυβος κάλυψης πλήρους φάσματος απαλός πάνω από τα 10 kHz για ανακούφιση από εμβοές και βρεφικό ύπνο.',
      },
      'green-noise': {
        name: 'Πράσινος Θόρυβος (Μεσαία Ζώνη Φύσης)',
        description:
          'Θόρυβος μεσαίας ζώνης 500 Hz εστιασμένος στη φύση, ρυθμισμένος για συγκέντρωση ADHD, διάβασμα και ήρεμο ύπνο.',
      },
      'binaural-4hz-sleep': {
        name: 'Κύματα Ύπνου Θήτα 4Hz',
        description:
          'Ήπιος διακροτηματικός συντονισμός δέλτα/θήτα 4 Hz πάνω σε ζεστό καφέ αέρα για βαθύ αναζωογονητικό ύπνο.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Επιλογή χώρας για τοπικό ραδιόφωνο',
    modalTitle: 'Χώρα Τοπικού Ραδιοφώνου',
    modalSubtitle: 'Αυτόματος εντοπισμός από την τοποθεσία σας ή χειροκίνητη επιλογή οποιασδήποτε χώρας',
    closeAria: 'Κλείσιμο επιλογέα χώρας',
    autoDetect: 'Αυτόματος εντοπισμός της τοποθεσίας μου',
    autoDetectWithCountry: 'Αυτόματος εντοπισμός της τοποθεσίας μου · {flag} {country}',
    searchPlaceholder: 'Αναζήτηση χωρών — Ελλάδα, Γερμανία, Ιαπωνία, ΗΠΑ...',
    searchAria: 'Αναζήτηση χωρών',
    clearFilterAria: 'Εκκαθάριση φίλτρου χωρών',
    regionsAria: 'Περιοχές χωρών',
    allRegions: 'Όλες',
    regions: {
      Europe: 'Ευρώπη',
      Americas: 'Αμερική',
      'Asia & Pacific': 'Ασία & Ειρηνικός',
      'Middle East & Africa': 'Μέση Ανατολή & Αφρική',
    },
    noCountryMatchesPrefix: 'Καμία χώρα δεν ταιριάζει με',
    noCountryMatchesHint:
      'Δοκιμάστε να αναζητήσετε με το πλήρες όνομα της χώρας ή τον κωδικό 2 γραμμάτων (π.χ. GR, DE, JP).',
  },
  likedDrawer: {
    title: 'Αγαπημένα τραγούδια',
    savedLocally: '{count} {trackWord} αποθηκευμένα τοπικά',
    closeAria: 'Κλείσιμο συρταριού αγαπημένων τραγουδιών',
    searchPlaceholder: 'Αναζήτηση αγαπημένων τραγουδιών...',
    exportLabel: 'Εξαγωγή:',
    emptyTitle: 'Δεν υπάρχουν ακόμη αγαπημένα τραγούδια',
    noMatchesTitle: 'Δεν βρέθηκαν τραγούδια',
    emptyHint: 'Πατήστε το κουμπί καρδιάς στη γραμμή αναπαραγωγής για να αποθηκεύετε κομμάτια καθώς ακούτε.',
    removeSongAria: 'Αφαίρεση {title}',
    stopPreview: 'Διακοπή προεπισκόπησης',
    preview30s: 'Προεπισκόπηση 30δ',
    tabLiked: 'Αγαπημένα τραγούδια',
    tabRecent: 'Πρόσφατα παιγμένα',
    recentSubtitle: '{count} {trackWord} στο τοπικό ημερολόγιο',
    recentSearchPlaceholder: 'Αναζήτηση πρόσφατων τραγουδιών...',
    recentEmptyTitle: 'Δεν υπάρχουν ακόμη πρόσφατα τραγούδια',
    recentEmptyHint: 'Τα ζωντανά κομμάτια ραδιοφώνου εμφανίζονται εδώ αυτόματα ώστε να τα αποθηκεύετε με ένα πάτημα.',
    clearHistory: 'Εκκαθάριση ιστορικού',
    confirmClear: 'Επιβεβαίωση εκκαθάρισης',
    cancelClear: 'Ακύρωση',
    likeSongAria: 'Αποθήκευση {title} στα αγαπημένα',
    unlikeSongAria: 'Αφαίρεση {title} από τα αγαπημένα',
    justNow: 'Μόλις τώρα',
    minutesAgo: 'πριν {minutes}λ',
    hoursAgo: 'πριν {hours}ώ',
    exportCsvAria: 'Λήψη CSV',
    exportM3u8Aria: 'Λήψη λίστας M3U8',
    openInLabel: 'Άνοιγμα σε...',
    openInTrackAria: 'Άνοιγμα {title} σε υπηρεσίες streaming',
    openOnPlatformAria: 'Άνοιγμα {title} στο {platform}',
  },
  shareModal: {
    dialogAria: 'Κοινοποίηση τρέχοντος κομματιού',
    title: 'Κοινοποίηση κάρτας αναπαραγωγής',
    closeAria: 'Κλείσιμο παραθύρου κοινοποίησης',
    copyPng: 'Αντιγραφή PNG',
    pngCopied: 'Το PNG αντιγράφηκε',
    textCopied: 'Το κείμενο αντιγράφηκε',
    downloadPng: 'Λήψη PNG',
    shareDirectlyVia: 'Άμεση κοινοποίηση μέσω',
  },
  installModal: {
    triggerNative: 'Εγκατάσταση Web / Mobile PWA με 1 κλικ',
    triggerFallback: 'Εγκατάσταση PWA (iOS · Android · macOS)',
    dialogAria: 'Εγκατάσταση εφαρμογής EZ2Listen',
    title: 'Εγκατάσταση εφαρμογής EZ2Listen',
    subtitle: 'Δωρεάν PWA · Λειτουργεί εκτός σύνδεσης σε πτήσεις',
    closeAria: 'Κλείσιμο παραθύρου εγκατάστασης',
    description:
      'Προσθέστε το EZ2Listen στην αρχική οθόνη ή στην επιφάνεια εργασίας σας για άμεση εκκίνηση σε πλήρη οθόνη, χειριστήρια αναπαραγωγής/παύσης στην οθόνη κλειδώματος και ηχοτοπία ταξιδιού & ύπνου 100% εκτός σύνδεσης σε λειτουργία πτήσης.',
    installedBanner: 'Το EZ2Listen εγκαταστάθηκε! Μπορείτε πλέον να το ανοίξετε από την αρχική σας οθόνη.',
    oneTapTitle: 'Έτοιμη άμεση εγκατάσταση με 1 άγγιγμα',
    oneTapDesc:
      'Υποστηρίζεται σε Chrome, Edge, Brave και Android. Εγκαθίσταται καθαρά χωρίς την ταλαιπωρία καταστήματος εφαρμογών.',
    openingPrompt: 'Άνοιγμα προτροπής εγκατάστασης...',
    installNow: 'Εγκατάσταση εφαρμογής τώρα',
    iosTitle: 'iPhone & iPad (Safari — 2 γρήγορα βήματα)',
    iosStep1Prefix: 'Πατήστε το κουμπί',
    iosStep1Share: 'Κοινοποίηση',
    iosStep1Suffix: 'στη γραμμή εργαλείων του Safari.',
    iosStep2Prefix: 'Κάντε κύλιση και πατήστε',
    iosStep2AddToHome: 'Προσθήκη στην οθόνη Αφετηρίας',
    iosStep2Middle: ', έπειτα πατήστε',
    iosStep2Add: 'Προσθήκη',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge & Brave',
    otherBrowsersDescPrefix: 'Ανοίξτε το μενού του προγράμματος περιήγησής σας (',
    otherBrowsersDescMiddle1: 'ή το εικονίδιο στη γραμμή διευθύνσεων) και επιλέξτε',
    otherBrowsersInstallApp: 'Εγκατάσταση εφαρμογής',
    otherBrowsersDescOr: 'ή',
    otherBrowsersAddToHome: 'Προσθήκη στην αρχική οθόνη',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: 'Περιλαμβάνονται 8 ηχοτοπία εκτός σύνδεσης',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Λογαριασμός & Συγχρονισμός Google Drive',
    title: 'Προσωπικός Συγχρονισμός',
    subtitle: 'Δεδομένα εφαρμογής Google Drive · Μηδενική βάση δεδομένων διακομιστή',
    closeAria: 'Κλείσιμο παραθύρου λογαριασμού',
    dismissAuthNoticeAria: 'Απόρριψη ειδοποίησης ελέγχου ταυτότητας',
    favoriteStationsLabel: 'Αγαπημένοι Σταθμοί',
    likedSongsLabel: 'Αγαπημένα Τραγούδια',
    checkingSession: 'Έλεγχος συνεδρίας Google...',
    statusSyncing: 'Συγχρονισμός',
    statusOffline: 'Εκτός σύνδεσης',
    statusError: 'Σφάλμα',
    statusSynced: 'Συγχρονισμένο',
    statusSyncedAt: 'Συγχρονίστηκε {time}',
    syncNow: 'Συγχρονισμός τώρα',
    signOut: 'Αποσύνδεση',
    signingOut: 'Αποσύνδεση...',
    signedOutHeading: 'Συγχρονίστε δωρεάν τα αγαπημένα σας σε όλες τις συσκευές σας',
    signedOutBodyPrefix:
      'Οι καρφιτσωμένοι ραδιοφωνικοί σταθμοί, τα αγαπημένα τραγούδια και οι ρυθμίσεις ισοσταθμιστή αποθηκεύονται μέσα στον ιδιωτικό φάκελο',
    signedOutBodySuffix:
      ' του προσωπικού σας Google Drive. Το EZ2Listen δεν μπορεί να δει κανένα άλλο αρχείο Drive και δεν αποθηκεύει δεδομένα χρηστών στους διακομιστές του.',
    continueWithGoogle: 'Συνέχεια με Google',
    notConfiguredBanner:
      'Η σύνδεση με Google δεν έχει ρυθμιστεί ακόμη σε αυτόν τον διακομιστή. Τα αγαπημένα σας αποθηκεύονται τοπικά σε αυτό το πρόγραμμα περιήγησης και μπορείτε να τα μεταφέρετε οποιαδήποτε στιγμή μέσω αντιγράφου ασφαλείας JSON παρακάτω.',
    localBackupTitle: 'Τοπικό αρχείο αντιγράφου ασφαλείας',
    exportBackup: 'Εξαγωγή αντιγράφου (.json)',
    importBackup: 'Εισαγωγή αντιγράφου (.json)',
    importBackupInputAria: 'Εισαγωγή αρχείου αντιγράφου ασφαλείας JSON',
    backupMergedOk: 'Το αντίγραφο ασφαλείας συγχωνεύτηκε καθαρά με τους σταθμούς και τα αγαπημένα σας τραγούδια.',
    backupImportFallbackError: 'Δεν ήταν δυνατή η εισαγωγή του αρχείου αντιγράφου ασφαλείας.',
    backupReadError: 'Δεν ήταν δυνατή η ανάγνωση του επιλεγμένου αρχείου.',
    authErrors: {
      not_configured:
        'Η σύνδεση με Google δεν έχει ρυθμιστεί ακόμη σε αυτόν τον διακομιστή. Μπορείτε να χρησιμοποιείτε τα τοπικά αγαπημένα και το αντίγραφο JSON.',
      cancelled: 'Η σύνδεση με Google ακυρώθηκε.',
      invalid_state: 'Η επαλήθευση σύνδεσης έληξε. Παρακαλούμε δοκιμάστε να συνδεθείτε ξανά.',
      oauth_failed: 'Δεν ήταν δυνατή η ολοκλήρωση της σύνδεσης με Google. Δοκιμάστε ξανά.',
      default: 'Η σύνδεση με Google απέτυχε. Παρακαλούμε δοκιμάστε ξανά.',
    },
    syncErrors: {
      sessionExpired: 'Η συνεδρία σας Google έληξε. Παρακαλούμε συνδεθείτε ξανά.',
      unableToSync: 'Δεν είναι δυνατός ο συγχρονισμός με το Google Drive αυτή τη στιγμή. Οι τοπικές αλλαγές παραμένουν ασφαλείς.',
      cloudSaveFailed: 'Η αποθήκευση στο cloud απέτυχε. Θα γίνει αυτόματη επανάληψη.',
      invalidJson: 'Το επιλεγμένο αρχείο δεν είναι έγκυρο JSON.',
      invalidFormat: 'Το αρχείο δεν αντιστοιχεί στη μορφή αντιγράφου ασφαλείας του EZ2Listen.',
      importedLocalUploadFailed: 'Έγινε τοπική εισαγωγή, αλλά η μεταφόρτωση στο Google Drive απέτυχε.',
    },
  },
  footer: {
    sectionAria: 'Σχετικά με το EZ2Listen και το EZ2Stay',
    builtAndSponsoredBy: 'Κατασκευάστηκε & χορηγείται από',
    ez2stayTagline:
      '— δωρεάν πλατφόρμα καταλυμάτων & επισκεπτών για χόστελ, διαμερίσματα, σαλέ, ξενοδοχεία, glamping & διαμονές παγκοσμίως.',
    hostCta:
      'Διαχειρίζεστε κατάλυμα; Προσφέρετε δωρεάν ήχο χωρίς διαφημίσεις & έναν έξυπνο ψηφιακό οδηγό στους επισκέπτες σας →',
    openSourceLabel: 'Ανοιχτός Κώδικας (Apache-2.0)',
    socialHeadingAria: 'Επίσημα κανάλια κοινωνικών δικτύων EZ2Listen',
    analyticsPreferences: 'Προτιμήσεις αναλυτικών στοιχείων',
    footerNavAria: 'Πλοήγηση υποσέλιδου',
    navRadio: 'Ραδιόφωνο',
    navInstall: 'Εγκατάσταση',
    navPrivacy: 'Απόρρητο & Νομικά',
  },
  downloadPage: {
    heroBadge: 'iOS · ANDROID · macOS PWA & WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Ακούστε παντού — Δωρεάν & Ανοιχτού Κώδικα',
    heroDescPart1:
      'Εγκαταστήστε το EZ2Listen με 1 κλικ σε iOS, Android ή macOS για ηχοτοπία ταξιδιού εκτός σύνδεσης σε λειτουργία πτήσης και χειριστήρια οθόνης κλειδώματος — ή εκτελέστε το',
    heroDescPart2: 'στα Windows 11 με τοπικό',
    heroDescPart3:
      'StreamProxy, καθολικό ισοσταθμιστή 10 ζωνών, Live DVR 5 λεπτών και εγγραφή pre-roll 30 δευτερολέπτων.',
    downloadWinCta: 'Λήψη EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Άνοιγμα Web Ραδιοφώνου',
    platformsAria: 'Πλατφόρμες κινητών & Web PWA',
    iosBadge: 'iOS & iPadOS',
    iosTitle: 'iPhone & iPad PWA',
    iosDescPrefix: 'Ανοίξτε το',
    iosDescInSafari: 'στο Safari, πατήστε',
    iosDescShare: 'Κοινοποίηση',
    iosDescAddToHome: 'Προσθήκη στην οθόνη Αφετηρίας',
    iosDescSuffix:
      '. Περιλαμβάνει αυτόνομη λειτουργία πλήρους οθόνης, χειριστήρια MediaSession στην οθόνη κλειδώματος και 8 ηχοτοπία εκτός σύνδεσης για λειτουργία πτήσης.',
    androidBadge: 'Android 1-Tap',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Εγκαταστήστε με ένα μόνο άγγιγμα μέσω',
    androidDescInstallApp: 'Εγκατάσταση εφαρμογής',
    androidDescSuffix:
      '— χωρίς να απαιτείται λογαριασμός Play Store. Διατηρεί τα διαδικαστικά ηχοτοπία ύπνου και πτήσης αποθηκευμένα τοπικά για πτήσεις χωρίς δεδομένα.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'Εφαρμογή Web macOS & Υπολογιστή',
    desktopWebDesc:
      'Εκτελέστε το απευθείας σε οποιοδήποτε σύγχρονο πρόγραμμα περιήγησης ή εγκαταστήστε το ως αυτόνομο παράθυρο PWA στο macOS (Safari, Chrome, Arc, Brave, Edge) με ροή FLAC χωρίς απώλειες και ισοσταθμιστή ηχοτοπίων 10 ζωνών.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Δεν απαιτούνται λογαριασμοί cloud. Όλες οι ρυθμίσεις, τα αγαπημένα τραγούδια, οι προσαρμοσμένες ροές και οι εγγραφές DVR παραμένουν 100% τοπικά στον υπολογιστή σας.',
    verifySha256: 'Επαλήθευση SHA256SUMS.txt',
    installerTitle: 'Πρόγραμμα εγκατάστασης Windows (NSIS Setup)',
    installerBadge: 'Προτεινόμενο',
    installerDesc:
      'Τυπικό πρόγραμμα εγκατάστασης Windows 11 x64 με συντόμευση στο μενού Έναρξη, ενσωμάτωση στη γραμμή εργασιών (System Tray) και προαιρετική εκκίνηση κατά τη σύνδεση.',
    installerCta: 'Λήψη προγράμματος εγκατάστασης (.exe)',
    portableTitle: 'Φορητό εκτελέσιμο (Portable)',
    portableBadge: 'Χωρίς εγκατάσταση',
    portableDesc:
      'Ενιαίο αυτόνομο εκτελέσιμο αρχείο που τρέχει απευθείας από οποιονδήποτε φάκελο ή μονάδα USB χωρίς να τροποποιεί αρχεία συστήματος.',
    portableCta: 'Λήψη φορητής έκδοσης (.exe)',
    ossAria: 'Διαφάνεια Ανοιχτού Κώδικα',
    ossBadge: 'APACHE-2.0 · ΜΗΔΕΝΙΚΗ ΤΗΛΕΜΕΤΡΙΑ',
    ossTitle: '100% Ανοιχτός Κώδικας στο GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Μην εμπιστεύεστε κλειστά δυαδικά προγράμματα επιφάνειας εργασίας. Κάθε γραμμή της Web PWA, των βασικών παρόχων χωρίς διαφημίσεις, των διαδικαστικών ηχοτοπίων Web Audio και του Windows 11 Electron studio είναι δημόσια, ελέγξιμη και χτίζεται μέσω αναπαραγώγιμων ροών GitHub Actions με δημοσιευμένα αθροίσματα ελέγχου',
    ossDescSuffix: 'για επαλήθευση.',
    ossCta: 'Έλεγχος κώδικα στο GitHub',
    featuresAria: 'Δυνατότητες Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Windows 11 Mica UI & Mini-Player',
        description:
          'Εγγενής αισθητική γυαλιού χωρίς πλαίσιο με δυναμική απόχρωση άλμπουμ, αιωρούμενο Mini-Player πάντα σε πρώτο πλάνο και άμεση εκκίνηση.',
        badge: 'Win11 Native',
      },
      streamProxy: {
        title: 'Τοπικό 127.0.0.1 StreamProxy',
        description:
          'Οι ροές διέρχονται από έναν αυστηρά τοπικό διαμεσολαβητή loopback στον υπολογιστή σας, ξεκλειδώνοντας Web Audio DSP χωρίς περιορισμούς CORS και αποπολυπλεξία μεταδεδομένων ICY ακριβείας byte.',
        badge: 'Μόνο Loopback',
      },
      hiResFlac: {
        title: 'Hi-Res FLAC & Παγκόσμιος κατάλογος χωρίς διαφημίσεις',
        description:
          'Ροές FLAC & AAC χωρίς απώλειες από Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, καθώς και Radio Browser & προσαρμοσμένα URL.',
        badge: 'Lossless FLAC',
      },
      parametricEq: {
        title: 'Καθολικός παραμετρικός ισοσταθμιστής 10 ζωνών',
        description:
          'Πλήρης ισοσταθμιστής BiquadFilter 32 Hz – 16 kHz με προεπιλογές στούντιο και έξυπνη ενίσχυση έντασης (Smart Loudness) που λειτουργεί σε κάθε ροή, συμπεριλαμβανομένων των Icecast και HLS.',
        badge: '10-Band DSP',
      },
      liveDvr: {
        title: 'Επαναφορά Live DVR 5 λεπτών',
        description:
          'Η συνεχής τοπική κυκλική προσωρινή μνήμη σάς επιτρέπει να γυρίσετε πίσω έως και 5 λεπτά σε οποιονδήποτε ζωντανό σταθμό χωρίς να χάσετε νότα.',
        badge: 'Buffer 300δ',
      },
      clipRecorder: {
        title: 'Εγγραφέας αποσπασμάτων Pre-Roll 30 δευτερολέπτων',
        description:
          'Ακούτε ένα υπέροχο κομμάτι; Πατήστε Εγγραφή και το EZ2Listen αποθηκεύει τα προηγούμενα 30 δευτερόλεπτα από τη μνήμη DVR απευθείας στο Music/EZ2Listen Recordings.',
        badge: '30δ Pre-Roll',
      },
      systemTray: {
        title: 'Γραμμή εργασιών & καθολικές συντομεύσεις Ctrl+Alt+L',
        description:
          'Ελαχιστοποίηση στη γραμμή εργασιών (System Tray) για ολοήμερη ακρόαση. Πατήστε Ctrl+Alt+L από οποιοδήποτε παιχνίδι ή εφαρμογή για να προσθέσετε το τρέχον τραγούδι στα αγαπημένα με μια διακριτική ειδοποίηση Windows Toast.',
        badge: 'Καθολικές συντομεύσεις',
      },
      obsExport: {
        title: 'Εξαγωγή now-playing.txt για OBS Studio',
        description:
          'Γράφει αυτόματα το ενεργό κομμάτι και τον καλλιτέχνη σε ένα τοπικό αρχείο now-playing.txt για επικαλύψεις ροής σε Twitch, YouTube και Discord.',
        badge: 'Έτοιμο για δημιουργούς',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Αυτή η ελληνική μετάφραση παρέχεται για διευκόλυνσή σας. Σε περίπτωση οποιασδήποτε διαφοράς ή ασάφειας ερμηνείας, η πρωτότυπη αγγλική έκδοση της Πολιτικής Απορρήτου και των Πληροφοριών Διαχειριστή υπερισχύει και είναι η μόνη νομικά δεσμευτική έκδοση.',
    badge: 'ΑΡΧΙΤΕΚΤΟΝΙΚΗ ΜΕ ΠΡΟΤΕΡΑΙΟΤΗΤΑ ΤΟ ΑΠΟΡΡΗΤΟ',
    heading: 'Πολιτική Απορρήτου & Πληροφορίες Διαχειριστή',
    storageHeading: 'Τοπική Αποθήκευση & Προαιρετικός Συγχρονισμός Google Drive',
    storageP1Part1:
      'Το EZ2Listen δεν απαιτεί λογαριασμό χρήστη και λειτουργεί με μηδενικούς διαφημιστικούς ιχνηλάτες τρίτων. Από προεπιλογή, τα αγαπημένα σας τραγούδια, οι καρφιτσωμένοι σταθμοί, η ένταση ήχου και οι προτιμήσεις ισοσταθμιστή αποθηκεύονται αποκλειστικά στο',
    storageP1Part2:
      'του προγράμματος περιήγησής σας (ή τοπικά στον δίσκο στην εφαρμογή επιφάνειας εργασίας Windows 11).',
    storageP2Part1:
      'Εάν επιλέξετε προαιρετικά να συνδεθείτε με Google για να συγχρονίσετε τα αγαπημένα σας μεταξύ συσκευών, το EZ2Listen ζητά μόνο το βασικό σας προφίλ (',
    storageP2Part2: ') και τον ιδιωτικό κρυφό φάκελο εφαρμογών του Google Drive (',
    storageP2Part3: ') για να αποθηκεύσει ένα μόνο αρχείο',
    storageP2Part4:
      'μέσα στον δικό σας χώρο Google Drive. Το EZ2Listen δεν έχει πρόσβαση σε κανένα άλλο αρχείο του Google Drive σας, δεν αποθηκεύει προφίλ χρηστών ή αγαπημένα σε καμία βάση δεδομένων διακομιστή και διατηρεί τη συνεδρία OAuth σας σε ένα κρυπτογραφημένο',
    storageP2Part5: 'cookie.',
    storageP3:
      'Όταν αναπαράγετε μια ραδιοφωνική ροή τρίτου μέρους, το πρόγραμμα περιήγησής σας συνδέεται απευθείας στον επίσημο διακομιστή HTTPS του εκάστοτε ραδιοφωνικού σταθμού. Τα διαδικαστικά ηχοτοπία ταξιδιού & ύπνου (Καφέ Θόρυβος, Ροζ Θόρυβος, Κάλυψη Καμπίνας Αεροπλάνου, Αλπικό Ρυάκι & Αεράκι, Απαλή Βροχή, Κύματα Ωκεανού, Ζεστό Τζάκι, Διακροτηματική Συγκέντρωση 40Hz) συντίθενται 100% τοπικά στο πρόγραμμα περιήγησής σας μέσω του Web Audio API, με μηδενικά εξωτερικά αιτήματα δικτύου.',
    hospitalityHeading: 'Φιλοξενία & Ενσωμάτωση σε Οδηγούς Επισκεπτών ez2stay.com',
    hospitalityP1Part1: 'Η διαδρομή αναπαραγωγής',
    hospitalityP1Part2:
      'μπορεί να ενσωματωθεί σε ψηφιακούς οδηγούς επισκεπτών φιλοξενίας, συμπεριλαμβανομένων καταλυμάτων που χρησιμοποιούν το',
    hospitalityP1Part3:
      '. Η βασική πλατφόρμα διατίθεται δωρεάν χωρίς πιστωτική κάρτα και οι ενσωματώσεις δεν ξεκινούν ποτέ αυτόματη αναπαραγωγή ήχου χωρίς ρητό κλικ του επισκέπτη. Κανένα προσωπικό δεδομένο επισκέπτη δεν κοινοποιείται μεταξύ ενός ενσωματωμένου οδηγού και του EZ2Listen.',
    streamsHeading: 'Δημόσιες Ροές Τρίτων & Ειδοποίηση',
    streamsP1Part1:
      'Το EZ2Listen ενεργεί αποκλειστικά ως τεχνικό πρόγραμμα αναπαραγωγής και ευρετήριο: τα προγράμματα περιήγησης συνδέονται απευθείας στις επίσημες δημόσιες ροές προέλευσης χωρίς επαναφιλοξενία ή διαμεσολάβηση ήχου στους διακομιστές μας. Οι εμπορικές ενσωματώσεις χώρων υποδοχής (',
    streamsP1Part2:
      ') αναπαράγουν μόνο διαδικαστικά ηχοτοπία εντός του προγράμματος περιήγησης. Κάθε δικαιούχος ή διαχειριστής σταθμού που επιθυμεί την αφαίρεση ενός καταχωρισμένου συνδέσμου δημόσιου καταλόγου μπορεί να επικοινωνήσει στο',
    streamsP1Part3: '.',
    operatorHeading: 'Νομική Ταυτοποίηση Διαχειριστή',
    legalEntityLabel: 'Νομική Οντότητα',
    taxIdLabel: 'Αριθμός Φορολογικού Μητρώου (CUI)',
    tradeRegisterLabel: 'Εμπορικό Μητρώο (Reg. Com.)',
    contactEmailLabel: 'Email Επικοινωνίας',
    analyticsHeading: 'Προαιρετικά Αναλυτικά Στοιχεία με Προτεραιότητα το Απόρρητο (Google Consent Mode v2)',
    analyticsP1:
      'Το EZ2Listen λειτουργεί με μηδενικούς διαφημιστικούς ιχνηλάτες, μηδενική εξατομίκευση διαφημίσεων και μηδενική καταγραφή διευθύνσεων IP ακροατών ή ακουστικών ροών. Εάν η μέτρηση GA4 είναι ρυθμισμένη για αυτή την ανάπτυξη, η αποθήκευση αναλυτικών στοιχείων ορίζεται αυστηρά σε απόρριψη από προεπιλογή έως ότου δώσετε ρητή συγκατάθεση.',
    analyticsP2:
      'Όταν δίνετε τη συγκατάθεσή σας, μετρώνται μόνο ανώνυμα συγκεντρωτικά σήματα χρήσης (όπως κατηγορίες σταθμών ή αναπαραγωγές ηχοτοπίων εκτός σύνδεσης, προτροπές εγκατάστασης PWA και εξερχόμενοι σύνδεσμοι) με ενεργοποιημένη την ανωνυμοποίηση IP και απενεργοποιημένα τα Google Signals. Μπορείτε να ανακαλέσετε ή να αλλάξετε την επιλογή σας ανά πάσα στιγμή.',
    analyticsManageCta: 'Διαχείριση Προτιμήσεων Αναλυτικών Στοιχείων',
  },
  consent: {
    bannerAria: 'Προτιμήσεις απορρήτου και αναλυτικών στοιχείων',
    title: 'Αναλυτικά στοιχεία με σεβασμό στο απόρρητο',
    description:
      'Το EZ2Listen λειτουργεί με μηδενικές διαφημίσεις και μηδενική παρακολούθηση διαφημίσεων. Επιτρέπετε ανώνυμες συγκεντρωτικές μετρήσεις ώστε να γνωρίζουμε ποιες λειτουργίες ραδιοφώνου & ηχοτοπίων βοηθούν περισσότερο;',
    accept: 'Αποδοχή αναλυτικών',
    decline: 'Διατήρηση απόρριψης',
    privacyLinkLabel: 'Πολιτική Απορρήτου',
    closeAria: 'Κλείσιμο προτιμήσεων αναλυτικών στοιχείων',
    statusGranted: 'Τρέχουσα επιλογή: Τα ανώνυμα αναλυτικά επιτρέπονται',
    statusDenied: 'Τρέχουσα επιλογή: Τα αναλυτικά απορρίπτονται',
  },
  aeo: {
    homeSectionAria: 'Σχετικά με το EZ2Listen και Συχνές Ερωτήσεις',
    homeBadge: 'ΓΝΩΣΗ & ΣΥΧΝΕΣ ΕΡΩΤΗΣΕΙΣ',
    homeTitle: 'Τι είναι το EZ2Listen;',
    homeSummary:
      'Το EZ2Listen είναι μια δωρεάν εφαρμογή ανοιχτού κώδικα (Apache-2.0) παγκόσμιου ραδιοφώνου χωρίς διαφημίσεις και ηχοτοπίων ύπνου εκτός σύνδεσης από την ECHIPA DE TOCILARI S.R.L., με χορηγία του EZ2Stay. Μεταδώστε σταθμούς FLAC χωρίς απώλειες ή συνθέστε 8 διαδικαστικά ηχοτοπία 0-MB τοπικά στο πρόγραμμα περιήγησής σας σε iOS, Android, macOS και Windows 11.',
    homeFaqs: {
      q1: {
        question: 'Είναι το EZ2Listen πραγματικά 100% δωρεάν και χωρίς διαφημίσεις;',
        answer:
          'Ναι. Το EZ2Listen είναι εντελώς δωρεάν στη χρήση χωρίς πιστωτική κάρτα, χωρίς συνδρομές και με μηδενικές εμβόλιμες διαφημίσεις ήχου ή banner. Είναι ανοιχτού κώδικα υπό την άδεια Apache-2.0 και χορηγείται από το EZ2Stay.',
      },
      q2: {
        question: 'Πώς λειτουργούν τα ηχοτοπία ύπνου 0-MB εκτός σύνδεσης στη λειτουργία πτήσης;',
        answer:
          'Και τα 8 ηχοτοπία ταξιδιού και ύπνου — Καφέ Θόρυβος, Ροζ Θόρυβος, Κάλυψη Καμπίνας Αεροπλάνου, Αλπικό Ρυάκι & Αεράκι, Απαλή Βροχή, Κύματα Ωκεανού, Ζεστό Τζάκι και Διακροτηματική Συγκέντρωση 40Hz — συντίθενται σε πραγματικό χρόνο στη συσκευή σας μέσω του Web Audio API, απαιτώντας μηδενικές λήψεις ήχου και λειτουργώντας εκτός σύνδεσης στη λειτουργία πτήσης.',
      },
      q3: {
        question: 'Ποιοι σταθμοί FLAC χωρίς απώλειες και παγκόσμιου ραδιοφώνου χωρίς διαφημίσεις περιλαμβάνονται;',
        answer:
          'Το EZ2Listen συγκεντρώνει δημόσιες ροές FLAC χωρίς απώλειες και χωρίς διαφημίσεις, όπως Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS και Nightride, μαζί με τοπικούς σταθμούς ανά χώρα.',
      },
      q4: {
        question: 'Μπορώ να εγκαταστήσω το EZ2Listen σε iPhone, iPad, Android ή macOS;',
        answer:
          'Ναι. Το EZ2Listen είναι μια εγκαταστάσιμη Προοδευτική Εφαρμογή Web (PWA). Σε iPhone ή iPad, ανοίξτε το ez2listen.com στο Safari και πατήστε Κοινοποίηση και έπειτα Προσθήκη στην οθόνη Αφετηρίας. Σε Android, Chrome, Edge ή macOS, πατήστε Εγκατάσταση εφαρμογής για ένα αυτόνομο πρόγραμμα αναπαραγωγής πλήρους οθόνης με χειριστήρια στην οθόνη κλειδώματος.',
      },
      q5: {
        question: 'Περιλαμβάνει το EZ2Listen Χρονοδιακόπτη Ύπνου και Ισοσταθμιστή;',
        answer:
          'Ναι. Διαθέτει ενσωματωμένο παραμετρικό ισοσταθμιστή 10 ζωνών (32 Hz έως 16 kHz) με 10 προεπιλογές στούντιο και Χρονοδιακόπτη Ύπνου (15 έως 90 λεπτά) που χαμηλώνει ομαλά τον ήχο πριν σταματήσει την αναπαραγωγή.',
      },
      q6: {
        question: 'Μπορούν χόστελ, ξενοδοχεία και διαμερίσματα να ενσωματώσουν το EZ2Listen για τους επισκέπτες;',
        answer:
          'Ναι. Τα καταλύματα φιλοξενίας μπορούν να ενσωματώσουν το πρόγραμμα αναπαραγωγής /embed μέσα σε ψηφιακούς οδηγούς επισκεπτών, συμπεριλαμβανομένης μιας λειτουργίας 100% ελεύθερης δικαιωμάτων για χώρους υποδοχής (preset=lobby-safe) με διαδικαστικά ηχοτοπία και μηδενική αυτόματη αναπαραγωγή.',
      },
    },
    downloadSectionAria: 'Συχνές Ερωτήσεις Εγκατάστασης EZ2Listen & Desktop Studio',
    downloadBadge: 'ΟΔΗΓΟΣ ΕΓΚΑΤΑΣΤΑΣΗΣ & FAQ',
    downloadTitle: 'Επιλογή μεταξύ της Web PWA και του Windows 11 Native Studio',
    downloadSummary:
      'Χρησιμοποιήστε την PWA με 1 κλικ σε iOS, Android, macOS και Linux για άμεση ακρόαση στον browser και ηχοτοπία λειτουργίας πτήσης εκτός σύνδεσης, ή εγκαταστήστε το EZ2Listen.exe στα Windows 11 για τοπικό StreamProxy DSP 127.0.0.1, επαναφορά Live DVR 5 λεπτών και εξαγωγή OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Ποιες επιπλέον δυνατότητες περιλαμβάνει το Windows 11 Native Studio (EZ2Listen.exe);',
        answer:
          'Το Windows 11 Native Studio προσθέτει γυάλινη διεπαφή Mica, Mini-Player πάντα σε πρώτο πλάνο, τοπικό loopback StreamProxy 127.0.0.1 για ισοσταθμιστή 10 ζωνών χωρίς CORS σε κάθε ροή, επαναφορά Live DVR 5 λεπτών, εγγραφή αποσπασμάτων pre-roll 30 δευτερολέπτων, καθολικές συντομεύσεις Ctrl+Alt+L και εξαγωγή now-playing.txt για OBS.',
      },
      q2: {
        question: 'Πώς μπορώ να επαληθεύσω ότι το EZ2Listen.exe είναι ασφαλές και αυθεντικό;',
        answer:
          'Κάθε πρόγραμμα εγκατάστασης Windows 11 NSIS και κάθε φορητό εκτελέσιμο χτίζεται με διαφάνεια μέσω αναπαραγώγιμων ροών GitHub Actions από το δημόσιο αποθετήριο Apache-2.0 wilhelm-create/EZ2Listen και δημοσιεύεται με αθροίσματα ελέγχου SHA256SUMS.txt.',
      },
      q3: {
        question: 'Χρειάζομαι λογαριασμό καταστήματος εφαρμογών για να εγκαταστήσω το EZ2Listen στο κινητό;',
        answer:
          'Όχι. Το EZ2Listen εγκαθίσταται απευθείας από το πρόγραμμα περιήγησής σας ως ελαφριά PWA σε iPhone, iPad, Android και macOS χωρίς καμία διαδικασία app store και με μηδενική τηλεμετρία.',
      },
    },
  },
  embed: {
    tapToPlay: 'Πατήστε για αναπαραγωγή',
    playing: 'Αναπαραγωγή',
    zeroAdsBadge: '0% Διαφημίσεις',
    lobbySafeBadge: '100% Ελεύθερο Δικαιωμάτων · Lobby Safe',
    welcomePrefix: 'Καλώς ήρθατε, επισκέπτη του',
    welcomeSuffix: '— Απολαύστε δωρεάν ήχο ταξιδιού & ύπνου χωρίς διαφημίσεις κατά τη διαμονή σας και σε κάθε ταξίδι.',
    unmuteAria: 'Κατάργηση σίγασης',
    muteAria: 'Σίγαση',
    pauseAudioAria: 'Παύση ήχου',
    playAudioAria: 'Αναπαραγωγή ήχου',
    presetStationsAria: 'Προεπιλεγμένοι σταθμοί',
    presets: {
      sleep: {
        label: 'Ασπίδα Ύπνου Δωματίου',
        description: 'Διαδικαστικός Καφέ Θόρυβος, Απαλή Βροχή και ατμοσφαιρικά drones για αδιάκοπο ύπνο.',
      },
      chill: {
        label: 'Βραδινό Chill',
        description: 'Απαλά grooves χωρίς διαφημίσεις, downtempo και ζεστά ηχοτοπία.',
      },
      jazz: {
        label: 'Πρωινός Καφές & Jazz',
        description: 'Αυθεντική τζαζ χωρίς διαφημίσεις από το Radio Swiss Jazz και το FIP Jazz.',
      },
      classical: {
        label: 'Κλασική Ηρεμία',
        description: 'Αδιάκοπη κλασική μουσική με μηδενικές διαφημίσεις και μηδενική ομιλία.',
      },
      'lobby-safe': {
        label: 'Lobby Safe (100% Ελεύθερο Δικαιωμάτων)',
        description:
          '100% διαδικαστικά ηχοτοπία Web Audio ασφαλή για χώρους υποδοχής και εμπορικούς χώρους.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Οπτικοποίηση μουσικής πλήρους οθόνης',
    canvasAria: 'Κινούμενος καμβάς οπτικοποίησης συγχρονισμένος με τη μουσική',
    liveAudioSync: 'Ζωντανός συγχρονισμός ήχου',
    ambientSync: 'Ατμοσφαιρικός παλμός',
    pausedStatus: 'Σε παύση',
    enterFullscreen: 'Πλήρης οθόνη',
    exitFullscreen: 'Έξοδος από πλήρη οθόνη',
    hideHud: 'Λειτουργία Zen (απόκρυψη χειριστηρίων)',
    showHud: 'Εμφάνιση χειριστηρίων',
    zenHint: 'Μετακινήστε τον δείκτη ή πατήστε H για εμφάνιση χειριστηρίων',
    closeAria: 'Κλείσιμο οπτικοποίησης',
    previousStation: 'Προηγούμενος σταθμός',
    nextStation: 'Επόμενος σταθμός',
    modeGroupAria: 'Οπτική λειτουργία οπτικοποίησης',
    intensityGroupAria: 'Ένταση κίνησης οπτικοποίησης',
    shortcutsHint:
      'F Πλήρης οθόνη · M/Shift+M Λειτουργία · 1-9,0 Σκηνή · H Zen · Space Αναπαραγωγή/Παύση · Esc Κλείσιμο',
    modes: {
      mix: 'Αυτόματη μίξη',
      kaleidoscope: 'Καλειδοσκόπιο',
      aurora: 'Σέλας',
      prism: 'Πρίσμα',
      nebula: 'Νεφέλωμα',
      synthwave: 'Synthwave',
      fluid: 'Πλάσμα',
      wave: 'Κύματα',
      vortex: 'Δίνη',
      fireflies: 'Πυγολαμπίδες',
      cyberpulse: 'Cyber EQ',
      lightning: 'Καταιγίδα',
      hypercube: 'Υπερκύβος',
      supernova: 'Σουπερνόβα',
    },
    intensities: {
      calm: 'Ήρεμη',
      balanced: 'Ισορροπημένη',
      vivid: 'Έντονη',
    },
  },
  passportModal: {
    triggerLabel: 'Διαβατήριο',
    triggerAria: 'Άνοιγμα Διαβατηρίου Ακρόασης',
    dialogAria: 'Ιδιωτικό Διαβατήριο Ακρόασης',
    title: 'Διαβατήριο Ακρόασης',
    subtitle: 'Αποθηκεύεται 100% τοπικά στον περιηγητή σας χωρίς παρακολούθηση ή τηλεμετρία cloud.',
    privacyBadge: '100% Τοπικό · Μηδενική Καταγραφή',
    closeAria: 'Κλείσιμο Διαβατηρίου Ακρόασης',
    adFreeHoursLabel: 'Ώρες Χωρίς Διαφημίσεις',
    minutesAndTracksHint: '{minutes} λεπτά · {tracks} κομμάτια',
    countriesVisitedLabel: 'Χώρες Ακρόασης',
    noCountriesYet: 'Συντονιστείτε σε παγκόσμιους σταθμούς για συλλογή χωρών',
    dataSavedLabel: 'Εξοικονόμηση Δεδομένων',
    zeroMbMinutesHint: '{minutes} λεπτά μέσω ήχου 0-MB',
    currentStreakLabel: 'Τρέχον Σερί',
    streakDaysValue: '{days} ημέρες',
    activeDaysHint: '{days} ενεργές ημέρες',
    topStationsHeading: 'Κορυφαίοι Σταθμοί',
    topStationsEmpty: 'Ακούστε για ένα λεπτό οποιονδήποτε σταθμό ή ηχοτοπίο για να γεμίσετε το διαβατήριο.',
    stationMinutesValue: '{minutes} λεπτά',
    cardPreviewHeading: 'Προεπισκόπηση Κάρτας 1080×1080',
    cardBrandTitle: 'LISTENING PASSPORT',
    downloadPng: 'Λήψη Κάρτας PNG',
    shareCard: 'Κοινοποίηση',
    sharedCopied: 'Η σύνοψη του διαβατηρίου αντιγράφηκε',
    shareSummaryTemplate:
      'Το Διαβατήριό μου στο EZ2Listen: {hours}h ραδιόφωνο χωρίς διαφημίσεις σε {countries} χώρες ({mb} MB εξοικονόμηση με ηχοτοπία 0-MB) — https://ez2listen.com',
    resetStats: 'Επαναφορά Στατιστικών',
    resetConfirmPrompt: 'Διαγραφή όλων των τοπικών στατιστικών διαβατηρίου σε αυτή τη συσκευή;',
    confirmReset: 'Επιβεβαίωση Διαγραφής',
    cancelReset: 'Ακύρωση',
  },
  pomodoro: {
    triggerLabel: 'Εστίαση',
    triggerAria: 'Άνοιγμα Χρονομέτρου Εστίασης Pomodoro',
    activePillAria: 'Ενεργό Χρονόμετρο Pomodoro — πατήστε για έλεγχο',
    dialogAria: 'Ηχητικό Χρονόμετρο Εστίασης Pomodoro',
    title: 'Χρονόμετρο Εστίασης Pomodoro',
    subtitle: 'Συνεδρίες συγκέντρωσης χωρίς διαφημίσεις με κύματα 40Hz και θιβετιανό κύπελλο εκτός σύνδεσης.',
    closeAria: 'Κλείσιμο Χρονομέτρου Pomodoro',
    phaseFocus: 'Εστίαση',
    phaseShortBreak: 'Σύντομο Διάλειμμα',
    phaseLongBreak: 'Μεγάλο Διάλειμμα',
    presetGroupAria: 'Προεπιλογές διαστημάτων Pomodoro',
    presetClassic: 'Κλασικό 25/5',
    presetClassicDesc: '25λ εστίαση · 5λ διάλειμμα',
    presetDeep: 'Βαθιά Εργασία 50/10',
    presetDeepDesc: '50λ εστίαση · 10λ διάλειμμα',
    presetSprint: 'Σπριντ 15/3',
    presetSprintDesc: '15λ εστίαση · 3λ διάλειμμα',
    presetCustom: 'Προσαρμογή',
    presetCustomDesc: 'Ορίστε λεπτά εστίασης και παύσης',
    customFocusLabel: 'Εστίαση (1–180 λεπτά)',
    customBreakLabel: 'Διάλειμμα (1–60 λεπτά)',
    minutesShort: 'λεπτά',
    startFocus: 'Έναρξη Εστίασης',
    pauseTimer: 'Παύση',
    resumeTimer: 'Συνέχεια',
    resetTimer: 'Επαναφορά',
    skipPhase: 'Παράλειψη Φάσης',
    cycleProgressTemplate: 'Κύκλος {current} από {total}',
    completedCyclesTemplate: '{count} ολοκληρώθηκαν',
    automationHeading: 'Έξυπνος Αυτοματισμός Ήχου',
    autoAmbienceLabel: 'Στρώση Εστίασης 40Hz + Βροχή',
    autoAmbienceHint: 'Ενεργοποιεί 40Hz + Απαλή Βροχή στην εστίαση και χαμηλώνει ήπια στο διάλειμμα.',
    chimeLabel: 'Ήχος Θιβετιανού Κυπέλλου',
    chimeHint: 'Ζεστός ήχος 2,5 δευτ. θιβετιανού κυπέλλου 100% offline σε κάθε αλλαγή φάσης.',
    seoGuideLinkLabel: 'Οδηγός Ραδιοφώνου Pomodoro Focus',
  },
  alarm: {
    triggerLabel: 'Ξυπνητήρι',
    triggerAria: 'Άνοιγμα Ραδιοξυπνητηριού Ανατολής',
    activePillAria: 'Ξυπνητήρι στις {time} — πατήστε για επεξεργασία',
    dialogAria: 'Ραδιοξυπνητήρι Ανατολής',
    title: 'Ραδιοξυπνητήρι Ανατολής',
    subtitle:
      'Απαλή αύξηση έντασης τύπου ανατολής με εφεδρικό ήχο 0-MB εκτός σύνδεσης αν πέσει το Wi-Fi τη νύχτα.',
    closeAria: 'Κλείσιμο Ραδιοξυπνητηριού',
    enableLabel: 'Ενεργοποίηση Ξυπνητηριού',
    enableHint:
      'Κρατήστε αυτή την καρτέλα ή την εφαρμογή PWA ανοιχτή τη νύχτα για προγραμματισμένη αφύπνιση.',
    timeLabel: 'Ώρα Αφύπνισης',
    daysLabel: 'Ημέρες Επανάληψης',
    daysHintDaily: 'Κάθε μέρα (επόμενη εμφάνιση)',
    dayMon: 'Δ',
    dayTue: 'Τ',
    dayWed: 'Τ',
    dayThu: 'Π',
    dayFri: 'Π',
    daySat: 'Σ',
    daySun: 'Κ',
    dayMonAria: 'Δευτέρα',
    dayTueAria: 'Τρίτη',
    dayWedAria: 'Τετάρτη',
    dayThuAria: 'Πέμπτη',
    dayFriAria: 'Παρασκευή',
    daySatAria: 'Σάββατο',
    daySunAria: 'Κυριακή',
    stationLabel: 'Σταθμός ή Ηχοτοπίο Αφύπνισης',
    stationGroupRadio: 'Πρωινό Ραδιόφωνο χωρίς Διαφημίσεις',
    stationGroupSoundscapes: 'Ηχοτοπία 0-MB Εκτός Σύνδεσης',
    fallbackLabel: 'Εφεδρικό Ηχοτοπίο 0-MB Εκτός Σύνδεσης',
    fallbackBadge: 'Εφεδρικός Ήχος 0-MB Έτοιμος · Λειτουργία Πτήσης',
    fadeDurationLabel: 'Διάρκεια Σταδιακής Έντασης',
    fadeMinutesOption: '{minutes}λ',
    targetVolumeLabel: 'Τελική Ένταση Αφύπνισης',
    targetVolumeValue: '{volume}%',
    testFadeButton: 'Δοκιμή Fade',
    nextAlarmInHoursMinutes: 'Επόμενο ξυπνητήρι σε {hours}ώ {minutes}λ ({time})',
    nextAlarmInMinutes: 'Επόμενο ξυπνητήρι σε {minutes}λ ({time})',
    nextAlarmDisabled: 'Το ξυπνητήρι είναι απενεργοποιημένο',
    snoozedStatusTemplate: 'Αναβολή — χτυπά ξανά σε {minutes}λ',
    ringingBannerAria: 'Το Ξυπνητήρι Χτυπά',
    ringingTitle: 'Καλημέρα — Ξυπνητήρι Ανατολής',
    ringingStationSubtitle: 'Σταδιακή ένταση: {station}',
    ringingFallbackActiveBadge: 'Εφεδρικός Ήχος 0-MB Ενεργός',
    snoozeButtonTemplate: 'Αναβολή {minutes}λ',
    dismissAwakeButton: 'Ξύπνησα (Διακοπή)',
  },
};
