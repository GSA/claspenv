import fs from 'node:fs';
import path from 'node:path';
import { loadConfig, saveConfig } from './config.ts';
import { assert, describe, it, useTempDir, useTempFile } from './tests.ts';
import type { ClaspenvConfig } from './types.ts';

describe('config', () => {
  describe('loadConfig', () => {
    it('loads a config', () =>
      useTempFile((file) => {
        const config: ClaspenvConfig = {
          dev: { script_id: 'dev' },
          stage: { script_id: 'stage' },
        };

        saveConfig(file, config);

        assert.deepEqual(
          loadConfig(file, { prod: { script_id: 'fallback' } }),
          config,
        );
      }));

    it('omits unknown environments or fields', () =>
      useTempFile((file) => {
        const config: ClaspenvConfig<string> = {
          dev: { script_id: 'dev' },
          staging: { script_id: 'staging' },
          prod: { script_id: 'prod', ...{ extra: 'field' } },
        };

        fs.writeFileSync(file, JSON.stringify(config));

        assert.deepEqual<ClaspenvConfig>(loadConfig(file), {
          dev: { script_id: 'dev' },
          prod: { script_id: 'prod' },
        });
      }));

    it('throws when the file is missing and no fallback is provided', () =>
      useTempDir((dir) => {
        const file = path.join(dir, 'config.json');

        assert.throws(() => loadConfig(file), {
          message: `Could not load configuration file at ${file}`,
        });
      }));

    it('returns the provided fallback when the file is missing', () =>
      useTempDir((dir) => {
        const fallback: ClaspenvConfig = { dev: { script_id: 'fallback' } };

        assert.deepEqual(
          loadConfig(path.join(dir, 'config.json'), fallback),
          fallback,
        );
      }));

    it('rejects valid JSON with a non-object root', () =>
      useTempFile((file) => {
        fs.writeFileSync(file, '[]');

        assert.throws(() => loadConfig(file), {
          message: 'Invalid configuration data: []',
        });
      }));

    it('throws on invalid JSON even when a fallback is provided', () =>
      useTempFile((file) => {
        fs.writeFileSync(file, '{');

        assert.throws(
          () => loadConfig(file, { dev: { script_id: 'fallback' } }),
          /Could not parse configuration/,
        );
      }));
  });

  describe('saveConfig', () => {
    it('omits unknown environments or fields', () =>
      useTempFile((file) => {
        const config: ClaspenvConfig<string> = {
          dev: { script_id: 'dev' },
          staging: { script_id: 'staging' },
          prod: { script_id: 'prod', ...{ extra: 'field' } },
        };

        saveConfig(file, config);

        assert.deepEqual<ClaspenvConfig>(
          JSON.parse(fs.readFileSync(file, 'utf8')),
          {
            dev: { script_id: 'dev' },
            prod: { script_id: 'prod' },
          },
        );
      }));

    it('throws an error when a config cannot be saved', () =>
      useTempDir((dir) => {
        assert.throws(() => {
          saveConfig(path.join(dir, 'nested', 'config.json'), {});
        });
      }));
  });
});
