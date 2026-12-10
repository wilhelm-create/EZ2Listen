import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getRomaniaFallbackStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type EmbedConfig,
} from '@ez2listen/core';

const mockPlayStation = vi.fn().mockResolvedValue(undefined);
const mockPause = vi.fn();
const mockSetMuted = vi.fn();

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: mockPlayStation,
    pause: mockPause,
    setMuted: mockSetMuted,
  }),
}));

import EmbedPage from '../src/app/embed/page';
import {
  EmbedPlayerWidget,
  clampEmbedHeight,
  isAllowedEmbedOrigin,
  resolveEmbedTargetOrigin,
} from '../src/components/EmbedPlayerWidget';
import {
  parseCountryParam,
  parseEmbedMode,
  parseInstallFlag,
  parseSoundscapeParam,
  parseWelcomePreset,
  sanitizeAffiliateParam,
  sanitizeStayName,
} from '../src/lib/stay-params';

afterEach(() => {
  cleanup();
  mockPlayStation.mockClear();
  mockPause.mockClear();
  mockSetMuted.mockClear();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('stay-params query parsers', () => {
  it('parses lobby-safe in parseWelcomePreset alongside all other presets', () => {
    expect(parseWelcomePreset('lobby-safe')).toBe('lobby-safe');
    expect(parseWelcomePreset('  LOBBY-SAFE ')).toBe('lobby-safe');
    expect(parseWelcomePreset('sleep')).toBe('sleep');
    expect(parseWelcomePreset('chill')).toBe('chill');
    expect(parseWelcomePreset('jazz')).toBe('jazz');
    expect(parseWelcomePreset('classical')).toBe('classical');
    expect(parseWelcomePreset('unknown')).toBeNull();
    expect(parseWelcomePreset(null)).toBeNull();
  });

  it('validates affiliate/referral codes strictly against ^[A-Za-z0-9_-]{2,32}$', () => {
    expect(sanitizeAffiliateParam('POPCORN_01')).toBe('POPCORN_01');
    expect(sanitizeAffiliateParam('  ab-2  ')).toBe('ab-2');
    expect(sanitizeAffiliateParam('a')).toBeNull();
    expect(sanitizeAffiliateParam('x'.repeat(33))).toBeNull();
    expect(sanitizeAffiliateParam('bad<script>')).toBeNull();
    expect(sanitizeAffiliateParam('space code')).toBeNull();
  });

  it('parses mode, soundscape, country, install flag, and stay name', () => {
    expect(parseEmbedMode('kiosk')).toBe('kiosk');
    expect(parseEmbedMode('MINI')).toBe('mini');
    expect(parseEmbedMode('card')).toBe('card');
    expect(parseEmbedMode('invalid')).toBe('card');

    expect(parseSoundscapeParam('brown-noise')).toBe('brown-noise');
    expect(parseSoundscapeParam('soundscape:cabin-flight')).toBe('cabin-flight');
    expect(parseSoundscapeParam('procedural://soundscape/soft-rain')).toBe('soft-rain');
    expect(parseSoundscapeParam('nope')).toBeNull();

    expect(parseCountryParam('ro')).toBe('RO');
    expect(parseCountryParam(' US ')).toBe('US');
    expect(parseCountryParam('ROM')).toBeNull();
    expect(parseCountryParam('12')).toBeNull();

    expect(parseInstallFlag('1')).toBe(true);
    expect(parseInstallFlag('true')).toBe(true);
    expect(parseInstallFlag('YES')).toBe(true);
    expect(parseInstallFlag('0')).toBe(false);
    expect(parseInstallFlag(undefined)).toBe(false);

    expect(sanitizeStayName('  Cabana <Test>  ')).toBe('Cabana Test');
  });
});

describe('Embed origin allowlist & height clamping', () => {
  it('strictly allows *.ez2stay.com, *.ez2stay.site, and localhost origins only', () => {
    expect(isAllowedEmbedOrigin('https://ez2stay.com')).toBe(true);
    expect(isAllowedEmbedOrigin('https://guide.ez2stay.com')).toBe(true);
    expect(isAllowedEmbedOrigin('https://preview.ez2stay.site')).toBe(true);
    expect(isAllowedEmbedOrigin('http://localhost:3000')).toBe(true);
    expect(isAllowedEmbedOrigin('http://127.0.0.1:4000')).toBe(true);

    expect(isAllowedEmbedOrigin('http://ez2stay.com')).toBe(false);
    expect(isAllowedEmbedOrigin('https://evil-ez2stay.com')).toBe(false);
    expect(isAllowedEmbedOrigin('https://attacker.example')).toBe(false);
    expect(isAllowedEmbedOrigin('javascript:alert(1)')).toBe(false);

    expect(resolveEmbedTargetOrigin('https://ez2stay.com/guidebook/abc')).toBe(
      'https://ez2stay.com',
    );
    expect(resolveEmbedTargetOrigin('https://evil.com/page')).toBeNull();
    expect(clampEmbedHeight(20)).toBe(64);
    expect(clampEmbedHeight(240)).toBe(240);
    expect(clampEmbedHeight(900)).toBe(560);
  });
});

describe('EmbedPlayerWidget modes, A3 white-label & postMessage protocol', () => {
  const allStations = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getCuratedZeroAdStations(),
  ];

  it('keeps mode=card and mode=mini 100% white-label with zero B2B referral pitches', () => {
    for (const mode of ['card', 'mini'] as const) {
      cleanup();
      const { container } = render(
        React.createElement(EmbedPlayerWidget, {
          config: {
            preset: 'sleep',
            theme: 'guide2026',
            lang: 'ro',
            compact: false,
            mode,
            ref: 'HOST42',
          },
          stations: allStations,
          stayName: 'Popcorn Hostel',
        }),
      );

      const text = container.textContent ?? '';
      expect(text).not.toMatch(/commission|comision|10%|affiliate|afiliat|Manage an accommodation|Administrezi o unitate/i);
      expect(container.firstElementChild?.getAttribute('data-mode')).toBe(mode);
    }
  });

  it('renders full-bleed dark reception kiosk UI when mode=kiosk + preset=lobby-safe with QR and UCMR-ADA popover', () => {
    const { container } = render(
      React.createElement(EmbedPlayerWidget, {
        config: {
          preset: 'lobby-safe',
          theme: 'dark',
          lang: 'ro',
          compact: false,
          mode: 'kiosk',
        },
        stations: allStations,
        stayName: 'Popcorn Hostel',
      }),
    );

    expect(container.firstElementChild?.getAttribute('data-mode')).toBe('kiosk');
    expect(screen.getByText(/Bun venit, oaspete la/i)).toBeTruthy();
    expect(screen.getByText('Popcorn Hostel')).toBeTruthy();

    // Only lobbySafe stations visible
    expect(screen.getAllByRole('listitem')).toHaveLength(21);
    expect(screen.queryByText(/Radio Paradise/i)).toBeNull();

    // Corner client-side SVG QR rendered
    expect(screen.getByRole('img', { name: /Scanează pentru audio gratuit/i })).toBeTruthy();

    // Clickable UCMR-ADA / PRO-exempt info popover
    const proBtn = screen.getByRole('button', { name: /100% Fără Taxe UCMR-ADA/i });
    fireEvent.click(proBtn);
    const popover = screen.getByRole('dialog');
    expect(popover.textContent).toContain('Web Audio API');
    expect(popover.textContent).toContain('UCMR-ADA');
  });

  it('handles inbound ez2listen:command strictly from allowed origins and never unlocks lobby-safe', async () => {
    const postMessageSpy = vi.fn();
    Object.defineProperty(window, 'parent', {
      configurable: true,
      value: { postMessage: postMessageSpy },
    });
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://ez2stay.com/guidebook/demo',
    });

    render(
      React.createElement(EmbedPlayerWidget, {
        config: {
          preset: 'lobby-safe',
          theme: 'guide2026',
          lang: 'en',
          compact: false,
          mode: 'card',
        },
        stations: allStations,
        stayName: 'Mountain Cabin',
      }),
    );

    await waitFor(() => {
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'ez2listen:state',
          isPlaying: false,
          muted: false,
          preset: 'lobby-safe',
        }),
        'https://ez2stay.com',
      );
    });

    // Untrusted origin command is ignored
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://evil.example',
        data: { type: 'ez2listen:command', action: 'togglePlay' },
      }),
    );
    expect(mockPlayStation).not.toHaveBeenCalled();

    // Allowed origin setPreset CANNOT unlock lobby-safe
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://ez2stay.com',
        data: { type: 'ez2listen:command', action: 'setPreset', preset: 'jazz' },
      }),
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(21);
    expect(screen.queryByText(/Radio Swiss Jazz/i)).toBeNull();

    // Allowed origin togglePlay starts lobbySafe station
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://ez2stay.com',
        data: { type: 'ez2listen:command', action: 'togglePlay' },
      }),
    );
    await waitFor(() => {
      expect(mockPlayStation).toHaveBeenCalledTimes(1);
    });
    expect(mockPlayStation.mock.calls[0]?.[0]?.lobbySafe).toBe(true);

    // Allowed origin toggleMute works
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://ez2stay.com',
        data: { type: 'ez2listen:command', action: 'toggleMute' },
      }),
    );
    expect(mockSetMuted).toHaveBeenCalledWith(true);

    // Allowed origin pause works
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://ez2stay.com',
        data: { type: 'ez2listen:command', action: 'pause' },
      }),
    );
    expect(mockPause).toHaveBeenCalledTimes(1);
  });

  it('EmbedPage normalizes lang=ro-RO and enforces lobby-safe server-side', async () => {
    const element = await EmbedPage({
      searchParams: Promise.resolve({
        preset: 'lobby-safe',
        lang: 'ro-RO',
        mode: 'kiosk',
        stay: 'Popcorn Hostel',
      }),
    });

    render(element);
    expect(screen.getByText(/Bun venit, oaspete la/i)).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(21);
  });
});

