import {
  parseSoundscapeMix,
  serializeSoundscapeMix,
} from './soundscapes';
import type { SoundscapeMixLayer } from './types';

export type CuratedMixMood = 'travel' | 'cafe' | 'cozy' | 'focus' | 'sleep';

export interface CuratedMixRecipe {
  id: string;
  name: string;
  tagline: string;
  description: string;
  mood: CuratedMixMood;
  layers: readonly SoundscapeMixLayer[];
  recommendedStationId?: string;
  recommendedStationLabel?: string;
}

export type MixRecipe = CuratedMixRecipe;

export const CURATED_MIX_RECIPES: readonly CuratedMixRecipe[] = [
  {
    id: 'night-train-to-vienna',
    name: 'Night Train to Vienna',
    tagline: 'Sleeper bogie cadence through misty rain',
    description:
      'Rhythmic sleeper-rail rumble and soft window rain — pure 0-MB transit calm or paired with Radio Swiss Classic.',
    mood: 'travel',
    layers: [
      { id: 'night-train', gain: 75 },
      { id: 'soft-rain', gain: 45 },
    ],
    recommendedStationId: 'swiss:classic',
    recommendedStationLabel: 'Radio Swiss Classic',
  },
  {
    id: 'rainy-paris-cafe',
    name: 'Rainy Paris Café',
    tagline: 'Warm bistro clinks under Left Bank drizzle',
    description:
      'Cozy Parisian terrace murmur and gentle rainfall — crafted to layer seamlessly under FIP Live eclectic grooves.',
    mood: 'cafe',
    layers: [
      { id: 'cozy-bistro', gain: 65 },
      { id: 'soft-rain', gain: 55 },
    ],
    recommendedStationId: 'fip:live',
    recommendedStationLabel: 'FIP — Live',
  },
  {
    id: 'winter-alpine-cabin',
    name: 'Winter Alpine Cabin',
    tagline: 'Crackling hearth & snowmelt mountain creek',
    description:
      'Warm timber-cabin fireplace and alpine stream breeze — effortless evening warmth with Radio Swiss Jazz.',
    mood: 'cozy',
    layers: [
      { id: 'warm-fireplace', gain: 70 },
      { id: 'mountain-creek', gain: 45 },
    ],
    recommendedStationId: 'swiss:jazz',
    recommendedStationLabel: 'Radio Swiss Jazz',
  },
  {
    id: 'tokyo-midnight-study',
    name: 'Tokyo Midnight Study',
    tagline: '40Hz gamma focus, neon rain & 0-MB Rhodes',
    description:
      'Algorithmic Lo-Fi Rhodes electric piano chords, 40Hz binaural focus carrier, and late-night rainfall — 100% offline.',
    mood: 'focus',
    layers: [
      { id: 'binaural-40hz', gain: 55 },
      { id: 'soft-rain', gain: 40 },
      { id: 'gen-lofi-rhodes', gain: 70 },
    ],
  },
  {
    id: 'red-eye-flight-shield',
    name: 'Red-Eye Flight Shield',
    tagline: 'Pressurized cabin cocoon for 35,000 ft rest',
    description:
      'Smooth aircraft fuselage hum reinforced with deep brown noise to mask cabin chatter and galley clatter.',
    mood: 'travel',
    layers: [
      { id: 'cabin-flight', gain: 85 },
      { id: 'brown-noise', gain: 40 },
    ],
  },
  {
    id: 'hostel-dorm-deep-sleep',
    name: 'Hostel Dorm Deep Sleep',
    tagline: 'Triple-layer bunkroom acoustic blackout',
    description:
      'Heavy brown sub-masking, balanced pink hotel shelf, and 4Hz theta sleep entrainment for shared dorms.',
    mood: 'sleep',
    layers: [
      { id: 'brown-noise', gain: 80 },
      { id: 'pink-noise', gain: 45 },
      { id: 'binaural-4hz-sleep', gain: 35 },
    ],
  },
  {
    id: 'vinyl-morning-coffee',
    name: 'Vinyl Morning Coffee',
    tagline: 'Analog turntable dust & espresso murmur',
    description:
      'Warm vinyl surface crackle and morning café clinks — sublime layered over Radio Paradise Mellow FLAC.',
    mood: 'cafe',
    layers: [
      { id: 'vinyl-crackle', gain: 60 },
      { id: 'cozy-bistro', gain: 45 },
    ],
    recommendedStationId: 'radioparadise:mellow',
    recommendedStationLabel: 'Radio Paradise — Mellow Mix',
  },
] as const;

