import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
} from '@ez2listen/core';

const mockPlayStation = vi.fn().mockResolvedValue(undefined);
const mockPause = vi.fn();
const mockSetMuted = vi.fn();
const mockSetVolume = vi.fn();
const mockSetEqBands = vi.fn();
const mockSetEqBandGain = vi.fn();
const mockCancelSleepFadeOut = vi.fn();
const mockStartSleepFadeOut = vi.fn();
const mockSubscribe = vi.fn(() => () => {});
const mockSetNavHandlers = vi.fn();
const mockUpdateMediaSession = vi.fn();

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: mockPlayStation,
    pause: mockPause,
    setMuted: mockSetMuted,
    setVolume: mockSetVolume,
    setEqBands: mockSetEqBands,
    setEqBandGain: mockSetEqBandGain,
    cancelSleepFadeOut: mockCancelSleepFadeOut,
    startSleepFadeOut: mockStartSleepFadeOut,
    subscribe: mockSubscribe,
    setMediaSessionNavigationHandlers: mockSetNavHandlers,
    updateMediaSessionMetadata: mockUpdateMediaSession,
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import nextConfig from '../next.config';
import PrivacyPage from '../src/app/privacy/page';
import DownloadPage from '../src/app/download/page';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import robots from '../src/app/robots';
import sitemap from '../src/app/sitemap';
import { EmbedPlayerWidget } from '../src/components/EmbedPlayerWidget';
import { CountryPickerModal } from '../src/components/CountryPickerModal';
import { StationBrowser } from '../src/components/StationBrowser';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { LOCAL_RADIO_CATEGORY_ID } from '../src/lib/categories';
import { getStationDisplayName } from '../src/lib/i18n/display';
import { getDictionary } from '../src/lib/i18n/messages';
import { sanitizeStayName } from '../src/lib/stay-params';
import { useWebPlayerStore } from '../src/lib/web-store';

