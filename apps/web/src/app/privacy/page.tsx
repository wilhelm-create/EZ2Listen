import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Building2, Lock, Mail, Shield } from 'lucide-react';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';
import { ThemeToggle } from '../../components/ThemeToggle';

export const metadata: Metadata = {
  title: 'Privacy & Legal Notice — EZ2Listen',
  description:
    'Privacy policy, local-first storage details, EZ2Stay guidebook embed integration, and operator legal information for EZ2Listen.',
};

export default function PrivacyPage(): React.ReactElement {
  return (
    <div className="ez-pastel-canvas min-h-screen text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 transition hover:text-[#3b6df6] dark:text-slate-200 dark:hover:text-sky-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Radio</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <Link href="/download" className="transition hover:text-slate-900 dark:hover:text-white">
              Download
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="apple-glass rounded-3xl p-7 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
            <Shield className="h-3.5 w-3.5" />
            PRIVACY-FIRST ARCHITECTURE
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Privacy Policy &amp; Operator Information
          </h1>

          <section className="mt-8 space-y-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Lock className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Local-First Storage &amp; Optional Google Drive Sync</span>
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                EZ2Listen requires no user account and runs with zero third-party advertising trackers. By default,
                your liked songs, pinned stations, volume level, and equalizer preferences are stored exclusively in
                your browser&apos;s <code className="font-semibold text-[#3b6df6] dark:text-sky-400">localStorage</code> (or
                locally on disk in the Windows 11 desktop application).
              </p>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                If you optionally choose to sign in with Google to sync favorites across devices, EZ2Listen requests
                only your basic profile (<code className="font-semibold text-[#3b6df6] dark:text-sky-400">openid email profile</code>)
                and Google Drive&apos;s private hidden app folder (<code className="font-semibold text-[#3b6df6] dark:text-sky-400">drive.appdata</code>)
                to store a single <code className="font-semibold text-[#3b6df6] dark:text-sky-400">ez2listen-profile-v1.json</code> file
                inside your own Google Drive. EZ2Listen cannot access any other files in your Google Drive, stores
                zero user profiles or favorites in any server database, and keeps your OAuth session in an encrypted{' '}
                <code className="font-semibold text-[#3b6df6] dark:text-sky-400">HttpOnly</code> cookie.
              </p>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                When you play a third-party radio stream, your browser connects directly to that broadcaster&apos;s
                official HTTPS stream server. Procedural travel &amp; sleep soundscapes (Brown Noise, Pink Noise,
                Airplane Cabin Mask, Alpine Creek &amp; Breeze, Soft Rain, Ocean Waves, Warm Fireplace, 40Hz Binaural
                Focus) are synthesized 100% locally in your browser using the Web Audio API with zero external network
                requests.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Hospitality &amp; ez2stay.com Guidebook Embed Integration
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                The <code className="font-semibold text-[#3b6df6] dark:text-sky-400">/embed</code> player route can be embedded inside
                hospitality guest guidebooks, including properties using{' '}
                <a
                  href="https://ez2stay.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#3b6df6] underline decoration-[#3b6df6]/30 underline-offset-4 hover:text-[#2b5ce6] dark:text-sky-400 dark:hover:text-sky-300"
                >
                  ez2stay.com
                </a>
                . The core platform is free to use without a credit card, and embeds never autoplay audio without an
                explicit guest click. No personal guest data is shared between an embedding guidebook and EZ2Listen.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-6 dark:border-white/10 dark:bg-slate-900/60">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Third-Party Public Streams &amp; Notice
              </h2>
              <p className="mt-2 text-slate-600 dark:text-slate-300">
                EZ2Listen acts solely as a technical player and index: browsers connect directly to official
                public origin streams with zero audio re-hosting or proxying on our servers. Commercial lobby
                embeds (<code className="font-semibold text-[#3b6df6] dark:text-sky-400">preset=lobby-safe</code>) play only in-browser
                procedural soundscapes. Any rightsholder or station operator wishing to remove an indexed public
                directory link may contact{' '}
                <a href="mailto:contact@ez2listen.com" className="font-medium text-[#3b6df6] hover:underline dark:text-sky-400">
                  contact@ez2listen.com
                </a>
                .
              </p>
            </div>

            <div className="rounded-2xl border border-[#3b6df6]/20 bg-blue-50/70 p-6 dark:border-sky-400/20 dark:bg-sky-950/35">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Building2 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                <span>Operator Legal Identification</span>
              </h2>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Legal Entity</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">ECHIPA DE TOCILARI S.R.L.</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Tax ID (CUI)</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">47591744</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Trade Register (Reg. Com.)</dt>
                  <dd className="mt-0.5 font-medium text-slate-900 dark:text-white">J40/2298/2023</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">Contact Email</dt>
                  <dd className="mt-0.5 font-medium text-[#3b6df6] dark:text-sky-400">
                    <a href="mailto:contact@ez2listen.com" className="inline-flex items-center gap-1.5 hover:underline">
                      <Mail className="h-3.5 w-3.5" />
                      <span>contact@ez2listen.com</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
      <SiteBrandFooter />
    </div>
  );
}
