import type { Metadata } from 'next';

export interface SocialProfileLink {
  id: 'youtube' | 'facebook' | 'tiktok' | 'linkedin' | 'instagram' | 'x' | 'github';
  label: string;
  handle: string;
  url: string;
}

export const EZ2LISTEN_BRAND: {
  name: string;
  legalName: string;
  taxId: string;
  tradeRegister: string;
  handle: string;
  url: string;
  email: string;
  sponsorName: string;
  sponsorUrl: string;
  githubUrl: string;
  ogImagePath: string;
} = {
  name: 'EZ2Listen',
  legalName: 'ECHIPA DE TOCILARI S.R.L.',
  taxId: '47591744',
  tradeRegister: 'J40/2298/2023',
  handle: '@ez2listen',
  url: 'https://ez2listen.com',
  email: 'contact@ez2listen.com',
  sponsorName: 'EZ2Stay',
  sponsorUrl: 'https://ez2stay.com',
  githubUrl: 'https://github.com/wilhelm-create/EZ2Listen',
  ogImagePath: '/opengraph-image',
};

function resolveSocialUrl(envValue: string | undefined, fallbackUrl: string): string {
  const trimmed = envValue?.trim();
  if (!trimmed) {
    return fallbackUrl;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString().replace(/\/$/, '') === trimmed ? trimmed : parsed.toString();
    }
  } catch {
    // Ignore invalid override URL and fall back to canonical official profile.
  }
  return fallbackUrl;
}

export function getOfficialSocialProfiles(): readonly SocialProfileLink[] {
  return [
    {
      id: 'youtube',
      label: 'YouTube',
      handle: '@ez2listen',
      url: resolveSocialUrl(
        process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE,
        'https://www.youtube.com/@ez2listen',
      ),
    },
    {
      id: 'facebook',
      label: 'Facebook',
      handle: '@ez2listen',
      url: resolveSocialUrl(
        process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK,
        'https://www.facebook.com/ez2listen',
      ),
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      handle: '@ez2listen',
      url: resolveSocialUrl(
        process.env.NEXT_PUBLIC_SOCIAL_TIKTOK,
        'https://www.tiktok.com/@ez2listen',
      ),
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'EZ2Listen',
      url: resolveSocialUrl(
        process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN,
        'https://www.linkedin.com/company/ez2listen',
      ),
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@ez2listen',
      url: resolveSocialUrl(
        process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM,
        'https://www.instagram.com/ez2listen',
      ),
    },
    {
      id: 'x',
      label: 'X',
      handle: '@ez2listen',
      url: resolveSocialUrl(process.env.NEXT_PUBLIC_SOCIAL_X, 'https://x.com/ez2listen'),
    },
    {
      id: 'github',
      label: 'GitHub',
      handle: 'wilhelm-create/EZ2Listen',
      url: EZ2LISTEN_BRAND.githubUrl,
    },
  ];
}

export function getSameAsUrls(): string[] {
  return getOfficialSocialProfiles().map((profile) => profile.url);
}

function readEnvToken(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function getVerificationMetadata(): Metadata['verification'] {
  const google = readEnvToken(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
  const yandex = readEnvToken(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION);
  const bing = readEnvToken(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);
  const metaDomain = readEnvToken(process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION);
  const pinterest = readEnvToken(process.env.NEXT_PUBLIC_PINTEREST_VERIFICATION);

  const other: Record<string, string> = {};
  if (bing) {
    other['msvalidate.01'] = bing;
  }
  if (metaDomain) {
    other['facebook-domain-verification'] = metaDomain;
  }
  if (pinterest) {
    other['p:domain_verify'] = pinterest;
  }

  const verification: NonNullable<Metadata['verification']> = {};
  if (google) {
    verification.google = google;
  }
  if (yandex) {
    verification.yandex = yandex;
  }
  if (Object.keys(other).length > 0) {
    verification.other = other;
  }

  return Object.keys(verification).length > 0 ? verification : undefined;
}
