#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');

const MIN_FIXED_VERSION = [6, 6, 12];
const ROOT_DIR = path.resolve(__dirname, '..');

function parseSemver(version) {
  const match = String(version || '').match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    throw new Error(`Unable to parse semver version: "${version}"`);
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function isVersionAtLeast(actual, minimum) {
  const a = parseSemver(actual);
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > minimum[i]) return true;
    if (a[i] < minimum[i]) return false;
  }
  return true;
}

function checkLockfile() {
  const lockPath = path.join(ROOT_DIR, 'package-lock.json');
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const found = [];

  for (const [pkgPath, meta] of Object.entries(lock.packages || {})) {
    if (pkgPath === 'node_modules/engine.io' || pkgPath.endsWith('/node_modules/engine.io')) {
      found.push({ location: `packages["${pkgPath}"]`, version: meta.version });
    }
  }

  function walkDeps(deps, prefix) {
    for (const [name, meta] of Object.entries(deps || {})) {
      if (name === 'engine.io') {
        found.push({ location: `dependencies["${prefix}${name}"]`, version: meta.version });
      }
      if (meta && meta.dependencies) {
        walkDeps(meta.dependencies, `${prefix}${name}/`);
      }
    }
  }
  walkDeps(lock.dependencies, '');

  assert.ok(found.length > 0, 'Expected at least one engine.io entry in package-lock.json');
  for (const entry of found) {
    assert.ok(
      isVersionAtLeast(entry.version, MIN_FIXED_VERSION),
      `Vulnerable engine.io ${entry.version} at ${entry.location}; requires >= ${MIN_FIXED_VERSION.join('.')}`
    );
  }
  return found;
}

function checkPackageManifest() {
  const pkgPath = path.join(ROOT_DIR, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const overrideRange = pkg.overrides && pkg.overrides['engine.io'];
  assert.ok(
    typeof overrideRange === 'string' && overrideRange.includes('6.6.12'),
    `Expected package.json overrides["engine.io"] to enforce >= 6.6.12, got: ${overrideRange}`
  );
  return { karmaRange: pkg.devDependencies && pkg.devDependencies.karma, overrideRange };
}

function checkInstalledPackages() {
  const engineIoPkgPath = path.join(ROOT_DIR, 'node_modules', 'engine.io', 'package.json');
  const karmaPkgPath = path.join(ROOT_DIR, 'node_modules', 'karma', 'package.json');
  if (!fs.existsSync(engineIoPkgPath)) {
    return null;
  }
  const engineIoPkg = JSON.parse(fs.readFileSync(engineIoPkgPath, 'utf8'));
  assert.ok(
    isVersionAtLeast(engineIoPkg.version, MIN_FIXED_VERSION),
    `Installed node_modules/engine.io is ${engineIoPkg.version}; requires >= ${MIN_FIXED_VERSION.join('.')}`
  );
  const karmaPkg = fs.existsSync(karmaPkgPath)
    ? JSON.parse(fs.readFileSync(karmaPkgPath, 'utf8'))
    : null;
  return { engineIoVersion: engineIoPkg.version, karmaVersion: karmaPkg && karmaPkg.version };
}

function sendRawRequest(port, options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, ...options }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function checkEngineIoRuntimeStability() {
  const engineIoPath = path.join(ROOT_DIR, 'node_modules', 'engine.io');
  if (!fs.existsSync(engineIoPath)) {
    return false;
  }
  const engine = require(engineIoPath);
  const httpServer = http.createServer();
  const ioServer = engine.attach(httpServer);

  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const { port } = httpServer.address();

  try {
    const validStatus = await sendRawRequest(port, {
      method: 'GET',
      path: '/engine.io/?EIO=4&transport=polling'
    });
    assert.strictEqual(validStatus, 200, `Expected 200 on valid polling handshake, got ${validStatus}`);

    const badProtocolStatus = await sendRawRequest(port, {
      method: 'GET',
      path: '/engine.io/?EIO=999&transport=polling'
    });
    assert.ok(badProtocolStatus >= 400 && badProtocolStatus < 500, `Expected 4xx on invalid EIO, got ${badProtocolStatus}`);

    const badUpgradeStatus = await sendRawRequest(port, {
      method: 'GET',
      path: '/engine.io/?EIO=4&transport=websocket&sid=invalid',
      headers: { Connection: 'Upgrade', Upgrade: 'invalid-proto' }
    });
    assert.ok(badUpgradeStatus >= 400 && badUpgradeStatus < 500, `Expected 4xx on invalid upgrade, got ${badUpgradeStatus}`);
  } finally {
    ioServer.close();
    await new Promise((resolve) => httpServer.close(resolve));
  }
  return true;
}

async function main() {
  const lockEntries = checkLockfile();
  const manifest = checkPackageManifest();
  const installed = checkInstalledPackages();
  const runtimeChecked = await checkEngineIoRuntimeStability();

  console.log('CVE-2026-137200 (engine.io >= 6.6.12) verification passed:');
  for (const entry of lockEntries) {
    console.log(`  - ${entry.location}: ${entry.version}`);
  }
  console.log(`  - package.json karma: ${manifest.karmaRange}, overrides.engine.io: ${manifest.overrideRange}`);
  if (installed) {
    console.log(`  - installed: engine.io@${installed.engineIoVersion}, karma@${installed.karmaVersion}`);
  }
  if (runtimeChecked) {
    console.log('  - runtime check: engine.io server handled valid & malformed requests without crash');
  }
}

main().catch((err) => {
  console.error('CVE-2026-137200 verification FAILED:', err.message);
  process.exit(1);
});
