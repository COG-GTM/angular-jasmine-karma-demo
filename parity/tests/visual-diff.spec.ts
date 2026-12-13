import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

// Runs after the baseline and upgraded projects (see playwright.config.ts) and fails on visual drift
// between their full-page screenshots. Same comparison as scripts/compose-report.mjs.
const maxDiffPct = Number(process.env.MAX_PIXEL_DIFF_PCT ?? '0.1');
const shots = path.join(__dirname, '..', 'report', 'shots');
const pages = ['featured-products', 'featured-products-sorted', 'leaders-empty', 'leaders-loaded'];

function pad(png: PNG, width: number, height: number): PNG {
  const out = new PNG({ width, height });
  out.data.fill(255);
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
}

test.describe('Visual diff (baseline vs upgraded full-page screenshots)', () => {
  for (const name of pages) {
    test(`${name}: at most ${maxDiffPct}% pixels differ`, () => {
      const [a, b] = ['baseline', 'upgraded'].map(project =>
        PNG.sync.read(fs.readFileSync(path.join(shots, project, `${name}.png`))));
      const width = Math.max(a.width, b.width);
      const height = Math.max(a.height, b.height);
      const changed = pixelmatch(pad(a, width, height).data, pad(b, width, height).data, null, width, height, { threshold: 0.1 });
      expect((changed / (width * height)) * 100).toBeLessThanOrEqual(maxDiffPct);
    });
  }
});
