import { BrowserWindow, type BrowserWindowConstructorOptions } from 'electron';
import type { IpcChannel } from '../../shared/ipc-channels';

export interface WindowsManagerOptions {
  preloadPath: string;
  rendererUrl?: string;
  rendererHtmlPath: string;
  shouldHideToTrayOnClose?: () => boolean;
}

const MINI_PLAYER_WIDTH = 380;
const MINI_PLAYER_HEIGHT = 136;

export class WindowsManager {
  private readonly options: WindowsManagerOptions;
  private mainWindow: BrowserWindow | null = null;
  private miniPlayerWindow: BrowserWindow | null = null;
  private isQuitting = false;

  constructor(options: WindowsManagerOptions) {
    this.options = options;
  }

  public setQuitting(quitting: boolean): void {
    this.isQuitting = quitting;
  }

  public getMainWindow(): BrowserWindow | null {
    if (this.mainWindow && this.mainWindow.isDestroyed()) {
      this.mainWindow = null;
    }
    return this.mainWindow;
  }

  public getMiniPlayerWindow(): BrowserWindow | null {
    if (this.miniPlayerWindow && this.miniPlayerWindow.isDestroyed()) {
      this.miniPlayerWindow = null;
    }
    return this.miniPlayerWindow;
  }

  public createMainWindow(): BrowserWindow {
    const existing = this.getMainWindow();
    if (existing) {
      this.showMainWindow();
      return existing;
    }

    const baseOptions: BrowserWindowConstructorOptions = {
      width: 1280,
      height: 820,
      minWidth: 960,
      minHeight: 640,
      show: false,
      title: 'EZ2Listen',
      titleBarStyle: 'hidden',
      ...(process.platform === 'win32'
        ? {
            titleBarOverlay: {
              color: '#00000000',
              symbolColor: '#e2e8f0',
              height: 36,
            },
          }
        : {}),
      webPreferences: {
        preload: this.options.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    };

    const win = this.createWindowWithSafeMica(baseOptions);
    this.mainWindow = win;

    win.once('ready-to-show', () => {
      if (!win.isDestroyed()) {
        win.show();
      }
    });

    win.on('close', (event) => {
      if (this.isQuitting) {
        return;
      }
      const hideToTray = this.options.shouldHideToTrayOnClose?.() ?? false;
      if (hideToTray) {
        event.preventDefault();
        win.hide();
      }
    });

    win.on('closed', () => {
      this.mainWindow = null;
    });

    this.loadRenderer(win, false);
    return win;
  }

  public openMiniPlayer(): BrowserWindow {
    const existing = this.getMiniPlayerWindow();
    if (existing) {
      if (existing.isMinimized()) {
        existing.restore();
      }
      existing.show();
      existing.focus();
      return existing;
    }

    const miniOptions: BrowserWindowConstructorOptions = {
      width: MINI_PLAYER_WIDTH,
      height: MINI_PLAYER_HEIGHT,
      alwaysOnTop: true,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      frame: false,
      show: false,
      title: 'EZ2Listen Mini-Player',
      webPreferences: {
        preload: this.options.preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    };

    const mini = this.createWindowWithSafeMica(miniOptions);
    this.miniPlayerWindow = mini;

    mini.once('ready-to-show', () => {
      if (!mini.isDestroyed()) {
        mini.show();
      }
    });

    mini.on('closed', () => {
      this.miniPlayerWindow = null;
    });

    this.loadRenderer(mini, true);
    return mini;
  }

  public closeMiniPlayer(): void {
    const mini = this.getMiniPlayerWindow();
    if (mini) {
      mini.close();
      this.miniPlayerWindow = null;
    }
  }

  public toggleFullscreen(): void {
    const win = this.getMainWindow();
    if (!win) {
      return;
    }
    win.setFullScreen(!win.isFullScreen());
  }

  public minimize(): void {
    const win = this.getMainWindow();
    if (!win) {
      return;
    }
    win.minimize();
  }

  public maximize(): void {
    const win = this.getMainWindow();
    if (!win) {
      return;
    }
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  }

  public closeOrHideToTray(closeToTray: boolean): void {
    const win = this.getMainWindow();
    if (!win) {
      return;
    }
    if (closeToTray && !this.isQuitting) {
      win.hide();
      return;
    }
    this.isQuitting = true;
    win.close();
  }

  public showMainWindow(): void {
    const win = this.getMainWindow();
    if (!win) {
      this.createMainWindow();
      return;
    }
    if (win.isMinimized()) {
      win.restore();
    }
    win.show();
    win.focus();
  }

  public toggleMainWindowVisibility(): void {
    const win = this.getMainWindow();
    if (!win) {
      this.createMainWindow();
      return;
    }
    if (win.isVisible() && !win.isMinimized()) {
      win.hide();
    } else {
      this.showMainWindow();
    }
  }

  public broadcast(channel: IpcChannel | string, payload: unknown): void {
    const targets = [this.getMainWindow(), this.getMiniPlayerWindow()];
    for (const win of targets) {
      if (win && !win.isDestroyed()) {
        win.webContents.send(channel, payload);
      }
    }
  }

  public dispose(): void {
    this.isQuitting = true;
    const mini = this.getMiniPlayerWindow();
    if (mini) {
      mini.destroy();
      this.miniPlayerWindow = null;
    }
    const main = this.getMainWindow();
    if (main) {
      main.destroy();
      this.mainWindow = null;
    }
  }

  private createWindowWithSafeMica(baseOptions: BrowserWindowConstructorOptions): BrowserWindow {
    if (process.platform === 'win32') {
      try {
        return new BrowserWindow({
          ...baseOptions,
          backgroundMaterial: 'mica',
        });
      } catch {
        // Fallback safely on non-Mica / test environments
      }
    }
    return new BrowserWindow(baseOptions);
  }

  private loadRenderer(win: BrowserWindow, isMini: boolean): void {
    if (this.options.rendererUrl) {
      const targetUrl = new URL(this.options.rendererUrl);
      if (isMini) {
        targetUrl.searchParams.set('mode', 'mini');
      }
      void win.loadURL(targetUrl.toString());
      return;
    }

    if (isMini) {
      void win.loadFile(this.options.rendererHtmlPath, { query: { mode: 'mini' } });
    } else {
      void win.loadFile(this.options.rendererHtmlPath);
    }
  }
}