export function getCuratedMixRecipeById(id: string | null | undefined): MixRecipe | null {
  if (!id || typeof id !== 'string') return null;
  const normalized = id.trim().toLowerCase();
  if (!normalized) return null;
  return CURATED_MIX_RECIPES.find((recipe) => recipe.id.toLowerCase() === normalized) ?? null;
}

const SAFE_MIX_STATION_ID_REGEX = /^[A-Za-z0-9:._-]{1,120}$/;
const FORBIDDEN_STATION_SCHEME_REGEX = /^(?:javascript|data|vbscript|file|https?|ftp):/i;

export function sanitizeMixStationId(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === 'soundscape:mix') return null;
  if (!SAFE_MIX_STATION_ID_REGEX.test(trimmed)) return null;
  if (FORBIDDEN_STATION_SCHEME_REGEX.test(trimmed)) return null;
  return trimmed;
}

export function parseTogetherFlag(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export interface MixRecipeParamInput {
  mix?: string | null;
  station?: string | null;
  overlay?: string | null;
  recipe?: string | null;
}

export interface ParsedMixRecipeParams {
  mode: 'mix' | 'station-overlay' | 'station' | 'none';
  mixLayers: SoundscapeMixLayer[];
  stationId: string | null;
  overlayLayers: SoundscapeMixLayer[];
}

export interface ParsedMixShareParams extends ParsedMixRecipeParams {
  recipeId: string | null;
  recipe: MixRecipe | null;
}

function extractRawMixParams(
  input: string | URL | URLSearchParams | MixRecipeParamInput | null | undefined,
): MixRecipeParamInput {
  if (!input) {
    return {};
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return {};
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      try {
        const parsedUrl = new URL(trimmed);
        return {
          mix: parsedUrl.searchParams.get('mix'),
          station: parsedUrl.searchParams.get('station'),
          overlay: parsedUrl.searchParams.get('overlay'),
          recipe: parsedUrl.searchParams.get('recipe'),
        };
      } catch {
        return {};
      }
    }
    const withoutHash = trimmed.split('#')[0] ?? '';
    const qIdx = withoutHash.indexOf('?');
    const querySlice = qIdx !== -1 ? withoutHash.slice(qIdx + 1) : withoutHash;
    const params = new URLSearchParams(querySlice);
    return {
      mix: params.get('mix'),
      station: params.get('station'),
      overlay: params.get('overlay'),
      recipe: params.get('recipe'),
    };
  }
  if (typeof URL !== 'undefined' && input instanceof URL) {
    return {
      mix: input.searchParams.get('mix'),
      station: input.searchParams.get('station'),
      overlay: input.searchParams.get('overlay'),
      recipe: input.searchParams.get('recipe'),
    };
  }
  if (typeof URLSearchParams !== 'undefined' && input instanceof URLSearchParams) {
    return {
      mix: input.get('mix'),
      station: input.get('station'),
      overlay: input.get('overlay'),
      recipe: input.get('recipe'),
    };
  }
  const obj = input as MixRecipeParamInput;
  return {
    mix: obj.mix,
    station: obj.station,
    overlay: obj.overlay,
    recipe: obj.recipe,
  };
}

