import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  ESTIMATED_MB_PER_MINUTE_192KBPS,
  computePassportSummary,
  createEmptyPassportStats,
  recordListeningMinute,
  renderListeningPassportCard,
} from '@ez2listen/core';

import { ListeningPassportModal } from '../src/components/ListeningPassportModal';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

function createMockCanvas(): {
  canvas: HTMLCanvasElement;
  fillTextCalls: string[];
} {
  const fillTextCalls: string[] = [];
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
    fillText: vi.fn((text: string) => {
      fillTextCalls.push(String(text));
    }),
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
    'data:image/png;base64,PASSPORT_1080_MOCK',
  );

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  return { canvas, fillTextCalls };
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
  vi.unstubAllGlobals();
  cleanup();
  vi.restoreAllMocks();
});

describe('Listening Passport stats, MB saved, and privacy reset', () => {
  it('accumulates listening minutes, counts unique countries case-insensitively, and calculates MB saved via 0-MB soundscapes', () => {
    const now = new Date(2026, 11, 10, 14, 0, 0);
    let stats = createEmptyPassportStats(now);

    stats = recordListeningMinute(stats, {
      stationId: 'fip:live',
      stationName: 'FIP Radio',
      countryCode: 'fr',
      isZeroMbSoundscape: false,
      nowDate: now,
    });
    stats = recordListeningMinute(stats, {
      stationId: 'fip:live',
      stationName: 'FIP Radio',
      countryCode: 'FR',
      isZeroMbSoundscape: false,
      nowDate: now,
    });
    stats = recordListeningMinute(stats, {
      stationId: 'ro:guerilla',
      stationName: 'Radio Guerrilla',
      countryCode: 'RO',
      isZeroMbSoundscape: false,
      nowDate: now,
    });

    for (let i = 0; i < 10; i += 1) {
      stats = recordListeningMinute(stats, {
        stationId: 'soundscape:soft-rain',
        stationName: 'Soft Rain',
        countryCode: undefined,
        isZeroMbSoundscape: true,
        nowDate: now,
      });
    }

    const summary = computePassportSummary(stats, now);
    expect(summary.totalListeningMinutes).toBe(13);
    expect(summary.zeroMbMinutes).toBe(10);
    expect(summary.countriesVisitedCount).toBe(2);
    expect(summary.topCountries.map((c) => c.countryCode)).toEqual(['FR', 'RO']);
    expect(summary.estimatedMbSaved).toBe(Math.round(10 * ESTIMATED_MB_PER_MINUTE_192KBPS));
    expect(summary.currentStreakDays).toBe(1);
  });

  it('resets all local passport stats with zero network calls', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const now = new Date(2026, 11, 10, 14, 0, 0);
    const populated = recordListeningMinute(createEmptyPassportStats(now), {
      stationId: 'soundscape:brown-noise',
      stationName: 'Brown Noise',
      isZeroMbSoundscape: true,
      nowDate: now,
    });

    useWebPlayerStore.setState({ listeningPassport: populated });
    expect(useWebPlayerStore.getState().listeningPassport.totalListeningMinutes).toBe(1);

    useWebPlayerStore.getState().resetListeningPassport();
    const after = useWebPlayerStore.getState().listeningPassport;
    expect(after.totalListeningMinutes).toBe(0);
    expect(after.zeroMbMinutes).toBe(0);
    expect(after.countryMinutes).toEqual({});
    expect(after.stationMinutes).toEqual({});
    expect(after.activeDays).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('renders a 1080x1080 Canvas PNG share card with summary stats', () => {
    const { canvas, fillTextCalls } = createMockCanvas();
    const now = new Date(2026, 11, 10, 15, 0, 0);
    const summary = computePassportSummary(
      {
        totalListeningMinutes: 120,
        zeroMbMinutes: 25,
        adFreeTracksHeard: 18,
        countryMinutes: { FR: 60, JP: 35 },
        stationMinutes: {
          'fip:live': { name: 'FIP Radio', minutes: 60, countryCode: 'FR' },
        },
        activeDays: ['2026-12-09', '2026-12-10'],
        lastUpdatedIso: now.toISOString(),
      },
      now,
    );

    const dataUrl = renderListeningPassportCard(canvas, summary, 'EZ2Listen Passport');
    expect(canvas.width).toBe(1080);
    expect(canvas.height).toBe(1080);
    expect(dataUrl).toBe('data:image/png;base64,PASSPORT_1080_MOCK');
    expect(fillTextCalls.some((t) => t.includes('EZ2Listen Passport'))).toBe(true);
    expect(fillTextCalls.some((t) => t.includes('2.0h'))).toBe(true);
    expect(fillTextCalls.some((t) => t.includes('36 MB'))).toBe(true);
  });
});

describe('ListeningPassportModal mobile-first bottom-sheet & touch-target compliance', () => {
  it('uses bottom-sheet layout, safe-area padding, overflow-x-hidden, reduced-motion, and >=44px touch targets', async () => {
    createMockCanvas();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ entries: [], stations: [], totalParticipants: 0 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    const now = new Date(2026, 11, 10, 15, 0, 0);
    const onResetStats = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(ListeningPassportModal, {
          open: true,
          onClose: () => {},
          stats: {
            totalListeningMinutes: 90,
            zeroMbMinutes: 30,
            adFreeTracksHeard: 12,
            countryMinutes: { RO: 60, FR: 30 },
            stationMinutes: {
              'ro:guerilla': { name: 'Radio Guerrilla', minutes: 60, countryCode: 'RO' },
            },
            activeDays: ['2026-12-10'],
            lastUpdatedIso: now.toISOString(),
          },
          onResetStats,
          nowDate: now,
        }),
      ),
    );

    const backdrop = screen.getByTestId('listening-passport-backdrop');
    expect(backdrop.className).toContain('items-end');
    expect(backdrop.className).toContain('sm:items-center');
    expect(backdrop.className).toContain('p-0');
    expect(backdrop.className).toContain('sm:p-4');

    const sheet = screen.getByTestId('listening-passport-sheet');
    expect(sheet.className).toContain('overflow-x-hidden');
    expect(sheet.className).toContain('rounded-t-3xl');
    expect(sheet.className).toContain('sm:rounded-3xl');
    expect(sheet.className).toContain('env(safe-area-inset-bottom)');

    for (const tabId of ['overview', 'explore', 'duel', 'leaderboard'] as const) {
      const tabBtn = screen.getByTestId(`passport-tab-${tabId}`);
      expect(tabBtn.className).toContain('min-h-[44px]');
      expect(tabBtn.className).toContain('motion-reduce:transition-none');
    }

    const challengeBtn = screen.getByRole('button', { name: /Challenge a Friend/i });
    expect(challengeBtn.className).toContain('min-h-[44px]');
    expect(challengeBtn.className).toContain('motion-reduce:transition-none');

    // Verify PNG download and Share actions on Overview tab
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    const downloadBtn = screen.getByRole('button', { name: 'Download PNG Card' });
    const shareBtn = screen.getByRole('button', { name: 'Share' });
    expect(downloadBtn.className).toContain('min-h-[44px]');
    expect(shareBtn.className).toContain('min-h-[44px]');
    fireEvent.click(downloadBtn);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    await act(async () => {
      fireEvent.click(shareBtn);
    });
    expect(writeTextMock).toHaveBeenCalledTimes(1);

    // Verify explore tab touch targets
    fireEvent.click(screen.getByTestId('passport-tab-explore'));
    expect(screen.getByTestId('explorer-country-RO').className).toContain('min-h-[44px]');
    const unvisitedLabel = screen.getByText('Unvisited only').closest('label');
    expect(unvisitedLabel?.className).toContain('min-h-[44px]');

    // Verify duel tab input and button touch targets
    fireEvent.click(screen.getByTestId('passport-tab-duel'));
    const duelInput = document.getElementById('passport-duel-nickname');
    expect(duelInput?.className).toContain('min-h-[44px]');
    expect(screen.getByTestId('copy-challenge-link-btn').className).toContain('min-h-[44px]');

    // Verify leaderboard tab inputs/selects/buttons touch targets
    fireEvent.click(screen.getByTestId('passport-tab-leaderboard'));
    const lbNickname = screen.getByTestId('leaderboard-nickname-input');
    const lbCountry = document.getElementById('leaderboard-country');
    expect(lbNickname.className).toContain('min-h-[44px]');
    expect(lbCountry?.className).toContain('min-h-[44px]');
    expect(screen.getByTestId('join-competition-btn').className).toContain('min-h-[44px]');
    expect(screen.getByTestId('leaderboard-board-weekly').className).toContain('min-h-[44px]');

    // Return to overview for privacy reset confirmation flow
    fireEvent.click(screen.getByTestId('passport-tab-overview'));
    fireEvent.click(screen.getByRole('button', { name: 'Reset Local Stats' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Reset' }));
    expect(onResetStats).toHaveBeenCalledTimes(1);
  }, 15_000);
});
