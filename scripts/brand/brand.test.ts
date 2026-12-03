import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, test } from 'vitest';

const dir = fileURLToPath(new URL('../../assets/brand/', import.meta.url));
const SVGS = [
  'logo.svg',
  'logo-light.svg',
  'logo-dark.svg',
  'logo-on-blue.svg',
  'logo-monochrome.svg',
  'icon.svg',
  'favicon.svg',
];
const FILES = [
  ...SVGS,
  'favicon.ico',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'social-preview.png',
];

describe('brand assets', () => {
  test('every brand file exists', () => {
    for (const f of FILES) expect(existsSync(dir + f), f).toBe(true);
  });

  test('svgs are pure vectors', () => {
    for (const f of SVGS) {
      const svg = readFileSync(dir + f, 'utf8');
      expect(svg, f).not.toMatch(/<image|base64|<text|<script/u);
      expect(svg, f).toMatch(/viewBox="/u);
      expect(statSync(dir + f).size, f).toBeLessThan(12 * 1024);
    }
  });

  test('png sizes', async () => {
    const size = async (f: string) => {
      const m = await sharp(dir + f).metadata();
      return [m.width, m.height];
    };
    expect(await size('apple-touch-icon.png')).toEqual([180, 180]);
    expect(await size('icon-192.png')).toEqual([192, 192]);
    expect(await size('icon-512.png')).toEqual([512, 512]);
    expect(await size('social-preview.png')).toEqual([1200, 630]);
  });

  test('ico contains 16, 32 and 48', () => {
    const ico = readFileSync(dir + 'favicon.ico');
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, i) => ico.readUInt8(6 + i * 16) || 256);
    expect(sizes.sort((a, b) => a - b)).toEqual([16, 32, 48]);
  });

  test('the web app ships the brand files it references', () => {
    const web = fileURLToPath(new URL('../../apps/web/public/brand/', import.meta.url));
    for (const f of [
      'logo-light.svg',
      'logo-dark.svg',
      'logo-on-blue.svg',
      'icon.svg',
      'favicon.svg',
      'favicon.ico',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'social-preview.png',
    ]) {
      expect(existsSync(web + f), f).toBe(true);
    }
  });
});
