import { getAnalyticsConsent } from './consent';

export type Ez2ListenAnalyticsEvent =
  | 'station_play'
  | 'soundscape_play'
  | 'pwa_install_prompt'
  | 'desktop_download_click'
  | 'share_card_export'
  | 'outbound_ez2stay'
  | 'social_profile_click';

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>;

interface WindowWithGtag extends Window {
  gtag?: (...args: unknown[]) => void;
}

export function getGaMeasurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && id.length > 0 ? id : null;
}

export function isAnalyticsConfigured(): boolean {
  return getGaMeasurementId() !== null;
}

export function trackEvent(
  eventName: Ez2ListenAnalyticsEvent,
  params?: AnalyticsEventParams,
): void {
  if (typeof window === 'undefined') return;
  if (!isAnalyticsConfigured()) return;
  if (getAnalyticsConsent() !== 'granted') return;

  const win = window as WindowWithGtag;
  if (typeof win.gtag !== 'function') return;

  const cleanParams: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        cleanParams[key] = value;
      }
    }
  }

  win.gtag('event', eventName, cleanParams);
}
