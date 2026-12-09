export interface SleepCrossfadeCallbacks {
  onTick?: (remainingSeconds: number) => void;
  onGainRamp?: (gainMultiplier: number) => void;
  onComplete?: () => void;
}

export interface SleepTimerSnapshot {
  active: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  fadeSeconds: number;
  isFading: boolean;
}

/**
 * Manages the sleep timer countdown and smooth gain ramp-down
 * before pausing playback.
 */
export class SleepCrossfadeController {
  private totalSeconds = 0;
  private remainingSeconds = 0;
  private fadeSeconds = 15;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private callbacks: SleepCrossfadeCallbacks;

  constructor(callbacks: SleepCrossfadeCallbacks = {}) {
    this.callbacks = callbacks;
  }

  setCallbacks(callbacks: SleepCrossfadeCallbacks): void {
    this.callbacks = callbacks;
  }

  start(minutes: number, fadeSeconds = 15): void {
    this.cancel();
    if (minutes <= 0 || !Number.isFinite(minutes)) {
      return;
    }

    this.totalSeconds = Math.max(1, Math.round(minutes * 60));
    this.remainingSeconds = this.totalSeconds;
    this.fadeSeconds = Math.max(1, Math.min(fadeSeconds, this.totalSeconds));

    this.callbacks.onTick?.(this.remainingSeconds);
    this.callbacks.onGainRamp?.(1);

    this.intervalId = setInterval(() => {
      this.step();
    }, 1000);
  }

  /**
   * Advances the timer by 1 second. Exposed internally via interval.
   */
  private step(): void {
    if (this.remainingSeconds <= 0) {
      this.finish();
      return;
    }

    this.remainingSeconds = Math.max(0, this.remainingSeconds - 1);
    this.callbacks.onTick?.(this.remainingSeconds);

    if (this.remainingSeconds <= this.fadeSeconds) {
      const ratio = this.remainingSeconds / this.fadeSeconds;
      // Smooth cosine-eased fade curve
      const gain = Math.max(0, Math.min(1, 0.5 - 0.5 * Math.cos(Math.PI * ratio)));
      this.callbacks.onGainRamp?.(gain);
    }

    if (this.remainingSeconds <= 0) {
      this.finish();
    }
  }

  private finish(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.callbacks.onGainRamp?.(0);
    this.callbacks.onComplete?.();
    this.totalSeconds = 0;
    this.remainingSeconds = 0;
  }

  cancel(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.totalSeconds > 0) {
      this.totalSeconds = 0;
      this.remainingSeconds = 0;
      this.callbacks.onGainRamp?.(1);
      this.callbacks.onTick?.(0);
    }
  }

  getSnapshot(): SleepTimerSnapshot {
    const active = this.intervalId !== null && this.remainingSeconds > 0;
    return {
      active,
      totalSeconds: this.totalSeconds,
      remainingSeconds: this.remainingSeconds,
      fadeSeconds: this.fadeSeconds,
      isFading: active && this.remainingSeconds <= this.fadeSeconds,
    };
  }
}
