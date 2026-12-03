import { readFileSync, writeFileSync } from 'node:fs';
import { buildContext } from '../context.ts';
import { assert, describe, it, useTempDir } from '../tests.ts';
import { type ClaspConfig, getScriptID, withScriptID } from './config.ts';

function readClaspConfig(configPath: string): ClaspConfig {
  return JSON.parse(readFileSync(configPath, 'utf8')) as ClaspConfig;
}

describe('clasp/config', () => {
  describe('getScriptID', () => {
    it('reads the script ID from the clasp config', () =>
      useTempDir((cwd) => {
        const context = buildContext({ cwd });
        const config: ClaspConfig = { scriptId: 'test-script' };

        writeFileSync(context.paths.claspConfig, JSON.stringify(config));
        assert.equal(getScriptID(context), 'test-script');
      }));
  });

  describe('withScriptID', () => {
    it('rejects a config without a script ID', () =>
      useTempDir((root) => {
        const context = buildContext({ cwd: root });
        const { claspConfig } = context.paths;

        writeFileSync(claspConfig, '{}');

        assert.throws(
          () =>
            withScriptID(context, 'override', () => {
              assert.fail('action ran with an invalid config');
            }),
          { message: `Invalid clasp config: ${claspConfig}` },
        );
      }));

    it('overrides the script ID during the action and restores it afterward', () =>
      useTempDir((root) => {
        const context = buildContext({ cwd: root });
        const { claspConfig } = context.paths;

        writeFileSync(claspConfig, JSON.stringify({ scriptId: 'original' }));
        let hasRun = false;

        withScriptID(context, 'override', () => {
          assert.equal(readClaspConfig(claspConfig).scriptId, 'override');
          hasRun = true;
        });

        assert.equal(hasRun, true);
        assert.equal(readClaspConfig(claspConfig).scriptId, 'original');
      }));

    it('restores the script ID when the action throws', () =>
      useTempDir((root) => {
        const context = buildContext({ cwd: root });
        const { claspConfig } = context.paths;

        writeFileSync(claspConfig, JSON.stringify({ scriptId: 'original' }));
        const error = new Error('action failed');

        assert.throws(
          () =>
            withScriptID(context, 'override', () => {
              assert.equal(readClaspConfig(claspConfig).scriptId, 'override');
              throw error;
            }),
          (cause: unknown) => cause === error,
        );

        assert.equal(readClaspConfig(claspConfig).scriptId, 'original');
      }));
  });
});
