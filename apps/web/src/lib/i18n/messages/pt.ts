import type { SiteDictionary } from '../types';

export const PT_DICTIONARY: SiteDictionary = {
  meta: {
    siteTitleDefault: 'EZ2Listen — Rádio Mundial Sem Anúncios e Paisagens Sonoras para Dormir',
    siteTitleTemplate: '%s | EZ2Listen',
    siteDescription:
      'Rádio mundial minimalista sem anúncios, estações FLAC sem perdas e paisagens sonoras offline para viagem e sono — gratuito para todos no iOS, Android, macOS e Windows 11.',
    ogTitle: 'EZ2Listen — Rádio Mundial Sem Anúncios e Paisagens Sonoras para Dormir',
    ogDescription:
      'Rádio mundial minimalista sem anúncios, estações FLAC sem perdas e paisagens sonoras 100% offline para viagem e sono — gratuito e open source.',
    twitterTitle: 'EZ2Listen — Rádio Mundial Sem Anúncios e Paisagens Sonoras para Dormir',
    twitterDescription:
      'Rádio mundial minimalista sem anúncios e paisagens sonoras offline para viagem e sono — gratuito e open source.',
    downloadTitle: 'Transferir e Instalar o EZ2Listen — PWA iOS, Android, macOS e Windows 11 Studio',
    downloadDescription:
      'Instale o EZ2Listen num clique como PWA offline no iOS, Android e macOS, ou transfira o Windows 11 Native Studio open source (EZ2Listen.exe) com rádio mundial FLAC, StreamProxy 127.0.0.1, equalizador universal de 10 bandas, Live DVR de 5 min e exportação OBS.',
    privacyTitle: 'Privacidade e Aviso Legal — EZ2Listen',
    privacyDescription:
      'Política de privacidade, detalhes de armazenamento local prioritário, integração em guias EZ2Stay e informações legais do operador para o EZ2Listen.',
    embedTitle: 'Leitor Incorporado EZ2Listen',
    embedDescription: 'Leitor incorporável de rádio sem anúncios e paisagens sonoras procedurais livres de direitos.',
  },
  common: {
    switchToLight: 'Mudar para modo claro',
    switchToDark: 'Mudar para modo escuro',
    backToRadio: 'Voltar à Rádio',
    navPrivacy: 'Privacidade',
    navDownload: 'Transferir',
    languageLabel: 'Idioma',
    selectLanguage: 'Selecionar idioma',
    close: 'Fechar',
    play: 'Reproduzir',
    pause: 'Pausar',
    mute: 'Silenciar',
    unmute: 'Ativar som',
    stationSingular: 'estação',
    stationPlural: 'estações',
    liveStationSingular: 'estação em direto',
    liveStationPlural: 'estações em direto',
    trackSingular: 'faixa',
    trackPlural: 'faixas',
    matchSingular: 'resultado',
    matchPlural: 'resultados',
    activeBadge: 'Ativo',
  },
  player: {
    sleepOff: 'Temporizador: Desligado',
    sleepMinutesTemplate: '{minutes} min',
    sleepTimerAria: 'Temporizador de suspensão',
    searchPlaceholder: 'Pesquisar estações, géneros ou bandas...',
    searchAria: 'Pesquisar estações, géneros ou bandas',
    openEqualizerAria: 'Abrir equalizador de 10 bandas',
    openVisualizerAria: 'Abrir visualizador musical em ecrã inteiro',
    openVisualizerLabel: 'Visuais',
    openLikedSongsAria: 'Abrir músicas favoritas',
    accountSignedInAria: 'Conta: {email}',
    accountSignedInTitle: 'Sincronizado com {email}',
    signInAndSync: 'Iniciar sessão e sincronizar',
    signInShort: 'Entrar',
    installApp: 'Instalar App',
    radioHeading: 'Rádio',
    radioSubtitle: 'Estações mundiais sem anúncios e paisagens sonoras offline — grátis para todos.',
    offlineBadge: 'Modo Offline / Avião — Paisagens Sonoras Procedurais Ativas',
    stayWelcomePrefix: 'Bem-vindo, hóspede de',
    stayWelcomeSuffix: '— Desfrute de áudio gratuito e sem anúncios durante a sua estadia.',
    dismissWelcomeAria: 'Dispensar mensagem de boas-vindas',
    dockAria: 'Controlos do leitor de áudio',
    chooseCategoryPrompt: 'Escolha uma categoria para ouvir',
    connecting: 'A ligar...',
    dockIdleSubtitle: 'Rádio mundial sem anúncios e paisagens sonoras offline para dormir',
    nextStation: 'Estação seguinte',
    saveStationToFavorites: 'Guardar estação nos favoritos',
    removeStationFromFavorites: 'Remover estação dos favoritos',
    likeCurrentTrack: 'Gostar da faixa atual',
    shareCurrentTrack: 'Partilhar faixa atual',
    volumeAria: 'Volume',
    eqTitle: 'Equalizador de 10 bandas',
    eqDspActive: 'DSP de 10 bandas ativo na transmissão atual',
    eqDspSupported: 'Ativo em paisagens sonoras e transmissões CORS',
    eqCloseAria: 'Fechar equalizador',
    eqPresetLabel: 'Predefinição de estúdio',
    eqBandGainAria: 'Ganho de {hz} Hz',
    eqPresets: {
      flat: 'Plano (Referência)',
      'vocal-clarity': 'Clareza Vocal',
      'warm-bass': 'Graves Quentes',
      'late-night': 'Noite Tardia',
      'jazz-club': 'Clube de Jazz',
      'classical-hall': 'Sala Clássica',
      electronic: 'Eletrónica',
      'rock-punch': 'Impacto Rock',
      'podcast-voice': 'Podcast e Voz',
      'audiophile-v': 'Perfil V Audiófilo',
    },
    manualAdSkipReason: 'Salto manual de anúncio',
    commercialBreakReason: 'Intervalo comercial detetado',
    stationGainLabel: 'Ajuste de volume por estação',
    stationGainReset: 'Repor',
    stationGainAria: 'Ajuste de volume por estação em decibéis',
    stationGainNoStation: 'Selecione uma estação para ajustar',
    crossfadeLabel: 'Transição suave de estações',
    crossfadeOff: 'Desligado',
  },
  browser: {
    stationBrowserAria: 'Explorador de estações',
    radioCategoriesAria: 'Categorias de rádio',
    radioCategoriesListAria: 'Categorias de rádio',
    categoriesTablistAria: 'Categorias',
    subtitleFlacLossless: '{brand} · FLAC sem perdas',
    subtitleOfflineSoundscape: 'Paisagem Sonora Offline · 0 MB',
    subtitleZeroTalk: '{brand} · 0% Locução',
    subtitleLiveStream: 'Emissão em Direto',
    yourFavoriteStations: 'As Suas Estações Favoritas',
    savedCount: '{count} guardadas',
    playingNow: 'A reproduzir',
    unpinStationAria: 'Desafixar {name}',
    pinStationAria: 'Fixar {name}',
    removeFromFavoritesTitle: 'Remover dos favoritos',
    saveToFavoritesTitle: 'Guardar nos favoritos',
    unpinStationTitle: 'Desafixar estação',
    pinStationTitle: 'Fixar estação',
    featuredLive: 'Em Direto em Destaque',
    statusLive: 'Direto',
    statusListen: 'Ouvir',
    browseByCategory: 'Explorar por Categoria',
    loadingLocalStations: 'A carregar estações locais...',
    backToCategories: 'Categorias',
    localRadioFallback: 'Rádio Local',
    discoveringLocalStations: 'A descobrir estações populares em {country}...',
    popularStationsSummary: '{count} {stationWord} populares · {source}',
    selectedCountrySource: 'País selecionado',
    yourLocationSource: 'A sua localização',
    discoveringLiveCategory: 'A descobrir estações de {category} em direto...',
    searchResultsTitle: 'Resultados da Pesquisa',
    searchingGlobalDirectory: 'A pesquisar diretório global ({count} encontradas)...',
    searchingIndicator: 'A pesquisar...',
    emptyLocalTitle: 'Nenhuma estação local em direto encontrada para {country}.',
    emptyLocalHint: 'Experimente escolher outro país acima ou explorar outra categoria.',
    emptySearchTitle: 'Nenhuma estação em direto correspondente.',
    emptySearchHint: 'Experimente outro nome de estação, género ou banda, ou volte a todas as categorias.',
    browseGenreLabel: 'Explorar género:',
    bandMatchAria: 'Correspondência de banda: {name}',
    artistMatchGenre: 'Correspondência de artista · {genre}',
    directArtistRadio: 'Rádio direta do artista e estações de {genre}',
    liveSimilarMusic: 'Estações de {genre} em direto com música semelhante',
    browseCategoryButton: 'Explorar {category}',
    stopPreviewAria: 'Parar pré-escuta de {title}',
    previewTrackAria: 'Pré-escutar {title}',
    albumsHeading: 'Álbuns',
    appleMusicLabel: 'Apple Music',
    openAlbumAria: 'Abrir álbum {title}',
    moreGenresButton: 'Mais Géneros',
    moreGenreActivePrefix: 'Mais: {title}',
    moreGenresModalAria: 'Mais géneros musicais',
    moreGenresSubtitle: '{count} géneros musicais globais · diretório de rádio em direto',
    closeGenresAria: 'Fechar géneros',
    searchGenresPlaceholder: 'Pesquisar géneros — Tango, Salsa, Blues, Anos 80...',
    filterGenresAria: 'Filtrar géneros',
    clearGenreFilterAria: 'Limpar filtro de género',
    genreGroupsAria: 'Grupos de géneros',
    allGroups: 'Todos',
    noGenreMatches: 'Sem géneros correspondentes',
    noGenreMatchesHint: 'Pesquise antes estações de rádio e bandas em direto em todo o mundo.',
    searchLiveStationsFor: 'Pesquisar estações e bandas em direto para',
    moreGenresFooterTip:
      'Procura uma estação específica? Utilize a barra de pesquisa superior para descobrir rádio em direto no mundo inteiro.',
  },
  categories: {
    primary: {
      'chill-lofi': {
        title: 'Chill e Lo-Fi',
        subtitle: 'Grooves, chillhop e batidas suaves',
      },
      'sleep-rain': {
        title: 'Sono e Chuva',
        subtitle: 'Ruído castanho e rosa, chuva e calma',
      },
      'jazz-lounge': {
        title: 'Jazz e Lounge',
        subtitle: 'Jazz puro suíço, FIP e soul',
      },
      'classical-piano': {
        title: 'Clássica e Piano',
        subtitle: 'Cordas em FLAC, WQXR e neoclássica',
      },
      'travel-flight': {
        title: 'Viagem e Voo',
        subtitle: 'Máscara de cabine offline, riacho e foco',
      },
      'indie-rock': {
        title: 'Indie e Rock',
        subtitle: 'Radio Paradise FLAC, KEXP e FIP',
      },
      'electronic-synth': {
        title: 'Eletrónica e Synth',
        subtitle: 'FIP Electro, Nightride e NTS',
      },
      'world-pop': {
        title: 'Mundo, Soul e Pop',
        subtitle: 'Ritmos globais, FIP, dublab e Swiss Pop',
      },
      'local-radio': {
        title: 'Rádio Local',
        subtitle: 'Estações populares no seu país',
      },
    },
    moreGroups: {
      'Latin & Dance': 'Latino e Dança',
      'Roots, Soul & Rhythm': 'Raízes, Soul e Ritmo',
      'Rock, Metal & Folk': 'Rock, Metal e Folk',
      'Electronic & Club': 'Eletrónica e Club',
      'Classical, Stage & Vocal': 'Clássica, Palco e Vocal',
      'Decades & Global': 'Décadas e Global',
    },
    moreGenres: {
      tango: {
        title: 'Tango',
        subtitle: 'Estações de tango argentino, milonga e bandoneon',
      },
      salsa: {
        title: 'Salsa',
        subtitle: 'Salsa, son cubano e percussão tropical',
      },
      'bossa-nova': {
        title: 'Bossa Nova',
        subtitle: 'Bossa nova do Rio, samba jazz e MPB',
      },
      latin: {
        title: 'Latino e Bachata',
        subtitle: 'Bachata, merengue, cúmbia e ritmos latinos',
      },
      flamenco: {
        title: 'Flamenco',
        subtitle: 'Guitarra espanhola, cante jondo e sevilhanas',
      },
      reggaeton: {
        title: 'Reggaeton',
        subtitle: 'Urbano, reggaeton e club latino',
      },
      blues: {
        title: 'Blues',
        subtitle: 'Blues do Delta, de Chicago, elétrico e acústico',
      },
      soul: {
        title: 'Soul',
        subtitle: 'Motown clássico, neo-soul e deep soul',
      },
      funk: {
        title: 'Funk',
        subtitle: 'Funk dos anos 70, boogie e grooves raros',
      },
      rnb: {
        title: 'R&B',
        subtitle: 'R&B contemporâneo, vozes suaves e R&B dos anos 90',
      },
      reggae: {
        title: 'Reggae e Dub',
        subtitle: 'Roots reggae, dub e sound system jamaicano',
      },
      'hip-hop': {
        title: 'Hip-Hop',
        subtitle: 'Boom bap, batidas underground e clássicos de rap',
      },
      afrobeat: {
        title: 'Afrobeat',
        subtitle: 'Afrobeats, highlife e ritmos africanos',
      },
      'classic-rock': {
        title: 'Rock Clássico',
        subtitle: 'Rock de álbum dos anos 60–80 e hinos de guitarra',
      },
      metal: {
        title: 'Metal',
        subtitle: 'Heavy metal, progressivo, doom e sinfónico',
      },
      punk: {
        title: 'Punk',
        subtitle: 'Punk clássico, pós-punk e garage',
      },
      country: {
        title: 'Country e Americana',
        subtitle: 'Outlaw country, bluegrass e Americana',
      },
      folk: {
        title: 'Folk e Acústico',
        subtitle: 'Cantautor, acústico e folk tradicional',
      },
      celtic: {
        title: 'Celta',
        subtitle: 'Música tradicional irlandesa, escocesa e bretã',
      },
      house: {
        title: 'House',
        subtitle: 'Deep house, soulful house e club clássico',
      },
      techno: {
        title: 'Techno',
        subtitle: 'Minimal, Detroit e techno underground de Berlim',
      },
      trance: {
        title: 'Trance',
        subtitle: 'Vocal trance, progressivo e uplifting',
      },
      'drum-and-bass': {
        title: 'Drum & Bass',
        subtitle: 'Liquid DnB, jungle e breakbeat',
      },
      ambient: {
        title: 'Ambient',
        subtitle: 'Space ambient, drone e atmosférico profundo',
      },
      disco: {
        title: 'Disco e Nu-Disco',
        subtitle: 'Disco dos anos 70, Italo disco e Nu-Disco',
      },
      opera: {
        title: 'Ópera',
        subtitle: 'Árias, bel canto e vocal sinfónico',
      },
      baroque: {
        title: 'Barroco',
        subtitle: 'Bach, Vivaldi, cravo e música antiga',
      },
      soundtracks: {
        title: 'Bandas Sonoras (Cinema e Jogos)',
        subtitle: 'Música de cinema, anime e videojogos',
      },
      chanson: {
        title: 'Chanson e Cabaré',
        subtitle: 'Chanson francesa, café acústico e cabaré',
      },
      gospel: {
        title: 'Gospel e Coro',
        subtitle: 'Coros gospel, espirituais e música vocal sacra',
      },
      '60s': {
        title: 'Clássicos dos Anos 60',
        subtitle: 'Rock & roll dos anos sessenta, beat e Motown',
      },
      '70s': {
        title: 'Clássicos dos Anos 70',
        subtitle: 'Rock dos anos setenta, soul, disco e sucessos suaves',
      },
      '80s': {
        title: 'Êxitos dos Anos 80 e Wave',
        subtitle: 'Synth-pop dos anos oitenta, new wave e retro',
      },
      '90s': {
        title: 'Nostalgia Anos 90',
        subtitle: 'Grunge dos anos noventa, eurodance e R&B',
      },
      kpop: {
        title: 'K-Pop e J-Pop',
        subtitle: 'Pop coreano, city pop japonês e J-Rock',
      },
      bollywood: {
        title: 'Bollywood e Indiana',
        subtitle: 'Música de cinema hindi, sitar clássico e ghazals',
      },
      arabic: {
        title: 'Árabe e Oriental',
        subtitle: 'Tarab, oud, raï e melodias do Médio Oriente',
      },
      greek: {
        title: 'Grega e Mediterrânica',
        subtitle: 'Laiko, rebetiko e sons das ilhas do Egeu',
      },
      meditation: {
        title: 'Meditação e Yoga',
        subtitle: 'Atenção plena, taças tibetanas e paisagens zen',
      },
      'flac-lossless': {
        title: 'FLAC sem Perdas',
        subtitle: 'Transmissões FLAC audiófilas de 16/24 bits sem anúncios',
      },
      'generative-music': {
        title: 'Música Generativa de 0 MB',
        subtitle: 'Pads procedurais offline infinitos, Rhodes e taças',
      },
      balkan: {
        title: 'Balcânica e Folk de Leste',
        subtitle: 'Metais dos Balcãs, raízes romenas e folk da Europa de Leste',
      },
      synthwave: {
        title: 'Synthwave e Vaporwave',
        subtitle: 'Outrun, chillsynth, darksynth e néon retro',
      },
      'deep-focus': {
        title: 'Foco Profundo e Programação',
        subtitle: 'Binaural 40 Hz, drones espaciais e fluxos de concentração',
      },
      'cafe-bistro': {
        title: 'Café e Bistrô',
        subtitle: 'Murmúrio acolhedor de café, crepitar de vinil e lounge acústico',
      },
    },
    soundscapes: {
      'gen-eno-ambient': {
        name: 'Deriva Ambient Generativa (Música 0 MB)',
        description:
          'Pads pentatónicos assíncronos infinitos e reverberação suave — zero repetição, 100% seguro para átrios.',
      },
      'gen-lofi-rhodes': {
        name: 'Lo-Fi Rhodes Generativo (Música 0 MB)',
        description:
          'Acordes de jazz de piano elétrico FM algorítmico, batidas escovadas suaves e calor de vinil — 100% offline.',
      },
      'gen-deep-space': {
        name: 'Base Harmónica Espaço Profundo (Música 0 MB)',
        description:
          'Drone subgrave minimalista e brilhos harmónicos cristalinos concebidos para programação e foco profundo.',
      },
      'gen-singing-bowls': {
        name: 'Taças Tibetanas (Música 0 MB)',
        description:
          'Harmónicos modais acústicos de taças de bronze e sinos meditativos suaves para spa, yoga e relaxamento noturno.',
      },
      'brown-noise': {
        name: 'Ruído Castanho (Escudo de Sono para Dormitórios)',
        description:
          'Ruído profundo e quente de baixa frequência concebido para mascarar sons ambientes do quarto e corredor.',
      },
      'soft-rain': {
        name: 'Chuva Suave',
        description:
          'Textura suave de chuva filtrada com ligeiras ondulações naturais para descanso e leitura.',
      },
      'ocean-waves': {
        name: 'Ondas do Oceano',
        description: 'Rebentação costeira lenta e rítmica sintetizada em tempo real para relaxamento profundo.',
      },
      'warm-fireplace': {
        name: 'Lareira Acolhedora',
        description: 'Crepitar suave e calor de lareira estocástico para um ambiente noturno acolhedor.',
      },
      'binaural-40hz': {
        name: 'Foco Binaural 40 Hz',
        description:
          'Portadora binaural subtil na banda gama sobre ar suave para sessões de trabalho profundo.',
      },
      'pink-noise': {
        name: 'Ruído Rosa (Equilíbrio para Hotéis e Sono Leve)',
        description:
          'Ruído 1/f equilibrado com filtro passa-baixo suave concebido para quartos de hotel e sono leve.',
      },
      'cabin-flight': {
        name: 'Máscara de Cabine de Avião (Foco e Sono em Voo)',
        description:
          'Filtro suave de zumbido de baixa frequência da cabine que mascara vozes, anúncios e turbulência.',
      },
      'mountain-creek': {
        name: 'Riacho Alpino e Brisa (Cabanas e Glamping)',
        description:
          'Fluxo de água alpina modulado por banda estreita com brisa suave de montanha para cabanas e glamping.',
      },
      'rain-on-tent': {
        name: 'Chuva em Tenda / Telhado de Cabana',
        description:
          'Gotas ressonantes sobre lona tensa e telhado de madeira para glamping, cabanas e descanso profundo.',
      },
      'night-train': {
        name: 'Comboio Noturno / Carruagem-Cama',
        description:
          'Ressonância suave dos rodados e cadência rítmica dos carris para viagens noturnas e concentração tardia.',
      },
      'distant-thunder': {
        name: 'Trovoada Distante',
        description:
          'Chuva noturna constante pontuada por trovões suaves e graves a rolar num vale distante.',
      },
      'cozy-bistro': {
        name: 'Murmúrio de Café / Bistrô Acolhedor',
        description:
          'Conversa quente ininteligível de café com toques subtis de loiça — companhia ideal para trabalho ou sobreposição à rádio.',
      },
      'summer-crickets': {
        name: 'Grilos de Noite de Verão',
        description: 'Grilos suaves em estéreo numa noite de verão sobre uma base de brisa alpina quente.',
      },
      'vinyl-crackle': {
        name: 'Crepitar Quente de Vinil',
        description:
          'Poeira subtil de gira-discos analógico e calor de fita — pensado para sobrepor a rádio de Jazz ou Clássica.',
      },
      'white-noise': {
        name: 'Ruído Branco (Máscara de Espectro Completo)',
        description:
          'Ruído limpo de espectro completo suavizado acima dos 10 kHz para alívio de acufenos e sono de bebés.',
      },
      'green-noise': {
        name: 'Ruído Verde (Banda Média Natural)',
        description:
          'Ruído de banda média centrado nos 500 Hz afinado para foco PHDA, leitura e sono tranquilo.',
      },
      'binaural-4hz-sleep': {
        name: 'Ondas de Sono Teta 4 Hz',
        description:
          'Sincronização binaural suave delta/teta de 4 Hz sobre ar castanho quente para sono profundo restaurador.',
      },
    },
  },
  countryPicker: {
    triggerAria: 'Escolher país para rádio local',
    modalTitle: 'País da Rádio Local',
    modalSubtitle: 'Detetado automaticamente pela sua localização ou escolha qualquer país manualmente',
    closeAria: 'Fechar seletor de país',
    autoDetect: 'Detetar localização automaticamente',
    autoDetectWithCountry: 'Detetar localização automaticamente · {flag} {country}',
    searchPlaceholder: 'Pesquisar países — Portugal, Brasil, Alemanha, Japão...',
    searchAria: 'Pesquisar países',
    clearFilterAria: 'Limpar filtro de país',
    regionsAria: 'Regiões de países',
    allRegions: 'Todos',
    regions: {
      Europe: 'Europa',
      Americas: 'Américas',
      'Asia & Pacific': 'Ásia e Pacífico',
      'Middle East & Africa': 'Médio Oriente e África',
    },
    noCountryMatchesPrefix: 'Nenhum país corresponde a',
    noCountryMatchesHint:
      'Experimente pesquisar pelo nome completo do país ou código de 2 letras (ex.: PT, BR, DE, JP).',
  },
  likedDrawer: {
    title: 'Músicas Favoritas',
    savedLocally: '{count} {trackWord} guardadas localmente',
    closeAria: 'Fechar gaveta de músicas favoritas',
    searchPlaceholder: 'Pesquisar músicas favoritas...',
    exportLabel: 'Exportar:',
    emptyTitle: 'Ainda sem músicas favoritas',
    noMatchesTitle: 'Nenhuma música correspondente',
    emptyHint: 'Toque no ícone de coração na barra do leitor para guardar faixas enquanto ouve.',
    removeSongAria: 'Remover {title}',
    stopPreview: 'Parar Pré-escuta',
    preview30s: 'Pré-escuta 30s',
    tabLiked: 'Músicas Favoritas',
    tabRecent: 'Ouvidas Recentemente',
    recentSubtitle: '{count} {trackWord} no diário local',
    recentSearchPlaceholder: 'Pesquisar ouvidas recentemente...',
    recentEmptyTitle: 'Ainda sem músicas recentes',
    recentEmptyHint: 'As faixas de rádio ao vivo aparecem aqui automaticamente para poder guardar qualquer música.',
    clearHistory: 'Limpar Histórico',
    confirmClear: 'Confirmar Limpeza',
    cancelClear: 'Cancelar',
    likeSongAria: 'Guardar {title} nas favoritas',
    unlikeSongAria: 'Remover {title} das favoritas',
    justNow: 'Agora mesmo',
    minutesAgo: 'há {minutes}m',
    hoursAgo: 'há {hours}h',
    exportCsvAria: 'Transferir CSV',
    exportM3u8Aria: 'Transferir lista M3U8',
    openInLabel: 'Abrir em...',
    openInTrackAria: 'Abrir {title} nos serviços de streaming',
    openOnPlatformAria: 'Abrir {title} no {platform}',
  },
  shareModal: {
    dialogAria: 'Partilhar A Reproduzir',
    title: 'Partilhar Cartão do Que Está a Tocar',
    closeAria: 'Fechar janela de partilha',
    copyPng: 'Copiar PNG',
    pngCopied: 'PNG Copiado',
    textCopied: 'Texto Copiado',
    downloadPng: 'Transferir PNG',
    shareDirectlyVia: 'Partilhar diretamente via',
  },
  installModal: {
    triggerNative: 'Instalar PWA Web / Móvel num Clique',
    triggerFallback: 'Instalar PWA (iOS · Android · macOS)',
    dialogAria: 'Instalar a App EZ2Listen',
    title: 'Instalar a App EZ2Listen',
    subtitle: 'PWA Gratuita · Funciona Offline em Voos',
    closeAria: 'Fechar janela de instalação',
    description:
      'Adicione o EZ2Listen ao seu Ecrã Principal ou Ambiente de Trabalho para abertura instantânea em ecrã inteiro, controlos de reprodução no ecrã de bloqueio e paisagens sonoras 100% offline em Modo de Avião.',
    installedBanner: 'O EZ2Listen foi instalado! Já pode abri-lo a partir do seu Ecrã Principal.',
    oneTapTitle: 'Instalação Direta num Toque Pronta',
    oneTapDesc:
      'Compatível com Chrome, Edge, Brave e Android. Instala de forma limpa sem necessidade de loja de aplicações.',
    openingPrompt: 'A abrir janela de instalação...',
    installNow: 'Instalar App Agora',
    iosTitle: 'iPhone e iPad (Safari — 2 Passos Rápidos)',
    iosStep1Prefix: 'Toque no botão',
    iosStep1Share: 'Partilhar',
    iosStep1Suffix: 'na barra de ferramentas do Safari.',
    iosStep2Prefix: 'Desloque e toque em',
    iosStep2AddToHome: 'Adicionar ao Ecrã Principal',
    iosStep2Middle: ', depois toque em',
    iosStep2Add: 'Adicionar',
    iosStep2Suffix: '.',
    otherBrowsersTitle: 'Android, macOS, Chrome, Edge e Brave',
    otherBrowsersDescPrefix: 'Abra o menu do navegador (',
    otherBrowsersDescMiddle1: 'ou o ícone da barra de endereço) e selecione',
    otherBrowsersInstallApp: 'Instalar aplicação',
    otherBrowsersDescOr: 'ou',
    otherBrowsersAddToHome: 'Adicionar ao Ecrã Principal',
    otherBrowsersDescSuffix: '.',
    offlineSoundscapesIncluded: '8 Paisagens Sonoras Offline Incluídas',
    windowsStudioLink: 'Windows 11 Native Studio (.exe)',
  },
  accountModal: {
    dialogAria: 'Conta e Sincronização Google Drive',
    title: 'Sincronização Pessoal',
    subtitle: 'Dados de App no Google Drive · Zero base de dados no servidor',
    closeAria: 'Fechar janela da conta',
    dismissAuthNoticeAria: 'Dispensar aviso de autenticação',
    favoriteStationsLabel: 'Estações Favoritas',
    likedSongsLabel: 'Músicas Favoritas',
    checkingSession: 'A verificar sessão Google...',
    statusSyncing: 'A sincronizar',
    statusOffline: 'Offline',
    statusError: 'Erro',
    statusSynced: 'Sincronizado',
    statusSyncedAt: 'Sincronizado {time}',
    syncNow: 'Sincronizar Agora',
    signOut: 'Terminar sessão',
    signingOut: 'A terminar sessão...',
    signedOutHeading: 'Sincronize favoritos em todos os seus dispositivos gratuitamente',
    signedOutBodyPrefix:
      'As suas estações fixadas, músicas favoritas e definições do equalizador são guardadas na pasta privada',
    signedOutBodySuffix:
      ' do seu Google Drive pessoal. O EZ2Listen não consegue ver quaisquer outros ficheiros do Drive e armazena zero dados de utilizador nos seus servidores.',
    continueWithGoogle: 'Continuar com Google',
    notConfiguredBanner:
      'O início de sessão com Google ainda não está configurado neste servidor. Os seus favoritos ficam guardados localmente neste navegador e pode transferi-los a qualquer momento através da cópia de segurança JSON abaixo.',
    localBackupTitle: 'Ficheiro de Cópia de Segurança Local',
    exportBackup: 'Exportar Cópia (.json)',
    importBackup: 'Importar Cópia (.json)',
    importBackupInputAria: 'Importar ficheiro JSON de cópia de segurança',
    backupMergedOk: 'Cópia de segurança unida corretamente com as suas estações e músicas favoritas.',
    backupImportFallbackError: 'Não foi possível importar o ficheiro de cópia de segurança.',
    backupReadError: 'Não foi possível ler o ficheiro selecionado.',
    authErrors: {
      not_configured:
        'O início de sessão com Google ainda não está configurado neste servidor. Pode continuar a usar favoritos locais e cópias JSON.',
      cancelled: 'O início de sessão com Google foi cancelado.',
      invalid_state: 'A verificação do início de sessão expirou. Tente iniciar sessão novamente.',
      oauth_failed: 'Não foi possível concluir o início de sessão com Google. Tente novamente.',
      default: 'O início de sessão com Google falhou. Tente novamente.',
    },
    syncErrors: {
      sessionExpired: 'A sua sessão Google expirou. Inicie sessão novamente.',
      unableToSync:
        'Não é possível sincronizar com o Google Drive neste momento. As alterações locais continuam seguras.',
      cloudSaveFailed: 'Falha ao guardar na nuvem. Nova tentativa automática em breve.',
      invalidJson: 'O ficheiro selecionado não é um JSON válido.',
      invalidFormat: 'O ficheiro não corresponde ao formato de cópia de segurança do EZ2Listen.',
      importedLocalUploadFailed: 'Importado localmente, mas o envio para o Google Drive falhou.',
    },
  },
  footer: {
    sectionAria: 'Acerca do EZ2Listen e EZ2Stay',
    builtAndSponsoredBy: 'Desenvolvido e patrocinado por',
    ez2stayTagline:
      '— plataforma gratuita de alojamentos e hóspedes para hostels, apartamentos, cabanas, hotéis, glamping e estadias em todo o mundo.',
    hostCta:
      'Gere um alojamento? Ofereça áudio gratuito sem anúncios e um guia digital inteligente aos seus hóspedes →',
    openSourceLabel: 'Open Source (Apache-2.0)',
    socialHeadingAria: 'Canais oficiais do EZ2Listen',
    analyticsPreferences: 'Preferências de Análise',
    footerNavAria: 'Navegação de rodapé',
    navRadio: 'Rádio',
    navInstall: 'Instalar',
    navPrivacy: 'Privacidade e Legal',
  },
  downloadPage: {
    heroBadge: 'PWA iOS · ANDROID · macOS E WINDOWS 11 NATIVE STUDIO',
    heroTitle: 'Ouça em Todo o Lado — Gratuito e Open Source',
    heroDescPart1:
      'Instale o EZ2Listen em 1 clique no iOS, Android ou macOS para paisagens sonoras offline em Modo de Avião e controlos no ecrã de bloqueio — ou execute',
    heroDescPart2: 'no Windows 11 com um proxy local',
    heroDescPart3:
      'StreamProxy, equalizador universal de 10 bandas, Live DVR de 5 minutos e gravação pré-roll de 30 segundos.',
    downloadWinCta: 'Transferir EZ2Listen v1.3.0 (Windows 11 x64)',
    openWebRadio: 'Abrir Rádio Web',
    platformsAria: 'Plataformas Móveis e PWA Web',
    iosBadge: 'iOS e iPadOS',
    iosTitle: 'PWA para iPhone e iPad',
    iosDescPrefix: 'Abra',
    iosDescInSafari: 'no Safari, toque em',
    iosDescShare: 'Partilhar',
    iosDescAddToHome: 'Adicionar ao Ecrã Principal',
    iosDescSuffix:
      '. Inclui modo autónomo em ecrã inteiro, controlos MediaSession no ecrã de bloqueio e 8 paisagens sonoras offline para Modo de Avião.',
    androidBadge: 'Android em 1 Toque',
    androidTitle: 'Android Chrome / Brave / Edge',
    androidDescPrefix: 'Instale num único toque com',
    androidDescInstallApp: 'Instalar aplicação',
    androidDescSuffix:
      '— sem precisar de conta Play Store. Mantém as paisagens sonoras procedurais de sono e voo em cache local para voos sem dados.',
    desktopWebBadge: 'macOS · Linux · Web',
    desktopWebTitle: 'App Web para macOS e Ambiente de Trabalho',
    desktopWebDesc:
      'Execute diretamente em qualquer navegador moderno ou instale como janela PWA acoplável no macOS (Safari, Chrome, Arc, Brave, Edge) com transmissão FLAC sem perdas e equalizador de 10 bandas.',
    packagesHeading: 'Windows 11 Native Studio v1.3.0 (EZ2Listen.exe)',
    packagesSubtitle:
      'Zero contas na nuvem necessárias. Todas as definições, músicas favoritas, transmissões personalizadas e gravações DVR permanecem 100% locais no seu PC.',
    verifySha256: 'Verificar SHA256SUMS.txt',
    installerTitle: 'Instalador Windows (NSIS Setup)',
    installerBadge: 'Recomendado',
    installerDesc:
      'Instalador padrão para Windows 11 x64 com atalho no Menu Iniciar, integração na Área de Notificação e arranque opcional ao iniciar sessão.',
    installerCta: 'Transferir Instalador (.exe)',
    portableTitle: 'Executável Portátil',
    portableBadge: 'Sem Instalação',
    portableDesc:
      'Executável único autónomo que funciona diretamente a partir de qualquer pasta ou unidade USB sem modificar ficheiros do sistema.',
    portableCta: 'Transferir Portátil (.exe)',
    ossAria: 'Auditabilidade Open Source',
    ossBadge: 'APACHE-2.0 · ZERO TELEMETRIA',
    ossTitle: '100% Open Source no GitHub (wilhelm-create/EZ2Listen)',
    ossDescPrefix:
      'Não confie em binários de ambiente de trabalho fechados. Cada linha da PWA Web, dos fornecedores principais sem anúncios, das paisagens sonoras procedurais Web Audio e do estúdio Electron para Windows 11 é pública, auditável e compilada em fluxos reproduzíveis do GitHub Actions com somas de verificação publicadas em',
    ossDescSuffix: 'para verificação criptográfica.',
    ossCta: 'Inspecionar Código no GitHub',
    featuresAria: 'Funcionalidades do Windows 11 Studio',
    features: {
      micaUi: {
        title: 'Interface Mica do Windows 11 e Minileitor',
        description:
          'Estética nativa de vidro translúcido sem moldura com tonalidade dinâmica da capa, Minileitor flutuante sempre visível e arranque instantâneo.',
        badge: 'Nativo Win11',
      },
      streamProxy: {
        title: 'StreamProxy Local 127.0.0.1',
        description:
          'As transmissões passam por um proxy de loopback estritamente local na sua máquina, desbloqueando DSP Web Audio sem CORS e extração exata de metadados ICY.',
        badge: 'Apenas Loopback',
      },
      hiResFlac: {
        title: 'FLAC Hi-Res e Diretório Mundial Sem Anúncios',
        description:
          'Transmissões FLAC sem perdas e AAC da Radio Paradise, Rondo Classic, FluxFM 320k, SomaFM, FIP, Radio Swiss, KEXP, WQXR, Dublab, NTS, Nightride, além do Radio Browser e URLs personalizados.',
        badge: 'FLAC sem Perdas',
      },
      parametricEq: {
        title: 'Equalizador Paramétrico Universal de 10 Bandas',
        description:
          'Equalizador BiquadFilter completo de 32 Hz a 16 kHz com predefinições de estúdio e Sonoridade Inteligente compatível com qualquer transmissão, incluindo Icecast e HLS.',
        badge: 'DSP 10 Bandas',
      },
      liveDvr: {
        title: 'Retrocesso Live DVR de 5 Minutos',
        description:
          'Um buffer circular local contínuo permite-lhe recuar até 5 minutos em qualquer estação em direto sem perder uma única nota.',
        badge: 'Buffer de 300s',
      },
      clipRecorder: {
        title: 'Gravador de Clipes Pré-Roll de 30 Segundos',
        description:
          'Ouviu uma grande faixa? Prima Gravar e o EZ2Listen guarda os 30 segundos anteriores do buffer DVR diretamente em Music/EZ2Listen Recordings.',
        badge: 'Pré-Roll 30s',
      },
      systemTray: {
        title: 'Área de Notificação e Atalhos Globais Ctrl+Alt+L',
        description:
          'Minimize para a área de notificação para ouvir todo o dia. Prima Ctrl+Alt+L a partir de qualquer jogo ou aplicação para guardar a música atual com uma notificação discreta do Windows.',
        badge: 'Atalhos Globais',
      },
      obsExport: {
        title: 'Exportação now-playing.txt para OBS Studio',
        description:
          'Escreve automaticamente a faixa e o artista ativos num ficheiro local now-playing.txt para sobreposições em diretos na Twitch, YouTube e Discord.',
        badge: 'Pronto para Criadores',
      },
    },
  },
  privacyPage: {
    bindingLanguageNote:
      'Nota: Esta tradução para português é fornecida apenas para conveniência informativa. Em caso de qualquer discrepância ou questão de interpretação jurídica, prevalece a versão original em inglês da Política de Privacidade e Informações do Operador.',
    badge: 'ARQUITETURA FOCADA NA PRIVACIDADE',
    heading: 'Política de Privacidade e Informações do Operador',
    storageHeading: 'Armazenamento Local Prioritário e Sincronização Opcional no Google Drive',
    storageP1Part1:
      'O EZ2Listen não requer conta de utilizador e funciona com zero rastreadores publicitários de terceiros. Por predefinição, as suas músicas favoritas, estações fixadas, nível de volume e preferências do equalizador são guardados exclusivamente no',
    storageP1Part2: 'do seu navegador (ou localmente no disco na aplicação de ambiente de trabalho para Windows 11).',
    storageP2Part1:
      'Se optar voluntariamente por iniciar sessão com Google para sincronizar favoritos entre dispositivos, o EZ2Listen solicita apenas o seu perfil básico (',
    storageP2Part2: ') e a pasta privada oculta da aplicação no Google Drive (',
    storageP2Part3: ') para guardar um único ficheiro',
    storageP2Part4:
      'dentro do seu próprio Google Drive. O EZ2Listen não consegue aceder a quaisquer outros ficheiros no seu Google Drive, armazena zero perfis ou favoritos de utilizadores em qualquer base de dados de servidor e mantém a sua sessão OAuth num cookie encriptado',
    storageP2Part5: 'seguro.',
    storageP3:
      'Quando reproduz uma transmissão de rádio de terceiros, o seu navegador liga-se diretamente ao servidor HTTPS oficial dessa emissora. As paisagens sonoras procedurais de viagem e sono (Ruído Castanho, Ruído Rosa, Máscara de Cabine de Avião, Riacho Alpino e Brisa, Chuva Suave, Ondas do Oceano, Lareira Acolhedora, Foco Binaural 40 Hz) são sintetizadas 100% localmente no seu navegador através da Web Audio API com zero pedidos de rede externos.',
    hospitalityHeading: 'Hotelaria e Integração em Guias Digitais ez2stay.com',
    hospitalityP1Part1: 'A rota do leitor',
    hospitalityP1Part2:
      'pode ser incorporada em guias digitais para hóspedes de alojamentos turísticos, incluindo propriedades que utilizam',
    hospitalityP1Part3:
      '. A plataforma principal é gratuita sem cartão de crédito e os leitores incorporados nunca reproduzem áudio automaticamente sem um clique explícito do hóspede. Nenhum dado pessoal dos hóspedes é partilhado entre um guia incorporado e o EZ2Listen.',
    streamsHeading: 'Transmissões Públicas de Terceiros e Aviso',
    streamsP1Part1:
      'O EZ2Listen atua exclusivamente como leitor técnico e diretório: os navegadores ligam-se diretamente às transmissões públicas oficiais de origem, sem realojamento nem proxy de áudio nos nossos servidores. As incorporações comerciais para receções e átrios (',
    streamsP1Part2:
      ') reproduzem apenas paisagens sonoras procedurais geradas no navegador. Qualquer titular de direitos ou operador de estação que pretenda remover uma ligação de diretório público indexada pode contactar',
    streamsP1Part3: '.',
    operatorHeading: 'Identificação Legal do Operador',
    legalEntityLabel: 'Entidade Legal',
    taxIdLabel: 'Identificação Fiscal (CUI)',
    tradeRegisterLabel: 'Registo Comercial (Reg. Com.)',
    contactEmailLabel: 'E-mail de Contacto',
    analyticsHeading: 'Analítica Opcional Centrada na Privacidade (Google Consent Mode v2)',
    analyticsP1:
      'O EZ2Listen opera com zero rastreadores publicitários, zero personalização de anúncios e zero registo de endereços IP ou transmissões de áudio de ouvintes. Se a medição GA4 estiver configurada nesta implementação, o armazenamento analítico permanece estritamente recusado por predefinição até que dê o seu consentimento explícito.',
    analyticsP2:
      'Quando opta por consentir, apenas sinais agregados anónimos (como reproduções de categorias de estações ou paisagens sonoras offline, avisos de instalação PWA e ligações de saída) são medidos com anonimização de IP ativada e Google Signals desativado. Pode revogar ou alterar a sua escolha a qualquer momento.',
    analyticsManageCta: 'Gerir Preferências de Análise',
  },
  consent: {
    bannerAria: 'Preferências de privacidade e análise',
    title: 'Analítica centrada na privacidade',
    description:
      'O EZ2Listen funciona com zero anúncios e zero rastreamento publicitário. Permite métricas agregadas anónimas para sabermos quais são as funcionalidades de rádio e paisagens sonoras mais úteis?',
    accept: 'Permitir análise',
    decline: 'Manter recusado',
    privacyLinkLabel: 'Política de Privacidade',
    closeAria: 'Fechar preferências de análise',
    statusGranted: 'Escolha atual: Analítica anónima permitida',
    statusDenied: 'Escolha atual: Analítica recusada',
  },
  aeo: {
    homeSectionAria: 'Sobre o EZ2Listen e Perguntas Frequentes',
    homeBadge: 'CONHECIMENTO E FAQ',
    homeTitle: 'O que é o EZ2Listen?',
    homeSummary:
      'O EZ2Listen é um leitor gratuito e open source (Apache-2.0) de rádio mundial sem anúncios e paisagens sonoras offline para dormir da ECHIPA DE TOCILARI S.R.L., patrocinado pela EZ2Stay. Ouça estações FLAC sem perdas ou sintetize 8 paisagens sonoras procedurais de 0 MB localmente no seu navegador em iOS, Android, macOS e Windows 11.',
    homeFaqs: {
      q1: {
        question: 'O EZ2Listen é realmente 100% gratuito e sem anúncios?',
        answer:
          'Sim. O EZ2Listen é totalmente gratuito, sem cartão de crédito, sem subscrições e com zero anúncios de áudio ou banners inseridos. É open source sob a licença Apache-2.0 e patrocinado pela EZ2Stay.',
      },
      q2: {
        question: 'Como funcionam as paisagens sonoras offline de 0 MB em Modo de Avião?',
        answer:
          'Todas as 8 paisagens sonoras de viagem e sono — Ruído Castanho, Ruído Rosa, Máscara de Cabine de Avião, Riacho Alpino e Brisa, Chuva Suave, Ondas do Oceano, Lareira Acolhedora e Foco Binaural 40 Hz — são sintetizadas em tempo real no seu dispositivo através da Web Audio API, não exigindo transferências de áudio e funcionando offline em Modo de Avião.',
      },
      q3: {
        question: 'Que estações de rádio mundial FLAC sem perdas e sem anúncios estão incluídas?',
        answer:
          'O EZ2Listen seleciona transmissões públicas em FLAC sem perdas e sem anúncios, incluindo Radio Paradise, Mother Earth Radio, Rondo Classic Klasu Pro, JB Radio-2, SomaFM, FIP, Radio Swiss Jazz/Classic/Pop, KEXP, WQXR, Dublab, NTS e Nightride, juntamente com estações locais por país.',
      },
      q4: {
        question: 'Posso instalar o EZ2Listen no iPhone, iPad, Android ou macOS?',
        answer:
          'Sim. O EZ2Listen é uma Progressive Web App (PWA) instalável. No iPhone ou iPad, abra ez2listen.com no Safari e toque em Partilhar e depois Adicionar ao Ecrã Principal. No Android, Chrome, Edge ou macOS, toque em Instalar App para obter um leitor autónomo em ecrã inteiro com controlos no ecrã de bloqueio.',
      },
      q5: {
        question: 'O EZ2Listen inclui Temporizador de Suspensão e Equalizador?',
        answer:
          'Sim. Dispõe de um equalizador paramétrico integrado de 10 bandas (32 Hz a 16 kHz) com 10 predefinições de estúdio e de um Temporizador de Suspensão (15 a 90 minutos) que atenua suavemente o som antes de parar a reprodução.',
      },
      q6: {
        question: 'Podem hostels, hotéis e apartamentos incorporar o EZ2Listen para os hóspedes?',
        answer:
          'Sim. Os alojamentos turísticos podem incorporar o leitor /embed dentro de guias digitais para hóspedes, incluindo um modo seguro para átrios 100% livre de royalties (preset=lobby-safe) com paisagens sonoras procedurais e zero reprodução automática.',
      },
    },
    downloadSectionAria: 'FAQ sobre Instalação e Estúdio de Ambiente de Trabalho EZ2Listen',
    downloadBadge: 'GUIA DE INSTALAÇÃO E FAQ',
    downloadTitle: 'Escolher entre a PWA Web e o Windows 11 Native Studio',
    downloadSummary:
      'Utilize a PWA de 1 clique no iOS, Android, macOS e Linux para escuta imediata no navegador e paisagens sonoras offline em Modo de Avião, ou instale o EZ2Listen.exe no Windows 11 para DSP local StreamProxy 127.0.0.1, retrocesso Live DVR de 5 minutos e exportação para OBS Studio.',
    downloadFaqs: {
      q1: {
        question: 'Que funcionalidades adicionais inclui o Windows 11 Native Studio (EZ2Listen.exe)?',
        answer:
          'O Windows 11 Native Studio adiciona interface de vidro Mica, um Minileitor flutuante sempre visível, um StreamProxy loopback local 127.0.0.1 para equalizador de 10 bandas sem CORS em qualquer transmissão, retrocesso Live DVR de 5 minutos, gravação de clipes pré-roll de 30 segundos, atalhos globais Ctrl+Alt+L e exportação now-playing.txt para OBS.',
      },
      q2: {
        question: 'Como posso verificar que o EZ2Listen.exe é seguro e autêntico?',
        answer:
          'Cada instalador NSIS para Windows 11 e executável Portátil é compilado de forma transparente através de fluxos reproduzíveis do GitHub Actions a partir do repositório público wilhelm-create/EZ2Listen sob licença Apache-2.0 e publicado com somas de verificação SHA256SUMS.txt.',
      },
      q3: {
        question: 'Preciso de uma conta de loja de aplicações para instalar o EZ2Listen no telemóvel?',
        answer:
          'Não. O EZ2Listen instala-se diretamente a partir do seu navegador como uma PWA leve no iPhone, iPad, Android e macOS sem fricção de lojas de aplicações e com zero telemetria.',
      },
    },
  },
  embed: {
    tapToPlay: 'Toque para reproduzir',
    playing: 'A reproduzir',
    zeroAdsBadge: '0% Anúncios',
    lobbySafeBadge: '100% Livre de Royalties · Seguro para Átrio',
    welcomePrefix: 'Bem-vindo, hóspede de',
    welcomeSuffix: '— Desfrute de áudio gratuito e sem anúncios para viagem e sono durante a sua estadia e em cada viagem.',
    unmuteAria: 'Ativar som',
    muteAria: 'Silenciar',
    pauseAudioAria: 'Pausar áudio',
    playAudioAria: 'Reproduzir áudio',
    presetStationsAria: 'Estações predefinidas',
    presets: {
      sleep: {
        label: 'Escudo de Sono para Dormitórios',
        description: 'Ruído Castanho procedural, Chuva Suave e drones ambientais para sono ininterrupto.',
      },
      chill: {
        label: 'Chill Noturno',
        description: 'Grooves suaves sem anúncios, downtempo e paisagens sonoras acolhedoras.',
      },
      jazz: {
        label: 'Jazz do Café da Manhã',
        description: 'Jazz puro sem anúncios da Radio Swiss Jazz e FIP Jazz.',
      },
      classical: {
        label: 'Calma Clássica',
        description: 'Música clássica ininterrupta com zero anúncios e zero locução.',
      },
      'lobby-safe': {
        label: 'Seguro para Átrio (100% Livre de Royalties)',
        description:
          'Paisagens sonoras Web Audio 100% procedurais seguras para receções e espaços comerciais.',
      },
    },
  },
  visualizer: {
    dialogAria: 'Visualizador Musical em Ecrã Inteiro',
    canvasAria: 'Tela animada do visualizador reativo à música',
    liveAudioSync: 'Sincronização de Áudio em Direto',
    ambientSync: 'Pulso Ambiental',
    pausedStatus: 'Em pausa',
    enterFullscreen: 'Entrar em ecrã inteiro',
    exitFullscreen: 'Sair de ecrã inteiro',
    hideHud: 'Modo Zen (ocultar controlos)',
    showHud: 'Mostrar controlos',
    zenHint: 'Mova o cursor ou prima H para mostrar os controlos',
    closeAria: 'Fechar visualizador',
    previousStation: 'Estação anterior',
    nextStation: 'Estação seguinte',
    modeGroupAria: 'Modo visual do visualizador',
    intensityGroupAria: 'Intensidade do movimento do visualizador',
    shortcutsHint:
      'F Ecrã inteiro · M/Shift+M Modo · 1-9,0 Cena · H Zen · Espaço Reproduzir/Pausa · Esc Fechar',
    modes: {
      mix: 'Mistura Automática',
      kaleidoscope: 'Caleidoscópio',
      aurora: 'Aurora',
      prism: 'Prisma',
      nebula: 'Nebulosa',
      synthwave: 'Synthwave',
      fluid: 'Plasma',
      wave: 'Ondas',
      vortex: 'Vórtice',
      fireflies: 'Pirilampos',
      cyberpulse: 'Cyber EQ',
      lightning: 'Tempestade',
      hypercube: 'Hipercubo',
      supernova: 'Supernova',
    },
    intensities: {
      calm: 'Calmo',
      balanced: 'Equilibrado',
      vivid: 'Vívido',
    },
  },
  passportModal: {
    triggerLabel: 'Passaporte',
    triggerAria: 'Abrir Passaporte de Escuta',
    dialogAria: 'Passaporte de Escuta Privado',
    title: 'Passaporte de Escuta',
    subtitle: 'Guardado 100% localmente no seu navegador, sem rastreio nem telemetria na nuvem.',
    privacyBadge: '100% Local · Zero Rastreio',
    closeAria: 'Fechar Passaporte de Escuta',
    adFreeHoursLabel: 'Horas Sem Anúncios',
    minutesAndTracksHint: '{minutes} min · {tracks} faixas',
    countriesVisitedLabel: 'Países Visitados',
    noCountriesYet: 'Sintonize estações do mundo para colecionar países',
    dataSavedLabel: 'Dados Poupados',
    zeroMbMinutesHint: '{minutes} min via áudio 0-MB',
    currentStreakLabel: 'Sequência Atual',
    streakDaysValue: '{days} dias',
    activeDaysHint: '{days} dias ativos',
    topStationsHeading: 'Estações Principais',
    topStationsEmpty: 'Ouça durante um minuto qualquer estação ou paisagem sonora para preencher o passaporte.',
    stationMinutesValue: '{minutes} min',
    cardPreviewHeading: 'Pré-visualização do Cartão 1080×1080',
    cardBrandTitle: 'PASSAPORTE DE ESCUTA',
    downloadPng: 'Transferir Cartão PNG',
    shareCard: 'Partilhar',
    sharedCopied: 'Resumo do passaporte copiado',
    shareSummaryTemplate:
      'O meu Passaporte EZ2Listen: {hours}h de rádio sem anúncios em {countries} países ({mb} MB poupados com áudio 0-MB) — https://ez2listen.com',
    resetStats: 'Repor Estatísticas Locais',
    resetConfirmPrompt: 'Limpar todas as estatísticas locais do passaporte neste dispositivo?',
    confirmReset: 'Confirmar Reposição',
    cancelReset: 'Cancelar',
  },
  pomodoro: {
    triggerLabel: 'Foco',
    triggerAria: 'Abrir Temporizador Pomodoro de Foco',
    activePillAria: 'Temporizador Pomodoro ativo — toque para abrir controlos',
    dialogAria: 'Temporizador de Áudio Pomodoro de Foco',
    title: 'Temporizador Pomodoro de Foco',
    subtitle: 'Intervalos de concentração sem anúncios com ondas binaurais 40Hz e taça tibetana offline.',
    closeAria: 'Fechar Temporizador Pomodoro de Foco',
    phaseFocus: 'Foco',
    phaseShortBreak: 'Pausa Curta',
    phaseLongBreak: 'Pausa Longa',
    presetGroupAria: 'Predefinições de intervalo Pomodoro',
    presetClassic: 'Clássico 25/5',
    presetClassicDesc: '25m foco · 5m pausa',
    presetDeep: 'Trabalho Profundo 50/10',
    presetDeepDesc: '50m foco · 10m pausa',
    presetSprint: 'Sprint 15/3',
    presetSprintDesc: '15m foco · 3m pausa',
    presetCustom: 'Personalizado',
    presetCustomDesc: 'Definir minutos de foco e pausa',
    customFocusLabel: 'Foco (1–180 min)',
    customBreakLabel: 'Pausa (1–60 min)',
    minutesShort: 'min',
    startFocus: 'Iniciar Foco',
    pauseTimer: 'Pausar',
    resumeTimer: 'Retomar',
    resetTimer: 'Repor',
    skipPhase: 'Saltar Fase',
    cycleProgressTemplate: 'Ciclo {current} de {total}',
    completedCyclesTemplate: '{count} concluídos',
    automationHeading: 'Automação de Áudio Inteligente',
    autoAmbienceLabel: 'Camada de Foco 40Hz + Chuva',
    autoAmbienceHint: 'Ativa 40Hz Binaural + Chuva Suave durante o foco e atenua suavemente na pausa.',
    chimeLabel: 'Sino de Taça Tibetana',
    chimeHint: 'Toque suave de taça tibetana de 2,5 s gerado 100% offline nas transições.',
    seoGuideLinkLabel: 'Guia de Rádio Pomodoro Focus',
  },
};
