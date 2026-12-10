'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CURATED_MIX_RECIPES,
  SOUNDSCAPE_CONFIGS,
  buildShareableMixUrl,
  generateQrMatrix,
  type CuratedMixRecipe,
  type SoundscapeId,
  type Station,
} from '@ez2listen/core';
import {
  Check,
  Copy,
  Play,
  QrCode,
  Radio,
  Share2,
  Sliders,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { SITE_BASE_URL, type Locale } from '../lib/i18n/locales';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import {
  BUILTIN_SOUNDSCAPE_MIX_PRESETS,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  serializeSoundscapeMix,
} from '../lib/web-store';

interface MixModalCopy {
  dialogAria: string;
  title: string;
  subtitleTemplate: string;
  closeAria: string;
  curatedHeading: string;
  curatedSubheading: string;
  quickPresetsHeading: string;
  activeLayersTemplate: string;
  customMixName: string;
  musicCategory: string;
  natureTravelCategory: string;
  noiseFocusCategory: string;
  shareHeadingMix: string;
  shareHeadingOverlay: string;
  copyShareLink: string;
  copiedLink: string;
  showQr: string;
  hideQr: string;
  qrScanHint: string;
  playMixNow: string;
  stopMix: string;
  shareCardQr: string;
  offlineZeroMbBadge: string;
}

const MIX_MODAL_COPY: Partial<Record<Locale, MixModalCopy>> & { en: MixModalCopy } = {
  en: {
    dialogAria: 'Multi-layer soundscape mixer',
    title: 'Multi-Layer Soundscape Mixer (0 MB)',
    subtitleTemplate:
      'Blend up to {max} offline Web Audio layers · 100% royalty-free & lobby-safe',
    closeAria: 'Close mixer',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: '1-tap travel, café, focus & sleep atmospheres',
    quickPresetsHeading: 'Quick 0-MB Presets',
    activeLayersTemplate: 'Active Layers ({count}/{max})',
    customMixName: 'Custom Soundscape Mix',
    musicCategory: '0-MB Generative Music',
    natureTravelCategory: 'Nature & Travel',
    noiseFocusCategory: 'Noise & Focus',
    shareHeadingMix: 'Shareable Mix Deep-Link (?mix=)',
    shareHeadingOverlay: 'Shareable Radio + Ambience Link (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Copied!',
    showQr: 'QR Code',
    hideQr: 'Hide QR',
    qrScanHint: 'Scan with any phone camera to open this exact mix instantly',
    playMixNow: 'Play Mix Now',
    stopMix: 'Stop',
    shareCardQr: 'Share Card + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  ro: {
    dialogAria: 'Mixer peisaje sonore multi-strat',
    title: 'Mixer Ambiental Multi-Strat (0 MB)',
    subtitleTemplate:
      'Combină până la {max} straturi Web Audio offline · 100% fără taxe PRO / UCMR-ADA',
    closeAria: 'Închide mixerul',
    curatedHeading: 'Rețete Curate (Curated Recipes)',
    curatedSubheading: 'Atmosfere 1-tap pentru călătorii, cafenea, studiu și somn',
    quickPresetsHeading: 'Preseturi rapide 0-MB',
    activeLayersTemplate: 'Straturi active ({count}/{max})',
    customMixName: 'Mix Ambiental Personalizat',
    musicCategory: 'Muzică Generativă 0-MB',
    natureTravelCategory: 'Natură & Călătorie',
    noiseFocusCategory: 'Zgomot & Concentrare',
    shareHeadingMix: 'Link direct partajabil (?mix=)',
    shareHeadingOverlay: 'Link Radio + Ambianță (?station=&overlay=)',
    copyShareLink: 'Copiază link partajabil',
    copiedLink: 'Copiat!',
    showQr: 'Cod QR',
    hideQr: 'Ascunde QR',
    qrScanHint: 'Scanează cu camera telefonului pentru a deschide instant acest mix',
    playMixNow: 'Redă Mixul Acum',
    stopMix: 'Oprește',
    shareCardQr: 'Generează Card Viral + QR',
    offlineZeroMbBadge: 'Mix 0 MB',
  },
  es: {
    dialogAria: 'Mezclador multicapa de paisajes sonoros',
    title: 'Mezclador Ambiental Multicapa (0 MB)',
    subtitleTemplate:
      'Combina hasta {max} capas Web Audio sin conexión · 100% libre de regalías',
    closeAria: 'Cerrar mezclador',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: 'Atmósferas en 1 toque para viaje, café, estudio y sueño',
    quickPresetsHeading: 'Ajustes rápidos 0-MB',
    activeLayersTemplate: 'Capas activas ({count}/{max})',
    customMixName: 'Mezcla Ambiental Personalizada',
    musicCategory: 'Música Generativa 0-MB',
    natureTravelCategory: 'Naturaleza y Viaje',
    noiseFocusCategory: 'Ruido y Enfoque',
    shareHeadingMix: 'Enlace directo compartible (?mix=)',
    shareHeadingOverlay: 'Enlace Radio + Ambiente (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: '¡Copiado!',
    showQr: 'Código QR',
    hideQr: 'Ocultar QR',
    qrScanHint: 'Escanea con la cámara para abrir esta mezcla al instante',
    playMixNow: 'Reproducir Mezcla',
    stopMix: 'Detener',
    shareCardQr: 'Tarjeta + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  de: {
    dialogAria: 'Mehrspur-Klanglandschafts-Mixer',
    title: 'Mehrspur-Soundscape-Mixer (0 MB)',
    subtitleTemplate:
      'Mische bis zu {max} Offline-Web-Audio-Spuren · 100% GEMA-frei & Lobby-sicher',
    closeAria: 'Mixer schließen',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: '1-Tap-Atmosphären für Reise, Café, Fokus & Schlaf',
    quickPresetsHeading: 'Schnelle 0-MB-Presets',
    activeLayersTemplate: 'Aktive Spuren ({count}/{max})',
    customMixName: 'Eigener Soundscape-Mix',
    musicCategory: '0-MB Generative Musik',
    natureTravelCategory: 'Natur & Reisen',
    noiseFocusCategory: 'Rauschen & Fokus',
    shareHeadingMix: 'Teilbarer Mix-Link (?mix=)',
    shareHeadingOverlay: 'Teilbarer Radio + Ambiente-Link (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Kopiert!',
    showQr: 'QR-Code',
    hideQr: 'QR ausblenden',
    qrScanHint: 'Mit der Handykamera scannen, um diesen Mix sofort zu öffnen',
    playMixNow: 'Mix jetzt abspielen',
    stopMix: 'Stopp',
    shareCardQr: 'Karte + QR teilen',
    offlineZeroMbBadge: '0 MB Mix',
  },
  fr: {
    dialogAria: 'Mixeur d’ambiances multicouche',
    title: 'Mixeur d’Ambiances Multicouche (0 MB)',
    subtitleTemplate:
      'Combinez jusqu’à {max} couches Web Audio hors ligne · 100% libre de droits',
    closeAria: 'Fermer le mixeur',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: 'Atmosphères en 1 geste pour voyage, café, étude et sommeil',
    quickPresetsHeading: 'Préréglages rapides 0-MB',
    activeLayersTemplate: 'Couches actives ({count}/{max})',
    customMixName: 'Mix Ambiant Personnalisé',
    musicCategory: 'Musique Générative 0-MB',
    natureTravelCategory: 'Nature & Voyage',
    noiseFocusCategory: 'Bruit & Concentration',
    shareHeadingMix: 'Lien direct partageable (?mix=)',
    shareHeadingOverlay: 'Lien Radio + Ambiance (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Copié !',
    showQr: 'Code QR',
    hideQr: 'Masquer QR',
    qrScanHint: 'Scannez avec votre téléphone pour ouvrir ce mix instantanément',
    playMixNow: 'Lire le Mix',
    stopMix: 'Arrêter',
    shareCardQr: 'Carte + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  it: {
    dialogAria: 'Mixer ambientale multistrato',
    title: 'Mixer Ambientale Multistrato (0 MB)',
    subtitleTemplate:
      'Combina fino a {max} livelli Web Audio offline · 100% senza diritti SIAE',
    closeAria: 'Chiudi mixer',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: 'Atmosfere in 1 tocco per viaggio, caffè, studio e sonno',
    quickPresetsHeading: 'Preset rapidi 0-MB',
    activeLayersTemplate: 'Livelli attivi ({count}/{max})',
    customMixName: 'Mix Ambientale Personalizzato',
    musicCategory: 'Musica Generativa 0-MB',
    natureTravelCategory: 'Natura & Viaggio',
    noiseFocusCategory: 'Rumore & Concentrazione',
    shareHeadingMix: 'Link diretto condivisibile (?mix=)',
    shareHeadingOverlay: 'Link Radio + Ambiente (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Copiato!',
    showQr: 'Codice QR',
    hideQr: 'Nascondi QR',
    qrScanHint: 'Inquadra con la fotocamera per aprire subito questo mix',
    playMixNow: 'Riproduci Mix',
    stopMix: 'Ferma',
    shareCardQr: 'Card + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  pt: {
    dialogAria: 'Misturador de paisagens sonoras multicamada',
    title: 'Misturador Ambiental Multicamada (0 MB)',
    subtitleTemplate:
      'Combine até {max} camadas Web Audio offline · 100% livre de direitos',
    closeAria: 'Fechar misturador',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: 'Atmosferas em 1 toque para viagem, café, foco e sono',
    quickPresetsHeading: 'Predefinições rápidas 0-MB',
    activeLayersTemplate: 'Camadas ativas ({count}/{max})',
    customMixName: 'Mistura Ambiental Personalizada',
    musicCategory: 'Música Generativa 0-MB',
    natureTravelCategory: 'Natureza e Viagem',
    noiseFocusCategory: 'Ruído e Foco',
    shareHeadingMix: 'Link direto partilhável (?mix=)',
    shareHeadingOverlay: 'Link Rádio + Ambiente (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Copiado!',
    showQr: 'Código QR',
    hideQr: 'Ocultar QR',
    qrScanHint: 'Aponte a câmara do telemóvel para abrir esta mistura na hora',
    playMixNow: 'Ouvir Mistura',
    stopMix: 'Parar',
    shareCardQr: 'Cartão + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  pl: {
    dialogAria: 'Wielowarstwowy mikser pejzaży dźwiękowych',
    title: 'Wielowarstwowy Mikser Dźwięków (0 MB)',
    subtitleTemplate:
      'Łącz do {max} warstw Web Audio offline · 100% bez opłat ZAiKS i bezpiecznie dla lobby',
    closeAria: 'Zamknij mikser',
    curatedHeading: 'Curated Recipes',
    curatedSubheading: 'Atmosfery 1-tap w podróż, do kawiarni, nauki i snu',
    quickPresetsHeading: 'Szybkie presety 0-MB',
    activeLayersTemplate: 'Aktywne warstwy ({count}/{max})',
    customMixName: 'Własny Miks Ambientowy',
    musicCategory: 'Muzyka Generatywna 0-MB',
    natureTravelCategory: 'Natura i Podróż',
    noiseFocusCategory: 'Szum i Skupienie',
    shareHeadingMix: 'Link do udostępnienia miksu (?mix=)',
    shareHeadingOverlay: 'Link Radio + Ambient (?station=&overlay=)',
    copyShareLink: 'Copy Share Link',
    copiedLink: 'Skopiowano!',
    showQr: 'Kod QR',
    hideQr: 'Ukryj QR',
    qrScanHint: 'Zeskanuj aparatem telefonu, aby natychmiast otworzyć ten miks',
    playMixNow: 'Odtwórz Miks',
    stopMix: 'Stop',
    shareCardQr: 'Karta + QR',
    offlineZeroMbBadge: '0 MB Mix',
  },
  el: {
    dialogAria: 'Μίκτης ηχοτοπίων πολλαπλών στρωμάτων',
    title: 'Μίκτης Ηχοτοπίων Πολλαπλών Στρωμάτων (0 MB)',
    subtitleTemplate:
      'Συνδυάστε έως {max} στρώματα Web Audio εκτός σύνδεσης · 100% ελεύθερο δικαιωμάτων & lobby-safe',
    closeAria: 'Κλείσιμο μίκτη',
    curatedHeading: 'Επιμελημένες Συνταγές',
    curatedSubheading: 'Ατμόσφαιρες 1 αγγίγματος για ταξίδι, καφέ, συγκέντρωση & ύπνο',
    quickPresetsHeading: 'Γρήγορες προεπιλογές 0-MB',
    activeLayersTemplate: 'Ενεργά στρώματα ({count}/{max})',
    customMixName: 'Προσαρμοσμένη Μίξη Ηχοτοπίου',
    musicCategory: 'Γενετική Μουσική 0-MB',
    natureTravelCategory: 'Φύση & Ταξίδι',
    noiseFocusCategory: 'Θόρυβος & Συγκέντρωση',
    shareHeadingMix: 'Κοινοποιήσιμος σύνδεσμος μίξης (?mix=)',
    shareHeadingOverlay: 'Σύνδεσμος Ραδιοφώνου + Ατμόσφαιρας (?station=&overlay=)',
    copyShareLink: 'Αντιγραφή συνδέσμου',
    copiedLink: 'Αντιγράφηκε!',
    showQr: 'Κωδικός QR',
    hideQr: 'Απόκρυψη QR',
    qrScanHint: 'Σαρώστε με την κάμερα του κινητού για άμεσο άνοιγμα αυτής της μίξης',
    playMixNow: 'Αναπαραγωγή Μίξης',
    stopMix: 'Διακοπή',
    shareCardQr: 'Κάρτα + QR',
    offlineZeroMbBadge: 'Μίξη 0 MB',
  },
};

export interface MixShareQrSvgProps {
  url: string;
  size?: number;
  label: string;
}

export function MixShareQrSvg({
  url,
  size = 156,
  label,
}: MixShareQrSvgProps): React.ReactElement {
  const matrix = useMemo(() => {
    try {
      return generateQrMatrix(url, { ecc: 'M' });
    } catch {
      return generateQrMatrix(url, { ecc: 'L' });
    }
  }, [url]);

  const quietZone = 4;
  const moduleCount = matrix.length;
  const viewBoxSize = moduleCount + quietZone * 2;

  const pathData = useMemo(() => {
    const segments: string[] = [];
    for (let r = 0; r < moduleCount; r += 1) {
      const row = matrix[r];
      if (!row) continue;
      for (let c = 0; c < moduleCount; c += 1) {
        if (row[c]) {
          segments.push(`M${c + quietZone} ${r + quietZone}h1v1h-1z`);
        }
      }
    }
    return segments.join('');
  }, [matrix, moduleCount]);

  return (
    <svg
      data-testid="mix-share-qr-svg"
      data-qr-url={url}
      data-qr-modules={moduleCount}
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      className="h-auto max-w-full rounded-2xl border border-slate-900/10 bg-white p-1.5 shadow-sm"
    >
      <rect width={viewBoxSize} height={viewBoxSize} rx={2} fill="#ffffff" />
      <path d={pathData} fill="#0f172a" shapeRendering="crispEdges" />
    </svg>
  );
}

export interface MixBuilderModalProps {
  open: boolean;
  onClose: () => void;
  activeMixLayers: SoundscapeMixLayer[];
  activeMixName: string | null;
  isPlayingMix: boolean;
  lobbySafeLocked?: boolean;
  activeStation?: Station | null;
  overlayLayers?: readonly SoundscapeMixLayer[];
  stations?: readonly Station[];
  onPlayMix: (layers: readonly SoundscapeMixLayer[], name?: string | null) => Promise<void> | void;
  onPlayRecipeWithStation?: (
    station: Station,
    overlayLayers: readonly SoundscapeMixLayer[],
    recipeName?: string,
  ) => Promise<void> | void;
  onUpdateOverlayLayers?: (layers: readonly SoundscapeMixLayer[]) => Promise<void> | void;
  onUpdateLayerVolumes: (layers: readonly SoundscapeMixLayer[]) => void;
  onStopMix: () => void;
  onOpenShareModal?: () => void;
}

const EMPTY_OVERLAY_LAYERS: readonly SoundscapeMixLayer[] = [];
const EMPTY_STATIONS: readonly Station[] = [];

export function MixBuilderModal({
  open,
  onClose,
  activeMixLayers,
  activeMixName,
  isPlayingMix,
  lobbySafeLocked = false,
  activeStation = null,
  overlayLayers = EMPTY_OVERLAY_LAYERS,
  stations = EMPTY_STATIONS,
  onPlayMix,
  onPlayRecipeWithStation,
  onUpdateOverlayLayers,
  onUpdateLayerVolumes,
  onStopMix,
  onOpenShareModal,
}: MixBuilderModalProps): React.ReactElement | null {
  const { locale } = useI18n();
  const copy = MIX_MODAL_COPY[locale] ?? MIX_MODAL_COPY.en;

  const propOverlayKey = useMemo(() => serializeSoundscapeMix(overlayLayers), [overlayLayers]);
  const propMixKey = useMemo(() => serializeSoundscapeMix(activeMixLayers), [activeMixLayers]);
  const activeStationId = activeStation?.id ?? null;
  const activeStationProviderId = activeStation?.providerId ?? null;
  const activeStationName = activeStation?.name ?? null;

  const isLiveRadioOverlayFromProps = Boolean(
    !lobbySafeLocked &&
      activeStationId &&
      activeStationProviderId !== 'soundscape' &&
      overlayLayers.length > 0,
  );

  const [draftLayers, setDraftLayers] = useState<SoundscapeMixLayer[]>(() => {
    if (isLiveRadioOverlayFromProps) {
      return overlayLayers.map((l) => ({ ...l }));
    }
    if (activeMixLayers.length > 0) {
      return activeMixLayers.map((l) => ({ ...l }));
    }
    return [...(CURATED_MIX_RECIPES[0]?.layers ?? [{ id: 'brown-noise', gain: 80 }])];
  });

  const [draftStationId, setDraftStationId] = useState<string | null>(() =>
    isLiveRadioOverlayFromProps ? activeStationId : null,
  );

  const [mixLabel, setMixLabel] = useState<string>(
    activeMixName || CURATED_MIX_RECIPES[0]?.name || copy.customMixName,
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (
      !lobbySafeLocked &&
      activeStationId &&
      activeStationProviderId !== 'soundscape' &&
      propOverlayKey.length > 0
    ) {
      setDraftStationId(activeStationId);
      setDraftLayers(overlayLayers.map((l) => ({ ...l })));
      if (activeStationName) setMixLabel(activeStationName);
      return;
    }
    setDraftStationId(null);
    if (propMixKey.length > 0) {
      setDraftLayers(activeMixLayers.map((l) => ({ ...l })));
      if (activeMixName) setMixLabel(activeMixName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    activeStationId,
    activeStationProviderId,
    activeStationName,
    propOverlayKey,
    propMixKey,
    activeMixName,
    lobbySafeLocked,
  ]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const serializedMix = useMemo(() => serializeSoundscapeMix(draftLayers), [draftLayers]);

  const effectiveShareStationId = useMemo(() => {
    if (lobbySafeLocked) return null;
    return draftStationId;
  }, [draftStationId, lobbySafeLocked]);

  const shareUrl = useMemo(() => {
    if (effectiveShareStationId) {
      return buildShareableMixUrl({
        baseUrl: SITE_BASE_URL,
        stationId: effectiveShareStationId,
        overlayLayers: draftLayers,
        lobbySafe: false,
      });
    }
    return buildShareableMixUrl({
      baseUrl: SITE_BASE_URL,
      mixLayers: draftLayers,
      lobbySafe: lobbySafeLocked,
    });
  }, [effectiveShareStationId, draftLayers, lobbySafeLocked]);

  if (!open) return null;

  const activeLayerIds = new Set(draftLayers.map((l) => l.id));
  const runningLayerIdsKey = activeMixLayers.map((l) => l.id).join(',');
  const draftLayerIdsKey = draftLayers.map((l) => l.id).join(',');

  const resolveStationById = (stationId: string | undefined): Station | null => {
    if (!stationId || lobbySafeLocked) return null;
    const lower = stationId.toLowerCase();
    if (activeStation && activeStation.id.toLowerCase() === lower) {
      return activeStation;
    }
    return stations.find((s) => s.id.toLowerCase() === lower) ?? null;
  };

  const handleApplyCuratedRecipe = (recipe: CuratedMixRecipe): void => {
    const nextLayers = recipe.layers.map((l) => ({ ...l }));
    setDraftLayers(nextLayers);
    setMixLabel(recipe.name);

    const pairedStation = resolveStationById(recipe.recommendedStationId);
    if (pairedStation && onPlayRecipeWithStation) {
      setDraftStationId(pairedStation.id);
      void onPlayRecipeWithStation(pairedStation, nextLayers, recipe.name);
      return;
    }

    setDraftStationId(null);
    void onPlayMix(nextLayers, recipe.name);
  };

  const handleApplyQuickPreset = (presetId: string): void => {
    const preset = BUILTIN_SOUNDSCAPE_MIX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextLayers = preset.layers.map((l) => ({ ...l }));
    setDraftStationId(null);
    setDraftLayers(nextLayers);
    setMixLabel(preset.name);
    void onPlayMix(nextLayers, preset.name);
  };

  const handleToggleLayer = (id: SoundscapeId): void => {
    let nextLayers: SoundscapeMixLayer[];
    if (activeLayerIds.has(id)) {
      if (draftLayers.length <= 1) return;
      nextLayers = draftLayers.filter((l) => l.id !== id);
    } else {
      if (draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS) return;
      nextLayers = [...draftLayers, { id, gain: 60 }];
    }
    setDraftLayers(nextLayers);

    if (effectiveShareStationId && onUpdateOverlayLayers) {
      void onUpdateOverlayLayers(nextLayers);
      return;
    }

    setMixLabel(copy.customMixName);
    if (isPlayingMix) {
      void onPlayMix(nextLayers, copy.customMixName);
    }
  };

  const handleGainChange = (id: SoundscapeId, nextGain: number): void => {
    const clamped = Math.min(100, Math.max(1, Math.round(nextGain)));
    const nextLayers = draftLayers.map((l) => (l.id === id ? { ...l, gain: clamped } : l));
    setDraftLayers(nextLayers);

    if (effectiveShareStationId && onUpdateOverlayLayers) {
      void onUpdateOverlayLayers(nextLayers);
      return;
    }

    if (isPlayingMix && runningLayerIdsKey === draftLayerIdsKey) {
      onUpdateLayerVolumes(nextLayers);
    }
  };

  const handleCopyShareUrl = async (): Promise<void> => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const subtitleText = copy.subtitleTemplate.replace('{max}', String(MAX_SOUNDSCAPE_MIX_LAYERS));
  const activeLayersLabel = copy.activeLayersTemplate
    .replace('{count}', String(draftLayers.length))
    .replace('{max}', String(MAX_SOUNDSCAPE_MIX_LAYERS));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 p-0 backdrop-blur-sm dark:bg-slate-950/65 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={copy.dialogAria}
    >
      <div className="apple-glass max-h-[92vh] w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-t-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:rounded-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
            >
              <Sliders className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                {copy.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{subtitleText}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full p-2 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile-First Curated Recipes One-Tap Grid (1-col mobile / 2-col sm+) */}
        <section className="mt-5" aria-label={copy.curatedHeading}>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {copy.curatedHeading}
            </h3>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {copy.curatedSubheading}
            </span>
          </div>

          <div
            data-testid="curated-recipes-grid"
            className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
          >
            {CURATED_MIX_RECIPES.map((recipe) => {
              const recipeSerialized = serializeSoundscapeMix(recipe.layers);
              const isSelected =
                serializedMix === recipeSerialized &&
                (recipe.recommendedStationId && !lobbySafeLocked && onPlayRecipeWithStation
                  ? effectiveShareStationId === recipe.recommendedStationId ||
                    effectiveShareStationId === null
                  : effectiveShareStationId === null);

              const showStationBadge = Boolean(
                recipe.recommendedStationId && !lobbySafeLocked,
              );

              return (
                <button
                  key={recipe.id}
                  type="button"
                  data-testid={`curated-recipe-${recipe.id}`}
                  onClick={() => handleApplyCuratedRecipe(recipe)}
                  className={`apple-glass-card flex min-h-[44px] w-full min-w-0 flex-col justify-between rounded-2xl p-3.5 text-left transition ${
                    isSelected
                      ? 'ring-2 ring-[#3b6df6]/55 dark:ring-sky-400/55'
                      : 'hover:brightness-[1.02]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="min-w-0 break-words text-xs font-semibold text-slate-900 dark:text-white">
                        {recipe.name}
                      </span>
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                    </div>
                    <p className="mt-1 break-words text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      {recipe.tagline}
                    </p>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {showStationBadge ? (
                      <span className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                        <Radio className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">
                          {recipe.recommendedStationLabel ?? recipe.recommendedStationId}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                        {copy.offlineZeroMbBadge}
                      </span>
                    )}
                    <span className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {recipe.layers.map((l) => `${l.id}:${l.gain}`).join(', ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Built-in Quick 0-MB Presets */}
        <div className="mt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {copy.quickPresetsHeading}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {BUILTIN_SOUNDSCAPE_MIX_PRESETS.map((preset) => {
              const presetSerialized = serializeSoundscapeMix(preset.layers);
              const isSelected =
                effectiveShareStationId === null && serializedMix === presetSerialized;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyQuickPreset(preset.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-[#3b6df6] text-white shadow-sm'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <span>{preset.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer Picker (up to 4) grouped by category */}
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {activeLayersLabel}
            </p>
            <span className="rounded-full bg-[#3b6df6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              100% Lobby-Safe
            </span>
          </div>

          <div className="mt-3 space-y-3">
            {[
              {
                key: 'music',
                title: copy.musicCategory,
                items: SOUNDSCAPE_CONFIGS.filter((cfg) => cfg.category === 'music'),
              },
              {
                key: 'nature-travel',
                title: copy.natureTravelCategory,
                items: SOUNDSCAPE_CONFIGS.filter(
                  (cfg) => cfg.category === 'nature' || cfg.category === 'travel',
                ),
              },
              {
                key: 'noise-focus',
                title: copy.noiseFocusCategory,
                items: SOUNDSCAPE_CONFIGS.filter(
                  (cfg) =>
                    cfg.category === 'noise' || cfg.category === 'focus' || !cfg.category,
                ),
              },
            ].map((group) => (
              <div key={group.key}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {group.title}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((cfg) => {
                    const selected = activeLayerIds.has(cfg.id);
                    const disabledAdd =
                      !selected && draftLayers.length >= MAX_SOUNDSCAPE_MIX_LAYERS;
                    return (
                      <button
                        key={cfg.id}
                        type="button"
                        disabled={disabledAdd}
                        onClick={() => handleToggleLayer(cfg.id)}
                        className={`min-h-[44px] rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                          selected
                            ? 'bg-[#3b6df6] text-white shadow-sm'
                            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        {cfg.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Individual Volume Sliders */}
        <div className="mt-4 space-y-2.5">
          {draftLayers.map((layer) => {
            const meta = SOUNDSCAPE_CONFIGS.find((c) => c.id === layer.id);
            return (
              <div
                key={layer.id}
                className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-slate-900/10 bg-white/75 px-3 py-2.5 dark:border-white/10 dark:bg-slate-900/65 sm:gap-3 sm:px-3.5"
              >
                <Volume2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <span className="w-28 shrink-0 truncate text-xs font-semibold text-slate-900 dark:text-white sm:w-36">
                  {meta?.name ?? layer.id}
                </span>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={layer.gain}
                  aria-label={`${meta?.name ?? layer.id} volume`}
                  onChange={(event) => handleGainChange(layer.id, Number(event.target.value))}
                  className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#3b6df6]"
                />
                <span className="w-9 shrink-0 text-right font-mono text-xs font-semibold text-[#3b6df6] dark:text-sky-300 sm:w-10">
                  {layer.gain}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Shareable Deep-Link + Inline Toggleable SVG QR Code */}
        <div className="apple-glass-card mt-5 rounded-2xl p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {effectiveShareStationId ? copy.shareHeadingOverlay : copy.shareHeadingMix}
          </p>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code
              data-testid="mix-share-url-code"
              className="min-w-0 flex-1 truncate rounded-xl bg-slate-900/5 px-3 py-2 text-xs text-slate-800 dark:bg-white/5 dark:text-slate-200"
            >
              {shareUrl}
            </code>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="copy-mix-share-link"
                onClick={() => {
                  void handleCopyShareUrl();
                }}
                className="apple-glass-pill inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80 sm:flex-initial"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#3b6df6]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{copiedLink ? copy.copiedLink : copy.copyShareLink}</span>
              </button>

              <button
                type="button"
                data-testid="toggle-mix-qr-button"
                aria-expanded={qrOpen}
                onClick={() => setQrOpen((prev) => !prev)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  qrOpen
                    ? 'bg-[#3b6df6] text-white shadow-sm'
                    : 'apple-glass-pill text-slate-800 hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <QrCode className="h-3.5 w-3.5 shrink-0" />
                <span>{qrOpen ? copy.hideQr : copy.showQr}</span>
              </button>
            </div>
          </div>

          {qrOpen ? (
            <div
              data-testid="mix-share-qr-panel"
              className="mt-3 flex flex-col items-center gap-2.5 rounded-2xl border border-slate-900/10 bg-white/80 p-3.5 text-center dark:border-white/10 dark:bg-slate-900/70 sm:flex-row sm:text-left"
            >
              <MixShareQrSvg
                url={shareUrl}
                size={148}
                label={`QR code for ${shareUrl}`}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {mixLabel}
                </p>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {copy.qrScanHint}
                </p>
                <p className="break-all font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {shareUrl}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Action Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftStationId(null);
                void onPlayMix(draftLayers, mixLabel);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{copy.playMixNow}</span>
            </button>

            {isPlayingMix ? (
              <button
                type="button"
                onClick={onStopMix}
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80"
              >
                <Square className="h-3.5 w-3.5" />
                <span>{copy.stopMix}</span>
              </button>
            ) : null}
          </div>

          {onOpenShareModal ? (
            <button
              type="button"
              onClick={() => {
                if (!effectiveShareStationId) {
                  void onPlayMix(draftLayers, mixLabel);
                }
                onClose();
                onOpenShareModal();
              }}
              className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-white dark:text-slate-100 dark:hover:bg-slate-800/80"
            >
              <Share2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{copy.shareCardQr}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
