import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

let mockPathname = '/';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
  }) => React.createElement('a', { href, ...rest }, children),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

vi.mock('next/script', () => ({
  default: ({
    id,
    src,
    strategy,
    children,
  }: {
    id?: string;
    src?: string;
    strategy?: string;
    children?: React.ReactNode;
  }) =>
    React.createElement(
      'script',
      {
        'data-mock-script': 'true',
        id,
        'data-src': src,
        'data-strategy': strategy,
      },
      children,
    ),
}));

import robots from '../src/app/robots';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';
import { GET as getIndexNowKey } from '../src/app/indexnow-key.txt/route';
import { POST as postIndexNow } from '../src/app/api/indexnow/route';
import { AnalyticsConsentManager } from '../src/components/AnalyticsConsentManager';
import { AeoKnowledgeSection, getAeoFaqItems } from '../src/components/AeoKnowledgeSection';
import { SiteBrandFooter } from '../src/components/SiteBrandFooter';
import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  buildConsentModeInitScript,
  getAnalyticsConsent,
  openConsentPreferences,
} from '../src/lib/analytics/consent';
import { trackEvent } from '../src/lib/analytics/ga4';
import { I18nProvider } from '../src/lib/i18n/context';
import { LOCALES, NON_DEFAULT_LOCALES, SITE_BASE_URL, type SitePagePath } from '../src/lib/i18n/locales';
import { getDictionary } from '../src/lib/i18n/messages';
import {
  EZ2LISTEN_BRAND,
  getOfficialSocialProfiles,
  getSameAsUrls,
  getVerificationMetadata,
} from '../src/lib/seo/brand';
import { buildPageJsonLd } from '../src/lib/seo/json-ld';

const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i;
const FORBIDDEN_PRICE_POINTS_REGEX = /(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i;
const FORBIDDEN_YOURADIO_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;
const ROMANIAN_CEDILLA_REGEX = /[\u015f\u0163\u015e\u0162]/;
const GREEN_CLASS_REGEX = /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

const ENV_KEYS = [
  'NEXT_PUBLIC_SOCIAL_YOUTUBE',
  'NEXT_PUBLIC_SOCIAL_FACEBOOK',
  'NEXT_PUBLIC_SOCIAL_TIKTOK',
  'NEXT_PUBLIC_SOCIAL_LINKEDIN',
  'NEXT_PUBLIC_SOCIAL_INSTAGRAM',
  'NEXT_PUBLIC_SOCIAL_X',
  'NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION',
  'NEXT_PUBLIC_BING_SITE_VERIFICATION',
  'NEXT_PUBLIC_META_DOMAIN_VERIFICATION',
  'NEXT_PUBLIC_YANDEX_VERIFICATION',
  'NEXT_PUBLIC_PINTEREST_VERIFICATION',
  'NEXT_PUBLIC_GA_MEASUREMENT_ID',
  'INDEXNOW_KEY',
] as const;

const savedEnv: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key];
    delete process.env[key];
  }
  mockPathname = '/';
  window.localStorage.clear();
  delete (window as { gtag?: unknown }).gtag;
  delete (window as { dataLayer?: unknown }).dataLayer;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  for (const key of ENV_KEYS) {
    if (savedEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = savedEnv[key];
    }
  }
});

