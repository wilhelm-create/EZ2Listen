import type { Station } from './types';

export type GuideRegion = 'Europe' | 'Americas' | 'Asia & Pacific' | 'Middle East & Africa';

export interface CountryMusicGuide {
  countryCode: string;
  region: GuideRegion;
  signatureGenres: readonly string[];
  editorialTagline: string;
  curatedStationHints: readonly string[];
  representativeTags: readonly string[];
}

export const COUNTRY_MUSIC_GUIDES: readonly CountryMusicGuide[] = [
  // Europe
  {
    countryCode: 'RO',
    region: 'Europe',
    signatureGenres: ['Romanian Indie', 'Balkan Groove', 'Jazz & Chill'],
    editorialTagline: 'Bucharest & Cluj independent FM, chill beats, and Balkan-electronic fusion.',
    curatedStationHints: ['urban', 'guerrilla', 'romania', 'cafe', 'chill'],
    representativeTags: ['indie', 'electronic', 'chillout', 'jazz'],
  },
  {
    countryCode: 'FR',
    region: 'Europe',
    signatureGenres: ['Eclectic FIP', 'French Chanson', 'Classical'],
    editorialTagline: 'Parisian genre-hopping curation, French touch, and public classical stages.',
    curatedStationHints: ['fip', 'francemusique', 'france'],
    representativeTags: ['eclectic', 'chanson', 'jazz', 'classical'],
  },
  {
    countryCode: 'GB',
    region: 'Europe',
    signatureGenres: ['UK Underground', 'Electronic & Dub', 'Indie Rock'],
    editorialTagline: 'London pirate-heritage selections, ambient dub, and cutting-edge club radio.',
    curatedStationHints: ['nts'],
    representativeTags: ['electronic', 'indie', 'uk', 'ambient'],
  },
  {
    countryCode: 'DE',
    region: 'Europe',
    signatureGenres: ['Berlin Electronic', 'Alt-Indie', 'Ambient'],
    editorialTagline: 'Berlin club pulse, alternative indie-rock, and late-night downtempo.',
    curatedStationHints: ['fluxfm', 'dublab'],
    representativeTags: ['electronic', 'techno', 'indie', 'ambient'],
  },
  {
    countryCode: 'IT',
    region: 'Europe',
    signatureGenres: ['Italo Lounge', 'Nu-Jazz', 'Opera & Classical'],
    editorialTagline: 'Mediterranean aperitivo grooves, Italian jazz ensembles, and lyric heritage.',
    curatedStationHints: ['italy', 'rai', 'italia'],
    representativeTags: ['jazz', 'lounge', 'classical', 'italian'],
  },
  {
    countryCode: 'ES',
    region: 'Europe',
    signatureGenres: ['Flamenco Fusion', 'Balearic Chill', 'Indie Pop'],
    editorialTagline: 'Ibiza sunset downtempo, Madrid indie, and contemporary acoustic roots.',
    curatedStationHints: ['spain', 'ibiza'],
    representativeTags: ['chillout', 'flamenco', 'indie', 'spanish'],
  },
  {
    countryCode: 'NL',
    region: 'Europe',
    signatureGenres: ['Contemporary Classical', 'World & Jazz', 'Deep House'],
    editorialTagline: 'Dutch public cultural broadcasts, experimental sound art, and Amsterdam grooves.',
    curatedStationHints: ['concertzender'],
    representativeTags: ['classical', 'jazz', 'electronic', 'world'],
  },
  {
    countryCode: 'CH',
    region: 'Europe',
    signatureGenres: ['Alpine Jazz', 'Pop-Rock', 'Chamber Classical'],
    editorialTagline: 'Commercial-free Swiss public music channels with crisp studio mastering.',
    curatedStationHints: ['swiss'],
    representativeTags: ['jazz', 'classical', 'pop', 'lounge'],
  },
  {
    countryCode: 'AT',
    region: 'Europe',
    signatureGenres: ['Vienna Classical', 'Downtempo', 'Electronic'],
    editorialTagline: 'Viennese orchestral heritage paired with modern Austrian downtempo.',
    curatedStationHints: ['fm4', 'austria', 'vienna'],
    representativeTags: ['classical', 'electronic', 'indie', 'downtempo'],
  },
  {
    countryCode: 'SE',
    region: 'Europe',
    signatureGenres: ['Nordic Pop', 'Synth & Indie', 'Jazz'],
    editorialTagline: 'Stockholm synth-pop craftsmanship, crisp indie, and Nordic jazz.',
    curatedStationHints: ['sweden', 'sverige'],
    representativeTags: ['indie', 'synthpop', 'pop', 'jazz'],
  },
  {
    countryCode: 'NO',
    region: 'Europe',
    signatureGenres: ['Nordic Ambient', 'Jazz', 'Folk'],
    editorialTagline: 'Atmospheric fjord jazz, minimalist ambient, and Nordic folk textures.',
    curatedStationHints: ['norway', 'nrk'],
    representativeTags: ['jazz', 'ambient', 'folk', 'classical'],
  },
  {
    countryCode: 'GR',
    region: 'Europe',
    signatureGenres: ['Mediterranean Chill', 'Rebetiko & Folk', 'Lounge'],
    editorialTagline: 'Aegean sunset lounge, modern Athens indie, and traditional stringed folk.',
    curatedStationHints: ['greece', 'athens'],
    representativeTags: ['lounge', 'greek', 'chillout', 'folk'],
  },
  {
    countryCode: 'PT',
    region: 'Europe',
    signatureGenres: ['Fado', 'Lusophone Groove', 'Indie'],
    editorialTagline: 'Lisbon fado soul, Afro-Lusophone rhythms, and coastal acoustic sessions.',
    curatedStationHints: ['portugal', 'fado'],
    representativeTags: ['fado', 'world', 'chillout', 'indie'],
  },
  {
    countryCode: 'PL',
    region: 'Europe',
    signatureGenres: ['Polish Jazz', 'Alt-Rock', 'Electronic'],
    editorialTagline: 'Renowned Polish jazz tradition, Warsaw indie, and melodic electronics.',
    curatedStationHints: ['poland', 'polskie'],
    representativeTags: ['jazz', 'rock', 'electronic', 'polish'],
  },
  {
    countryCode: 'IE',
    region: 'Europe',
    signatureGenres: ['Celtic Acoustic', 'Indie Folk', 'Alt-Rock'],
    editorialTagline: 'Dublin folk songwriting, traditional reels, and Irish alternative radio.',
    curatedStationHints: ['ireland', 'rte'],
    representativeTags: ['celtic', 'folk', 'indie', 'rock'],
  },
  {
    countryCode: 'UA',
    region: 'Europe',
    signatureGenres: ['Kyiv Indie', 'Electronic', 'Ethno-Folk'],
    editorialTagline: 'Kyiv independent electronic culture, ethno-folk, and modern alt-pop.',
    curatedStationHints: ['ukraine', 'aristocrats'],
    representativeTags: ['indie', 'electronic', 'folk', 'chillout'],
  },

  // Americas
  {
    countryCode: 'US',
    region: 'Americas',
    signatureGenres: ['Eclectic Public Radio', 'Space Ambient', 'Classic Jazz'],
    editorialTagline: 'Listener-supported US stations: KEXP, SomaFM, WQXR, and Radio Paradise.',
    curatedStationHints: ['radioparadise', 'somafm', 'kexp', 'wqxr', 'dublab'],
    representativeTags: ['ambient', 'indie', 'jazz', 'classical'],
  },
  {
    countryCode: 'CA',
    region: 'Americas',
    signatureGenres: ['Indie Folk', 'Ambient', 'Jazz'],
    editorialTagline: 'Montreal & Toronto indie scenes, calm ambient, and bilingual public radio.',
    curatedStationHints: ['canada', 'cbc'],
    representativeTags: ['indie', 'jazz', 'folk', 'ambient'],
  },
  {
    countryCode: 'BR',
    region: 'Americas',
    signatureGenres: ['Bossa Nova', 'MPB', 'Samba Jazz'],
    editorialTagline: 'Rio bossa nova classics, Música Popular Brasileira, and warm samba-jazz.',
    curatedStationHints: ['brazil', 'bossa'],
    representativeTags: ['bossa nova', 'mpb', 'samba', 'jazz'],
  },
  {
    countryCode: 'AR',
    region: 'Americas',
    signatureGenres: ['Tango Nuevo', 'Rock Nacional', 'Electronic'],
    editorialTagline: 'Buenos Aires tango heritage, Latin alt-rock, and melodic house.',
    curatedStationHints: ['argentina', 'tango'],
    representativeTags: ['tango', 'rock', 'latin', 'electronic'],
  },
  {
    countryCode: 'MX',
    region: 'Americas',
    signatureGenres: ['Latin Indie', 'Bolero & Son', 'Electronic'],
    editorialTagline: 'Mexico City indie-electronic wave, classic boleros, and acoustic roots.',
    curatedStationHints: ['mexico'],
    representativeTags: ['latin', 'indie', 'bolero', 'electronic'],
  },
  {
    countryCode: 'JM',
    region: 'Americas',
    signatureGenres: ['Roots Reggae', 'Dub', 'Ska'],
    editorialTagline: 'Kingston roots reggae, deep dubplates, and foundational ska rhythms.',
    curatedStationHints: ['jamaica', 'reggae'],
    representativeTags: ['reggae', 'dub', 'ska', 'roots'],
  },
  {
    countryCode: 'CO',
    region: 'Americas',
    signatureGenres: ['Cumbia', 'Salsa', 'Latin Groove'],
    editorialTagline: 'Bogotá & Cali tropical rhythms, classic salsa, and modern cumbia fusion.',
    curatedStationHints: ['colombia', 'salsa'],
    representativeTags: ['salsa', 'cumbia', 'latin', 'tropical'],
  },

  // Asia & Pacific
  {
    countryCode: 'JP',
    region: 'Asia & Pacific',
    signatureGenres: ['City Pop', 'Lo-Fi Beats', 'Shibuya Jazz'],
    editorialTagline: 'Tokyo 80s city pop, vinyl jazz kissaten vibes, and focus lo-fi streams.',
    curatedStationHints: ['japan', 'tokyo', 'jpop'],
    representativeTags: ['city pop', 'lofi', 'jazz', 'anime'],
  },
  {
    countryCode: 'KR',
    region: 'Asia & Pacific',
    signatureGenres: ['K-Indie', 'K-Pop', 'R&B Chill'],
    editorialTagline: 'Seoul independent R&B, acoustic ballads, and crisp K-Pop production.',
    curatedStationHints: ['korea', 'seoul'],
    representativeTags: ['kpop', 'indie', 'rnb', 'chill'],
  },
  {
    countryCode: 'AU',
    region: 'Asia & Pacific',
    signatureGenres: ['Aussie Indie', 'Surf & Psychedelic', 'Chill'],
    editorialTagline: 'Melbourne & Sydney indie radio, psychedelic rock, and coastal chill.',
    curatedStationHints: ['australia', 'triple'],
    representativeTags: ['indie', 'rock', 'electronic', 'chillout'],
  },
  {
    countryCode: 'IN',
    region: 'Asia & Pacific',
    signatureGenres: ['Classical Raga', 'Indie Fusion', 'Meditative'],
    editorialTagline: 'Hindustani & Carnatic ragas, contemporary Mumbai indie, and calm sitar.',
    curatedStationHints: ['india', 'raga'],
    representativeTags: ['indian', 'classical', 'meditation', 'bollywood'],
  },

  // Middle East & Africa
  {
    countryCode: 'TR',
    region: 'Middle East & Africa',
    signatureGenres: ['Anatolian Psychedelic', 'Istanbul Lounge', 'Jazz'],
    editorialTagline: 'Bosphorus deep lounge, Anatolian psych-funk, and Istanbul jazz clubs.',
    curatedStationHints: ['turkey', 'istanbul'],
    representativeTags: ['turkish', 'lounge', 'jazz', 'world'],
  },
  {
    countryCode: 'ZA',
    region: 'Middle East & Africa',
    signatureGenres: ['Amapiano', 'Afro-Jazz', 'Deep House'],
    editorialTagline: 'Johannesburg & Cape Town deep house, amapiano grooves, and Afro-jazz.',
    curatedStationHints: ['south africa', 'capetown'],
    representativeTags: ['afro', 'deep house', 'jazz', 'amapiano'],
  },
  {
    countryCode: 'MA',
    region: 'Middle East & Africa',
    signatureGenres: ['Gnawa Groove', 'Andalusian Folk', 'Desert Blues'],
    editorialTagline: 'North African gnawa rhythms, Atlas acoustic heritage, and Maghreb chill.',
    curatedStationHints: ['morocco', 'casablanca'],
    representativeTags: ['world', 'arabic', 'chillout', 'folk'],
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
    const matchesCountry = stationCountry === normalized;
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
