// Compose baseline|upgraded screenshots side by side with a pixel-diff %, and write report/README.md.
// Usage: node compose-report.js   (after `npx playwright test`)
const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');

const report = path.join(__dirname, 'report');
const screens = path.join(report, 'screens');
const sbs = path.join(report, 'side-by-side');
fs.mkdirSync(sbs, { recursive: true });

const read = (p) => (fs.existsSync(p) ? PNG.sync.read(fs.readFileSync(p)) : null);
const pad = (img, w, h) => {
  const out = new PNG({ width: w, height: h });
  out.data.fill(255);
  PNG.bitblt(img, out, 0, 0, img.width, img.height, 0, 0);
  return out;
};

const pngs = (project) => {
  const dir = path.join(screens, project);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.png')) : [];
};
const names = [...new Set([...pngs('baseline'), ...pngs('upgraded')])].sort();
const shotRows = [];
const maxDiff = Number(process.env.PARITY_MAX_DIFF ?? 0.1);
const failures = names.length ? [] : ['no screenshots found in report/screens'];
for (const file of names) {
  const a = read(path.join(screens, 'baseline', file));
  const b = read(path.join(screens, 'upgraded', file));
  if (!a) { shotRows.push(`| ${file.replace('.png', '')} | missing | ${b.width}x${b.height} | n/a |`); failures.push(`${file}: missing baseline screenshot`); continue; }
  if (!b) { shotRows.push(`| ${file.replace('.png', '')} | yes | missing | n/a |`); failures.push(`${file}: missing upgraded screenshot`); continue; }
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  const pa = pad(a, w, h), pb = pad(b, w, h);
  const diff = new PNG({ width: w, height: h });
  const changed = pixelmatch(pa.data, pb.data, diff.data, w, h, { threshold: 0.1 });
  const ratio = (changed / (w * h)) * 100;
  const pct = ratio.toFixed(2);
  if (ratio > maxDiff) failures.push(`${file}: ${pct}% > ${maxDiff}%`);
  const gap = 16;
  const out = new PNG({ width: w * 2 + gap, height: h });
  out.data.fill(255);
  PNG.bitblt(pa, out, 0, 0, w, h, 0, 0);
  PNG.bitblt(pb, out, 0, 0, w, h, w + gap, 0);
  fs.writeFileSync(path.join(sbs, file), PNG.sync.write(out));
  shotRows.push(`| ${file.replace('.png', '')} | ${a.width}x${a.height} | ${b.width}x${b.height} | ${pct}% | [side-by-side](side-by-side/${file}) |`);
}

const results = fs.existsSync(path.join(report, 'results.json'))
  ? JSON.parse(fs.readFileSync(path.join(report, 'results.json'), 'utf8'))
  : { suites: [] };
const tests = {};
const walk = (suite, prefix) => {
  const title = [prefix, suite.title].filter((t) => t && !t.endsWith('.ts')).join(' › ');
  for (const spec of suite.specs || []) {
    const key = `${title} › ${spec.title}`;
    for (const t of spec.tests) {
      const last = t.results[t.results.length - 1];
      const status = last ? last.status : 'not run';
      const retried = t.results.length > 1 ? ` (retry ${t.results.length - 1})` : '';
      (tests[key] = tests[key] || {})[t.projectName] = status + retried;
    }
  }
  for (const s of suite.suites || []) walk(s, title);
};
results.suites.forEach((s) => walk(s, ''));
const mark = (s) => (!s ? 'not run' : s.startsWith('passed') ? `pass${s.slice(6)}` : s);
const testRows = Object.entries(tests).map(([k, v]) => `| ${k} | ${mark(v.baseline)} | ${mark(v.upgraded)} |`);

const md = `# Parity report

Same Playwright specs against **baseline** (rebranded Angular 12, http://localhost:4000) and **upgraded** (Angular 21: standalone, signals, zoneless, http://localhost:4200).
\`retries: 2\` is set because the Leaders page calls the public jsonplaceholder.typicode.com API.

## Flows

| Page / flow | baseline | upgraded |
|---|---|---|
${testRows.join('\n')}

## Screenshots (baseline left, upgraded right)

| Page | baseline | upgraded | pixel diff | composite |
|---|---|---|---|---|
${shotRows.join('\n')}

## How to run

\`\`\`bash
# baseline: rebranded Angular 12 at the feat(brand) commit d6080c0, Node 14
git worktree add ../baseline d6080c0 && (cd ../baseline && nvm use 14 && npm install && npx ng serve --port 4000)
# upgraded: Angular 21 on this branch, Node ^20.19 || ^22.12 || >=24
nvm install 20.20.2 && nvm use 20.20.2 && npm ci && npx ng serve --port 4200
# suite (Node 18+)
cd parity && npm ci && npx playwright install chromium && npx playwright test && node compose-report.js
\`\`\`

If a fresh clone cannot find the baseline commit (for example after a squash merge), fetch it first: \`git fetch origin pull/134/head\`.

Brand before/after screenshots (original vs rebranded, both Angular 12) are in [brand/](brand/).
`;
fs.writeFileSync(path.join(report, 'README.md'), md);
console.log(md);
if (failures.length) {
  console.error(`Screenshot parity failed:\n${failures.join('\n')}`);
  process.exit(1);
}
