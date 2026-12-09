import React from 'react';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { BrandLogo } from '../src/components/BrandLogo';

const REPO_ROOT = resolve(__dirname, '../../..');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const ICO_HEADER = Buffer.from([0x00, 0x00, 0x01, 0x00, 0x01, 0x00]);
const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;
const GREEN_TOKEN_REGEX = /\b(?:green|emerald|lime|teal|mint)\b/i;

function readPngIhdr(relativePath: string) {
  const fullPath = resolve(REPO_ROOT, relativePath);
  expect(existsSync(fullPath), `Missing PNG file: ${relativePath}`).toBe(true);
  const buf = readFileSync(fullPath);
  return {
    hasValidSignature: buf.subarray(0, 8).equals(PNG_SIGNATURE),
    chunkType: buf.toString('ascii', 12, 16),
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf[24],
    colorType: buf[25],
  };
}

afterEach(() => {
  cleanup();
});

describe('EZ2Listen Diaphanous Acoustic Glass branding system', () => {
  it('renders <BrandLogo showWordmark /> with EZ2Listen wordmark, aria-hidden SVG, and zero green classes', () => {
    const { container } = render(React.createElement(BrandLogo, { showWordmark: true }));

    expect(container.textContent).toBe('EZ2Listen');
    const svg = container.querySelector('svg[aria-hidden="true"]');
    expect(svg).not.toBeNull();
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
  });

  it('renders <BrandLogo showWordmark={false} /> without wordmark text while keeping the refractive icon tile', () => {
    const { container } = render(React.createElement(BrandLogo, { showWordmark: false }));

    expect(container.textContent).toBe('');
    expect(container.textContent).not.toContain('EZ2Listen');
    const tile = container.querySelector('span > span');
    expect(tile).not.toBeNull();
    expect(tile?.className).toContain('bg-gradient-to-br');
    expect(tile?.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
  });

  it('ships valid vector SVG brand files with zero green/emerald/lime/teal/mint tokens and dual-theme icon.svg', () => {
    const svgPaths = [
      'apps/web/public/brand/logo-mark-light.svg',
      'apps/web/public/brand/logo-mark-dark.svg',
      'apps/web/public/brand/logo-lockup-light.svg',
      'apps/web/public/brand/logo-lockup-dark.svg',
      'apps/web/public/icons/icon.svg',
    ] as const;

    const parser = new DOMParser();

    for (const relPath of svgPaths) {
      const fullPath = resolve(REPO_ROOT, relPath);
      expect(existsSync(fullPath), `Missing SVG file: ${relPath}`).toBe(true);

      const raw = readFileSync(fullPath, 'utf8').trim();
      expect(raw.startsWith('<svg'), `${relPath} must start with <svg`).toBe(true);
      expect(raw.endsWith('</svg>'), `${relPath} must end with </svg>`).toBe(true);

      const doc = parser.parseFromString(raw, 'image/svg+xml');
      expect(doc.documentElement.tagName.toLowerCase()).toBe('svg');
      expect(doc.querySelector('parsererror')).toBeNull();

      expect(raw).not.toMatch(GREEN_CLASS_REGEX);
      expect(raw).not.toMatch(GREEN_TOKEN_REGEX);
    }

    const iconSvg = readFileSync(resolve(REPO_ROOT, 'apps/web/public/icons/icon.svg'), 'utf8');
    expect(iconSvg).toContain('@media (prefers-color-scheme: dark)');
    expect(iconSvg).toContain('@media (prefers-color-scheme: light)');
  });

  it('ships valid Nano Banana 3 master PNGs and dual-theme marketing PNGs with exact IHDR dimensions', () => {
    const expectedPngs: readonly { path: string; width: number; height: number }[] = [
      { path: 'marketing/ez2listen-brand-kit/nanobanana3/logo-light-1024.png', width: 1024, height: 1024 },
      { path: 'marketing/ez2listen-brand-kit/nanobanana3/logo-dark-1024.png', width: 1024, height: 1024 },
      { path: 'marketing/ez2listen-brand-kit/nanobanana3/backdrop-light.png', width: 1344, height: 756 },
      { path: 'marketing/ez2listen-brand-kit/nanobanana3/backdrop-dark.png', width: 1344, height: 756 },
      { path: 'marketing/ez2listen-brand-kit/assets/avatar-light-1080x1080.png', width: 1080, height: 1080 },
      { path: 'marketing/ez2listen-brand-kit/assets/og-light-1200x630.png', width: 1200, height: 630 },
      {
        path: 'marketing/ez2listen-brand-kit/assets/brand-sheet-dark-light-1920x1080.png',
        width: 1920,
        height: 1080,
      },
    ];

    for (const item of expectedPngs) {
      const ihdr = readPngIhdr(item.path);
      expect(ihdr.hasValidSignature, `${item.path} invalid PNG signature`).toBe(true);
      expect(ihdr.chunkType, `${item.path} missing IHDR chunk`).toBe('IHDR');
      expect(ihdr.width, `${item.path} width mismatch`).toBe(item.width);
      expect(ihdr.height, `${item.path} height mismatch`).toBe(item.height);
    }
  });

  it('ships valid desktop build icons (256x256 RGBA icon.png and icon.ico header)', () => {
    const desktopPng = readPngIhdr('apps/desktop/build/icon.png');
    expect(desktopPng.hasValidSignature).toBe(true);
    expect(desktopPng.chunkType).toBe('IHDR');
    expect(desktopPng.width).toBe(256);
    expect(desktopPng.height).toBe(256);
    expect(desktopPng.colorType).toBe(6);

    const icoPath = resolve(REPO_ROOT, 'apps/desktop/build/icon.ico');
    expect(existsSync(icoPath)).toBe(true);
    const icoBuf = readFileSync(icoPath);
    expect(icoBuf.subarray(0, 6).equals(ICO_HEADER)).toBe(true);
  });
});
