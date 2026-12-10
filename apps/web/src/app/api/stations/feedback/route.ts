import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  COMMUNITY_XP_PER_ACTION,
  VALID_BROKEN_REPORT_REASONS,
  type BrokenReportReason,
} from '@ez2listen/core';
import {
  createNewListenerId,
  createSignedListenerCookieValue,
  getListenerCookieOptions,
  readListenerIdentity,
} from '../../../../lib/passport-signing';
import { getStationFeedbackStore } from '../../../../lib/station-feedback-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DESKTOP_CLIENT_ID_REGEX = /^desktop_[A-Za-z0-9_-]{8,48}$/;
const MAX_BATCH_IDS = 120;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-EZ2Listen-Client-Id',
} as const;

const FeedbackPostSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('vote'),
    stationId: z.string().trim().min(1).max(160),
    vote: z.enum(['like', 'dislike']),
    reason: z.enum(VALID_BROKEN_REPORT_REASONS as [BrokenReportReason, ...BrokenReportReason[]]).optional().nullable(),
  }),
  z.object({
    action: z.literal('report_broken'),
    stationId: z.string().trim().min(1).max(160),
    broken: z.boolean().default(true),
    providerId: z.string().trim().max(48).optional(),
    reason: z.enum(VALID_BROKEN_REPORT_REASONS as [BrokenReportReason, ...BrokenReportReason[]]).optional().nullable(),
  }),
]);

function extractClientIp(request: NextRequest): string | null {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || null;
}

function hashIpActor(ip: string): string {
  const salt = (process.env.PASSPORT_SIGNING_SECRET ?? process.env.AUTH_SESSION_SECRET ?? 'ez2l-fb').trim();
  const digest = createHash('sha256').update(`${salt}:${ip}`, 'utf8').digest('hex').slice(0, 16);
  return `ip_${digest}`;
}

function resolveCommunityActors(
  request: NextRequest,
  mintCookieIfMissing: boolean,
): {
  voteActorId: string | null;
  brokenActorId: string | null;
  newCookieValue: string | null;
} {
  const desktopHeader = request.headers.get('x-ez2listen-client-id')?.trim() ?? '';
  if (DESKTOP_CLIENT_ID_REGEX.test(desktopHeader)) {
    const ip = extractClientIp(request);
    return {
      voteActorId: desktopHeader,
      brokenActorId: ip ? hashIpActor(ip) : desktopHeader,
      newCookieValue: null,
    };
  }

  const identity = readListenerIdentity(request);
  let voteActorId = identity?.listenerId ?? null;
  let newCookieValue: string | null = null;

  if (!voteActorId && mintCookieIfMissing) {
    voteActorId = createNewListenerId();
    newCookieValue = createSignedListenerCookieValue(voteActorId);
  }

  let brokenActorId: string | null = null;
  if (identity?.source === 'google') {
    brokenActorId = identity.listenerId;
  } else {
    const ip = extractClientIp(request);
    brokenActorId = ip ? hashIpActor(ip) : voteActorId;
  }

  return { voteActorId, brokenActorId, newCookieValue };
}

export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const idsParam = request.nextUrl.searchParams.get('ids') ?? '';
  const ids = Array.from(
    new Set(
      idsParam
        .split(',')
        .map((id) => id.trim())
        .filter((id) => id.length > 0 && id.length <= 160),
    ),
  ).slice(0, MAX_BATCH_IDS);

  const { voteActorId, brokenActorId } = resolveCommunityActors(request, false);
  const { store, persistence } = getStationFeedbackStore();

  try {
    const [summaries, hiddenSet] = await Promise.all([
      ids.length > 0 ? store.getFeedbackBatch(ids, voteActorId, brokenActorId) : Promise.resolve({}),
      store.getPermanentlyHiddenStationIds(),
    ]);

    return NextResponse.json(
      {
        summaries,
        hiddenIds: Array.from(hiddenSet),
        persistence,
      },
      {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Cache-Control': 'no-store',
        },
      },
    );
  } catch {
    return NextResponse.json(
      { summaries: {}, hiddenIds: [], persistence },
      { status: 200, headers: { ...CORS_HEADERS, 'Cache-Control': 'no-store' } },
    );
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = FeedbackPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid feedback payload.' },
        { status: 400, headers: CORS_HEADERS },
      );
    }

    const { voteActorId, brokenActorId, newCookieValue } = resolveCommunityActors(request, true);
    if (!voteActorId || !brokenActorId) {
      return NextResponse.json(
        { error: 'Unable to resolve listener identity.' },
        { status: 400, headers: CORS_HEADERS },
      );
    }

    const { store } = getStationFeedbackStore();
    const data = parsed.data;

    let responsePayload: Record<string, unknown>;
    if (data.action === 'vote') {
      const result = await store.setVote(
        data.stationId,
        voteActorId,
        data.vote,
        data.reason ?? null,
      );
      responsePayload = {
        accepted: true,
        summary: result.summary,
        xpAwarded: result.changed && result.summary.userVote ? COMMUNITY_XP_PER_ACTION : 0,
      };
    } else {
      if (data.providerId === 'soundscape' || data.stationId.startsWith('soundscape:')) {
        return NextResponse.json(
          { error: 'Procedural soundscapes cannot be reported as broken.' },
          { status: 400, headers: CORS_HEADERS },
        );
      }

      const result = await store.reportBroken(data.stationId, brokenActorId, {
        broken: data.broken,
        reason: data.reason ?? null,
        voteActorId,
      });

      responsePayload = {
        accepted: result.accepted,
        ...(result.reason ? { reason: result.reason } : {}),
        summary: result.summary,
        xpAwarded: result.accepted && result.changed && data.broken ? COMMUNITY_XP_PER_ACTION : 0,
      };
    }

    const response = NextResponse.json(responsePayload, {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'no-store',
      },
    });

    if (newCookieValue) {
      const cookieOpts = getListenerCookieOptions();
      response.cookies.set(cookieOpts.name, newCookieValue, {
        httpOnly: cookieOpts.httpOnly,
        sameSite: cookieOpts.sameSite,
        secure: cookieOpts.secure,
        path: cookieOpts.path,
        maxAge: cookieOpts.maxAge,
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Failed to record station feedback.' },
      { status: 400, headers: CORS_HEADERS },
    );
  }
}
