import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getRadioParadiseStations, getSoundscapeStations } from '@ez2listen/core';
import {
  buildCommandPaletteResults,
  parseQuickCommand,
} from '../src/lib/command-palette';
import {
  isDocumentPipSupported,
  openDocumentPipMiniPlayer,
  type DocumentPipCapableWindow,
  type DocumentPipMiniPlayerState,
} from '../src/lib/document-pip';
import {
  buildAdaptiveGlassCssVars,
  clampTintForWcag,
  computeAdaptiveGlassTint,
  contrastRatio,
  extractDominantColorFromPixels,
  parseHexColor,
  relativeLuminance,
  rgbToHsl,
  suppressHarshGreenHue,
} from '../src/lib/adaptive-glass-tint';
import { WebCommandPalette } from '../src/components/WebCommandPalette';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Command Palette action parsing & search ranking', () => {
  it('parses quick commands accurately', () => {
    expect(parseQuickCommand('sleep 30')).toEqual({ type: 'sleep', minutes: 30 });
    expect(parseQuickCommand('sleep 45m')).toEqual({ type: 'sleep', minutes: 45 });
    expect(parseQuickCommand('sleep off')).toEqual({ type: 'sleep', minutes: null });
    expect(parseQuickCommand('sleep 0')).toEqual({ type: 'sleep', minutes: null });
    expect(parseQuickCommand('teleport')).toEqual({ type: 'teleport' });
    expect(parseQuickCommand('+rain')).toEqual({
      type: 'toggle-overlay',
      soundscapeId: 'soft-rain',
    });
    expect(parseQuickCommand('+40hz')).toEqual({
      type: 'toggle-overlay',
      soundscapeId: 'binaural-40hz',
    });
    expect(parseQuickCommand('flac')).toEqual({ type: 'flac' });
    expect(parseQuickCommand('lossless')).toEqual({ type: 'flac' });
    expect(parseQuickCommand('pomodoro')).toEqual({ type: 'pomodoro' });
    expect(parseQuickCommand('bedside')).toEqual({ type: 'bedside' });
    expect(parseQuickCommand('worldmap')).toEqual({ type: 'worldmap' });
    expect(parseQuickCommand('passport')).toEqual({ type: 'passport' });
    expect(parseQuickCommand('alarm')).toEqual({ type: 'alarm' });
    expect(parseQuickCommand('pip')).toEqual({ type: 'pip' });
    expect(parseQuickCommand('mini')).toEqual({ type: 'pip' });
    expect(parseQuickCommand('play')).toEqual({ type: 'play-pause', desired: 'play' });
    expect(parseQuickCommand('pause')).toEqual({ type: 'play-pause', desired: 'pause' });
    expect(parseQuickCommand('like')).toEqual({ type: 'like' });
    expect(parseQuickCommand('   ')).toBeNull();
  });

  it('ranks parsed quick commands first and matches stations, countries, genres, soundscapes & mix recipes', () => {
    const stations = getRadioParadiseStations();
    const soundscapes = getSoundscapeStations();

    const sleepResults = buildCommandPaletteResults({
      query: 'sleep 30',
      stations,
      soundscapes,
      locale: 'en',
    });
    expect(sleepResults[0]?.kind).toBe('command');
    if (sleepResults[0]?.kind === 'command') {
      expect(sleepResults[0].action).toEqual({ type: 'sleep', minutes: 30 });
    }

    const stationResults = buildCommandPaletteResults({
      query: 'Radio Paradise',
      stations,
      soundscapes,
      locale: 'en',
    });
    const matchedStation = stationResults.find((item) => item.kind === 'station');
    expect(matchedStation).toBeDefined();
    if (matchedStation?.kind === 'station') {
      expect(matchedStation.isLossless).toBe(true);
      expect(matchedStation.badge).toBe('FLAC');
    }

    const countryResults = buildCommandPaletteResults({
      query: 'Romania',
      stations,
      soundscapes,
      locale: 'en',
    });
    expect(countryResults.some((item) => item.kind === 'country' && item.country.code === 'RO')).toBe(
      true,
    );

    const genreResults = buildCommandPaletteResults({
      query: 'Jazz',
      stations,
      soundscapes,
      locale: 'en',
    });
    expect(genreResults.some((item) => item.kind === 'category')).toBe(true);

    const soundscapeResults = buildCommandPaletteResults({
      query: 'binaural-40hz',
      stations,
      soundscapes,
      locale: 'en',
    });
    expect(
      soundscapeResults.some(
        (item) => item.kind === 'soundscape' && item.soundscapeId === 'binaural-40hz',
      ),
    ).toBe(true);

    const recipeResults = buildCommandPaletteResults({
      query: 'Night Train to Vienna',
      stations,
      soundscapes,
      locale: 'en',
    });
    expect(
      recipeResults.some(
        (item) => item.kind === 'recipe' && item.recipe.id === 'night-train-to-vienna',
      ),
    ).toBe(true);
  });
});

