import type { Station } from './types';

export type GuideRegion = 'Europe' | 'Americas' | 'Asia & Pacific' | 'Middle East & Africa';

export interface CountryMusicGuide {
  countryCode: string;
  region: GuideRegion;
  signatureGenres: readonly string[];
  editorialTagline: string;
  curatedStationHints: readonly string[];
  representativeTags: readonly string[];
  localMusicTags: readonly string[];
}

export const COUNTRY_MUSIC_GUIDES: readonly CountryMusicGuide[] = [
  // Europe
  {
    countryCode: 'RO',
    region: 'Europe',
    signatureGenres: ['Muzică Populară', 'Folclor Românesc', 'Etno & Lăutărească'],
    editorialTagline: 'Authentic Romanian folk, muzică populară, etno, and traditional regional streams.',
    curatedStationHints: ['antena-satelor'],
    representativeTags: ['populara', 'folclor', 'etno', 'folk', 'traditional', 'romanian'],
    localMusicTags: ['populara', 'folclor', 'etno'],
  },
  {
    countryCode: 'MD',
    region: 'Europe',
    signatureGenres: ['Muzică Populară', 'Folclor Moldovenesc', 'Etno'],
    editorialTagline: 'Traditional Moldovan folk ensembles, hora rhythms, and local acoustic radio.',
    curatedStationHints: [],
    representativeTags: ['folk', 'populara', 'moldova', 'traditional'],
    localMusicTags: ['folk', 'populara', 'moldova'],
  },
  {
    countryCode: 'FR',
    region: 'Europe',
    signatureGenres: ['Chanson Française', 'Musette & Accordéon', 'Eclectic FIP'],
    editorialTagline: 'Classic French chanson, Parisian café acoustics, and regional folk heritage.',
    curatedStationHints: ['fip', 'francemusique'],
    representativeTags: ['chanson', 'chanson francaise', 'french', 'eclectic'],
    localMusicTags: ['chanson', 'chanson francaise', 'french'],
  },
  {
    countryCode: 'GB',
    region: 'Europe',
    signatureGenres: ['British Folk', 'UK Underground', 'Indie & Britpop'],
    editorialTagline: 'Traditional British folk ballads, London underground, and local indie heritage.',
    curatedStationHints: ['nts'],
    representativeTags: ['folk', 'british', 'indie', 'uk'],
    localMusicTags: ['folk', 'british', 'indie'],
  },
  {
    countryCode: 'DE',
    region: 'Europe',
    signatureGenres: ['Volksmusik', 'Schlager & Deutschpop', 'Berlin Electronic'],
    editorialTagline: 'German Volksmusik, regional Schlager, and homegrown Berlin electronic & indie.',
    curatedStationHints: ['fluxfm'],
    representativeTags: ['volksmusik', 'schlager', 'german', 'deutsch'],
    localMusicTags: ['volksmusik', 'schlager', 'german'],
  },
  {
    countryCode: 'IT',
    region: 'Europe',
    signatureGenres: ['Musica Italiana', 'Canzone Napoletana', 'Italo Folk & Lounge'],
    editorialTagline: 'Authentic Italian songwriters, Neapolitan classics, and Mediterranean folk.',
    curatedStationHints: ['italy', 'italia'],
    representativeTags: ['italian', 'musica italiana', 'folk', 'napoli'],
    localMusicTags: ['italian', 'musica italiana', 'folk'],
  },
  {
    countryCode: 'ES',
    region: 'Europe',
    signatureGenres: ['Flamenco', 'Sevillanas & Copla', 'Spanish Indie'],
    editorialTagline: 'Andalusian flamenco guitars, traditional sevillanas, and Spanish acoustic roots.',
    curatedStationHints: ['spain', 'flamenco'],
    representativeTags: ['flamenco', 'spanish', 'sevillanas', 'espanol'],
    localMusicTags: ['flamenco', 'spanish', 'sevillanas'],
  },
  {
    countryCode: 'NL',
    region: 'Europe',
    signatureGenres: ['Nederlandstalig', 'Dutch Folk', 'Contemporary Classical'],
    editorialTagline: 'Dutch-language songcraft, traditional levenslied, and cultural public broadcasts.',
    curatedStationHints: ['concertzender'],
    representativeTags: ['nederlandstalig', 'dutch', 'folk', 'nederlands'],
    localMusicTags: ['nederlandstalig', 'dutch', 'folk'],
  },
  {
    countryCode: 'BE',
    region: 'Europe',
    signatureGenres: ['Chanson & Kleinkunst', 'Belgian Indie', 'Folk'],
    editorialTagline: 'Flemish kleinkunst, Walloon chanson, and Belgian acoustic & jazz traditions.',
    curatedStationHints: [],
    representativeTags: ['belgian', 'chanson', 'dutch', 'folk'],
    localMusicTags: ['chanson', 'belgian', 'folk'],
  },
  {
    countryCode: 'CH',
    region: 'Europe',
    signatureGenres: ['Swiss Volksmusik', 'Alpine Folk', 'Swiss Jazz'],
    editorialTagline: 'Traditional Swiss Ländler, Alpine folk melodies, and commercial-free public radio.',
    curatedStationHints: ['swiss'],
    representativeTags: ['volksmusik', 'swiss', 'schlager', 'folk'],
    localMusicTags: ['volksmusik', 'swiss', 'schlager'],
  },
  {
    countryCode: 'AT',
    region: 'Europe',
    signatureGenres: ['Volksmusik & Alpine', 'Austropop', 'Vienna Classical'],
    editorialTagline: 'Austrian Alpine folk, classic Austropop, and Viennese orchestral heritage.',
    curatedStationHints: ['austria', 'vienna'],
    representativeTags: ['volksmusik', 'schlager', 'austropop', 'austrian'],
    localMusicTags: ['volksmusik', 'schlager', 'austropop'],
  },
  {
    countryCode: 'SE',
    region: 'Europe',
    signatureGenres: ['Dansband', 'Swedish Folk', 'Nordic Pop'],
    editorialTagline: 'Classic Swedish dansband, traditional spelmansmusik, and Stockholm pop.',
    curatedStationHints: ['sweden', 'sverige'],
    representativeTags: ['dansband', 'swedish', 'folk', 'svensk'],
    localMusicTags: ['dansband', 'swedish', 'folk'],
  },
  {
    countryCode: 'NO',
    region: 'Europe',
    signatureGenres: ['Norwegian Folk', 'Danseband', 'Nordic Jazz'],
    editorialTagline: 'Hardanger fiddle folk heritage, Norwegian danseband, and atmospheric fjord jazz.',
    curatedStationHints: ['norway', 'nrk'],
    representativeTags: ['norwegian', 'folk', 'danseband', 'norsk'],
    localMusicTags: ['norwegian', 'folk', 'danseband'],
  },
  {
    countryCode: 'DK',
    region: 'Europe',
    signatureGenres: ['Dansktop', 'Danish Folk', 'Nordic Indie'],
    editorialTagline: 'Traditional Danish dansktop melodies, coastal folk, and Copenhagen indie.',
    curatedStationHints: [],
    representativeTags: ['danish', 'dansktop', 'folk', 'dansk'],
    localMusicTags: ['danish', 'dansktop', 'folk'],
  },
  {
    countryCode: 'FI',
    region: 'Europe',
    signatureGenres: ['Iskelmä', 'Finnish Tango', 'Folk'],
    editorialTagline: 'Beloved Finnish iskelmä, melancholic Finnish tango, and Karelian folk.',
    curatedStationHints: [],
    representativeTags: ['iskelma', 'finnish', 'folk', 'suomi'],
    localMusicTags: ['iskelma', 'finnish', 'folk'],
  },
  {
    countryCode: 'GR',
    region: 'Europe',
    signatureGenres: ['Laika', 'Rebetiko', 'Greek Traditional'],
    editorialTagline: 'Authentic Greek laika, bouzouki rebetiko classics, and Aegean island folk.',
    curatedStationHints: ['greece', 'athens'],
    representativeTags: ['laika', 'rebetiko', 'greek', 'ellinika'],
    localMusicTags: ['laika', 'rebetiko', 'greek'],
  },
  {
    countryCode: 'PT',
    region: 'Europe',
    signatureGenres: ['Fado', 'Música Portuguesa', 'Lusophone Folk'],
    editorialTagline: 'Soulful Lisbon fado, Coimbra guitars, and traditional Portuguese folk.',
    curatedStationHints: ['portugal', 'fado'],
    representativeTags: ['fado', 'portuguese', 'folk', 'portuguesa'],
    localMusicTags: ['fado', 'portuguese', 'folk'],
  },
  {
    countryCode: 'PL',
    region: 'Europe',
    signatureGenres: ['Polish Folk', 'Disco Polo', 'Polish Jazz'],
    editorialTagline: 'Highland folk traditions, popular Polish dance melodies, and Warsaw jazz.',
    curatedStationHints: ['poland', 'polskie'],
    representativeTags: ['polish', 'disco polo', 'folk', 'polska'],
    localMusicTags: ['polish', 'disco polo', 'folk'],
  },
  {
    countryCode: 'CZ',
    region: 'Europe',
    signatureGenres: ['Czech Folk & Country', 'Dechovka', 'Bohemian Rock'],
    editorialTagline: 'Traditional Czech dechovka brass, Moravian folk, and Prague acoustic classics.',
    curatedStationHints: [],
    representativeTags: ['czech', 'folk', 'dechovka', 'ceska'],
    localMusicTags: ['czech', 'folk', 'dechovka'],
  },
  {
    countryCode: 'SK',
    region: 'Europe',
    signatureGenres: ['Slovak Folk', 'Ľudová Hudba', 'Local Pop'],
    editorialTagline: 'Traditional Slovak ľudová hudba, Carpathian folk ensembles, and local ballads.',
    curatedStationHints: [],
    representativeTags: ['slovak', 'folk', 'ludova', 'slovakia'],
    localMusicTags: ['slovak', 'folk', 'slovakia'],
  },
  {
    countryCode: 'HU',
    region: 'Europe',
    signatureGenres: ['Mulatós', 'Hungarian Folk', 'Népzene'],
    editorialTagline: 'Lively Hungarian mulatós, traditional népzene strings, and Budapest folk.',
    curatedStationHints: [],
    representativeTags: ['mulatos', 'hungarian', 'folk', 'magyar'],
    localMusicTags: ['mulatos', 'hungarian', 'folk'],
  },
  {
    countryCode: 'BG',
    region: 'Europe',
    signatureGenres: ['Bulgarian Folk', 'Balkan Ethno', 'Chalga & Pop-Folk'],
    editorialTagline: 'Authentic Bulgarian folklore choirs, Thracian rhythms, and Balkan melodies.',
    curatedStationHints: [],
    representativeTags: ['bulgarian', 'folk', 'balkan', 'folklore'],
    localMusicTags: ['bulgarian', 'folk', 'balkan'],
  },
  {
    countryCode: 'RS',
    region: 'Europe',
    signatureGenres: ['Narodna Muzika', 'Balkan Brass', 'Ex-Yu Rock'],
    editorialTagline: 'Traditional Serbian narodna muzika, Guča brass bands, and Balkan folk.',
    curatedStationHints: [],
    representativeTags: ['narodna', 'balkan', 'folk', 'serbian'],
    localMusicTags: ['narodna', 'balkan', 'folk'],
  },
  {
    countryCode: 'HR',
    region: 'Europe',
    signatureGenres: ['Domaća Glazba', 'Klapa & Tamburica', 'Dalmatian Folk'],
    editorialTagline: 'Dalmatian klapa harmonies, Slavonian tamburica, and Croatian domaća.',
    curatedStationHints: [],
    representativeTags: ['croatian', 'domaca', 'klapa', 'folk'],
    localMusicTags: ['croatian', 'domaca', 'klapa'],
  },
  {
    countryCode: 'IE',
    region: 'Europe',
    signatureGenres: ['Irish Traditional', 'Celtic Folk', 'Dublin Ballads'],
    editorialTagline: 'Traditional Irish reels, bodhrán & fiddle sessions, and Celtic acoustic folk.',
    curatedStationHints: ['ireland', 'rte'],
    representativeTags: ['irish', 'celtic', 'folk', 'traditional'],
    localMusicTags: ['irish', 'celtic', 'folk'],
  },
  {
    countryCode: 'UA',
    region: 'Europe',
    signatureGenres: ['Ukrainian Folk', 'Ethno-Pop', 'Kyiv Indie'],
    editorialTagline: 'Traditional Ukrainian folk melodies, bandura ethno-fusion, and local indie.',
    curatedStationHints: ['ukraine', 'aristocrats'],
    representativeTags: ['ukrainian', 'folk', 'ethno', 'ukraine'],
    localMusicTags: ['ukrainian', 'folk', 'ethno'],
  },

  // Americas
  {
    countryCode: 'US',
    region: 'Americas',
    signatureGenres: ['Americana & Country', 'Blues & Soul', 'Eclectic Public Radio'],
    editorialTagline: 'Classic American country, roots Americana, Delta blues, and independent public radio.',
    curatedStationHints: ['radioparadise', 'kexp', 'wqxr'],
    representativeTags: ['country', 'americana', 'blues', 'folk'],
    localMusicTags: ['country', 'americana', 'blues'],
  },
  {
    countryCode: 'CA',
    region: 'Americas',
    signatureGenres: ['Canadian Folk', 'Country & Roots', 'Chanson Québécoise'],
    editorialTagline: 'Canadian acoustic folk, Quebecois chanson, and Maritime Celtic traditions.',
    curatedStationHints: ['canada', 'cbc'],
    representativeTags: ['folk', 'country', 'canadian', 'quebec'],
    localMusicTags: ['folk', 'country', 'canadian'],
  },
  {
    countryCode: 'BR',
    region: 'Americas',
    signatureGenres: ['Sertanejo', 'Samba & Pagode', 'Bossa Nova & MPB'],
    editorialTagline: 'Brazilian sertanejo, Rio samba-pagode, bossa nova, and Música Popular Brasileira.',
    curatedStationHints: ['brazil', 'bossa'],
    representativeTags: ['sertanejo', 'samba', 'mpb', 'bossa nova'],
    localMusicTags: ['sertanejo', 'samba', 'mpb'],
  },
  {
    countryCode: 'AR',
    region: 'Americas',
    signatureGenres: ['Tango', 'Folklore Argentino', 'Cumbia & Rock'],
    editorialTagline: 'Buenos Aires tango, Argentine chacarera & folklore, and classic local rock.',
    curatedStationHints: ['argentina', 'tango'],
    representativeTags: ['tango', 'folklore', 'argentina', 'cumbia'],
    localMusicTags: ['tango', 'folklore', 'cumbia'],
  },
  {
    countryCode: 'MX',
    region: 'Americas',
    signatureGenres: ['Regional Mexicano', 'Mariachi & Ranchera', 'Banda & Norteño'],
    editorialTagline: 'Authentic mariachi brass, ranchera ballads, norteño, and regional Mexican streams.',
    curatedStationHints: ['mexico'],
    representativeTags: ['regional mexicano', 'mariachi', 'ranchera', 'banda'],
    localMusicTags: ['regional mexicano', 'mariachi', 'ranchera'],
  },
  {
    countryCode: 'JM',
    region: 'Americas',
    signatureGenres: ['Roots Reggae', 'Dub', 'Dancehall & Ska'],
    editorialTagline: 'Kingston roots reggae, deep dubplates, and foundational ska rhythms.',
    curatedStationHints: ['jamaica', 'reggae'],
    representativeTags: ['reggae', 'roots reggae', 'dub', 'ska'],
    localMusicTags: ['reggae', 'roots reggae', 'dub'],
  },
  {
    countryCode: 'CO',
    region: 'Americas',
    signatureGenres: ['Vallenato', 'Cumbia', 'Salsa Colombiana'],
    editorialTagline: 'Accordion vallenato, Caribbean cumbia, and Cali salsa classics.',
    curatedStationHints: ['colombia', 'salsa'],
    representativeTags: ['vallenato', 'cumbia', 'salsa', 'colombian'],
    localMusicTags: ['vallenato', 'cumbia', 'salsa'],
  },
  {
    countryCode: 'PE',
    region: 'Americas',
    signatureGenres: ['Cumbia Peruana', 'Música Criolla', 'Andean Folk'],
    editorialTagline: 'Andean huayno & panpipes, coastal música criolla, and Peruvian cumbia.',
    curatedStationHints: [],
    representativeTags: ['cumbia', 'andean', 'folk', 'peru'],
    localMusicTags: ['cumbia', 'folk', 'peru'],
  },
  {
    countryCode: 'CL',
    region: 'Americas',
    signatureGenres: ['Cueca & Folk', 'Cumbia Chilena', 'Latin Acoustic'],
    editorialTagline: 'Traditional Chilean cueca, Nueva Canción heritage, and festive cumbia.',
    curatedStationHints: [],
    representativeTags: ['chile', 'folk', 'cumbia', 'latin'],
    localMusicTags: ['cumbia', 'folk', 'chile'],
  },
  {
    countryCode: 'DO',
    region: 'Americas',
    signatureGenres: ['Bachata', 'Merengue', 'Salsa'],
    editorialTagline: 'Dominican bachata guitars, high-energy merengue, and Caribbean tropical hits.',
    curatedStationHints: [],
    representativeTags: ['bachata', 'merengue', 'salsa', 'tropical'],
    localMusicTags: ['bachata', 'merengue', 'salsa'],
  },
  {
    countryCode: 'CU',
    region: 'Americas',
    signatureGenres: ['Son Cubano', 'Salsa & Timba', 'Bolero'],
    editorialTagline: 'Havana son cubano, classic boleros, and vibrant Cuban timba percussion.',
    curatedStationHints: [],
    representativeTags: ['salsa', 'cuban', 'son', 'bolero'],
    localMusicTags: ['salsa', 'cuban', 'bolero'],
  },
  {
    countryCode: 'PR',
    region: 'Americas',
    signatureGenres: ['Salsa', 'Bomba & Plena', 'Reggaeton'],
    editorialTagline: 'Classic Puerto Rican salsa, traditional bomba & plena, and island rhythms.',
    curatedStationHints: [],
    representativeTags: ['salsa', 'tropical', 'latin', 'reggaeton'],
    localMusicTags: ['salsa', 'tropical', 'latin'],
  },

  // Asia & Pacific
  {
    countryCode: 'JP',
    region: 'Asia & Pacific',
    signatureGenres: ['Enka & Kayōkyoku', 'City Pop', 'J-Pop'],
    editorialTagline: 'Traditional Japanese enka ballads, Tokyo 80s city pop, and J-Pop.',
    curatedStationHints: ['japan', 'tokyo', 'jpop'],
    representativeTags: ['enka', 'jpop', 'city pop', 'japanese'],
    localMusicTags: ['enka', 'jpop', 'japanese'],
  },
  {
    countryCode: 'KR',
    region: 'Asia & Pacific',
    signatureGenres: ['Korean Trot', 'K-Pop', 'K-Indie'],
    editorialTagline: 'Traditional Korean trot melodies, Seoul indie acoustic, and K-Pop.',
    curatedStationHints: ['korea', 'seoul'],
    representativeTags: ['kpop', 'korean', 'trot', 'indie'],
    localMusicTags: ['kpop', 'korean', 'trot'],
  },
  {
    countryCode: 'AU',
    region: 'Asia & Pacific',
    signatureGenres: ['Aussie Country', 'Australian Folk', 'Aussie Indie'],
    editorialTagline: 'Outback country storytelling, Australian folk, and Melbourne/Sydney indie.',
    curatedStationHints: ['australia', 'triple'],
    representativeTags: ['country', 'australian', 'folk', 'indie'],
    localMusicTags: ['country', 'australian', 'folk'],
  },
  {
    countryCode: 'NZ',
    region: 'Asia & Pacific',
    signatureGenres: ['Kiwi Indie', 'Māori & Pacific', 'Folk'],
    editorialTagline: 'Aotearoa acoustic folk, Pacific island grooves, and Kiwi independent radio.',
    curatedStationHints: [],
    representativeTags: ['new zealand', 'folk', 'indie', 'pacific'],
    localMusicTags: ['new zealand', 'folk', 'indie'],
  },
  {
    countryCode: 'IN',
    region: 'Asia & Pacific',
    signatureGenres: ['Bollywood & Hindi', 'Classical Raga', 'Punjabi & Folk'],
    editorialTagline: 'Classic Hindi & Bollywood melodies, Hindustani ragas, and regional folk.',
    curatedStationHints: ['india', 'raga'],
    representativeTags: ['bollywood', 'indian', 'hindi', 'classical'],
    localMusicTags: ['bollywood', 'indian', 'hindi'],
  },
  {
    countryCode: 'CN',
    region: 'Asia & Pacific',
    signatureGenres: ['C-Pop & Mandopop', 'Chinese Traditional', 'Folk'],
    editorialTagline: 'Traditional guzheng & erhu instrumentals, Mandopop, and Chinese folk.',
    curatedStationHints: [],
    representativeTags: ['chinese', 'cpop', 'mandopop', 'folk'],
    localMusicTags: ['chinese', 'cpop', 'folk'],
  },
  {
    countryCode: 'TW',
    region: 'Asia & Pacific',
    signatureGenres: ['Mandopop', 'Hokkien Folk', 'Indie'],
    editorialTagline: 'Taipei Mandopop classics, traditional Hokkien ballads, and island indie.',
    curatedStationHints: [],
    representativeTags: ['mandopop', 'taiwan', 'chinese', 'folk'],
    localMusicTags: ['mandopop', 'taiwan', 'folk'],
  },
  {
    countryCode: 'TH',
    region: 'Asia & Pacific',
    signatureGenres: ['Luk Thung', 'Thai Pop', 'Mor Lam'],
    editorialTagline: 'Traditional Thai luk thung country, Isan mor lam, and Bangkok pop.',
    curatedStationHints: [],
    representativeTags: ['thai', 'luk thung', 'thailand', 'pop'],
    localMusicTags: ['thai', 'thailand', 'folk'],
  },
  {
    countryCode: 'VN',
    region: 'Asia & Pacific',
    signatureGenres: ['Nhạc Vàng & Bolero', 'V-Pop', 'Vietnamese Folk'],
    editorialTagline: 'Traditional Vietnamese folk, nostalgic bolero ballads, and V-Pop.',
    curatedStationHints: [],
    representativeTags: ['vietnamese', 'vietnam', 'bolero', 'folk'],
    localMusicTags: ['vietnamese', 'vietnam', 'folk'],
  },
  {
    countryCode: 'ID',
    region: 'Asia & Pacific',
    signatureGenres: ['Dangdut', 'Campursari', 'Indo Pop'],
    editorialTagline: 'Indonesian dangdut rhythms, Javanese gamelan & campursari, and local pop.',
    curatedStationHints: [],
    representativeTags: ['dangdut', 'indonesia', 'indonesian', 'folk'],
    localMusicTags: ['dangdut', 'indonesia', 'indonesian'],
  },
  {
    countryCode: 'PH',
    region: 'Asia & Pacific',
    signatureGenres: ['OPM (Original Pilipino)', 'Harana & Folk', 'Acoustic'],
    editorialTagline: 'Beloved Original Pilipino Music (OPM), acoustic harana, and Manila classics.',
    curatedStationHints: [],
    representativeTags: ['opm', 'philippines', 'tagalog', 'pinoy'],
    localMusicTags: ['opm', 'pinoy', 'tagalog'],
  },

  // Middle East & Africa
  {
    countryCode: 'TR',
    region: 'Middle East & Africa',
    signatureGenres: ['Türkü & Halk Müziği', 'Arabesk & Sanat', 'Anatolian Rock'],
    editorialTagline: 'Authentic Turkish halk müziği (türkü), bağlama folk, and Anatolian classics.',
    curatedStationHints: ['turkey', 'istanbul'],
    representativeTags: ['turkish folk', 'turku', 'turkish', 'arabesk'],
    localMusicTags: ['turkish folk', 'turku', 'turkish'],
  },
  {
    countryCode: 'EG',
    region: 'Middle East & Africa',
    signatureGenres: ['Tarab & Classical Arabic', 'Shaabi', 'Arabic Pop'],
    editorialTagline: 'Timeless Cairo tarab ensembles, oud classics, and modern Egyptian shaabi.',
    curatedStationHints: [],
    representativeTags: ['arabic', 'egyptian', 'tarab', 'oriental'],
    localMusicTags: ['arabic', 'egyptian', 'tarab'],
  },
  {
    countryCode: 'AE',
    region: 'Middle East & Africa',
    signatureGenres: ['Khaleeji', 'Arabic Music', 'Oud & Lounge'],
    editorialTagline: 'Gulf Khaleeji rhythms, traditional oud melodies, and Dubai cultural radio.',
    curatedStationHints: [],
    representativeTags: ['arabic', 'khaleeji', 'uae', 'oriental'],
    localMusicTags: ['arabic', 'khaleeji', 'oriental'],
  },
  {
    countryCode: 'SA',
    region: 'Middle East & Africa',
    signatureGenres: ['Khaleeji', 'Arabic Folk', 'Classical Arabic'],
    editorialTagline: 'Traditional Saudi Khaleeji percussion, Najdi folk, and Arabic classics.',
    curatedStationHints: [],
    representativeTags: ['arabic', 'khaleeji', 'saudi', 'folk'],
    localMusicTags: ['arabic', 'khaleeji', 'folk'],
  },
  {
    countryCode: 'IL',
    region: 'Middle East & Africa',
    signatureGenres: ['Israeli Folk', 'Mizrahi', 'Hebrew Classics'],
    editorialTagline: 'Shirei Eretz Yisrael folk, Mediterranean Mizrahi, and Tel Aviv acoustic.',
    curatedStationHints: [],
    representativeTags: ['israeli', 'hebrew', 'mizrahi', 'folk'],
    localMusicTags: ['israeli', 'hebrew', 'mizrahi'],
  },
  {
    countryCode: 'ZA',
    region: 'Middle East & Africa',
    signatureGenres: ['Amapiano', 'Maskandi & Afro-Jazz', 'Deep House'],
    editorialTagline: 'South African amapiano, Zulu maskandi guitars, and Cape Town Afro-jazz.',
    curatedStationHints: ['south africa', 'capetown'],
    representativeTags: ['amapiano', 'afro', 'south african', 'maskandi'],
    localMusicTags: ['amapiano', 'afro', 'south african'],
  },
  {
    countryCode: 'MA',
    region: 'Middle East & Africa',
    signatureGenres: ['Chaabi & Gnawa', 'Andalusian Folk', 'Raï & Amazigh'],
    editorialTagline: 'Moroccan chaabi, spiritual gnawa guembri, and Atlas Amazigh rhythms.',
    curatedStationHints: ['morocco', 'casablanca'],
    representativeTags: ['arabic', 'chaabi', 'gnawa', 'morocco'],
    localMusicTags: ['arabic', 'chaabi', 'morocco'],
  },
  {
    countryCode: 'NG',
    region: 'Middle East & Africa',
    signatureGenres: ['Afrobeats', 'Highlife & Jùjú', 'Afropop'],
    editorialTagline: 'Lagos Afrobeats, classic Nigerian highlife, and Yoruba jùjú percussion.',
    curatedStationHints: [],
    representativeTags: ['afrobeats', 'afropop', 'highlife', 'nigeria'],
    localMusicTags: ['afrobeats', 'afropop', 'nigeria'],
  },
  {
    countryCode: 'KE',
    region: 'Middle East & Africa',
    signatureGenres: ['Benga & Kenyan Folk', 'Gengetone & Afropop', 'Swahili'],
    editorialTagline: 'Nairobi benga guitar grooves, Swahili taarab, and East African Afropop.',
    curatedStationHints: [],
    representativeTags: ['afropop', 'kenya', 'swahili', 'afro'],
    localMusicTags: ['afropop', 'kenya', 'afro'],
  },
] as const;

