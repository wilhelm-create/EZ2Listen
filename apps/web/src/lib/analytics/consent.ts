export type AnalyticsConsentStatus = 'granted' | 'denied';

export const ANALYTICS_CONSENT_STORAGE_KEY = 'ez2listen-analytics-consent';
export const ANALYTICS_CONSENT_CHANGE_EVENT = 'ez2listen-consent-change';
export const ANALYTICS_OPEN_PREFERENCES_EVENT = 'ez2listen-open-consent-preferences';

export interface GoogleConsentModeV2State {
  analytics_storage: AnalyticsConsentStatus;
  ad_storage: 'denied';
  ad_user_data: 'denied';
  ad_personalization: 'denied';
  wait_for_update?: number;
}

export const DEFAULT_CONSENT_MODE_V2: Readonly<GoogleConsentModeV2State> = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500,
};

type GtagFn = (...args: unknown[]) => void;

interface WindowWithGtag extends Window {
  dataLayer?: unknown[];
  gtag?: GtagFn;
}

function getGtag(): GtagFn | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithGtag;
  return typeof win.gtag === 'function' ? win.gtag : null;
}

export function getAnalyticsConsent(): AnalyticsConsentStatus | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (raw === 'granted' || raw === 'denied') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function applyGoogleConsentUpdate(status: AnalyticsConsentStatus): void {
  const gtag = getGtag();
  if (!gtag) return;
  gtag('consent', 'update', {
    analytics_storage: status,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

export function setAnalyticsConsent(status: AnalyticsConsentStatus): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, status);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }

  applyGoogleConsentUpdate(status);

  window.dispatchEvent(
    new CustomEvent<{ status: AnalyticsConsentStatus }>(ANALYTICS_CONSENT_CHANGE_EVENT, {
      detail: { status },
    }),
  );
}

export function openConsentPreferences(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(ANALYTICS_OPEN_PREFERENCES_EVENT));
}

export function buildConsentModeInitScript(measurementId: string): string {
  const safeId = JSON.stringify(measurementId);
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
try {
  var savedConsent = window.localStorage.getItem(${JSON.stringify(ANALYTICS_CONSENT_STORAGE_KEY)});
  if (savedConsent === 'granted') {
    gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  }
} catch (e) {}
gtag('js', new Date());
gtag('config', ${safeId}, {
  anonymize_ip: true,
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});
`.trim();
}
