import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/**
 * Produce a portable invocation for the clasp CLI
 */
function resolveClasp(...args: string[]): [string, string[]] {
  return [
    process.execPath,
    [fileURLToPath(import.meta.resolve('@google/clasp')), ...args],
  ];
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
