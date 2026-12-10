import { describe, expect, it } from 'vitest';
import {
  VALID_SOUNDSCAPE_IDS,
  getWeatherCategoryEmoji,
  isSoundscapeId,
  mapWeatherToAmbience,
  mapWeatherToSoundscapes,
  roundCoarseCoordinates,
} from '../src/index';

describe('weather-ambience', () => {
  describe('roundCoarseCoordinates', () => {
    it('rounds exact GPS coordinates to 1 decimal place (~11 km privacy precision)', () => {
      expect(roundCoarseCoordinates(44.426767, 26.102538)).toEqual({
        lat: 44.4,
        lon: 26.1,
      });
      expect(roundCoarseCoordinates(48.856614, 2.352222)).toEqual({
        lat: 48.9,
        lon: 2.4,
      });
      expect(roundCoarseCoordinates(-33.86882, 151.20929)).toEqual({
        lat: -33.9,
        lon: 151.2,
      });
    });

    it('clamps out-of-range inputs and normalizes -0 to 0', () => {
      expect(roundCoarseCoordinates(-0.04, -0.01)).toEqual({
        lat: 0,
        lon: 0,
      });
      expect(roundCoarseCoordinates(120, -210)).toEqual({
        lat: 90,
        lon: -180,
      });
      expect(roundCoarseCoordinates(Number.NaN, Number.POSITIVE_INFINITY)).toEqual({
        lat: 0,
        lon: 0,
      });
    });
  });

  describe('mapWeatherToSoundscapes', () => {
    it('maps rain and drizzle WMO codes (51–67, 80–82) to soft-rain (+ subtle distant-thunder when heavy)', () => {
      const lightRain = mapWeatherToSoundscapes({
        weatherCode: 61,
        temperatureC: 14.2,
        isDay: true,
      });
      expect(lightRain.category).toBe('rain');
      expect(lightRain.layers).toEqual([{ id: 'soft-rain', gain: 75 }]);

      const heavyRain = mapWeatherToSoundscapes({
        weatherCode: 65,
        temperatureC: 11.8,
        isDay: false,
      });
      expect(heavyRain.category).toBe('rain');
      expect(heavyRain.layers).toEqual([
        { id: 'soft-rain', gain: 75 },
        { id: 'distant-thunder', gain: 30 },
      ]);

      const violentShowers = mapWeatherToSoundscapes({
        weatherCode: 82,
        temperatureC: 16,
        isDay: true,
      });
      expect(violentShowers.category).toBe('rain');
      expect(violentShowers.layers.map((l) => l.id)).toEqual(['soft-rain', 'distant-thunder']);
    });

    it('maps thunderstorm WMO codes (95–99) to distant-thunder + soft-rain', () => {
      for (const code of [95, 96, 99]) {
        const rec = mapWeatherToSoundscapes({
          weatherCode: code,
          temperatureC: 19.5,
          isDay: false,
        });
        expect(rec.category).toBe('thunderstorm');
        expect(rec.layers).toEqual([
          { id: 'distant-thunder', gain: 75 },
          { id: 'soft-rain', gain: 60 },
        ]);
      }
    });

    it('maps snow WMO codes (71–77, 85–86) and cold temperatures (< 2°C) to warm-fireplace + mountain-creek', () => {
      const snowWmo = mapWeatherToSoundscapes({
        weatherCode: 73,
        temperatureC: 0.5,
        isDay: true,
      });
      expect(snowWmo.category).toBe('snow');
      expect(snowWmo.layers).toEqual([
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ]);

      const coldClearNight = mapWeatherToSoundscapes({
        weatherCode: 0,
        temperatureC: -3.4,
        isDay: false,
      });
      expect(coldClearNight.category).toBe('snow');
      expect(coldClearNight.temperatureC).toBe(-3.4);
      expect(coldClearNight.layers).toEqual([
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ]);
    });

    it('maps clear warm nights (!isDay, WMO 0–2, temp >= 10°C) to summer-crickets', () => {
      const warmNight = mapWeatherToSoundscapes({
        weatherCode: 1,
        temperatureC: 18.3,
        isDay: false,
      });
      expect(warmNight.category).toBe('clear-night');
      expect(warmNight.layers).toEqual([{ id: 'summer-crickets', gain: 65 }]);
    });

    it('maps windy, fog, and overcast WMO codes (3, 45–48) to coastal/creek ambience', () => {
      const overcast = mapWeatherToSoundscapes({
        weatherCode: 3,
        temperatureC: 15,
        isDay: true,
      });
      expect(overcast.category).toBe('windy-overcast');
      expect(overcast.layers).toEqual([{ id: 'ocean-waves', gain: 55 }]);

      const foggy = mapWeatherToSoundscapes({
        weatherCode: 45,
        temperatureC: 9,
        isDay: true,
      });
      expect(foggy.category).toBe('windy-overcast');
      expect(foggy.layers).toEqual([
        { id: 'ocean-waves', gain: 60 },
        { id: 'mountain-creek', gain: 35 },
      ]);
    });

    it('maps sunny / partly cloudy daytime to subtle mountain-creek + cozy-bistro', () => {
      const sunny = mapWeatherToSoundscapes({
        weatherCode: 0,
        temperatureC: 22.4,
        isDay: true,
      });
      expect(sunny.category).toBe('sunny-day');
      expect(sunny.layers).toEqual([
        { id: 'mountain-creek', gain: 45 },
        { id: 'cozy-bistro', gain: 35 },
      ]);
    });

    it('always produces valid SoundscapeIds registered in VALID_SOUNDSCAPE_IDS across representative inputs', () => {
      const samples = [
        { weatherCode: 0, temperatureC: 24, isDay: true },
        { weatherCode: 0, temperatureC: 15, isDay: false },
        { weatherCode: 0, temperatureC: 6, isDay: false },
        { weatherCode: 1, temperatureC: -5, isDay: true },
        { weatherCode: 3, temperatureC: 12, isDay: true },
        { weatherCode: 48, temperatureC: 7, isDay: false },
        { weatherCode: 53, temperatureC: 11, isDay: true },
        { weatherCode: 65, temperatureC: 10, isDay: false },
        { weatherCode: 75, temperatureC: -2, isDay: true },
        { weatherCode: 85, temperatureC: -1, isDay: false },
        { weatherCode: 95, temperatureC: 21, isDay: false },
      ];

      for (const sample of samples) {
        const result = mapWeatherToSoundscapes(sample);
        expect(result.layers.length).toBeGreaterThan(0);
        for (const layer of result.layers) {
          expect(isSoundscapeId(layer.id)).toBe(true);
          expect(VALID_SOUNDSCAPE_IDS.has(layer.id)).toBe(true);
          expect(layer.gain).toBeGreaterThan(0);
          expect(layer.gain).toBeLessThanOrEqual(100);
        }
        expect(getWeatherCategoryEmoji(result.category).length).toBeGreaterThan(0);
      }
    });

    it('maps cold nights (< 8°C when not thunderstorm/rain/snow-WMO) to warm-fireplace + mountain-creek', () => {
      const clearColdNight = mapWeatherToSoundscapes({
        weatherCode: 0,
        temperatureC: 5.5,
        isDay: false,
      });
      expect(clearColdNight.category).toBe('snow');
      expect(clearColdNight.layers).toEqual([
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ]);

      const foggyColdNight = mapWeatherToSoundscapes({
        weatherCode: 45,
        temperatureC: 7.9,
        isDay: false,
      });
      expect(foggyColdNight.category).toBe('snow');
      expect(foggyColdNight.layers).toEqual([
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ]);

      // At exactly 8°C at night (clear), it does not trigger cold-night fireplace
      const thresholdNight = mapWeatherToSoundscapes({
        weatherCode: 0,
        temperatureC: 8,
        isDay: false,
      });
      expect(thresholdNight.category).toBe('windy-overcast');
      expect(thresholdNight.layers).toEqual([{ id: 'ocean-waves', gain: 55 }]);

      // Daytime at 5.5°C clear stays sunny-day (only < 2°C triggers daytime cold fireplace)
      const coolClearDay = mapWeatherToSoundscapes({
        weatherCode: 0,
        temperatureC: 5.5,
        isDay: true,
      });
      expect(coolClearDay.category).toBe('sunny-day');
    });

    it('covers all WMO buckets, temperature thresholds, and day/night variants via mapWeatherToAmbience', () => {
      // Clear day (WMO 0..2, isNight=false)
      const clearDay = mapWeatherToAmbience(2, 21, false);
      expect(clearDay.isDay).toBe(true);
      expect(clearDay.category).toBe('sunny-day');

      // Freezing day (< 2°C, isNight=false)
      const freezingDay = mapWeatherToAmbience(1, 1.9, false);
      expect(freezingDay.isDay).toBe(true);
      expect(freezingDay.category).toBe('snow');
      expect(freezingDay.layers[0]?.id).toBe('warm-fireplace');

      // Cold night (< 8°C, isNight=true)
      const coldNight = mapWeatherToAmbience(3, 6.2, true);
      expect(coldNight.isDay).toBe(false);
      expect(coldNight.category).toBe('snow');
      expect(coldNight.layers).toEqual([
        { id: 'warm-fireplace', gain: 75 },
        { id: 'mountain-creek', gain: 40 },
      ]);

      // Clear warm night (>= 10°C, isNight=true)
      const warmNight = mapWeatherToAmbience(0, 10, true);
      expect(warmNight.isDay).toBe(false);
      expect(warmNight.category).toBe('clear-night');
      expect(warmNight.layers).toEqual([{ id: 'summer-crickets', gain: 65 }]);

      // Drizzle (WMO 51) & heavy drizzle (WMO 57)
      expect(mapWeatherToAmbience(51, 4, true).category).toBe('rain');
      expect(mapWeatherToAmbience(57, 4, true).layers.map((l) => l.id)).toEqual([
        'soft-rain',
        'distant-thunder',
      ]);

      // Snow showers (WMO 86) & thunderstorm with hail (WMO 99)
      expect(mapWeatherToAmbience(86, -1, false).category).toBe('snow');
      expect(mapWeatherToAmbience(99, 5, true).category).toBe('thunderstorm');
    });
  });
});
