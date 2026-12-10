import type { SiteDictionary } from '../types';

export const ES_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Radio mundial sin anuncios y paisajes sonoros para dormir',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Radio mundial minimalista sin anuncios, emisoras FLAC sin pérdida y paisajes sonoros sin conexión para viajar y dormir — gratis para todos en iOS, Android, macOS y Windows 11.',
    ogTitle: 'EZ2Listen — Radio mundial sin anuncios y paisajes sonoros para dormir',
    ogDescription:
      'Radio mundial minimalista sin anuncios, emisoras FLAC sin pérdida y paisajes sonoros 100 % sin conexión para viajar y dormir — gratis y de código abierto.',
    twitterTitle: 'EZ2Listen — Radio mundial sin anuncios y paisajes sonoros para dormir',
    twitterDescription:
      'Radio mundial minimalista sin anuncios y paisajes sonoros sin conexión para viajar y dormir — gratis y de código abierto.',
    downloadTitle: 'Descargar e instalar EZ2Listen — PWA para iOS, Android, macOS y estudio Windows 11',
    downloadDescription:
      'Instala EZ2Listen como PWA sin conexión en 1 clic en iOS, Android y macOS, o descarga el estudio nativo de código abierto para Windows 11 (EZ2Listen.exe) con radio mundial FLAC, StreamProxy en 127.0.0.1, ecualizador universal de 10 bandas, DVR en directo de 5 min y exportación para OBS.',
    privacyTitle: 'Privacidad y aviso legal — EZ2Listen',
    privacyDescription:
      'Política de privacidad, detalles de almacenamiento local primero, integración integrada en guías de EZ2Stay e información legal del operador de EZ2Listen.',
    embedTitle: 'Reproductor integrado EZ2Listen',
    embedDescription:
      'Reproductor integrable de radio sin anuncios y paisajes sonoros procedurales libres de derechos.',
  },
  common: {
    switchToLight: 'Cambiar a modo claro',
    switchToDark: 'Cambiar a modo oscuro',
    backToRadio: 'Volver a la radio',
    navPrivacy: 'Privacidad',
    navDownload: 'Descargar',
    languageLabel: 'Idioma',
    selectLanguage: 'Seleccionar idioma',
    close: 'Cerrar',
    play: 'Reproducir',
    pause: 'Pausar',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    stationSingular: 'emisora',
    stationPlural: 'emisoras',
    liveStationSingular: 'emisora en directo',
    liveStationPlural: 'emisoras en directo',
    trackSingular: 'canción',
    trackPlural: 'canciones',
    matchSingular: 'coincidencia',
    matchPlural: 'coincidencias',
    activeBadge: 'Activo',
  },
  player: {
    sleepOff: 'Temporizador: desactivado',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Temporizador de apagado',
    searchPlaceholder: 'Buscar emisoras, géneros o bandas...',
    searchAria: 'Buscar emisoras, géneros o bandas',
    openEqualizerAria: 'Abrir ecualizador de 10 bandas',
    openVisualizerAria: 'Abrir visualizador musical a pantalla completa',
    openVisualizerLabel: 'Visuales',
    openLikedSongsAria: 'Abrir canciones favoritas',
    accountSignedInAria: 'Cuenta: {email}',
    accountSignedInTitle: 'Sincronizado con {email}',
    signInAndSync: 'Iniciar sesión y sincronizar',
    signInShort: 'Iniciar sesión',
    installApp: 'Instalar app',
    radioHeading: 'Radio',
    radioSubtitle:
      'Emisoras mundiales sin anuncios y paisajes sonoros sin conexión para dormir — gratis para todos.',
    offlineBadge: 'Sin conexión / Modo avión — Paisajes sonoros procedurales activos',
    stayWelcomePrefix: 'Te damos la bienvenida, huésped de',
    stayWelcomeSuffix: '— Disfruta de audio gratuito y sin anuncios durante tu estancia.',
    dismissWelcomeAria: 'Ocultar mensaje de bienvenida',
    dockAria: 'Controles del reproductor de audio',
    chooseCategoryPrompt: 'Elige una categoría para escuchar',
    connecting: 'Conectando...',
    dockIdleSubtitle: 'Radio mundial sin anuncios y paisajes sonoros sin conexión para dormir',
    nextStation: 'Siguiente emisora',
    saveStationToFavorites: 'Guardar emisora en favoritos',
    removeStationFromFavorites: 'Quitar emisora de favoritos',
    likeCurrentTrack: 'Añadir canción actual a favoritos',
    shareCurrentTrack: 'Compartir canción actual',
    volumeAria: 'Volumen',
    eqTitle: 'Ecualizador de 10 bandas',
    eqDspActive: 'DSP de 10 bandas activo en la transmisión actual',
    eqDspSupported: 'Activo en paisajes sonoros y transmisiones CORS',
    eqCloseAria: 'Cerrar ecualizador',
    eqPresetLabel: 'Preajuste de estudio',
    eqBandGainAria: 'Ganancia de {hz} Hz',
    eqPresets: {
      flat: 'Plano (Referencia)',
      'vocal-clarity': 'Claridad vocal',
      'warm-bass': 'Graves cálidos',
      'late-night': 'Noche tranquila',
      'jazz-club': 'Club de jazz',
      'classical-hall': 'Sala clásica',
      electronic: 'Electrónica',
      'rock-punch': 'Impacto rock',
      'podcast-voice': 'Pódcast y voz',
      'audiophile-v': 'Curva V audiófila',
    },
    manualAdSkipReason: 'Salto manual de anuncio',
    commercialBreakReason: 'Pausa comercial detectada',
    stationGainLabel: 'Ajuste de volumen por emisora',
    stationGainReset: 'Restablecer',
    stationGainAria: 'Ajuste de volumen por emisora en decibelios',
    stationGainNoStation: 'Selecciona una emisora para ajustar',
    crossfadeLabel: 'Transición suave entre emisoras',
    crossfadeOff: 'Desactivado',
  },
  browser: {
    stationBrowserAria: 'Explorador de emisoras',
    radioCategoriesAria: 'Categorías de radio',
    radioCategoriesListAria: 'Categorías de radio',
    categoriesTablistAria: 'Categorías',
    subtitleFlacLossless: '{brand} · FLAC sin pérdida',
    subtitleOfflineSoundscape: 'Paisaje sonoro sin conexión · 0 MB',
    subtitleZeroTalk: '{brand} · 0 % locución',
    subtitleLiveStream: 'Transmisión en directo',
    yourFavoriteStations: 'Tus emisoras favoritas',
    savedCount: '{count} guardadas',
    playingNow: 'Reproduciendo ahora',
    unpinStationAria: 'Desfijar {name}',
    pinStationAria: 'Fijar {name}',
    removeFromFavoritesTitle: 'Quitar de favoritos',
    saveToFavoritesTitle: 'Guardar en favoritos',
    unpinStationTitle: 'Desfijar emisora',
    pinStationTitle: 'Fijar emisora',
    featuredLive: 'Destacadas en directo',
    statusLive: 'En directo',
    statusListen: 'Escuchar',
    browseByCategory: 'Explorar por categoría',
    loadingLocalStations: 'Cargando emisoras locales...',
    backToCategories: 'Categorías',
    localRadioFallback: 'Radio local',
    discoveringLocalStations: 'Buscando emisoras populares en {country}...',
    popularStationsSummary: 'Populares: {count} {stationWord} · {source}',
    selectedCountrySource: 'País seleccionado',
    yourLocationSource: 'Tu ubicación',
    discoveringLiveCategory: 'Buscando emisoras en directo de {category}...',
    searchResultsTitle: 'Resultados de búsqueda',
    searchingGlobalDirectory: 'Buscando en el directorio global ({count} encontradas)...',
    searchingIndicator: 'Buscando...',
    emptyLocalTitle: 'No se encontraron emisoras locales en directo para {country}.',
    emptyLocalHint: 'Prueba a elegir otro país arriba o explorar otra categoría.',
    emptySearchTitle: 'No hay emisoras en directo que coincidan.',
    emptySearchHint:
      'Prueba con otro nombre de emisora, género o banda, o vuelve a todas las categorías.',
    browseGenreLabel: 'Explorar género:',
    bandMatchAria: 'Coincidencia de banda: {name}',
    artistMatchGenre: 'Coincidencia de artista · {genre}',
    directArtistRadio: 'Radio directa del artista y emisoras de {genre}',
    liveSimilarMusic: 'Emisoras en directo de {genre} con música similar',
    browseCategoryButton: 'Explorar {category}',
    stopPreviewAria: 'Detener vista previa de {title}',
    previewTrackAria: 'Escuchar vista previa de {title}',
    albumsHeading: 'Álbumes',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Abrir álbum {title}',
    moreGenresButton: 'Más géneros',
    moreGenreActivePrefix: 'Más: {title}',
    moreGenresModalAria: 'Más géneros musicales',
    moreGenresSubtitle: '{count} géneros musicales globales · directorio de radio en directo',
    closeGenresAria: 'Cerrar géneros',
    searchGenresPlaceholder: 'Buscar géneros — Tango, Salsa, Blues, años 80...',
    filterGenresAria: 'Filtrar géneros',
    clearGenreFilterAria: 'Borrar filtro de géneros',
    genreGroupsAria: 'Grupos de géneros',
    allGroups: 'Todos',
    noGenreMatches: 'Ningún género coincide con',
    noGenreMatchesHint: 'Busca en su lugar emisoras de radio en directo y bandas de todo el mundo.',
    searchLiveStationsFor: 'Buscar emisoras en directo y bandas para',
    moreGenresFooterTip:
      '¿Buscas una emisora concreta? Usa la barra de búsqueda superior para descubrir radio en directo de todo el mundo.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill y Lo-Fi',
        subtitle: 'Ritmos suaves, chillhop y bases relajadas',
      },
      'sleep-rain': {
        title: 'Sueño y lluvia',
        subtitle: 'Ruido marrón y rosa, lluvia y calma',
      },
      'jazz-lounge': {
        title: 'Jazz y Lounge',
        subtitle: 'Puro jazz suizo, FIP y soul',
      },
      'classical-piano': {
        title: 'Clásica y piano',
        subtitle: 'Cuerdas FLAC, WQXR y neoclásica',
      },
      'travel-flight': {
        title: 'Viajes y vuelos',
        subtitle: 'Cabina sin conexión, arroyo y concentración',
      },
      'indie-rock': {
        title: 'Indie y Rock',
        subtitle: 'Radio Paradise FLAC, KEXP y FIP',
      },
      'electronic-synth': {
        title: 'Electrónica y Synth',
        subtitle: 'FIP Electro, Nightride y NTS',
      },
      'world-pop': {
        title: 'Mundo, Soul y Pop',
        subtitle: 'Ritmos globales, FIP, dublab y Swiss Pop',
      },
      'local-radio': {
        title: 'Radio local',
        subtitle: 'Emisoras populares en tu país',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latina y baile',
      'Roots, Soul & Rhythm': 'Raíces, Soul y ritmo',
      'Rock, Metal & Folk': 'Rock, Metal y Folk',
      'Electronic & Club': 'Electrónica y club',
      'Classical, Stage & Vocal': 'Clásica, escena y vocal',
      'Decades & Global': 'Décadas y mundo',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Tango argentino, milonga y emisoras de bandoneón',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano y percusión tropical',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova carioca, samba jazz y MPB',
      },
      latin: {
        title: 'Latina y Bachata',
        subtitle: 'Bachata, merengue, cumbia y ritmos latinos',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Guitarra española, cante jondo y sevillanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton y club latino',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Blues del Delta, Chicago, eléctrico y acústico',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Motown clásico, neo-soul y deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk de los 70, boogie y grooves clásicos',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'R&B contemporáneo, voces suaves y R&B de los 90',
      },
      reggae: {
        title: 'Reggae y Dub',
        subtitle: 'Roots reggae, dub y sound system jamaicano',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, bases underground y clásicos del rap',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife y ritmos africanos',
      },
      'classic-rock': {
        title: 'Rock clásico',
        subtitle: 'Rock de álbum de los 60 a los 80 e himnos de guitarra',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progresivo, doom y sinfónico',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Punk clásico, post-punk y garage',
      },
      country: {
        title: 'Country y Americana',
        subtitle: 'Outlaw country, bluegrass y Americana',
      },
      folk: {
        title: 'Folk y acústica',
        subtitle: 'Cantautores, música acústica y folk tradicional',
      },
      celtic: {
        title: 'Celta',
        subtitle: 'Música tradicional irlandesa, escocesa y bretona',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house y club clásico',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal y techno underground de Detroit y Berlín',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progresivo y uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle y breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone y atmósferas profundas',
      },
      disco: {
        title: 'Disco y Nu-Disco',
        subtitle: 'Disco de los 70, italo disco y Nu-Disco',
      },
      opera: {
        title: 'Ópera',
        subtitle: 'Arias, bel canto y repertorio vocal sinfónico',
      },
      baroque: {
        title: 'Barroca',
        subtitle: 'Bach, Vivaldi, clavecín y música antigua',
      },
      soundtracks: {
        title: 'Bandas sonoras y videojuegos',
        subtitle: 'Música de cine, anime y videojuegos',
      },
      chanson: {
        title: 'Chanson y cabaret',
        subtitle: 'Chanson francesa, café acústico y cabaret',
      },
      gospel: {
        title: 'Góspel y coros',
        subtitle: 'Coros góspel, espirituales y música sacra vocal',
      },
      '60s': {
        title: 'Clásicos de los 60',
        subtitle: 'Rock & roll de los sesenta, beat y Motown',
      },
      '70s': {
        title: 'Clásicos de los 70',
        subtitle: 'Rock, soul, disco y éxitos suaves de los setenta',
      },
      '80s': {
        title: 'Éxitos de los 80 y Wave',
        subtitle: 'Synth-pop de los ochenta, new wave y retro',
      },
      '90s': {
        title: 'Recuerdos de los 90',
        subtitle: 'Grunge de los noventa, eurodance y R&B',
      },
      kpop: {
        title: 'K-Pop y J-Pop',
        subtitle: 'Pop coreano, city pop japonés y J-Rock',
      },
      bollywood: {
        title: 'Bollywood e India',
        subtitle: 'Música de cine hindi, sitar clásico y ghazals',
      },
      arabic: {
        title: 'Árabe y oriental',
        subtitle: 'Tarab, laúd, raï y melodías de Oriente Medio',
      },
      greek: {
        title: 'Griega y mediterránea',
        subtitle: 'Laiko, rebético y sonidos del mar Egeo',
      },
      meditation: {
        title: 'Meditación y yoga',
        subtitle: 'Atención plena, cuencos tibetanos y paisajes zen',
      },
      'flac-lossless': {
        title: 'FLAC sin pérdida',
        subtitle: 'Emisoras audiófilas FLAC de 16/24 bits sin anuncios',
      },
      'generative-music': {
        title: 'Música generativa 0-MB',
        subtitle: 'Pads procedurales sin conexión, Rhodes y cuencos',
      },
      balkan: {
        title: 'Balcánica y folk del este',
        subtitle: 'Metales balcánicos, raíces rumanas y folk de Europa del Este',
      },
      synthwave: {
        title: 'Synthwave y Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth y neón retro',
      },
      'deep-focus': {
        title: 'Enfoque profundo y programación',
        subtitle: 'Binaural de 40 Hz, drones espaciales y concentración',
      },
      'cafe-bistro': {
        title: 'Café y Bistro',
        subtitle: 'Murmullo cálido de cafetería, vinilo y lounge acústico',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Deriva ambiental generativa (Música 0-MB)',
        description:
          'Pads pentatónicos asíncronos infinitos y reverberación cálida — sin repetición y 100% libre de derechos.',
      },
      'gen-lofi-rhodes': {
        name: 'Lo-Fi Rhodes generativo (Música 0-MB)',
        description:
          'Acordes de jazz algorítmicos en piano eléctrico FM, percusión suave y textura de vinilo — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Lecho armónico espacial (Música 0-MB)',
        description:
          'Drone subgrave minimalista y destellos armónicos cristalinos para programación y enfoque profundo.',
      },
      'gen-singing-bowls': {
        name: 'Cuencos tibetanos (Música 0-MB)',
        description:
          'Armónicos acústicos de bronce y campanas meditativas para spa, yoga y descanso nocturno.',
      },
      'brown-noise': {
        name: 'Ruido marrón (Escudo de sueño para dormitorio)',
        description:
          'Ruido profundo y cálido de baja frecuencia diseñado para enmascarar sonidos de habitaciones y pasillos.',
      },
      'soft-rain': {
        name: 'Lluvia suave',
        description:
          'Textura delicada de lluvia filtrada con sutiles variaciones naturales para descansar y leer.',
      },
      'ocean-waves': {
        name: 'Olas del océano',
        description:
          'Oleaje costero lento y rítmico sintetizado en tiempo real para una relajación profunda.',
      },
      'warm-fireplace': {
        name: 'Chimenea cálida',
        description:
          'Murmullo acogedor del fuego con suaves chasquidos aleatorios para un ambiente nocturno.',
      },
      'binaural-40hz': {
        name: 'Enfoque binaural de 40 Hz',
        description:
          'Sutil portadora binaural en banda gamma sobre aire suave para sesiones de trabajo profundo.',
      },
      'pink-noise': {
        name: 'Ruido rosa (Equilibrio para hotel y sueño ligero)',
        description:
          'Ruido 1/f equilibrado con filtro cálido paso bajo diseñado para habitaciones de hotel y sueño ligero.',
      },
      'cabin-flight': {
        name: 'Cabina de avión (Enfoque y sueño en vuelo)',
        description:
          'Suave filtro de zumbido de cabina en baja frecuencia que atenúa voces, avisos y turbulencias.',
      },
      'mountain-creek': {
        name: 'Arroyo alpino y brisa (Cabaña y glamping)',
        description:
          'Flujo de agua alpina con filtro paso banda modulado y suave brisa de montaña para cabañas y glamping.',
      },
      'rain-on-tent': {
        name: 'Lluvia sobre tienda / tejado de cabaña',
        description:
          'Gotas resonantes sobre lona tensa y techo de madera para glamping, cabañas y descanso profundo.',
      },
      'night-train': {
        name: 'Tren nocturno / coche cama',
        description:
          'Suave rumor de bogies y cadencia rítmica sobre raíles para trenes nocturnos y concentración.',
      },
      'distant-thunder': {
        name: 'Tormenta lejana',
        description:
          'Lluvia nocturna constante acompañada de truenos cálidos y graves a lo lejos en el valle.',
      },
      'cozy-bistro': {
        name: 'Murmullo de café / bistro acogedor',
        description:
          'Conversación cálida e ininteligible de cafetería con suaves tintineos — ideal sobre radio en vivo.',
      },
      'summer-crickets': {
        name: 'Grillos en noche de verano',
        description: 'Grillos estéreo suaves de verano sobre una cálida brisa nocturna alpina.',
      },
      'vinyl-crackle': {
        name: 'Crujido cálido de vinilo',
        description:
          'Sutil textura analógica de tocadiscos y calidez de cinta — diseñada para mezclar con jazz o clásica.',
      },
      'white-noise': {
        name: 'Ruido blanco (Máscara de espectro completo)',
        description:
          'Ruido limpio de enmascaramiento suavizado por encima de 10 kHz para descanso y alivio auditivo.',
      },
      'green-noise': {
        name: 'Ruido verde (Banda media natural)',
        description:
          'Ruido centrado en 500 Hz afinado para enfoque, lectura y sueño tranquilo.',
      },
      'binaural-4hz-sleep': {
        name: 'Ondas Theta de 4 Hz para dormir',
        description:
          'Suave arrastre binaural delta/theta de 4 Hz sobre aire marrón cálido para un sueño reparador.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Elegir país para la radio local',
    modalTitle: 'País de radio local',
    modalSubtitle: 'Detectado automáticamente por tu ubicación o elige cualquier país manualmente',
    closeAria: 'Cerrar selector de país',
    autoDetect: 'Detectar mi ubicación automáticamente',
    autoDetectWithCountry: 'Detectar mi ubicación automáticamente · {flag} {country}',
    searchPlaceholder: 'Buscar países — España, México, Alemania, Japón...',
    searchAria: 'Buscar países',
    clearFilterAria: 'Borrar filtro de país',
    regionsAria: 'Regiones',
    allRegions: 'Todas',
    regions: {
      Europe: 'Europa',
      Americas: 'América',
      'Asia & Pacific': 'Asia y Pacífico',
      'Middle East & Africa': 'Oriente Medio y África',
    },
    noCountryMatchesPrefix: 'Ningún país coincide con',
    noCountryMatchesHint:
      'Prueba a buscar por el nombre completo del país o por su código de 2 letras (p. ej. ES, MX, DE).',
  },
  likedDrawer: {
    title: 'Canciones favoritas',
    savedLocally: '{count} {trackWord} en almacenamiento local',
    closeAria: 'Cerrar panel de canciones favoritas',
    searchPlaceholder: 'Buscar canciones favoritas...',
    exportLabel: 'Exportar:',
    emptyTitle: 'Aún no tienes canciones favoritas',
    noMatchesTitle: 'No hay canciones que coincidan',
    emptyHint: 'Toca el botón del corazón en el reproductor para guardar canciones mientras escuchas.',
    removeSongAria: 'Quitar {title}',
    stopPreview: 'Detener vista previa',
    preview30s: 'Vista previa de 30 s',
    tabLiked: 'Canciones favoritas',
    tabRecent: 'Escuchadas recientemente',
    recentSubtitle: '{count} {trackWord} en el diario local',
    recentSearchPlaceholder: 'Buscar en escuchadas recientemente...',
    recentEmptyTitle: 'Aún no hay canciones recientes',
    recentEmptyHint: 'Las canciones de radio en vivo aparecen aquí automáticamente para que puedas guardarlas.',
    clearHistory: 'Borrar historial',
    confirmClear: 'Confirmar borrado',
    cancelClear: 'Cancelar',
    likeSongAria: 'Guardar {title} en favoritas',
    unlikeSongAria: 'Quitar {title} de favoritas',
    justNow: 'Ahora mismo',
    minutesAgo: 'hace {minutes}m',
    hoursAgo: 'hace {hours}h',
    exportCsvAria: 'Descargar CSV',
    exportM3u8Aria: 'Descargar lista M3U8',
    openInLabel: 'Abrir en...',
    openInTrackAria: 'Abrir {title} en servicios de streaming',
    openOnPlatformAria: 'Abrir {title} en {platform}',
  },
  shareModal: {
    dialogAria: 'Compartir lo que está sonando',
    title: 'Compartir tarjeta de reproducción',
    closeAria: 'Cerrar ventana para compartir',
    copyPng: 'Copiar PNG',
    pngCopied: 'PNG copiado',
    textCopied: 'Texto copiado',
    downloadPng: 'Descargar PNG',
    shareDirectlyVia: 'Compartir directamente mediante',
  },
  installModal: {
    triggerNative: 'Instalar PWA web / móvil en 1 clic',
    triggerFallback: 'Instalar PWA (iOS · Android · macOS)',
    dialogAria: 'Instalar la app EZ2Listen',
    title: 'Instalar la app EZ2Listen',
    subtitle: 'PWA gratuita · Funciona sin conexión en vuelos',
    closeAria: 'Cerrar ventana de instalación',
    description:
      'Añade EZ2Listen a tu pantalla de inicio o escritorio para abrirlo al instante a pantalla completa, con controles de reproducción en la pantalla de bloqueo y paisajes sonoros 100 % sin conexión en modo avión.',
    installedBanner: '¡EZ2Listen se ha instalado! Ya puedes abrirlo desde tu pantalla de inicio.',
    oneTapTitle: 'Instalación directa en 1 toque disponible',
    oneTapDesc:
      'Compatible con Chrome, Edge, Brave y Android. Se instala de forma limpia sin pasar por tiendas de apps.',
    openingPrompt: 'Abriendo aviso de instalación...',
    installNow: 'Instalar app ahora',
    iosTitle: 'iPhone y iPad (Safari — 2 pasos rápidos)',
    iosStep1Prefix: 'Toca el botón',
    iosStep1Share: 'Compartir',
    iosStep1Suffix: 'en la barra de herramientas de Safari.',
    iosStep2Prefix: 'Desplázate y toca',
    iosStep2AddToHome: 'Añadir a la pantalla de inicio',
    iosStep2Middle: ', luego toca',
    iosStep2Add: 'Añadir',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge y Brave',
    otherBrowsersDescPrefix: 'Abre el menú del navegador (',
    otherBrowsersDescMiddle1: 'o el icono de la barra de direcciones) y selecciona',
    otherBrowsersInstallApp: 'Instalar aplicación',
    otherBrowsersDescOr: 'o',
    otherBrowsersAddToHome: 'Añadir a la pantalla de inicio',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 paisajes sonoros sin conexión incluidos',
    windowsStudioLink: 'Estudio nativo para Windows 11 (.exe)',
  },
  accountModal: {
    dialogAria: 'Cuenta y sincronización con Google Drive',
    title: 'Sincronización personal',
    subtitle: 'Datos de app en Google Drive · Sin base de datos en servidor',
    closeAria: 'Cerrar ventana de cuenta',
    dismissAuthNoticeAria: 'Ocultar aviso de autenticación',
    favoriteStationsLabel: 'Emisoras favoritas',
    likedSongsLabel: 'Canciones favoritas',
    checkingSession: 'Comprobando sesión de Google...',
    statusSyncing: 'Sincronizando',
    statusOffline: 'Sin conexión',
    statusError: 'Error',
    statusSynced: 'Sincronizado',
    statusSyncedAt: 'Sincronizado {time}',
    syncNow: 'Sincronizar ahora',
    signOut: 'Cerrar sesión',
    signingOut: 'Cerrando sesión...',
    signedOutHeading: 'Sincroniza tus favoritos gratis en todos tus dispositivos',
    signedOutBodyPrefix:
      'Tus emisoras fijadas, canciones favoritas y ajustes del ecualizador se guardan en la carpeta privada',
    signedOutBodySuffix:
      ', dentro de tu Google Drive personal. EZ2Listen no puede ver ningún otro archivo de Drive y no almacena datos de usuario en sus servidores.',
    continueWithGoogle: 'Continuar con Google',
    notConfiguredBanner:
      'El inicio de sesión con Google aún no está configurado en este servidor. Tus favoritos se guardan localmente en este navegador y puedes transferirlos en cualquier momento mediante la copia de seguridad JSON de abajo.',
    localBackupTitle: 'Archivo de copia de seguridad local',
    exportBackup: 'Exportar copia (.json)',
    importBackup: 'Importar copia (.json)',
    importBackupInputAria: 'Importar archivo JSON de copia de seguridad',
    backupMergedOk: 'Copia de seguridad combinada correctamente con tus emisoras y canciones favoritas.',
    backupImportFallbackError: 'No se pudo importar el archivo de copia de seguridad.',
    backupReadError: 'No se pudo leer el archivo seleccionado.',
    authErrors: {
      not_configured:
        'El inicio de sesión con Google aún no está configurado en este servidor. Puedes seguir usando favoritos locales y copias JSON.',
      cancelled: 'Se canceló el inicio de sesión con Google.',
      invalid_state: 'La verificación de inicio de sesión ha caducado. Vuelve a intentarlo.',
      oauth_failed: 'No se pudo completar el inicio de sesión con Google. Inténtalo de nuevo.',
      default: 'Error al iniciar sesión con Google. Inténtalo de nuevo.',
    },
    syncErrors: {
      sessionExpired: 'Tu sesión de Google ha caducado. Inicia sesión de nuevo.',
      unableToSync:
        'No se puede sincronizar con Google Drive ahora mismo. Los cambios locales siguen a salvo.',
      cloudSaveFailed: 'Error al guardar en la nube. Se volverá a intentar automáticamente.',
      invalidJson: 'El archivo seleccionado no es un JSON válido.',
      invalidFormat: 'El archivo no coincide con el formato de copia de seguridad de EZ2Listen.',
      importedLocalUploadFailed: 'Importado localmente, pero falló la subida a Google Drive.',
    },
  },
  footer: {
    sectionAria: 'Acerca de EZ2Listen y EZ2Stay',
    builtAndSponsoredBy: 'Creado y patrocinado por',
    ez2stayTagline:
      '— plataforma gratuita de alojamientos y huéspedes para hostales, apartamentos, cabañas, hoteles, glamping y estancias en todo el mundo.',
    hostCta:
      '¿Gestionas un alojamiento? Ofrece audio gratis sin anuncios y una guía digital inteligente a tus huéspedes →',
    openSourceLabel: 'Código abierto (Apache-2.0)',
    socialHeadingAria: 'Canales oficiales de EZ2Listen',
    analyticsPreferences: 'Preferencias de análisis',
    footerNavAria: 'Navegación del pie de página',
    navRadio: 'Radio',
    navInstall: 'Instalar',
    navPrivacy: 'Privacidad y legal',
  },
  downloadPage: {
    heroBadge: 'PWA PARA iOS · ANDROID · macOS Y ESTUDIO NATIVO WINDOWS 11',
    heroTitle: 'Escucha en todas partes — Gratis y de código abierto',
    heroDescPart1:
      'Instala EZ2Listen en 1 clic en iOS, Android o macOS para disfrutar de paisajes sonoros de viaje sin conexión en modo avión y controles en la pantalla de bloqueo — o ejecuta',
    heroDescPart2: 'en Windows 11 con',
    heroDescPart3:
      'StreamProxy local, ecualizador universal de 10 bandas, DVR en directo de 5 minutos y grabación pre-roll de 30 segundos.',
    downloadWinCta: 'Descargar EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Abrir radio web',
    platformsAria: 'Plataformas móviles y PWA web',
    iosBadge: 'iOS y iPadOS',
    iosTitle: 'PWA para iPhone y iPad',
    iosDescPrefix: 'Abre',
    iosDescInSafari: 'en Safari, toca',
    iosDescShare: 'Compartir',
    iosDescAddToHome: 'Añadir a la pantalla de inicio',
    iosDescSuffix:
      '. Incluye modo independiente a pantalla completa, controles MediaSession en la pantalla de bloqueo y 8 paisajes sonoros sin conexión para modo avión.',
    androidBadge: 'Android en 1 toque',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Instálalo en un solo toque con',
    androidDescInstallApp: 'Instalar aplicación',
    androidDescSuffix:
      '— sin necesidad de cuenta de Play Store. Mantiene los paisajes sonoros procedurales para dormir y volar en caché local para vuelos sin datos.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'App web para macOS y escritorio',
    desktopWebDesc:
      'Ejecútalo directamente en cualquier navegador moderno o instálalo como ventana PWA acoplable en macOS (Safari, Chrome, Arc, Brave, Edge) con transmisión FLAC sin pérdida y ecualizador de 10 bandas.',
    packagesHeading: 'Estudio nativo para Windows 11 v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Sin cuentas en la nube. Todos los ajustes, canciones favoritas, transmisiones personalizadas y grabaciones DVR permanecen 100 % locales en tu PC.',
    verifySha256: 'Verificar SHA256SUMS.txt',
    installerTitle: 'Instalador de Windows (NSIS Setup)',
    installerBadge: 'Recomendado',
    installerDesc:
      'Instalador estándar para Windows 11 x64 con acceso directo en el menú Inicio, integración en la bandeja del sistema e inicio opcional con sesión.',
    installerCta: 'Descargar instalador (.exe)',
    portableTitle: 'Ejecutable portátil',
    portableBadge: 'Sin instalación',
    portableDesc:
      'Un único ejecutable autónomo que se abre directamente desde cualquier carpeta o unidad USB sin modificar archivos del sistema.',
    portableCta: 'Descargar portátil (.exe)',
    ossAria: 'Auditabilidad de código abierto',
    ossBadge: 'APACHE-2.0 · CERO TELEMETRÍA',
    ossTitle: '100 % código abierto en GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'No confíes en binarios de escritorio de caja negra. Cada línea de la PWA web, los proveedores principales sin anuncios, los paisajes sonoros procedurales de Web Audio y el estudio de Electron para Windows 11 es pública, auditable y compilada en flujos reproducibles de GitHub Actions con sumas de verificación publicadas en',
    ossDescSuffix: 'para comprobación criptográfica.',
    ossCta: 'Inspeccionar código en GitHub',
    featuresAria: 'Funciones del estudio para Windows 11',
    features: {
      micaUi: {
        title: 'Interfaz Mica de Windows 11 y minirreproductor',
        description:
          'Estética nativa de escritorio translúcido sin bordes con tinte dinámico de portada, minirreproductor flotante siempre visible y arranque instantáneo.',
        badge: 'Nativo Win11',
      },
      streamProxy: {
        title: 'StreamProxy local 127.0.0.1',
        description:
          'Las transmisiones pasan por un proxy loopback estrictamente local en tu equipo, habilitando DSP de Web Audio sin CORS y demultiplexación exacta de metadatos ICY.',
        badge: 'Solo loopback',
      },
      hiResFlac: {
        title: 'FLAC alta resolución y directorio mundial sin anuncios',
        description:
          'Transmisiones FLAC sin pérdida y AAC de Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, además de Radio Browser y URL personalizadas.',
        badge: 'FLAC sin pérdida',
      },
      parametricEq: {
        title: 'Ecualizador paramétrico universal de 10 bandas',
        description:
          'Ecualizador completo BiquadFilter de 32 Hz a 16 kHz con preajustes de estudio y sonoridad inteligente compatible con cualquier transmisión, incluidos Icecast y HLS.',
        badge: 'DSP 10 bandas',
      },
      liveDvr: {
        title: 'Rebobinado DVR en directo de 5 minutos',
        description:
          'El búfer circular local continuo te permite retroceder hasta 5 minutos en cualquier emisora en directo sin perderte nada.',
        badge: 'Búfer 300 s',
      },
      clipRecorder: {
        title: 'Grabador de clips pre-roll de 30 segundos',
        description:
          '¿Suena una gran canción? Pulsa Grabar y EZ2Listen guarda los 30 segundos anteriores del búfer DVR directamente en Music/EZ2Listen Recordings.',
        badge: 'Pre-roll 30 s',
      },
      systemTray: {
        title: 'Bandeja del sistema y atajos globales Ctrl+Alt+L',
        description:
          'Minimiza a la bandeja para escuchar todo el día. Pulsa Ctrl+Alt+L desde cualquier juego o app para guardar la canción actual con una notificación discreta de Windows.',
        badge: 'Atajos globales',
      },
      obsExport: {
        title: 'Exportación now-playing.txt para OBS Studio',
        description:
          'Escribe automáticamente la canción y el artista activos en un archivo local now-playing.txt para superposiciones de Twitch, YouTube y Discord.',
        badge: 'Listo para creadores',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Nota: Esta traducción al español se ofrece únicamente por comodidad informativa. En caso de cualquier discrepancia o interpretación legal, prevalece la versión original en inglés de la Política de privacidad e información del operador.',
    badge: 'ARQUITECTURA CENTRADA EN LA PRIVACIDAD',
    heading: 'Política de privacidad e información del operador',
    storageHeading: 'Almacenamiento local primero y sincronización opcional con Google Drive',
    storageP1Part1:
      'EZ2Listen no requiere cuenta de usuario y funciona sin rastreadores publicitarios de terceros. De forma predeterminada, tus canciones favoritas, emisoras fijadas, nivel de volumen y preferencias del ecualizador se almacenan exclusivamente en el',
    storageP1Part2:
      'de tu navegador (o localmente en disco en la aplicación de escritorio para Windows 11).',
    storageP2Part1:
      'Si decides iniciar sesión opcionalmente con Google para sincronizar tus favoritos entre dispositivos, EZ2Listen solicita únicamente tu perfil básico (',
    storageP2Part2: ') y la carpeta oculta y privada de aplicaciones de Google Drive (',
    storageP2Part3: ') para almacenar un único archivo',
    storageP2Part4:
      'dentro de tu propio Google Drive. EZ2Listen no puede acceder a ningún otro archivo de tu Google Drive, no almacena perfiles ni favoritos de usuarios en ninguna base de datos de servidor y mantiene tu sesión OAuth en una cookie cifrada',
    storageP2Part5: 'segura.',
    storageP3:
      'Cuando reproduces una emisora de radio de terceros, tu navegador se conecta directamente al servidor HTTPS oficial de dicha emisora. Los paisajes sonoros procedurales para viajar y dormir (Ruido marrón, Ruido rosa, Cabina de avión, Arroyo alpino y brisa, Lluvia suave, Olas del océano, Chimenea cálida, Enfoque binaural de 40 Hz) se sintetizan 100 % localmente en tu navegador mediante Web Audio API sin solicitudes de red externas.',
    hospitalityHeading: 'Alojamientos turísticos e integración en guías de ez2stay.com',
    hospitalityP1Part1: 'La ruta del reproductor',
    hospitalityP1Part2:
      'puede integrarse en guías digitales para huéspedes de alojamientos turísticos, incluidos los establecimientos que utilizan',
    hospitalityP1Part3:
      '. La plataforma principal es gratuita sin necesidad de tarjeta de crédito y los reproductores integrados nunca reproducen audio automáticamente sin un clic explícito del huésped. No se comparte ningún dato personal de los huéspedes entre una guía integrada y EZ2Listen.',
    streamsHeading: 'Transmisiones públicas de terceros y aviso',
    streamsP1Part1:
      'EZ2Listen actúa únicamente como reproductor técnico e índice: los navegadores se conectan directamente a las transmisiones públicas oficiales de origen, sin realojamiento ni proxy de audio en nuestros servidores. Las integraciones comerciales para recepciones (',
    streamsP1Part2:
      ') reproducen únicamente paisajes sonoros procedurales generados en el navegador. Cualquier titular de derechos u operador de emisora que desee retirar un enlace de directorio público indexado puede escribir a',
    streamsP1Part3: '.',
    operatorHeading: 'Identificación legal del operador',
    legalEntityLabel: 'Entidad legal',
    taxIdLabel: 'NIF / CIF (CUI)',
    tradeRegisterLabel: 'Registro Mercantil (Reg. Com.)',
    contactEmailLabel: 'Correo de contacto',
    analyticsHeading: 'Analítica opcional centrada en la privacidad (Google Consent Mode v2)',
    analyticsP1:
      'EZ2Listen funciona sin rastreadores publicitarios, sin personalización de anuncios y sin registro de direcciones IP ni transmisiones de audio. Si se configura la medición GA4 en este entorno, el almacenamiento analítico permanece denegado por defecto hasta que otorgues tu consentimiento explícito.',
    analyticsP2:
      'Cuando aceptas la medición, solo se recopilan señales agregadas anónimas (como reproducciones de emisoras o paisajes sonoros, avisos de instalación PWA y enlaces salientes) con anonimización de IP activada y Google Signals desactivado. Puedes revocar o cambiar tu elección en cualquier momento.',
    analyticsManageCta: 'Gestionar preferencias de análisis',
  },
  consent: {
    bannerAria: 'Preferencias de privacidad y analítica',
    title: 'Analítica sin publicidad',
    description:
      'EZ2Listen funciona sin anuncios ni rastreo publicitario. ¿Nos permites medir métricas agregadas anónimas para mejorar la radio y los sonidos para dormir?',
    accept: 'Permitir analítica',
    decline: 'Mantener denegado',
    privacyLinkLabel: 'Política de privacidad',
    closeAria: 'Cerrar preferencias de análisis',
    statusGranted: 'Elección actual: Analítica anónima permitida',
    statusDenied: 'Elección actual: Analítica desactivada',
  },
  aeo: {
    homeSectionAria: 'Acerca de EZ2Listen y preguntas frecuentes',
    homeBadge: 'GUÍA Y PREGUNTAS FRECUENTES',
    homeTitle: '¿Qué es EZ2Listen?',
    homeSummary:
      'EZ2Listen es un reproductor de radio mundial gratuito, sin anuncios y de código abierto (Apache-2.0) con paisajes sonoros sin conexión para dormir, operado por ECHIPA DE TOCILARI S.R.L. y patrocinado por EZ2Stay. Escucha emisoras FLAC sin pérdida o sintetiza localmente 8 paisajes sonoros procedurales de 0 MB en iOS, Android, macOS y Windows 11.',
    homeFaqs: {
      q1: {
        question: '¿Es EZ2Listen realmente 100 % gratuito y sin anuncios?',
        answer:
          'Sí. EZ2Listen es completamente gratuito, sin tarjeta de crédito, sin suscripciones y sin anuncios de audio ni banners añadidos. Es código abierto bajo licencia Apache-2.0 y está patrocinado por EZ2Stay.',
      },
      q2: {
        question: '¿Cómo funcionan los paisajes sonoros de 0 MB sin conexión en modo avión?',
        answer:
          'Los 8 paisajes sonoros para viajar y dormir — Ruido marrón, Ruido rosa, Cabina de avión, Arroyo alpino y brisa, Lluvia suave, Olas del océano, Chimenea cálida y Enfoque binaural de 40 Hz — se sintetizan en tiempo real en tu dispositivo mediante Web Audio API, sin descargas de archivos y funcionando sin internet en modo avión.',
      },
      q3: {
        question: '¿Qué emisoras de radio FLAC sin pérdida y sin anuncios incluye?',
        answer:
          'EZ2Listen reúne transmisiones públicas FLAC sin pérdida y sin anuncios como Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS y Nightride, junto con emisoras locales por país.',
      },
      q4: {
        question: '¿Puedo instalar EZ2Listen en iPhone, iPad, Android o macOS sin tienda de apps?',
        answer:
          'Sí. EZ2Listen es una Aplicación Web Progresiva (PWA) instalable. En iPhone o iPad, abre ez2listen.com en Safari y toca Compartir y Añadir a la pantalla de inicio. En Android, Chrome, Edge o macOS, pulsa Instalar aplicación para disfrutar de pantalla completa y controles en la pantalla de bloqueo.',
      },
      q5: {
        question: '¿Incluye EZ2Listen temporizador de sueño y ecualizador?',
        answer:
          'Sí. Dispone de un ecualizador paramétrico de 10 bandas (32 Hz a 16 kHz) con 10 preajustes de estudio y un temporizador de sueño (de 15 a 90 minutos) que atenúa suavemente el volumen antes de detener la reproducción.',
      },
      q6: {
        question: '¿Pueden los hostales, hoteles y apartamentos integrar EZ2Listen para sus huéspedes?',
        answer:
          'Sí. Los alojamientos pueden integrar el reproductor /embed en sus guías digitales para huéspedes, incluido el modo 100 % libre de derechos para recepciones (preset=lobby-safe) con paisajes sonoros procedurales y sin reproducción automática.',
      },
    },
    downloadSectionAria: 'Preguntas frecuentes de instalación y Windows 11 Studio',
    downloadBadge: 'GUÍA DE INSTALACIÓN Y FAQ',
    downloadTitle: 'Elegir entre la PWA web y el estudio nativo de Windows 11',
    downloadSummary:
      'Usa la PWA en 1 clic en iOS, Android, macOS y Linux para escuchar al instante con paisajes sonoros sin conexión en modo avión, o instala EZ2Listen.exe en Windows 11 para disfrutar de StreamProxy local 127.0.0.1, rebobinado Live DVR de 5 minutos y exportación a OBS Studio.',
    downloadFaqs: {
      q1: {
        question: '¿Qué funciones adicionales incluye Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'Windows 11 Native Studio añade interfaz translúcida Mica, minirreproductor flotante siempre visible, proxy loopback local 127.0.0.1 para ecualizador de 10 bandas sin CORS en cualquier flujo, rebobinado DVR en directo de 5 minutos, grabación pre-roll de 30 segundos, atajos globales Ctrl+Alt+L y exportación now-playing.txt para OBS.',
      },
      q2: {
        question: '¿Cómo puedo verificar que EZ2Listen.exe es seguro y auténtico?',
        answer:
          'Tanto el instalador NSIS como el ejecutable portátil para Windows 11 se compilan de forma transparente mediante flujos reproducibles de GitHub Actions desde el repositorio público Apache-2.0 wilhelm-create/EZ2Listen, con sumas criptográficas SHA256SUMS.txt.',
      },
      q3: {
        question: '¿Necesito cuenta en Play Store o App Store para instalar EZ2Listen en el móvil?',
        answer:
          'No. EZ2Listen se instala directamente desde el navegador como una PWA ligera en iPhone, iPad, Android y macOS, sin fricciones de tiendas ni telemetría.',
      },
    },
  },
  embed: {
    tapToPlay: 'Toca para reproducir',
    playing: 'Reproduciendo',
    zeroAdsBadge: '0 % anuncios',
    lobbySafeBadge: '100 % libre de derechos para recepciones',
    welcomePrefix: 'Te damos la bienvenida, huésped de',
    welcomeSuffix:
      '— Disfruta de audio gratuito y sin anuncios para viajar y dormir durante tu estancia y en cada viaje.',
    unmuteAria: 'Activar sonido',
    muteAria: 'Silenciar',
    pauseAudioAria: 'Pausar audio',
    playAudioAria: 'Reproducir audio',
    presetStationsAria: 'Emisoras preajustadas',
    presets: {
      sleep: {
        label: 'Escudo de sueño para dormitorio',
        description:
          'Ruido marrón procedural, lluvia suave y tonos ambientales para dormir sin interrupciones.',
      },
      chill: {
        label: 'Relax nocturno',
        description: 'Ritmos suaves sin anuncios, downtempo y paisajes sonoros cálidos.',
      },
      jazz: {
        label: 'Jazz para el café de la mañana',
        description: 'Jazz puro sin anuncios de Radio Swiss Jazz y FIP Jazz.',
      },
      classical: {
        label: 'Calma clásica',
        description: 'Música clásica ininterrumpida sin anuncios ni locución.',
      },
      'lobby-safe': {
        label: 'Apto para recepciones (100 % libre de derechos)',
        description:
          'Paisajes sonoros 100 % procedurales de Web Audio seguros para recepciones y espacios comerciales.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Visualizador musical a pantalla completa',
    canvasAria: 'Lienzo animado reactivo a la música',
    liveAudioSync: 'Sincronización de audio en vivo',
    ambientSync: 'Pulso ambiental',
    pausedStatus: 'En pausa',
    enterFullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    hideHud: 'Modo Zen (ocultar controles)',
    showHud: 'Mostrar controles',
    zenHint: 'Mueve el puntero o pulsa H para mostrar los controles',
    closeAria: 'Cerrar visualizador',
    previousStation: 'Emisora anterior',
    nextStation: 'Siguiente emisora',
    modeGroupAria: 'Modo visual del visualizador',
    intensityGroupAria: 'Intensidad de movimiento del visualizador',
    shortcutsHint:
      'F Pantalla completa · M/Shift+M Modo · 1-9,0 Escena · H Zen · Espacio Reproducir/Pausa · Esc Cerrar',
    modes: {
      mix: 'Mezcla automática',
      kaleidoscope: 'Caleidoscopio',
      aurora: 'Aurora',
      prism: 'Prisma',
      nebula: 'Nebulosa',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Ondas',
      vortex: 'Vórtice',
      fireflies: 'Luciérnagas',
      cyberpulse: 'Cyber EQ',
      lightning: 'Tormenta',
      hypercube: 'Hipercubo',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Suave',
      balanced: 'Equilibrado',
      vivid: 'Intenso',
    },
  },
  passportModal: {
    triggerLabel: 'Pasaporte',
    triggerAria: 'Abrir Pasaporte de Escucha',
    dialogAria: 'Pasaporte de Escucha Privado',
    title: 'Pasaporte de Escucha',
    subtitle: 'Guardado 100 % localmente en tu navegador sin rastreo ni telemetría en la nube.',
    privacyBadge: '100 % Local · Cero Rastreo',
    closeAria: 'Cerrar Pasaporte de Escucha',
    adFreeHoursLabel: 'Horas sin Anuncios',
    minutesAndTracksHint: '{minutes} min · {tracks} pistas',
    countriesVisitedLabel: 'Países Visitados',
    noCountriesYet: 'Sintoniza emisoras del mundo para coleccionar países',
    dataSavedLabel: 'Datos Ahorrados',
    zeroMbMinutesHint: '{minutes} min con audio de 0 MB',
    currentStreakLabel: 'Racha Actual',
    streakDaysValue: '{days} días',
    activeDaysHint: '{days} días activos',
    topStationsHeading: 'Emisoras Principales',
    topStationsEmpty: 'Escucha durante un minuto cualquier emisora o paisaje sonoro para estrenar tu pasaporte.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Vista Previa de Tarjeta 1080×1080',
    cardBrandTitle: 'PASAPORTE DE ESCUCHA',
    downloadPng: 'Descargar Tarjeta PNG',
    shareCard: 'Compartir',
    sharedCopied: 'Resumen del pasaporte copiado',
    shareSummaryTemplate:
      'Mi Pasaporte EZ2Listen: {hours}h de radio sin anuncios en {countries} países ({mb} MB ahorrados con paisajes sonoros de 0 MB) — https://ez2listen.com',
    resetStats: 'Restablecer Estadísticas',
    resetConfirmPrompt: '¿Borrar todas las estadísticas locales del pasaporte en este dispositivo?',
    confirmReset: 'Confirmar Borrado',
    cancelReset: 'Cancelar',
  },
  pomodoro: {
    triggerLabel: 'Enfoque',
    triggerAria: 'Abrir Temporizador Pomodoro de Enfoque',
    activePillAria: 'Temporizador Pomodoro activo — toca para abrir controles',
    dialogAria: 'Temporizador de Audio Pomodoro de Enfoque',
    title: 'Temporizador Pomodoro de Enfoque',
    subtitle: 'Intervalos de concentración sin anuncios con ondas binaurales de 40Hz y cuenco tibetano offline.',
    closeAria: 'Cerrar Temporizador Pomodoro',
    phaseFocus: 'Enfoque',
    phaseShortBreak: 'Descanso Corto',
    phaseLongBreak: 'Descanso Largo',
    presetGroupAria: 'Ajustes de intervalo Pomodoro',
    presetClassic: 'Clásico 25/5',
    presetClassicDesc: '25m enfoque · 5m descanso',
    presetDeep: 'Trabajo Profundo 50/10',
    presetDeepDesc: '50m enfoque · 10m descanso',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m enfoque · 3m descanso',
    presetCustom: 'Personalizado',
    presetCustomDesc: 'Define minutos de enfoque y pausa',
    customFocusLabel: 'Enfoque (1–180 min)',
    customBreakLabel: 'Descanso (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Iniciar Enfoque',
    pauseTimer: 'Pausar',
    resumeTimer: 'Reanudar',
    resetTimer: 'Reiniciar',
    skipPhase: 'Saltar Fase',
    cycleProgressTemplate: 'Ciclo {current} de {total}',
    completedCyclesTemplate: '{count} completados',
    automationHeading: 'Automatización de Audio Inteligente',
    autoAmbienceLabel: 'Capa de Enfoque 40Hz + Lluvia',
    autoAmbienceHint: 'Activa 40Hz Binaural + Lluvia Suave al concentrarte y atenúa la capa durante el descanso.',
    chimeLabel: 'Campana de Cuenco Tibetano',
    chimeHint: 'Cálida campana armónica de cuenco tibetano de 2,5 s generada 100 % offline.',
    seoGuideLinkLabel: 'Guía de Radio Pomodoro Focus',
  },
  alarm: {
    triggerLabel: 'Alarma',
    triggerAria: 'Abrir Alarma Despertador Amanecer',
    activePillAria: 'Alarma programada a las {time} — toca para editar',
    dialogAria: 'Alarma de Radio Despertador Amanecer',
    title: 'Alarma Despertador Amanecer',
    subtitle:
      'Subida suave de volumen tipo amanecer con respaldo procedural offline de 0 MB si cae el Wi-Fi por la noche.',
    closeAria: 'Cerrar Alarma Despertador',
    enableLabel: 'Activar Alarma Despertador',
    enableHint:
      'Mantén esta pestaña o la PWA abierta durante la noche para la reproducción programada.',
    timeLabel: 'Hora de Despertar',
    daysLabel: 'Días de Repetición',
    daysHintDaily: 'Todos los días (próxima hora)',
    dayMon: 'L',
    dayTue: 'M',
    dayWed: 'X',
    dayThu: 'J',
    dayFri: 'V',
    daySat: 'S',
    daySun: 'D',
    dayMonAria: 'Lunes',
    dayTueAria: 'Martes',
    dayWedAria: 'Miércoles',
    dayThuAria: 'Jueves',
    dayFriAria: 'Viernes',
    daySatAria: 'Sábado',
    daySunAria: 'Domingo',
    stationLabel: 'Emisora o Paisaje Sonoro',
    stationGroupRadio: 'Radio Matinal sin Anuncios',
    stationGroupSoundscapes: 'Paisajes Sonoros Offline de 0 MB',
    fallbackLabel: 'Respaldo Offline de 0 MB',
    fallbackBadge: 'Respaldo Offline de 0 MB Listo · Seguro en Modo Avión',
    fadeDurationLabel: 'Duración del Fade-In Amanecer',
    fadeMinutesOption: '{minutes}m',
    targetVolumeLabel: 'Volumen Objetivo',
    targetVolumeValue: '{volume}%',
    testFadeButton: 'Probar Fade',
    nextAlarmInHoursMinutes: 'Próxima alarma en {hours}h {minutes}m ({time})',
    nextAlarmInMinutes: 'Próxima alarma en {minutes}m ({time})',
    nextAlarmDisabled: 'La alarma está desactivada',
    snoozedStatusTemplate: 'Pospuesta — sonará de nuevo en {minutes}m',
    ringingBannerAria: 'Alarma Despertador Sonando',
    ringingTitle: 'Buenos Días — Alarma Amanecer',
    ringingStationSubtitle: 'Subiendo suavemente: {station}',
    ringingFallbackActiveBadge: 'Respaldo Offline 0 MB Activo',
    snoozeButtonTemplate: 'Posponer {minutes}m',
    dismissAwakeButton: 'Ya Desperté (Detener)',
  },
  bedside: {
    triggerLabel: 'Mesita',
    triggerAria: 'Abrir Reloj OLED de Mesita de Noche',
    dialogAria: 'Reloj OLED de Mesita de Noche',
    modeBadge: 'Mesita OLED',
    themeGroupAria: 'Temperatura de color OLED',
    themeAmber: 'Ámbar',
    themeRed: 'Rojo Nocturno',
    themeWhite: 'Blanco Tenue',
    cycleThemeButton: 'Tema: {theme}',
    cycleThemeAria: 'Cambiar tema de color OLED (actual: {theme})',
    dimmerLabel: 'Brillo',
    dimmerAria: 'Brillo del reloj OLED',
    dimmerValue: '{percent}%',
    sleepActiveBadge: 'Sueño {remaining}',
    sleepInactiveBadge: 'Sueño Apagado',
    alarmActiveBadge: 'Alarma {time}',
    alarmSnoozedBadge: 'Pospuesta {time}',
    alarmOffBadge: 'Alarma Apagada',
    noStationLabel: 'Toca Reproducir para iniciar el audio nocturno',
    pausedBadge: 'En pausa',
    liveBadge: 'Sonando',
    addSleep15Button: '+15m Sueño',
    addSleep15Aria: 'Añadir 15 minutos al temporizador de sueño',
    playButton: 'Reproducir',
    pauseButton: 'Pausar',
    exitButton: 'Salir',
    exitAria: 'Salir del modo reloj OLED de mesita',
    wakeLockActiveBadge: 'Pantalla Activa',
  },
};
