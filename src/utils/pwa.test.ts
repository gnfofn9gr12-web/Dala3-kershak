import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  assert.equal(buf[0], 0x89);
  assert.equal(buf[1], 0x50);
  assert.equal(buf[2], 0x4e);
  assert.equal(buf[3], 0x47);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

describe('PWA Manifest, Icons & HTML Head Compliance', () => {
  const root = process.cwd();
  const viteConfigText = fs.readFileSync(path.resolve(root, 'vite.config.ts'), 'utf-8');
  const htmlText = fs.readFileSync(path.resolve(root, 'index.html'), 'utf-8');
  const tsconfigText = fs.readFileSync(path.resolve(root, 'tsconfig.json'), 'utf-8');

  it('ships valid PNG icons at 192x192, 512x512, maskable 512x512, and 180x180 apple-touch-icon', () => {
    const expectations: Array<[string, number, number]> = [
      ['public/pwa-192x192.png', 192, 192],
      ['public/pwa-512x512.png', 512, 512],
      ['public/pwa-maskable-512x512.png', 512, 512],
      ['public/apple-touch-icon.png', 180, 180],
    ];

    for (const [relPath, expectedW, expectedH] of expectations) {
      const fullPath = path.resolve(root, relPath);
      assert.ok(fs.existsSync(fullPath), `${relPath} must exist`);
      const { width, height } = readPngDimensions(fullPath);
      assert.equal(width, expectedW, `${relPath} width`);
      assert.equal(height, expectedH, `${relPath} height`);
    }
  });

  it('configures VitePWA manifest with restaurant name, short_name <= 12 chars, standalone display, separate icon purposes, and devOptions', () => {
    assert.match(viteConfigText, /VitePWA\s*\(/);
    assert.match(viteConfigText, /id:\s*'\/'/);
    assert.match(viteConfigText, /name:\s*'مطعم وكافية دلع كرشك'/);
    const shortNameMatch = /short_name:\s*'([^']+)'/.exec(viteConfigText);
    assert.ok(shortNameMatch, 'short_name must be configured');
    assert.ok(
      shortNameMatch[1].length <= 12,
      `short_name "${shortNameMatch[1]}" must be <= 12 chars`,
    );
    assert.match(viteConfigText, /display:\s*'standalone'/);
    assert.match(viteConfigText, /start_url:\s*'\/'/);
    assert.match(viteConfigText, /scope:\s*'\/'/);
    assert.match(viteConfigText, /purpose:\s*'any'/);
    assert.match(viteConfigText, /purpose:\s*'maskable'/);
    assert.doesNotMatch(viteConfigText, /purpose:\s*'any maskable'/);
    assert.match(viteConfigText, /devOptions:\s*\{[\s\S]*?enabled:\s*true/);
  });

  it('includes iOS Safari PNG apple-touch-icon, mobile web app meta tags, and PWA TS types', () => {
    assert.match(htmlText, /rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/);
    assert.match(htmlText, /name="apple-mobile-web-app-capable"\s+content="yes"/);
    assert.match(htmlText, /name="apple-mobile-web-app-title"\s+content="دلع كرشك"/);
    assert.match(htmlText, /name="mobile-web-app-capable"\s+content="yes"/);
    assert.match(htmlText, /name="theme-color"\s+content="#21120D"/);
    assert.match(tsconfigText, /vite-plugin-pwa\/client/);
  });
});
