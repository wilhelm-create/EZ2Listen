import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
import BroadcastersPage from '../src/app/broadcasters/page';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import robots from '../src/app/robots';
import sitemap from '../src/app/sitemap';
import { EmbedPlayerWidget } from '../src/components/EmbedPlayerWidget';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { sanitizeStayName } from '../src/lib/stay-params';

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
    expect(body).toContain('Mother Earth Radio');
    expect(body).toContain('JB Radio-2');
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
    expect(urls).toContain('https://ez2listen.com/broadcasters');
    expect(urls).toContain('https://ez2listen.com/privacy');
  });
});

describe('Download and Broadcasters pages', () => {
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
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Setup-1.0.0-x64.exe',
    );
    expect(html).toContain(
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest/download/EZ2Listen-Portable-1.0.0-x64.exe',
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

  it('renders Broadcasters page with direct origin streaming, opt-out contact, and SiteBrandFooter', () => {
    const { container } = render(React.createElement(BroadcastersPage));
    const text = container.textContent ?? '';
    expect(text).toContain('$0');
    expect(text).toContain('contact@ez2listen.com');
    expect(text).toContain('Built & sponsored by EZ2Stay');
    expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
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

    // Renders guest welcome banner
    expect(screen.getByText(/Welcome, guest of/i)).toBeTruthy();
    expect(screen.getByText('Popcorn Hostel')).toBeTruthy();

    // Every rendered station button must belong to lobbySafe === true soundscapes
    const stationButtons = screen.getAllByRole('listitem');
    expect(stationButtons.length).toBe(soundscapes.length);
    expect(stationButtons.length).toBe(8);

    const soundscapeNames = new Set(soundscapes.map((s) => s.name));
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
});

describe('WebPlayerShell positioning, Quick-Mode Pills, Install App Modal & Mobile Sleep Timer', () => {
  it('renders hero positioning, 4 quick-mode pills, ?stay= welcome banner, Install App modal, mobile Sleep Timer, and SiteBrandFooter', () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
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
          initialPreset: 'sleep',
        }),
      );

      const text = container.textContent ?? '';
      expect(text).toContain('Zero-Ad World Radio & Travel Soundscapes — Free for Everyone');
      expect(text).toContain('Sleep & Stay Shield');
      expect(text).toContain('Zero-Ad Hi-Fi & FLAC');
      expect(text).toContain('Focus & Nomad Work');
      expect(text).toContain('World & Local (RO)');
      expect(text).toContain('Welcome, guest of Serene Studio');
      expect(text).toContain('Built & sponsored by EZ2Stay');
      expect(text).toContain('Open Source (Apache-2.0)');
      expect(text).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
      expect(text).not.toMatch(FORBIDDEN_YOURADIO_REGEX);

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
        screen.getByText(
          /Offline \/ Airplane Mode — Procedural Travel & Sleep Soundscapes Active/i,
        ),
      ).toBeTruthy();
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    } finally {
      globalThis.fetch = originalFetch;
    }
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
    expect(manifest.background_color).toBe('#020617');
    expect(manifest.theme_color).toBe('#020617');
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
