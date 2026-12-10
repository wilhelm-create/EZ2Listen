import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { createEmptyPassportStats, createPassportChallengeSnapshot } from '@ez2listen/core';
import {
  GET as getChallenge,
  POST as postChallenge,
} from '../src/app/api/passport/challenge/route';
import {
  DELETE as deleteProfile,
  GET as getProfile,
  POST as postProfile,
} from '../src/app/api/passport/profile/route';
import { POST as postHeartbeat } from '../src/app/api/passport/heartbeat/route';
import { GET as getLeaderboard } from '../src/app/api/passport/leaderboard/route';
import { GET as getRecommendations } from '../src/app/api/passport/recommendations/route';
import {
  getLeaderboardStore,
  resetMemoryLeaderboardStoreForTests,
} from '../src/lib/leaderboard-store';
import { LISTENER_COOKIE_NAME } from '../src/lib/passport-signing';

describe('passport competition API routes', () => {
  beforeEach(() => {
    resetMemoryLeaderboardStoreForTests();
    process.env.PASSPORT_SIGNING_SECRET = 'test-passport-signing-secret-12345';
  });

  it('signs and verifies challenge links and rejects tampered tokens', async () => {
    const snapshot = createPassportChallengeSnapshot('AlexFM', {
      ...createEmptyPassportStats(new Date('2026-12-10T12:00:00Z')),
      totalListeningMinutes: 75,
      countryMinutes: { RO: 50, FR: 25 },
      activeDays: ['2026-12-10'],
    });

    const postReq = new NextRequest('http://localhost/api/passport/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshot }),
    });
    const postRes = await postChallenge(postReq);
    expect(postRes.status).toBe(200);
    const postJson = (await postRes.json()) as { token: string; verified: boolean };
    expect(postJson.verified).toBe(true);
    expect(postJson.token).toContain('.');

    const getReq = new NextRequest(
      `http://localhost/api/passport/challenge?token=${encodeURIComponent(postJson.token)}`,
    );
    const getRes = await getChallenge(getReq);
    expect(getRes.status).toBe(200);
    const getJson = (await getRes.json()) as { snapshot: { name: string }; verified: boolean };
    expect(getJson.verified).toBe(true);
    expect(getJson.snapshot.name).toBe('AlexFM');

    // Tamper signature
    const [payload] = postJson.token.split('.');
    const tamperedReq = new NextRequest(
      `http://localhost/api/passport/challenge?token=${encodeURIComponent(`${payload}.tamperedSig12345678`)}`,
    );
    const tamperedRes = await getChallenge(tamperedReq);
    expect(tamperedRes.status).toBe(400);
  });

  it('enrolls, tracks anti-cheat heartbeats, ranks on leaderboard, and deletes on opt-out', async () => {
    // 1. Enroll via POST /api/passport/profile
    const enrollReq = new NextRequest('http://localhost/api/passport/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: 'RadioExplorer', countryCode: 'RO' }),
    });
    const enrollRes = await postProfile(enrollReq);
    expect(enrollRes.status).toBe(200);
    const cookieVal = enrollRes.cookies.get(LISTENER_COOKIE_NAME)?.value;
    expect(cookieVal).toBeTruthy();

    // 2. Verify GET /api/passport/profile reads enrolled user
    const getProfReq = new NextRequest('http://localhost/api/passport/profile', {
      headers: { cookie: `${LISTENER_COOKIE_NAME}=${cookieVal}` },
    });
    const getProfRes = await getProfile(getProfReq);
    const profJson = (await getProfRes.json()) as {
      enrolled: boolean;
      profile: { listenerId: string; nickname: string };
    };
    expect(profJson.enrolled).toBe(true);
    expect(profJson.profile.nickname).toBe('RadioExplorer');

    // 3. First heartbeat accepted via API
    const hbReq = new NextRequest('http://localhost/api/passport/heartbeat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        cookie: `${LISTENER_COOKIE_NAME}=${cookieVal}`,
      },
      body: JSON.stringify({ stationId: 'fip', countryCode: 'FR', isZeroMbSoundscape: false }),
    });
    const hbRes = await postHeartbeat(hbReq);
    expect(hbRes.status).toBe(200);
    const hbJson = (await hbRes.json()) as { accepted: boolean; stats: { totalMinutes: number } };
    expect(hbJson.accepted).toBe(true);
    expect(hbJson.stats.totalMinutes).toBe(1);

    // 4. Immediate second heartbeat rejected due to 50s cooldown
    const hbCooldownReq = new NextRequest('http://localhost/api/passport/heartbeat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        cookie: `${LISTENER_COOKIE_NAME}=${cookieVal}`,
      },
      body: JSON.stringify({ stationId: 'fip', countryCode: 'FR', isZeroMbSoundscape: false }),
    });
    const hbCooldownRes = await postHeartbeat(hbCooldownReq);
    const hbCooldownJson = (await hbCooldownRes.json()) as { accepted: boolean; reason: string };
    expect(hbCooldownJson.accepted).toBe(false);
    expect(hbCooldownJson.reason).toBe('cooldown');

    // 5. Simulate 4 more minutes spaced 60s apart in store to qualify FR (>= 5 min)
    const { store } = getLeaderboardStore();
    const baseMs = Date.now() + 120_000;
    for (let i = 0; i < 4; i += 1) {
      await store.recordHeartbeat(
        profJson.profile.listenerId,
        { stationId: 'fip', countryCode: 'FR', isZeroMbSoundscape: false },
        baseMs + i * 60_000,
      );
    }

    // 6. Check explorers leaderboard
    const lbReq = new NextRequest('http://localhost/api/passport/leaderboard?board=explorers', {
      headers: { cookie: `${LISTENER_COOKIE_NAME}=${cookieVal}` },
    });
    const lbRes = await getLeaderboard(lbReq);
    const lbJson = (await lbRes.json()) as {
      entries: Array<{ nickname: string; score: number; isCurrentUser: boolean }>;
      currentUser: { rank: number; score: number } | null;
    };
    expect(lbJson.entries.length).toBe(1);
    expect(lbJson.entries[0].isCurrentUser).toBe(true);
    expect(lbJson.entries[0].score).toBe(1);
    expect(lbJson.currentUser?.rank).toBe(1);

    // 7. Opt-out via DELETE /api/passport/profile
    const delReq = new NextRequest('http://localhost/api/passport/profile', {
      method: 'DELETE',
      headers: { cookie: `${LISTENER_COOKIE_NAME}=${cookieVal}` },
    });
    const delRes = await deleteProfile(delReq);
    expect(delRes.status).toBe(200);

    const afterDelLb = await getLeaderboard(
      new NextRequest('http://localhost/api/passport/leaderboard?board=explorers'),
    );
    const afterDelJson = (await afterDelLb.json()) as { totalParticipants: number };
    expect(afterDelJson.totalParticipants).toBe(0);
  });

  it('returns representative local/folk music guide and stations for a country (including Romania)', async () => {
    const req = new NextRequest('http://localhost/api/passport/recommendations?country=RO');
    const res = await getRecommendations(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      countryCode: string;
      guide: { signatureGenres: string[]; localMusicTags: string[] };
      stations: Array<{ id: string }>;
    };
    expect(json.countryCode).toBe('RO');
    expect(json.guide.signatureGenres).toContain('Muzică Populară');
    expect(json.guide.localMusicTags).toContain('populara');
    expect(json.stations.length).toBeGreaterThan(0);
  });
});
