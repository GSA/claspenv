import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';

export { assert, describe, it };

/**
 * Mock the clasp CLI
 */
export function mockClasp<T>(
  command: string | readonly string[],
  source: string,
  use: () => T | Promise<T>,
): Promise<T> {
  return useTempDir(async (root): Promise<T> => {
    const entryPoint = join(root, 'mock-clasp.mjs');
    const url = pathToFileURL(entryPoint).href;

    const commands = typeof command === 'string' ? [command] : command;

    await writeFile(
      entryPoint,
      `
import { ok as validateCommand } from 'node:assert/strict';

validateCommand(
  ${JSON.stringify(commands)}.includes(process.argv[2]),
  'Unexpected clasp command: ' + process.argv[2],
);

${source}
      `,
    );

    const hook = registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === '@google/clasp') {
          return { url, shortCircuit: true };
        }

        return nextResolve(specifier, context);
      },
    });

    try {
      return await use();
    } finally {
      hook.deregister();
    }
  });
}

/**
 * Allow a caller to use an empty temporary directory
 */
export async function useTempDir<T>(
  use: (path: string) => T | Promise<T>,
): Promise<T> {
  const path = await mkdtemp(join(tmpdir(), 'claspenv-'));

  try {
    return await use(path);
  } finally {
    await rm(path, { recursive: true, force: true });
  }
}

/**
 * Allow a caller to use an empty temporary file
 */
export function useTempFile<T>(
  use: (path: string) => T | Promise<T>,
): Promise<T> {
  return useTempDir(async (root): Promise<T> => {
    const path = join(root, 'file');

    await writeFile(path, '');
    return use(path);
  });
}
