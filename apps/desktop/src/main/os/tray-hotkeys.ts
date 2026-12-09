import { Menu, Notification, Tray, globalShortcut, nativeImage } from 'electron';
import type { GlobalActionEvent } from '../../shared/ipc-channels';

export interface HotkeyAccelerators {
  like: string;
  playPause: string;
  nextFav: string;
}

export interface TrayHotkeysOptions {
  onToggleShowHide: () => void;
  onOpenMiniPlayer: () => void;
  onQuit: () => void;
  onGlobalAction: (action: GlobalActionEvent) => void;
  getCurrentTrackSummary?: () => string | null;
  accelerators?: Partial<HotkeyAccelerators>;
}

const DEFAULT_ACCELERATORS: HotkeyAccelerators = {
  like: 'CommandOrControl+Alt+L',
  playPause: 'MediaPlayPause',
  nextFav: 'CommandOrControl+Alt+Right',
};

// Embedded 16x16 solid blue PNG icon so Tray never fails with a missing asset path
const EMBEDDED_TRAY_ICON_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAIElEQVR42mP8z8Dwn4EIwDiqYdQA5gYGBsZRDaMGDDoAAJ2dAxG4L0M2AAAAAElFTkSuQmCC';

export class TrayHotkeys {
  private readonly options: TrayHotkeysOptions;
  private tray: Tray | null = null;
  private registeredAccelerators: string[] = [];
  private accelerators: HotkeyAccelerators;

  constructor(options: TrayHotkeysOptions) {
    this.options = options;
    this.accelerators = {
      like: options.accelerators?.like ?? DEFAULT_ACCELERATORS.like,
      playPause: options.accelerators?.playPause ?? DEFAULT_ACCELERATORS.playPause,
      nextFav: options.accelerators?.nextFav ?? DEFAULT_ACCELERATORS.nextFav,
    };
  }

  public init(): void {
    this.createTray();
    this.registerHotkeys(this.accelerators);
  }

  public updateHotkeys(accelerators: Partial<HotkeyAccelerators>): void {
    this.accelerators = {
      like: accelerators.like ?? this.accelerators.like,
      playPause: accelerators.playPause ?? this.accelerators.playPause,
      nextFav: accelerators.nextFav ?? this.accelerators.nextFav,
    };
    this.unregisterHotkeys();
    this.registerHotkeys(this.accelerators);
  }

  public showLikeNotification(trackSummary?: string | null): void {
    try {
      if (typeof Notification.isSupported === 'function' && !Notification.isSupported()) {
        return;
      }
      const body =
        trackSummary && trackSummary.trim().length > 0
          ? trackSummary.trim()
          : 'Current track saved to Liked Songs.';
      const notification = new Notification({
        title: 'EZ2Listen — Liked Song',
        body,
      });
      notification.show();
    } catch {
      // Non-fatal in headless/test environments
    }
  }

  public dispose(): void {
    this.unregisterHotkeys();
    if (this.tray && !this.tray.isDestroyed()) {
      this.tray.destroy();
    }
    this.tray = null;
  }

  private createTray(): void {
    if (this.tray && !this.tray.isDestroyed()) {
      return;
    }

    const icon = nativeImage.createFromDataURL(EMBEDDED_TRAY_ICON_DATA_URL);
    const tray = new Tray(icon);
    tray.setToolTip('EZ2Listen');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show / Hide',
        click: () => this.options.onToggleShowHide(),
      },
      {
        label: 'Play / Pause',
        click: () => this.options.onGlobalAction({ type: 'toggle-play-pause' }),
      },
      {
        label: 'Like Current Track',
        click: () => this.triggerLikeAction(),
      },
      {
        label: 'Mini-Player',
        click: () => this.options.onOpenMiniPlayer(),
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => this.options.onQuit(),
      },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => {
      this.options.onToggleShowHide();
    });

    this.tray = tray;
  }

  private registerHotkeys(accelerators: HotkeyAccelerators): void {
    this.tryRegisterShortcut(accelerators.like, () => {
      this.triggerLikeAction();
    });

    this.tryRegisterShortcut(accelerators.playPause, () => {
      this.options.onGlobalAction({ type: 'toggle-play-pause' });
    });

    this.tryRegisterShortcut(accelerators.nextFav, () => {
      this.options.onGlobalAction({ type: 'next-favorite-station' });
    });
  }

  private tryRegisterShortcut(accelerator: string, handler: () => void): void {
    const trimmed = accelerator.trim();
    if (!trimmed) {
      return;
    }
    try {
      const ok = globalShortcut.register(trimmed, handler);
      if (ok) {
        this.registeredAccelerators.push(trimmed);
      }
    } catch {
      // Ignore invalid or OS-reserved accelerators
    }
  }

  private unregisterHotkeys(): void {
    for (const accelerator of this.registeredAccelerators) {
      try {
        globalShortcut.unregister(accelerator);
      } catch {
        // Ignore cleanup errors
      }
    }
    this.registeredAccelerators = [];
  }

  private triggerLikeAction(): void {
    this.options.onGlobalAction({ type: 'like-current-track' });
    const summary = this.options.getCurrentTrackSummary?.() ?? null;
    this.showLikeNotification(summary);
  }
}
