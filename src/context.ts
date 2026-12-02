import fs from 'node:fs';
import { buildFilePaths, type Paths } from './paths.ts';

/**
 * Build an execution context
 */
export function buildContext({ cwd }: { cwd?: string } = {}): Context {
  return new Context(buildFilePaths(cwd || process.cwd()));
}

export class Context {
  paths: Paths;

  /**
   * Create an execution context
   */
  constructor(paths: Paths) {
    this.paths = paths;
  }

  /**
   * Determine whether a context appears to be a claspenv project
   */
  isClaspenvProject(): boolean {
    const { paths } = this;

    return [paths.claspenvConfig, paths.localClaspenvConfig].some((p) =>
      fs.existsSync(p),
    );
  }
}
