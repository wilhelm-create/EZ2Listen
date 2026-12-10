import { NextRequest, NextResponse } from 'next/server';
import {
  getLeaderboardStore,
  type LeaderboardBoard,
} from '../../../../lib/leaderboard-store';
import { readListenerIdentity } from '../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_BOARDS = new Set<LeaderboardBoard>(['weekly', 'explorers', 'streaks', 'xp']);

export async function GET(request: NextRequest): Promise<NextResponse> {
  const rawBoard = (request.nextUrl.searchParams.get('board') ?? 'weekly').trim() as LeaderboardBoard;
  const board: LeaderboardBoard = VALID_BOARDS.has(rawBoard) ? rawBoard : 'weekly';
  const rawLimit = Number(request.nextUrl.searchParams.get('limit') ?? '25');
  const limit = Number.isFinite(rawLimit) ? Math.min(50, Math.max(1, Math.floor(rawLimit))) : 25;

  const identity = readListenerIdentity(request);
  const { store, persistence, configured } = getLeaderboardStore();
  const snapshot = await store.getLeaderboard(board, limit, identity?.listenerId ?? null);

  return NextResponse.json(
    {
      ...snapshot,
      configured,
      persistence,
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}