const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i;
const FORBIDDEN_PRICE_POINTS_REGEX = /(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i;
const FORBIDDEN_YOURADIO_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;

afterEach(() => {
  cleanup();
  mockPlayStation.mockClear();
  mockPause.mockClear();
  mockSetMuted.mockClear();
});

describe('Privacy page legal & privacy compliance', () => {
  it('renders operator legal identification, SiteBrandFooter, zero street address, and zero prices/Points', () => {
    const { container } = render(React.createElement(PrivacyPage));
    const text = container.textContent ?? '';

    expect(text).toContain('ECHIPA DE TOCILARI S.R.L.');
    expect(text).toContain('47591744');
    expect(text).toContain('J40/2298/2023');
    expect(text).toContain('contact@ez2listen.com');
    expect(text).toContain('ez2stay.com');
    expect(text).toContain('Open Source (Apache-2.0)');
    expect(text).toContain('Third-Party Public Streams & Notice');
    expect(text).toContain('drive.appdata');
    expect(text).toContain('ez2listen-profile-v1.json');
    expect(text).not.toMatch(/submit a verified ad-free stream/i);

    expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
    expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
  });
});

describe('SEO & GEO routes (llms.txt, robots.ts, sitemap.ts)', () => {
  it('GET /llms.txt returns updated zero-ad catalog with zero youradio, zero street address, and zero EUR/Points', async () => {
    const response = getLlmsTxt();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');

    const body = await response.text();
    expect(body).toContain('ECHIPA DE TOCILARI S.R.L.');
    expect(body).toContain('47591744');
    expect(body).toContain('J40/2298/2023');
    expect(body).toContain('contact@ez2listen.com');
    expect(body).toContain('Rondo Classic Klasu Pro');
    expect(body).toContain('FluxFM Berlin');
    expect(body).toContain('KEXP');
    expect(body).toContain('WQXR');
    expect(body).toContain('Dublab');
    expect(body).toContain('wilhelm-create/EZ2Listen');
    expect(body).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(body).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
    expect(body).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
  });

  it('robots() and sitemap() expose ez2listen.com routes', () => {
    const robotsConfig = robots();
    expect(robotsConfig.sitemap).toBe('https://ez2listen.com/sitemap.xml');

    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain('https://ez2listen.com');
    expect(urls).toContain('https://ez2listen.com/download');
    expect(urls).not.toContain('https://ez2listen.com/broadcasters');
    expect(urls).toContain('https://ez2listen.com/privacy');
  });
});

describe('Download page & redirects', () => {
  it('renders Download page with PWA platforms, direct GitHub Release links, Open Source card, and zero youradio', () => {
    const { container } = render(React.createElement(DownloadPage));
    const text = container.textContent ?? '';
    const html = container.innerHTML;

    expect(text).toContain('EZ2Listen.exe');
    expect(text).toContain('127.0.0.1');
    expect(text).toContain('Ctrl+Alt+L');
    expect(text).toContain('now-playing.txt');
    expect(text).toContain('100% Open Source on GitHub (wilhelm-create/EZ2Listen)');
    expect(text).toContain('iPhone & iPad PWA');
    expect(text).toContain('Android');

    expect(html).toContain(
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.2.0-x64.exe',
    );
    expect(html).toContain(
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.2.0-x64.exe',
    );
    expect(html).toContain(
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/SHA256SUMS.txt',
    );
    expect(html).toContain('https://github.com/wilhelm-create/EZ2Listen');
    expect(html).toContain('https://ez2stay.com');

    expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
    expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
  });

  it('redirects /broadcasters permanently to /privacy', async () => {
    const redirectRules = await nextConfig.redirects?.();
    expect(Array.isArray(redirectRules)).toBe(true);
    expect(redirectRules).toContainEqual({
      source: '/broadcasters',
      destination: '/privacy',
      permanent: true,
    });
  });
});

describe('EmbedPlayerWidget & ?stay= sanitization', () => {
  it('sanitizes ?stay= parameter cleanly and enforces max 80 characters', () => {
    expect(sanitizeStayName('  Popcorn <Hostel>  ')).toBe('Popcorn Hostel');
    expect(sanitizeStayName('   ')).toBeNull();
    const longName = 'A'.repeat(120);
    expect(sanitizeStayName(longName)?.length).toBe(80);
  });

  it('only exposes lobbySafe === true stations when preset="lobby-safe", renders ?stay= welcome, and NEVER autoplays', () => {
    const soundscapes = getSoundscapeStations();
    const radioParadise = getRadioParadiseStations();
    const curated = getCuratedZeroAdStations();
    const mixedStations = [...radioParadise, ...curated, ...soundscapes];

    render(
      React.createElement(EmbedPlayerWidget, {
        config: {
          preset: 'lobby-safe',
          theme: 'guide2026',
          lang: 'ro',
          compact: false,
        },
        stations: mixedStations,
        stayName: 'Popcorn Hostel',
      }),
    );

    // Must NEVER autoplay audio on mount
    expect(mockPlayStation).not.toHaveBeenCalled();

    // Renders localized Romanian guest welcome banner
    expect(screen.getByText(/Bun venit, oaspete la/i)).toBeTruthy();
    expect(screen.getByText('Popcorn Hostel')).toBeTruthy();

    // Every rendered station button must belong to lobbySafe === true soundscapes
    const stationButtons = screen.getAllByRole('listitem');
    expect(stationButtons.length).toBe(soundscapes.length);
    expect(stationButtons.length).toBe(21);

    const roDict = getDictionary('ro');
    const soundscapeNames = new Set(soundscapes.map((s) => getStationDisplayName(s, roDict)));
    for (const btn of stationButtons) {
      expect(soundscapeNames.has(btn.textContent ?? '')).toBe(true);
    }

    // Non-lobby-safe stations (e.g. Radio Paradise Main Mix) must NOT appear
    for (const rp of radioParadise) {
      expect(screen.queryByText(rp.name)).toBeNull();
    }

    // Audio starts ONLY after explicit user click
    fireEvent.click(stationButtons[0]!);
    expect(mockPlayStation).toHaveBeenCalledTimes(1);
    const playedStation = mockPlayStation.mock.calls[0]?.[0] as { lobbySafe?: boolean };
    expect(playedStation.lobbySafe).toBe(true);
  });

  it('renders English welcome banner and soundscape labels when lang="en"', () => {
    const soundscapes = getSoundscapeStations();

    render(
      React.createElement(EmbedPlayerWidget, {
        config: {
          preset: 'lobby-safe',
          theme: 'guide2026',
          lang: 'en',
          compact: false,
        },
        stations: soundscapes,
        stayName: 'Popcorn Hostel',
      }),
    );

    expect(mockPlayStation).not.toHaveBeenCalled();
    expect(screen.getByText(/Welcome, guest of/i)).toBeTruthy();
    expect(screen.getByText('Popcorn Hostel')).toBeTruthy();

    const stationButtons = screen.getAllByRole('listitem');
    expect(stationButtons.length).toBe(soundscapes.length);
    const soundscapeNames = new Set(soundscapes.map((s) => s.name));
    for (const btn of stationButtons) {
      expect(soundscapeNames.has(btn.textContent ?? '')).toBe(true);
    }
  });
});

describe('WebPlayerShell Apple Pastel Category-First UI, Install App Modal & Mobile Sleep Timer', () => {
  it('renders categories first, opens stations when clicking a category, supports ?stay=, Install App modal, mobile Sleep Timer, and SiteBrandFooter', () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ stations: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    try {
      const initialStations = [
        ...getSoundscapeStations(),
        ...getRadioParadiseStations(),
        ...getCuratedZeroAdStations(),
      ];

      const { container } = render(
        React.createElement(WebPlayerShell, {
          initialStations,
          initialStayName: 'Serene Studio',
        }),
      );

      const text = container.textContent ?? '';
      expect(text).toContain('Zero-ad world stations & offline sleep soundscapes');
      expect(text).toContain('Browse by Category');
      expect(text).toContain('Chill & Lo-Fi');
      expect(text).toContain('Jazz & Lounge');
      expect(text).not.toContain('Sleep & Rain');
      expect(text).toContain('Welcome, guest of Serene Studio');
      expect(text).toContain('Built & sponsored by EZ2Stay');
      expect(text).toContain('Open Source (Apache-2.0)');
      expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);

      // Verify switching to 0-MB Studio tab surfaces Generated Music & Sounds + Brown Noise
      fireEvent.click(screen.getByTestId('section-tab-studio'));
      expect(screen.getByTestId('generated-studio-section')).toBeTruthy();
      expect(screen.getByText(/Generated Music & Sounds/i)).toBeTruthy();
      expect(screen.getByText(/Brown Noise/i)).toBeTruthy();

      // Switch back to Genre Search
      fireEvent.click(screen.getByTestId('section-tab-genres'));
      expect(screen.getByText('Browse by Category')).toBeTruthy();

      // Header must NOT contain a redundant /download "Download" link (Install App & footer remain)
      const headerEl = container.querySelector('header');
      expect(headerEl?.querySelector('a[href="/download"]')).toBeNull();
      expect(screen.getByRole('button', { name: /Install App/i })).toBeTruthy();
      expect(screen.getByRole('link', { name: /^Install$/i })).toBeTruthy();

      // Category-first: clicking "Jazz & Lounge" opens its stations
      expect(screen.queryByRole('button', { name: /Categories/i })).toBeNull();
      const jazzCategory = screen.getByRole('button', { name: /Jazz & Lounge/i });
      fireEvent.click(jazzCategory);
      expect(screen.getByRole('button', { name: /Categories/i })).toBeTruthy();
      expect(screen.getByText('Radio Swiss Jazz')).toBeTruthy();

      // Clicking "Categories" returns to the categories grid
      fireEvent.click(screen.getByRole('button', { name: /Categories/i }));
      expect(screen.getByText('Browse by Category')).toBeTruthy();

      // Mobile-visible Sleep Timer (parent wrapper must not have "hidden" class)
      const sleepSelect = screen.getByLabelText('Sleep Timer');
      expect(sleepSelect.parentElement?.className).not.toContain('hidden');

      // Install App button opens InstallAppModal with Safari 2-step guide
      const installBtn = screen.getByRole('button', { name: /Install App/i });
      fireEvent.click(installBtn);
      expect(screen.getByRole('dialog', { name: 'Install EZ2Listen App' })).toBeTruthy();
      expect(screen.getByText(/Safari — 2 Quick Steps/i)).toBeTruthy();
      expect(screen.getAllByText(/Add to Home Screen/i).length).toBeGreaterThanOrEqual(1);

      // Offline / Airplane Mode badge renders when browser goes offline
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      fireEvent(window, new Event('offline'));
      expect(
        screen.getByText(/Offline \/ Airplane Mode — Procedural Soundscapes Active/i),
      ).toBeTruthy();
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('supports dark mode toggle persistence, More Genres dropdown (Tango), and live search discovery', async () => {
    document.documentElement.classList.remove('dark');
    window.localStorage.removeItem('ez2listen-theme');

    const tangoStation = {
      id: 'radiobrowser:rb-tango-1',
      providerId: 'radiobrowser',
      remoteId: 'rb-tango-1',
      name: 'Radio Tango Rosario',
      countryCode: 'AR',
      adFreeTier: 'curated_protected',
      tags: ['tango', 'milonga'],
      streams: [
        {
          url: 'https://tango.example.org/rosario.mp3',
          protocol: 'icecast',
          codec: 'MP3',
          bitrateKbps: 128,
          label: 'MP3 128 kbps',
        },
      ],
    };

    const metallicaStation = {
      id: 'radiobrowser:rb-metallica-1',
      providerId: 'radiobrowser',
      remoteId: 'rb-metallica-1',
      name: 'BOB! Metallica',
      countryCode: 'DE',
      adFreeTier: 'unverified_commercial',
      tags: ['metal', 'rock'],
      streams: [
        {
          url: 'https://metallica.example.org/bob.mp3',
          protocol: 'icecast',
          codec: 'MP3',
          bitrateKbps: 192,
          label: 'MP3 192 kbps',
        },
      ],
    };

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr.includes('tag=tango') || urlStr.includes('q=tango')) {
        return new Response(JSON.stringify({ stations: [tangoStation] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (urlStr.includes('q=Metallica')) {
        return new Response(
          JSON.stringify({
            stations: [metallicaStation],
            artistMatch: {
              name: 'Metallica',
              genre: 'Metal',
              mappedTag: 'metal',
              directStationCount: 1,
              tracks: [
                {
                  canonicalKey: 'metallica::master of puppets',
                  title: 'Master of Puppets',
                  artist: 'Metallica',
                  previewUrl: 'https://audio-ssl.itunes.apple.com/metallica-mop.m4a',
                },
              ],
              albums: [
                {
                  id: 'album-mop',
                  title: 'Master of Puppets',
                  artist: 'Metallica',
                  releaseYear: 1986,
                  trackCount: 8,
                  artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/mop/600x600bb.jpg',
                  appleMusicUrl: 'https://music.apple.com/album/master-of-puppets/123',
                },
              ],
            },
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      return new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    try {
      const initialStations = [
        ...getSoundscapeStations(),
        ...getRadioParadiseStations(),
        ...getCuratedZeroAdStations(),
      ];

      render(
        React.createElement(WebPlayerShell, {
          initialStations,
        }),
      );

      // 1. Dark mode toggle adds/removes .dark and persists ez2listen-theme
      const themeBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
      fireEvent.click(themeBtn);
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(window.localStorage.getItem('ez2listen-theme')).toBe('dark');

      const lightBtn = screen.getByRole('button', { name: /Switch to light mode/i });
      fireEvent.click(lightBtn);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
      expect(window.localStorage.getItem('ez2listen-theme')).toBe('light');

      // 2. More Genres modal sheet opens, filters for Tango, and loads Tango stations
      const moreGenresBtn = screen.getByRole('button', { name: /More Genres/i });
      fireEvent.click(moreGenresBtn);
      expect(screen.getByRole('dialog', { name: 'More music genres' })).toBeTruthy();

      const genreFilter = screen.getByLabelText('Filter genres');
      fireEvent.change(genreFilter, { target: { value: 'tango' } });

      const tangoCard = screen.getByRole('button', { name: /Tango/i });
      fireEvent.click(tangoCard);

      await waitFor(() => {
        expect(screen.getByText('Radio Tango Rosario')).toBeTruthy();
      });

      // Return to Categories home, then search "tango"
      fireEvent.click(screen.getByRole('button', { name: /Categories/i }));
      const searchInput = screen.getByLabelText(/Search stations/i);
      fireEvent.change(searchInput, { target: { value: 'tango' } });

      await waitFor(() => {
        expect(screen.getByText('Search Results')).toBeTruthy();
        expect(screen.getByText('Radio Tango Rosario')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Tango' })).toBeTruthy();
      });

      // Clicking "Categories" from Search Results returns cleanly to home
      fireEvent.click(screen.getByRole('button', { name: /Categories/i }));
      expect(screen.getByText('Browse by Category')).toBeTruthy();

      // 3. Band search via More Genres empty state triggers live search & renders Artist Match card
      fireEvent.click(screen.getByRole('button', { name: /More Genres/i }));
      fireEvent.change(screen.getByLabelText('Filter genres'), { target: { value: 'Metallica' } });
      const searchBandBtn = screen.getByRole('button', {
        name: /Search live stations & bands for/i,
      });
      fireEvent.click(searchBandBtn);

      await waitFor(() => {
        expect(screen.getByLabelText('Band match: Metallica')).toBeTruthy();
        expect(screen.getByText('Metal')).toBeTruthy();
        expect(screen.getByText('BOB! Metallica')).toBeTruthy();
        expect(screen.getByRole('button', { name: /Preview Master of Puppets/i })).toBeTruthy();
        expect(screen.getByText('1986 · 8 tracks')).toBeTruthy();
        const albumLink = screen.getByRole('link', { name: 'Open album Master of Puppets' });
        expect(albumLink.getAttribute('href')).toBe(
          'https://music.apple.com/album/master-of-puppets/123',
        );
      });
    } finally {
      document.documentElement.classList.remove('dark');
      window.localStorage.removeItem('ez2listen-theme');
      globalThis.fetch = originalFetch;
    }
  });

  it('renders Favorite Stations on Home (including remote snapshots), Dock Pin button, and Account & Google Drive Sync modal', async () => {
    useWebPlayerStore.setState({
      pinnedStationIds: [],
      favoriteStations: [],
      likedSongs: [],
      activeStation: null,
      pinnedStationTimestamps: {},
      deletedStationIds: {},
      deletedSongKeys: {},
    });

    const remoteFavorite = {
      id: 'radiobrowser:fav-remote-1',
      providerId: 'radiobrowser' as const,
      remoteId: 'fav-remote-1',
      name: 'FIP Remote Favorite',
      countryCode: 'FR',
      adFreeTier: 'verified_zero_ads' as const,
      tags: ['eclectic'],
      streams: [
        {
          url: 'https://icecast.radiofrance.fr/fip-hifi.aac',
          protocol: 'icecast' as const,
          codec: 'AAC' as const,
          bitrateKbps: 192,
          label: 'AAC 192 kbps',
        },
      ],
    };

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/auth/session')) {
        return new Response(
          JSON.stringify({
            configured: true,
            user: {
              sub: 'sub-1',
              email: 'alex@gmail.com',
              name: 'Alex Radio',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/api/sync/drive')) {
        return new Response(JSON.stringify({ fileId: null, profile: null }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    try {
      const initialStations = [
        ...getSoundscapeStations(),
        ...getRadioParadiseStations(),
        ...getCuratedZeroAdStations(),
      ];

      useWebPlayerStore.getState().togglePinStation(remoteFavorite);

      render(
        React.createElement(WebPlayerShell, {
          initialStations,
        }),
      );

      // Home screen shows Your Favorite Stations with remote snapshot
      expect(screen.getByLabelText('Your Favorite Stations')).toBeTruthy();
      expect(screen.getByText('FIP Remote Favorite')).toBeTruthy();

      // Unpinning from Home Favorite section removes it
      fireEvent.click(screen.getByRole('button', { name: 'Unpin FIP Remote Favorite' }));
      expect(screen.queryByLabelText('Your Favorite Stations')).toBeNull();

      // Playing a Featured station and pinning from the Player Dock saves it to favorites
      const swissJazzListenBtn = screen.getByRole('button', { name: /Radio Swiss Jazz.*Listen/i });
      fireEvent.click(swissJazzListenBtn);

      const dockPinBtn = screen.getByRole('button', { name: 'Save station to favorites' });
      fireEvent.click(dockPinBtn);
      expect(useWebPlayerStore.getState().pinnedStationIds).toContain(
        useWebPlayerStore.getState().activeStation?.id,
      );

      // Account modal opens and shows signed-in Google user + Sync Now + Sign out + JSON backup
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Account: alex@gmail.com' })).toBeTruthy();
      });

      fireEvent.click(screen.getByRole('button', { name: 'Account: alex@gmail.com' }));
      expect(screen.getByRole('dialog', { name: 'Account & Google Drive Sync' })).toBeTruthy();
      expect(screen.getByText('Alex Radio')).toBeTruthy();
      expect(screen.getByText('alex@gmail.com')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Sync Now' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Export Backup (.json)' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Import Backup (.json)' })).toBeTruthy();

      // Clicking Sign out returns to signed-out view with "Continue with Google"
      fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
      });
    } finally {
      useWebPlayerStore.setState({
        pinnedStationIds: [],
        favoriteStations: [],
        likedSongs: [],
        activeStation: null,
        pinnedStationTimestamps: {},
        deletedStationIds: {},
        deletedSongKeys: {},
        preferredCountryCode: null,
      });
      globalThis.fetch = originalFetch;
    }
  });
});

describe('Dynamic Local Radio Country Detection, CountryPickerModal & Popularity Order', () => {
  const makeLocalStation = (id: string, name: string, countryCode: string) => ({
    id,
    providerId: 'radiobrowser' as const,
    remoteId: id,
    name,
    countryCode,
    adFreeTier: 'unverified_commercial' as const,
    tags: ['pop', 'local'],
    streams: [
      {
        url: `https://stream.example.org/${id}.mp3`,
        protocol: 'icecast' as const,
        codec: 'MP3' as const,
        bitrateKbps: 128,
        label: 'MP3 128 kbps',
      },
    ],
  });

  it('renders the 9th category card dynamically for detected country (DE, RO, JP) and never hardcodes Romania for non-RO users', () => {
    const baseProps = {
      stations: [...getSoundscapeStations(), ...getRadioParadiseStations()],
      loading: false,
      selectedCategoryId: null,
      onSelectCategory: vi.fn(),
      searchQuery: '',
      activeStationId: null,
      isPlaying: false,
      pinnedStationIds: [],
      onPlayStation: vi.fn(),
      onTogglePlayPause: vi.fn(),
      onTogglePin: vi.fn(),
      onSelectCountry: vi.fn(),
    };

    const { rerender } = render(
      React.createElement(StationBrowser, {
        ...baseProps,
        localCountryCode: 'DE',
        localCountryStations: [makeLocalStation('de-1', '1LIVE', 'DE')],
      }),
    );

    expect(screen.getByRole('button', { name: /Germany/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Rom[aâ]nia/i })).toBeNull();

    rerender(
      React.createElement(StationBrowser, {
        ...baseProps,
        localCountryCode: 'RO',
        localCountryStations: [makeLocalStation('ro-1', 'Radio România Cultural', 'RO')],
      }),
    );

    expect(screen.getByRole('button', { name: /Romania/i })).toBeTruthy();

    rerender(
      React.createElement(StationBrowser, {
        ...baseProps,
        localCountryCode: 'JP',
        localCountryStations: [makeLocalStation('jp-1', 'J-Wave', 'JP')],
      }),
    );

    expect(screen.getByRole('button', { name: /Japan/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Rom[aâ]nia/i })).toBeNull();
  });

  it('CountryPickerModal searches countries, selects France (FR), and supports Auto-detect reset', () => {
    const onSelectCountry = vi.fn();

    render(
      React.createElement(CountryPickerModal, {
        activeCountryCode: 'DE',
        detectedCountryCode: 'DE',
        isManualOverride: false,
        onSelectCountry,
      }),
    );

    const trigger = screen.getByRole('button', { name: 'Choose country for local radio' });
    fireEvent.click(trigger);

    expect(screen.getByRole('dialog', { name: 'Local Radio Country' })).toBeTruthy();

    const searchInput = screen.getByLabelText('Search countries');
    fireEvent.change(searchInput, { target: { value: 'France' } });

    const franceBtn = screen.getByRole('button', { name: /France/i });
    fireEvent.click(franceBtn);

    expect(onSelectCountry).toHaveBeenCalledWith('FR');
    expect(screen.queryByRole('dialog', { name: 'Local Radio Country' })).toBeNull();

    // Reopen and click Auto-detect my location -> calls onSelectCountry(null)
    fireEvent.click(trigger);
    const autoBtn = screen.getByRole('button', { name: /Auto-detect my location/i });
    fireEvent.click(autoBtn);

    expect(onSelectCountry).toHaveBeenCalledWith(null);
  });

  it('WebPlayerShell switches country via CountryPickerModal and fetches stations for the selected country', async () => {
    useWebPlayerStore.setState({ preferredCountryCode: null });

    const germanStations = [
      makeLocalStation('de-z', 'ZDF Radio', 'DE'),
      makeLocalStation('de-a', 'Antenne Bayern', 'DE'),
    ];
    const frenchStations = [
      makeLocalStation('fr-1', 'France Inter', 'FR'),
      makeLocalStation('fr-2', 'FIP Paris', 'FR'),
    ];

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/stations?country=FR')) {
        return new Response(JSON.stringify({ stations: frenchStations }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/api/stations?country=DE')) {
        return new Response(JSON.stringify({ stations: germanStations }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    try {
      render(
        React.createElement(WebPlayerShell, {
          initialStations: [...getSoundscapeStations(), ...getRadioParadiseStations()],
          initialDetectedCountryCode: 'DE',
          initialLocalStations: germanStations,
        }),
      );

      // Open the combined Passport & Folk section (defaults to Local & Folklore tab)
      fireEvent.click(screen.getByTestId('section-tab-passport'));
      expect(screen.getByTestId('virtual-passport-section')).toBeTruthy();
      expect(screen.getByText(/Top Local Music Stations in Germany/i)).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: 'Choose country for local radio' }));
      fireEvent.change(screen.getByLabelText('Search countries'), { target: { value: 'FR' } });
      const pickerDialog = screen.getByRole('dialog', { name: 'Local Radio Country' });
      fireEvent.click(within(pickerDialog).getByRole('button', { name: /France/i }));

      await waitFor(() => {
        expect(useWebPlayerStore.getState().preferredCountryCode).toBe('FR');
        expect(screen.getByText(/Top Local Music Stations in France/i)).toBeTruthy();
        expect(screen.getByText('France Inter')).toBeTruthy();
        expect(screen.getByText('FIP Paris')).toBeTruthy();
      });
    } finally {
      useWebPlayerStore.setState({ preferredCountryCode: null });
      globalThis.fetch = originalFetch;
    }
  });

  it('preserves popularity order inside local-radio category with pinned stations first', () => {
    // Popularity order from API: Zebra -> Alpha -> Beta (NOT alphabetical)
    const localStations = [
      makeLocalStation('loc-1', 'Zebra FM', 'DE'),
      makeLocalStation('loc-2', 'Alpha Radio', 'DE'),
      makeLocalStation('loc-3', 'Beta Hits', 'DE'),
    ];

    render(
      React.createElement(StationBrowser, {
        stations: [...getSoundscapeStations(), ...localStations],
        loading: false,
        selectedCategoryId: LOCAL_RADIO_CATEGORY_ID,
        onSelectCategory: vi.fn(),
        searchQuery: '',
        activeStationId: null,
        isPlaying: false,
        pinnedStationIds: ['loc-3'],
        onPlayStation: vi.fn(),
        onTogglePlayPause: vi.fn(),
        onTogglePin: vi.fn(),
        localCountryCode: 'DE',
        localCountryStations: localStations,
        onSelectCountry: vi.fn(),
      }),
    );

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((el) => el.textContent);

    // Pinned 'Beta Hits' is first; remaining stations stay in API popularity order ('Zebra FM' before 'Alpha Radio')
    expect(headings).toEqual(['Beta Hits', 'Zebra FM', 'Alpha Radio']);
  });
});

describe('PWA assets & Next.js CSP headers', () => {
  it('exposes /embed CSP frame-ancestors and SAMEORIGIN on non-embed routes', async () => {
    const headerRules = await nextConfig.headers?.();
    expect(Array.isArray(headerRules)).toBe(true);
    const embedRule = headerRules?.find((r) => r.source === '/embed');
    const cspHeader = embedRule?.headers.find((h) => h.key === 'Content-Security-Policy');
    expect(cspHeader?.value).toBe(
      "frame-ancestors 'self' https://ez2stay.com https://*.ez2stay.com https://*.ez2stay.site https: https://localhost:* http://localhost:*",
    );

    const nonEmbedRule = headerRules?.find((r) => r.source === '/:path((?!embed).*)');
    const xfoHeader = nonEmbedRule?.headers.find((h) => h.key === 'X-Frame-Options');
    expect(xfoHeader?.value).toBe('SAMEORIGIN');
  });

  it('ships real crisp PNG icons (192, 512, 180) referenced by manifest.webmanifest', () => {
    const iconsDir = resolve(__dirname, '../public/icons');
    const expected: readonly [string, number][] = [
      ['icon-192.png', 192],
      ['icon-512.png', 512],
      ['apple-touch-icon.png', 180],
    ];

    for (const [filename, size] of expected) {
      const buf = readFileSync(resolve(iconsDir, filename));
      // Verify PNG signature
      expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(
        true,
      );
      expect(buf.readUInt32BE(16)).toBe(size);
      expect(buf.readUInt32BE(20)).toBe(size);
    }

    const manifestRaw = readFileSync(resolve(__dirname, '../public/manifest.webmanifest'), 'utf8');
    const manifest = JSON.parse(manifestRaw) as {
      display: string;
      background_color: string;
      theme_color: string;
      icons: { src: string; type: string }[];
    };
    expect(manifest.display).toBe('standalone');
    expect(manifest.background_color).toBe('#f6f8fd');
    expect(manifest.theme_color).toBe('#eef2ff');
    expect(manifest.icons.some((i) => i.src === '/icons/icon-192.png' && i.type === 'image/png')).toBe(
      true,
    );
    expect(manifest.icons.some((i) => i.src === '/icons/icon-512.png' && i.type === 'image/png')).toBe(
      true,
    );
    expect(manifest.icons.some((i) => i.src === '/icons/icon.svg' && i.type === 'image/svg+xml')).toBe(
      true,
    );
  });
});
