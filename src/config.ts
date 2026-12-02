import fs from 'node:fs';
import {
  type ClaspenvConfig,
  ENVIRONMENTS,
  type Environment,
  type EnvironmentConfig,
} from './types.ts';

/**
 * Report whether a value is a named environment
 */
function isEnvironment(input: string): input is Environment {
  return ENVIRONMENTS.includes(input as Environment);
}

/**
 * Report whether a value is a configuration for a single environment
 */
function isEnvironmentConfig(input: unknown): input is EnvironmentConfig {
  return (
    isRecord(input) && (input as EnvironmentConfig).script_id !== undefined
  );
}

/**
 * Report whether a value is a record type
 */
function isRecord(input: unknown): input is Record<string, unknown> {
  if (typeof input !== 'object' || input === null) {
    return false;
  }

  const prototype: unknown = Object.getPrototypeOf(input);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Load a configuration from a file
 */
export function loadConfig(file: string): ClaspenvConfig {
  let parsed: unknown;

  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (cause) {
    throw new Error(`Could not load configuration from ${file}`, { cause });
  }

  if (!isRecord(parsed)) {
    throw new Error(`Invalid configuration data: ${JSON.stringify(parsed)}`);
  }

  return Object.keys(parsed).reduce<ClaspenvConfig>((p, k) => {
    const env = parsed[k];

    if (isEnvironment(k) && isEnvironmentConfig(env)) {
      p[k] = { script_id: env.script_id };
    }

    return p;
  }, {});
}

/**
 * Save a configuration to a file
 */
export function saveConfig(file: string, config: ClaspenvConfig): void {
  const stored: ClaspenvConfig = {};

  for (const env of ENVIRONMENTS) {
    const used = config[env];

    if (used) {
      stored[env] = { script_id: used.script_id };
    }
  }

  try {
    fs.writeFileSync(file, JSON.stringify(stored, null, 2));
  } catch (cause) {
    throw new Error(`Could not write configuration to ${file}`, { cause });
  }
}
