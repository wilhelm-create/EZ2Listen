import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Globe, Mail, Radio, ServerOff, ShieldCheck } from 'lucide-react';
import { SiteBrandFooter } from '../../components/SiteBrandFooter';

export const metadata: Metadata = {
  title: 'For Broadcasters — EZ2Listen Direct Origin Streaming',
  description:
    'How EZ2Listen streams directly from official broadcaster origins with zero audio re-streaming, full attribution, and fast opt-in / opt-out via contact@ez2listen.com.',
};

export default function BroadcastersPage(): React.ReactElement {
  return (
    <div className="ez-mesh-bg min-h-screen text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Web Player</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-400">
            <Link href="/download" className="transition hover:text-slate-100">
              Windows 11 App
            </Link>
            <Link href="/privacy" className="transition hover:text-slate-100">
              Privacy
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="ez-glass rounded-3xl p-8 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300">
            <Radio className="h-3.5 w-3.5" />
            BROADCASTER TRANSPARENCY
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Direct Origin Streaming &amp; Broadcaster Attribution
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            EZ2Listen is built as a respectful directory and listener client. We never re-host, re-encode, or proxy
            broadcaster audio streams on our servers ($0 re-streaming architecture).
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <ServerOff className="h-5 w-5 text-blue-400" />
              <h2 className="mt-3 text-sm font-semibold text-white">Zero Audio Re-Streaming</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Every listener&apos;s browser or desktop player connects directly to the broadcaster&apos;s official
                HTTPS stream URL. Your listener analytics and server metrics remain intact.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <Globe className="h-5 w-5 text-sky-400" />
              <h2 className="mt-3 text-sm font-semibold text-white">Full Attribution &amp; Links</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Each station displays its official name, provider badge, and direct external website link so listeners
                can support listener-funded stations directly.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5">
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
              <h2 className="mt-3 text-sm font-semibold text-white">Lobby-Safe Separation</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Commercial reception embeds (<code className="text-sky-300">preset=lobby-safe</code>) strictly play
                100% procedural Web Audio soundscapes generated in-browser, never third-party radio streams.
              </p>
            </div>
          </div>

          <section className="mt-8 rounded-2xl border border-blue-500/25 bg-blue-950/25 p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Mail className="h-5 w-5 text-blue-400" />
              <span>Station Opt-In, Metadata Updates &amp; Immediate Opt-Out</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Are you a radio station operator who would like to submit a verified ad-free stream, update your stream
              endpoint, or request immediate removal from the EZ2Listen directory? Send a message from your
              station&apos;s domain email to:
            </p>
            <p className="mt-3">
              <a
                href="mailto:contact@ez2listen.com"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <Mail className="h-4 w-4" />
                <span>contact@ez2listen.com</span>
              </a>
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Opt-out requests are honored promptly. Include your station name and stream URL(s) for fastest processing.
            </p>
          </section>
        </div>
      </main>
      <SiteBrandFooter />
    </div>
  );
}
