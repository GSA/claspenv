import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PACKAGE } from '../src/clasp/meta.ts';
import type { Versions } from '../src/commands/versions.ts';

const CLASP_VERSION = '3.4.1';

const { npm_execpath: npmPath = '' } = process.env;
assert(npmPath, 'This file must be executed via `npm run`');

const root = fileURLToPath(new URL('../', import.meta.url));
const consumer = mkdtempSync(join(tmpdir(), 'claspenv-smoke-'));

/**
 * Run an npm command
 */
function npm(cwd: string, ...args: string[]): string {
  return execFileSync(process.execPath, [npmPath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
}

/**
 * Build the claspenv package
 */
function packageClaspenv(): {
  filename: string;
  version: string;
} {
  npm(root, 'run', 'build');

  const [packed] = JSON.parse(
    npm(root, 'pack', '--json', '--pack-destination', consumer),
  );

  return packed;
}

/**
 * Create a consumer project
 */
function createProject(tarball: string): void {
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
 */
function checkVersions(claspenvVersion: string) {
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

  assert.deepEqual<Versions>(tools, {
    clasp: CLASP_VERSION,
    claspenv: claspenvVersion,
  });

  console.log(versions.trim());
}

try {
  const { filename, version } = packageClaspenv();
  createProject(filename);
  checkVersions(version);
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
