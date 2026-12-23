import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
} from '@ez2listen/core';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
  }) => React.createElement('a', { href, ...rest }, children),
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
  usePathname: () => '/',
}));

vi.mock('next/script', () => ({
  default: ({
    id,
    children,
  }: {
    id?: string;
    children?: React.ReactNode;
  }) => React.createElement('script', { id }, children),
}));

import RootLayout from '../src/app/layout';
import sitemap from '../src/app/sitemap';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';
import CountryRadioPage from '../src/app/radio/[country]/page';
import GenreRadioPage from '../src/app/genre/[slug]/page';
import SoundscapePage from '../src/app/soundscapes/[slug]/page';
import LobbyMusicNoFeesPage from '../src/app/lobby-music-no-fees/page';
import ObsStreamRadioPage from '../src/app/obs-stream-radio/page';
import AirplaneModeSleepSoundsPage from '../src/app/airplane-mode-sleep-sounds/page';
import { HostReferralModal } from '../src/components/HostReferralModal';
import { InstallAppModal } from '../src/components/InstallAppModal';
import { MixBuilderModal } from '../src/components/MixBuilderModal';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { WebShareModal, generateClientQrMatrix } from '../src/components/WebShareModal';
import { I18nProvider } from '../src/lib/i18n/context';
import { WebAudioEngine, getWebAudioEngine } from '../src/lib/web-audio-engine';
import {
  BUILTIN_SOUNDSCAPE_MIX_PRESETS,
  parseCountryParam,
  parseExtendedWelcomePreset,
  parseInstallFlag,
  parseSoundscapeMix,
  parseSoundscapeParam,
  sanitizeAffiliateParam,
  serializeSoundscapeMix,
  useWebPlayerStore,
} from '../src/lib/web-store';

const ROMANIAN_CEDILLA_REGEX = /[\u015f\u0163\u015e\u0162]/;
const GREEN_CLASS_REGEX = /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

