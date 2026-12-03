import { resolve } from 'node:path';

/**
 * Paths to known files
 */
export type Paths = {
  claspConfig: string;
  claspenvConfig: string;
  localClaspenvConfig: string;
};

export const FILES: Paths = {
  claspConfig: '.clasp.json',
  claspenvConfig: '.claspenv.config.json',
  localClaspenvConfig: '.claspenv.config.local.json',
};

/**
 * The name of a known file
 */
export type FileName = keyof Paths;

/**
 * A reference to a file
 */
export type File = {
  name: FileName;
  path: string;
};

/**
 * Build paths to all known files relative to a root directory
 */
export function buildFilePaths(rootDir: string): Paths {
  return Object.fromEntries(
    Object.entries(FILES).map(([k, v]) => [k, resolve(rootDir, v)]),
  ) as Paths;
}
