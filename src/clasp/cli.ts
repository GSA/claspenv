import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { PACKAGE, VERSION } from './meta.ts';

/**
 * Produce a portable invocation for the clasp CLI
 */
function resolveClasp(...args: string[]): [string, string[]] {
  let entryPoint: string;

  try {
    entryPoint = import.meta.resolve(PACKAGE);
  } catch (cause) {
    throw new Error(
      `Could not resolve ${PACKAGE}. Please run \`npm install --save-dev ${PACKAGE}@${VERSION}\` in your project.`,
      { cause },
    );
  }

  return [process.execPath, [fileURLToPath(entryPoint), ...args]];
}

/**
 * Capture the output of a clasp command
 */
export function captureClaspOutput(...args: string[]): string {
  const result = spawnSync(...resolveClasp(...args), { encoding: 'utf8' });

  if (result.error || result.status !== 0) {
    throw new Error(
      `Error running clasp ${args.join(' ')}: ${result.error || result.stderr || result.status}`,
    );
  }

  return result.stdout;
}

/**
 * Run an interactive clasp command
 */
export function runClasp(...args: string[]): void {
  const result = spawnSync(...resolveClasp(...args), { stdio: 'inherit' });

  if (result.error || result.status !== 0) {
    throw new Error(
      `Error running clasp ${args.join(' ')}: ${result.error ?? result.status}`,
    );
  }
}
