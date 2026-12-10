import type { Locale } from './i18n/locales';

export interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
  disallowReturnToOpener?: boolean;
}

export interface DocumentPictureInPictureApi {
  requestWindow: (options?: DocumentPictureInPictureOptions) => Promise<Window>;
  readonly window?: Window | null;
}

export interface DocumentPipCapableWindow {
  documentPictureInPicture?: DocumentPictureInPictureApi;
}

export interface DocumentPipMiniPlayerState {
  stationName: string;
  stationSubtitle: string;
  trackLine: string | null;
  artworkUrl: string | null;
  accentPrimary: string;
  accentSecondary: string;
  isPlaying: boolean;
  isLiked: boolean;
  canLike: boolean;
  isDark: boolean;
  locale: Locale;
}

export interface DocumentPipMiniPlayerCallbacks {
  onTogglePlayPause: () => void;
  onTeleport: () => void;
  onToggleLike: () => void;
  onReturnToTab: () => void;
  onClose: () => void;
}

export interface DocumentPipSessionHandle {
  pipWindow: Window;
  update: (state: DocumentPipMiniPlayerState) => void;
  close: () => void;
}

export type OpenDocumentPipResult =
  | { ok: true; session: DocumentPipSessionHandle }
  | { ok: false; reason: 'unsupported' | 'failed'; message: string };

export interface DocumentPipCopy {
  windowTitle: string;
  playLabel: string;
  pauseLabel: string;
  teleportLabel: string;
  likeLabel: string;
  likedLabel: string;
  returnToTabLabel: string;
  closeLabel: string;
  liveReady: string;
  unsupportedNotice: string;
  failedNotice: string;
}

const PIP_COPY_BY_LOCALE: Partial<Record<Locale, DocumentPipCopy>> & { en: DocumentPipCopy } = {
  en: {
    windowTitle: 'EZ2Listen Mini-Player',
    playLabel: 'Play',
    pauseLabel: 'Pause',
    teleportLabel: 'Teleport',
    likeLabel: 'Like track',
    likedLabel: 'Liked',
    returnToTabLabel: 'Return to tab',
    closeLabel: 'Close mini-player',
    liveReady: 'Zero-Ad Live Radio',
    unsupportedNotice:
      'Floating Mini-Player (Document Picture-in-Picture) is supported on desktop Chrome & Edge. You can keep listening in this tab or install EZ2Listen as a PWA.',
    failedNotice: 'Could not open the floating Mini-Player window. Please try again.',
  },
  ro: {
    windowTitle: 'EZ2Listen Mini-Player',
    playLabel: 'Redă',
    pauseLabel: 'Pauză',
    teleportLabel: 'Teleport',
    likeLabel: 'Apreciază piesa',
    likedLabel: 'Apreciată',
    returnToTabLabel: 'Înapoi la tab',
    closeLabel: 'Închide mini-playerul',
    liveReady: 'Radio Live fără reclame',
    unsupportedNotice:
      'Mini-Playerul plutitor (Document Picture-in-Picture) este disponibil pe Chrome și Edge pe desktop. Poți continua ascultarea în acest tab sau instala aplicația PWA.',
    failedNotice: 'Nu am putut deschide fereastra Mini-Player. Încearcă din nou.',
  },
  es: {
    windowTitle: 'EZ2Listen Mini-Reproductor',
    playLabel: 'Reproducir',
    pauseLabel: 'Pausar',
    teleportLabel: 'Teletransportar',
    likeLabel: 'Me gusta',
    likedLabel: 'Guardada',
    returnToTabLabel: 'Volver a la pestaña',
    closeLabel: 'Cerrar mini-reproductor',
    liveReady: 'Radio en vivo sin anuncios',
    unsupportedNotice:
      'El Mini-Reproductor flotante (Document Picture-in-Picture) funciona en Chrome y Edge de escritorio. Sigue escuchando en esta pestaña o instala la PWA.',
    failedNotice: 'No se pudo abrir el Mini-Reproductor flotante. Inténtalo de nuevo.',
  },
  de: {
    windowTitle: 'EZ2Listen Mini-Player',
    playLabel: 'Abspielen',
    pauseLabel: 'Pause',
    teleportLabel: 'Teleport',
    likeLabel: 'Titel merken',
    likedLabel: 'Gemerkt',
    returnToTabLabel: 'Zurück zum Tab',
    closeLabel: 'Mini-Player schließen',
    liveReady: 'Werbefreies Live-Radio',
    unsupportedNotice:
      'Der schwebende Mini-Player (Document Picture-in-Picture) wird in Chrome und Edge am Desktop unterstützt. Du kannst in diesem Tab weiterhören oder die PWA installieren.',
    failedNotice: 'Der schwebende Mini-Player konnte nicht geöffnet werden. Bitte erneut versuchen.',
  },
  fr: {
    windowTitle: 'EZ2Listen Mini-Lecteur',
    playLabel: 'Lire',
    pauseLabel: 'Pause',
    teleportLabel: 'Téléporter',
    likeLabel: 'Aimer le titre',
    likedLabel: 'Aimé',
    returnToTabLabel: 'Retour à l’onglet',
    closeLabel: 'Fermer le mini-lecteur',
    liveReady: 'Radio en direct sans pub',
    unsupportedNotice:
      'Le Mini-Lecteur flottant (Document Picture-in-Picture) est disponible sur Chrome et Edge sur ordinateur. Continuez dans cet onglet ou installez la PWA.',
    failedNotice: 'Impossible d’ouvrir le Mini-Lecteur flottant. Veuillez réessayer.',
  },
  it: {
    windowTitle: 'EZ2Listen Mini-Player',
    playLabel: 'Riproduci',
    pauseLabel: 'Pausa',
    teleportLabel: 'Teletrasporto',
    likeLabel: 'Mi piace',
    likedLabel: 'Salvato',
    returnToTabLabel: 'Torna alla scheda',
    closeLabel: 'Chiudi mini-player',
    liveReady: 'Radio live senza pubblicità',
    unsupportedNotice:
      'Il Mini-Player fluttuante (Document Picture-in-Picture) è supportato su Chrome ed Edge desktop. Continua ad ascoltare in questa scheda o installa la PWA.',
    failedNotice: 'Impossibile aprire il Mini-Player fluttuante. Riprova.',
  },
};

