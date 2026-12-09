import type { NowPlayingTrack, Station } from '@ez2listen/core';

export interface MediaSessionHandlers {
  onPlay?: () => void;
  onPause?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onStop?: () => void;
}

function getMediaSession(): MediaSession | null {
  if (typeof navigator === 'undefined') return null;
  if (!('mediaSession' in navigator) || !navigator.mediaSession) return null;
  return navigator.mediaSession;
}

/**
 * Updates Windows 11 System Media Transport Controls (SMTC) metadata
 * shown on the lock screen, flyout volume HUD, and taskbar preview.
 */
export function updateMediaSessionMetadata(
  track: NowPlayingTrack | null,
  station: Station | null
): boolean {
  const session = getMediaSession();
  if (!session) return false;

  const title = track?.title || station?.name || 'EZ2Listen';
  const artist = track?.artist || station?.brandName || 'Zero-Ad Radio & Soundscapes';
  const album = track?.album || station?.name || 'EZ2Listen Desktop';
  const artworkUrl = track?.artworkUrl || station?.artworkUrl;

  const artwork: MediaImage[] = artworkUrl
    ? [
        { src: artworkUrl, sizes: '256x256', type: 'image/jpeg' },
        { src: artworkUrl, sizes: '512x512', type: 'image/jpeg' },
      ]
    : [];

  if (typeof MediaMetadata !== 'undefined') {
    session.metadata = new MediaMetadata({
      title,
      artist,
      album,
      artwork,
    });
  } else {
    // Fallback for test environments where MediaMetadata constructor is not polyfilled
    const fallbackMetadata = {
      title,
      artist,
      album,
      artwork,
    } as MediaMetadata;
    session.metadata = fallbackMetadata;
  }

  return true;
}

export function setMediaSessionPlaybackState(
  state: 'none' | 'paused' | 'playing'
): void {
  const session = getMediaSession();
  if (!session) return;
  try {
    session.playbackState = state;
  } catch {
    // Ignore in environments with read-only playbackState
  }
}

export function registerMediaSessionHandlers(
  handlers: MediaSessionHandlers
): () => void {
  const session = getMediaSession();
  if (!session) {
    return () => {};
  }

  const actions: Array<[MediaSessionAction, MediaSessionActionHandler | null]> = [
    ['play', handlers.onPlay ? () => handlers.onPlay?.() : null],
    ['pause', handlers.onPause ? () => handlers.onPause?.() : null],
    ['nexttrack', handlers.onNext ? () => handlers.onNext?.() : null],
    ['previoustrack', handlers.onPrev ? () => handlers.onPrev?.() : null],
    ['stop', handlers.onStop ? () => handlers.onStop?.() : null],
  ];

  for (const [action, handler] of actions) {
    try {
      session.setActionHandler(action, handler);
    } catch {
      // Action may not be supported on all platforms
    }
  }

  return () => {
    for (const [action] of actions) {
      try {
        session.setActionHandler(action, null);
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}
