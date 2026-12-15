import fs from 'node:fs';
import type { Context } from '../context.ts';
import { isRecord } from '../utils.ts';

/**
 * A subset of the clasp configuration file
 */
export type ClaspConfig = {
  scriptId: string;
};

/**
 * Report whether a value is a clasp config
 */
function isClaspConfig(input: unknown): input is ClaspConfig {
  return isRecord(input) && typeof (input as ClaspConfig).scriptId === 'string';
}

/**
 * Read a clasp config
 */
function readClaspConfig(context: Context): ClaspConfig {
  const clasp = context.paths.claspConfig;
  const config = JSON.parse(fs.readFileSync(clasp, 'utf8'));

  if (!isClaspConfig(config)) {
    throw new Error(`Invalid clasp config: ${clasp}`);
  }

  return config;
}

/**
 * Get the current script ID from the clasp config
 */
export function getScriptID(context: Context): string {
  return readClaspConfig(context).scriptId;
}

/**
 * Run a block of code with an overridden script ID
 */
export function withScriptID(
  context: Context,
  override: string,
  action: () => void,
): void {
  const config = readClaspConfig(context);
  const original = config.scriptId;

  const changeID = (id: string): void => {
    config.scriptId = id;

    fs.writeFileSync(
      context.paths.claspConfig,
      `${JSON.stringify(config, null, 2)}\n`,
    );
  };

  try {
    changeID(override);
    action();
  } finally {
    changeID(original);
  }
}