export function getDocumentPipCopy(locale: Locale | null | undefined): DocumentPipCopy {
  if (!locale) return PIP_COPY_BY_LOCALE.en;
  return PIP_COPY_BY_LOCALE[locale] ?? PIP_COPY_BY_LOCALE.en;
}

/**
 * Pure capability detector for the Document Picture-in-Picture API.
 */
export function isDocumentPipSupported(win?: DocumentPipCapableWindow | null): boolean {
  const target: DocumentPipCapableWindow | null | undefined =
    win !== undefined ? win : typeof window !== 'undefined' ? (window as unknown as DocumentPipCapableWindow) : null;
  if (!target || typeof target !== 'object') return false;
  const api = target.documentPictureInPicture;
  return Boolean(api && typeof api.requestWindow === 'function');
}

export function buildDocumentPipStyles(): string {
  return `
    :root {
      color-scheme: light dark;
      --pip-primary: #3b6df6;
      --pip-secondary: #8b5cf6;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    body {
      background:
        radial-gradient(64% 64% at 10% 8%, rgba(125, 211, 252, 0.34), transparent 64%),
        radial-gradient(60% 60% at 92% 14%, rgba(192, 132, 252, 0.28), transparent 64%),
        #f6f8fd;
      color: #0f172a;
      display: flex;
      align-items: stretch;
      padding: 10px;
    }
    body.dark {
      background:
        radial-gradient(64% 64% at 10% 8%, rgba(56, 189, 248, 0.22), transparent 64%),
        radial-gradient(60% 60% at 92% 14%, rgba(168, 85, 247, 0.22), transparent 64%),
        #0b1020;
      color: #f1f5f9;
    }
    .pip-card {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      padding: 12px;
      border-radius: 18px;
      background: linear-gradient(145deg, rgba(255,255,255,0.9), rgba(241,246,255,0.82));
      border: 1px solid rgba(255,255,255,0.88);
      box-shadow: 0 12px 28px -10px rgba(15, 23, 42, 0.14);
    }
    body.dark .pip-card {
      background: linear-gradient(145deg, rgba(24,33,56,0.9), rgba(17,24,44,0.86));
      border: 1px solid rgba(165, 180, 252, 0.22);
      box-shadow: 0 14px 32px -10px rgba(2, 6, 23, 0.65);
    }
    .pip-top {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .pip-art {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 16px;
      color: #ffffff;
      background: linear-gradient(135deg, var(--pip-primary), var(--pip-secondary));
      overflow: hidden;
      box-shadow: 0 4px 12px -4px rgba(15, 23, 42, 0.25);
    }
    .pip-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .pip-meta {
      min-width: 0;
      flex: 1;
    }
    .pip-station {
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
    }
    .pip-track {
      margin-top: 2px;
      font-size: 12px;
      color: #475569;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.25;
    }
    body.dark .pip-track {
      color: #cbd5e1;
    }
    .pip-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .pip-btn-group {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .pip-btn {
      appearance: none;
      border: 1px solid rgba(30, 41, 59, 0.12);
      background: rgba(255, 255, 255, 0.85);
      color: #1e293b;
      border-radius: 9999px;
      min-height: 36px;
      padding: 0 11px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      transition: transform 0.12s ease, opacity 0.12s ease, background 0.12s ease;
    }
    body.dark .pip-btn {
      border-color: rgba(148, 163, 184, 0.22);
      background: rgba(30, 41, 59, 0.85);
      color: #f1f5f9;
    }
    .pip-btn:hover {
      opacity: 0.92;
    }
    .pip-btn:focus-visible {
      outline: 2px solid var(--pip-primary);
      outline-offset: 2px;
    }
    .pip-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .pip-btn-primary {
      background: var(--pip-primary);
      border-color: transparent;
      color: #ffffff;
      min-width: 78px;
    }
    .pip-btn-liked {
      border-color: rgba(244, 63, 94, 0.45);
      background: rgba(244, 63, 94, 0.14);
      color: #e11d48;
    }
    body.dark .pip-btn-liked {
      color: #fda4af;
    }
    @media (prefers-reduced-motion: reduce) {
      .pip-btn { transition: none; }
    }
  `;
}