describe('SEO brand identity & verification metadata (brand.ts)', () => {
  it('exposes canonical EZ2LISTEN_BRAND constants and all 7 official social profiles', () => {
    expect(EZ2LISTEN_BRAND.name).toBe('EZ2Listen');
    expect(EZ2LISTEN_BRAND.legalName).toBe('ECHIPA DE TOCILARI S.R.L.');
    expect(EZ2LISTEN_BRAND.taxId).toBe('47591744');
    expect(EZ2LISTEN_BRAND.tradeRegister).toBe('J40/2298/2023');
    expect(EZ2LISTEN_BRAND.url).toBe('https://ez2listen.com');
    expect(EZ2LISTEN_BRAND.email).toBe('contact@ez2listen.com');
    expect(EZ2LISTEN_BRAND.sponsorUrl).toBe('https://ez2stay.com');

    const profiles = getOfficialSocialProfiles();
    expect(profiles.map((p) => p.id)).toEqual([
      'youtube',
      'facebook',
      'tiktok',
      'linkedin',
      'instagram',
      'x',
      'github',
    ]);
    expect(getSameAsUrls()).toEqual(profiles.map((p) => p.url));
    expect(getSameAsUrls()).toContain('https://www.youtube.com/@ez2listen');
    expect(getSameAsUrls()).toContain('https://github.com/wilhelm-create/EZ2Listen');
  });

  it('applies valid https social env overrides and ignores invalid/non-https URLs', () => {
    process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE = 'https://youtube.com/@custom';
    process.env.NEXT_PUBLIC_SOCIAL_X = 'http://insecure.example.com/x';
    process.env.NEXT_PUBLIC_SOCIAL_TIKTOK = 'not-a-url';

    const profiles = Object.fromEntries(getOfficialSocialProfiles().map((p) => [p.id, p.url]));
    expect(profiles.youtube).toBe('https://youtube.com/@custom');
    expect(profiles.x).toBe('https://x.com/ez2listen');
    expect(profiles.tiktok).toBe('https://www.tiktok.com/@ez2listen');
  });

  it('returns undefined verification metadata when env vars are unset, and maps configured tokens cleanly', () => {
    expect(getVerificationMetadata()).toBeUndefined();

    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION = '  google-token-123  ';
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION = 'bing-token-456';
    process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION = 'meta-token-789';
    process.env.NEXT_PUBLIC_YANDEX_VERIFICATION = 'yandex-token-abc';
    process.env.NEXT_PUBLIC_PINTEREST_VERIFICATION = 'pin-token-def';

    expect(getVerificationMetadata()).toEqual({
      google: 'google-token-123',
      yandex: 'yandex-token-abc',
      other: {
        'msvalidate.01': 'bing-token-456',
        'facebook-domain-verification': 'meta-token-789',
        'p:domain_verify': 'pin-token-def',
      },
    });
  });
});

