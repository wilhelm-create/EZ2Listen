import { NextResponse } from 'next/server';
import { detectCountryFromHeaders, getCountryName } from '../../../lib/countries';

export async function GET(request: Request): Promise<NextResponse> {
  const { countryCode, source } = detectCountryFromHeaders(request.headers);

  return NextResponse.json(
    {
      countryCode,
      countryName: countryCode ? getCountryName(countryCode) : null,
      source,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'private, no-store',
      },
    },
  );
}
