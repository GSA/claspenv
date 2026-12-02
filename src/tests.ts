import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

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
