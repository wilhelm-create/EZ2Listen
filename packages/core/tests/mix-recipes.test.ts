import { describe, expect, it } from 'vitest';
import {
  CURATED_MIX_RECIPES,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  VALID_SOUNDSCAPE_IDS,
  buildShareableMixUrl,
  encodeMixShareParams,
  generateQrMatrix,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  parseMixRecipeParams,
  parseMixShareParams,
  parseTogetherFlag,
  type MixRecipe,
} from '../src/index';

describe('CURATED_MIX_RECIPES catalog & provider station ID verification', () => {
  const allProviderStationIds = new Set(
    [
      ...getRadioParadiseStations(),
      ...getCuratedZeroAdStations(),
      ...getSomaFmFallbackStations(),
    ].map((station) => station.id),
  );

  it('defines all 7 personality-rich curated mix recipes with valid soundscape IDs and verified station IDs', () => {
    expect(CURATED_MIX_RECIPES).toHaveLength(7);

    const names = CURATED_MIX_RECIPES.map((recipe) => recipe.name);
    expect(names).toEqual([
      'Night Train to Vienna',
      'Rainy Paris Café',
      'Winter Alpine Cabin',
      'Tokyo Midnight Study',
      'Red-Eye Flight Shield',
      'Hostel Dorm Deep Sleep',
      'Vinyl Morning Coffee',
    ]);

    for (const recipe of CURATED_MIX_RECIPES) {
      expect(recipe.id.trim().length).toBeGreaterThan(0);
      expect(recipe.tagline.trim().length).toBeGreaterThan(0);
      expect(recipe.description.trim().length).toBeGreaterThan(0);
      expect(recipe.layers.length).toBeGreaterThanOrEqual(1);
      expect(recipe.layers.length).toBeLessThanOrEqual(MAX_SOUNDSCAPE_MIX_LAYERS);

      for (const layer of recipe.layers) {
        expect(VALID_SOUNDSCAPE_IDS.has(layer.id)).toBe(true);
        expect(layer.gain).toBeGreaterThanOrEqual(0);
        expect(layer.gain).toBeLessThanOrEqual(100);
      }

      if (recipe.recommendedStationId) {
        expect(
          allProviderStationIds.has(recipe.recommendedStationId),
          `Station ID "${recipe.recommendedStationId}" for "${recipe.name}" must exist in core providers`,
        ).toBe(true);
      }
    }
  });

  it('matches exact layer gains and paired stations for each curated recipe', () => {
    const byName = new Map(CURATED_MIX_RECIPES.map((recipe) => [recipe.name, recipe]));

    const vienna = byName.get('Night Train to Vienna')!;
    expect(vienna.layers).toEqual([
      { id: 'night-train', gain: 75 },
      { id: 'soft-rain', gain: 45 },
    ]);
    expect(vienna.recommendedStationId).toBe('swiss:classic');

    const paris = byName.get('Rainy Paris Café')!;
    expect(paris.layers).toEqual([
      { id: 'cozy-bistro', gain: 65 },
      { id: 'soft-rain', gain: 55 },
    ]);
    expect(paris.recommendedStationId).toBe('fip:live');

    const alpine = byName.get('Winter Alpine Cabin')!;
    expect(alpine.layers).toEqual([
      { id: 'warm-fireplace', gain: 70 },
      { id: 'mountain-creek', gain: 45 },
    ]);
    expect(alpine.recommendedStationId).toBe('swiss:jazz');

    const tokyo = byName.get('Tokyo Midnight Study')!;
    expect(tokyo.layers).toEqual([
      { id: 'binaural-40hz', gain: 55 },
      { id: 'soft-rain', gain: 40 },
      { id: 'gen-lofi-rhodes', gain: 70 },
    ]);
    expect(tokyo.recommendedStationId).toBeUndefined();

    const redEye = byName.get('Red-Eye Flight Shield')!;
    expect(redEye.layers).toEqual([
      { id: 'cabin-flight', gain: 85 },
      { id: 'brown-noise', gain: 40 },
    ]);
    expect(redEye.recommendedStationId).toBeUndefined();

    const dorm = byName.get('Hostel Dorm Deep Sleep')!;
    expect(dorm.layers).toEqual([
      { id: 'brown-noise', gain: 80 },
      { id: 'pink-noise', gain: 45 },
      { id: 'binaural-4hz-sleep', gain: 35 },
    ]);
    expect(dorm.recommendedStationId).toBeUndefined();

    const vinyl = byName.get('Vinyl Morning Coffee')!;
    expect(vinyl.layers).toEqual([
      { id: 'vinyl-crackle', gain: 60 },
      { id: 'cozy-bistro', gain: 45 },
    ]);
    expect(vinyl.recommendedStationId).toBe('radioparadise:mellow');
  });
});

