import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  buildCanonicalTrackKey,
  createEmptyPassportStats,
  getCuratedZeroAdStations,
  getSoundscapeStations,
} from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    resume: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn(),
    setMuted: vi.fn(),
    setVolume: vi.fn(),
    setCrossfadeMs: vi.fn(),
    setStationGainDb: vi.fn(),
    setEqBands: vi.fn(),
    setEqBandGain: vi.fn(),
    cancelSleepFadeOut: vi.fn(),
    startSleepFadeOut: vi.fn(),
    subscribe: vi.fn(() => () => {}),
    setMediaSessionNavigationHandlers: vi.fn(),
    updateMediaSessionMetadata: vi.fn(),
    getState: () => ({
      isPlaying: false,
      isBuffering: false,
      dspActive: false,
      adShieldActive: false,
      isPreviewPlaying: false,
      currentTimeSec: 0,
      durationSec: 0,
    }),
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

import { ListeningPassportModal } from '../src/components/ListeningPassportModal';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

function installMockCanvas2d(): void {
  const mockCtx = {
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    fillRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 10 })),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    textAlign: 'center',
    textBaseline: 'alphabetic',
  } as unknown as CanvasRenderingContext2D;

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((contextId: string) =>
    contextId === '2d' ? mockCtx : null) as typeof HTMLCanvasElement.prototype.getContext);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
    'data:image/png;base64,MOCK_PASSPORT_CARD',
  );
}

beforeEach(() => {
  useWebPlayerStore.setState({
    activeStation: null,
    activeOfflinePackId: null,
    activeMixLayers: [],
    recentlyPlayed: [],
    listeningPassport: createEmptyPassportStats(new Date(2026, 11, 10, 12, 0, 0)),
  });
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
  vi.restoreAllMocks();
});

describe('useWebPlayerStore local Listening Passport tracking & reset', () => {
  it('records live radio minutes, 0-MB soundscape minutes, and ad-free tracks locally with zero network telemetry, and resets cleanly', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const worldStation =
      getCuratedZeroAdStations().find((s) => Boolean(s.countryCode)) ?? {
        ...getCuratedZeroAdStations()[0]!,
        countryCode: 'FR',
      };
    const soundscapeStation = getSoundscapeStations()[0]!;

    // 1. Record 2 minutes on a world radio station
    useWebPlayerStore.setState({ activeStation: worldStation, isPlaying: true });
    useWebPlayerStore.getState().recordPassportListeningMinute();
    useWebPlayerStore.getState().recordPassportListeningMinute();

    // 2. Record 5 minutes on a 0-MB procedural soundscape
    useWebPlayerStore.setState({ activeStation: soundscapeStation, isPlaying: true });
    for (let i = 0; i < 5; i += 1) {
      useWebPlayerStore.getState().recordPassportListeningMinute();
    }

    // 3. Record an ad-free track
    useWebPlayerStore.getState().recordPlayedTrack({
      canonicalKey: buildCanonicalTrackKey('Air', 'La Femme d’Argent'),
      title: 'La Femme d’Argent',
      artist: 'Air',
      rawStreamTitle: 'Air - La Femme d’Argent',
      stationId: worldStation.id,
      stationName: worldStation.name,
      providerId: worldStation.providerId,
      startedAtIso: '2026-12-10T12:05:00.000Z',
    });

    const stats = useWebPlayerStore.getState().listeningPassport;
    expect(stats.totalListeningMinutes).toBe(7);
    expect(stats.zeroMbMinutes).toBe(5);
    expect(stats.adFreeTracksHeard).toBe(1);
    expect(stats.countryMinutes[worldStation.countryCode!.toUpperCase()]).toBe(2);
    expect(stats.stationMinutes[worldStation.id]?.minutes).toBe(2);
    expect(stats.stationMinutes[soundscapeStation.id]?.minutes).toBe(5);
    expect(stats.activeDays.length).toBe(1);
    expect(fetchSpy).not.toHaveBeenCalled();

    // 4. Reset local passport stats
    useWebPlayerStore.getState().resetListeningPassport();
    const afterReset = useWebPlayerStore.getState().listeningPassport;
    expect(afterReset.totalListeningMinutes).toBe(0);
    expect(afterReset.zeroMbMinutes).toBe(0);
    expect(afterReset.adFreeTracksHeard).toBe(0);
    expect(afterReset.countryMinutes).toEqual({});
    expect(afterReset.stationMinutes).toEqual({});
    expect(afterReset.activeDays).toEqual([]);
  });
});

