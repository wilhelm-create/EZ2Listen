import React from 'react';
import Link from 'next/link';
import { Code2, ExternalLink, Radio } from 'lucide-react';

export function SiteBrandFooter(): React.ReactElement {
  return (
    <section
      aria-label="About EZ2Listen and EZ2Stay"
      className="mx-auto mt-10 w-full max-w-7xl px-4 pb-8 sm:px-6"
    >
      <div className="ez-glass-card rounded-2xl border border-slate-800/80 p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-300">
              <Radio className="h-3.5 w-3.5 text-blue-400" />
              <span>Built &amp; Sponsored by EZ2Stay</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-200">
              Built &amp; sponsored by{' '}
              <a
                href="https://ez2stay.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-300 underline decoration-blue-500/40 underline-offset-4 transition hover:text-blue-200"
              >
                EZ2Stay
              </a>{' '}
              — free property &amp; guest platform for hostels, apartments, cabins, hotels, glamping &amp; stays
              worldwide.
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              <a
                href="https://ez2stay.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-300 transition hover:text-sky-200"
              >
                <span>
                  Manage an accommodation? Offer free ad-free audio &amp; a smart digital guidebook to your guests on
                  EZ2Stay →
                </span>
              </a>
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-4 md:items-end md:border-t-0 md:pt-0">
            <a
              href="https://github.com/wilhelm-create/EZ2Listen"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-950/35 px-4 py-2.5 text-xs font-semibold text-sky-200 transition hover:border-blue-400/60 hover:bg-blue-950/60 hover:text-white"
            >
              <Code2 className="h-4 w-4 text-blue-400" />
              <span>Open Source (Apache-2.0) · Zero Telemetry · Inspect source code on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            </a>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <Link href="/" className="transition hover:text-slate-100">
                Web Player
              </Link>
              <Link href="/download" className="transition hover:text-slate-100">
                Download &amp; Install
              </Link>
              <Link href="/broadcasters" className="transition hover:text-slate-100">
                Broadcasters
              </Link>
              <Link href="/privacy" className="transition hover:text-slate-100">
                Privacy &amp; Legal
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
