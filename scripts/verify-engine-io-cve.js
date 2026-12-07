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
  const rangeMatch = typeof overrideRange === 'string'
    ? overrideRange.trim().match(/^(?:>=|\^|~)?(\d+\.\d+\.\d+)$/)
    : null;
  assert.ok(
    rangeMatch && isVersionAtLeast(rangeMatch[1], MIN_FIXED_VERSION),
    `Expected package.json overrides["engine.io"] to enforce >= ${MIN_FIXED_VERSION.join('.')}, got: ${overrideRange}`
  );
  return { karmaRange: pkg.devDependencies && pkg.devDependencies.karma, overrideRange };
}

function findPackageDir(entryPath, expectedName) {
  let dir = path.dirname(entryPath);
  while (dir && dir !== path.dirname(dir)) {
    const pkgPath = path.join(dir, 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg.name === expectedName) {
        return { dir, pkgPath, pkg };
      }
    }
    dir = path.dirname(dir);
  }
  throw new Error(`Unable to locate package.json for ${expectedName} from ${entryPath}`);
}

function resolveInstalledEngineIo() {
  const nodeModulesDir = path.join(ROOT_DIR, 'node_modules');
  if (!fs.existsSync(nodeModulesDir)) {
    return null;
  }
  const searchPaths = [];
  try {
    const karmaEntry = require.resolve('karma', { paths: [ROOT_DIR] });
    const karmaDir = findPackageDir(karmaEntry, 'karma').dir;
    const socketIoEntry = require.resolve('socket.io', { paths: [karmaDir, ROOT_DIR] });
    const socketIoDir = findPackageDir(socketIoEntry, 'socket.io').dir;
    searchPaths.push(socketIoDir, karmaDir);
  } catch (_) {
    // Fall back to resolving engine.io directly from ROOT_DIR.
  }
  searchPaths.push(ROOT_DIR);
  const engineIoEntry = require.resolve('engine.io', { paths: searchPaths });
  const { dir: engineIoDir, pkgPath: engineIoPkgPath } = findPackageDir(engineIoEntry, 'engine.io');
  return { engineIoDir, engineIoPkgPath };
}

function checkInstalledPackages(resolved) {
  if (!resolved) {
    return null;
  }
  const engineIoPkg = JSON.parse(fs.readFileSync(resolved.engineIoPkgPath, 'utf8'));
  assert.ok(
    isVersionAtLeast(engineIoPkg.version, MIN_FIXED_VERSION),
    `Installed engine.io (${resolved.engineIoPkgPath}) is ${engineIoPkg.version}; requires >= ${MIN_FIXED_VERSION.join('.')}`
  );
  const karmaPkgPath = path.join(ROOT_DIR, 'node_modules', 'karma', 'package.json');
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

async function checkEngineIoRuntimeStability(resolved) {
  if (!resolved) {
    return false;
  }
  const engine = require(resolved.engineIoDir);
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
  const resolved = resolveInstalledEngineIo();
  const installed = checkInstalledPackages(resolved);
  const runtimeChecked = await checkEngineIoRuntimeStability(resolved);

  console.log('CVE-2026-137200 (engine.io >= 6.6.12) verification passed:');
  for (const entry of lockEntries) {
    console.log(`  - ${entry.location}: ${entry.version}`);
  }
  console.log(`  - package.json karma: ${manifest.karmaRange}, overrides.engine.io: ${manifest.overrideRange}`);
  if (installed) {
    console.log(`  - installed: engine.io@${installed.engineIoVersion}, karma@${installed.karmaVersion}`);
  } else {
    console.log('  - installed/runtime checks skipped (node_modules not present; run npm ci first)');
  }
  if (runtimeChecked) {
    console.log('  - runtime check: engine.io server handled valid & malformed requests without crash');
  }
}

main().catch((err) => {
  console.error('CVE-2026-137200 verification FAILED:', err.message);
  process.exit(1);
});