/**
 * Parses and strictly validates shareable mix query parameters supporting pure procedural mixes
 * (`?mix=...`), live radio + ambience overlays (`?station=...&overlay=...` or `?station=...&mix=...`),
 * and curated recipe deep-links (`?recipe=<id>`) against `VALID_SOUNDSCAPE_IDS` and `MAX_SOUNDSCAPE_MIX_LAYERS`.
 */
export function parseMixRecipeParams(
  input: string | URL | URLSearchParams | MixRecipeParamInput | null | undefined,
): ParsedMixRecipeParams {
  const raw = extractRawMixParams(input);
  const matchedRecipe = getCuratedMixRecipeById(raw.recipe);
  const explicitStation = sanitizeMixStationId(raw.station);
  const hasExplicitInvalidStation =
    typeof raw.station === 'string' && raw.station.trim().length > 0 && explicitStation === null;
  const stationId =
    explicitStation ??
    (!hasExplicitInvalidStation && matchedRecipe?.recommendedStationId
      ? sanitizeMixStationId(matchedRecipe.recommendedStationId)
      : null);

  let overlayLayers = parseSoundscapeMix(raw.overlay);
  let mixLayers = parseSoundscapeMix(raw.mix);

  if (stationId && overlayLayers.length === 0 && mixLayers.length > 0) {
    overlayLayers = mixLayers;
    mixLayers = [];
  } else if (matchedRecipe && overlayLayers.length === 0 && mixLayers.length === 0) {
    const recipeLayers = matchedRecipe.layers.map((layer) => ({ ...layer }));
    if (stationId) {
      overlayLayers = recipeLayers;
    } else {
      mixLayers = recipeLayers;
    }
  }

  let mode: ParsedMixRecipeParams['mode'] = 'none';
  if (stationId && overlayLayers.length > 0) {
    mode = 'station-overlay';
  } else if (mixLayers.length > 0) {
    mode = 'mix';
  } else if (stationId) {
    mode = 'station';
  }

  return {
    mode,
    mixLayers,
    stationId,
    overlayLayers,
  };
}

/**
 * Parses shareable mix query parameters including resolved curated recipe metadata (`recipeId`, `recipe`).
 */
export function parseMixShareParams(
  searchParams: string | URL | URLSearchParams | MixRecipeParamInput | null | undefined,
): ParsedMixShareParams {
  const raw = extractRawMixParams(searchParams);
  const matchedRecipe = getCuratedMixRecipeById(raw.recipe);
  const parsed = parseMixRecipeParams(searchParams);
  return {
    ...parsed,
    recipeId: matchedRecipe?.id ?? null,
    recipe: matchedRecipe,
  };
}

export interface EncodeMixShareState {
  stationId?: string | null;
  mixLayers?: readonly SoundscapeMixLayer[];
  overlayLayers?: readonly SoundscapeMixLayer[];
  recipeId?: string | null;
  lobbySafe?: boolean;
  stay?: string | null;
}

function isMixRecipe(value: MixRecipe | EncodeMixShareState): value is MixRecipe {
  return 'id' in value && 'layers' in value && Array.isArray(value.layers);
}

/**
 * Encodes a `MixRecipe` or player mix state into canonical `URLSearchParams`
 * (`station`, `mix`, `recipe`, plus optional `preset=lobby-safe` and `stay`).
 */