describe('parseMixRecipeParams & buildShareableMixUrl', () => {
  it('parses pure ?mix= and ?station=...&overlay=... across strings, URL, URLSearchParams, and objects', () => {
    const pureFromUrl = parseMixRecipeParams(
      'https://ez2listen.com/?mix=binaural-40hz:55,soft-rain:40,gen-lofi-rhodes:70',
    );
    expect(pureFromUrl).toEqual({
      mode: 'mix',
      mixLayers: [
        { id: 'binaural-40hz', gain: 55 },
        { id: 'soft-rain', gain: 40 },
        { id: 'gen-lofi-rhodes', gain: 70 },
      ],
      stationId: null,
      overlayLayers: [],
    });

    const overlayFromQuery = parseMixRecipeParams(
      '?station=fip:live&overlay=soft-rain:65,cozy-bistro:35',
    );
    expect(overlayFromQuery).toEqual({
      mode: 'station-overlay',
      mixLayers: [],
      stationId: 'fip:live',
      overlayLayers: [
        { id: 'soft-rain', gain: 65 },
        { id: 'cozy-bistro', gain: 35 },
      ],
    });

    const overlayFromSearchParams = parseMixRecipeParams(
      new URLSearchParams('station=radioparadise%3Amellow&overlay=vinyl-crackle%3A60%2Ccozy-bistro%3A45'),
    );
    expect(overlayFromSearchParams).toEqual({
      mode: 'station-overlay',
      mixLayers: [],
      stationId: 'radioparadise:mellow',
      overlayLayers: [
        { id: 'vinyl-crackle', gain: 60 },
        { id: 'cozy-bistro', gain: 45 },
      ],
    });

    const fromUrlInstance = parseMixRecipeParams(
      new URL('https://ez2listen.com/ro?station=swiss:jazz&overlay=warm-fireplace:70,mountain-creek:45'),
    );
    expect(fromUrlInstance.mode).toBe('station-overlay');
    expect(fromUrlInstance.stationId).toBe('swiss:jazz');
    expect(fromUrlInstance.overlayLayers).toEqual([
      { id: 'warm-fireplace', gain: 70 },
      { id: 'mountain-creek', gain: 45 },
    ]);

    expect(parseMixRecipeParams(null)).toEqual({
      mode: 'none',
      mixLayers: [],
      stationId: null,
      overlayLayers: [],
    });
  });

  it('strictly validates soundscape IDs, clamps gains 0..100, limits to 4 unique layers, and rejects unsafe station IDs', () => {
    const validated = parseMixRecipeParams({
      station: 'swiss:classic',
      overlay:
        'night-train:145,soft-rain:-25,unknown-sound:50,night-train:10,vinyl-crackle:0,warm-fireplace:33.6,brown-noise:90',
    });

    expect(validated.mode).toBe('station-overlay');
    expect(validated.stationId).toBe('swiss:classic');
    expect(validated.overlayLayers).toEqual([
      { id: 'night-train', gain: 100 },
      { id: 'soft-rain', gain: 0 },
      { id: 'vinyl-crackle', gain: 0 },
      { id: 'warm-fireplace', gain: 34 },
    ]);

    for (const badStation of [
      'javascript:alert(1)',
      'javascript:void',
      'https://evil.example/stream',
      '<script>alert(1)</script>',
      'soundscape:mix',
      'station with spaces',
      'x'.repeat(130),
      '   ',
    ]) {
      const parsed = parseMixRecipeParams({
        station: badStation,
        overlay: 'soft-rain:50',
      });
      expect(parsed.stationId).toBeNull();
      expect(parsed.mode).toBe('none');
    }
  });

  it('builds canonical shareable URLs and round-trips every curated recipe cleanly with scannable QR generation', () => {
    const pureMixUrl = buildShareableMixUrl({
      mixLayers: [
        { id: 'binaural-40hz', gain: 55 },
        { id: 'soft-rain', gain: 40 },
        { id: 'gen-lofi-rhodes', gain: 70 },
      ],
    });
    expect(pureMixUrl).toBe(
      'https://ez2listen.com/?mix=binaural-40hz:55,soft-rain:40,gen-lofi-rhodes:70',
    );

    const radioOverlayUrl = buildShareableMixUrl({
      stationId: 'fip:live',
      overlayLayers: [
        { id: 'cozy-bistro', gain: 65 },
        { id: 'soft-rain', gain: 55 },
      ],
    });
    expect(radioOverlayUrl).toBe(
      'https://ez2listen.com/?station=fip:live&overlay=cozy-bistro:65,soft-rain:55',
    );

    // Lobby-safe strips commercial/non-lobby-safe station IDs and appends preset=lobby-safe
    const lobbySafeFallback = buildShareableMixUrl({
      stationId: 'fip:live',
      overlayLayers: [{ id: 'soft-rain', gain: 55 }],
      lobbySafe: true,
    });
    expect(lobbySafeFallback).toBe('https://ez2listen.com/?mix=soft-rain:55&preset=lobby-safe');

    // Locale path baseUrl support
    const localizedUrl = buildShareableMixUrl({
      baseUrl: 'https://ez2listen.com/ro',
      stationId: 'swiss:jazz',
      overlayLayers: [
        { id: 'warm-fireplace', gain: 130 },
        { id: 'mountain-creek', gain: -10 },
      ],
    });
    expect(localizedUrl).toBe(
      'https://ez2listen.com/ro?station=swiss:jazz&overlay=warm-fireplace:100,mountain-creek:0',
    );

    // Round-trip & QR matrix generation for all 7 curated recipes
    for (const recipe of CURATED_MIX_RECIPES) {
      const url = recipe.recommendedStationId
        ? buildShareableMixUrl({
            stationId: recipe.recommendedStationId,
            overlayLayers: recipe.layers,
          })
        : buildShareableMixUrl({
            mixLayers: recipe.layers,
          });

      const roundTripped = parseMixRecipeParams(url);
      if (recipe.recommendedStationId) {
        expect(roundTripped.mode).toBe('station-overlay');
        expect(roundTripped.stationId).toBe(recipe.recommendedStationId);
        expect(roundTripped.overlayLayers).toEqual(recipe.layers);
      } else {
        expect(roundTripped.mode).toBe('mix');
        expect(roundTripped.mixLayers).toEqual(recipe.layers);
      }

      const qr = generateQrMatrix(url, { ecc: 'M' });
      expect(qr.length).toBeGreaterThanOrEqual(25);
      expect(qr[0]?.length).toBe(qr.length);
    }
  });
});

