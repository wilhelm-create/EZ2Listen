import { ImageResponse } from 'next/og';
import { DEFAULT_LOCALE, isLocale } from '../../../../lib/i18n/locales';
import { getListenTogetherCopy } from '../../../../lib/listen-together-copy';
import {
  fetchSharedStationNowPlayingFast,
  resolveSharedStation,
} from '../../../../lib/resolve-shared-station';

export const runtime = 'nodejs';

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const stationParam = url.searchParams.get('station')?.trim() ?? '';
  const rawLocale = url.searchParams.get('locale')?.trim().toLowerCase() ?? '';
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const copy = getListenTogetherCopy(locale);

  const sharedStation = stationParam ? await resolveSharedStation(stationParam) : null;
  const liveTrack = sharedStation
    ? await fetchSharedStationNowPlayingFast(sharedStation, 1000)
    : null;

  const accentPrimary = sharedStation?.accentPrimary ?? '#3b6df6';
  const accentSecondary = sharedStation?.accentSecondary ?? '#1e1b4b';
  const stationTitle = sharedStation?.name ?? 'EZ2Listen Live Radio';
  const stationSubtitle =
    sharedStation?.brandName ?? sharedStation?.description ?? 'Zero-Ad World Radio';
  const liveTrackLine = liveTrack?.title
    ? liveTrack.artist
      ? `${liveTrack.artist} — ${liveTrack.title}`
      : liveTrack.title
    : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px 64px',
          backgroundColor: '#0b1020',
          backgroundImage: `radial-gradient(circle at 14% 18%, ${accentPrimary}66, transparent 48%), radial-gradient(circle at 86% 24%, rgba(16, 185, 129, 0.28), transparent 46%), radial-gradient(circle at 74% 88%, ${accentSecondary}99, transparent 52%)`,
          color: '#f8fafc',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {/* Top Row: Brand & Live Listen Together Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #38bdf8, #6366f1, #a855f7)',
                fontSize: '26px',
                fontWeight: 800,
                color: '#ffffff',
              }}
            >
              ♪
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: '30px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              <span>EZ</span>
              <span style={{ color: '#a5b4fc' }}>2</span>
              <span>Listen</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 24px',
              borderRadius: '999px',
              backgroundColor: 'rgba(16, 185, 129, 0.20)',
              border: '1px solid rgba(52, 211, 153, 0.55)',
              fontSize: '22px',
              fontWeight: 700,
              color: '#d1fae5',
            }}
          >
            <div
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '999px',
                backgroundColor: '#34d399',
              }}
            />
            <span>{copy.ogImagePill}</span>
          </div>
        </div>

        {/* Center Glass Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            padding: '40px 44px',
            borderRadius: '30px',
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.20)',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '56px',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: '#ffffff',
            }}
          >
            {stationTitle}
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '26px',
              fontWeight: 500,
              color: '#cbd5e1',
            }}
          >
            {stationSubtitle}
          </div>

          {liveTrackLine ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                marginTop: '8px',
                padding: '14px 22px',
                borderRadius: '18px',
                backgroundColor: 'rgba(59, 109, 246, 0.24)',
                border: '1px solid rgba(147, 197, 253, 0.42)',
                fontSize: '26px',
                fontWeight: 700,
                color: '#e0f2fe',
              }}
            >
              <span>{copy.playingNowPrefix}</span>
              <span>{liveTrackLine}</span>
            </div>
          ) : null}
        </div>

        {/* Footer CTA */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            fontSize: '24px',
            fontWeight: 600,
            color: '#cbd5e1',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 26px',
              borderRadius: '999px',
              backgroundColor: '#3b6df6',
              color: '#ffffff',
              fontWeight: 700,
            }}
          >
            {`${copy.ogImageCta} • ez2listen.com`}
          </div>
          <div style={{ display: 'flex', color: '#94a3b8' }}>Zero-Ad Live Radio</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    },
  );
}
