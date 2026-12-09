import { NextResponse } from 'next/server';
import { fetchLrclibLyrics } from '@ez2listen/core';

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const artist = url.searchParams.get('artist')?.trim() ?? '';
  const title = url.searchParams.get('title')?.trim() ?? '';

  if (!artist || !title) {
    return NextResponse.json(
      { error: 'Both artist and title query parameters are required.' },
      { status: 400 },
    );
  }

  const lyrics = await fetchLrclibLyrics(artist, title);

  return NextResponse.json(lyrics, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=3600',
    },
  });
}