beforeEach(() => {
  window.localStorage.clear();
  useWebPlayerStore.setState({
    lobbySafeLocked: false,
    ambassadorCode: null,
    hostRefCode: null,
    lastStayName: null,
    sleepSessionCompleted: null,
    activeStation: null,
    activeMixLayers: [],
    activeMixName: null,
    sleepTimerMinutes: null,
    sleepTimerEndsAt: null,
    sleepEndsAtMs: null,
    isPlaying: false,
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Phase 1 + 2A: Soundscape mix parser, presets & param sanitization', () => {
  it('parses and serializes up to 4 soundscape mix layers cleanly', () => {
    const parsed = parseSoundscapeMix(
      'brown-noise:75,soft-rain:45,warm-fireplace:30,ocean-waves:20,pink-noise:15',
    );
    expect(parsed).toEqual([
      { id: 'brown-noise', gain: 75 },
      { id: 'soft-rain', gain: 45 },
      { id: 'warm-fireplace', gain: 30 },
      { id: 'ocean-waves', gain: 20 },
    ]);
    expect(serializeSoundscapeMix(parsed)).toBe(
      'brown-noise:75,soft-rain:45,warm-fireplace:30,ocean-waves:20',
    );

    // Invalid IDs and duplicates are dropped, gains clamped to 0..100
    expect(
      parseSoundscapeMix('invalid-id:50,brown-noise:0,pink-noise:140,pink-noise:20'),
    ).toEqual([
      { id: 'brown-noise', gain: 0 },
      { id: 'pink-noise', gain: 100 },
    ]);
  });

  it('includes the 4 required built-in soundscape mix presets', () => {
    const names = BUILTIN_SOUNDSCAPE_MIX_PRESETS.map((p) => p.name);
    expect(names).toEqual([
      'Hostel Dorm Shield',
      'Red-Eye Flight Cabin',
      'Rainy Cabin Fireplace',
      '40Hz Deep Coding',
    ]);
  });

  it('validates affiliate codes, lobby-safe preset, soundscape, country, and install flags', () => {
    expect(sanitizeAffiliateParam('alex_travel-1')).toBe('alex_travel-1');
    expect(sanitizeAffiliateParam('a')).toBeNull();
    expect(sanitizeAffiliateParam('<script>')).toBeNull();

    expect(parseExtendedWelcomePreset('lobby-safe')).toBe('lobby-safe');
    expect(parseExtendedWelcomePreset('SLEEP')).toBe('sleep');
    expect(parseExtendedWelcomePreset('invalid')).toBeNull();

    expect(parseSoundscapeParam('soundscape:mountain-creek')).toBe('mountain-creek');
    expect(parseSoundscapeParam('cabin-flight')).toBe('cabin-flight');
    expect(parseSoundscapeParam('unknown')).toBeNull();

    expect(parseCountryParam('ro')).toBe('RO');
    expect(parseInstallFlag('1')).toBe(true);
    expect(parseInstallFlag('true')).toBe(true);
    expect(parseInstallFlag('0')).toBe(false);
  });

  it('plays multi-layer mixes in WebAudioEngine and updates layer volumes cleanly', async () => {
    const engine = new WebAudioEngine();
    await engine.playSoundscapeMix(
      [
        { id: 'brown-noise', gain: 80 },
        { id: 'soft-rain', gain: 40 },
      ],
      'Test Mix',
    );
    expect(engine.getState().isPlaying).toBe(true);
    expect(engine.getState().activeStationId).toBe('soundscape:mix');
    expect(engine.getActiveMixLayers()).toEqual([
      { id: 'brown-noise', gain: 80 },
      { id: 'soft-rain', gain: 40 },
    ]);

    engine.updateSoundscapeMixLayerVolumes([
      { id: 'brown-noise', gain: 60 },
      { id: 'soft-rain', gain: 90 },
    ]);
    expect(engine.getActiveMixLayers()).toEqual([
      { id: 'brown-noise', gain: 60 },
      { id: 'soft-rain', gain: 90 },
    ]);
    engine.destroy();
  });
});

describe('Store: Strict lobbySafe lock, ambassadorCode & sleepSessionCompleted', () => {
  it('blocks non-lobbySafe stations when lobbySafeLocked is true', async () => {
    const soundscapes = getSoundscapeStations();
    const radioParadise = getRadioParadiseStations();
    const commercial = radioParadise[0]!;
    const safe = soundscapes[0]!;

    useWebPlayerStore.getState().setStations([...radioParadise, ...soundscapes]);
    useWebPlayerStore.getState().setLobbySafeLocked(true);

    await useWebPlayerStore.getState().playStation(commercial);
    expect(useWebPlayerStore.getState().activeStation).toBeNull();

    await useWebPlayerStore.getState().playStation(safe);
    expect(useWebPlayerStore.getState().activeStation?.id).toBe(safe.id);
    expect(useWebPlayerStore.getState().activeStation?.lobbySafe).toBe(true);
  });

  it('persists ambassadorCode and sets sleepSessionCompleted when sleep timer finishes naturally', () => {
    vi.useFakeTimers();
    useWebPlayerStore.getState().setLastStayName('Popcorn Hostel');
    useWebPlayerStore.getState().setAmbassadorCode('wilhelm-10');
    expect(useWebPlayerStore.getState().ambassadorCode).toBe('wilhelm-10');

    useWebPlayerStore.getState().setSleepTimer(1);
    expect(useWebPlayerStore.getState().sleepSessionCompleted).toBeNull();

    vi.advanceTimersByTime(60_500);
    const completed = useWebPlayerStore.getState().sleepSessionCompleted;
    expect(completed).not.toBeNull();
    expect(completed?.stayName).toBe('Popcorn Hostel');
    expect(completed?.dismissed).toBe(false);

    useWebPlayerStore.getState().dismissSleepSessionCompleted();
    expect(useWebPlayerStore.getState().sleepSessionCompleted?.dismissed).toBe(true);
  });
});

describe('Phase 2B + A3: HostReferralModal (ez2listen.com only) & Morning-After Card', () => {
  it('renders 15-sec pitch, 32 languages copy, ?stay= guardrail, WhatsApp/Email only (zero Booking.com), ROI calculator & QR', () => {
    const onSave = vi.fn();
    const onPlay = vi.fn();
    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'ro' },
        React.createElement(HostReferralModal, {
          open: true,
          onClose: () => {},
          ambassadorCode: 'traveler99',
          onSaveAmbassadorCode: onSave,
          stayName: 'Popcorn Hostel',
          onPlayDemoSoundscape: onPlay,
          onTogglePlayPause: () => {},
        }),
      ),
    );

    const text = container.textContent ?? '';
    const html = container.innerHTML;

    expect(text).toContain('100% Fără Taxe UCMR-ADA');
    expect(text).toContain('32 de limbi');
    expect(text).not.toContain('31 ');
    expect(text).toContain('Cazarea curentă (Popcorn Hostel) folosește probabil deja EZ2Stay');
    expect(text).toContain('URMĂTORUL hostel, pensiune sau Airbnb');
    expect(text).toContain('€10–€25/mo');
    expect(text).toContain('€50–€70/mo');
    expect(text).toContain('€140/mo');
    expect(text).toContain('€15');
    expect(text).toContain('Stripe Connect Express');

    // Never mention Booking.com links!
    expect(html.toLowerCase()).not.toContain('booking.com');
    expect(html).toContain('https://wa.me/?text=');
    expect(html).toContain('https://ez2stay.com/affiliates?mode=traveler');
    expect(text).toContain('ez2stay.com/go/traveler99');
    expect(text).not.toMatch(ROMANIAN_CEDILLA_REGEX);
    expect(html).not.toMatch(GREEN_CLASS_REGEX);

    fireEvent.click(screen.getByRole('button', { name: /Demo 1-Tap Lobby-Safe/i }));
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect((onPlay.mock.calls[0]?.[0] as { lobbySafe?: boolean }).lobbySafe).toBe(true);
  });

  it('WebPlayerShell strictly locks to lobbySafe soundscapes on ?preset=lobby-safe and hides non-lobby stations', () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stations: getSoundscapeStations() }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const soundscapes = getSoundscapeStations();
    const radioParadise = getRadioParadiseStations();
    const curated = getCuratedZeroAdStations();

    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebPlayerShell, {
          initialStations: [...radioParadise, ...curated, ...soundscapes],
          initialPreset: 'lobby-safe',
          initialStayName: 'Lobby Hostel',
        }),
      ),
    );

    const text = container.textContent ?? '';
    expect(text).toContain('Lobby-Safe Lock Active');
    expect(text).toContain('Brown Noise');
    expect(text).not.toContain(radioParadise[0]!.name);
  });

  it('renders Morning-After-Sleep-Timer dismissible card in WebPlayerShell when sleepSessionCompleted is active', () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    useWebPlayerStore.getState().recordSleepSessionCompleted('Alpine Cabin');

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebPlayerShell, {
          initialStations: getSoundscapeStations(),
        }),
      ),
    );

    expect(screen.getByRole('region', { name: /Morning sleep session recap/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Dismiss sleep recap/i }));
    expect(screen.queryByRole('region', { name: /Morning sleep session recap/i })).toBeNull();
  });
});

