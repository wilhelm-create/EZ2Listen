import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as postProfile } from '../src/app/api/passport/profile/route';
import { POST as postRun } from '../src/app/api/game/cosmic-runner/run/route';
import { POST as postScore } from '../src/app/api/game/cosmic-runner/score/route';
import { GET as getCosmicLeaderboard } from '../src/app/api/game/cosmic-runner/leaderboard/route';
import {
  fetchCosmicLeaderboard,
  startCosmicRun,
  submitCosmicScore,
} from '../src/lib/cosmic-runner-api-client';
import {
  COSMIC_RATE_LIMIT_MAX_PER_HOUR,
  resetMemoryCosmicRunnerStoreForTests,
} from '../src/lib/cosmic-runner-leaderboard-store';
import { MAX_SCORE_PER_SECOND } from '../src/lib/cosmic-runner-run-token';
import { COSMIC_MAX_SCORE_PER_SECOND } from '../src/lib/game/cosmic-runner-engine';

describe('cosmic runner score cap alignment', () => {
  it('server plausibility cap matches the engine upper bound', () => {
    expect(MAX_SCORE_PER_SECOND).toBe(COSMIC_MAX_SCORE_PER_SECOND);
  });
});
import { resetMemoryLeaderboardStoreForTests } from '../src/lib/leaderboard-store';
import {
  LISTENER_COOKIE_NAME,
  createSignedListenerCookieValue,
} from '../src/lib/passport-signing';

const TEST_SIGNING_SECRET = 'test-passport-signing-secret-12345';

async function enrollListener(nickname: string): Promise<string> {
  const req = new NextRequest('http://localhost/api/passport/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nickname, countryCode: 'RO' }),
  });
  const res = await postProfile(req);
  expect(res.status).toBe(200);
  const cookieVal = res.cookies.get(LISTENER_COOKIE_NAME)?.value;
  expect(cookieVal).toBeTruthy();
  return `${LISTENER_COOKIE_NAME}=${cookieVal}`;
}

async function issueRun(
  mode: 'classic' | 'daily' | 'zen',
  cookieHeader?: string,
): Promise<{
  status: number;
  body: {
    token: string;
    runId: string;
    mode: string;
    dateKey: string;
    issuedAt: number;
    eligible: boolean;
    reason?: string;
  };
}> {
  const req = new NextRequest('http://localhost/api/game/cosmic-runner/run', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    body: JSON.stringify({ mode }),
  });
  const res = await postRun(req);
  const body = (await res.json()) as {
    token: string;
    runId: string;
    mode: string;
    dateKey: string;
    issuedAt: number;
    eligible: boolean;
    reason?: string;
  };
  return { status: res.status, body };
}

function makeScorePayload(
  token: string,
  overrides: Partial<{
    score: number;
    distance: number;
    elapsedSec: number;
    orbs: number;
    maxCombo: number;
    bossesDefeated: number;
    perfectShots: number;
    ufosDestroyed: number;
    shipId: string;
    pilotId: string;
  }> = {},
) {
  return {
    token,
    score: 12_000,
    distance: 2400,
    elapsedSec: 40,
    orbs: 85,
    maxCombo: 24,
    bossesDefeated: 2,
    perfectShots: 14,
    ufosDestroyed: 9,
    shipId: 'nova-interceptor',
    pilotId: 'aria-pulse',
    ...overrides,
  };
}

async function submitScore(
  payload: Record<string, unknown>,
  cookieHeader?: string,
) {
  const req = new NextRequest('http://localhost/api/game/cosmic-runner/score', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(payload),
  });
  const res = await postScore(req);
  const body = (await res.json()) as {
    accepted: boolean;
    reason?: string;
    error?: string;
    boards: {
      daily?: { rank: number; best: number; improved: boolean };
      weekly?: { rank: number; best: number; improved: boolean };
      alltime?: { rank: number; best: number; improved: boolean };
    };
  };
  return { status: res.status, body };
}

