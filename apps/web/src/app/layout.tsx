import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://ez2listen.com'),
  applicationName: 'EZ2Listen',
  title: {
    default: 'EZ2Listen — Zero-Ad World Radio & Travel Soundscapes',
    template: '%s | EZ2Listen',
  },
  description:
    'Lossless FLAC world radio at your desk, focus on the move, and offline sleep soundscapes in any bed or flight. 100% free, open-source & ad-free.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'EZ2Listen',
    statusBarStyle: 'black-translucent',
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
    title: 'EZ2Listen — Zero-Ad World Radio & Travel Soundscapes',
    description:
      'Lossless FLAC world radio, non-profit public stations, and 100% offline procedural travel & sleep soundscapes — free, open-source & ad-free.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EZ2Listen — Zero-Ad World Radio & Travel Soundscapes',
    description:
      'Lossless FLAC world radio and offline travel & sleep soundscapes — 100% free, open-source & ad-free.',
  },
};

export const viewport: Viewport = {
  themeColor: '#020617',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

const SW_REGISTER_SCRIPT = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
`.trim();

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#020617] text-slate-100 antialiased">
        {children}
        <Script id="ez2listen-sw-register" strategy="afterInteractive">
          {SW_REGISTER_SCRIPT}
        </Script>
      </body>
    </html>
  );
}