describe('Phase 2A: QR Matrix, WebShareModal, MixBuilderModal & InstallAppModal Pre-Flight Check', () => {
  it('generateClientQrMatrix generates valid square finder-patterned matrices', () => {
    const matrix = generateClientQrMatrix('https://ez2stay.com/go/alex-travel');
    const size = matrix.length;
    expect(size).toBeGreaterThanOrEqual(21);
    expect(matrix.every((row) => row.length === size)).toBe(true);
    // Top-left finder corners are dark
    expect(matrix[0]?.[0]).toBe(true);
    expect(matrix[0]?.[6]).toBe(true);
    expect(matrix[6]?.[0]).toBe(true);
    expect(matrix[3]?.[3]).toBe(true);
    // Top-right & bottom-left finder centers are dark
    expect(matrix[3]?.[size - 4]).toBe(true);
    expect(matrix[size - 4]?.[3]).toBe(true);
  });

  it('WebShareModal defaults Host €50 Gift QR toggle to OFF and builds ?station= / ?mix= deep-links', () => {
    const rp = getRadioParadiseStations()[0]!;
    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebShareModal, {
          open: true,
          onClose: () => {},
          track: null,
          station: rp,
        }),
      ),
    );

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    expect(container.textContent).toContain('?station=');
  });

  it('WebShareModal transitions cleanly from closed -> open -> closed without hook-order crashes', () => {
    const soundscapeStations = getSoundscapeStations();
    const generativeStation =
      soundscapeStations.find((s) => s.id === 'gen-eno-ambient') ?? soundscapeStations[0]!;

    const { rerender } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebShareModal, {
          open: false,
          onClose: () => {},
          track: null,
          station: generativeStation,
        }),
      ),
    );
    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebShareModal, {
          open: true,
          onClose: () => {},
          track: null,
          station: generativeStation,
        }),
      ),
    );
    expect(screen.getByRole('dialog')).toBeTruthy();

    rerender(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WebShareModal, {
          open: false,
          onClose: () => {},
          track: null,
          station: generativeStation,
        }),
      ),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('MixBuilderModal renders built-in presets and ?mix= deep-link', () => {
    const onPlayMix = vi.fn();
    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(MixBuilderModal, {
          open: true,
          onClose: () => {},
          activeMixLayers: [{ id: 'brown-noise', gain: 80 }],
          activeMixName: 'Hostel Dorm Shield',
          isPlayingMix: false,
          onPlayMix,
          onUpdateLayerVolumes: () => {},
          onStopMix: () => {},
        }),
      ),
    );

    expect(container.textContent).toContain('Hostel Dorm Shield');
    expect(container.textContent).toContain('Rainy Cabin Fireplace');
    expect(container.textContent).toContain('?mix=brown-noise:80');
  });

  it('InstallAppModal runs Pre-Flight Airplane Mode offline self-check', async () => {
    vi.spyOn(getWebAudioEngine(), 'runOfflineAudioSelfCheck').mockResolvedValue({
      audioContextOk: true,
      proceduralOk: true,
    });

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(InstallAppModal, {
          open: true,
          onClose: () => {},
          canNativeInstall: false,
          isIos: false,
          installedJustNow: false,
          onTriggerNativeInstall: async () => 'unavailable',
          stayName: 'Popcorn Hostel',
        }),
      ),
    );

    expect(screen.getByText(/Discovered at Popcorn Hostel/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Run 1s Offline Check/i }));

    await waitFor(() => {
      expect(screen.getByText(/Procedural Web Audio Ready/i)).toBeTruthy();
    });
  });
});

