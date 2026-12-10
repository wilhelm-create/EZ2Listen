import type { Station } from './types';

export type SolarPhase = 'day' | 'twilight' | 'night';
export type HubDayPeriod = SolarPhase;

export type WorldHubRegion = 'americas' | 'europe' | 'africa-mideast' | 'asia-pacific';

export interface NightTerminatorPolygon {
  points: readonly GeoPoint[];
  polygonPoints: string;
  curvePoints: string;
  nightPole: 'south' | 'north';
  subsolar: { x: number; y: number; lat: number; lon: number };
}

export interface ResolvedHubStations {
  hub: WorldRadioHub;
  primaryStation: Station | null;
  stations: readonly Station[];
  lobbySafeRestricted: boolean;
}

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface SubsolarPoint {
  lat: number;
  lon: number;
  declinationDeg: number;
  equationOfTimeMin: number;
}

export interface WorldRadioHub {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  ianaTimeZone: string;
  lat: number;
  lon: number;
  tagline: string;
  preferredGenres: readonly string[];
  featuredStationIds?: readonly string[];
  region: WorldHubRegion;
}

export interface WorldMapDeepLinkResult {
  open: boolean;
  hubId: string | null;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const DEFAULT_MAX_ABS_LAT = 85;

/**
 * Curated global radio hubs across all major timezones and continents.
 */
export const WORLD_RADIO_HUBS: readonly WorldRadioHub[] = [
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    ianaTimeZone: 'Asia/Tokyo',
    lat: 35.68,
    lon: 139.69,
    tagline: 'Tokyo Night Jazz & City Pop',
    preferredGenres: ['jazz', 'lofi', 'electronic', 'chill'],
    featuredStationIds: ['swiss:jazz', 'fluxfm:lofi', 'somafm:groovesalad'],
    region: 'asia-pacific',
  },
  {
    id: 'seoul',
    city: 'Seoul',
    country: 'South Korea',
    countryCode: 'KR',
    ianaTimeZone: 'Asia/Seoul',
    lat: 37.57,
    lon: 126.98,
    tagline: 'Seoul Late-Night Lo-Fi & Indie',
    preferredGenres: ['lofi', 'indie', 'electronic', 'chill'],
    featuredStationIds: ['fluxfm:chillhop', 'somafm:lush', 'nts:slow-focus'],
    region: 'asia-pacific',
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    ianaTimeZone: 'Australia/Sydney',
    lat: -33.87,
    lon: 151.21,
    tagline: 'Sydney Harbour Sunrise & Eclectic',
    preferredGenres: ['eclectic', 'indie', 'chill', 'rock'],
    featuredStationIds: ['radioparadise:main', 'nts:poolside', 'radioparadise:mellow'],
    region: 'asia-pacific',
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    country: 'India',
    countryCode: 'IN',
    ianaTimeZone: 'Asia/Kolkata',
    lat: 19.08,
    lon: 72.88,
    tagline: 'Mumbai Twilight World & Classical',
    preferredGenres: ['world', 'classical', 'ambient', 'chill'],
    featuredStationIds: ['concertzender:wereldmuziek', 'concertzender:orientexpress', 'radioparadise:global'],
    region: 'asia-pacific',
  },
  {
    id: 'dubai',
    city: 'Dubai',
    country: 'United Arab Emirates',
    countryCode: 'AE',
    ianaTimeZone: 'Asia/Dubai',
    lat: 25.2,
    lon: 55.27,
    tagline: 'Dubai Desert Lounge & Downtempo',
    preferredGenres: ['lounge', 'chill', 'electronic', 'ambient'],
    featuredStationIds: ['fluxfm:lounge', 'somafm:groovesalad', 'fluxfm:chillout'],
    region: 'africa-mideast',
  },
  {
    id: 'bucharest',
    city: 'Bucharest',
    country: 'Romania',
    countryCode: 'RO',
    ianaTimeZone: 'Europe/Bucharest',
    lat: 44.43,
    lon: 26.1,
    tagline: 'Bucharest Cultural, Classical & Indie',
    preferredGenres: ['cultural', 'classical', 'indie', 'jazz'],
    featuredStationIds: ['radiobrowser:ro-cultural', 'radiobrowser:ro-muzical', 'radiobrowser:ro-guerrilla'],
    region: 'europe',
  },
  {
    id: 'athens',
    city: 'Athens',
    country: 'Greece',
    countryCode: 'GR',
    ianaTimeZone: 'Europe/Athens',
    lat: 37.98,
    lon: 23.73,
    tagline: 'Athens Aegean Acoustic & Folk',
    preferredGenres: ['world', 'folk', 'jazz', 'acoustic'],
    featuredStationIds: ['concertzender:folkit', 'concertzender:orientexpress', 'radioparadise:global'],
    region: 'europe',
  },
  {
    id: 'berlin',
    city: 'Berlin',
    country: 'Germany',
    countryCode: 'DE',
    ianaTimeZone: 'Europe/Berlin',
    lat: 52.52,
    lon: 13.4,
    tagline: 'Berlin Electronic, Indie & Jazz',
    preferredGenres: ['electronic', 'indie', 'jazz', 'lofi'],
    featuredStationIds: ['fluxfm:soundofberlin', 'fluxfm:live', 'fluxfm:jazzradio'],
    region: 'europe',
  },
  {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    countryCode: 'FR',
    ianaTimeZone: 'Europe/Paris',
    lat: 48.86,
    lon: 2.35,
    tagline: 'Paris Café Eclectic & Classical',
    preferredGenres: ['eclectic', 'jazz', 'classical', 'chill'],
    featuredStationIds: ['fip:live', 'francemusique:live', 'flacradio:blues-flac'],
    region: 'europe',
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    ianaTimeZone: 'Europe/London',
    lat: 51.51,
    lon: -0.13,
    tagline: 'London Underground & Lossless Jazz',
    preferredGenres: ['electronic', 'eclectic', 'jazz', 'indie'],
    featuredStationIds: ['nts:1', 'flacradio:naim-radio', 'flacradio:naim-jazz'],
    region: 'europe',
  },
  {
    id: 'reykjavik',
    city: 'Reykjavik',
    country: 'Iceland',
    countryCode: 'IS',
    ianaTimeZone: 'Atlantic/Reykjavik',
    lat: 64.15,
    lon: -21.94,
    tagline: 'Reykjavik Ambient & Nordic Neo-Classical',
    preferredGenres: ['ambient', 'classical', 'electronic', 'chill'],
    featuredStationIds: ['rondo:klasu-pro', 'fluxfm:neoklassik', 'somafm:dronezone'],
    region: 'europe',
  },
  {
    id: 'cairo',
    city: 'Cairo',
    country: 'Egypt',
    countryCode: 'EG',
    ianaTimeZone: 'Africa/Cairo',
    lat: 30.04,
    lon: 31.24,
    tagline: 'Cairo Evening Oud & World Grooves',
    preferredGenres: ['world', 'folk', 'jazz', 'acoustic'],
    featuredStationIds: ['concertzender:orientexpress', 'concertzender:wereldmuziek', 'radioparadise:global'],
    region: 'africa-mideast',
  },
  {
    id: 'lagos',
    city: 'Lagos',
    country: 'Nigeria',
    countryCode: 'NG',
    ianaTimeZone: 'Africa/Lagos',
    lat: 6.52,
    lon: 3.38,
    tagline: 'Lagos Afrobeat, Groove & Soul',
    preferredGenres: ['world', 'funk', 'soul', 'eclectic'],
    featuredStationIds: ['nts:expansions', 'concertzender:wereldmuziek', 'radioparadise:global'],
    region: 'africa-mideast',
  },
  {
    id: 'nairobi',
    city: 'Nairobi',
    country: 'Kenya',
    countryCode: 'KE',
    ianaTimeZone: 'Africa/Nairobi',
    lat: -1.29,
    lon: 36.82,
    tagline: 'Nairobi Highland Soul & Acoustic',
    preferredGenres: ['world', 'acoustic', 'soul', 'chill'],
    featuredStationIds: ['radioparadise:global', 'nts:island-time', 'flacradio:naim-radio'],
    region: 'africa-mideast',
  },
  {
    id: 'sao-paulo',
    city: 'São Paulo',
    country: 'Brazil',
    countryCode: 'BR',
    ianaTimeZone: 'America/Sao_Paulo',
    lat: -23.55,
    lon: -46.63,
    tagline: 'São Paulo Bossa, Jazz & Tropicalia',
    preferredGenres: ['jazz', 'world', 'lounge', 'eclectic'],
    featuredStationIds: ['swiss:jazz', 'radioparadise:global', 'nts:expansions'],
    region: 'americas',
  },
  {
    id: 'buenos-aires',
    city: 'Buenos Aires',
    country: 'Argentina',
    countryCode: 'AR',
    ianaTimeZone: 'America/Argentina/Buenos_Aires',
    lat: -34.6,
    lon: -58.38,
    tagline: 'Buenos Aires Midnight Tango & Jazz',
    preferredGenres: ['jazz', 'acoustic', 'world', 'classical'],
    featuredStationIds: ['swiss:jazz', 'concertzender:jazz', 'radioparadise:mellow'],
    region: 'americas',
  },
  {
    id: 'new-york',
    city: 'New York',
    country: 'United States',
    countryCode: 'US',
    ianaTimeZone: 'America/New_York',
    lat: 40.71,
    lon: -74.01,
    tagline: 'New York Classical, Jazz & Freeform',
    preferredGenres: ['classical', 'jazz', 'eclectic', 'indie'],
    featuredStationIds: ['wqxr:classical', 'publicradio:wbgo', 'publicradio:wfmu'],
    region: 'americas',
  },
  {
    id: 'chicago',
    city: 'Chicago',
    country: 'United States',
    countryCode: 'US',
    ianaTimeZone: 'America/Chicago',
    lat: 41.88,
    lon: -87.63,
    tagline: 'Chicago Blues, Jazz & Soul',
    preferredGenres: ['blues', 'jazz', 'electronic', 'soul'],
    featuredStationIds: ['publicradio:wwoz', 'publicradio:jazz24', 'flacradio:radio-calico'],
    region: 'americas',
  },
  {
    id: 'mexico-city',
    city: 'Mexico City',
    country: 'Mexico',
    countryCode: 'MX',
    ianaTimeZone: 'America/Mexico_City',
    lat: 19.43,
    lon: -99.13,
    tagline: 'Mexico City Indie & Eclectic Grooves',
    preferredGenres: ['indie', 'eclectic', 'world', 'rock'],
    featuredStationIds: ['radioparadise:main', 'publicradio:kutx', 'nts:poolside'],
    region: 'americas',
  },
  {
    id: 'seattle',
    city: 'Seattle',
    country: 'United States',
    countryCode: 'US',
    ianaTimeZone: 'America/Los_Angeles',
    lat: 47.61,
    lon: -122.33,
    tagline: 'Seattle Indie, Alternative & Discovery',
    preferredGenres: ['indie', 'rock', 'eclectic', 'alternative'],
    featuredStationIds: ['kexp:seattle', 'publicradio:all-classical', 'flacradio:radio-calico'],
    region: 'americas',
  },
  {
    id: 'los-angeles',
    city: 'Los Angeles',
    country: 'United States',
    countryCode: 'US',
    ianaTimeZone: 'America/Los_Angeles',
    lat: 34.05,
    lon: -118.24,
    tagline: 'Los Angeles Future Roots & Eclectic',
    preferredGenres: ['eclectic', 'electronic', 'ambient', 'indie'],
    featuredStationIds: ['dublab:la', 'publicradio:kcrw-eclectic24', 'somafm:groovesalad'],
    region: 'americas',
  },
  {
    id: 'honolulu',
    city: 'Honolulu',
    country: 'United States',
    countryCode: 'US',
    ianaTimeZone: 'Pacific/Honolulu',
    lat: 21.31,
    lon: -157.86,
    tagline: 'Honolulu Sunset Ambient & Island Chill',
    preferredGenres: ['chill', 'ambient', 'lounge', 'eclectic'],
    featuredStationIds: ['radioparadise:mellow', 'somafm:groovesalad', 'nts:island-time'],
    region: 'asia-pacific',
  },
] as const;

