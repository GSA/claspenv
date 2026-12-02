import fs from 'node:fs';
import { loadConfig } from './config.ts';
import { buildFilePaths, type Paths } from './paths.ts';
import type { ClaspenvConfig } from './types.ts';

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

  /**
   * Load configuration for all environments
   */
  loadConfig(): ClaspenvConfig {
    const { paths } = this;

    return {
      ...loadConfig(paths.claspenvConfig),
      ...loadConfig(paths.localClaspenvConfig, {}),
    };
  }
}
