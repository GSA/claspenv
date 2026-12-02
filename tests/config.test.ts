import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { loadConfig, saveConfig } from '../src/config.ts';
import type { ClaspenvConfig } from '../src/types.ts';
import { useTempDir, useTempFile } from './helpers.ts';

describe('config', () => {
  describe('loadConfig', () => {
    it('loads a config', () =>
      useTempFile((file) => {
        const config: ClaspenvConfig = {
          dev: { script_id: 'dev' },
          stage: { script_id: 'stage' },
        };

        saveConfig(file, config);
        assert.deepEqual(loadConfig(file), config);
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

    it('throws an error when a config cannot be loaded', () =>
      useTempDir((dir) => {
        assert.throws(() => loadConfig(path.join(dir, 'config.json')));
      }));

    it('throws an error when the stored config is invalid', () => {
      useTempFile((file) => {
        fs.writeFileSync(file, '{');

        assert.throws(() => {
          loadConfig(file);
        });
      });
    });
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