describe('ListeningPassportModal mobile-first UI & interactions', () => {
  const sampleNow = new Date(2026, 11, 10, 15, 0, 0);
  const sampleStats = {
    totalListeningMinutes: 180, // 3.0h
    zeroMbMinutes: 50, // 50 * 1.44 = 72 MB
    adFreeTracksHeard: 28,
    countryMinutes: {
      FR: 80,
      RO: 30,
      CH: 20,
    },
    stationMinutes: {
      'fip:live': { name: 'FIP Radio', minutes: 80, countryCode: 'FR' },
      'soundscape:soft-rain': { name: 'Soft Rain', minutes: 50 },
      'ro:guerilla': { name: 'Radio Guerrilla', minutes: 30, countryCode: 'RO' },
      'swiss:jazz': { name: 'Radio Swiss Jazz', minutes: 20, countryCode: 'CH' },
    },
    activeDays: ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'],
    lastUpdatedIso: sampleNow.toISOString(),
  };

  it('renders 4 stat tiles, country pills, top stations, 1080x1080 canvas preview, and min-h-[44px] touch targets', () => {
    installMockCanvas2d();

    render(
      <I18nProvider locale="en">
        <ListeningPassportModal
          open={true}
          onClose={() => {}}
          stats={sampleStats}
          onResetStats={() => {}}
          nowDate={sampleNow}
        />
      </I18nProvider>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Privacy-First Listening Passport' });
    expect(dialog).toBeTruthy();

    // 4 stat tiles with apple-glass-card styling
    expect(screen.getByTestId('passport-tile-hours').className).toContain('apple-glass-card');
    expect(screen.getByTestId('passport-value-hours').textContent).toBe('3.0h');

    expect(screen.getByTestId('passport-tile-countries').className).toContain('apple-glass-card');
    expect(screen.getByTestId('passport-value-countries').textContent).toBe('3');
    const countryPillsText = screen.getByTestId('passport-country-pills').textContent ?? '';
    expect(countryPillsText).toContain('FR');
    expect(countryPillsText).toContain('RO');
    expect(countryPillsText).toContain('CH');

    expect(screen.getByTestId('passport-tile-data-saved').className).toContain('apple-glass-card');
    expect(screen.getByTestId('passport-value-data-saved').textContent).toBe('72 MB');

    expect(screen.getByTestId('passport-tile-streak').className).toContain('apple-glass-card');
    expect(screen.getByTestId('passport-value-streak').textContent).toBe('4 days');

    // Top stations ordered descending by minutes
    const topStationsText = screen.getByTestId('passport-top-stations').textContent ?? '';
    expect(topStationsText).toContain('FIP Radio');
    expect(topStationsText).toContain('80 min');
    expect(topStationsText).toContain('Soft Rain');
    expect(topStationsText).toContain('50 min');

    // Live 1080x1080 canvas preview
    const canvas = screen.getByTestId('passport-share-canvas') as HTMLCanvasElement;
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1080);

    // Verify 44px touch targets on primary interactive controls
    const closeBtn = screen.getByRole('button', { name: 'Close Listening Passport' });
    const downloadBtn = screen.getByRole('button', { name: 'Download PNG Card' });
    const shareBtn = screen.getByRole('button', { name: 'Share' });
    const resetBtn = screen.getByRole('button', { name: 'Reset Local Stats' });

    for (const btn of [closeBtn, downloadBtn, shareBtn, resetBtn]) {
      expect(btn.className).toContain('min-h-[44px]');
    }
  });

  it('supports PNG download, Share action, inline Reset confirmation, Escape close, and backdrop close', async () => {
    installMockCanvas2d();
    const onClose = vi.fn();
    const onResetStats = vi.fn();

    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    render(
      <I18nProvider locale="en">
        <ListeningPassportModal
          open={true}
          onClose={onClose}
          stats={sampleStats}
          onResetStats={onResetStats}
          nowDate={sampleNow}
        />
      </I18nProvider>,
    );

    // 1. Download PNG Card
    fireEvent.click(screen.getByRole('button', { name: 'Download PNG Card' }));
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);

    // 2. Share fallback via clipboard when navigator.share is absent
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Share' }));
    });
    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0]?.[0]).toContain('3.0h ad-free radio across 3 countries');
    expect(writeTextMock.mock.calls[0]?.[0]).toContain('72 MB saved');

    // 3. Inline Reset confirmation (Cancel first, then Confirm Reset)
    fireEvent.click(screen.getByRole('button', { name: 'Reset Local Stats' }));
    expect(
      screen.getByText('Clear all local passport listening stats on this device?'),
    ).toBeTruthy();

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    expect(cancelBtn.className).toContain('min-h-[44px]');
    fireEvent.click(cancelBtn);
    expect(onResetStats).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Reset Local Stats' }));
    const confirmBtn = screen.getByRole('button', { name: 'Confirm Reset' });
    expect(confirmBtn.className).toContain('min-h-[44px]');
    fireEvent.click(confirmBtn);
    expect(onResetStats).toHaveBeenCalledTimes(1);

    // 4. Escape key closes modal
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    // 5. Backdrop click closes modal
    fireEvent.click(screen.getByTestId('listening-passport-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('opens from WebPlayerShell header button and accumulates 1 listening minute every 60s during active playback', () => {
    vi.useFakeTimers();
    installMockCanvas2d();
    const soundscapes = getSoundscapeStations();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/stations')) {
        return new Response(
          JSON.stringify({ stations: soundscapes, count: soundscapes.length }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    useWebPlayerStore.setState({
      stations: soundscapes,
      activeStation: soundscapes[0]!,
      isPlaying: true,
    });

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={soundscapes} />
      </I18nProvider>,
    );

    expect(useWebPlayerStore.getState().listeningPassport.totalListeningMinutes).toBe(0);

    // Advance 60 seconds of active playback
    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(useWebPlayerStore.getState().listeningPassport.totalListeningMinutes).toBe(1);
    expect(useWebPlayerStore.getState().listeningPassport.zeroMbMinutes).toBe(1);

    // Click Passport trigger button in WebPlayerShell header (starts with newcomer shield)
    const triggerBtn = screen.getByTestId('open-passport-button');
    expect(triggerBtn.className).toContain('min-h-[44px]');
    expect(screen.getByTestId('passport-shield-newcomer')).toBeTruthy();
    expect(triggerBtn.textContent).toContain('Audio Rookie');
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('dialog', { name: 'Privacy-First Listening Passport' })).toBeTruthy();
    expect(screen.getByTestId('passport-value-data-saved').textContent).toBe('1 MB');

    vi.useRealTimers();
  });

  it('renders level & badges on overview, country explorer channels, and incoming duel comparison', async () => {
    installMockCanvas2d();
    const stations = getCuratedZeroAdStations();
    const sampleStation = stations[0]!;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/passport/recommendations')) {
        return new Response(
          JSON.stringify({
            countryCode: 'FR',
            countryName: 'France',
            guide: {
              countryCode: 'FR',
              region: 'Europe',
              signatureGenres: ['Eclectic FIP', 'French Chanson', 'Classical'],
              editorialTagline: 'Parisian genre-hopping curation.',
              curatedStationHints: ['fip'],
              representativeTags: ['eclectic'],
            },
            stations: [sampleStation],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/api/passport/leaderboard')) {
        return new Response(
          JSON.stringify({
            board: 'weekly',
            periodKey: '2026-W50',
            totalParticipants: 1,
            entries: [],
            currentUser: null,
            persistence: 'memory',
            configured: false,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const onPlayStation = vi.fn();
    const nowDate = new Date('2026-12-10T12:00:00Z');
    const stats = {
      ...createEmptyPassportStats(nowDate),
      totalListeningMinutes: 90,
      countryMinutes: { RO: 60, FR: 30 },
      activeDays: ['2026-12-09', '2026-12-10'],
    };

    render(
      <I18nProvider locale="en">
        <ListeningPassportModal
          open
          onClose={() => {}}
          stats={stats}
          onResetStats={() => {}}
          onPlayStation={onPlayStation}
          nowDate={nowDate}
          incomingChallenge={{
            v: 1,
            name: 'Elena',
            minutes: 30,
            hours: '0.5',
            countries: 1,
            streak: 1,
            mbSaved: 0,
            xp: 45,
            level: 1,
            levelId: 'listener',
            badges: [],
            createdAt: nowDate.toISOString(),
          }}
          incomingChallengeVerified
          initialTab="overview"
        />
      </I18nProvider>,
    );

    // Incoming challenge opens directly on Duel tab with Head-to-Head comparison
    expect(screen.getByTestId('passport-incoming-duel')).toBeTruthy();
    expect(screen.getByTestId('duel-verdict').textContent).toContain('You lead this duel!');

    // Switch to Overview tab and verify Level & Badges with heraldic shields
    fireEvent.click(screen.getByTestId('passport-tab-overview'));
    expect(screen.getByTestId('passport-level-banner')).toBeTruthy();
    expect(screen.getByTestId('passport-badges-grid')).toBeTruthy();
    expect(screen.getByTestId('passport-badge-first_hour').textContent).toContain('Unlocked');
    expect(screen.getAllByTestId('passport-shield-first_hour').length).toBeGreaterThanOrEqual(1);

    // Switch to By Country Explorer tab and click Listen on representative channel
    fireEvent.click(screen.getByTestId('passport-tab-explore'));
    expect(screen.getByTestId('passport-explorer-panel')).toBeTruthy();
    fireEvent.click(screen.getByTestId('explorer-country-FR'));
    const playBtn = await screen.findByTestId(`explorer-play-${sampleStation.id}`);
    fireEvent.click(playBtn);
    expect(onPlayStation).toHaveBeenCalledWith(sampleStation);

    // Switch to Leaderboard tab and verify opt-in form
    fireEvent.click(screen.getByTestId('passport-tab-leaderboard'));
    expect(screen.getByTestId('leaderboard-optin-form')).toBeTruthy();

    vi.unstubAllGlobals();
  });
});
