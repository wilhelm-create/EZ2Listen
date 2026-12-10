import { describe, expect, it, vi } from 'vitest';
import {
  ESTIMATED_MB_PER_MINUTE_192KBPS,
  MAX_PASSPORT_ACTIVE_DAYS,
  computePassportSummary,
  createEmptyPassportStats,
  formatLocalDateKey,
  recordListeningMinute,
  renderListeningPassportCard,
  type ListeningPassportStats,
} from '../src/index';

describe('Privacy-First Listening Passport (@ez2listen/core)', () => {
  it('records radio & 0-MB soundscape minutes, normalizes country codes, and deduplicates/caps activeDays at 365', () => {
    const startDate = new Date(2026, 11, 10, 14, 30, 0);
    let stats = createEmptyPassportStats(startDate);

    expect(stats.totalListeningMinutes).toBe(0);
    expect(stats.zeroMbMinutes).toBe(0);
    expect(stats.adFreeTracksHeard).toBe(0);
    expect(stats.activeDays).toEqual([]);

    // Record 2 minutes on FIP (France, live radio)
    stats = recordListeningMinute(stats, {
      stationId: 'fip:live',
      stationName: 'FIP Radio',
      countryCode: 'fr',
      isZeroMbSoundscape: false,
      nowDate: startDate,
    });
    stats = recordListeningMinute(stats, {
      stationId: 'fip:live',
      stationName: 'FIP Radio',
      countryCode: 'FR',
      isZeroMbSoundscape: false,
      nowDate: startDate,
    });

    // Record 3 minutes on procedural 0-MB Brown Noise (no country)
    stats = recordListeningMinute(stats, {
      stationId: 'soundscape:brown-noise',
      stationName: 'Brown Noise',
      isZeroMbSoundscape: true,
      nowDate: startDate,
    });
    stats = recordListeningMinute(stats, {
      stationId: 'soundscape:brown-noise',
      stationName: 'Brown Noise',
      countryCode: 'invalid-code',
      isZeroMbSoundscape: true,
      nowDate: startDate,
    });

    expect(stats.totalListeningMinutes).toBe(4);
    expect(stats.zeroMbMinutes).toBe(2);
    expect(stats.countryMinutes).toEqual({ FR: 2 });
    expect(stats.stationMinutes['fip:live']).toEqual({
      name: 'FIP Radio',
      minutes: 2,
      countryCode: 'FR',
    });
    expect(stats.stationMinutes['soundscape:brown-noise']).toEqual({
      name: 'Brown Noise',
      minutes: 2,
    });
    expect(stats.activeDays).toEqual(['2026-12-10']);

    // Verify 365-day cap keeps the newest 365 local dates
    const baseYearStart = new Date(2025, 0, 1, 12, 0, 0);
    const historicalDays: string[] = [];
    for (let i = 0; i < 370; i += 1) {
      historicalDays.push(
        formatLocalDateKey(new Date(baseYearStart.getFullYear(), 0, 1 + i, 12, 0, 0)),
      );
    }

    const capped = recordListeningMinute(
      {
        ...stats,
        activeDays: historicalDays,
      },
      {
        stationId: 'swiss:jazz',
        stationName: 'Radio Swiss Jazz',
        countryCode: 'CH',
        isZeroMbSoundscape: false,
        nowDate: new Date(2026, 0, 10, 12, 0, 0),
      },
    );

    expect(capped.activeDays.length).toBe(MAX_PASSPORT_ACTIVE_DAYS);
    expect(capped.activeDays[capped.activeDays.length - 1]).toBe('2026-01-10');
    expect(capped.activeDays.includes('2025-01-01')).toBe(false);
  });

  it('computes 1.44 MB/min saved estimation, clean hours, sorted top countries, and top 5 stations', () => {
    expect(ESTIMATED_MB_PER_MINUTE_192KBPS).toBe(1.44);

    const now = new Date(2026, 11, 10, 18, 0, 0);
    const stats: ListeningPassportStats = {
      totalListeningMinutes: 150, // 2.5 hours
      zeroMbMinutes: 75, // 75 * 1.44 = 108 MB saved
      adFreeTracksHeard: 34,
      countryMinutes: {
        RO: 25,
        FR: 45,
        CH: 30,
        US: 15,
      },
      stationMinutes: {
        'fip:live': { name: 'FIP Radio', minutes: 45, countryCode: 'FR' },
        'soundscape:soft-rain': { name: 'Soft Rain', minutes: 50 },
        'swiss:jazz': { name: 'Radio Swiss Jazz', minutes: 30, countryCode: 'CH' },
        'ro:guerilla': { name: 'Radio Guerrilla', minutes: 25, countryCode: 'RO' },
        'rp:main': { name: 'Radio Paradise Main Mix', minutes: 10, countryCode: 'US' },
        'somafm:groovesalad': { name: 'SomaFM Groove Salad', minutes: 5, countryCode: 'US' },
      },
      activeDays: ['2026-12-08', '2026-12-09', '2026-12-10'],
      lastUpdatedIso: now.toISOString(),
    };

    const summary = computePassportSummary(stats, now);

    expect(summary.totalHours).toBe('2.5');
    expect(summary.totalHoursNumeric).toBe(2.5);
    expect(summary.estimatedMbSaved).toBe(108);
    expect(summary.countriesVisitedCount).toBe(4);
    expect(summary.topCountries).toEqual([
      { countryCode: 'FR', minutes: 45 },
      { countryCode: 'CH', minutes: 30 },
      { countryCode: 'RO', minutes: 25 },
      { countryCode: 'US', minutes: 15 },
    ]);

    // Capped at top 5 sorted descending by minutes
    expect(summary.topStations.length).toBe(5);
    expect(summary.topStations.map((s) => s.stationId)).toEqual([
      'soundscape:soft-rain',
      'fip:live',
      'swiss:jazz',
      'ro:guerilla',
      'rp:main',
    ]);
    expect(summary.currentStreakDays).toBe(3);

    // Rounding check for non-integer MB estimation (7 * 1.44 = 10.08 -> 10, 8 * 1.44 = 11.52 -> 12)
    expect(computePassportSummary({ ...stats, zeroMbMinutes: 7 }, now).estimatedMbSaved).toBe(10);
    expect(computePassportSummary({ ...stats, zeroMbMinutes: 8 }, now).estimatedMbSaved).toBe(12);
  });

  it('calculates currentStreakDays accurately across today, yesterday, month boundaries, and broken streaks', () => {
    const baseStats = createEmptyPassportStats(new Date(2026, 2, 2, 10, 0, 0));

    // Active across Feb -> Mar month boundary including today (Mar 2): Feb 27, Feb 28, Mar 1, Mar 2 = 4 days
    const monthBoundarySummary = computePassportSummary(
      {
        ...baseStats,
        activeDays: ['2026-02-25', '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02'],
      },
      new Date(2026, 2, 2, 9, 0, 0),
    );
    expect(monthBoundarySummary.currentStreakDays).toBe(4);

    // Not yet active today (Mar 3), but active yesterday (Mar 2): streak stays alive at 4
    const yesterdayAliveSummary = computePassportSummary(
      {
        ...baseStats,
        activeDays: ['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02'],
      },
      new Date(2026, 2, 3, 9, 0, 0),
    );
    expect(yesterdayAliveSummary.currentStreakDays).toBe(4);

    // Missed yesterday (now is Mar 4, last active was Mar 2): streak resets to 0
    const brokenSummary = computePassportSummary(
      {
        ...baseStats,
        activeDays: ['2026-02-28', '2026-03-01', '2026-03-02'],
      },
      new Date(2026, 2, 4, 9, 0, 0),
    );
    expect(brokenSummary.currentStreakDays).toBe(0);
  });

  it('renders a crisp 1080x1080 Nano Banana 3 glass share card PNG with all passport metrics and privacy disclaimer', () => {
    const now = new Date(2026, 11, 10, 18, 0, 0);
    const summary = computePassportSummary(
      {
        totalListeningMinutes: 210, // 3.5h
        zeroMbMinutes: 100, // 144 MB
        adFreeTracksHeard: 42,
        countryMinutes: { FR: 90, CH: 20, RO: 15 },
        stationMinutes: {
          'fip:live': { name: 'FIP Radio', minutes: 90, countryCode: 'FR' },
          'soundscape:brown-noise': { name: 'Brown Noise', minutes: 100 },
          'swiss:jazz': { name: 'Radio Swiss Jazz', minutes: 20, countryCode: 'CH' },
        },
        activeDays: ['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'],
        lastUpdatedIso: now.toISOString(),
      },
      now,
    );

    const drawnTexts: string[] = [];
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
        drawnTexts.push(text);
      }),
      measureText: vi.fn((text: string) => ({ width: text.length * 11 })),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'center',
      textBaseline: 'alphabetic',
    };

    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => mockCtx),
      toDataURL: vi.fn(() => 'data:image/png;base64,PASSPORT_PNG'),
    } as unknown as HTMLCanvasElement;

    const dataUrl = renderListeningPassportCard(mockCanvas, summary, 'MY LISTENING PASSPORT');

    expect(mockCanvas.width).toBe(1080);
    expect(mockCanvas.height).toBe(1080);
    expect(dataUrl).toBe('data:image/png;base64,PASSPORT_PNG');

    const allRenderedCopy = drawnTexts.join(' | ');
    expect(allRenderedCopy).toContain('PRIVACY-FIRST · 100% LOCAL · ZERO TRACKING');
    expect(allRenderedCopy).toContain('MY LISTENING PASSPORT');
    expect(allRenderedCopy).toContain('3.5h');
    expect(allRenderedCopy).toContain('3');
    expect(allRenderedCopy).toContain('FR · CH · RO');
    expect(allRenderedCopy).toContain('144 MB');
    expect(allRenderedCopy).toContain('5d');
    expect(allRenderedCopy).toContain('1. Brown Noise');
    expect(allRenderedCopy).toContain('2. FIP Radio [FR]');
    expect(allRenderedCopy).toContain('Zero tracking');
    expect(allRenderedCopy).toContain('ez2listen.com');
  });
});