export async function openDocumentPipMiniPlayer(options: {
  state: DocumentPipMiniPlayerState;
  callbacks: DocumentPipMiniPlayerCallbacks;
  hostWindow?: (Window & DocumentPipCapableWindow) | null;
}): Promise<OpenDocumentPipResult> {
  const host =
    options.hostWindow !== undefined
      ? options.hostWindow
      : typeof window !== 'undefined'
        ? (window as unknown as Window & DocumentPipCapableWindow)
        : null;

  const initialCopy = getDocumentPipCopy(options.state.locale);

  if (!isDocumentPipSupported(host)) {
    return {
      ok: false,
      reason: 'unsupported',
      message: initialCopy.unsupportedNotice,
    };
  }

  try {
    const pipWindow = await host!.documentPictureInPicture!.requestWindow({
      width: 368,
      height: 164,
    });

    const doc = pipWindow.document;
    doc.title = initialCopy.windowTitle;

    // Clear head/body safely
    while (doc.head.firstChild) doc.head.removeChild(doc.head.firstChild);
    while (doc.body.firstChild) doc.body.removeChild(doc.body.firstChild);

    const styleEl = doc.createElement('style');
    styleEl.textContent = buildDocumentPipStyles();
    doc.head.appendChild(styleEl);

    const card = doc.createElement('main');
    card.className = 'pip-card';
    card.setAttribute('aria-label', initialCopy.windowTitle);

    const topRow = doc.createElement('div');
    topRow.className = 'pip-top';

    const artWrap = doc.createElement('div');
    artWrap.className = 'pip-art';

    const artImg = doc.createElement('img');
    artImg.alt = '';
    artImg.style.display = 'none';
    const artInitial = doc.createElement('span');
    artWrap.appendChild(artImg);
    artWrap.appendChild(artInitial);

    const meta = doc.createElement('div');
    meta.className = 'pip-meta';

    const stationEl = doc.createElement('div');
    stationEl.className = 'pip-station';
    const trackEl = doc.createElement('div');
    trackEl.className = 'pip-track';
    meta.appendChild(stationEl);
    meta.appendChild(trackEl);

    topRow.appendChild(artWrap);
    topRow.appendChild(meta);

    const actions = doc.createElement('div');
    actions.className = 'pip-actions';

    const leftGroup = doc.createElement('div');
    leftGroup.className = 'pip-btn-group';

    const playBtn = doc.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'pip-btn pip-btn-primary';
    playBtn.setAttribute('data-pip-action', 'play-pause');

    const teleportBtn = doc.createElement('button');
    teleportBtn.type = 'button';
    teleportBtn.className = 'pip-btn';
    teleportBtn.setAttribute('data-pip-action', 'teleport');

    const likeBtn = doc.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'pip-btn';
    likeBtn.setAttribute('data-pip-action', 'like');

    leftGroup.appendChild(playBtn);
    leftGroup.appendChild(teleportBtn);
    leftGroup.appendChild(likeBtn);

    const returnBtn = doc.createElement('button');
    returnBtn.type = 'button';
    returnBtn.className = 'pip-btn';
    returnBtn.setAttribute('data-pip-action', 'return');

    actions.appendChild(leftGroup);
    actions.appendChild(returnBtn);

    card.appendChild(topRow);
    card.appendChild(actions);
    doc.body.appendChild(card);

    let closed = false;
    const handleClose = (): void => {
      if (closed) return;
      closed = true;
      options.callbacks.onClose();
    };

    playBtn.addEventListener('click', () => options.callbacks.onTogglePlayPause());
    teleportBtn.addEventListener('click', () => options.callbacks.onTeleport());
    likeBtn.addEventListener('click', () => options.callbacks.onToggleLike());
    returnBtn.addEventListener('click', () => {
      options.callbacks.onReturnToTab();
      try {
        host?.focus();
      } catch {
        // Ignore focus restrictions
      }
      try {
        pipWindow.close();
      } catch {
        // Ignore close errors
      }
      handleClose();
    });

    pipWindow.addEventListener('pagehide', handleClose, { once: true });

    const renderState = (next: DocumentPipMiniPlayerState): void => {
      if (closed) return;
      const copy = getDocumentPipCopy(next.locale);
      doc.title = `${next.stationName} · ${copy.windowTitle}`;
      doc.body.classList.toggle('dark', next.isDark);
      doc.documentElement.style.setProperty('--pip-primary', next.accentPrimary || '#3b6df6');
      doc.documentElement.style.setProperty('--pip-secondary', next.accentSecondary || '#8b5cf6');

      stationEl.textContent = next.stationName;
      trackEl.textContent = next.trackLine?.trim() || next.stationSubtitle || copy.liveReady;

      if (next.artworkUrl) {
        if (artImg.src !== next.artworkUrl) {
          artImg.src = next.artworkUrl;
        }
        artImg.style.display = 'block';
        artInitial.style.display = 'none';
      } else {
        artImg.style.display = 'none';
        artInitial.style.display = 'inline';
        artInitial.textContent = (next.stationName.trim()[0] || 'E').toUpperCase();
      }

      playBtn.textContent = next.isPlaying ? `❚❚ ${copy.pauseLabel}` : `▶ ${copy.playLabel}`;
      playBtn.setAttribute('aria-label', next.isPlaying ? copy.pauseLabel : copy.playLabel);

      teleportBtn.textContent = `✦ ${copy.teleportLabel}`;
      teleportBtn.setAttribute('aria-label', copy.teleportLabel);

      likeBtn.textContent = next.isLiked ? '♥' : '♡';
      likeBtn.disabled = !next.canLike;
      likeBtn.classList.toggle('pip-btn-liked', next.isLiked);
      likeBtn.setAttribute('aria-pressed', next.isLiked ? 'true' : 'false');
      likeBtn.setAttribute('aria-label', next.isLiked ? copy.likedLabel : copy.likeLabel);

      returnBtn.textContent = '↗';
      returnBtn.title = copy.returnToTabLabel;
      returnBtn.setAttribute('aria-label', copy.returnToTabLabel);
    };

    renderState(options.state);

    return {
      ok: true,
      session: {
        pipWindow,
        update: renderState,
        close: () => {
          try {
            pipWindow.close();
          } catch {
            // Ignore close errors
          }
          handleClose();
        },
      },
    };
  } catch {
    return {
      ok: false,
      reason: 'failed',
      message: initialCopy.failedNotice,
    };
  }
}
