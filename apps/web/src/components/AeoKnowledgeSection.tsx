import React from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import type { Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import type { AeoFaqItem } from '../lib/seo/json-ld';

export type AeoSectionVariant = 'home' | 'download';

export interface AeoKnowledgeSectionProps {
  locale: Locale;
  variant: AeoSectionVariant;
}

export function getAeoFaqItems(
  locale: Locale,
  variant: AeoSectionVariant,
): readonly AeoFaqItem[] {
  const { aeo } = getDictionary(locale);
  if (variant === 'download') {
    return [aeo.downloadFaqs.q1, aeo.downloadFaqs.q2, aeo.downloadFaqs.q3];
  }
  return [
    aeo.homeFaqs.q1,
    aeo.homeFaqs.q2,
    aeo.homeFaqs.q3,
    aeo.homeFaqs.q4,
    aeo.homeFaqs.q5,
    aeo.homeFaqs.q6,
  ];
}

export function AeoKnowledgeSection({
  locale,
  variant,
}: AeoKnowledgeSectionProps): React.ReactElement {
  const { aeo } = getDictionary(locale);
  const isDownload = variant === 'download';
  const sectionAria = isDownload ? aeo.downloadSectionAria : aeo.homeSectionAria;
  const badge = isDownload ? aeo.downloadBadge : aeo.homeBadge;
  const title = isDownload ? aeo.downloadTitle : aeo.homeTitle;
  const summary = isDownload ? aeo.downloadSummary : aeo.homeSummary;
  const faqs = getAeoFaqItems(locale, variant);

  return (
    <section
      aria-label={sectionAria}
      className="mx-auto mt-8 w-full max-w-5xl px-4 sm:px-6"
    >
      <div className="apple-glass-card rounded-3xl p-5 sm:p-7">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{badge}</span>
          </span>
          <h2 className="mt-3 text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
            {title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
            {summary}
          </p>
        </div>

        <div className="mt-5 grid gap-2.5">
          {faqs.map((item) => (
            <details
              key={item.question}
              className="group rounded-2xl border border-slate-900/10 bg-white/70 px-4 py-1 transition open:bg-white/90 dark:border-white/10 dark:bg-slate-900/60 dark:open:bg-slate-900/80"
            >
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-left text-xs font-semibold text-slate-900 sm:text-sm dark:text-white [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#3b6df6] transition-transform duration-200 group-open:rotate-180 dark:text-sky-400" />
              </summary>
              <p className="pb-3.5 pt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
