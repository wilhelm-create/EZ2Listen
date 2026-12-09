'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { getSoundscapeStations, type SoundscapeId, type Station } from '@ez2listen/core';
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  ExternalLink,
  Gift,
  Mail,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { sanitizeAffiliateParam } from '../lib/web-store';
import { QrMatrixSvg } from './WebShareModal';

export interface HostReferralModalProps {
  open: boolean;
  onClose: () => void;
  ambassadorCode: string | null;
  onSaveAmbassadorCode: (code: string | null) => void;
  stayName?: string | null;
  activeStationId?: string | null;
  isPlaying?: boolean;
  onPlayDemoSoundscape: (station: Station) => Promise<void> | void;
  onTogglePlayPause: () => Promise<void> | void;
}

interface PricingTierOption {
  id: 'starter' | 'boutique' | 'hotel';
  labelEn: string;
  labelRo: string;
  priceRangeLabel: string;
  minCommissionEur: number;
  maxCommissionEur: number;
}

const EZ2STAY_PRICING_TIERS: readonly PricingTierOption[] = [
  {
    id: 'starter',
    labelEn: 'Studio / Hostel Starter',
    labelRo: 'Garsonieră / Hostel Starter',
    priceRangeLabel: '€10–€25/mo',
    minCommissionEur: 1,
    maxCommissionEur: 2.5,
  },
  {
    id: 'boutique',
    labelEn: 'Guesthouse / Boutique',
    labelRo: 'Pensiune / Boutique',
    priceRangeLabel: '€50–€70/mo',
    minCommissionEur: 5,
    maxCommissionEur: 7,
  },
  {
    id: 'hotel',
    labelEn: 'Hotel / Multi-Property',
    labelRo: 'Hotel / Multi-Proprietate',
    priceRangeLabel: '€140/mo',
    minCommissionEur: 14,
    maxCommissionEur: 14,
  },
] as const;

