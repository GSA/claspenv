import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import * as clasp from './clasp/meta.ts';

export { assert, describe, it };

/**
 * Mock the clasp CLI
 */
export function mockClasp<T extends string>(
  commands: Record<T, string>,
  use: (checkArgs: (command: T) => string[]) => void | Promise<void>,
): Promise<void> {
  return useTempDir(async (root): Promise<void> => {
    const entryPoint = join(root, 'mock-clasp.mjs');
    const url = pathToFileURL(entryPoint).href;

    const fixtures = new Map<string, { file: string; log: string }>();

    for (const command of Object.keys(commands) as T[]) {
      const name = `command-${fixtures.size}`;
      const file = `${name}.mjs`;
      const log = join(root, `${name}.log`);

      await writeFile(join(root, file), commands[command]);
      await writeFile(log, '');

      fixtures.set(command, { file, log });
    }

    await writeFile(
      entryPoint,
      `
import { ok as validateCommand } from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

const fixtures = new Map(${JSON.stringify([...fixtures])});
const command = process.argv[2];
const fixture = fixtures.get(command);
validateCommand(fixture, 'Unexpected clasp command: ' + command);

appendFileSync(fixture.log, JSON.stringify(process.argv.slice(3).join(' ')) + '\\n');
await import('./' + fixture.file);
      `,
    );

    const hook = registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === clasp.PACKAGE) {
          return { url, shortCircuit: true };
        }

        return nextResolve(specifier, context);
      },
    });

    const checkArgs = (command: T): string[] => {
      const fixture = fixtures.get(command);
      assert(fixture, `Unexpected clasp command: ${command}`);

      return readFileSync(fixture.log, 'utf8')
        .split('\n')
        .slice(0, -1)
        .map((l) => JSON.parse(l));
    };

    try {
      await use(checkArgs);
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
