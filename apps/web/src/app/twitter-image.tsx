import { ImageResponse } from 'next/og';

export const alt = 'EZ2Listen — Zero-Ad World Radio & Offline Sleep Soundscapes';
export const size = { width: 1200, height: 600 };
export const contentType = 'image/png';

export default function TwitterImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '50px 64px',
          backgroundColor: '#0b1020',
          backgroundImage:
            'radial-gradient(circle at 18% 22%, rgba(59, 109, 246, 0.40), transparent 46%), radial-gradient(circle at 84% 20%, rgba(236, 72, 153, 0.30), transparent 42%), radial-gradient(circle at 52% 86%, rgba(139, 92, 246, 0.34), transparent 50%)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #3b6df6 0%, #4f46e5 52%, #8b5cf6 100%)',
                boxShadow: '0 12px 32px rgba(79, 70, 229, 0.45)',
              }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 13v-2a8 8 0 0 1 16 0v2"
                  stroke="#f6f8fd"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <rect x="3" y="12" width="4" height="7" rx="2" fill="#f6f8fd" />
                <rect x="17" y="12" width="4" height="7" rx="2" fill="#f6f8fd" />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em' }}>
                EZ2Listen
              </span>
              <span style={{ fontSize: '17px', color: '#a5b4fc', fontWeight: 600 }}>
                @ez2listen • ez2listen.com
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '9px 20px',
              borderRadius: '999px',
              backgroundColor: 'rgba(246, 248, 253, 0.08)',
              border: '1px solid rgba(139, 92, 246, 0.45)',
              fontSize: '17px',
              fontWeight: 600,
              color: '#e0e7ff',
            }}
          >
            100% Free &amp; Open-Source
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            padding: '34px 40px',
            borderRadius: '30px',
            backgroundColor: 'rgba(15, 23, 48, 0.72)',
            border: '1px solid rgba(246, 248, 253, 0.14)',
            boxShadow: '0 24px 64px rgba(11, 16, 32, 0.55)',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '50px',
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
              fontSize: '24px',
              lineHeight: 1.4,
              color: '#cbd5e1',
              fontWeight: 500,
            }}
          >
            Lossless FLAC streams • 8 procedural 0-MB Airplane Mode soundscapes • Windows 11 Studio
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
            { label: 'Lossless FLAC', accent: '#3b6df6' },
            { label: '0-MB Airplane Mode', accent: '#4f46e5' },
            { label: 'Zero Commercials', accent: '#8b5cf6' },
            { label: 'Built with EZ2Stay', accent: '#ec4899' },
          ].map((pill) => (
            <div
              key={pill.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 18px',
                borderRadius: '999px',
                backgroundColor: 'rgba(246, 248, 253, 0.08)',
                border: '1px solid rgba(246, 248, 253, 0.16)',
                fontSize: '17px',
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
