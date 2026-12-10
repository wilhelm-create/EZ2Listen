import type { SiteDictionary } from '../types';

export const FR_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Radio mondiale sans pub et paysages sonores pour le sommeil',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Radio mondiale minimaliste sans publicité, stations FLAC sans perte et paysages sonores hors ligne pour le voyage et le sommeil — gratuit pour tous sur iOS, Android, macOS et Windows 11.',
    ogTitle: 'EZ2Listen — Radio mondiale sans pub et paysages sonores pour le sommeil',
    ogDescription:
      'Radio mondiale minimaliste sans publicité, stations FLAC sans perte et paysages sonores 100 % hors ligne pour le voyage et le sommeil — gratuit et open source.',
    twitterTitle: 'EZ2Listen — Radio mondiale sans pub et paysages sonores pour le sommeil',
    twitterDescription:
      'Radio mondiale minimaliste sans publicité et paysages sonores hors ligne pour le voyage et le sommeil — gratuit et open source.',
    downloadTitle: 'Télécharger et installer EZ2Listen — PWA iOS, Android, macOS et Windows 11 Studio',
    downloadDescription:
      'Installez EZ2Listen en un clic comme PWA hors ligne sur iOS, Android et macOS, ou téléchargez le studio natif open source Windows 11 (EZ2Listen.exe) avec radio mondiale FLAC, StreamProxy 127.0.0.1, égaliseur 10 bandes universel, Live DVR 5 min et export OBS.',
    privacyTitle: 'Confidentialité et mentions légales — EZ2Listen',
    privacyDescription:
      'Politique de confidentialité, stockage local prioritaire, intégration du lecteur dans les guides EZ2Stay et informations légales de l’opérateur pour EZ2Listen.',
    embedTitle: 'Lecteur intégré EZ2Listen',
    embedDescription: 'Lecteur intégrable de radio sans publicité et de paysages sonores procéduraux libres de droits.',
  },
  common: {
    switchToLight: 'Passer en mode clair',
    switchToDark: 'Passer en mode sombre',
    backToRadio: 'Retour à la radio',
    navPrivacy: 'Confidentialité',
    navDownload: 'Télécharger',
    languageLabel: 'Langue',
    selectLanguage: 'Choisir la langue',
    close: 'Fermer',
    play: 'Lire',
    pause: 'Pause',
    mute: 'Couper le son',
    unmute: 'Réactiver le son',
    stationSingular: 'station',
    stationPlural: 'stations',
    liveStationSingular: 'station en direct',
    liveStationPlural: 'stations en direct',
    trackSingular: 'titre',
    trackPlural: 'titres',
    matchSingular: 'résultat',
    matchPlural: 'résultats',
    activeBadge: 'Actif',
  },
  player: {
    sleepOff: 'Veille : Désactivée',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Minuteur de mise en veille',
    searchPlaceholder: 'Rechercher des stations, genres ou groupes…',
    searchAria: 'Rechercher des stations, genres ou groupes',
    openEqualizerAria: 'Ouvrir l’égaliseur 10 bandes',
    openVisualizerAria: 'Ouvrir le visualiseur musical plein écran',
    openVisualizerLabel: 'Visuels',
    openLikedSongsAria: 'Ouvrir les titres aimés',
    accountSignedInAria: 'Compte : {email}',
    accountSignedInTitle: 'Synchronisé avec {email}',
    signInAndSync: 'Connexion et synchro',
    signInShort: 'Connexion',
    installApp: 'Installer l’app',
    radioHeading: 'Radio',
    radioSubtitle: 'Stations mondiales sans pub et paysages sonores hors ligne — gratuit pour tous.',
    offlineBadge: 'Hors ligne / Mode Avion — Paysages sonores procéduraux actifs',
    stayWelcomePrefix: 'Bienvenue, invité de',
    stayWelcomeSuffix: '— Profitez d’une écoute gratuite et sans publicité durant votre séjour.',
    dismissWelcomeAria: 'Fermer le message de bienvenue',
    dockAria: 'Commandes du lecteur audio',
    chooseCategoryPrompt: 'Choisissez une catégorie pour écouter',
    connecting: 'Connexion en cours…',
    dockIdleSubtitle: 'Radio mondiale sans pub et paysages sonores hors ligne',
    nextStation: 'Station suivante',
    saveStationToFavorites: 'Enregistrer la station dans les favoris',
    removeStationFromFavorites: 'Retirer la station des favoris',
    likeCurrentTrack: 'Aimer le titre en cours',
    shareCurrentTrack: 'Partager le titre en cours',
    volumeAria: 'Volume',
    eqTitle: 'Égaliseur 10 bandes',
    eqDspActive: 'DSP 10 bandes actif sur le flux en cours',
    eqDspSupported: 'Actif sur les paysages sonores et les flux CORS',
    eqCloseAria: 'Fermer l’égaliseur',
    eqPresetLabel: 'Préréglage Studio',
    eqBandGainAria: 'Gain {hz} Hz',
    eqPresets: {
      flat: 'Neutre (Référence)',
      'vocal-clarity': 'Clarté vocale',
      'warm-bass': 'Basses chaleureuses',
      'late-night': 'Écoute nocturne',
      'jazz-club': 'Club de Jazz',
      'classical-hall': 'Salle classique',
      electronic: 'Électronique',
      'rock-punch': 'Rock dynamique',
      'podcast-voice': 'Podcast et voix',
      'audiophile-v': 'Audiophile en V',
    },
    manualAdSkipReason: 'Saut de publicité manuel',
    commercialBreakReason: 'Page publicitaire détectée',
    stationGainLabel: 'Réglage du volume par station',
    stationGainReset: 'Réinitialiser',
    stationGainAria: 'Réglage du volume par station en décibels',
    stationGainNoStation: 'Sélectionnez une station à ajuster',
    crossfadeLabel: 'Fondu enchaîné des stations',
    crossfadeOff: 'Désactivé',
  },
  browser: {
    stationBrowserAria: 'Navigateur de stations',
    radioCategoriesAria: 'Catégories radio',
    radioCategoriesListAria: 'Catégories radio',
    categoriesTablistAria: 'Catégories',
    subtitleFlacLossless: '{brand} · FLAC sans perte',
    subtitleOfflineSoundscape: 'Paysage sonore hors ligne · 0 Mo',
    subtitleZeroTalk: '{brand} · 0 % blabla',
    subtitleLiveStream: 'Flux en direct',
    yourFavoriteStations: 'Vos stations favorites',
    savedCount: '{count} enregistrées',
    playingNow: 'En cours de lecture',
    unpinStationAria: 'Désépingler {name}',
    pinStationAria: 'Épingler {name}',
    removeFromFavoritesTitle: 'Retirer des favoris',
    saveToFavoritesTitle: 'Ajouter aux favoris',
    unpinStationTitle: 'Désépingler la station',
    pinStationTitle: 'Épingler la station',
    featuredLive: 'Sélection en direct',
    statusLive: 'En direct',
    statusListen: 'Écouter',
    browseByCategory: 'Parcourir par catégorie',
    loadingLocalStations: 'Chargement des stations locales…',
    backToCategories: 'Catégories',
    localRadioFallback: 'Radio locale',
    discoveringLocalStations: 'Recherche des stations populaires en {country}…',
    popularStationsSummary: '{count} {stationWord} populaires · {source}',
    selectedCountrySource: 'Pays sélectionné',
    yourLocationSource: 'Votre position',
    discoveringLiveCategory: 'Recherche de stations {category} en direct…',
    searchResultsTitle: 'Résultats de recherche',
    searchingGlobalDirectory: 'Recherche dans l’annuaire mondial ({count} trouvées)…',
    searchingIndicator: 'Recherche…',
    emptyLocalTitle: 'Aucune station locale en direct trouvée pour {country}.',
    emptyLocalHint: 'Essayez de choisir un autre pays ci-dessus ou de parcourir une autre catégorie.',
    emptySearchTitle: 'Aucune station en direct ne correspond.',
    emptySearchHint: 'Essayez un autre nom de station, de genre ou de groupe, ou revenez à toutes les catégories.',
    browseGenreLabel: 'Explorer le genre :',
    bandMatchAria: 'Artiste trouvé : {name}',
    artistMatchGenre: 'Artiste correspondant · {genre}',
    directArtistRadio: 'Radio d’artiste directe et stations {genre}',
    liveSimilarMusic: 'Stations {genre} en direct dans le même esprit',
    browseCategoryButton: 'Explorer {category}',
    stopPreviewAria: 'Arrêter l’extrait {title}',
    previewTrackAria: 'Écouter un extrait de {title}',
    albumsHeading: 'Albums',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Ouvrir l’album {title}',
    moreGenresButton: 'Plus de genres',
    moreGenreActivePrefix: 'Plus : {title}',
    moreGenresModalAria: 'Plus de genres musicaux',
    moreGenresSubtitle: '{count} genres musicaux mondiaux · annuaire radio en direct',
    closeGenresAria: 'Fermer les genres',
    searchGenresPlaceholder: 'Rechercher un genre — Tango, Salsa, Blues, années 80…',
    filterGenresAria: 'Filtrer les genres',
    clearGenreFilterAria: 'Effacer le filtre de genre',
    genreGroupsAria: 'Familles de genres',
    allGroups: 'Tous',
    noGenreMatches: 'Aucun genre ne correspond',
    noGenreMatchesHint: 'Recherchez plutôt des stations radio en direct et des artistes dans le monde entier.',
    searchLiveStationsFor: 'Rechercher des stations et artistes pour',
    moreGenresFooterTip:
      'Vous cherchez une station précise ? Utilisez la barre de recherche en haut pour explorer les radios en direct du monde entier.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill & Lo-Fi',
        subtitle: 'Grooves doux, chillhop et rythmes apaisants',
      },
      'sleep-rain': {
        title: 'Sommeil & Pluie',
        subtitle: 'Bruit brun et rose, pluie et calme profond',
      },
      'jazz-lounge': {
        title: 'Jazz & Lounge',
        subtitle: 'Pur jazz suisse, FIP et soul veloutée',
      },
      'classical-piano': {
        title: 'Classique & Piano',
        subtitle: 'Cordes en FLAC, WQXR et néoclassique',
      },
      'travel-flight': {
        title: 'Voyage & Vol',
        subtitle: 'Cabine d’avion hors ligne, ruisseau et concentration',
      },
      'indie-rock': {
        title: 'Indie & Rock',
        subtitle: 'Radio Paradise FLAC, KEXP et FIP',
      },
      'electronic-synth': {
        title: 'Électro & Synth',
        subtitle: 'FIP Electro, Nightride et NTS',
      },
      'world-pop': {
        title: 'Monde, Soul & Pop',
        subtitle: 'Grooves du monde, FIP, dublab et Swiss Pop',
      },
      'local-radio': {
        title: 'Radio locale',
        subtitle: 'Stations populaires dans votre pays',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino & Danse',
      'Roots, Soul & Rhythm': 'Roots, Soul & Rythme',
      'Rock, Metal & Folk': 'Rock, Metal & Folk',
      'Electronic & Club': 'Électro & Club',
      'Classical, Stage & Vocal': 'Classique, Scène & Voix',
      'Decades & Global': 'Décennies & Monde',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Tango argentin, milonga et stations de bandonéon',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano et percussions tropicales',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova de Rio, samba jazz et MPB',
      },
      latin: {
        title: 'Latino & Bachata',
        subtitle: 'Bachata, merengue, cumbia et rythmes latinos',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Guitare espagnole, cante jondo et sévillanes',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton et club latino',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Delta blues, Chicago blues, électrique et acoustique',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Motown classique, néo-soul et deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk des années 70, boogie et grooves rares',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'R&B contemporain, voix suaves et R&B années 90',
      },
      reggae: {
        title: 'Reggae & Dub',
        subtitle: 'Roots reggae, dub et sound system jamaïcain',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, beats underground et classiques du rap',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife et grooves africains',
      },
      'classic-rock': {
        title: 'Classic Rock',
        subtitle: 'Album rock des années 60–80 et hymnes à la guitare',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressif, doom et symphonique',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Punk classique, post-punk et garage rock',
      },
      country: {
        title: 'Country & Americana',
        subtitle: 'Outlaw country, bluegrass et Americana',
      },
      folk: {
        title: 'Folk & Acoustique',
        subtitle: 'Auteurs-compositeurs, acoustique et folk traditionnel',
      },
      celtic: {
        title: 'Celtique',
        subtitle: 'Musique traditionnelle irlandaise, écossaise et bretonne',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house et club classique',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Techno minimale, Detroit et underground berlinois',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressive et uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle et breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone et nappes atmosphériques',
      },
      disco: {
        title: 'Disco & Nu-Disco',
        subtitle: 'Disco années 70, Italo disco et Nu-Disco',
      },
      opera: {
        title: 'Opéra',
        subtitle: 'Arias, bel canto et chant symphonique',
      },
      baroque: {
        title: 'Baroque',
        subtitle: 'Bach, Vivaldi, clavecin et musique ancienne',
      },
      soundtracks: {
        title: 'BO Films & Jeux',
        subtitle: 'Musiques de cinéma, d’anime et de jeux vidéo',
      },
      chanson: {
        title: 'Chanson & Cabaret',
        subtitle: 'Chanson française, café acoustique et cabaret',
      },
      gospel: {
        title: 'Gospel & Chœurs',
        subtitle: 'Chœurs gospel, spirituals et chant sacré',
      },
      '60s': {
        title: 'Années 60',
        subtitle: 'Rock & roll sixties, beat et Motown',
      },
      '70s': {
        title: 'Classiques 70s',
        subtitle: 'Rock, soul, disco et grands tubes des années 70',
      },
      '80s': {
        title: 'Tubes 80s & New Wave',
        subtitle: 'Synth-pop, new wave et rétro des années 80',
      },
      '90s': {
        title: 'Rétro 90s',
        subtitle: 'Grunge, eurodance et R&B des années 90',
      },
      kpop: {
        title: 'K-Pop & J-Pop',
        subtitle: 'Pop coréenne, city pop japonaise et J-Rock',
      },
      bollywood: {
        title: 'Bollywood & Indien',
        subtitle: 'Cinéma hindi, sitar classique et ghazals',
      },
      arabic: {
        title: 'Arabe & Oriental',
        subtitle: 'Tarab, oud, raï et mélodies du Moyen-Orient',
      },
      greek: {
        title: 'Grec & Méditerranéen',
        subtitle: 'Laïko, rébétiko et sonorités de la mer Égée',
      },
      meditation: {
        title: 'Méditation & Yoga',
        subtitle: 'Pleine conscience, bols chantants et ambiances zen',
      },
      'flac-lossless': {
        title: 'FLAC sans perte',
        subtitle: 'Flux audiophiles FLAC 16/24 bits sans aucune publicité',
      },
      'generative-music': {
        title: 'Musique générative 0 Mo',
        subtitle: 'Nappes procédurales infinies hors ligne, Rhodes et bols',
      },
      balkan: {
        title: 'Balkans & Folk de l’Est',
        subtitle: 'Fanfares balkaniques, racines roumaines et folk d’Europe de l’Est',
      },
      synthwave: {
        title: 'Synthwave & Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth et rétro néon',
      },
      'deep-focus': {
        title: 'Concentration & Code',
        subtitle: 'Binaural 40 Hz, drones spatiaux et flux de concentration',
      },
      'cafe-bistro': {
        title: 'Café & Bistrot',
        subtitle: 'Murmure de café cosy, crépitement vinyle et lounge acoustique',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Dérive Ambient générative (Musique 0 Mo)',
        description:
          'Nappes pentatoniques asynchrones infinies et réverbérations chaleureuses — sans répétition, 100 % adapté aux halls d’accueil.',
      },
      'gen-lofi-rhodes': {
        name: 'Lo-Fi Rhodes génératif (Musique 0 Mo)',
        description:
          'Accords jazz de piano électrique FM algorithmique, percussions feutrées et grain vinyle — 100 % hors ligne.',
      },
      'gen-deep-space': {
        name: 'Trame harmonique spatiale (Musique 0 Mo)',
        description:
          'Bourdon infrabasse minimaliste et éclats harmoniques cristallins conçus pour coder et se concentrer.',
      },
      'gen-singing-bowls': {
        name: 'Bols chantants tibétains (Musique 0 Mo)',
        description:
          'Harmoniques modales de bols en bronze et carillons méditatifs pour le spa, le yoga et la détente du soir.',
      },
      'brown-noise': {
        name: 'Bruit brun (Bouclier sommeil dortoir)',
        description:
          'Bruit grave profond et chaleureux conçu pour masquer les bruits ambiants de chambre et de couloir.',
      },
      'soft-rain': {
        name: 'Pluie douce',
        description:
          'Texture de pluie filtrée délicate avec de subtiles variations naturelles pour le repos et la lecture.',
      },
      'ocean-waves': {
        name: 'Vagues de l’océan',
        description: 'Ressac côtier lent et régulier synthétisé en temps réel pour une relaxation profonde.',
      },
      'warm-fireplace': {
        name: 'Feu de cheminée',
        description: 'Ronronnement chaleureux de l’âtre accompagné de doux crépitements pour les soirées calmes.',
      },
      'binaural-40hz': {
        name: 'Concentration binaurale 40 Hz',
        description:
          'Porteuse binaurale gamma subtile posée sur un souffle d’air doux pour les sessions de travail profond.',
      },
      'pink-noise': {
        name: 'Bruit rose (Équilibre hôtel et sommeil léger)',
        description:
          'Bruit 1/f équilibré avec filtre passe-bas doux conçu pour les chambres d’hôtel et les sommeils légers.',
      },
      'cabin-flight': {
        name: 'Cabine d’avion (Sommeil et calme en vol)',
        description:
          'Bourdonnement de cabine lisse dans les graves pour masquer les voix, annonces et turbulences en vol.',
      },
      'mountain-creek': {
        name: 'Ruisseau alpin et brise (Chalet & Glamping)',
        description:
          'Écoulement d’eau de montagne modulé accompagné d’une douce brise alpine pour chalets et glamping.',
      },
      'rain-on-tent': {
        name: 'Pluie sur tente ou toit de chalet',
        description:
          'Gouttes résonantes sur toile tendue et toit en bois pour le glamping, les chalets et le repos profond.',
      },
      'night-train': {
        name: 'Train de nuit / Voiture-lits',
        description:
          'Roulement feutré des bogies et cadence régulière des rails pour les trains de nuit et le calme tardif.',
      },
      'distant-thunder': {
        name: 'Orage lointain',
        description:
          'Pluie régulière du soir ponctuée de grondements de tonnerre sourds et lointains dans la vallée.',
      },
      'cozy-bistro': {
        name: 'Murmure de café / bistrot cosy',
        description:
          'Brouhaha chaleureux et inintelligible avec de légers tintements de tasses — idéal pour travailler en solo ou superposer à la radio.',
      },
      'summer-crickets': {
        name: 'Grillons d’une nuit d’été',
        description: 'Grillons stéréo doux de soirée estivale sur un fond de brise alpine tiède.',
      },
      'vinyl-crackle': {
        name: 'Crépitement vinyle chaleureux',
        description:
          'Grain analogique subtil de platine et chaleur de bande — idéal à superposer sur une radio Jazz ou Classique.',
      },
      'white-noise': {
        name: 'Bruit blanc (Masquage large spectre)',
        description:
          'Bruit de masquage propre adouci au-delà de 10 kHz pour soulager les acouphènes et apaiser le sommeil.',
      },
      'green-noise': {
        name: 'Bruit vert (Médiums naturels)',
        description:
          'Bruit centré sur les médiums naturels autour de 500 Hz, adapté à la concentration TDAH, à la lecture et au sommeil serein.',
      },
      'binaural-4hz-sleep': {
        name: 'Ondes Thêta 4 Hz pour le sommeil',
        description:
          'Entraînement binaural doux delta/thêta à 4 Hz sur un souffle brun chaleureux pour un sommeil réparateur.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Choisir le pays pour la radio locale',
    modalTitle: 'Pays de la radio locale',
    modalSubtitle: 'Détecté automatiquement selon votre position ou choisi manuellement',
    closeAria: 'Fermer le sélecteur de pays',
    autoDetect: 'Détecter automatiquement ma position',
    autoDetectWithCountry: 'Détection automatique · {flag} {country}',
    searchPlaceholder: 'Rechercher un pays — France, Roumanie, Allemagne, Japon…',
    searchAria: 'Rechercher des pays',
    clearFilterAria: 'Effacer le filtre de pays',
    regionsAria: 'Régions du monde',
    allRegions: 'Toutes',
    regions: {
      Europe: 'Europe',
      Americas: 'Amériques',
      'Asia & Pacific': 'Asie & Pacifique',
      'Middle East & Africa': 'Moyen-Orient & Afrique',
    },
    noCountryMatchesPrefix: 'Aucun pays ne correspond à',
    noCountryMatchesHint:
      'Essayez le nom complet du pays ou son code à 2 lettres (ex. FR, DE, JP).',
  },
  likedDrawer: {
    title: 'Titres aimés',
    savedLocally: '{count} {trackWord} enregistrés localement',
    closeAria: 'Fermer le tiroir des titres aimés',
    searchPlaceholder: 'Rechercher dans les titres aimés…',
    exportLabel: 'Exporter :',
    emptyTitle: 'Aucun titre aimé pour le moment',
    noMatchesTitle: 'Aucun titre correspondant',
    emptyHint: 'Touchez le bouton cœur dans la barre du lecteur pour enregistrer vos titres pendant l’écoute.',
    removeSongAria: 'Retirer {title}',
    stopPreview: 'Arrêter l’extrait',
    preview30s: 'Extrait 30 s',
    tabLiked: 'Titres aimés',
    tabRecent: 'Écoutés récemment',
    recentSubtitle: '{count} {trackWord} dans le journal local',
    recentSearchPlaceholder: 'Rechercher dans l’historique récent…',
    recentEmptyTitle: 'Aucun titre écouté récemment',
    recentEmptyHint: 'Les titres radio en direct apparaissent ici automatiquement pour les sauvegarder en un geste.',
    clearHistory: 'Effacer l’historique',
    confirmClear: 'Confirmer l’effacement',
    cancelClear: 'Annuler',
    likeSongAria: 'Aimer {title}',
    unlikeSongAria: 'Retirer {title} des titres aimés',
    justNow: 'À l’instant',
    minutesAgo: 'il y a {minutes} min',
    hoursAgo: 'il y a {hours} h',
    exportCsvAria: 'Télécharger en CSV',
    exportM3u8Aria: 'Télécharger la playlist M3U8',
    openInLabel: 'Ouvrir dans…',
    openInTrackAria: 'Ouvrir {title} dans les services de streaming',
    openOnPlatformAria: 'Ouvrir {title} sur {platform}',
  },
  shareModal: {
    dialogAria: 'Partager le titre en cours',
    title: 'Partager la carte d’écoute',
    closeAria: 'Fermer la fenêtre de partage',
    copyPng: 'Copier en PNG',
    pngCopied: 'PNG copié',
    textCopied: 'Texte copié',
    downloadPng: 'Télécharger en PNG',
    shareDirectlyVia: 'Partager directement via',
  },
  installModal: {
    triggerNative: 'Installer la PWA Web / Mobile en 1 clic',
    triggerFallback: 'Installer la PWA (iOS · Android · macOS)',
    dialogAria: 'Installer l’application EZ2Listen',
    title: 'Installer l’application EZ2Listen',
    subtitle: 'PWA gratuite · Fonctionne hors ligne en avion',
    closeAria: 'Fermer la fenêtre d’installation',
    description:
      'Ajoutez EZ2Listen à votre écran d’accueil ou votre bureau pour un lancement plein écran instantané, les commandes sur l’écran verrouillé et des paysages sonores 100 % hors ligne en mode Avion.',
    installedBanner: 'EZ2Listen a bien été installé ! Vous pouvez désormais le lancer depuis votre écran d’accueil.',
    oneTapTitle: 'Installation directe en 1 clic prête',
    oneTapDesc:
      'Pris en charge sur Chrome, Edge, Brave et Android. Installation propre et immédiate sans boutique d’applications.',
    openingPrompt: 'Ouverture de l’invite d’installation…',
    installNow: 'Installer maintenant',
    iosTitle: 'iPhone et iPad (Safari — 2 étapes rapides)',
    iosStep1Prefix: 'Touchez le bouton',
    iosStep1Share: 'Partager',
    iosStep1Suffix: 'dans la barre d’outils de Safari.',
    iosStep2Prefix: 'Faites défiler et touchez',
    iosStep2AddToHome: 'Sur l’écran d’accueil',
    iosStep2Middle: ', puis touchez',
    iosStep2Add: 'Ajouter',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge et Brave',
    otherBrowsersDescPrefix: 'Ouvrez le menu de votre navigateur (',
    otherBrowsersDescMiddle1: 'ou l’icône dans la barre d’adresse) et sélectionnez',
    otherBrowsersInstallApp: 'Installer l’application',
    otherBrowsersDescOr: 'ou',
    otherBrowsersAddToHome: 'Ajouter à l’écran d’accueil',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 paysages sonores hors ligne inclus',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Compte et synchronisation Google Drive',
    title: 'Synchronisation personnelle',
    subtitle: 'Données d’application Google Drive · Zéro base de données serveur',
    closeAria: 'Fermer la fenêtre de compte',
    dismissAuthNoticeAria: 'Fermer l’avis d’authentification',
    favoriteStationsLabel: 'Stations favorites',
    likedSongsLabel: 'Titres aimés',
    checkingSession: 'Vérification de la session Google…',
    statusSyncing: 'Synchronisation',
    statusOffline: 'Hors ligne',
    statusError: 'Erreur',
    statusSynced: 'Synchronisé',
    statusSyncedAt: 'Synchronisé à {time}',
    syncNow: 'Synchroniser maintenant',
    signOut: 'Se déconnecter',
    signingOut: 'Déconnexion…',
    signedOutHeading: 'Synchronisez vos favoris gratuitement sur tous vos appareils',
    signedOutBodyPrefix:
      'Vos stations épinglées, titres aimés et réglages d’égaliseur sont enregistrés dans le dossier privé',
    signedOutBodySuffix:
      ' de votre Google Drive personnel. EZ2Listen ne peut voir aucun autre fichier de votre Drive et ne stocke aucune donnée utilisateur sur ses serveurs.',
    continueWithGoogle: 'Continuer avec Google',
    notConfiguredBanner:
      'La connexion Google n’est pas encore configurée sur ce serveur. Vos favoris restent enregistrés localement dans ce navigateur et vous pouvez les transférer à tout moment via la sauvegarde JSON ci-dessous.',
    localBackupTitle: 'Fichier de sauvegarde locale',
    exportBackup: 'Exporter la sauvegarde (.json)',
    importBackup: 'Importer une sauvegarde (.json)',
    importBackupInputAria: 'Importer un fichier de sauvegarde JSON',
    backupMergedOk: 'Sauvegarde fusionnée avec succès avec vos stations et titres aimés.',
    backupImportFallbackError: 'Impossible d’importer le fichier de sauvegarde.',
    backupReadError: 'Impossible de lire le fichier sélectionné.',
    authErrors: {
      not_configured:
        'La connexion Google n’est pas encore configurée sur ce serveur. Vous pouvez continuer à utiliser les favoris locaux et la sauvegarde JSON.',
      cancelled: 'La connexion Google a été annulée.',
      invalid_state: 'La vérification de connexion a expiré. Veuillez réessayer.',
      oauth_failed: 'Impossible de finaliser la connexion Google. Veuillez réessayer.',
      default: 'Échec de la connexion Google. Veuillez réessayer.',
    },
    syncErrors: {
      sessionExpired: 'Votre session Google a expiré. Veuillez vous reconnecter.',
      unableToSync: 'Synchronisation Google Drive impossible pour le moment. Vos modifications locales restent protégées.',
      cloudSaveFailed: 'Échec de l’enregistrement dans le cloud. Nouvelle tentative automatique.',
      invalidJson: 'Le fichier sélectionné n’est pas un fichier JSON valide.',
      invalidFormat: 'Ce fichier ne correspond pas au format de sauvegarde EZ2Listen.',
      importedLocalUploadFailed: 'Importé localement, mais l’envoi vers Google Drive a échoué.',
    },
  },
  footer: {
    sectionAria: 'À propos d’EZ2Listen et d’EZ2Stay',
    builtAndSponsoredBy: 'Créé et sponsorisé par',
    ez2stayTagline:
      '— plateforme gratuite de gestion d’hébergements et d’accueil voyageurs pour auberges, appartements, chalets, hôtels et glamping dans le monde entier.',
    hostCta:
      'Vous gérez un hébergement ? Offrez à vos voyageurs une radio gratuite sans publicité et un guide d’accueil numérique →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Réseaux sociaux officiels d’EZ2Listen',
    analyticsPreferences: 'Préférences d’analyse',
    footerNavAria: 'Navigation de pied de page',
    navRadio: 'Radio',
    navInstall: 'Installer',
    navPrivacy: 'Confidentialité et mentions légales',
  },
  downloadPage: {
    heroBadge: 'PWA iOS · ANDROID · macOS ET WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Écoutez partout — Gratuit et Open Source',
    heroDescPart1:
      'Installez EZ2Listen en un clic sur iOS, Android ou macOS pour profiter de paysages sonores de voyage hors ligne en mode Avion et des commandes sur l’écran verrouillé — ou exécutez',
    heroDescPart2: 'sur Windows 11 avec un proxy local',
    heroDescPart3:
      'StreamProxy, un égaliseur 10 bandes universel, un Live DVR de 5 minutes et un enregistrement rétroactif de 30 secondes.',
    downloadWinCta: 'Télécharger EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Ouvrir la radio web',
    platformsAria: 'Plateformes PWA mobiles et web',
    iosBadge: 'iOS & iPadOS',
    iosTitle: 'PWA iPhone et iPad',
    iosDescPrefix: 'Ouvrez',
    iosDescInSafari: 'dans Safari, touchez',
    iosDescShare: 'Partager',
    iosDescAddToHome: 'Sur l’écran d’accueil',
    iosDescSuffix:
      '. Inclut le mode plein écran autonome, les commandes MediaSession sur l’écran verrouillé et 8 paysages sonores hors ligne en mode Avion.',
    androidBadge: 'Android 1 clic',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Installez l’application en un geste via',
    androidDescInstallApp: 'Installer l’application',
    androidDescSuffix:
      '— aucun compte Play Store requis. Conserve les paysages sonores procéduraux de sommeil et de vol en cache local pour voyager sans données mobiles.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'Application web macOS et ordinateur',
    desktopWebDesc:
      'Utilisez-la directement dans tout navigateur moderne ou installez-la en fenêtre PWA dédiée sur macOS (Safari, Chrome, Arc, Brave, Edge) avec streaming FLAC sans perte et égaliseur 10 bandes.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Aucun compte cloud requis. Tous vos réglages, titres aimés, flux personnalisés et enregistrements DVR restent 100 % locaux sur votre PC.',
    verifySha256: 'Vérifier SHA256SUMS.txt',
    installerTitle: 'Installeur Windows (NSIS Setup)',
    installerBadge: 'Recommandé',
    installerDesc:
      'Installeur standard Windows 11 x64 avec raccourci dans le menu Démarrer, intégration à la barre des tâches et lancement optionnel au démarrage.',
    installerCta: 'Télécharger l’installeur (.exe)',
    portableTitle: 'Exécutable portable',
    portableBadge: 'Sans installation',
    portableDesc:
      'Exécutable autonome unique fonctionnant depuis n’importe quel dossier ou clé USB sans modifier les fichiers système.',
    portableCta: 'Télécharger la version portable (.exe)',
    ossAria: 'Transparence Open Source',
    ossBadge: 'APACHE-2.0 · ZÉRO TÉLÉMÉTRIE',
    ossTitle: '100 % Open Source sur GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Ne faites pas confiance à des binaires opaques. Chaque ligne de la PWA web, des fournisseurs sans publicité, des paysages sonores procéduraux Web Audio et du studio Windows 11 est publique, vérifiable et compilée via des workflows GitHub Actions reproductibles avec sommes de contrôle',
    ossDescSuffix: 'publiées.',
    ossCta: 'Consulter le code sur GitHub',
    featuresAria: 'Fonctionnalités du studio Windows 11',
    features: {
      micaUi: {
        title: 'Interface Windows 11 Mica et Mini-Lecteur',
        description:
          'Esthétique vitrée native sans bordure avec teinte dynamique d’album, Mini-Lecteur flottant toujours au premier plan et lancement instantané.',
        badge: 'Natif Win11',
      },
      streamProxy: {
        title: 'StreamProxy local 127.0.0.1',
        description:
          'Les flux transitent par un proxy de bouclage strictement local sur votre machine, débloquant le DSP Web Audio sans blocage CORS et le démultiplexage précis des métadonnées ICY.',
        badge: 'Bouclage local',
      },
      hiResFlac: {
        title: 'FLAC Hi-Res et annuaire mondial sans pub',
        description:
          'Flux FLAC et AAC sans perte de Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, plus Radio Browser et URL personnalisées.',
        badge: 'FLAC sans perte',
      },
      parametricEq: {
        title: 'Égaliseur paramétrique 10 bandes universel',
        description:
          'Égaliseur BiquadFilter complet de 32 Hz à 16 kHz avec préréglages studio et volume intelligent, fonctionnel sur chaque flux y compris Icecast et HLS.',
        badge: 'DSP 10 bandes',
      },
      liveDvr: {
        title: 'Retour arrière Live DVR 5 minutes',
        description:
          'Une mémoire tampon circulaire locale vous permet de revenir jusqu’à 5 minutes en arrière sur toute station en direct sans manquer une note.',
        badge: 'Tampon 300 s',
      },
      clipRecorder: {
        title: 'Enregistreur d’extraits rétroactif 30 s',
        description:
          'Un morceau vous plaît ? Lancez l’enregistrement et EZ2Listen sauvegarde les 30 secondes précédentes depuis le tampon DVR directement dans Music/EZ2Listen Recordings.',
        badge: 'Pré-tampon 30 s',
      },
      systemTray: {
        title: 'Zone de notification et raccourci global Ctrl+Alt+L',
        description:
          'Réduisez dans la zone de notification pour une écoute continue. Appuyez sur Ctrl+Alt+L depuis n’importe quel jeu ou logiciel pour aimer le titre en cours avec une discrète notification Windows.',
        badge: 'Raccourcis globaux',
      },
      obsExport: {
        title: 'Export OBS Studio now-playing.txt',
        description:
          'Écrit automatiquement le titre et l’artiste en cours dans un fichier local now-playing.txt pour vos habillages Twitch, YouTube et Discord.',
        badge: 'Prêt pour le live',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Cette traduction française est fournie à titre informatif. En cas de divergence d’interprétation, la version originale en anglais de la Politique de confidentialité et des Mentions légales de l’opérateur prévaut et fait seule foi juridiquement.',
    badge: 'ARCHITECTURE AXÉE SUR LA CONFIDENTIALITÉ',
    heading: 'Politique de confidentialité et informations légales',
    storageHeading: 'Stockage local prioritaire et synchronisation Google Drive facultative',
    storageP1Part1:
      'EZ2Listen ne nécessite aucun compte utilisateur et fonctionne sans aucun traceur publicitaire tiers. Par défaut, vos titres aimés, stations épinglées, niveau de volume et réglages d’égaliseur sont conservés exclusivement dans le',
    storageP1Part2: 'de votre navigateur (ou localement sur disque dans l’application Windows 11).',
    storageP2Part1:
      'Si vous choisissez de vous connecter avec Google pour synchroniser vos favoris entre vos appareils, EZ2Listen demande uniquement votre profil de base (',
    storageP2Part2: ') ainsi que le dossier caché privé de l’application sur Google Drive (',
    storageP2Part3: ') afin d’enregistrer un seul fichier',
    storageP2Part4:
      'dans votre propre espace Google Drive. EZ2Listen ne peut accéder à aucun autre fichier de votre Google Drive, ne conserve aucun profil ni favori dans une base de données serveur et protège votre session OAuth dans un cookie',
    storageP2Part5: 'chiffré.',
    storageP3:
      'Lorsque vous écoutez un flux radio tiers, votre navigateur se connecte directement au serveur HTTPS officiel du diffuseur. Les paysages sonores procéduraux de voyage et de sommeil (Bruit brun, Bruit rose, Cabine d’avion, Ruisseau alpin et brise, Pluie douce, Vagues de l’océan, Feu de cheminée, Concentration binaurale 40 Hz) sont synthétisés à 100 % localement dans votre navigateur via la Web Audio API, sans aucune requête réseau externe.',
    hospitalityHeading: 'Hôtellerie et intégration aux guides numériques ez2stay.com',
    hospitalityP1Part1: 'La route du lecteur',
    hospitalityP1Part2:
      'peut être intégrée dans les guides d’accueil numériques pour voyageurs, notamment au sein des établissements utilisant',
    hospitalityP1Part3:
      '. La plateforme principale est utilisable gratuitement sans carte bancaire et les lecteurs intégrés ne déclenchent jamais la lecture audio sans un clic explicite du voyageur. Aucune donnée personnelle de voyageur n’est échangée entre un guide intégré et EZ2Listen.',
    streamsHeading: 'Flux publics tiers et signalement',
    streamsP1Part1:
      'EZ2Listen agit uniquement comme lecteur technique et annuaire : les navigateurs se connectent directement aux flux publics officiels d’origine, sans réhébergement ni proxy audio sur nos serveurs. Les intégrations destinées aux espaces d’accueil (',
    streamsP1Part2:
      ') diffusent exclusivement des paysages sonores procéduraux générés dans le navigateur. Tout ayant droit ou exploitant de station souhaitant le retrait d’un lien d’annuaire public peut nous contacter à',
    streamsP1Part3: '.',
    operatorHeading: 'Identification légale de l’opérateur',
    legalEntityLabel: 'Entité juridique',
    taxIdLabel: 'Identifiant fiscal (CUI)',
    tradeRegisterLabel: 'Registre du commerce (Reg. Com.)',
    contactEmailLabel: 'Adresse e-mail de contact',
    analyticsHeading: 'Mesure d’audience respectueuse et facultative (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen fonctionne sans aucun traceur publicitaire, sans personnalisation des annonces et sans journalisation des adresses IP d’auditeurs ni des flux écoutés. Si la mesure GA4 est activée sur ce déploiement, le stockage analytique demeure strictement refusé par défaut jusqu’à votre consentement explicite.',
    analyticsP2:
      'Si vous donnez votre accord, seuls des signaux agrégés anonymes (tels que les catégories de stations ou lectures de paysages sonores hors ligne, les invites d’installation PWA et les liens sortants) sont mesurés avec anonymisation IP activée et Google Signals désactivé. Vous pouvez modifier ou révoquer votre choix à tout moment.',
    analyticsManageCta: 'Gérer les préférences d’analyse',
  },
  consent: {
    bannerAria: 'Préférences de confidentialité et d’analyse',
    title: 'Analyse respectueuse de la vie privée',
    description:
      'EZ2Listen fonctionne sans publicité ni suivi publicitaire. Autorisez-vous des statistiques agrégées anonymes pour nous aider à améliorer les fonctions radio et paysages sonores ?',
    accept: 'Autoriser l’analyse',
    decline: 'Maintenir le refus',
    privacyLinkLabel: 'Politique de confidentialité',
    closeAria: 'Fermer les préférences d’analyse',
    statusGranted: 'Choix actuel : Analyse anonyme autorisée',
    statusDenied: 'Choix actuel : Analyse refusée',
  },
  aeo: {
    homeSectionAria: 'À propos d’EZ2Listen et Foire aux questions',
    homeBadge: 'INFORMATIONS & FAQ',
    homeTitle: 'Qu’est-ce qu’EZ2Listen ?',
    homeSummary:
      'EZ2Listen est un lecteur de radio mondiale sans publicité et une application de paysages sonores hors ligne, gratuit et open source (Apache-2.0), créé par ECHIPA DE TOCILARI S.R.L. et sponsorisé par EZ2Stay. Écoutez des stations FLAC sans perte ou générez localement 8 paysages sonores procéduraux de 0 Mo dans votre navigateur sur iOS, Android, macOS et Windows 11.',
    homeFaqs: {
      q1: {
        question: 'EZ2Listen est-il vraiment 100 % gratuit et sans publicité ?',
        answer:
          'Oui. EZ2Listen est entièrement gratuit, sans carte bancaire, sans abonnement et sans publicité audio ni bannière insérée. Le projet est open source sous licence Apache-2.0 et sponsorisé par EZ2Stay.',
      },
      q2: {
        question: 'Comment fonctionnent les paysages sonores 0 Mo hors ligne en mode Avion ?',
        answer:
          'Les 8 paysages sonores de voyage et de sommeil — Bruit brun, Bruit rose, Cabine d’avion, Ruisseau alpin et brise, Pluie douce, Vagues de l’océan, Feu de cheminée et Concentration binaurale 40 Hz — sont synthétisés en temps réel sur votre appareil grâce à la Web Audio API, sans aucun téléchargement audio et parfaitement utilisables hors ligne en mode Avion.',
      },
      q3: {
        question: 'Quelles stations FLAC sans perte et radios mondiales sans pub sont incluses ?',
        answer:
          'EZ2Listen sélectionne des flux publics FLAC sans perte et sans publicité tels que Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS et Nightride, ainsi que les stations locales par pays.',
      },
      q4: {
        question: 'Puis-je installer EZ2Listen sur iPhone, iPad, Android ou macOS ?',
        answer:
          'Oui. EZ2Listen est une Progressive Web App (PWA) installable. Sur iPhone ou iPad, ouvrez ez2listen.com dans Safari puis touchez Partager et Sur l’écran d’accueil. Sur Android, Chrome, Edge ou macOS, cliquez sur Installer l’app pour disposer d’un lecteur plein écran autonome avec commandes sur l’écran verrouillé.',
      },
      q5: {
        question: 'EZ2Listen inclut-il un minuteur de veille et un égaliseur ?',
        answer:
          'Oui. Vous bénéficiez d’un égaliseur paramétrique 10 bandes intégré (de 32 Hz à 16 kHz) avec 10 préréglages studio ainsi que d’un minuteur de mise en veille (de 15 à 90 minutes) qui baisse progressivement le volume avant d’arrêter la lecture.',
      },
      q6: {
        question: 'Les auberges, hôtels et appartements peuvent-ils intégrer EZ2Listen pour leurs voyageurs ?',
        answer:
          'Oui. Les établissements d’hébergement peuvent intégrer le lecteur /embed dans leurs guides d’accueil numériques, avec un mode 100 % libre de droits adapté aux halls (preset=lobby-safe) diffusant des paysages sonores procéduraux sans lecture automatique.',
      },
    },
    downloadSectionAria: 'FAQ Installation et Studio de bureau EZ2Listen',
    downloadBadge: 'GUIDE D’INSTALLATION & FAQ',
    downloadTitle: 'Choisir entre la PWA Web et Windows 11 Native Studio',
    downloadSummary:
      'Utilisez la PWA en 1 clic sur iOS, Android, macOS et Linux pour une écoute immédiate dans le navigateur et des paysages sonores hors ligne en mode Avion, ou installez EZ2Listen.exe sur Windows 11 pour profiter du StreamProxy DSP local 127.0.0.1, du retour arrière Live DVR 5 minutes et de l’export OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Quelles fonctions supplémentaires offre Windows 11 Native Studio (EZ2Listen.exe) ?',
        answer:
          'Windows 11 Native Studio ajoute une interface vitrée Mica, un Mini-Lecteur toujours au premier plan, un StreamProxy de bouclage local 127.0.0.1 pour un égaliseur 10 bandes sans limite CORS sur tout flux, le retour arrière Live DVR 5 minutes, l’enregistrement rétroactif de 30 secondes, le raccourci global Ctrl+Alt+L et l’export now-playing.txt pour OBS.',
      },
      q2: {
        question: 'Comment vérifier que EZ2Listen.exe est sûr et authentique ?',
        answer:
          'Chaque installeur NSIS Windows 11 et exécutable portable est compilé en toute transparence via des workflows GitHub Actions reproductibles depuis le dépôt public Apache-2.0 wilhelm-create/EZ2Listen et publié avec ses empreintes SHA256SUMS.txt.',
      },
      q3: {
        question: 'Faut-il un compte de boutique d’applications pour installer EZ2Listen sur mobile ?',
        answer:
          'Non. EZ2Listen s’installe directement depuis votre navigateur sous forme de PWA légère sur iPhone, iPad, Android et macOS, sans boutique d’applications et sans télémétrie.',
      },
    },
  },
  embed: {
    tapToPlay: 'Touchez pour écouter',
    playing: 'Lecture en cours',
    zeroAdsBadge: '0 % Pub',
    lobbySafeBadge: '100 % Libre de droits · Hall d’accueil',
    welcomePrefix: 'Bienvenue, invité de',
    welcomeSuffix: '— Profitez d’une écoute gratuite et sans pub pendant votre séjour et tous vos voyages.',
    unmuteAria: 'Réactiver le son',
    muteAria: 'Couper le son',
    pauseAudioAria: 'Mettre l’audio en pause',
    playAudioAria: 'Lancer l’audio',
    presetStationsAria: 'Stations préréglées',
    presets: {
      sleep: {
        label: 'Bouclier sommeil dortoir',
        description: 'Bruit brun procédural, pluie douce et nappes ambient pour un sommeil ininterrompu.',
      },
      chill: {
        label: 'Détente du soir',
        description: 'Grooves doux sans pub, downtempo et paysages sonores chaleureux.',
      },
      jazz: {
        label: 'Jazz du matin',
        description: 'Pur jazz sans publicité issu de Radio Swiss Jazz et FIP Jazz.',
      },
      classical: {
        label: 'Calme classique',
        description: 'Musique classique ininterrompue, sans aucune publicité ni animation parlée.',
      },
      'lobby-safe': {
        label: 'Hall d’accueil (100 % libre de droits)',
        description:
          'Paysages sonores 100 % procéduraux via Web Audio, sûrs pour les réceptions et espaces commerciaux.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Visualiseur musical plein écran',
    canvasAria: 'Toile animée du visualiseur réagissant à la musique',
    liveAudioSync: 'Synchro audio directe',
    ambientSync: 'Impulsion ambiante',
    pausedStatus: 'En pause',
    enterFullscreen: 'Passer en plein écran',
    exitFullscreen: 'Quitter le plein écran',
    hideHud: 'Mode Zen (masquer les commandes)',
    showHud: 'Afficher les commandes',
    zenHint: 'Bougez le curseur ou appuyez sur H pour afficher les commandes',
    closeAria: 'Fermer le visualiseur',
    previousStation: 'Station précédente',
    nextStation: 'Station suivante',
    modeGroupAria: 'Mode visuel du visualiseur',
    intensityGroupAria: 'Intensité du mouvement du visualiseur',
    shortcutsHint:
      'F Plein écran · M/Maj+M Mode · 1-9,0 Scène · H Zen · Espace Lecture/Pause · Échap Fermer',
    modes: {
      mix: 'Mix auto',
      kaleidoscope: 'Kaléidoscope',
      aurora: 'Aurore',
      prism: 'Prisme',
      nebula: 'Nébuleuse',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Ondes',
      vortex: 'Vortex',
      fireflies: 'Lucioles',
      cyberpulse: 'Cyber EQ',
      lightning: 'Orage',
      hypercube: 'Hypercube',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Calme',
      balanced: 'Équilibré',
      vivid: 'Intense',
    },
  },
  passportModal: {
    triggerLabel: 'Passeport',
    triggerAria: 'Ouvrir le Passeport d’Écoute',
    dialogAria: 'Passeport d’Écoute Privé',
    title: 'Passeport d’Écoute',
    subtitle: 'Stocké à 100 % localement dans votre navigateur, sans pistage ni télémétrie cloud.',
    privacyBadge: '100 % Local · Zéro Pistage',
    closeAria: 'Fermer le Passeport d’Écoute',
    adFreeHoursLabel: 'Heures sans Pub',
    minutesAndTracksHint: '{minutes} min · {tracks} titres',
    countriesVisitedLabel: 'Pays Visités',
    noCountriesYet: 'Écoutez des stations du monde pour collectionner des pays',
    dataSavedLabel: 'Données Économisées',
    zeroMbMinutesHint: '{minutes} min via audio 0 Mo',
    currentStreakLabel: 'Série Actuelle',
    streakDaysValue: '{days} jours',
    activeDaysHint: '{days} jours actifs',
    topStationsHeading: 'Stations Principales',
    topStationsEmpty: 'Écoutez une station ou une ambiance pendant une minute pour remplir votre passeport.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Aperçu de la Carte 1080×1080',
    cardBrandTitle: 'PASSEPORT D’ÉCOUTE',
    downloadPng: 'Télécharger la Carte PNG',
    shareCard: 'Partager',
    sharedCopied: 'Résumé du passeport copié',
    shareSummaryTemplate:
      'Mon Passeport EZ2Listen : {hours}h de radio sans pub dans {countries} pays ({mb} Mo économisés avec les ambiances 0 Mo) — https://ez2listen.com',
    resetStats: 'Réinitialiser les Statistiques',
    resetConfirmPrompt: 'Effacer toutes les statistiques locales du passeport sur cet appareil ?',
    confirmReset: 'Confirmer la Réinitialisation',
    cancelReset: 'Annuler',
  },
  pomodoro: {
    triggerLabel: 'Focus',
    triggerAria: 'Ouvrir le Minuteur Pomodoro Focus',
    activePillAria: 'Minuteur Pomodoro actif — appuyez pour ouvrir',
    dialogAria: 'Minuteur Audio Pomodoro Focus',
    title: 'Minuteur Pomodoro Focus',
    subtitle: 'Sessions de concentration sans pub avec ondes binaurales 40Hz et bol tibétain hors ligne.',
    closeAria: 'Fermer le Minuteur Pomodoro Focus',
    phaseFocus: 'Concentration',
    phaseShortBreak: 'Pause Courte',
    phaseLongBreak: 'Pause Longue',
    presetGroupAria: 'Préréglages Pomodoro',
    presetClassic: 'Classique 25/5',
    presetClassicDesc: '25m focus · 5m pause',
    presetDeep: 'Travail Profond 50/10',
    presetDeepDesc: '50m focus · 10m pause',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m focus · 3m pause',
    presetCustom: 'Personnalisé',
    presetCustomDesc: 'Régler focus et pause en minutes',
    customFocusLabel: 'Focus (1–180 min)',
    customBreakLabel: 'Pause (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Démarrer Focus',
    pauseTimer: 'Pause',
    resumeTimer: 'Reprendre',
    resetTimer: 'Réinitialiser',
    skipPhase: 'Passer la Phase',
    cycleProgressTemplate: 'Cycle {current} sur {total}',
    completedCyclesTemplate: '{count} terminés',
    automationHeading: 'Automatisation Audio Intelligente',
    autoAmbienceLabel: 'Couche Focus 40Hz + Pluie',
    autoAmbienceHint: 'Active 40Hz Binaural + Pluie Douce pendant le focus et adoucit le volume en pause.',
    chimeLabel: 'Carillon de Bol Tibétain',
    chimeHint: 'Son chaleureux de bol tibétain (2,5 s Web Audio hors ligne) à chaque transition.',
    seoGuideLinkLabel: 'Guide Radio Pomodoro Focus',
  },
};