export function HostReferralModal({
  open,
  onClose,
  ambassadorCode,
  onSaveAmbassadorCode,
  stayName = null,
  activeStationId = null,
  isPlaying = false,
  onPlayDemoSoundscape,
  onTogglePlayPause,
}: HostReferralModalProps): React.ReactElement | null {
  const { locale } = useI18n();
  const isRo = locale === 'ro';

  const [codeDraft, setCodeDraft] = useState(ambassadorCode ?? '');
  const [codeSavedFeedback, setCodeSavedFeedback] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [pitchLang, setPitchLang] = useState<'ro' | 'en'>(isRo ? 'ro' : 'en');
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState<PricingTierOption['id']>('boutique');
  const [propertyCount, setPropertyCount] = useState<number>(3);
  const [demoSoundscapeId, setDemoSoundscapeId] = useState<'mountain-creek' | 'brown-noise'>(
    'mountain-creek',
  );

  useEffect(() => {
    setCodeDraft(ambassadorCode ?? '');
    setCodeError(null);
  }, [ambassadorCode, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const effectiveCode = ambassadorCode || 'ez2listen';
  const referralUrl = `https://ez2stay.com/go/${effectiveCode}`;
  const travelerSignupUrl = 'https://ez2stay.com/affiliates?mode=traveler';

  const demoStations = useMemo(() => {
    const all = getSoundscapeStations().filter((s) => s.lobbySafe === true);
    const byId = new Map<SoundscapeId, Station>();
    for (const st of all) {
      byId.set(st.remoteId as SoundscapeId, st);
    }
    return byId;
  }, []);

  const selectedDemoStation =
    demoStations.get(demoSoundscapeId) ?? demoStations.get('brown-noise') ?? null;
  const isDemoPlaying =
    Boolean(selectedDemoStation) && activeStationId === selectedDemoStation?.id && isPlaying;

  const pitchText = useMemo(() => {
    if (pitchLang === 'ro') {
      return `Salut! Am testat EZ2Listen la recepție/în cameră — oferă sunete ambientale offline 100% fără taxe UCMR-ADA și se integrează direct în ghidul digital EZ2Stay tradus automat în 32 de limbi pentru oaspeți. Poți încerca gratuit (cu €50 credit de start prin codul meu): ${referralUrl}`;
    }
    return `Hi! I've been using EZ2Listen for offline lobby/room soundscapes (100% royalty-free, zero PRO fees) — it plugs right into the EZ2Stay digital guest guidebook auto-translated into 32 languages. You can try it free with my partner link: ${referralUrl}`;
  }, [pitchLang, referralUrl]);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(pitchText)}`;
  const emailSubject =
    pitchLang === 'ro'
      ? 'Sunet ambiental fără taxe UCMR-ADA + Ghid digital în 32 limbi (EZ2Stay)'
      : 'Royalty-free lobby audio + 32-language digital guest guidebook (EZ2Stay)';
  const emailHref = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(pitchText)}`;

  const selectedTier =
    EZ2STAY_PRICING_TIERS.find((t) => t.id === selectedTierId) ?? EZ2STAY_PRICING_TIERS[1]!;
  const minMonthly = selectedTier.minCommissionEur * propertyCount;
  const maxMonthly = selectedTier.maxCommissionEur * propertyCount;
  const monthlyRangeText =
    minMonthly === maxMonthly
      ? `€${minMonthly.toFixed(minMonthly % 1 === 0 ? 0 : 2)}/mo`
      : `€${minMonthly.toFixed(minMonthly % 1 === 0 ? 0 : 2)}–€${maxMonthly.toFixed(maxMonthly % 1 === 0 ? 0 : 2)}/mo`;

  if (!open) return null;

  const handleSaveCode = (event: React.FormEvent): void => {
    event.preventDefault();
    const trimmed = codeDraft.trim();
    if (!trimmed) {
      onSaveAmbassadorCode(null);
      setCodeError(null);
      setCodeSavedFeedback(true);
      window.setTimeout(() => setCodeSavedFeedback(false), 2000);
      return;
    }
    const sanitized = sanitizeAffiliateParam(trimmed);
    if (!sanitized) {
      setCodeError(
        isRo
          ? 'Cod invalid (2–32 caractere: litere, cifre, - sau _).'
          : 'Invalid code (2–32 chars: letters, numbers, - or _).',
      );
      return;
    }
    onSaveAmbassadorCode(sanitized);
    setCodeError(null);
    setCodeSavedFeedback(true);
    window.setTimeout(() => setCodeSavedFeedback(false), 2000);
  };

  const handleCopyPitch = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(pitchText);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handlePlayDemo = (): void => {
    if (!selectedDemoStation) return;
    if (activeStationId === selectedDemoStation.id) {
      void onTogglePlayPause();
      return;
    }
    void onPlayDemoSoundscape(selectedDemoStation);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm dark:bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={isRo ? 'Recomandă EZ2Stay (10% comision)' : 'Recommend EZ2Stay (10% commission)'}
    >
      <div className="apple-glass max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}
            >
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {isRo
                  ? 'Show the Host — 10% Comision Recurent Travel Fund'
                  : 'Show the Host — 10% Recurring Travel Fund'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isRo
                  ? 'Ghid digital EZ2Stay în 32 de limbi + audio lobby 100% fără taxe UCMR-ADA'
                  : 'EZ2Stay digital guidebook in 32 languages + 100% royalty-free lobby audio'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isRo ? 'Închide fereastra' : 'Close referral modal'}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dual-Track ?stay= Guardrail */}
        {stayName ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-50/85 px-4 py-3 text-xs text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">
                Cazarea curentă ({stayName}) folosește probabil deja EZ2Stay — păstrează acest QR
                pentru URMĂTORUL hostel, pensiune sau Airbnb!
              </p>
              {!isRo ? (
                <p className="mt-0.5 text-[11px] opacity-85">
                  Your current stay likely already uses EZ2Stay — save this QR for your NEXT
                  hostel, guesthouse, or Airbnb!
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* 15-sec Show the Host Live Reception Pitch Card */}
        <div className="mt-4 rounded-2xl border border-[#3b6df6]/20 bg-white/80 p-4 dark:border-sky-400/20 dark:bg-slate-900/70">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>100% Fără Taxe UCMR-ADA</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                  <Sparkles className="h-3 w-3" />
                  <span>{isRo ? '32 limbi automate' : '32 languages'}</span>
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {isRo
                  ? 'Pitch de 15 secunde la recepție: apasă demo-ul procedural (zero drepturi de autor) și arată-i gazdei codul QR pentru ghidul digital EZ2Stay tradus în 32 de limbi.'
                  : '15-sec reception demo: tap to play royalty-free procedural audio (zero PRO fees) and let the host scan your QR for an EZ2Stay guidebook in 32 languages.'}
              </p>

              {/* 1-Tap Lobby-Safe Demo */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayDemo}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                >
                  {isDemoPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  )}
                  <span>
                    {isDemoPlaying
                      ? isRo
                        ? 'Oprește Demo'
                        : 'Pause Demo'
                      : isRo
                        ? 'Demo 1-Tap Lobby-Safe'
                        : '1-Tap Lobby-Safe Demo'}
                  </span>
                </button>

                {(['mountain-creek', 'brown-noise'] as const).map((soundId) => (
                  <button
                    key={soundId}
                    type="button"
                    onClick={() => {
                      setDemoSoundscapeId(soundId);
                      const st = demoStations.get(soundId);
                      if (st) void onPlayDemoSoundscape(st);
                    }}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                      demoSoundscapeId === soundId
                        ? 'bg-[#3b6df6]/15 text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                        : 'apple-glass-pill text-slate-600 hover:bg-white dark:text-slate-300'
                    }`}
                  >
                    {soundId === 'mountain-creek' ? 'Mountain Creek' : 'Brown Noise'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center gap-1.5 self-center sm:self-auto">
              <QrMatrixSvg
                value={referralUrl}
                size={120}
                label={`EZ2Stay referral QR ${referralUrl}`}
              />
              <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {referralUrl.replace('https://', '')}
              </span>
            </div>
          </div>
        </div>

        {/* Save / Connect Ambassador Code */}
        <form
          onSubmit={handleSaveCode}
          className="mt-4 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="ambassador-code-input"
              className="text-xs font-semibold text-slate-900 dark:text-white"
            >
              {isRo ? 'Codul tău de ambasador EZ2Stay (salvat local)' : 'Your EZ2Stay Ambassador Code (saved locally)'}
            </label>
            <a
              href={travelerSignupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3b6df6] underline decoration-[#3b6df6]/30 underline-offset-4 hover:text-[#2563eb] dark:text-sky-400"
            >
              <span>{isRo ? 'Obține cod gratuit (Traveler)' : 'Get free traveler code'}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <input
              id="ambassador-code-input"
              type="text"
              value={codeDraft}
              onChange={(event) => setCodeDraft(event.target.value)}
              placeholder="ex: alex-travel"
              className="apple-glass-pill min-w-[180px] flex-1 rounded-full px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
            >
              {codeSavedFeedback ? <Check className="h-3.5 w-3.5" /> : null}
              <span>
                {codeSavedFeedback
                  ? isRo
                    ? 'Salvat!'
                    : 'Saved!'
                  : isRo
                    ? 'Salvează codul'
                    : 'Save Code'}
              </span>
            </button>
          </div>
          {codeError ? (
            <p className="mt-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
              {codeError}
            </p>
          ) : null}
        </form>

        {/* 1-Tap WhatsApp & Email Pitch Templates (RO + EN, ZERO Booking.com!) */}
        <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {isRo ? 'Mesaje gata de trimis (WhatsApp / Email)' : '1-Tap Pitch Templates (WhatsApp / Email)'}
            </p>
            <div className="flex gap-1">
              {(['ro', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setPitchLang(lang)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                    pitchLang === lang
                      ? 'bg-[#3b6df6] text-white'
                      : 'apple-glass-pill text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2.5 rounded-xl bg-slate-900/5 p-3 text-xs leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">
            {pitchText}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>

            <a
              href={emailHref}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
            >
              <Mail className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>Email</span>
            </a>

            <button
              type="button"
              onClick={() => {
                void handleCopyPitch();
              }}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100"
            >
              {copiedPitch ? <Check className="h-3.5 w-3.5 text-[#3b6df6]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedPitch ? (isRo ? 'Copiat!' : 'Copied!') : (isRo ? 'Copiază mesajul' : 'Copy Pitch')}</span>
            </button>
          </div>
        </div>

        {/* Honest Travel Fund ROI Calculator */}
        <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-slate-900/65">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {isRo ? 'Calculator onest „Travel Fund” (10% comision real EZ2Stay)' : 'Honest Travel Fund Calculator (10% real EZ2Stay pricing)'}
            </h3>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {EZ2STAY_PRICING_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  selectedTierId === tier.id
                    ? 'border-[#3b6df6]/40 bg-blue-50/80 dark:border-sky-400/40 dark:bg-sky-950/40'
                    : 'border-slate-900/10 bg-white/60 dark:border-white/10 dark:bg-slate-900/50'
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-900 dark:text-white">
                  {isRo ? tier.labelRo : tier.labelEn}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {tier.priceRangeLabel} → 10% ={' '}
                  <strong className="text-[#3b6df6] dark:text-sky-300">
                    {tier.minCommissionEur === tier.maxCommissionEur
                      ? `€${tier.minCommissionEur}/mo`
                      : `€${tier.minCommissionEur}–€${tier.maxCommissionEur}/mo`}
                  </strong>
                </p>
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
              <span>{isRo ? 'Proprietăți recomandate:' : 'Referred properties:'}</span>
              <input
                type="range"
                min={1}
                max={15}
                value={propertyCount}
                onChange={(event) => setPropertyCount(Number(event.target.value))}
                aria-label={isRo ? 'Număr proprietăți' : 'Referred properties count'}
                className="w-28 cursor-pointer accent-[#3b6df6]"
              />
              <span className="font-mono font-bold text-[#3b6df6] dark:text-sky-300">
                {propertyCount}
              </span>
            </label>

            <div className="text-right">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{monthlyRangeText}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isRo ? 'recurent lunar (10%)' : 'recurring monthly (10%)'}
              </p>
            </div>
          </div>

          <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {isRo
              ? 'Prag minim de retragere pentru persoane fizice: €15 prin Stripe Connect Express. Zero tracking în player — atribuirea se face exclusiv când gazda scanează QR-ul sau folosește linkul tău.'
              : 'Individual payout minimum: €15 via Stripe Connect Express. Zero telemetry inside the player — attribution happens only when a host scans your QR or signs up via your link.'}
          </p>
        </div>
      </div>
    </div>
  );
}
