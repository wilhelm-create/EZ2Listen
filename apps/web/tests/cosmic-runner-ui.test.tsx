import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Station, VisualizerPalette } from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    getLiveFrequencyData: () => null,
    getFrequencyData: () => new Uint8Array(128),
  }),
}));

import { BeatAnalyzer } from '../src/lib/game/beat-analyzer';
import {
  COSMIC_RUNNER_PROGRESS_KEY,
  CosmicRunnerEngine,
  saveCosmicProgress,
  type CosmicRunnerSnapshot,
} from '../src/lib/game/cosmic-runner-engine';
import { CosmicBeatGameOverlay } from '../src/components/CosmicBeatGameOverlay';
import { MusicVisualizerOverlay } from '../src/components/MusicVisualizerOverlay';
import { I18nProvider } from '../src/lib/i18n/context';

function createMockCanvasContext(): CanvasRenderingContext2D {
  const gradientStub = { addColorStop: vi.fn() };
  return {
    save: vi.fn(),
    restore: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    translate: vi.fn(),
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    setLineDash: vi.fn(),
    createLinearGradient: vi.fn(() => gradientStub),
    createRadialGradient: vi.fn(() => gradientStub),
    globalAlpha: 1,
    fillStyle: '#000000',
    strokeStyle: '#ffffff',
    lineWidth: 1,
    shadowBlur: 0,
    shadowColor: 'transparent',
    font: '10px monospace',
    textAlign: 'left',
  } as unknown as CanvasRenderingContext2D;
}

const DEFAULT_PALETTE: VisualizerPalette = {
  primary: '#8B5CF6',
  secondary: '#22D3EE',
  tertiary: '#F472B6',
};