describe('Document Picture-in-Picture Mini-Player', () => {
  const baseState: DocumentPipMiniPlayerState = {
    stationName: 'Radio Paradise — Main Mix',
    stationSubtitle: 'Radio Paradise',
    trackLine: 'Khruangbin — Time (You and I)',
    artworkUrl: null,
    accentPrimary: '#3b6df6',
    accentSecondary: '#8b5cf6',
    isPlaying: true,
    isLiked: false,
    canLike: true,
    isDark: false,
    locale: 'en',
  };

  it('detects Document PiP capability accurately', () => {
    expect(isDocumentPipSupported(null)).toBe(false);
    expect(isDocumentPipSupported({})).toBe(false);
    expect(
      isDocumentPipSupported({
        documentPictureInPicture: {
          requestWindow: vi.fn(),
        },
      }),
    ).toBe(true);
  });

  it('returns graceful unsupported fallback when API is absent', async () => {
    const result = await openDocumentPipMiniPlayer({
      state: baseState,
      callbacks: {
        onTogglePlayPause: vi.fn(),
        onTeleport: vi.fn(),
        onToggleLike: vi.fn(),
        onReturnToTab: vi.fn(),
        onClose: vi.fn(),
      },
      hostWindow: {} as unknown as Window & DocumentPipCapableWindow,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('unsupported');
      expect(result.message.length).toBeGreaterThan(10);
    }
  });

  it('opens, syncs live state, dispatches controls, and cleans up on pagehide', async () => {
    const pipDoc = document.implementation.createHTMLDocument('PiP');
    const listeners = new Map<string, Array<() => void>>();
    const mockPipWindow = {
      document: pipDoc,
      close: vi.fn(),
      addEventListener: vi.fn((event: string, cb: () => void) => {
        const list = listeners.get(event) ?? [];
        list.push(cb);
        listeners.set(event, list);
      }),
    } as unknown as Window;

    const hostWindow = {
      focus: vi.fn(),
      documentPictureInPicture: {
        requestWindow: vi.fn().mockResolvedValue(mockPipWindow),
      },
    } as unknown as Window & DocumentPipCapableWindow;

    const callbacks = {
      onTogglePlayPause: vi.fn(),
      onTeleport: vi.fn(),
      onToggleLike: vi.fn(),
      onReturnToTab: vi.fn(),
      onClose: vi.fn(),
    };

    const opened = await openDocumentPipMiniPlayer({
      state: baseState,
      callbacks,
      hostWindow,
    });

    expect(opened.ok).toBe(true);
    if (!opened.ok) return;

    expect(pipDoc.body.textContent).toContain('Radio Paradise — Main Mix');
    expect(pipDoc.body.textContent).toContain('Khruangbin — Time (You and I)');

    const playBtn = pipDoc.querySelector<HTMLButtonElement>('[data-pip-action="play-pause"]');
    const teleportBtn = pipDoc.querySelector<HTMLButtonElement>('[data-pip-action="teleport"]');
    const likeBtn = pipDoc.querySelector<HTMLButtonElement>('[data-pip-action="like"]');
    expect(playBtn).not.toBeNull();
    expect(teleportBtn).not.toBeNull();
    expect(likeBtn).not.toBeNull();

    playBtn?.click();
    teleportBtn?.click();
    likeBtn?.click();
    expect(callbacks.onTogglePlayPause).toHaveBeenCalledTimes(1);
    expect(callbacks.onTeleport).toHaveBeenCalledTimes(1);
    expect(callbacks.onToggleLike).toHaveBeenCalledTimes(1);

    // Live state sync update (dark mode + liked + paused)
    opened.session.update({
      ...baseState,
      isPlaying: false,
      isLiked: true,
      isDark: true,
      trackLine: 'Nils Frahm — Says',
    });
    expect(pipDoc.body.classList.contains('dark')).toBe(true);
    expect(pipDoc.body.textContent).toContain('Nils Frahm — Says');
    expect(likeBtn?.getAttribute('aria-pressed')).toBe('true');

    // Trigger pagehide lifecycle cleanup
    for (const cb of listeners.get('pagehide') ?? []) {
      cb();
    }
    expect(callbacks.onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Adaptive Glass Tint & WCAG 2.1 contrast enforcement', () => {
  it('computes WCAG luminance & contrast accurately', () => {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 255, g: 255, b: 255 };
    expect(relativeLuminance(black)).toBeCloseTo(0, 5);
    expect(relativeLuminance(white)).toBeCloseTo(1, 5);
    expect(contrastRatio(white, black)).toBeCloseTo(21, 1);
  });

  it('enforces >= 4.5:1 contrast in both light and dark modes and suppresses harsh green hues', () => {
    const harshGreen = { r: 16, g: 220, b: 90 };
    const shifted = suppressHarshGreenHue(harshGreen);
    const shiftedHsl = rgbToHsl(shifted);
    expect(shiftedHsl.h).toBeGreaterThanOrEqual(200);

    const lightClamped = clampTintForWcag({ r: 230, g: 240, b: 255 }, 'light', 4.5);
    expect(contrastRatio(lightClamped, { r: 248, g: 250, b: 252 })).toBeGreaterThanOrEqual(4.5);

    const darkClamped = clampTintForWcag({ r: 25, g: 30, b: 60 }, 'dark', 4.5);
    expect(contrastRatio(darkClamped, { r: 15, g: 23, b: 42 })).toBeGreaterThanOrEqual(4.5);
  });

  it('falls back cleanly from artwork -> station accents -> neutral pastel blue', () => {
    const fromAccent = computeAdaptiveGlassTint({
      accentPrimary: '#db2777',
      accentSecondary: '#6366f1',
      mode: 'light',
    });
    expect(fromAccent.source).toBe('station-accent');
    expect(fromAccent.contrastAgainstSurface).toBeGreaterThanOrEqual(4.5);

    const fallback = computeAdaptiveGlassTint({ mode: 'dark' });
    expect(fallback.source).toBe('fallback');
    expect(fallback.contrastAgainstSurface).toBeGreaterThanOrEqual(4.5);

    const vars = buildAdaptiveGlassCssVars(fallback);
    expect(vars['--ez-adaptive-primary']).toMatch(/^#[0-9a-f]{6}$/);
    expect(vars['--ez-adaptive-tint-soft']).toContain('rgba(');
    expect(parseHexColor('#3b6df6')).toEqual({ r: 59, g: 109, b: 246 });

    // Pixel sampler skips transparent/white and extracts dominant blue
    const pixels = new Uint8ClampedArray([
      255, 255, 255, 255, // near-white ignored
      0, 0, 0, 0, // transparent ignored
      60, 110, 240, 255, // blue kept
      70, 120, 250, 255, // blue kept
    ]);
    const sampled = extractDominantColorFromPixels(pixels);
    expect(sampled).not.toBeNull();
    expect(sampled!.b).toBeGreaterThan(220);
  });
});

describe('WebCommandPalette component accessibility, mobile-first & zero-green compliance', () => {
  it('renders accessible dialog, navigates with keyboard, executes commands, and has zero green classes', () => {
    const onClose = vi.fn();
    const onExecuteCommand = vi.fn();
    const onSelectStation = vi.fn();

    const { container } = render(
      React.createElement(WebCommandPalette, {
        open: true,
        onClose,
        stations: getRadioParadiseStations(),
        soundscapes: getSoundscapeStations(),
        locale: 'en',
        onExecuteCommand,
        onSelectStation,
        onSelectSoundscape: vi.fn(),
        onSelectRecipe: vi.fn(),
        onSelectCountry: vi.fn(),
        onSelectCategory: vi.fn(),
      }),
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.className).toContain('rounded-t-2xl');
    expect(dialog.className).toContain('overflow-x-hidden');
    expect(dialog.className).toContain('env(safe-area-inset-bottom');

    // Strictly zero green/emerald/lime/teal classes
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    const input = screen.getByTestId('command-palette-input');
    fireEvent.change(input, { target: { value: 'sleep 30' } });
    fireEvent.keyDown(dialog, { key: 'Enter' });

    expect(onExecuteCommand).toHaveBeenCalledWith({ type: 'sleep', minutes: 30 });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape key', () => {
    const onClose = vi.fn();
    render(
      React.createElement(WebCommandPalette, {
        open: true,
        onClose,
        stations: getRadioParadiseStations(),
        soundscapes: getSoundscapeStations(),
        locale: 'ro',
        onExecuteCommand: vi.fn(),
        onSelectStation: vi.fn(),
        onSelectSoundscape: vi.fn(),
        onSelectRecipe: vi.fn(),
        onSelectCountry: vi.fn(),
        onSelectCategory: vi.fn(),
      }),
    );

    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
