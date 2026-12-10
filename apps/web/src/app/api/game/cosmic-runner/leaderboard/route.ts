import { NextRequest, NextResponse } from 'next/server';
import {
  COSMIC_RUNNER_BOARDS,
  getCosmicRunnerLeaderboardStore,
  type CosmicRunnerBoard,
} from '../../../../../lib/cosmic-runner-leaderboard-store';
import { getIsoWeekKey, getUtcDateKey } from '../../../../../lib/leaderboard-store';
import { readListenerIdentity } from '../../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_BOARDS = new Set<CosmicRunnerBoard>(COSMIC_RUNNER_BOARDS);
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidUtcDateKey(dateKey: string): boolean {
  if (!DATE_KEY_REGEX.test(dateKey)) return false;
  const [year, month, day] = dateKey.split('-').map(Number);
  if (!year || !month || !day) return false;
  const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0, 0));
  return getUtcDateKey(dt) === dateKey;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const rawBoard = (request.nextUrl.searchParams.get('board') ?? 'daily').trim() as CosmicRunnerBoard;
  const board: CosmicRunnerBoard = VALID_BOARDS.has(rawBoard) ? rawBoard : 'daily';

  const rawLimit = request.nextUrl.searchParams.get('limit');
  let limit = 25;
  if (rawLimit !== null && rawLimit.trim() !== '') {
    const parsedLimit = Number(rawLimit);
    if (Number.isFinite(parsedLimit)) {
      limit = Math.min(50, Math.max(1, Math.floor(parsedLimit)));
    }
  }

  const nowDate = new Date();
  let periodKey: string;
  if (board === 'daily') {
    const rawDate = request.nextUrl.searchParams.get('date')?.trim() ?? '';
    if (rawDate) {
      if (!isValidUtcDateKey(rawDate)) {
        return NextResponse.json(
          { error: 'Invalid date parameter. Expected YYYY-MM-DD.' },
          { status: 400, headers: { 'Cache-Control': 'no-store' } },
        );
      }
      periodKey = rawDate;
    } else {
      periodKey = getUtcDateKey(nowDate);
    }
  } else if (board === 'weekly') {
    periodKey = getIsoWeekKey(nowDate);
  } else {
    periodKey = 'alltime';
  }

  const identity = readListenerIdentity(request);
  const { store, persistence, configured } = getCosmicRunnerLeaderboardStore();
  const snapshot = await store.getLeaderboard(
    board,
    periodKey,
    limit,
    identity?.listenerId ?? null,
  );

  return NextResponse.json(
    {
      ...snapshot,
      configured,
      persistence,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