const LOFI_STATION: Station = {
  id: 'ez:lofi',
  providerId: 'radioparadise',
  remoteId: 'lofi',
  name: 'Late Night Lo-Fi',
  brandName: 'EZ2Listen',
  adFreeTier: 'verified_zero_ad',
  tags: ['music', 'lofi', 'chill', 'study'],
  streams: [{ url: 'https://example.com/lofi.mp3', protocol: 'http', codec: 'MP3' }],
};

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('CosmicBeatGameOverlay v2 UI', () => {
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext;
  let originalFetch: typeof globalThis.fetch;
  let rafQueue: Array<FrameRequestCallback>;
  let rafSpy: ReturnType<typeof vi.spyOn>;
  let cafSpy: ReturnType<typeof vi.spyOn>;
  let currentFrameTimestamp: number;

  const advanceFrames = (count: number, stepMs = 50): void => {
    for (let i = 0; i < count; i++) {
      currentFrameTimestamp += stepMs;
      const batch = rafQueue.splice(0, rafQueue.length);
      act(() => {
        for (const cb of batch) {
          cb(currentFrameTimestamp);
        }
      });
    }
  };

  beforeEach(() => {
    window.localStorage.clear();
    rafQueue = [];
    currentFrameTimestamp =
      (typeof performance !== 'undefined' ? Math.ceil(performance.now()) : 0) + 100;

    originalGetContext = HTMLCanvasElement.prototype.getContext;
    originalFetch = globalThis.fetch;

    const mockCtx = createMockCanvasContext();
    HTMLCanvasElement.prototype.getContext = vi.fn(
      () => mockCtx,
    ) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/game/cosmic-runner/leaderboard')) {
        return makeJsonResponse({
          board: 'daily',
          periodKey: '2026-12-10',
          entries: [],
          me: null,
          configured: true,
          persistence: 'memory',
        });
      }
      if (url.includes('/api/game/cosmic-runner/run')) {
        const body = init?.body ? (JSON.parse(String(init.body)) as { mode?: string }) : {};
        return makeJsonResponse({
          token: 'run-token-default',
          runId: 'run-1',
          mode: body.mode ?? 'classic',
          dateKey: '2026-12-10',
          issuedAt: Date.now(),
          eligible: body.mode !== 'zen',
          ...(body.mode === 'zen' ? { reason: 'zen_mode' } : {}),
        });
      }
      if (url.includes('/api/game/cosmic-runner/score')) {
        return makeJsonResponse({
          accepted: true,
          boards: { weekly: { rank: 7, best: 1000, improved: true } },
        });
      }
      return makeJsonResponse({});
    }) as typeof globalThis.fetch;
  });

  afterEach(() => {
    cleanup();
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    globalThis.fetch = originalFetch;
    rafSpy.mockRestore();
    cafSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it('renders all 3 mode cards and starts Classic, Daily (with daily analyzer source), and Zen', async () => {
    const setSyntheticSpy = vi.spyOn(BeatAnalyzer.prototype, 'setSyntheticSource');
    const resetSpy = vi.spyOn(CosmicRunnerEngine.prototype, 'reset');

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    const dialog = screen.getByTestId('cosmic-game-overlay');
    expect(screen.getByTestId('cosmic-mode-card-classic')).toBeTruthy();
    expect(screen.getByTestId('cosmic-mode-card-daily')).toBeTruthy();
    expect(screen.getByTestId('cosmic-mode-card-zen')).toBeTruthy();

    // 1. Start Classic
    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    expect(dialog.getAttribute('data-phase')).toBe('countdown');
    expect(resetSpy).toHaveBeenLastCalledWith(
      expect.any(Number),
      expect.objectContaining({ mode: 'classic' }),
    );
    advanceFrames(42, 50);
    expect(dialog.getAttribute('data-phase')).toBe('playing');
    expect(screen.getByTestId('cosmic-lives-indicator')).toBeTruthy();

    // Return to menu via Escape -> Pause -> Restart? Or reopen cleanly to test Daily & Zen
    cleanup();
    setSyntheticSpy.mockClear();

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying
        onTogglePlayPause={vi.fn()}
      />,
    );

    // 2. Select Daily Challenge -> sets daily synthetic source even when music is playing
    fireEvent.click(screen.getByTestId('cosmic-mode-card-daily'));
    expect(setSyntheticSpy).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'daily' }),
      true,
    );
    expect(screen.getByTestId('cosmic-game-signal-badge').textContent).toContain('Daily signal');

    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);
    expect(screen.getByTestId('cosmic-game-overlay').getAttribute('data-phase')).toBe('playing');
    expect(screen.getByTestId('cosmic-mode-chip').textContent).toContain('Daily Challenge');
    expect(screen.getByTestId('cosmic-game-signal-badge').textContent).toContain('Daily signal');

    // 3. Zen mode
    cleanup();
    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByTestId('cosmic-mode-card-zen'));
    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);
    expect(screen.getByTestId('cosmic-zen-chip')).toBeTruthy();
    expect(screen.queryByTestId('cosmic-lives-indicator')).toBeNull();
  });

  it('unlocks and selects cosmetics in Hangar and persists orb bank in localStorage', () => {
    saveCosmicProgress({
      orbsBank: 300,
      unlockedShips: ['nova-dart'],
      unlockedPilots: ['zib'],
      selectedShip: 'nova-dart',
      selectedPilot: 'zib',
      stats: {
        runs: 1,
        bestCombo: 2,
        bossesDefeated: 0,
        ufosDestroyed: 1,
        perfectShots: 2,
      },
    });

    const onClose = vi.fn();
    render(
      <CosmicBeatGameOverlay
        open
        onClose={onClose}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    expect(screen.getByTestId('cosmic-start-orb-bank').textContent).toContain('300');

    fireEvent.click(screen.getByTestId('cosmic-open-hangar-button'));
    expect(screen.getByTestId('cosmic-hangar-panel')).toBeTruthy();
    expect(screen.getByTestId('hangar-orb-bank').textContent).toContain('300');

    // Advance one rAF frame so Hangar previewDraw executes safely
    advanceFrames(1, 16);

    // Unlock Saucer-X (cost 150) with confirmation
    fireEvent.click(screen.getByTestId('hangar-unlock-ship-saucer-x'));
    fireEvent.click(screen.getByTestId('hangar-confirm-unlock-ship-saucer-x'));
    expect(screen.getByTestId('hangar-orb-bank').textContent).toContain('150');

    // Select Saucer-X
    fireEvent.click(screen.getByTestId('hangar-select-ship-saucer-x'));
    expect(screen.getByTestId('hangar-card-ship-saucer-x').getAttribute('data-selected')).toBe(
      'true',
    );

    // Unlock & select Blorb (cost 100)
    fireEvent.click(screen.getByTestId('hangar-unlock-pilot-blorb'));
    fireEvent.click(screen.getByTestId('hangar-confirm-unlock-pilot-blorb'));
    fireEvent.click(screen.getByTestId('hangar-select-pilot-blorb'));
    expect(screen.getByTestId('hangar-orb-bank').textContent).toContain('50');

    const stored = JSON.parse(
      window.localStorage.getItem(COSMIC_RUNNER_PROGRESS_KEY) ?? '{}',
    ) as {
      orbsBank: number;
      selectedShip: string;
      selectedPilot: string;
      unlockedShips: string[];
      unlockedPilots: string[];
    };
    expect(stored.orbsBank).toBe(50);
    expect(stored.selectedShip).toBe('saucer-x');
    expect(stored.selectedPilot).toBe('blorb');
    expect(stored.unlockedShips).toContain('saucer-x');
    expect(stored.unlockedPilots).toContain('blorb');

    // Escape closes Hangar panel before closing the game
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('cosmic-hangar-panel')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('renders leaderboard entries with isMe highlight and not-enrolled Listening Passport hint', async () => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('board=weekly')) {
        return makeJsonResponse({
          board: 'weekly',
          periodKey: '2026-W50',
          entries: [
            {
              rank: 1,
              displayName: 'NovaAce',
              score: 18500,
              distance: 3200,
              maxCombo: 8,
              bossesDefeated: 2,
              perfectShots: 14,
              shipId: 'comet',
              pilotId: 'kiki',
              isMe: false,
            },
            {
              rank: 2,
              displayName: 'MeCommander',
              score: 14200,
              distance: 2500,
              maxCombo: 6,
              bossesDefeated: 1,
              perfectShots: 9,
              shipId: 'saucer-x',
              pilotId: 'robo-x',
              isMe: true,
            },
          ],
          me: { rank: 2, score: 14200 },
          configured: true,
          persistence: 'redis',
        });
      }
      if (url.includes('board=alltime')) {
        return makeJsonResponse({
          board: 'alltime',
          periodKey: 'all',
          entries: [
            {
              rank: 1,
              displayName: 'GalacticLegend',
              score: 99000,
              distance: 9500,
              maxCombo: 8,
              bossesDefeated: 5,
              perfectShots: 42,
              shipId: 'crystal-wing',
              pilotId: 'zib',
              isMe: false,
            },
          ],
          me: null,
          configured: true,
          persistence: 'redis',
        });
      }
      return makeJsonResponse({
        board: 'daily',
        periodKey: '2026-12-10',
        entries: [],
        me: null,
        configured: true,
        persistence: 'memory',
      });
    }) as typeof globalThis.fetch;

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId('cosmic-open-leaderboard-button'));
    expect(screen.getByTestId('cosmic-leaderboard-panel')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('NovaAce')).toBeTruthy();
      expect(screen.getByText('MeCommander')).toBeTruthy();
    });

    expect(screen.getByTestId('leaderboard-entry-2').getAttribute('data-is-me')).toBe('true');
    expect(screen.queryByTestId('leaderboard-passport-hint')).toBeNull();

    // Switch to All-time where me is null -> shows Listening Passport hint
    fireEvent.click(screen.getByTestId('leaderboard-tab-alltime'));
    await waitFor(() => {
      expect(screen.getByText('GalacticLegend')).toBeTruthy();
    });
    expect(screen.getByTestId('leaderboard-passport-hint').textContent).toContain(
      'Listening Passport',
    );
  });

  it('passes fire=true to engine.update on fire key (F / Enter in flight) and touch FIRE button', () => {
    const updateSpy = vi.spyOn(CosmicRunnerEngine.prototype, 'update');

    // Simulate coarse pointer touch device
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(pointer: coarse)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying={false}
          onTogglePlayPause={vi.fn()}
        />,
      );

      fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
      advanceFrames(42, 50);

      updateSpy.mockClear();
      fireEvent.keyDown(window, { key: 'f' });
      advanceFrames(1, 50);
      expect(updateSpy).toHaveBeenCalledWith(
        expect.any(Number),
        expect.objectContaining({ fire: true }),
        expect.any(Object),
      );
      fireEvent.keyUp(window, { key: 'f' });

      // Enter while playing fires laser instead of restarting
      updateSpy.mockClear();
      fireEvent.keyDown(window, { key: 'Enter' });
      advanceFrames(1, 50);
      expect(updateSpy).toHaveBeenCalledWith(
        expect.any(Number),
        expect.objectContaining({ fire: true }),
        expect.any(Object),
      );
      expect(screen.getByTestId('cosmic-game-overlay').getAttribute('data-phase')).toBe('playing');
      fireEvent.keyUp(window, { key: 'Enter' });

      // Touch FIRE button
      const touchFireBtn = screen.getByTestId('cosmic-fire-button');
      updateSpy.mockClear();
      fireEvent.pointerDown(touchFireBtn, { pointerId: 9, pointerType: 'touch' });
      advanceFrames(1, 50);
      expect(updateSpy).toHaveBeenCalledWith(
        expect.any(Number),
        expect.objectContaining({ fire: true }),
        expect.any(Object),
      );
      fireEvent.pointerUp(touchFireBtn, { pointerId: 9, pointerType: 'touch' });
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('displays boss incoming banner, active boss HP bar with phase pips, and boss defeated banner', () => {
    const origGetSnapshot = CosmicRunnerEngine.prototype.getSnapshot;
    let mockOverride: Partial<CosmicRunnerSnapshot> | null = null;
    vi.spyOn(CosmicRunnerEngine.prototype, 'getSnapshot').mockImplementation(function (
      this: CosmicRunnerEngine,
    ) {
      const base = origGetSnapshot.call(this);
      return mockOverride ? { ...base, ...mockOverride } : base;
    });

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);

    // 1. Boss incoming
    mockOverride = { bossIncoming: true, boss: null };
    advanceFrames(1, 50);
    expect(screen.getByTestId('cosmic-boss-incoming-banner').textContent).toContain(
      'MOTHERSHIP INCOMING',
    );

    // 2. Boss active phase 2 at 60% HP
    mockOverride = {
      bossIncoming: false,
      boss: { active: true, hp01: 0.6, phase: 2 },
    };
    advanceFrames(1, 50);
    const bossHud = screen.getByTestId('cosmic-boss-hud');
    expect(bossHud.textContent).toContain('Mothership');
    expect(bossHud.textContent).toContain('Phase 2/3');
    expect(screen.getByTestId('cosmic-boss-hp-fill').style.width).toBe('60%');
    expect(screen.getByTestId('cosmic-boss-phase-pip-2').getAttribute('data-active')).toBe('true');
    expect(screen.getByTestId('cosmic-boss-phase-pip-3').getAttribute('data-active')).toBe('false');

    // 3. Boss defeated
    mockOverride = {
      bossIncoming: false,
      boss: null,
      bossesDefeated: 1,
      lastEvent: 'boss_defeated',
    };
    advanceFrames(1, 50);
    expect(screen.getByTestId('cosmic-boss-defeated-banner').textContent).toContain(
      'MOTHERSHIP DEFEATED',
    );

    // 4. Boss escaped
    mockOverride = {
      bossIncoming: false,
      boss: null,
      bossesDefeated: 1,
      lastEvent: 'boss_escaped',
    };
    advanceFrames(1, 50);
    expect(screen.getByTestId('cosmic-boss-escaped-banner').textContent).toContain(
      'Mothership escaped',
    );
  });

  it('shows Listening Passport hint on game over when server reports not_enrolled and supports Romanian locale', async () => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/game/cosmic-runner/leaderboard')) {
        return makeJsonResponse({
          board: 'daily',
          periodKey: '2026-12-10',
          entries: [],
          me: null,
          configured: true,
          persistence: 'memory',
        });
      }
      if (url.includes('/api/game/cosmic-runner/run')) {
        return makeJsonResponse({
          token: 'unranked-token',
          runId: 'run-unranked',
          mode: 'classic',
          dateKey: '2026-12-10',
          issuedAt: Date.now(),
          eligible: false,
          reason: 'not_enrolled',
        });
      }
      return makeJsonResponse({});
    }) as typeof globalThis.fetch;

    render(
      <I18nProvider locale="ro">
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying={false}
          onTogglePlayPause={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByTestId('cosmic-mode-card-classic').textContent).toContain('Clasic');
    expect(screen.getByTestId('cosmic-mode-card-daily').textContent).toContain(
      'Provocarea Zilei',
    );
    expect(screen.getByTestId('cosmic-game-start-button').textContent).toContain(
      'Pornește misiunea',
    );

    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);

    const dialog = screen.getByTestId('cosmic-game-overlay');
    for (let i = 0; i < 140 && dialog.getAttribute('data-phase') !== 'gameover'; i++) {
      advanceFrames(1, 50);
    }
    expect(dialog.getAttribute('data-phase')).toBe('gameover');

    await waitFor(() => {
      expect(screen.getByTestId('cosmic-submit-status').textContent).toContain(
        'Pașaportului de Ascultare',
      );
    });
  });

  it('triggers finishRun and submits score with token on game over, and skips submit in zen', async () => {
    const finishRunSpy = vi.spyOn(CosmicRunnerEngine.prototype, 'finishRun');
    const fetchCalls: Array<{ url: string; body?: unknown }> = [];

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const parsedBody = init?.body ? JSON.parse(String(init.body)) : undefined;
      fetchCalls.push({ url, body: parsedBody });

      if (url.includes('/api/game/cosmic-runner/leaderboard')) {
        return makeJsonResponse({
          board: 'daily',
          periodKey: '2026-12-10',
          entries: [],
          me: null,
          configured: true,
          persistence: 'memory',
        });
      }
      if (url.includes('/api/game/cosmic-runner/run')) {
        const mode = (parsedBody as { mode?: string } | undefined)?.mode ?? 'classic';
        return makeJsonResponse({
          token: 'classic-run-token-xyz',
          runId: 'run-42',
          mode,
          dateKey: '2026-12-10',
          issuedAt: Date.now(),
          eligible: mode !== 'zen',
          ...(mode === 'zen' ? { reason: 'zen_mode' } : {}),
        });
      }
      if (url.includes('/api/game/cosmic-runner/score')) {
        return makeJsonResponse({
          accepted: true,
          boards: {
            weekly: { rank: 12, best: 900, improved: true },
          },
        });
      }
      return makeJsonResponse({});
    }) as typeof globalThis.fetch;

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    // Classic run -> let ship free-fall into floor 3 times until gameover
    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);

    const dialog = screen.getByTestId('cosmic-game-overlay');
    for (let i = 0; i < 140 && dialog.getAttribute('data-phase') !== 'gameover'; i++) {
      advanceFrames(1, 50);
    }
    expect(dialog.getAttribute('data-phase')).toBe('gameover');
    expect(finishRunSpy).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByTestId('cosmic-submit-status').textContent).toContain('Rank #12');
    });
    expect(screen.getByTestId('cosmic-submit-status').textContent).toContain('New personal best!');

    const scoreSubmissionCall = fetchCalls.find((c) =>
      c.url.includes('/api/game/cosmic-runner/score'),
    );
    expect(scoreSubmissionCall?.body).toMatchObject({
      token: 'classic-run-token-xyz',
      shipId: 'nova-dart',
      pilotId: 'zib',
    });

    // Zen mode -> exit deposits orbs via finishRun and NEVER submits score
    cleanup();
    finishRunSpy.mockClear();
    fetchCalls.length = 0;

    render(
      <CosmicBeatGameOverlay
        open
        onClose={vi.fn()}
        palette={DEFAULT_PALETTE}
        isPlaying={false}
        onTogglePlayPause={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByTestId('cosmic-mode-card-zen'));
    fireEvent.click(screen.getByTestId('cosmic-game-start-button'));
    advanceFrames(42, 50);

    fireEvent.click(screen.getByTestId('cosmic-exit-zen-button'));
    expect(finishRunSpy).toHaveBeenCalled();
    expect(screen.getByTestId('cosmic-zen-summary')).toBeTruthy();
    expect(screen.queryByTestId('cosmic-submit-status')).toBeNull();
    expect(fetchCalls.some((c) => c.url.includes('/api/game/cosmic-runner/score'))).toBe(false);
  });

  it('opens CosmicBeatGameOverlay from MusicVisualizerOverlay via gameLaunchNonce and passes stationGenre theme', () => {
    const baseProps = {
      open: true,
      onClose: vi.fn(),
      activeStation: LOFI_STATION,
      nowPlaying: null,
      isPlaying: true,
      dspActive: false,
      volume: 0.8,
      muted: false,
      isCurrentTrackLiked: false,
      canLikeTrack: false,
      onTogglePlayPause: vi.fn(),
      onPrevious: vi.fn(),
      onNext: vi.fn(),
      onToggleLike: vi.fn(),
      onSetVolume: vi.fn(),
      onToggleMute: vi.fn(),
    };

    const { rerender } = render(
      <I18nProvider locale="en">
        <MusicVisualizerOverlay {...baseProps} gameLaunchNonce={0} />
      </I18nProvider>,
    );

    expect(screen.queryByTestId('cosmic-game-overlay')).toBeNull();

    rerender(
      <I18nProvider locale="en">
        <MusicVisualizerOverlay {...baseProps} gameLaunchNonce={1} />
      </I18nProvider>,
    );

    expect(screen.getByTestId('cosmic-game-overlay')).toBeTruthy();
    expect(screen.getByTestId('cosmic-theme-chip').textContent).toContain('Lo-fi');
  });

  it('allows wheel and touch scrolling inside Hangar and Leaderboard without preventDefault and labels music toggle clearly', async () => {
    const onTogglePlayPause = vi.fn();
    const { rerender } = render(
      <I18nProvider locale="en">
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying={false}
          onTogglePlayPause={onTogglePlayPause}
        />
      </I18nProvider>,
    );

    const musicBtn = screen.getByTestId('cosmic-music-toggle-button');
    expect(musicBtn.textContent).toContain('Play music');
    expect(musicBtn.textContent).not.toContain('DEMO');
    expect(musicBtn.getAttribute('aria-label')).toBe('Play music');

    fireEvent.click(musicBtn);
    expect(onTogglePlayPause).toHaveBeenCalledTimes(1);

    rerender(
      <I18nProvider locale="en">
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying
          onTogglePlayPause={onTogglePlayPause}
        />
      </I18nProvider>,
    );
    expect(screen.getByTestId('cosmic-music-toggle-button').textContent).toContain('Pause music');
    expect(screen.getByTestId('cosmic-music-toggle-button').getAttribute('aria-label')).toBe(
      'Pause music',
    );

    // Romanian labels
    rerender(
      <I18nProvider locale="ro">
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying={false}
          onTogglePlayPause={onTogglePlayPause}
        />
      </I18nProvider>,
    );
    expect(screen.getByTestId('cosmic-music-toggle-button').textContent).toContain(
      'Pornește muzica',
    );

    rerender(
      <I18nProvider locale="ro">
        <CosmicBeatGameOverlay
          open
          onClose={vi.fn()}
          palette={DEFAULT_PALETTE}
          isPlaying
          onTogglePlayPause={onTogglePlayPause}
        />
      </I18nProvider>,
    );
    expect(screen.getByTestId('cosmic-music-toggle-button').textContent).toContain('Pauză muzică');

    // Hangar wheel + touch scrollability
    fireEvent.click(screen.getByTestId('cosmic-open-hangar-button'));
    const hangarPanel = screen.getByTestId('cosmic-hangar-panel');
    const hangarScroll = screen.getByTestId('hangar-scroll-body');
    expect(hangarScroll.style.touchAction).toBe('pan-y');

    Object.defineProperty(hangarScroll, 'scrollHeight', { value: 900, configurable: true });
    Object.defineProperty(hangarScroll, 'clientHeight', { value: 400, configurable: true });
    hangarScroll.scrollTop = 0;

    const bodyWheel = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true });
    hangarScroll.dispatchEvent(bodyWheel);
    expect(bodyWheel.defaultPrevented).toBe(false);

    const bodyTouchMove = new Event('touchmove', { bubbles: true, cancelable: true });
    hangarScroll.dispatchEvent(bodyTouchMove);
    expect(bodyTouchMove.defaultPrevented).toBe(false);

    // Wheel over panel backdrop/header forwards scroll cleanly without preventDefault
    const backdropWheel = new WheelEvent('wheel', { deltaY: 150, bubbles: true, cancelable: true });
    hangarPanel.dispatchEvent(backdropWheel);
    expect(backdropWheel.defaultPrevented).toBe(false);
    expect(hangarScroll.scrollTop).toBe(150);

    fireEvent.click(screen.getByTestId('hangar-close-button'));

    // Leaderboard wheel + touch scrollability
    fireEvent.click(screen.getByTestId('cosmic-open-leaderboard-button'));
    const lbPanel = screen.getByTestId('cosmic-leaderboard-panel');
    const lbScroll = screen.getByTestId('leaderboard-scroll-body');
    expect(lbScroll.style.touchAction).toBe('pan-y');

    Object.defineProperty(lbScroll, 'scrollHeight', { value: 800, configurable: true });
    Object.defineProperty(lbScroll, 'clientHeight', { value: 350, configurable: true });
    lbScroll.scrollTop = 0;

    const lbBodyWheel = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
    lbScroll.dispatchEvent(lbBodyWheel);
    expect(lbBodyWheel.defaultPrevented).toBe(false);

    const lbBackdropWheel = new WheelEvent('wheel', {
      deltaY: 90,
      bubbles: true,
      cancelable: true,
    });
    lbPanel.dispatchEvent(lbBackdropWheel);
    expect(lbBackdropWheel.defaultPrevented).toBe(false);
    expect(lbScroll.scrollTop).toBe(90);
  });
});