describe('Structured data JSON-LD builder (json-ld.ts)', () => {
  it('builds a valid @graph on Home with Organization, Brand, WebSite SearchAction, WebApplication ($0 USD), ItemList, BreadcrumbList, and FAQPage', () => {
    const faqItems = getAeoFaqItems('en', 'home');
    const jsonLd = buildPageJsonLd({ locale: 'en', pagePath: '', faqItems });

    expect(jsonLd['@context']).toBe('https://schema.org');
    const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;
    expect(Array.isArray(graph)).toBe(true);

    const byType = (type: string) => graph.find((node) => node['@type'] === type);

    const org = byType('Organization');
    expect(org?.legalName).toBe('ECHIPA DE TOCILARI S.R.L.');
    expect(org?.taxID).toBe('47591744');
    expect(org?.email).toBe('mailto:contact@ez2listen.com');
    expect(org?.areaServed).toBe('Worldwide');

    const brand = byType('Brand');
    expect(brand?.name).toBe('EZ2Listen');
    expect(brand?.sameAs).toEqual(getSameAsUrls());

    const website = byType('WebSite');
    const searchAction = website?.potentialAction as Record<string, unknown>;
    expect(searchAction?.['@type']).toBe('SearchAction');
    expect((searchAction?.target as Record<string, unknown>)?.urlTemplate).toBe(
      `${SITE_BASE_URL}/?q={search_term_string}`,
    );

    const webApp = byType('WebApplication');
    expect(webApp?.isAccessibleForFree).toBe(true);
    expect((webApp?.offers as Record<string, unknown>)?.price).toBe('0');
    expect((webApp?.offers as Record<string, unknown>)?.priceCurrency).toBe('USD');

    expect(byType('SoftwareApplication')).toBeUndefined();
    expect(byType('ItemList')).toBeDefined();
    expect(byType('BreadcrumbList')).toBeDefined();

    const faqPage = byType('FAQPage');
    expect((faqPage?.mainEntity as unknown[])?.length).toBe(6);
  });

  it('includes SoftwareApplication on /download with USD $0 Offer and omits FAQPage when faqItems are omitted', () => {
    const jsonLd = buildPageJsonLd({ locale: 'ro', pagePath: '/download' });
    const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;

    const softwareApp = graph.find((node) => node['@type'] === 'SoftwareApplication');
    expect(softwareApp).toBeDefined();
    expect(softwareApp?.operatingSystem).toBe('Windows 11');
    expect((softwareApp?.offers as Record<string, unknown>)?.priceCurrency).toBe('USD');
    expect(String(softwareApp?.downloadUrl)).toContain('github.com/wilhelm-create/EZ2Listen/releases/latest');

    const breadcrumb = graph.find((node) => node['@type'] === 'BreadcrumbList');
    expect((breadcrumb?.itemListElement as unknown[])?.length).toBe(2);
    expect(graph.find((node) => node['@type'] === 'FAQPage')).toBeUndefined();
  });

  it('produces zero forbidden address, EUR/Points, legacy brand, or Romanian cedilla matches across all locales and page paths', () => {
    const paths: readonly SitePagePath[] = ['', '/download', '/privacy'];
    for (const locale of LOCALES) {
      for (const pagePath of paths) {
        const faqItems =
          pagePath === '/privacy' ? undefined : getAeoFaqItems(locale, pagePath === '/download' ? 'download' : 'home');
        const serialized = JSON.stringify(buildPageJsonLd({ locale, pagePath, faqItems }));

        expect(serialized).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
        expect(serialized).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
        expect(serialized).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
        if (locale === 'ro') { expect(serialized).not.toMatch(ROMANIAN_CEDILLA_REGEX); }
      }
    }
  });
});

describe('robots.ts and /llms-full.txt', () => {
  it('robots() explicitly allows AI crawlers + localized routes and points to sitemap.xml', () => {
    const config = robots();
    expect(config.sitemap).toBe(`${SITE_BASE_URL}/sitemap.xml`);
    expect(config.host).toBe(SITE_BASE_URL);

    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const agents = rules.map((r) => r.userAgent);
    for (const requiredAgent of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Googlebot', '*']) {
      expect(agents).toContain(requiredAgent);
    }

    for (const rule of rules) {
      const allowList = Array.isArray(rule.allow) ? rule.allow : [];
      expect(allowList).toContain('/');
      expect(allowList).toContain('/download');
      expect(allowList).toContain('/privacy');
      expect(allowList).toContain('/llms.txt');
      expect(allowList).toContain('/llms-full.txt');
      for (const loc of NON_DEFAULT_LOCALES) {
        expect(allowList).toContain(`/${loc}`);
      }
      expect(rule.disallow).toEqual(['/api/']);
    }
  });

  it('GET /llms-full.txt returns 200 text/plain with core entity facts and zero forbidden patterns', async () => {
    const response = getLlmsFullTxt();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/plain');

    const body = await response.text();
    expect(body).toContain('EZ2Listen');
    expect(body).toContain('ECHIPA DE TOCILARI S.R.L.');
    expect(body).toContain('47591744');
    expect(body).toContain('J40/2298/2023');
    expect(body).toContain('contact@ez2listen.com');
    expect(body).toContain('https://ez2stay.com');
    expect(body).toContain('https://github.com/wilhelm-create/EZ2Listen');
    expect(body).toContain('Rondo Classic Klasu Pro');
    expect(body).toContain('Consent Mode v2');
    expect(body).toContain('https://www.youtube.com/@ez2listen');

    expect(body).not.toMatch(FORBIDDEN_ADDRESS_REGEX);
    expect(body).not.toMatch(FORBIDDEN_PRICE_POINTS_REGEX);
    expect(body).not.toMatch(FORBIDDEN_YOURADIO_REGEX);
    expect(body).not.toMatch(ROMANIAN_CEDILLA_REGEX);
  });
});

