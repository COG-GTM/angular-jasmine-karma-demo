#!/usr/bin/env node
// Fails when package-lock.json resolves a ws version vulnerable to CVE-2026-140009
// (memory exhaustion; fixed in ws 8.23.0, 7.5.14, 6.2.7 and 5.2.8).
const fs = require('fs');
const path = require('path');

const FIXED = { 5: [5, 2, 8], 6: [6, 2, 7], 7: [7, 5, 14], 8: [8, 23, 0] };
const lockPath = path.join(__dirname, '..', 'package-lock.json');
const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));

// lockfileVersion 2/3 lists installs under "packages"; v1 (npm 6) only nests them under "dependencies".
const collectV1 = (deps, prefix, out) => {
  Object.entries(deps || {}).forEach(([name, dep]) => {
    const location = `${prefix}node_modules/${name}`;
    if (name === 'ws') out.push({ location, version: dep.version });
    collectV1(dep.dependencies, `${location}/`, out);
  });
  return out;
};

const found = lock.packages
  ? Object.entries(lock.packages)
      .filter(([location]) => /(^|\/)node_modules\/ws$/.test(location))
      .map(([location, pkg]) => ({ location, version: pkg.version }))
  : collectV1(lock.dependencies, '', []);

const isPatched = (version) => {
  const parts = version.split('-')[0].split('.').map(Number);
  const fixed = FIXED[parts[0]];
  if (!fixed) return parts[0] > 8;
  for (let i = 0; i < 3; i++) {
    if (parts[i] !== fixed[i]) return parts[i] > fixed[i];
  }
  return true;
};

const vulnerable = found.filter(({ version }) => !isPatched(version));

if (found.length === 0) {
  console.error('check-ws-version: no ws entries found in package-lock.json; lockfile format changed?');
  process.exit(1);
}
if (vulnerable.length > 0) {
  console.error('check-ws-version: vulnerable ws (CVE-2026-140009) resolved in package-lock.json:');
  vulnerable.forEach(({ location, version }) => console.error(`  ${location} -> ${version}`));
  process.exit(1);
}
found.forEach(({ location, version }) => console.log(`check-ws-version: ok ${location} -> ${version}`));