export function clampLatitude(lat: number, maxAbsLat = DEFAULT_MAX_ABS_LAT): number {
  if (!Number.isFinite(lat)) return 0;
  const bound = Math.min(89.9, Math.max(1, Math.abs(maxAbsLat)));
  return Math.max(-bound, Math.min(bound, lat));
}

export function normalizeLongitude(lon: number): number {
  if (!Number.isFinite(lon)) return 0;
  let normalized = ((lon + 180) % 360 + 360) % 360 - 180;
  if (normalized === -180 && lon > 0) {
    normalized = 180;
  }
  return normalized;
}

function getSafeDate(date: Date): Date {
  return date instanceof Date && Number.isFinite(date.getTime()) ? date : new Date(0);
}

/**
 * Compute day of year (1-based, fractional) in UTC for NOAA solar equations.
 */
function getUtcDayOfYear(date: Date): number {
  const startOfYearUtc = Date.UTC(date.getUTCFullYear(), 0, 1);
  const diffMs = date.getTime() - startOfYearUtc;
  return Math.floor(diffMs / 86_400_000) + 1;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Compute the subsolar point (latitude, longitude), solar declination, and equation of time
 * for any UTC Date using NOAA's trigonometric solar position approximation.
 */
export function computeSubsolarPoint(date: Date): SubsolarPoint {
  const safeDate = getSafeDate(date);
  const year = safeDate.getUTCFullYear();
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const dayOfYear = getUtcDayOfYear(safeDate);
  const utcHours =
    safeDate.getUTCHours() +
    safeDate.getUTCMinutes() / 60 +
    safeDate.getUTCSeconds() / 3600;

  // Fractional year gamma in radians
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1 + (utcHours - 12) / 24);

  // Equation of time in minutes
  const equationOfTimeMin =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  // Solar declination in radians -> degrees
  const declinationRad =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const declinationDeg = declinationRad * RAD_TO_DEG;
  const utcMinutes = utcHours * 60;
  const subsolarLon = normalizeLongitude(180 - (utcMinutes + equationOfTimeMin) / 4);

  return {
    lat: clampLatitude(declinationDeg, 89.9),
    lon: subsolarLon,
    declinationDeg,
    equationOfTimeMin,
  };
}

