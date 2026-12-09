import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { AnalyticsConsentManager } from '../components/AnalyticsConsentManager';
import { getVerificationMetadata } from '../lib/seo/brand';
import './globals.css';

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
