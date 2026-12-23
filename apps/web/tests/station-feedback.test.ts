import React from 'react';
import { NextRequest } from 'next/server';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Station } from '@ez2listen/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/station-health', () => ({
  filterOnlineStations: async <T,>(stations: readonly T[]): Promise<T[]> => [...stations],
  clearStationHealthCache: () => {},
}));

import { GET as getFeedback, POST as postFeedback } from '../src/app/api/stations/feedback/route';
import { GET as getStations } from '../src/app/api/stations/route';
import { StationFeedbackBar } from '../src/components/StationFeedbackBar';
import { I18nProvider } from '../src/lib/i18n/context';
import {
  getStationFeedbackStore,
  resetMemoryStationFeedbackStoreForTests,
} from '../src/lib/station-feedback-store';

function makePostRequest(
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
): NextRequest {
  return new NextRequest('https://ez2listen.com/api/stations/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

describe('station feedback store & API', () => {
  beforeEach(() => {
    resetMemoryStationFeedbackStoreForTests();
  });

  it('keeps station visible at 5 distinct reporters and permanently hides at 6 (>5)', async () => {
    const stationId = 'somafm:groovesalad';

    for (let i = 1; i <= 5; i += 1) {
      const res = await postFeedback(
        makePostRequest(
          { action: 'report_broken', stationId, broken: true, reason: 'no_audio' },
          { 'x-forwarded-for': `203.0.113.${i}`, 'x-ez2listen-client-id': `desktop_user_${i}_abc` },
        ),
      );
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.accepted).toBe(true);
      expect(data.summary.brokenReports).toBe(i);
      expect(data.summary.permanentlyHidden).toBe(false);
    }

    // Same IP reporting again does NOT increment count
    const dupRes = await postFeedback(
      makePostRequest(
        { action: 'report_broken', stationId, broken: true },
        { 'x-forwarded-for': '203.0.113.1', 'x-ez2listen-client-id': 'desktop_user_dup_abc' },
      ),
    );
    const dupData = await dupRes.json();
    expect(dupData.summary.brokenReports).toBe(5);
    expect(dupData.summary.permanentlyHidden).toBe(false);

    // 6th distinct person triggers permanent hide
    const sixthRes = await postFeedback(
      makePostRequest(
        { action: 'report_broken', stationId, broken: true, reason: 'buffering' },
        { 'x-forwarded-for': '203.0.113.6', 'x-ez2listen-client-id': 'desktop_user_6_abc' },
      ),
    );
    const sixthData = await sixthRes.json();
    expect(sixthData.summary.brokenReports).toBe(6);
    expect(sixthData.summary.permanentlyHidden).toBe(true);

    // Undo from 6th person restores visibility (drops back to 5)
    const undoRes = await postFeedback(
      makePostRequest(
        { action: 'report_broken', stationId, broken: false },
        { 'x-forwarded-for': '203.0.113.6', 'x-ez2listen-client-id': 'desktop_user_6_abc' },
      ),
    );
    const undoData = await undoRes.json();
    expect(undoData.summary.brokenReports).toBe(5);
    expect(undoData.summary.permanentlyHidden).toBe(false);
  });

  it('filters permanently hidden stations out of /api/stations', async () => {
    const keptId = 'radioparadise:mellow';
    const rpId = 'radioparadise:main';
    const { store } = getStationFeedbackStore();
    for (let i = 1; i <= 6; i += 1) {
      await store.reportBroken(rpId, `ip_${i}`, { broken: true });
    }

    const req = new NextRequest('https://ez2listen.com/api/stations?providers=radioparadise');
    const res = await getStations(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    const ids = (data.stations as Array<{ id: string }>).map((s) => s.id);
    expect(ids).not.toContain(rpId);
    expect(ids).toContain(keptId);
  });

  it('toggles and switches likes/dislikes accurately per actor', async () => {
    const stationId = 'somafm:dronezone';
    const headers = { 'x-ez2listen-client-id': 'desktop_voter_12345' };

    const like1 = await (await postFeedback(makePostRequest({ action: 'vote', stationId, vote: 'like' }, headers))).json();
    expect(like1.summary.likes).toBe(1);
    expect(like1.summary.dislikes).toBe(0);
    expect(like1.summary.userVote).toBe('like');
    expect(like1.xpAwarded).toBe(5);

    const switchDislike = await (
      await postFeedback(makePostRequest({ action: 'vote', stationId, vote: 'dislike', reason: 'has_ads' }, headers))
    ).json();
    expect(switchDislike.summary.likes).toBe(0);
    expect(switchDislike.summary.dislikes).toBe(1);
    expect(switchDislike.summary.userVote).toBe('dislike');
    expect(switchDislike.summary.topReason).toBe('has_ads');

    // Clicking dislike again without reason clears vote
    const clearDislike = await (
      await postFeedback(makePostRequest({ action: 'vote', stationId, vote: 'dislike' }, headers))
    ).json();
    expect(clearDislike.summary.likes).toBe(0);
    expect(clearDislike.summary.dislikes).toBe(0);
    expect(clearDislike.summary.userVote).toBeNull();
  });

  it('enforces daily cap of 10 broken reports and rejects soundscapes', async () => {
    const headers = {
      'x-forwarded-for': '198.51.100.77',
      'x-ez2listen-client-id': 'desktop_cap_tester_1',
    };

    const soundscapeRes = await postFeedback(
      makePostRequest({
        action: 'report_broken',
        stationId: 'soundscape:rain',
        providerId: 'soundscape',
        broken: true,
      }, headers),
    );
    expect(soundscapeRes.status).toBe(400);

    for (let i = 1; i <= 10; i += 1) {
      const okRes = await (
        await postFeedback(makePostRequest({ action: 'report_broken', stationId: `station:${i}`, broken: true }, headers))
      ).json();
      expect(okRes.accepted).toBe(true);
    }

    const cappedRes = await (
      await postFeedback(makePostRequest({ action: 'report_broken', stationId: 'station:11', broken: true }, headers))
    ).json();
    expect(cappedRes.accepted).toBe(false);
    expect(cappedRes.reason).toBe('daily_cap');

    const batchReq = new NextRequest('https://ez2listen.com/api/stations/feedback?ids=station:1,station:11', {
      headers,
    });
    const batchData = await (await getFeedback(batchReq)).json();
    expect(batchData.summaries['station:1'].brokenReports).toBe(1);
    expect(batchData.summaries['station:11'].brokenReports).toBe(0);
  });
});

describe('StationFeedbackBar UI', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders broken report reasons inline without absolute clipping and reports selected reason', () => {
    const station: Station = {
      id: 'radiobrowser:test-1',
      providerId: 'radiobrowser',
      remoteId: 'test-1',
      name: 'VOA Macau',
      adFreeTier: 'verified_zero_ads',
      tags: ['news'],
      streams: [{ url: 'https://example.com/voa.aac', protocol: 'icecast', codec: 'AAC' }],
    };
    const onReportBroken = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(StationFeedbackBar, {
          station,
          onVote: vi.fn(),
          onReportBroken,
        }),
      ),
    );

    const toggle = screen
      .getAllByRole('button')
      .find((btn) => btn.hasAttribute('aria-expanded'));
    expect(toggle).toBeDefined();
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByTestId('broken-reasons-panel')).toBeNull();

    fireEvent.click(toggle!);
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');

    const panel = screen.getByTestId('broken-reasons-panel');
    expect(panel.className).not.toContain('absolute');
    const reasonButtons = Array.from(panel.querySelectorAll('button'));
    expect(reasonButtons).toHaveLength(3);

    fireEvent.click(reasonButtons[0]!);
    expect(onReportBroken).toHaveBeenCalledWith(station, 'no_audio');
    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByTestId('broken-reasons-panel')).toBeNull();
  });
});
