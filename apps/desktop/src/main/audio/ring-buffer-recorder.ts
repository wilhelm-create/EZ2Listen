import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import type { RecordingResult } from '@ez2listen/core';

export interface RingBufferRecorderOptions {
  maxDurationSeconds?: number;
  maxBytes?: number;
  preRollSeconds?: number;
}

interface TimestampedChunk {
  timestampMs: number;
  data: Buffer;
}

interface ActiveRecording {
  filePath: string;
  stationName: string;
  startedAtIso: string;
  startedAtMs: number;
  preRollDurationSeconds: number;
  bytesWritten: number;
  stream: fs.WriteStream;
}

const DEFAULT_MAX_DURATION_SECONDS = 300; // 5 minutes DVR
const DEFAULT_MAX_BYTES = 64 * 1024 * 1024; // 64 MB cap
const DEFAULT_PRE_ROLL_SECONDS = 30; // 30s live clip pre-roll

export function getDefaultRecordingsDir(): string {
  return path.join(os.homedir(), 'Music', 'EZ2Listen Recordings');
}

export function sanitizeRecordingFilename(stationName: string): string {
  const cleaned = stationName
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 64);

  return cleaned.length > 0 ? cleaned.replace(/\s+/g, '_') : 'EZ2Listen_Clip';
}

function formatTimestampForFilename(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_` +
    `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
  );
}

/**
 * In-memory timestamped audio ring buffer (default 5 min DVR / 64 MB cap)
 * with instant Live Clip Recording including a 30-second pre-roll flushed to disk.
 */
export class RingBufferRecorder {
  private readonly maxDurationMs: number;
  private readonly maxBytes: number;
  private readonly preRollSeconds: number;

  private chunks: TimestampedChunk[] = [];
  private totalBytes = 0;
  private activeRecording: ActiveRecording | null = null;

  constructor(options: RingBufferRecorderOptions = {}) {
    const maxDurationSeconds = options.maxDurationSeconds ?? DEFAULT_MAX_DURATION_SECONDS;
    this.maxDurationMs = Math.max(1, maxDurationSeconds) * 1000;
    this.maxBytes = Math.max(1024, options.maxBytes ?? DEFAULT_MAX_BYTES);
    this.preRollSeconds = Math.max(0, options.preRollSeconds ?? DEFAULT_PRE_ROLL_SECONDS);
  }

  public pushChunk(chunk: Buffer, timestampMs: number = Date.now()): void {
    if (chunk.length === 0) {
      return;
    }

    const copy = Buffer.from(chunk);
    this.chunks.push({ timestampMs, data: copy });
    this.totalBytes += copy.length;

    this.evictOldEntries(timestampMs);

    if (this.activeRecording && !this.activeRecording.stream.destroyed) {
      this.activeRecording.stream.write(copy);
      this.activeRecording.bytesWritten += copy.length;
    }
  }

  public getBufferedSeconds(): number {
    if (this.chunks.length === 0) {
      return 0;
    }
    const first = this.chunks[0];
    const last = this.chunks[this.chunks.length - 1];
    if (!first || !last) {
      return 0;
    }
    const spanSeconds = Math.max(0, (last.timestampMs - first.timestampMs) / 1000);
    return Math.min(this.maxDurationMs / 1000, Math.round(spanSeconds * 10) / 10);
  }

  public getTotalBytes(): number {
    return this.totalBytes;
  }

  public getChunkCount(): number {
    return this.chunks.length;
  }

  public getDvrSlice(secondsAgo: number, referenceNowMs?: number): Buffer[] {
    if (this.chunks.length === 0) {
      return [];
    }
    const clampedSeconds = Math.max(0, secondsAgo);
    const latestTs = this.chunks[this.chunks.length - 1]?.timestampMs ?? Date.now();
    const refMs = referenceNowMs ?? latestTs;
    const cutoffMs = refMs - clampedSeconds * 1000;

    const result: Buffer[] = [];
    for (const entry of this.chunks) {
      if (entry.timestampMs >= cutoffMs) {
        result.push(entry.data);
      }
    }
    return result;
  }

  public isRecording(): boolean {
    return this.activeRecording !== null;
  }

  public startRecording(
    stationName: string,
    recordingsDir?: string,
    fileExtension = 'mp3',
  ): { started: boolean; filePath: string } {
    if (this.activeRecording) {
      return {
        started: false,
        filePath: this.activeRecording.filePath,
      };
    }

    const targetDir = recordingsDir ?? getDefaultRecordingsDir();
    fs.mkdirSync(targetDir, { recursive: true });

    const now = new Date();
    const safeName = sanitizeRecordingFilename(stationName);
    const cleanExt = fileExtension.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'mp3';
    const fileName = `${safeName}_${formatTimestampForFilename(now)}.${cleanExt}`;
    const filePath = path.join(targetDir, fileName);

    const stream = fs.createWriteStream(filePath);
    const preRollChunks = this.getDvrSlice(this.preRollSeconds);
    let bytesWritten = 0;

    for (const preChunk of preRollChunks) {
      stream.write(preChunk);
      bytesWritten += preChunk.length;
    }

    // Compute pre-roll span covered by flushed chunks
    let preRollDurationSeconds = 0;
    if (preRollChunks.length >= 2) {
      const latestTs = this.chunks[this.chunks.length - 1]?.timestampMs ?? now.getTime();
      const cutoffMs = latestTs - this.preRollSeconds * 1000;
      const firstPre = this.chunks.find((entry) => entry.timestampMs >= cutoffMs);
      if (firstPre) {
        preRollDurationSeconds = Math.max(0, (latestTs - firstPre.timestampMs) / 1000);
      }
    }

    this.activeRecording = {
      filePath,
      stationName,
      startedAtIso: now.toISOString(),
      startedAtMs: now.getTime(),
      preRollDurationSeconds,
      bytesWritten,
      stream,
    };

    return {
      started: true,
      filePath,
    };
  }

  public async stopRecording(): Promise<RecordingResult | null> {
    const active = this.activeRecording;
    if (!active) {
      return null;
    }

    this.activeRecording = null;

    await new Promise<void>((resolve, reject) => {
      active.stream.once('finish', () => resolve());
      active.stream.once('error', (err) => reject(err));
      active.stream.end();
    });

    const elapsedSeconds = Math.max(0, (Date.now() - active.startedAtMs) / 1000);
    const totalDurationSeconds =
      Math.round((active.preRollDurationSeconds + elapsedSeconds) * 10) / 10;

    return {
      filePath: active.filePath,
      durationSeconds: totalDurationSeconds,
      bytesWritten: active.bytesWritten,
      stationName: active.stationName,
      startedAtIso: active.startedAtIso,
    };
  }

  public clear(): void {
    this.chunks = [];
    this.totalBytes = 0;
  }

  private evictOldEntries(nowMs: number): void {
    const cutoffMs = nowMs - this.maxDurationMs;

    while (this.chunks.length > 0) {
      const oldest = this.chunks[0];
      if (!oldest) {
        break;
      }
      const tooOld = oldest.timestampMs < cutoffMs;
      const tooBig = this.totalBytes > this.maxBytes && this.chunks.length > 1;
      if (!tooOld && !tooBig) {
        break;
      }
      this.chunks.shift();
      this.totalBytes -= oldest.data.length;
    }
  }
}
