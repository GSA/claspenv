import fs from 'node:fs';
import { loadConfig } from './config.ts';
import {
  buildFilePaths,
  FILES,
  type File,
  type FileName,
  type Paths,
} from './paths.ts';
import type { ClaspenvConfig } from './types.ts';

/**
 * Build an execution context
 */
export function buildContext({ cwd }: { cwd?: string } = {}): Context {
  return new Context(cwd || process.cwd());
}

export class Context {
  paths: Paths;
  root: string;

  /**
   * Create an execution context
   */
  constructor(root: string) {
    this.paths = buildFilePaths(root);
    this.root = root;
  }

  /**
   * Expose information on a named file
   */
  file(name: FileName): File {
    return {
      name: FILES[name],
      path: this.paths[name],
    };
  }

  /**
   * Determine whether a context is rooted in a claspenv project
   */
  isClaspenvProject(): boolean {
    const { paths } = this;

    return [paths.claspenvConfig, paths.localClaspenvConfig].some((p) =>
      fs.existsSync(p),
    );
  }

  /**
   * Load configuration data for all environments
   */
  loadConfig(): ClaspenvConfig {
    const { paths } = this;

    return {
      ...loadConfig(paths.claspenvConfig),
      ...loadConfig(paths.localClaspenvConfig, {}),
    };
  }
}