describe('EmbedPlayerWidget station picker (dedupe, favorites, recents, station param, setStation)', () => {
  const roStations = getRomaniaFallbackStations().filter(
    (s) => s.adFreeTier === 'verified_zero_ads' || s.adFreeTier === 'curated_protected',
  );
  const chillStations = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
    ...roStations,
  ];
  const chillConfig: EmbedConfig = {
    preset: 'chill',
    theme: 'guide2026',
    lang: 'ro',
    compact: false,
    mode: 'card',
    country: 'RO',
  };

  function stationRows(): HTMLElement[] {
    return screen.getAllByRole('listitem');
  }

  function command(data: Record<string, unknown>): void {
    fireEvent(window, new MessageEvent('message', { origin: 'https://ez2stay.com', data }));
  }

  it('renders the RO chill list without duplicates and with the news station last', () => {
    render(React.createElement(EmbedPlayerWidget, { config: chillConfig, stations: chillStations }));
    const names = stationRows().map((row) => row.textContent ?? '');
    expect(new Set(names).size).toBe(names.length);
    expect(names.filter((n) => n.includes('Antena Satelor'))).toHaveLength(1);
    expect(names.filter((n) => n.includes('România Cultural'))).toHaveLength(1);
    expect(names[names.length - 1]).toContain('Actualități');
    expect(names[0]).not.toContain('Actualități');
    // 8 stations: no search box needed, no pinned row before the guest picks anything.
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Favorite și recente' })).toBeNull();
  });

  it('stars a favorite (persisted) and shows it plus recents in the pinned row', async () => {
    render(React.createElement(EmbedPlayerWidget, { config: chillConfig, stations: chillStations }));
    fireEvent.click(screen.getByRole('button', { name: /Adaugă la favorite: Radio România Antena Satelor/ }));
    expect(JSON.parse(window.localStorage.getItem('ez2listen:embed:favorites:v1') ?? '[]')).toEqual([
      'publicradio:srr-antena-satelor',
    ]);
    const pinned = screen.getByRole('group', { name: 'Favorite și recente' });
    expect(pinned.textContent).toContain('Antena Satelor');

    const cultural = stationRows().find((row) => row.textContent?.includes('România Cultural'));
    fireEvent.click(cultural as HTMLElement);
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.id).toBe('publicradio:srr-cultural');
    expect(JSON.parse(window.localStorage.getItem('ez2listen:embed:recents:v1') ?? '[]')).toEqual([
      'publicradio:srr-cultural',
    ]);
    expect(JSON.parse(window.localStorage.getItem('ez2listen:embed:last-station:v1') ?? '{}')).toEqual({
      chill: 'publicradio:srr-cultural',
    });
    const kinds = Array.from(
      screen.getByRole('group', { name: 'Favorite și recente' }).querySelectorAll('[data-pinned-kind]'),
    ).map((el) => el.getAttribute('data-pinned-kind'));
    expect(kinds).toEqual(['favorite', 'recent']);

    // Un-star removes it from storage and from the pinned favorites.
    fireEvent.click(screen.getByRole('button', { name: /Elimină din favorite: Radio România Antena Satelor/ }));
    expect(JSON.parse(window.localStorage.getItem('ez2listen:embed:favorites:v1') ?? '[]')).toEqual([]);
  });

  it('resumes the remembered station of the preset (station param wins when visible)', async () => {
    window.localStorage.setItem(
      'ez2listen:embed:last-station:v1',
      JSON.stringify({ chill: 'radiobrowser:ro-muzical' }),
    );
    render(React.createElement(EmbedPlayerWidget, { config: chillConfig, stations: chillStations }));
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.id).toBe('publicradio:srr-muzical');
    cleanup();
    mockPlayStation.mockClear();

    render(
      React.createElement(EmbedPlayerWidget, {
        config: chillConfig,
        stations: chillStations,
        initialStationId: 'radiobrowser:ro-antena-satelor',
      }),
    );
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.id).toBe('publicradio:srr-antena-satelor');
  });

  it('ignores a station param that is not visible (lobby-safe wins)', async () => {
    render(
      React.createElement(EmbedPlayerWidget, {
        config: { ...chillConfig, preset: 'lobby-safe' },
        stations: chillStations,
        initialStationId: 'radioparadise:mellow',
      }),
    );
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.lobbySafe).toBe(true);
    // 21 lobby-safe stations > 8: search box is shown and filters the list.
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'zzzz-no-match' } });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByText('Niciun post nu corespunde căutării')).toBeTruthy();
  });

  it('setStation + togglePlay in the same tick plays the new station and reports stationId', async () => {
    const postMessageSpy = vi.fn();
    Object.defineProperty(window, 'parent', {
      configurable: true,
      value: { postMessage: postMessageSpy },
    });
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://ez2stay.com/guidebook/demo',
    });

    render(React.createElement(EmbedPlayerWidget, { config: chillConfig, stations: chillStations }));
    command({ type: 'ez2listen:command', action: 'setStation', stationId: 'radiobrowser:ro-cultural' });
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.id).toBe('publicradio:srr-cultural');
    await waitFor(() => {
      expect(postMessageSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'ez2listen:state',
          isPlaying: true,
          preset: 'chill',
          stationId: 'publicradio:srr-cultural',
          stationName: 'Radio România Cultural',
        }),
        'https://ez2stay.com',
      );
    });

    // While playing, setStation switches audio; unknown or hidden ids are ignored.
    command({ type: 'ez2listen:command', action: 'setStation', stationId: 'somafm:groovesalad' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(2));
    expect(mockPlayStation.mock.calls[1]?.[0]?.id).toBe('somafm:groovesalad');
    command({ type: 'ez2listen:command', action: 'setStation', stationId: 'not-a-station' });
    command({ type: 'ez2listen:command', action: 'setStation', stationId: '<script>' });
    expect(mockPlayStation).toHaveBeenCalledTimes(2);

    // Untrusted origins cannot switch stations.
    fireEvent(
      window,
      new MessageEvent('message', {
        origin: 'https://evil.example',
        data: { type: 'ez2listen:command', action: 'setStation', stationId: 'radioparadise:mellow' },
      }),
    );
    expect(mockPlayStation).toHaveBeenCalledTimes(2);
  });

  it('setStation after setPreset resolves against the new preset list', async () => {
    render(React.createElement(EmbedPlayerWidget, { config: chillConfig, stations: chillStations }));
    command({ type: 'ez2listen:command', action: 'setPreset', preset: 'jazz' });
    await waitFor(() =>
      expect(
        screen.getByText((_, el) => el?.getAttribute('data-preset') === 'jazz' && el.tagName === 'DIV'),
      ).toBeTruthy(),
    );
    command({ type: 'ez2listen:command', action: 'setStation', stationId: 'swiss:jazz' });
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.id).toBe('swiss:jazz');
  });

  it('EmbedPage passes a sanitized station param to the widget', async () => {
    const element = await EmbedPage({
      searchParams: Promise.resolve({
        preset: 'chill',
        lang: 'ro',
        country: 'RO',
        station: 'radio-romania-antena-satelor',
      }),
    });
    render(element);
    command({ type: 'ez2listen:command', action: 'togglePlay' });
    await waitFor(() => expect(mockPlayStation).toHaveBeenCalledTimes(1));
    expect(mockPlayStation.mock.calls[0]?.[0]?.name).toBe('Radio România Antena Satelor');
  });
});