/**
 * Compute solar elevation angle in degrees [-90, 90] at a given latitude/longitude and UTC Date.
 */
export function computeSolarElevationDeg(lat: number, lon: number, date: Date): number {
  const subsolar = computeSubsolarPoint(date);
  const latRad = clampLatitude(lat, 89.9) * DEG_TO_RAD;
  const decRad = subsolar.declinationDeg * DEG_TO_RAD;
  const hourAngleRad = normalizeLongitude(lon - subsolar.lon) * DEG_TO_RAD;

  const sinElevation =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(hourAngleRad);

  const clampedSin = Math.max(-1, Math.min(1, sinElevation));
  return Math.asin(clampedSin) * RAD_TO_DEG;
}

/**
 * Classify a geographic coordinate at a UTC Date into day, twilight (-12° to 0°), or night.
 */
export function getSolarPhaseAt(lat: number, lon: number, date: Date): SolarPhase {
  const elevation = computeSolarElevationDeg(lat, lon, date);
  if (elevation >= 0) return 'day';
  if (elevation >= -12) return 'twilight';
  return 'night';
}

export function getHubDayPeriod(lat: number, lon: number, date: Date): HubDayPeriod {
  return getSolarPhaseAt(lat, lon, date);
}

export function computeSolarTerminatorCurve(
  date: Date,
  stepDeg = 5,
  maxAbsLat = DEFAULT_MAX_ABS_LAT,
): GeoPoint[] {
  return computeSolarTerminatorPoints(date, stepDeg, maxAbsLat);
}