describe('IndexNow routes (/indexnow-key.txt & /api/indexnow)', () => {
  it('GET /indexnow-key.txt returns 404 when INDEXNOW_KEY is unset and 200 text/plain when set', async () => {
    const missingRes = getIndexNowKey();
    expect(missingRes.status).toBe(404);

    process.env.INDEXNOW_KEY = '  abc123indexnowkey  ';
    const okRes = getIndexNowKey();
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get('content-type')).toContain('text/plain');
    expect(await okRes.text()).toBe('abc123indexnowkey');
  });

  it('POST /api/indexnow validates key, host, urlList, and submits valid URLs to api.indexnow.org', async () => {
    const reqUnconfigured = new Request('https://ez2listen.com/api/indexnow', {
      method: 'POST',
      body: JSON.stringify({ urlList: ['https://ez2listen.com'] }),
    });
    expect((await postIndexNow(reqUnconfigured)).status).toBe(503);

    process.env.INDEXNOW_KEY = 'secret-indexnow-key';

    const reqUnauthorized = new Request('https://ez2listen.com/api/indexnow', {
      method: 'POST',
      headers: { 'x-indexnow-key': 'wrong-key' },
      body: JSON.stringify({ urlList: ['https://ez2listen.com'] }),
    });
    expect((await postIndexNow(reqUnauthorized)).status).toBe(401);

    const reqBadUrls = new Request('https://ez2listen.com/api/indexnow', {
      method: 'POST',
      headers: { 'x-indexnow-key': 'secret-indexnow-key' },
      body: JSON.stringify({ urlList: ['https://evil.example.com/'] }),
    });
    expect((await postIndexNow(reqBadUrls)).status).toBe(400);

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 202 }));

    const reqValid = new Request('https://ez2listen.com/api/indexnow', {
      method: 'POST',
      headers: { authorization: 'Bearer secret-indexnow-key' },
      body: JSON.stringify({
        urlList: [
          'https://ez2listen.com/',
          'https://ez2listen.com/',
          'https://ez2listen.com/download',
        ],
      }),
    });

    const validRes = await postIndexNow(reqValid);
    expect(validRes.status).toBe(200);
    const payload = (await validRes.json()) as Record<string, unknown>;
    expect(payload).toEqual({
      ok: true,
      host: 'ez2listen.com',
      submitted: 2,
      upstreamStatus: 202,
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe('https://api.indexnow.org/indexnow');
  });
});