describe('Phase 1 + 3: Programmatic SEO routes, sitemap.ts, llms.txt & layout.tsx JSON-LD', () => {
  it('sitemap() excludes /embed and includes the 6 programmatic SEO route families', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.includes('/embed'))).toBe(false);
    expect(urls).toContain('https://ez2listen.com/lobby-music-no-fees');
    expect(urls).toContain('https://ez2listen.com/obs-stream-radio');
    expect(urls).toContain('https://ez2listen.com/airplane-mode-sleep-sounds');
    expect(urls).toContain('https://ez2listen.com/radio/ro');
    expect(urls).toContain('https://ez2listen.com/genre/chill-lofi');
    expect(urls).toContain('https://ez2listen.com/soundscapes/brown-noise');
  });

  it('renders all 6 SSR SEO routes cleanly including explicit PRO disclaimer on /lobby-music-no-fees', async () => {
    const pages = await Promise.all([
      CountryRadioPage({ params: Promise.resolve({ country: 'ro' }) }),
      GenreRadioPage({ params: Promise.resolve({ slug: 'chill-lofi' }) }),
      SoundscapePage({ params: Promise.resolve({ slug: 'brown-noise' }) }),
      Promise.resolve(LobbyMusicNoFeesPage()),
      Promise.resolve(ObsStreamRadioPage()),
      Promise.resolve(AirplaneModeSleepSoundsPage()),
    ]);

    for (const element of pages) {
      cleanup();
      const { container } = render(element);
      expect(container.textContent?.length).toBeGreaterThan(200);
      expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    }

    cleanup();
    const { container: lobbyContainer } = render(LobbyMusicNoFeesPage());
    const lobbyText = lobbyContainer.textContent ?? '';
    expect(lobbyText).toContain('UCMR-ADA');
    expect(lobbyText).toContain('ASCAP');
    expect(lobbyText).toContain('?preset=lobby-safe');
    expect(lobbyText).toContain('does not constitute formal legal advice');
  });

  it('llms.txt and llms-full.txt include canonical deep-links and winget command', async () => {
    const [shortRes, fullRes] = [getLlmsTxt(), getLlmsFullTxt()];
    const shortBody = await shortRes.text();
    const fullBody = await fullRes.text();

    for (const body of [shortBody, fullBody]) {
      expect(body).toContain('?mix=');
      expect(body).toContain('?station=');
      expect(body).toContain('/embed?preset=lobby-safe');
      expect(body).toContain('winget install EchipaDeTocilari.EZ2Listen');
      expect(body).not.toMatch(/(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b)/i);
    }
  });

  it('RootLayout injects global SoftwareApplication and FAQPage JSON-LD', () => {
    const tree = RootLayout({ children: React.createElement('div', null, 'child') });
    const serialized = JSON.stringify(tree);
    expect(serialized).toContain('SoftwareApplication');
    expect(serialized).toContain('FAQPage');
  });
});
