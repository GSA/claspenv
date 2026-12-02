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
  commands: Readonly<Record<string, string>>,
  use: () => T | Promise<T>,
): Promise<T> {
  return useTempDir(async (root): Promise<T> => {
    const entryPoint = join(root, 'mock-clasp.mjs');
    const url = pathToFileURL(entryPoint).href;

    const fixtures = new Map<string, string>();

    for (const [command, source] of Object.entries(commands)) {
      const filename = `command-${fixtures.size}.mjs`;
      await writeFile(join(root, filename), source);

      fixtures.set(command, filename);
    }

    await writeFile(
      entryPoint,
      `
import { ok as validateCommand } from 'node:assert/strict';

const fixtures = new Map(${JSON.stringify([...fixtures])});
const command = process.argv[2];
const filename = fixtures.get(command);
validateCommand(filename, 'Unexpected clasp command: ' + command);

await import('./' + filename);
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
