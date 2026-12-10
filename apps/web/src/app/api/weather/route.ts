import { NextResponse } from 'next/server';
import {
  parseAndValidateWeatherCoords,
  resolveWeatherAmbienceForCoarseCoords,
} from '../../../lib/weather-service';

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const parsed = parseAndValidateWeatherCoords(
    url.searchParams.get('lat'),
    url.searchParams.get('lon'),
  );

  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      {
        status: 400,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }

  try {
    const payload = await resolveWeatherAmbienceForCoarseCoords(parsed.coarse);
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=900',
      },
    });
  } catch {
    // Zero PII logging on upstream Open-Meteo errors or timeouts
    return NextResponse.json(
      { error: 'Weather service unavailable' },
      {
        status: 502,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
