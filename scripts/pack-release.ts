#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../src/version.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

/**
 * Run an npm command and returns its stdout
 */
function npm(cwd: string, args: string[]): string {
  return execFileSync('npm', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
}

/**
 * Pack the tarball and return its path
 */
function pack(workspace: string): string {
  npm(root, ['run', 'build']);

  const [{ filename }] = JSON.parse(
    npm(root, ['pack', '--json', '--pack-destination', workspace]),
  );

  const tarball = join(workspace, filename);

  npm(workspace, [
    'install',
    '--ignore-scripts',
    '--no-audit',
    '--no-fund',
    '--no-package-lock',
    tarball,
  ]);

  const version = npm(workspace, [
    'exec',
    '--no',
    '--',
    'claspenv',
    '--version',
  ]).trim();

  if (version !== VERSION) {
    throw new Error(`Inconsistent versions: ${version} vs. ${VERSION}`);
  }

  const destination = join(root, filename);
  fs.copyFileSync(tarball, destination);

  return destination;
}

const workspace = fs.mkdtempSync(join(os.tmpdir(), 'claspenv-release-'));

try {
  console.log(pack(workspace));
} finally {
  fs.rmSync(workspace, { recursive: true, force: true });
}