/**
 * Generate bounded solar terminator coordinates (solar elevation = 0°) from lon -180 to +180.
 */
export function computeSolarTerminatorPoints(
  date: Date,
  stepDeg = 5,
  maxAbsLat = DEFAULT_MAX_ABS_LAT,
): GeoPoint[] {
  const safeStep = Number.isFinite(stepDeg) && stepDeg > 0 ? Math.min(30, Math.max(1, stepDeg)) : 5;
  const subsolar = computeSubsolarPoint(date);
  const decRad = subsolar.declinationDeg * DEG_TO_RAD;
  const rawTanDec = Math.tan(decRad);
  // Prevent division by zero right on the equinox while preserving sign
  const safeTanDec =
    Math.abs(rawTanDec) < 1e-4 ? (rawTanDec < 0 ? -1e-4 : 1e-4) : rawTanDec;

  const points: GeoPoint[] = [];
  for (let lon = -180; lon <= 180; lon += safeStep) {
    const clampedLon = Math.min(180, lon);
    const hourAngleRad = (clampedLon - subsolar.lon) * DEG_TO_RAD;
    const latRad = Math.atan(-Math.cos(hourAngleRad) / safeTanDec);
    const latDeg = clampLatitude(latRad * RAD_TO_DEG, maxAbsLat);
    points.push({ lat: latDeg, lon: clampedLon });
  }

  // Ensure exact +180 endpoint is always included
  const lastPoint = points[points.length - 1];
  if (!lastPoint || lastPoint.lon < 180) {
    const hourAngleRad = (180 - subsolar.lon) * DEG_TO_RAD;
    const latRad = Math.atan(-Math.cos(hourAngleRad) / safeTanDec);
    points.push({
      lat: clampLatitude(latRad * RAD_TO_DEG, maxAbsLat),
      lon: 180,
    });
  }

  return points;
}