describe('AnalyticsConsentManager & Consent Mode v2', () => {
  it('renders nothing when NEXT_PUBLIC_GA_MEASUREMENT_ID is unset', () => {
    const { container } = render(React.createElement(AnalyticsConsentManager));
    expect(container.innerHTML).toBe('');
    expect(document.querySelectorAll('script').length).toBe(0);
  });

  it('defaults Consent Mode v2 to denied, injects gtag scripts when configured, and handles Accept / Decline / Preferences cleanly', async () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST12345';
    const gtagMock = vi.fn();
    (window as { gtag?: (...args: unknown[]) => void }).gtag = gtagMock;

    const initScript = buildConsentModeInitScript('G-TEST12345');
    expect(initScript).toContain("analytics_storage: 'denied'");
    expect(initScript).toContain("ad_storage: 'denied'");
    expect(initScript).toContain("ad_user_data: 'denied'");
    expect(initScript).toContain("ad_personalization: 'denied'");
    expect(initScript).toContain("ads_data_redaction', true");
    expect(initScript).toContain('anonymize_ip: true');
    expect(initScript).toContain('allow_google_signals: false');
    expect(initScript).toContain('allow_ad_personalization_signals: false');

    render(React.createElement(AnalyticsConsentManager));

    const dict = getDictionary('en');
    await waitFor(() => {
      expect(screen.getByRole('region', { name: dict.consent.bannerAria })).toBeTruthy();
    });

    const initEl = document.getElementById('ez2listen-consent-init');
    const gtagEl = document.getElementById('ez2listen-gtag-js');
    expect(initEl?.textContent).toContain("analytics_storage: 'denied'");
    expect(gtagEl?.getAttribute('data-src')).toBe(
      'https://www.googletagmanager.com/gtag/js?id=G-TEST12345',
    );

    // Before consent is granted, trackEvent must be a strict no-op.
    trackEvent('station_play', { station_id: 'rp-main' });
    expect(gtagMock).not.toHaveBeenCalled();

    // Decline keeps consent denied and dismisses banner.
    fireEvent.click(screen.getByRole('button', { name: dict.consent.decline }));
    expect(getAnalyticsConsent()).toBe('denied');
    expect(window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY)).toBe('denied');
    expect(gtagMock).toHaveBeenCalledWith('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    expect(screen.queryByRole('region', { name: dict.consent.bannerAria })).toBeNull();

    gtagMock.mockClear();
    trackEvent('station_play', { station_id: 'rp-main' });
    expect(gtagMock).not.toHaveBeenCalled();

    // Re-open preferences and accept.
    openConsentPreferences();
    await waitFor(() => {
      expect(screen.getByRole('region', { name: dict.consent.bannerAria })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: dict.consent.accept }));
    expect(getAnalyticsConsent()).toBe('granted');
    expect(gtagMock).toHaveBeenCalledWith('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    expect(screen.queryByRole('region', { name: dict.consent.bannerAria })).toBeNull();

    gtagMock.mockClear();
    trackEvent('station_play', { station_id: 'rp-main', codec: 'FLAC' });
    expect(gtagMock).toHaveBeenCalledWith('event', 'station_play', {
      station_id: 'rp-main',
      codec: 'FLAC',
    });
  });
});

describe('AeoKnowledgeSection & SiteBrandFooter social links & Apple Liquid-Glass invariant', () => {
  it('AeoKnowledgeSection renders 6 home Q&As and 3 download Q&As with zero green classes', () => {
    for (const locale of LOCALES) {
      cleanup();
      const { container: homeContainer } = render(
        React.createElement(AeoKnowledgeSection, { locale, variant: 'home' }),
      );
      expect(homeContainer.querySelectorAll('details').length).toBe(6);
      expect(homeContainer.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
      if (locale === 'ro') { expect(homeContainer.textContent ?? '').not.toMatch(ROMANIAN_CEDILLA_REGEX); }

      cleanup();
      const { container: dlContainer } = render(
        React.createElement(AeoKnowledgeSection, { locale, variant: 'download' }),
      );
      expect(dlContainer.querySelectorAll('details').length).toBe(3);
      expect(dlContainer.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
      if (locale === 'ro') { expect(dlContainer.textContent ?? '').not.toMatch(ROMANIAN_CEDILLA_REGEX); }
    }
  });

  it('SiteBrandFooter renders official social links with rel="me noopener noreferrer" and zero green classes', () => {
    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(SiteBrandFooter, { locale: 'en' }),
      ),
    );

    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    const profiles = getOfficialSocialProfiles();
    for (const profile of profiles) {
      const link = screen.getByRole('link', { name: `${profile.label} (${profile.handle})` });
      expect(link.getAttribute('href')).toBe(profile.url);
      expect(link.getAttribute('rel')).toBe('me noopener noreferrer');
      expect(link.getAttribute('target')).toBe('_blank');
    }

    const dict = getDictionary('en');
    expect(screen.queryByRole('button', { name: dict.footer.analyticsPreferences })).toBeNull();
  });

  it('SiteBrandFooter renders Analytics Preferences trigger when GA4 is configured', () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST99999';
    const dict = getDictionary('en');

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(SiteBrandFooter, { locale: 'en' }),
      ),
    );

    const prefsButton = screen.getByRole('button', { name: dict.footer.analyticsPreferences });
    expect(prefsButton).toBeTruthy();
  });
});
