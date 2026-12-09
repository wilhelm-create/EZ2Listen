import { NextRequest, NextResponse } from 'next/server';
import { isGoogleAuthConfigured, readSessionFromRequest } from '../../../../lib/google-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const configured = isGoogleAuthConfigured();
  const session = configured ? readSessionFromRequest(request) : null;

  return NextResponse.json(
    {
      configured,
      user: session ? session.user : null,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