describe('Cosmic Beat Runner API routes', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T12:00:00Z'));
    resetMemoryLeaderboardStoreForTests();
    resetMemoryCosmicRunnerStoreForTests();
    process.env.PASSPORT_SIGNING_SECRET = TEST_SIGNING_SECRET;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    process.env.PASSPORT_SIGNING_SECRET = TEST_SIGNING_SECRET;
  });

  it('issues eligible signed run tokens when enrolled and ineligible tokens when not enrolled or unconfigured', async () => {
    const anonRun = await issueRun('classic');
    expect(anonRun.status).toBe(200);
    expect(anonRun.body.eligible).toBe(false);
    expect(anonRun.body.reason).toBe('not_enrolled');
    expect(anonRun.body.token).toContain('.');
    expect(anonRun.body.dateKey).toBe('2026-12-10');

    const cookie = await enrollListener('CosmicAce');
    const classicRun = await issueRun('classic', cookie);
    expect(classicRun.status).toBe(200);
    expect(classicRun.body.eligible).toBe(true);
    expect(classicRun.body.reason).toBeUndefined();
    expect(classicRun.body.token).toContain('.');
    expect(classicRun.body.mode).toBe('classic');

    const zenRun = await issueRun('zen', cookie);
    expect(zenRun.status).toBe(200);
    expect(zenRun.body.eligible).toBe(false);
    expect(zenRun.body.reason).toBe('zen_mode');

    delete process.env.PASSPORT_SIGNING_SECRET;
    const unconfiguredRun = await issueRun('classic', cookie);
    expect(unconfiguredRun.status).toBe(200);
    expect(unconfiguredRun.body.eligible).toBe(false);
    expect(unconfiguredRun.body.reason).toBe('not_configured');
    expect(unconfiguredRun.body.token).not.toContain('.');
  });

  it('accepts valid classic scores, ranks multiple listeners, and ignores lower scores', async () => {
    const cookieA = await enrollListener('PilotAlpha');
    const cookieB = await enrollListener('PilotBeta');

    const runA1 = await issueRun('classic', cookieA);
    const runB1 = await issueRun('classic', cookieB);
    vi.advanceTimersByTime(45_000);

    const subA1 = await submitScore(
      makeScorePayload(runA1.body.token, { score: 15_000, elapsedSec: 42 }),
      cookieA,
    );
    expect(subA1.status).toBe(200);
    expect(subA1.body.accepted).toBe(true);
    expect(subA1.body.boards.weekly).toEqual({ rank: 1, best: 15_000, improved: true });
    expect(subA1.body.boards.alltime).toEqual({ rank: 1, best: 15_000, improved: true });
    expect(subA1.body.boards.daily).toBeUndefined();

    const subB1 = await submitScore(
      makeScorePayload(runB1.body.token, { score: 22_000, elapsedSec: 44 }),
      cookieB,
    );
    expect(subB1.status).toBe(200);
    expect(subB1.body.accepted).toBe(true);
    expect(subB1.body.boards.weekly).toEqual({ rank: 1, best: 22_000, improved: true });
    expect(subB1.body.boards.alltime).toEqual({ rank: 1, best: 22_000, improved: true });

    // Lower score from PilotBeta should not overwrite best 22,000
    const runB2 = await issueRun('classic', cookieB);
    vi.advanceTimersByTime(20_000);
    const subB2 = await submitScore(
      makeScorePayload(runB2.body.token, { score: 9_000, elapsedSec: 18, distance: 800 }),
      cookieB,
    );
    expect(subB2.status).toBe(200);
    expect(subB2.body.accepted).toBe(true);
    expect(subB2.body.boards.weekly).toEqual({ rank: 1, best: 22_000, improved: false });
    expect(subB2.body.boards.alltime).toEqual({ rank: 1, best: 22_000, improved: false });

    const lbReq = new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=alltime', {
      headers: { cookie: cookieA },
    });
    const lbRes = await getCosmicLeaderboard(lbReq);
    expect(lbRes.status).toBe(200);
    const lbJson = (await lbRes.json()) as {
      board: string;
      periodKey: string;
      entries: Array<{
        rank: number;
        displayName: string;
        score: number;
        distance: number;
        isMe: boolean;
      }>;
      me: { rank: number; score: number } | null;
      configured: boolean;
      persistence: string;
    };

    expect(lbJson.board).toBe('alltime');
    expect(lbJson.periodKey).toBe('alltime');
    expect(lbJson.entries).toHaveLength(2);
    expect(lbJson.entries[0]).toMatchObject({
      rank: 1,
      displayName: 'PilotBeta',
      score: 22_000,
      distance: 2400,
      isMe: false,
    });
    expect(lbJson.entries[1]).toMatchObject({
      rank: 2,
      displayName: 'PilotAlpha',
      score: 15_000,
      isMe: true,
    });
    expect('listenerId' in lbJson.entries[0]).toBe(false);
    expect(lbJson.me).toEqual({ rank: 2, score: 15_000 });
    expect(lbJson.persistence).toBe('memory');
  });

  it('rejects unauthenticated score submissions with 401 not_enrolled', async () => {
    const anonRun = await issueRun('classic');
    vi.advanceTimersByTime(15_000);
    const res = await submitScore(makeScorePayload(anonRun.body.token, { elapsedSec: 10 }));
    expect(res.status).toBe(401);
    expect(res.body.reason).toBe('not_enrolled');
  });

  it('rejects replayed run tokens', async () => {
    const cookie = await enrollListener('ReplayTester');
    const run = await issueRun('classic', cookie);
    vi.advanceTimersByTime(25_000);

    const first = await submitScore(
      makeScorePayload(run.body.token, { score: 8_000, elapsedSec: 20 }),
      cookie,
    );
    expect(first.status).toBe(200);
    expect(first.body.accepted).toBe(true);

    const second = await submitScore(
      makeScorePayload(run.body.token, { score: 8_000, elapsedSec: 20 }),
      cookie,
    );
    expect(second.status).toBe(409);
    expect(second.body.accepted).toBe(false);
    expect(second.body.reason).toBe('replayed_token');
  });

  it('rejects zen runs, implausible scores, too-fast submissions, tampered tokens, and wrong listeners', async () => {
    const cookieA = await enrollListener('HonestRunner');
    const cookieB = await enrollListener('OtherRunner');

    // Zen rejected
    const zenRun = await issueRun('zen', cookieA);
    vi.advanceTimersByTime(25_000);
    const zenSubmit = await submitScore(
      makeScorePayload(zenRun.body.token, { score: 5_000, elapsedSec: 20 }),
      cookieA,
    );
    expect(zenSubmit.status).toBe(400);
    expect(zenSubmit.body.accepted).toBe(false);
    expect(zenSubmit.body.reason).toBe('zen_mode');

    // Implausible score rejected
    const fastScoreRun = await issueRun('classic', cookieA);
    vi.advanceTimersByTime(12_000);
    const implausible = await submitScore(
      makeScorePayload(fastScoreRun.body.token, {
        elapsedSec: 10,
        score: MAX_SCORE_PER_SECOND * 10 + 10_001,
      }),
      cookieA,
    );
    expect(implausible.status).toBe(400);
    expect(implausible.body.accepted).toBe(false);
    expect(implausible.body.reason).toBe('implausible_score');

    // Too-fast submission (claimed elapsedSec >> wall-clock time since token issued)
    const warpRun = await issueRun('classic', cookieA);
    vi.advanceTimersByTime(2_000);
    const tooFast = await submitScore(
      makeScorePayload(warpRun.body.token, {
        elapsedSec: 60,
        score: 5_000,
      }),
      cookieA,
    );
    expect(tooFast.status).toBe(400);
    expect(tooFast.body.accepted).toBe(false);
    expect(tooFast.body.reason).toBe('elapsed_mismatch');

    // Wrong listener rejected
    const wrongListenerRun = await issueRun('classic', cookieA);
    vi.advanceTimersByTime(15_000);
    const stolen = await submitScore(
      makeScorePayload(wrongListenerRun.body.token, { elapsedSec: 12, score: 4_000 }),
      cookieB,
    );
    expect(stolen.status).toBe(403);
    expect(stolen.body.accepted).toBe(false);
    expect(stolen.body.reason).toBe('wrong_listener');

    // Tampered token signature rejected
    const [payloadPart] = wrongListenerRun.body.token.split('.');
    const tampered = await submitScore(
      makeScorePayload(`${payloadPart}.tamperedSignature000`, { elapsedSec: 12, score: 4_000 }),
      cookieA,
    );
    expect(tampered.status).toBe(400);
    expect(tampered.body.accepted).toBe(false);
    expect(tampered.body.reason).toBe('invalid_signature');
  });

  it('keys daily boards by UTC date and enforces the 10-minute post-midnight grace window', async () => {
    const cookie = await enrollListener('DailyChallenger');

    // Day 1: 2026-12-09 23:55:00Z
    vi.setSystemTime(new Date('2026-12-09T23:55:00Z'));
    const dec09RunLate = await issueRun('daily', cookie);
    expect(dec09RunLate.body.dateKey).toBe('2026-12-09');

    // Submit 8 minutes after UTC midnight (within 10-minute grace)
    vi.setSystemTime(new Date('2026-12-10T00:08:00Z'));
    const graceSubmit = await submitScore(
      makeScorePayload(dec09RunLate.body.token, { score: 11_500, elapsedSec: 780 }),
      cookie,
    );
    expect(graceSubmit.status).toBe(200);
    expect(graceSubmit.body.accepted).toBe(true);
    expect(graceSubmit.body.boards.daily).toEqual({ rank: 1, best: 11_500, improved: true });
    expect(graceSubmit.body.boards.weekly).toBeUndefined();

    // Start another Dec 09 run right before midnight, then submit 12 minutes after midnight (> 10 min grace)
    vi.setSystemTime(new Date('2026-12-09T23:58:00Z'));
    const expiredDailyRun = await issueRun('daily', cookie);
    vi.setSystemTime(new Date('2026-12-10T00:12:00Z'));
    const lateSubmit = await submitScore(
      makeScorePayload(expiredDailyRun.body.token, { score: 13_000, elapsedSec: 840 }),
      cookie,
    );
    expect(lateSubmit.status).toBe(400);
    expect(lateSubmit.body.accepted).toBe(false);
    expect(lateSubmit.body.reason).toBe('daily_expired');

    // Submit a 2026-12-10 daily run
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const dec10Run = await issueRun('daily', cookie);
    vi.advanceTimersByTime(30_000);
    const dec10Submit = await submitScore(
      makeScorePayload(dec10Run.body.token, { score: 19_000, elapsedSec: 30 }),
      cookie,
    );
    expect(dec10Submit.status).toBe(200);

    // Query Dec 09 board vs Dec 10 board
    const dec09Res = await getCosmicLeaderboard(
      new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=daily&date=2026-12-09', {
        headers: { cookie },
      }),
    );
    const dec09Json = (await dec09Res.json()) as {
      periodKey: string;
      entries: Array<{ score: number }>;
    };
    expect(dec09Json.periodKey).toBe('2026-12-09');
    expect(dec09Json.entries.map((e) => e.score)).toEqual([11_500]);

    const dec10Res = await getCosmicLeaderboard(
      new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=daily', {
        headers: { cookie },
      }),
    );
    const dec10Json = (await dec10Res.json()) as {
      periodKey: string;
      entries: Array<{ score: number }>;
    };
    expect(dec10Json.periodKey).toBe('2026-12-10');
    expect(dec10Json.entries.map((e) => e.score)).toEqual([19_000]);
  });

  it('clamps leaderboard limit to 1..50 and returns me outside top slice', async () => {
    const cookies: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      cookies.push(await enrollListener(`Player${i}`));
    }

    for (let i = 0; i < 4; i += 1) {
      const run = await issueRun('classic', cookies[i]);
      vi.advanceTimersByTime(20_000);
      const res = await submitScore(
        makeScorePayload(run.body.token, { score: (i + 1) * 1000, elapsedSec: 15 }),
        cookies[i],
      );
      expect(res.status).toBe(200);
    }

    // limit=0 clamps to 1; Player0 has lowest score (rank 4) so outside top 1
    const resZero = await getCosmicLeaderboard(
      new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=weekly&limit=0', {
        headers: { cookie: cookies[0] },
      }),
    );
    const jsonZero = (await resZero.json()) as {
      entries: Array<{ rank: number; displayName: string; isMe: boolean }>;
      me: { rank: number; score: number } | null;
    };
    expect(jsonZero.entries).toHaveLength(1);
    expect(jsonZero.entries[0].displayName).toBe('Player3');
    expect(jsonZero.entries[0].isMe).toBe(false);
    expect(jsonZero.me).toEqual({ rank: 4, score: 1000 });

    // limit=999 clamps to 50 and returns all 4 entries
    const resMax = await getCosmicLeaderboard(
      new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=weekly&limit=999'),
    );
    const jsonMax = (await resMax.json()) as {
      entries: Array<{ rank: number }>;
      me: null;
    };
    expect(jsonMax.entries).toHaveLength(4);
    expect(jsonMax.me).toBeNull();
  });

  it('enforces hourly rate limit on score submissions', async () => {
    const cookie = await enrollListener('Spammer');

    for (let i = 0; i < COSMIC_RATE_LIMIT_MAX_PER_HOUR; i += 1) {
      const run = await issueRun('classic', cookie);
      vi.advanceTimersByTime(10_000);
      const res = await submitScore(
        makeScorePayload(run.body.token, { score: 1000 + i, elapsedSec: 8 }),
        cookie,
      );
      expect(res.status).toBe(200);
      expect(res.body.accepted).toBe(true);
    }

    const extraRun = await issueRun('classic', cookie);
    vi.advanceTimersByTime(10_000);
    const blocked = await submitScore(
      makeScorePayload(extraRun.body.token, { score: 5000, elapsedSec: 8 }),
      cookie,
    );
    expect(blocked.status).toBe(429);
    expect(blocked.body.accepted).toBe(false);
    expect(blocked.body.reason).toBe('rate_limit');
  });

  it('falls back to Explorer-XXXX displayName without profile and rejects tokens older than 3 hours', async () => {
    const rawCookie = createSignedListenerCookieValue('anon_12345678abcd');
    const cookie = `${LISTENER_COOKIE_NAME}=${rawCookie}`;

    const run = await issueRun('classic', cookie);
    vi.advanceTimersByTime(25_000);
    const accepted = await submitScore(
      makeScorePayload(run.body.token, { score: 6_500, elapsedSec: 20 }),
      cookie,
    );
    expect(accepted.status).toBe(200);

    const lbRes = await getCosmicLeaderboard(
      new NextRequest('http://localhost/api/game/cosmic-runner/leaderboard?board=alltime', {
        headers: { cookie },
      }),
    );
    const lbJson = (await lbRes.json()) as {
      entries: Array<{ displayName: string; isMe: boolean }>;
    };
    expect(lbJson.entries[0]).toMatchObject({
      displayName: 'Explorer-ABCD',
      isMe: true,
    });

    // Token older than 3h is rejected
    const oldRun = await issueRun('classic', cookie);
    vi.advanceTimersByTime(3 * 60 * 60 * 1000 + 1000);
    const expired = await submitScore(
      makeScorePayload(oldRun.body.token, { score: 5_000, elapsedSec: 60 }),
      cookie,
    );
    expect(expired.status).toBe(400);
    expect(expired.body.accepted).toBe(false);
    expect(expired.body.reason).toBe('token_expired');
  });

  it('client helpers handle network errors gracefully and pass same-origin credentials on happy path', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    const runRes = await startCosmicRun('classic');
    expect(runRes).toEqual({ ok: false, reason: 'network' });

    const scoreRes = await submitCosmicScore('tok', {
      score: 1000,
      distance: 200,
      elapsedSec: 10,
      orbs: 5,
      maxCombo: 3,
      bossesDefeated: 0,
      perfectShots: 2,
      ufosDestroyed: 1,
      shipId: 'nova',
      pilotId: 'aria',
    });
    expect(scoreRes).toEqual({
      ok: false,
      accepted: false,
      reason: 'network',
      boards: {},
    });

    const lbRes = await fetchCosmicLeaderboard('daily', { limit: 10 });
    expect(lbRes).toEqual({ ok: false, reason: 'network' });

    const cookie = await enrollListener('ClientHero');
    const fetchSpy = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      expect(init?.credentials).toBe('same-origin');
      if (url.endsWith('/run')) {
        return await postRun(
          new NextRequest('http://localhost/api/game/cosmic-runner/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', cookie },
            body: init?.body as string,
          }),
        );
      }
      if (url.endsWith('/score')) {
        return await postScore(
          new NextRequest('http://localhost/api/game/cosmic-runner/score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', cookie },
            body: init?.body as string,
          }),
        );
      }
      return await getCosmicLeaderboard(
        new NextRequest(`http://localhost${url}`, {
          headers: { cookie },
        }),
      );
    });
    vi.stubGlobal('fetch', fetchSpy);

    const started = await startCosmicRun('daily');
    expect(started.ok).toBe(true);
    if (!started.ok) throw new Error('Expected run start success');
    expect(started.eligible).toBe(true);

    vi.advanceTimersByTime(15_000);
    const submitted = await submitCosmicScore(started.token, {
      score: 9_500,
      distance: 1500,
      elapsedSec: 15,
      orbs: 40,
      maxCombo: 12,
      bossesDefeated: 1,
      perfectShots: 8,
      ufosDestroyed: 4,
      shipId: 'nova',
      pilotId: 'aria',
    });
    expect(submitted.ok).toBe(true);
    expect(submitted.accepted).toBe(true);
    expect(submitted.boards.daily).toEqual({ rank: 1, best: 9_500, improved: true });

    const fetched = await fetchCosmicLeaderboard('daily', { limit: 10, date: started.dateKey });
    expect(fetched.ok).toBe(true);
    if (!fetched.ok) throw new Error('Expected leaderboard fetch success');
    expect(fetched.entries).toHaveLength(1);
    expect(fetched.entries[0].isMe).toBe(true);
    expect(fetched.me).toEqual({ rank: 1, score: 9_500 });
  });
});
