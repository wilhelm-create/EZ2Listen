import React, { type ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { AnalyticsConsentManager } from '../components/AnalyticsConsentManager';
import { JsonLdScript } from '../components/JsonLdScript';
import { getVerificationMetadata } from '../lib/seo/brand';
import './globals.css';

const GLOBAL_JSON_LD: Record<string, unknown> = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://ez2listen.com/#global-software',
      name: 'EZ2Listen',
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Web, iOS, Android, macOS, Windows 11',
      isAccessibleForFree: true,
      url: 'https://ez2listen.com',
      downloadUrl: 'https://ez2listen.com/download',
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
      },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://ez2listen.com/#global-faq',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Does EZ2Listen work offline on flights and in Airplane Mode?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. EZ2Listen includes 8 procedural Web Audio sleep and travel soundscapes plus a 3-layer mixer (?mix=) that synthesize audio locally at 0 MB bandwidth.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can hospitality receptions play EZ2Listen without PRO music licensing fees?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Launch https://ez2listen.com/?preset=lobby-safe or /embed?preset=lobby-safe to lock playback strictly to the 8 royalty-free procedural soundscapes.',
          },
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://ez2listen.com'),
  applicationName: 'EZ2Listen',
  title: {
    default: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    template: '%s | EZ2Listen',
  },
  description:
    'Minimalist ad-free world radio, lossless FLAC stations, and offline travel & sleep soundscapes — free for everyone on iOS, Android, macOS, and Windows 11.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'EZ2Listen',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    url: 'https://ez2listen.com',
    siteName: 'EZ2Listen',
    title: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    description:
      'Minimalist ad-free world radio, lossless FLAC stations, and 100% offline travel & sleep soundscapes — free & open-source.',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EZ2Listen — Ad-Free World Radio & Sleep Soundscapes',
    description:
      'Minimalist ad-free world radio and offline travel & sleep soundscapes — free & open-source.',
    images: ['/twitter-image'],
  },
  verification: getVerificationMetadata(),
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef2ff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1020' },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const THEME_INIT_SCRIPT = `
try {
  if (localStorage.getItem('ez2listen-theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
`.trim();

const SW_REGISTER_SCRIPT = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
`.trim();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <JsonLdScript id="ez2listen-global-jsonld" data={GLOBAL_JSON_LD} />
      </head>
      <body className="min-h-screen bg-[#f6f8fd] text-slate-900 antialiased dark:bg-[#0b1020] dark:text-slate-100">
        {children}
        <AnalyticsConsentManager />
        <Script id="ez2listen-sw-register" strategy="afterInteractive">
          {SW_REGISTER_SCRIPT}
        </Script>
      </body>
    </html>
  );
}
