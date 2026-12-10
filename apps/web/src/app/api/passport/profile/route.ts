import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitizeChallengerName } from '@ez2listen/core';
import { getLeaderboardStore } from '../../../../lib/leaderboard-store';
import {
  LISTENER_COOKIE_NAME,
  createNewListenerId,
  createSignedListenerCookieValue,
  getListenerCookieOptions,
  readListenerIdentity,
} from '../../../../lib/passport-signing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UpsertProfileSchema = z.object({
  nickname: z.string().trim().min(2).max(24),
  countryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/)
    .optional()
    .nullable(),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { store, persistence, configured } = getLeaderboardStore();
  const identity = readListenerIdentity(request);

  if (!identity) {
    return NextResponse.json(
      { enrolled: false, profile: null, persistence, configured },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const profile = await store.getProfile(identity.listenerId);
  return NextResponse.json(
    {
      enrolled: Boolean(profile),
      profile,
      persistence,
      configured,
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    const parsed = UpsertProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Nickname must be between 2 and 24 characters.' },
        { status: 400 },
      );
    }

    const cleanNickname = sanitizeChallengerName(parsed.data.nickname);
    const { store, persistence, configured } = getLeaderboardStore();
    const existingIdentity = readListenerIdentity(request);
    const listenerId = existingIdentity?.listenerId ?? createNewListenerId();

    const profile = await store.upsertProfile(listenerId, {
      nickname: cleanNickname,
      countryCode: parsed.data.countryCode ?? null,
    });

    const response = NextResponse.json(
      {
        enrolled: true,
        profile,
        persistence,
        configured,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    );

    if (!existingIdentity || existingIdentity.source === 'cookie') {
      const cookieOpts = getListenerCookieOptions();
      response.cookies.set(
        cookieOpts.name,
        createSignedListenerCookieValue(listenerId),
        cookieOpts,
      );
    }

    return response;
  } catch {
    return NextResponse.json({ error: 'Failed to save competition profile.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const { store } = getLeaderboardStore();
  const identity = readListenerIdentity(request);
  if (identity) {
    await store.deleteProfile(identity.listenerId);
  }

  const response = NextResponse.json(
    { enrolled: false, profile: null },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
  response.cookies.set(LISTENER_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
