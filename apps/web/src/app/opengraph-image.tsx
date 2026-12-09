import { ImageResponse } from 'next/og';

export const alt = 'EZ2Listen — Zero-Ad World Radio & Offline Sleep Soundscapes';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          backgroundColor: '#0b1020',
          backgroundImage:
            'radial-gradient(circle at 12% 18%, rgba(56, 189, 248, 0.34), transparent 46%), radial-gradient(circle at 46% 12%, rgba(99, 102, 241, 0.32), transparent 46%), radial-gradient(circle at 86% 20%, rgba(168, 85, 247, 0.32), transparent 44%), radial-gradient(circle at 72% 86%, rgba(236, 72, 153, 0.28), transparent 48%)',
          color: '#f6f8fd',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background:
                  'linear-gradient(135deg, rgba(56, 189, 248, 0.28) 0%, rgba(99, 102, 241, 0.38) 38%, rgba(168, 85, 247, 0.36) 72%, rgba(236, 72, 153, 0.30) 100%)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                boxShadow: '0 14px 36px rgba(79, 70, 229, 0.45)',
              }}
            >
              <svg width="38" height="38" viewBox="0 0 64 64" fill="none">
                <defs>
                  <linearGradient id="og-sky" x1="6" y1="18" x2="58" y2="46" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                  <linearGradient id="og-iris" x1="6" y1="44" x2="58" y2="20" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#818cf8" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                  <linearGradient id="og-rose" x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="55%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
                <path
                  d="M8 38C15 20 24 20 32 32C40 44 49 44 56 26"
                  stroke="url(#og-rose)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                />
                <path
                  d="M8 26C16 44 25 44 32 32C39 20 48 20 56 38"
                  stroke="url(#og-iris)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeOpacity="0.86"
                />
                <path
                  d="M8 32C14.5 16 23.5 48 32 32C40.5 16 49.5 48 56 32"
                  stroke="url(#og-sky)"
                  strokeWidth="4.75"
                  strokeLinecap="round"
                />
                <rect x="24" y="27" width="3" height="10" rx="1.5" fill="#e0e7ff" fillOpacity="0.9" />
                <rect x="30.5" y="22" width="3" height="20" rx="1.5" fill="#f8fafc" />
                <rect x="37" y="27" width="3" height="10" rx="1.5" fill="#f5d0fe" fillOpacity="0.9" />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: '30px', fontWeight: 800, letterSpacing: '-0.02em' }}>
                <span>EZ</span>
                <span style={{ color: '#c084fc' }}>2</span>
                <span>Listen</span>
              </div>
              <span style={{ fontSize: '18px', color: '#a5b4fc', fontWeight: 600 }}>
                ez2listen.com
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: 'rgba(246, 248, 253, 0.08)',
              border: '1px solid rgba(168, 85, 247, 0.45)',
              fontSize: '18px',
              fontWeight: 600,
              color: '#e0e7ff',
            }}
          >
            Free &amp; Open-Source • Apache-2.0
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            padding: '38px 42px',
            borderRadius: '32px',
            background:
              'linear-gradient(145deg, rgba(17, 25, 54, 0.80) 0%, rgba(30, 27, 75, 0.72) 55%, rgba(59, 7, 100, 0.60) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.20)',
            boxShadow: '0 24px 64px rgba(11, 16, 32, 0.58)',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '54px',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              color: '#f6f8fd',
            }}
          >
            Zero-Ad World Radio &amp; Offline Sleep Soundscapes
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '25px',
              lineHeight: 1.4,
              color: '#cbd5e1',
              fontWeight: 500,
            }}
          >
            Lossless FLAC streams, 8 procedural 0-MB Airplane Mode soundscapes, 10-band EQ, and Windows 11 Native Studio.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          {[
            { label: 'Lossless FLAC', accent: '#38bdf8' },
            { label: '0-MB Airplane Mode', accent: '#6366f1' },
            { label: 'Zero Commercials', accent: '#a855f7' },
            { label: 'Web • iOS • Android • Win11', accent: '#ec4899' },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 20px',
                borderRadius: '999px',
                backgroundColor: 'rgba(246, 248, 253, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.20)',
                fontSize: '18px',
                fontWeight: 600,
                color: '#f6f8fd',
              }}
            >
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '999px',
                  backgroundColor: pill.accent,
                }}
              />
              <span>{pill.label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