describe('encodeMixShareParams & parseMixShareParams (?recipe= & ?station=&mix=)', () => {
  it('round-trips every Curated MixRecipe via encodeMixShareParams and parseMixShareParams', () => {
    for (const recipe of CURATED_MIX_RECIPES as readonly MixRecipe[]) {
      const encoded = encodeMixShareParams(recipe);
      expect(encoded.get('recipe')).toBe(recipe.id);

      const parsed = parseMixShareParams(encoded);
      expect(parsed.recipeId).toBe(recipe.id);
      expect(parsed.recipe?.id).toBe(recipe.id);

      if (recipe.recommendedStationId) {
        expect(parsed.mode).toBe('station-overlay');
        expect(parsed.stationId).toBe(recipe.recommendedStationId);
        expect(parsed.overlayLayers).toEqual(recipe.layers);
      } else {
        expect(parsed.mode).toBe('mix');
        expect(parsed.mixLayers).toEqual(recipe.layers);
      }
    }
  });

  it('resolves ?recipe=<id> alone and ?station=<slug>&mix=<layers> in both parseMixShareParams and parseMixRecipeParams', () => {
    const byRecipeAlone = parseMixShareParams('https://ez2listen.com/?recipe=rainy-paris-cafe');
    expect(byRecipeAlone.mode).toBe('station-overlay');
    expect(byRecipeAlone.stationId).toBe('fip:live');
    expect(byRecipeAlone.overlayLayers).toEqual([
      { id: 'cozy-bistro', gain: 65 },
      { id: 'soft-rain', gain: 55 },
    ]);
    expect(byRecipeAlone.recipeId).toBe('rainy-paris-cafe');

    const pureRecipeAlone = parseMixRecipeParams('?recipe=tokyo-midnight-study');
    expect(pureRecipeAlone).toEqual({
      mode: 'mix',
      mixLayers: [
        { id: 'binaural-40hz', gain: 55 },
        { id: 'soft-rain', gain: 40 },
        { id: 'gen-lofi-rhodes', gain: 70 },
      ],
      stationId: null,
      overlayLayers: [],
    });

    const stationAndMix = parseMixShareParams('?station=swiss:classic&mix=night-train:150,soft-rain:-5,bad-id:50');
    expect(stationAndMix.mode).toBe('station-overlay');
    expect(stationAndMix.stationId).toBe('swiss:classic');
    expect(stationAndMix.overlayLayers).toEqual([
      { id: 'night-train', gain: 100 },
      { id: 'soft-rain', gain: 0 },
    ]);
    expect(stationAndMix.recipeId).toBeNull();
    expect(stationAndMix.recipe).toBeNull();
  });

  it('encodes custom state with lobbySafe stripping and optional recipeId in buildShareableMixUrl', () => {
    const encodedState = encodeMixShareParams({
      stationId: 'fip:live',
      overlayLayers: [{ id: 'soft-rain', gain: 65 }],
      recipeId: 'rainy-paris-cafe',
      lobbySafe: true,
    });
    expect(encodedState.get('station')).toBeNull();
    expect(encodedState.get('mix')).toBe('soft-rain:65');
    expect(encodedState.get('recipe')).toBe('rainy-paris-cafe');
    expect(encodedState.get('preset')).toBe('lobby-safe');

    const urlWithRecipe = buildShareableMixUrl({
      stationId: 'swiss:classic',
      overlayLayers: [
        { id: 'night-train', gain: 75 },
        { id: 'soft-rain', gain: 45 },
      ],
      recipeId: 'night-train-to-vienna',
    });
    expect(urlWithRecipe).toBe(
      'https://ez2listen.com/?station=swiss:classic&overlay=night-train:75,soft-rain:45&recipe=night-train-to-vienna',
    );
    expect(parseMixShareParams(urlWithRecipe).recipeId).toBe('night-train-to-vienna');
  });

  it('appends together=1 only when requested and non-lobby-safe, and parses together flag', () => {
    expect(
      buildShareableMixUrl({
        stationId: 'radioparadise:main',
        together: true,
      }),
    ).toBe('https://ez2listen.com/?station=radioparadise:main&together=1');

    expect(
      buildShareableMixUrl({
        stationId: 'radioparadise:main',
      }),
    ).toBe('https://ez2listen.com/?station=radioparadise:main');

    expect(
      buildShareableMixUrl({
        stationId: 'soundscape:soft-rain',
        lobbySafe: true,
        together: true,
      }),
    ).toBe('https://ez2listen.com/?station=soundscape:soft-rain&preset=lobby-safe');

    expect(parseTogetherFlag('1')).toBe(true);
    expect(parseTogetherFlag('true')).toBe(true);
    expect(parseTogetherFlag('YES')).toBe(true);
    expect(parseTogetherFlag('0')).toBe(false);
    expect(parseTogetherFlag(null)).toBe(false);
  });
});