const GUIDE_BY_CODE = new Map<string, CountryMusicGuide>(
  COUNTRY_MUSIC_GUIDES.map((guide) => [guide.countryCode, guide]),
);

export function getCountryMusicGuide(countryCode: string): CountryMusicGuide | null {
  if (!countryCode || typeof countryCode !== 'string') return null;
  const normalized = countryCode.trim().toUpperCase();
  return GUIDE_BY_CODE.get(normalized) ?? null;
}

export function getLocalMusicTagsForCountry(
  countryCode: string,
  fallbackCountryName?: string,
): readonly string[] {
  const guide = getCountryMusicGuide(countryCode);
  if (guide && guide.localMusicTags.length > 0) {
    return guide.localMusicTags;
  }
  const tags = ['folk', 'traditional'];
  if (fallbackCountryName && fallbackCountryName.trim().length > 0) {
    tags.push(fallbackCountryName.trim().toLowerCase());
  }
  return tags;
}

export function listCountryMusicGuides(region?: GuideRegion): readonly CountryMusicGuide[] {
  if (!region) return COUNTRY_MUSIC_GUIDES;
  return COUNTRY_MUSIC_GUIDES.filter((guide) => guide.region === region);
}

export function getCuratedStationsForCountry(
  countryCode: string,
  allCurated: readonly Station[],
  maxResults: number = 4,
): Station[] {
  const normalized = countryCode.trim().toUpperCase();
  if (!normalized) return [];

  const guide = getCountryMusicGuide(normalized);
  const hints = guide?.curatedStationHints ?? [];
  const seenIds = new Set<string>();
  const matched: Station[] = [];

  for (const station of allCurated) {
    if (seenIds.has(station.id)) continue;
    const stationCountry = station.countryCode?.trim().toUpperCase();
    const idLower = station.id.toLowerCase();
    const nameLower = station.name.toLowerCase();
    const matchesCountry = hints.length === 0 && stationCountry === normalized;
    const matchesHint =
      hints.length > 0 && hints.some((hint) => idLower.includes(hint) || nameLower.includes(hint));

    if (matchesCountry || matchesHint) {
      seenIds.add(station.id);
      matched.push(station);
      if (matched.length >= maxResults) {
        break;
      }
    }
  }

  return matched;
}
