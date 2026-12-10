import type { SoundscapeMixLayer } from './types';

export type WeatherConditionCategory =
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'clear-night'
  | 'windy-overcast'
  | 'sunny-day';

export interface WeatherAmbienceInput {
  weatherCode: number;
  temperatureC: number;
  isDay: boolean;
}

export interface WeatherAmbienceRecommendation {
  category: WeatherConditionCategory;
  weatherCode: number;
  temperatureC: number;
  isDay: boolean;
  label: string;
  layers: SoundscapeMixLayer[];
}

export interface CoarseCoordinates {
  lat: number;
  lon: number;
}

/**
 * Rounds latitude and longitude to 1 decimal place (~11.1 km coarse precision)
 * so exact GPS coordinates are never stored or transmitted.
 */
export function roundCoarseCoordinates(lat: number, lon: number): CoarseCoordinates {
  const safeLat = Number.isFinite(lat) ? Math.min(90, Math.max(-90, lat)) : 0;
  const safeLon = Number.isFinite(lon) ? Math.min(180, Math.max(-180, lon)) : 0;
  const roundedLat = Math.round(safeLat * 10) / 10;
  const roundedLon = Math.round(safeLon * 10) / 10;
  return {
    lat: Object.is(roundedLat, -0) ? 0 : roundedLat,
    lon: Object.is(roundedLon, -0) ? 0 : roundedLon,
  };
}

export function getWeatherCategoryEmoji(category: WeatherConditionCategory): string {
  switch (category) {
    case 'thunderstorm':
      return '⛈️';
    case 'rain':
      return '🌧️';
    case 'snow':
      return '❄️';
    case 'clear-night':
      return '🌙';
    case 'windy-overcast':
      return '🌫️';
    case 'sunny-day':
      return '☀️';
  }
}

function isThunderstormWmo(code: number): boolean {
  return code >= 95 && code <= 99;
}

function isSnowWmo(code: number): boolean {
  return (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
}

function isRainOrDrizzleWmo(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82);
}

function isHeavyRainWmo(code: number): boolean {
  return code === 55 || code === 57 || code === 65 || code === 67 || code === 82;
}

function isWindyOrFogOrOvercastWmo(code: number): boolean {
  return code === 3 || (code >= 45 && code <= 48);
}

/**
 * Pure mapper converting Open-Meteo WMO weather code, temperature (°C), and day/night flag
 * into a 0-MB procedural Web Audio soundscape layer recommendation.
 */
export function mapWeatherToSoundscapes(
  input: WeatherAmbienceInput,
): WeatherAmbienceRecommendation {
  const weatherCode = Number.isFinite(input.weatherCode) ? Math.trunc(input.weatherCode) : 0;
  const rawTemp = Number.isFinite(input.temperatureC) ? input.temperatureC : 18;
  const temperatureC = Object.is(Math.round(rawTemp * 10) / 10, -0)
    ? 0
    : Math.round(rawTemp * 10) / 10;
  const isDay = Boolean(input.isDay);

  // 1. Thunderstorm (WMO 95–99)
  if (isThunderstormWmo(weatherCode)) {
    return {
      category: 'thunderstorm',
      weatherCode,
      temperatureC,
      isDay,
      label: 'Thunderstorm',
      layers: [
        { id: 'distant-thunder', gain: 75 },
        { id: 'soft-rain', gain: 60 },
      ],
    };
  }

  // 2. Snow WMO (71–77, 85–86)
  if (isSnowWmo(weatherCode)) {
    return {
      category: 'snow',
      weatherCode,
      temperatureC,
      isDay,
      label: 'Snow & Hearth',
      layers: [
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ],
    };
  }

  // 3. Rain / Drizzle (WMO 51–67, 80–82)
  if (isRainOrDrizzleWmo(weatherCode)) {
    const heavy = isHeavyRainWmo(weatherCode);
    return {
      category: 'rain',
      weatherCode,
      temperatureC,
      isDay,
      label: heavy ? 'Heavy Rain' : 'Soft Rain',
      layers: heavy
        ? [
            { id: 'soft-rain', gain: 75 },
            { id: 'distant-thunder', gain: 30 },
          ]
        : [{ id: 'soft-rain', gain: 75 }],
    };
  }

  // 4. Freezing / Cold (< 2°C)
  if (temperatureC < 2) {
    return {
      category: 'snow',
      weatherCode,
      temperatureC,
      isDay,
      label: 'Cold & Cozy Fireplace',
      layers: [
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ],
    };
  }

  // 5. Cold night (!isDay && temperatureC < 8°C when not thunderstorm/rain/snow-WMO)
  if (!isDay && temperatureC < 8) {
    return {
      category: 'snow',
      weatherCode,
      temperatureC,
      isDay,
      label: 'Cold & Cozy Fireplace',
      layers: [
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ],
    };
  }

  // 6. Clear warm night (!isDay, WMO 0–2, temp >= 10°C)
  if (!isDay && weatherCode >= 0 && weatherCode <= 2 && temperatureC >= 10) {
    return {
      category: 'clear-night',
      weatherCode,
      temperatureC,
      isDay,
      label: 'Clear Night Crickets',
      layers: [{ id: 'summer-crickets', gain: 65 }],
    };
  }

  // 7. Windy / Fog / Overcast (WMO 3, 45–48) or cool night (8°C..9.9°C)
  if (isWindyOrFogOrOvercastWmo(weatherCode) || !isDay) {
    const isFog = weatherCode >= 45 && weatherCode <= 48;
    return {
      category: 'windy-overcast',
      weatherCode,
      temperatureC,
      isDay,
      label: isFog ? 'Misty Coastal Surf' : 'Overcast Breeze',
      layers: isFog
        ? [
            { id: 'ocean-waves', gain: 60 },
            { id: 'mountain-creek', gain: 35 },
          ]
        : [{ id: 'ocean-waves', gain: 55 }],
    };
  }

  // 8. Sunny / Partly cloudy daytime
  return {
    category: 'sunny-day',
    weatherCode,
    temperatureC,
    isDay,
    label: 'Sunny Alpine Bistro',
    layers: [
      { id: 'mountain-creek', gain: 45 },
      { id: 'cozy-bistro', gain: 35 },
    ],
  };
}

/**
 * Positional-argument wrapper around `mapWeatherToSoundscapes` converting
 * `(wmoCode, tempC, isNight)` into a 0-MB procedural soundscape recommendation.
 */
export function mapWeatherToAmbience(
  wmoCode: number,
  tempC: number,
  isNight: boolean,
): WeatherAmbienceRecommendation {
  return mapWeatherToSoundscapes({
    weatherCode: wmoCode,
    temperatureC: tempC,
    isDay: !isNight,
  });
}