export function encodeMixShareParams(
  recipeOrState: MixRecipe | EncodeMixShareState,
): URLSearchParams {
  const params = new URLSearchParams();

  if (isMixRecipe(recipeOrState)) {
    params.set('recipe', recipeOrState.id);
    const stationId = sanitizeMixStationId(recipeOrState.recommendedStationId);
    if (stationId) {
      params.set('station', stationId);
    }
    const serialized = serializeSoundscapeMix(recipeOrState.layers);
    if (serialized) {
      params.set('mix', serialized);
    }
    return params;
  }

  const lobbySafe = recipeOrState.lobbySafe === true;
  const rawStationId = sanitizeMixStationId(recipeOrState.stationId);
  const effectiveStationId =
    rawStationId && (!lobbySafe || rawStationId.toLowerCase().startsWith('soundscape:'))
      ? rawStationId
      : null;

  const serializedOverlay = recipeOrState.overlayLayers
    ? serializeSoundscapeMix(recipeOrState.overlayLayers)
    : '';
  const serializedMix = recipeOrState.mixLayers
    ? serializeSoundscapeMix(recipeOrState.mixLayers)
    : '';
  const combinedLayers = serializedOverlay || serializedMix;

  if (effectiveStationId) {
    params.set('station', effectiveStationId);
  }
  if (combinedLayers) {
    params.set('mix', combinedLayers);
  }

  const matchedRecipe = getCuratedMixRecipeById(recipeOrState.recipeId);
  if (matchedRecipe) {
    params.set('recipe', matchedRecipe.id);
  }

  if (lobbySafe) {
    params.set('preset', 'lobby-safe');
  }

  if (recipeOrState.stay && recipeOrState.stay.trim().length > 0) {
    params.set('stay', recipeOrState.stay.trim());
  }

  return params;
}

export interface ShareableMixUrlOptions {
  baseUrl?: string;
  mixLayers?: readonly SoundscapeMixLayer[];
  stationId?: string | null;
  overlayLayers?: readonly SoundscapeMixLayer[];
  recipeId?: string | null;
  lobbySafe?: boolean;
  stay?: string | null;
  together?: boolean;
}

/**
 * Builds a canonical shareable deep-link URL for either a pure 0-MB soundscape mix (`?mix=...`)
 * or a live radio station with procedural ambience overlay (`?station=...&overlay=...`),
 * optionally including `&recipe=<id>`.
 */
export function buildShareableMixUrl(options: ShareableMixUrlOptions): string {
  const rawBase = (options.baseUrl ?? 'https://ez2listen.com').trim() || 'https://ez2listen.com';
  const cleanBase = rawBase.replace(/[?#].*$/, '').replace(/\/+$/, '');
  const hasPath = /^https?:\/\/[^/]+\/.+/.test(cleanBase);

  const lobbySafe = options.lobbySafe === true;
  const rawStationId = sanitizeMixStationId(options.stationId);
  const effectiveStationId =
    rawStationId && (!lobbySafe || rawStationId.toLowerCase().startsWith('soundscape:'))
      ? rawStationId
      : null;

  const serializedOverlay = options.overlayLayers
    ? serializeSoundscapeMix(options.overlayLayers)
    : '';
  const serializedMix = options.mixLayers ? serializeSoundscapeMix(options.mixLayers) : '';

  const queryParts: string[] = [];
  if (effectiveStationId && serializedOverlay) {
    queryParts.push(`station=${effectiveStationId}`, `overlay=${serializedOverlay}`);
  } else if (serializedMix) {
    queryParts.push(`mix=${serializedMix}`);
  } else if (effectiveStationId) {
    queryParts.push(`station=${effectiveStationId}`);
  } else if (serializedOverlay) {
    queryParts.push(`mix=${serializedOverlay}`);
  }

  const matchedRecipe = getCuratedMixRecipeById(options.recipeId);
  if (matchedRecipe) {
    queryParts.push(`recipe=${matchedRecipe.id}`);
  }

  if (queryParts.length === 0) {
    if (!lobbySafe) {
      return cleanBase;
    }
    queryParts.push('preset=lobby-safe');
  } else if (lobbySafe) {
    queryParts.push('preset=lobby-safe');
  }

  if (options.together === true && !lobbySafe && queryParts.length > 0) {
    queryParts.push('together=1');
  }

  if (options.stay && options.stay.trim().length > 0) {
    queryParts.push(`stay=${encodeURIComponent(options.stay.trim())}`);
  }

  const query = queryParts.join('&');
  return hasPath ? `${cleanBase}?${query}` : `${cleanBase}/?${query}`;
}
