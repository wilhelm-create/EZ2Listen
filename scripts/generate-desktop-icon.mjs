import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, '..');
const buildDir = resolve(repoRoot, 'apps/desktop/build');

const SIZE = 256;

// Precompute CRC32 table for PNG chunks
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function wrapPngAsIco(pngBuffer) {
  let width = 256;
  let height = 256;
  if (pngBuffer.length >= 24 && pngBuffer.subarray(12, 16).toString('ascii') === 'IHDR') {
    width = pngBuffer.readUInt32BE(16);
    height = pngBuffer.readUInt32BE(20);
  }

  // ICONDIR (6 bytes)
  const iconDir = Buffer.alloc(6);
  iconDir.writeUInt16LE(0, 0); // reserved
  iconDir.writeUInt16LE(1, 2); // type = 1 (ICO)
  iconDir.writeUInt16LE(1, 4); // image count = 1

  // ICONDIRENTRY (16 bytes)
  const entry = Buffer.alloc(16);
  entry[0] = width >= 256 ? 0 : width; // width = 0 means 256px
  entry[1] = height >= 256 ? 0 : height; // height = 0 means 256px
  entry[2] = 0; // color palette count
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8); // bytes in resource
  entry.writeUInt32LE(22, 12); // offset (6 + 16)

  return Buffer.concat([iconDir, entry, pngBuffer]);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

function sdCapsule(px, py, ax, ay, bx, by, r) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp01((pax * bax + pay * bay) / (bax * bax + bay * bay));
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}

function blendPixel(buf, idx, r, g, b, a) {
  const alpha = clamp01(a);
  if (alpha <= 0) return;
  const inv = 1 - alpha;
  const dstA = buf[idx + 3] / 255;
  const outA = alpha + dstA * inv;
  if (outA <= 0) return;
  buf[idx] = Math.round((r * alpha + buf[idx] * dstA * inv) / outA);
  buf[idx + 1] = Math.round((g * alpha + buf[idx + 1] * dstA * inv) / outA);
  buf[idx + 2] = Math.round((b * alpha + buf[idx + 2] * dstA * inv) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function renderIconPixels() {
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  // Stylized 5-bar radio equalizer waveform (centered)
  const bars = [
    { x: -56, halfH: 22, r: 9, topColor: [96, 165, 250], botColor: [59, 130, 246] },
    { x: -28, halfH: 46, r: 9, topColor: [147, 197, 253], botColor: [59, 130, 246] },
    { x: 0, halfH: 64, r: 10, topColor: [191, 219, 254], botColor: [59, 130, 246] },
    { x: 28, halfH: 42, r: 9, topColor: [147, 197, 253], botColor: [59, 130, 246] },
    { x: 56, halfH: 26, r: 9, topColor: [96, 165, 250], botColor: [59, 130, 246] },
  ];

  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const px = x + 0.5 - cx;
      const py = y + 0.5 - cy;
      const idx = (y * SIZE + x) * 4;

      // Outer rounded-square tile (Windows 11 app icon silhouette)
      const tileDist = sdRoundedBox(px, py, 114, 114, 46);
      const tileMask = 1 - smoothstep(-1.0, 1.0, tileDist);
      if (tileMask <= 0) continue;

      // Deep navy base (#090D16) with subtle radial cobalt aura (#1E3A8A / #3B82F6)
      const distCenter = Math.hypot(px, py + 12);
      const glow = Math.exp(-(distCenter * distCenter) / (2 * 78 * 78));
      const bgR = Math.round(9 + glow * 20);
      const bgG = Math.round(13 + glow * 34);
      const bgB = Math.round(22 + glow * 68);
      blendPixel(rgba, idx, bgR, bgG, bgB, tileMask);

      // Subtle inner glass rim highlight (#3B82F6 / #60A5FA)
      const rimDist = Math.abs(tileDist + 3.5);
      const rimAlpha = (1 - smoothstep(0.5, 2.2, rimDist)) * 0.45 * tileMask;
      if (rimAlpha > 0) {
        blendPixel(rgba, idx, 96, 165, 250, rimAlpha);
      }

      // Faint concentric radio signal ring behind the waveform
      const ringDist = Math.abs(Math.hypot(px, py) - 86);
      const ringAlpha = (1 - smoothstep(0.8, 2.4, ringDist)) * 0.22 * tileMask;
      if (ringAlpha > 0) {
        blendPixel(rgba, idx, 96, 165, 250, ringAlpha);
      }

      // Render waveform bars with soft blue outer halo
      for (const bar of bars) {
        const d = sdCapsule(px, py, bar.x, -bar.halfH, bar.x, bar.halfH, bar.r);
        if (d < 14) {
          // Soft blue glow
          const barGlow = Math.exp(-Math.max(d, 0) * 0.25) * 0.16 * tileMask;
          if (barGlow > 0.005) {
            blendPixel(rgba, idx, 59, 130, 246, barGlow);
          }
          // Crisp anti-aliased bar fill with vertical gradient
          const fillAlpha = (1 - smoothstep(-0.8, 0.8, d)) * tileMask;
          if (fillAlpha > 0) {
            const t = clamp01((py + bar.halfH + bar.r) / (2 * (bar.halfH + bar.r)));
            const r = Math.round(bar.topColor[0] * (1 - t) + bar.botColor[0] * t);
            const g = Math.round(bar.topColor[1] * (1 - t) + bar.botColor[1] * t);
            const b = Math.round(bar.topColor[2] * (1 - t) + bar.botColor[2] * t);
            blendPixel(rgba, idx, r, g, b, fillAlpha);
          }
        }
      }
    }
  }

  return rgba;
}

const isMain =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]).toLowerCase() === __filename.toLowerCase();

if (isMain) {
  mkdirSync(buildDir, { recursive: true });
  const rgba = renderIconPixels();
  const pngBuffer = encodePngRgba(SIZE, SIZE, rgba);
  const icoBuffer = wrapPngAsIco(pngBuffer);

  const pngPath = resolve(buildDir, 'icon.png');
  const icoPath = resolve(buildDir, 'icon.ico');
  writeFileSync(pngPath, pngBuffer);
  writeFileSync(icoPath, icoBuffer);

  console.log(`Generated ${pngPath} (${pngBuffer.length} bytes)`);
  console.log(`Generated ${icoPath} (${icoBuffer.length} bytes)`);
}
