// @ts-check

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE } from '../src/clasp/meta.ts';

const CLASP_VERSION = '3.4.1';

const npmPath = process.env.npm_execpath || '';
assert(npmPath, 'This file must be executed via `npm run`');

const root = fileURLToPath(new URL('../', import.meta.url));
const consumer = mkdtempSync(join(tmpdir(), 'claspenv-smoke-'));

/**
 * Run an npm command
 *
 * @param {string} cwd
 * @param {string[]} args
 * @returns {string}
 */
function npm(cwd, ...args) {
  return execFileSync(process.execPath, [npmPath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
}

/**
 * Build the claspenv package
 *
 * @returns {{ filename: string, version: string }} The packed filename and version
 */
function packageClaspenv() {
  npm(root, 'run', 'build');

  const [packed] = JSON.parse(
    npm(root, 'pack', '--json', '--pack-destination', consumer),
  );

  return packed;
}

/**
 * Create a consumer project
 *
 * @param {string} tarball
 */
function createProject(tarball) {
  npm(consumer, 'init', '--yes');

  npm(
    consumer,
    'install',
    '--save-dev',
    join(consumer, tarball),
    `${PACKAGE}@${CLASP_VERSION}`,
  );

  console.log();
}

/**
 * Check the installed versions of clasp tooling
 *
 * @param {string} claspenvVersion
 */
function checkVersions(claspenvVersion) {
  const versions = npm(
    consumer,
    'exec',
    '--no',
    '--',
    'claspenv',
    'versions',
    '--json',
  );

  const tools = JSON.parse(versions);

  assert.equal(tools.clasp, CLASP_VERSION);
  assert.equal(tools.claspenv, claspenvVersion);

  console.log(versions.trim());
}

try {
  const { filename, version } = packageClaspenv();
  createProject(filename);
  checkVersions(version);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