/**
 * Project a geographic coordinate (lat, lon) onto an equirectangular SVG canvas.
 */
export function projectEquirectangular(
  lat: number,
  lon: number,
  width = 1000,
  height = 500,
): { x: number; y: number } {
  const safeLat = clampLatitude(lat, 90);
  const safeLon = normalizeLongitude(lon);
  const x = ((safeLon + 180) / 360) * width;
  const y = ((90 - safeLat) / 180) * height;
  return {
    x: Math.round(x * 100) / 100,
    y: Math.round(y * 100) / 100,
  };
}

/**
 * Build an SVG polygon `points` string shading the night hemisphere on an equirectangular map.
 */
export function buildSolarNightPolygonPoints(
  date: Date,
  width = 1000,
  height = 500,
  stepDeg = 5,
): string {
  const subsolar = computeSubsolarPoint(date);
  const terminator = computeSolarTerminatorPoints(date, stepDeg, 89.9);
  const projected = terminator.map((pt) => {
    const p = projectEquirectangular(pt.lat, pt.lon, width, height);
    return `${p.x},${p.y}`;
  });

  // Northern summer (declination >= 0): North Pole is sunlit, South Pole (y = height) is in night.
  // Southern summer (declination < 0): South Pole is sunlit, North Pole (y = 0) is in night.
  const closeY = subsolar.declinationDeg >= 0 ? height : 0;
  projected.push(`${width},${closeY}`, `0,${closeY}`);

  return projected.join(' ');
}

/**
 * Build an SVG polyline `points` string for the glowing twilight terminator curve.
 */
export function buildSolarTerminatorPolylinePoints(
  date: Date,
  width = 1000,
  height = 500,
  stepDeg = 5,
): string {
  const terminator = computeSolarTerminatorPoints(date, stepDeg, 89.9);
  return terminator
    .map((pt) => {
      const p = projectEquirectangular(pt.lat, pt.lon, width, height);
      return `${p.x},${p.y}`;
    })
    .join(' ');
}

export function buildNightTerminatorPolygon(
  date: Date,
  width = 1000,
  height = 500,
  stepDeg = 5,
): NightTerminatorPolygon {
  const subsolar = computeSubsolarPoint(date);
  const points = computeSolarTerminatorPoints(date, stepDeg, 89.9);
  const polygonPoints = buildSolarNightPolygonPoints(date, width, height, stepDeg);
  const curvePoints = buildSolarTerminatorPolylinePoints(date, width, height, stepDeg);
  const subsolarXY = projectEquirectangular(subsolar.lat, subsolar.lon, width, height);
  return {
    points,
    polygonPoints,
    curvePoints,
    nightPole: subsolar.declinationDeg >= 0 ? 'south' : 'north',
    subsolar: {
      x: subsolarXY.x,
      y: subsolarXY.y,
      lat: subsolar.lat,
      lon: subsolar.lon,
    },
  };
}

/**
 * Format local 24-hour HH:MM (or 12-hour) time for an IANA timezone using Intl.DateTimeFormat with safe fallback.
 */
export function formatHubLocalTime(ianaTimeZone: string, date: Date): string;
export function formatHubLocalTime(date: Date, ianaTimeZone: string, hour12?: boolean): string;
export function formatHubLocalTime(
  first: string | Date,
  second: Date | string,
  hour12 = false,
): string {
  const ianaTimeZone = typeof first === 'string' ? first : (second as string);
  const date = first instanceof Date ? first : (second as Date);
  const safeDate = getSafeDate(date);
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: ianaTimeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12,
      ...(hour12 ? {} : { hourCycle: 'h23' as const }),
    });
    if (hour12) {
      return formatter.format(safeDate).trim().toUpperCase();
    }
    const parts = formatter.formatToParts(safeDate);
    const rawHour = parts.find((p) => p.type === 'hour')?.value ?? '00';
    const rawMinute = parts.find((p) => p.type === 'minute')?.value ?? '00';
    const normalizedHour = rawHour === '24' ? '00' : rawHour.padStart(2, '0');
    const normalizedMinute = rawMinute.padStart(2, '0');
    return `${normalizedHour}:${normalizedMinute}`;
  } catch {
    const utcHour = String(safeDate.getUTCHours()).padStart(2, '0');
    const utcMinute = String(safeDate.getUTCMinutes()).padStart(2, '0');
    return `${utcHour}:${utcMinute}`;
  }
}

