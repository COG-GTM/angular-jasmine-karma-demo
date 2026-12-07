// Guards against CVE-2026-140238 (node-tar path traversal, fixed in tar 8.0.0).
const fs = require('fs');
const path = require('path');

const MIN_MAJOR = 8;
const lockfile = process.argv[2] || path.join(__dirname, '..', 'package-lock.json');
const lock = JSON.parse(fs.readFileSync(lockfile, 'utf8'));

const found = [];
for (const [location, meta] of Object.entries(lock.packages || {})) {
  if (/(^|\/)node_modules\/tar$/.test(location) || meta.name === 'tar') found.push([location, meta.version]);
}
(function walk(deps, trail) {
  for (const [name, meta] of Object.entries(deps || {})) {
    const alias = /^npm:tar@(.+)$/.exec(meta.version || '');
    if (name === 'tar' || alias) found.push([`${trail}${name} (dependencies)`, alias ? alias[1] : meta.version]);
    walk(meta.dependencies, `${trail}${name} > `);
  }
})(lock.dependencies, '');

const vulnerable = found.filter(([, version]) => {
  const release = /^(\d+)\.\d+\.\d+$/.exec(version || '');
  return !release || Number(release[1]) < MIN_MAJOR;
});
if (vulnerable.length) {
  console.error(`tar < ${MIN_MAJOR}.0.0 (or an unverifiable version) is vulnerable to CVE-2026-140238:`);
  vulnerable.forEach(([location, version]) => console.error(`  ${location}@${version}`));
  process.exit(1);
}
console.log(`tar OK (${found.map(([, v]) => v).join(', ') || 'not installed'}) in ${path.basename(lockfile)}`);
