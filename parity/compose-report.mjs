// Builds parity/report/<page>.png (baseline left, upgraded right) and prints the pixel-diff % per page.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const root = fileURLToPath(new URL('./report/', import.meta.url));
const shots = join(root, 'shots');
const pad = 40, gap = 24, labelH = 32;
const rows = [];

for (const file of readdirSync(join(shots, 'baseline')).sort()) {
  const upgradedPath = join(shots, 'upgraded', file);
  if (!existsSync(upgradedPath)) throw new Error(`No upgraded screenshot for ${file}; run both projects (npm test) first.`);
  const a = PNG.sync.read(readFileSync(join(shots, 'baseline', file)));
  const b = PNG.sync.read(readFileSync(upgradedPath));
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const fit = (img) => {
    const out = new PNG({ width: w, height: h, fill: true });
    out.data.fill(255);
    PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
    return out;
  };
  const fa = fit(a), fb = fit(b);
  const diff = pixelmatch(fa.data, fb.data, null, w, h, { threshold: 0.1 });
  const pct = ((diff / (w * h)) * 100).toFixed(2);

  const side = new PNG({ width: pad * 2 + w * 2 + gap, height: pad * 2 + labelH + h });
  side.data.fill(255);
  PNG.bitblt(fa, side, 0, 0, w, h, pad, pad + labelH);
  PNG.bitblt(fb, side, 0, 0, w, h, pad + w + gap, pad + labelH);
  writeFileSync(join(root, file), PNG.sync.write(side));
  rows.push({ page: file.replace('.png', ''), pct });
}
console.table(rows);
writeFileSync(join(root, 'diff.json'), JSON.stringify(rows, null, 2));
