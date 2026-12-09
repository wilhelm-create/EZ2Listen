import { Transform, type TransformCallback } from 'node:stream';

export interface IcyMetadataBlock {
  streamTitle?: string;
  streamUrl?: string;
}

export interface IcyMetadataEvent {
  rawTitle: string;
  streamUrl?: string;
}

export interface IcyDemuxerOptions {
  metaint: number;
}

type DemuxState = 'audio' | 'meta_length' | 'meta_body';

/**
 * Parses an ICY metadata block such as:
 *   StreamTitle='Guns N' Roses - Sweet Child O' Mine';StreamUrl='https://...';\0\0
 */
export function parseIcyMetadataBlock(raw: string): IcyMetadataBlock {
  const cleaned = raw.replace(/\0+$/g, '').trim();
  if (!cleaned) {
    return {};
  }

  const result: IcyMetadataBlock = {};

  const titleMatch = /StreamTitle='([\s\S]*?)';(?:\s*[A-Za-z0-9_]+=|$)/i.exec(cleaned)
    ?? /StreamTitle='([\s\S]*?)'(?:;|$)/i.exec(cleaned);
  if (titleMatch && titleMatch[1] !== undefined) {
    const title = titleMatch[1].trim();
    if (title.length > 0) {
      result.streamTitle = title;
    }
  }

  const urlMatch = /StreamUrl='([\s\S]*?)';(?:\s*[A-Za-z0-9_]+=|$)/i.exec(cleaned)
    ?? /StreamUrl='([\s\S]*?)'(?:;|$)/i.exec(cleaned);
  if (urlMatch && urlMatch[1] !== undefined) {
    const url = urlMatch[1].trim();
    if (url.length > 0) {
      result.streamUrl = url;
    }
  }

  return result;
}

/**
 * Byte-accurate ICY/Shoutcast stream demuxer.
 * Strips interleaved metadata blocks every `metaint` audio bytes, emits `'metadata'`
 * with `{ rawTitle, streamUrl }`, and pushes strictly pure audio bytes downstream.
 */
export class IcyDemuxer extends Transform {
  private readonly metaint: number;
  private state: DemuxState = 'audio';
  private remainingAudio: number;
  private remainingMeta = 0;
  private metaBuffer: Buffer = Buffer.alloc(0);
  private metaOffset = 0;

  constructor(options: IcyDemuxerOptions) {
    super();
    if (!Number.isInteger(options.metaint) || options.metaint < 0) {
      throw new RangeError(`IcyDemuxer metaint must be a non-negative integer, got ${String(options.metaint)}`);
    }
    this.metaint = options.metaint;
    this.remainingAudio = options.metaint;
  }

  public getMetaint(): number {
    return this.metaint;
  }

  override _transform(
    chunk: Buffer | Uint8Array | string,
    encoding: BufferEncoding,
    callback: TransformCallback,
  ): void {
    const buf = Buffer.isBuffer(chunk)
      ? chunk
      : typeof chunk === 'string'
        ? Buffer.from(chunk, encoding)
        : Buffer.from(chunk);

    if (buf.length === 0) {
      callback();
      return;
    }

    if (this.metaint === 0) {
      this.push(buf);
      callback();
      return;
    }

    const audioSlices: Buffer[] = [];
    let offset = 0;

    while (offset < buf.length) {
      if (this.state === 'audio') {
        const available = buf.length - offset;
        const toTake = Math.min(this.remainingAudio, available);
        if (toTake > 0) {
          // Copy slice into independent buffer segment to keep downstream ownership clean
          audioSlices.push(Buffer.from(buf.subarray(offset, offset + toTake)));
          offset += toTake;
          this.remainingAudio -= toTake;
        }
        if (this.remainingAudio === 0) {
          this.state = 'meta_length';
        }
      } else if (this.state === 'meta_length') {
        const lengthByte = buf[offset] ?? 0;
        offset += 1;
        const metaLength = lengthByte * 16;

        if (metaLength === 0) {
          this.remainingAudio = this.metaint;
          this.state = 'audio';
        } else {
          this.metaBuffer = Buffer.allocUnsafe(metaLength);
          this.metaOffset = 0;
          this.remainingMeta = metaLength;
          this.state = 'meta_body';
        }
      } else {
        const available = buf.length - offset;
        const toTake = Math.min(this.remainingMeta, available);
        if (toTake > 0) {
          buf.copy(this.metaBuffer, this.metaOffset, offset, offset + toTake);
          this.metaOffset += toTake;
          this.remainingMeta -= toTake;
          offset += toTake;
        }
        if (this.remainingMeta === 0) {
          const rawBlock = this.metaBuffer.toString('utf8');
          const parsed = parseIcyMetadataBlock(rawBlock);
          if (parsed.streamTitle) {
            const eventPayload: IcyMetadataEvent = {
              rawTitle: parsed.streamTitle,
              ...(parsed.streamUrl ? { streamUrl: parsed.streamUrl } : {}),
            };
            this.emit('metadata', eventPayload);
          }
          this.metaBuffer = Buffer.alloc(0);
          this.metaOffset = 0;
          this.remainingAudio = this.metaint;
          this.state = 'audio';
        }
      }
    }

    if (audioSlices.length === 1 && audioSlices[0]) {
      this.push(audioSlices[0]);
    } else if (audioSlices.length > 1) {
      this.push(Buffer.concat(audioSlices));
    }

    callback();
  }
}