export function getWorldRadioHubById(id: string | null | undefined): WorldRadioHub | null {
  if (!id) return null;
  const normalized = id.trim().toLowerCase();
  if (!normalized) return null;
  return WORLD_RADIO_HUBS.find((hub) => hub.id === normalized) ?? null;
}

/**
 * Deterministically rank and return curated stations matching a world radio hub:
 * 1) Featured station IDs (exact order preserved)
 * 2) Exact ISO countryCode match
 * 3) Genre/tag/mood overlap
 * 4) Ad-free tier & lossless FLAC quality tie-breakers
 */
export function matchStationsForHub(
  hub: WorldRadioHub,
  stations: readonly Station[],
  limit = 6,
): Station[] {
  if (!stations || stations.length === 0 || limit <= 0) return [];

  const liveStations = stations.filter((s) => s.providerId !== 'soundscape');
  const rawPool = liveStations.length > 0 ? liveStations : stations;
  const seenIds = new Set<string>();
  const pool: Station[] = [];
  for (const station of rawPool) {
    if (seenIds.has(station.id)) continue;
    seenIds.add(station.id);
    pool.push(station);
  }

  const featuredIds = hub.featuredStationIds ?? [];
  const hubCountryUpper = hub.countryCode.trim().toUpperCase();
  const preferredGenreSet = new Set(hub.preferredGenres.map((g) => g.toLowerCase()));

  const scored = pool.map((station) => {
    let score = 0;

    const featuredIndex = featuredIds.indexOf(station.id);
    if (featuredIndex !== -1) {
      score += 1000 - featuredIndex * 10;
    }

    if (station.countryCode && station.countryCode.trim().toUpperCase() === hubCountryUpper) {
      score += 300;
    }

    const stationTokens = new Set<string>([
      ...station.tags.map((t) => t.toLowerCase()),
      ...(station.moods ?? []).map((m) => m.toLowerCase()),
    ]);

    for (const genre of preferredGenreSet) {
      if (stationTokens.has(genre)) {
        score += 35;
      } else if (
        station.name.toLowerCase().includes(genre) ||
        (station.description?.toLowerCase().includes(genre) ?? false)
      ) {
        score += 15;
      }
    }

    if (station.adFreeTier === 'verified_zero_ads') {
      score += 20;
    } else if (station.adFreeTier === 'curated_protected') {
      score += 10;
    }

    if (station.streams.some((stream) => stream.codec === 'FLAC')) {
      score += 8;
    }

    return { station, score };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.station.id.localeCompare(b.station.id);
  });

  return scored.slice(0, limit).map((item) => item.station);
}

/**
 * Maps a global hub to its primary playable station plus matching local/tag stations.
 * Enforces `lobbySafeLocked` so commercial lobby mode only returns lobby-safe streams.
 */
export function resolveHubStations(
  hub: WorldRadioHub,
  stations: readonly Station[],
  lobbySafeLocked = false,
): ResolvedHubStations {
  const pool = lobbySafeLocked
    ? stations.filter((station) => station.lobbySafe === true)
    : stations;
  const matched = matchStationsForHub(hub, pool, 6);
  return {
    hub,
    primaryStation: matched[0] ?? null,
    stations: matched,
    lobbySafeRestricted: lobbySafeLocked,
  };
}

/**
 * Parse ?worldMap=1, ?worldmap=1, ?worldmap=<hubId>, and ?hub=<id> query parameters cleanly.
 */
export function parseWorldMapDeepLink(
  worldMapParam: string | null | undefined,
  hubParam?: string | null | undefined,
): WorldMapDeepLinkResult {
  const matchedExplicitHub = getWorldRadioHubById(hubParam);
  const matchedParamHub = getWorldRadioHubById(worldMapParam);
  const rawFlag = worldMapParam?.trim().toLowerCase() ?? '';
  const flagOpen = rawFlag === '1' || rawFlag === 'true' || rawFlag === 'open' || rawFlag === 'yes';
  const resolvedHub = matchedExplicitHub ?? matchedParamHub;

  return {
    open: flagOpen || resolvedHub !== null,
    hubId: resolvedHub?.id ?? null,
  };
}
